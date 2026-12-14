import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const readScript = (name) =>
  readFileSync(new URL("./windows/" + name + ".ps1", import.meta.url), "utf8");

test(
  "Node executable resolution returns one PATH entry when several installations exist",
  { skip: process.platform !== "win32" },
  (t) => {
    const root = mkdtempSync(join(tmpdir(), "shahoo-node-path-"));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    const first = join(root, "first node");
    const second = join(root, "second node");
    for (const dir of [first, second]) {
      mkdirSync(dir);
      // Lookup only: these files must never be executed.
      writeFileSync(join(dir, "node.exe"), "synthetic executable lookup fixture");
    }
    const helper = fileURLToPath(new URL("./windows/runtime-env.ps1", import.meta.url));
    const quote = (s) => `'${s.replaceAll("'", "''")}'`;
    const command = `$ErrorActionPreference='Stop'; . ${quote(helper)}; $matches=@(Get-Command node.exe -CommandType Application); if($matches.Count -lt 2){throw 'Multiple application fixture not established'}; $selected=@(Resolve-ShahooNodeExecutable node.exe); ConvertTo-Json -Compress -InputObject $selected`;
    const result = spawnSync("powershell.exe", ["-NoProfile", "-Command", command], {
      encoding: "utf8",
      timeout: 15_000,
      env: { ...process.env, PATH: `${first};${second};${process.env.PATH}` },
    });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout), [join(first, "node.exe")]);
  },
);

test("expired-hold task defines its repetition window and bounded execution policy", () => {
  const setup = readScript("setup-server");
  assert.match(
    setup,
    /\$workerTrigger = .*?-RepetitionInterval \(New-TimeSpan -Minutes 5\) -RepetitionDuration \(New-TimeSpan -Days 3650\)/,
  );
  assert.match(
    setup,
    /\$workerSettings = .*?-MultipleInstances IgnoreNew -ExecutionTimeLimit \(New-TimeSpan -Minutes 4\) -StartWhenAvailable/,
  );
  assert.match(
    setup,
    /"SHAHOO_Release_Expired_Holds".*?-Trigger \$workerTrigger -Settings \$workerSettings/,
  );
});

test("Windows worker and monitor share a success-only heartbeat in the logs directory", () => {
  const worker = readScript("release-expired-holds");
  const monitor = readScript("monitor-health");
  assert.match(
    worker,
    /release-expired-holds\.mjs"\).*\r?\nif \(\$workerExitCode -ne 0\) \{ exit \$workerExitCode \}/,
  );
  assert.match(
    worker,
    /"logs\\worker"[\s\S]*WriteAllText\(\(Join-Path \$logDir "worker-heartbeat"\)/,
  );
  assert.match(
    monitor,
    /Join-Path \$ProjectRoot "logs\\worker\\worker-heartbeat"[\s\S]*if \(-not \$heartbeat\)[\s\S]*LastWriteTimeUtc\)\.TotalMinutes -gt 14/,
  );
});

test(
  "worker supervision preserves arguments/exit status and kills descendants when its host dies",
  { skip: process.platform !== "win32" },
  async (t) => {
    const root = mkdtempSync(join(tmpdir(), "shahoo worker job "));
    const helper = fileURLToPath(new URL("./windows/worker-process.ps1", import.meta.url));
    const fixture = join(root, "native child.cjs");
    const runner = join(root, "supervisor.ps1");
    const captured = join(root, "args.json"),
      pidFile = join(root, "pid.json"),
      leafFile = join(root, "leaf.json");
    writeFileSync(
      fixture,
      `const fs=require('node:fs'),{spawn}=require('node:child_process'); const [mode,file,...args]=process.argv.slice(2); if(mode==='exit'){fs.writeFileSync(file,JSON.stringify(args));fs.writeSync(1,'worker stdout sentinel');fs.writeSync(2,'worker stderr sentinel');process.exit(7)} fs.writeFileSync(file,JSON.stringify({pid:process.pid}));if(mode==='hold')spawn(process.execPath,[__filename,'leaf',args[0]],{windowsHide:true,stdio:'ignore'});setInterval(()=>{},1000);`,
    );
    writeFileSync(
      runner,
      `param($Helper,$Node,$Fixture,$Mode,$Marker,$Leaf)\n. $Helper\n$arguments=@($Fixture,$Mode,$Marker);if($Mode -eq 'exit'){$arguments+=@('space value','quote"value','trailing\\')}else{$arguments+=@($Leaf)}\n$code=Invoke-ShahooWorkerProcess -FilePath $Node -ArgumentList $arguments -WorkingDirectory (Split-Path $Fixture)\nexit $code\n`,
    );
    let host;
    let hostClosed;
    const pids = [];
    const alive = (pid) => {
      try {
        process.kill(pid, 0);
        return true;
      } catch {
        return false;
      }
    };
    t.after(async () => {
      if (host?.exitCode === null) host.kill();
      for (const pid of pids) if (alive(pid)) process.kill(pid);
      if (hostClosed) await hostClosed;
      rmSync(root, { recursive: true, force: true, maxRetries: 20, retryDelay: 50 });
    });
    const args = ["-NoProfile", "-File", runner, helper, process.execPath, fixture];
    const exited = spawnSync("powershell.exe", [...args, "exit", captured, leafFile], {
      encoding: "utf8",
      timeout: 20_000,
      windowsHide: true,
    });
    assert.ifError(exited.error);
    assert.equal(exited.status, 7, exited.stderr);
    assert.match(exited.stdout, /worker stdout sentinel/);
    assert.match(exited.stderr, /worker stderr sentinel/);
    assert.deepEqual(JSON.parse(readFileSync(captured, "utf8")), [
      "space value",
      'quote"value',
      "trailing\\",
    ]);
    host = spawn("powershell.exe", [...args, "hold", pidFile, leafFile], {
      windowsHide: true,
      stdio: ["ignore", "ignore", "pipe"],
    });
    hostClosed = new Promise((resolve) => host.once("close", resolve));
    let diagnostic = "";
    host.stderr.on("data", (chunk) => {
      diagnostic = (diagnostic + chunk).slice(-1500);
    });
    const deadline = Date.now() + 20_000;
    while (
      (!existsSync(pidFile) || !existsSync(leafFile)) &&
      Date.now() < deadline &&
      host.exitCode === null
    )
      await new Promise((resolve) => setTimeout(resolve, 50));
    assert.ok(
      existsSync(pidFile) && existsSync(leafFile),
      diagnostic || "Native descendants did not start",
    );
    pids.push(
      JSON.parse(readFileSync(pidFile, "utf8")).pid,
      JSON.parse(readFileSync(leafFile, "utf8")).pid,
    );
    assert.ok(pids.every(alive));
    host.kill(); // Deliberately terminate only the supervisor, never /T or its children.
    const stopped = Date.now() + 5000;
    while (pids.some(alive) && Date.now() < stopped)
      await new Promise((resolve) => setTimeout(resolve, 50));
    assert.ok(
      pids.every((pid) => !alive(pid)),
      "A descendant survived the supervisor job handle closing",
    );
  },
);
