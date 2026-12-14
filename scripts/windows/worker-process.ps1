# Keep native maintenance descendants inside a non-inherited kill-on-close job.
# Task Scheduler may terminate the PowerShell action without its ordinary child.
function Invoke-ShahooWorkerProcess {
    [CmdletBinding()]
    param([Parameter(Mandatory)][string]$FilePath, [string[]]$ArgumentList = @(), [Parameter(Mandatory)][string]$WorkingDirectory)
    if (-not ("Shahoo.WorkerProcess" -as [type])) {
        Add-Type -TypeDefinition @'
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;
namespace Shahoo {
    public static class WorkerProcess {
        [StructLayout(LayoutKind.Sequential)] struct BasicLimits {
            public long ProcessTime, JobTime; public uint Flags;
            public UIntPtr MinWorkingSet, MaxWorkingSet; public uint ActiveProcesses;
            public UIntPtr Affinity; public uint Priority, Scheduling;
        }
        [StructLayout(LayoutKind.Sequential)] struct IoCounters { public ulong ReadOps, WriteOps, OtherOps, ReadBytes, WriteBytes, OtherBytes; }
        [StructLayout(LayoutKind.Sequential)] struct ExtendedLimits {
            public BasicLimits Basic; public IoCounters Io;
            public UIntPtr ProcessMemory, JobMemory, PeakProcessMemory, PeakJobMemory;
        }
        [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)] struct StartupInfo {
            public int Size; public string Reserved, Desktop, Title;
            public uint X, Y, Width, Height, XChars, YChars, Fill, Flags;
            public short ShowWindow, ReservedSize; public IntPtr ReservedBytes, Input, Output, Error;
        }
        [StructLayout(LayoutKind.Sequential)] struct ProcessInfo { public IntPtr Process, Thread; public uint ProcessId, ThreadId; }
        [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)] static extern IntPtr CreateJobObject(IntPtr attributes, string name);
        [DllImport("kernel32.dll", SetLastError=true)] static extern bool SetInformationJobObject(IntPtr job, int kind, ref ExtendedLimits limits, uint size);
        [DllImport("kernel32.dll", SetLastError=true)] static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
        [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)] static extern bool CreateProcess(string app, StringBuilder command, IntPtr processAttributes, IntPtr threadAttributes, bool inherit, uint flags, IntPtr environment, string directory, ref StartupInfo startup, out ProcessInfo process);
        [DllImport("kernel32.dll", SetLastError=true)] static extern uint ResumeThread(IntPtr thread);
        [DllImport("kernel32.dll", SetLastError=true)] static extern uint WaitForSingleObject(IntPtr handle, uint milliseconds);
        [DllImport("kernel32.dll", SetLastError=true)] static extern bool GetExitCodeProcess(IntPtr process, out uint code);
        [DllImport("kernel32.dll", SetLastError=true)] static extern bool TerminateProcess(IntPtr process, uint code);
        [DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int kind);
        [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);
        static Exception Failure(string step) { return new Win32Exception(Marshal.GetLastWin32Error(), "Worker process supervision failed at " + step); }
        static string Quote(string value) {
            var b = new StringBuilder("\""); int slashes = 0;
            foreach (char c in value ?? "") {
                if (c == '\\') { slashes++; continue; }
                if (c == '"') { b.Append('\\', slashes * 2 + 1); b.Append(c); slashes = 0; continue; }
                b.Append('\\', slashes); b.Append(c); slashes = 0;
            }
            b.Append('\\', slashes * 2); b.Append('"'); return b.ToString();
        }
        public static int Run(string app, string[] args, string directory) {
            IntPtr job = CreateJobObject(IntPtr.Zero, null);
            if (job == IntPtr.Zero) throw Failure("job creation");
            ProcessInfo process = new ProcessInfo(); bool exited = false;
            try {
                var limits = new ExtendedLimits(); limits.Basic.Flags = 0x2000; // JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
                if (!SetInformationJobObject(job, 9, ref limits, (uint)Marshal.SizeOf(typeof(ExtendedLimits)))) throw Failure("job limits");
                var startup = new StartupInfo(); startup.Size = Marshal.SizeOf(typeof(StartupInfo));
                startup.Flags = 1; startup.ShowWindow = 0;
                startup.Input = GetStdHandle(-10); startup.Output = GetStdHandle(-11); startup.Error = GetStdHandle(-12);
                if (startup.Input != IntPtr.Zero && startup.Input != new IntPtr(-1) && startup.Output != IntPtr.Zero && startup.Output != new IntPtr(-1) && startup.Error != IntPtr.Zero && startup.Error != new IntPtr(-1)) startup.Flags |= 0x100;
                var command = new StringBuilder(Quote(app));
                foreach (string arg in args ?? new string[0]) command.Append(' ').Append(Quote(arg));
                // Assign before any child code runs; neither job nor process handles are inheritable.
                if (!CreateProcess(app, command, IntPtr.Zero, IntPtr.Zero, true, 4, IntPtr.Zero, directory, ref startup, out process)) throw Failure("suspended launch");
                if (!AssignProcessToJobObject(job, process.Process)) throw Failure("job assignment");
                if (ResumeThread(process.Thread) == UInt32.MaxValue) throw Failure("resume");
                if (WaitForSingleObject(process.Process, UInt32.MaxValue) != 0) throw Failure("wait");
                uint code; if (!GetExitCodeProcess(process.Process, out code)) throw Failure("exit status");
                exited = true; return unchecked((int)code);
            } finally {
                if (process.Process != IntPtr.Zero && !exited) TerminateProcess(process.Process, 1);
                if (process.Thread != IntPtr.Zero) CloseHandle(process.Thread);
                if (process.Process != IntPtr.Zero) CloseHandle(process.Process);
                CloseHandle(job);
            }
        }
    }
}
'@
    }
    return [Shahoo.WorkerProcess]::Run($FilePath, $ArgumentList, $WorkingDirectory)
}
