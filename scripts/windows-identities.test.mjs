import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "node:test";

const read = (file) => readFileSync(new URL(`./windows/${file}.ps1`, import.meta.url), "utf8");

test(
  "identity provisioning rejects unsafe backup roots at parameter binding before host setup",
  { skip: process.platform !== "win32" },
  () => {
    const script = fileURLToPath(new URL("./windows/prepare-identities.ps1", import.meta.url));
    for (const root of ["relative-backups", "C:\\", "\\\\server\\share\\backups"]) {
      const result = spawnSync(
        "powershell.exe",
        ["-NoProfile", "-File", script, "-BackupRoot", root, "-Apply"],
        { encoding: "utf8", timeout: 15_000 },
      );
      assert.ifError(result.error);
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /BackupRoot/);
      assert.match(result.stderr, /Validation|Cannot validate/i);
    }
  },
);

test("host registrations cannot silently return to SYSTEM or elevated tasks", () => {
  const setup = read("setup-server");
  assert.doesNotMatch(setup, /-User\s+["']SYSTEM["']/i);
  assert.match(read("identity"), /Principal.LogonType = 2/);
  assert.match(read("identity"), /Principal.RunLevel = 0/);
  for (const role of ["ShahooWorker", "ShahooDbBackup", "ShahooMediaBackup", "ShahooMonitor"]) {
    assert.match(setup, new RegExp(`-Account "${role}"`));
  }
  for (const right of [
    "SeBatchLogonRight",
    "SeDenyInteractiveLogonRight",
    "SeDenyRemoteInteractiveLogonRight",
    "SeDenyNetworkLogonRight",
  ]) {
    assert.ok(read("identity").includes(right));
  }
  assert.match(read("prepare-identities"), /Grant-ShahooBatchLogon \$name/);
  for (const file of ["install-service", "install-caddy-service"]) {
    assert.match(read(file), /"ObjectName", "NT SERVICE\\\$ServiceName"/);
    assert.match(read(file), /Protect-ShahooServiceRegistry \$ServiceName/);
  }
});

test(
  "restore entry points reject unrelated service/task names before reading configuration",
  { skip: process.platform !== "win32" },
  () => {
    const cases = [
      ["restore-db", ["-ExpectedDatabase", "shahoo_test", "-AppService", "Spooler"]],
      ["restore-db", ["-ExpectedDatabase", "shahoo_test", "-WorkerTask", "UnrelatedTask"]],
      ["restore-media", ["-AppService", "Spooler"]],
    ];
    for (const [name, args] of cases) {
      const script = fileURLToPath(new URL(`./windows/${name}.ps1`, import.meta.url));
      const result = spawnSync("powershell.exe", ["-NoProfile", "-File", script, ...args], {
        encoding: "utf8",
        timeout: 15_000,
      });
      assert.ifError(result.error);
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, /AppService|WorkerTask/);
      assert.match(result.stderr, /Validation|Cannot validate/i);
    }
  },
);

test("batch entry points select role-specific files instead of operator secrets", () => {
  const worker = read("release-expired-holds");
  assert.match(worker, /Read-ShahooTaskEnv.*?"\.env.worker"/);
  assert.match(read("backup-db"), /\$EnvFile = "\.env.backup"/);
  assert.match(read("backup-media"), /\$EnvFile = "\.env.media"/);
  assert.doesNotMatch(read("setup-server"), /-EnvFile \.env.admin/);
});

test("native CI exercises real service and all four task tokens", () => {
  const host = read("test-host");
  assert.match(host, /Test-ShahooServiceAccess/);
  assert.match(host, /Test-ShahooTaskAccess/);
  for (const name of [
    "SHAHOO_Release_Expired_Holds",
    "SHAHOO_Daily_Database_Backup",
    "SHAHOO_Daily_Media_Backup",
  ]) {
    assert.match(host, new RegExp(`Invoke-ShahooTestTask "${name}"`));
  }
  assert.match(host, /Test-ShahooMonitorTask/);
  const probe = read("test-identities");
  assert.match(probe, /Application identity isolation failed/);
  assert.match(probe, /Task registry isolation failed/);
  assert.match(probe, /Task backup-content isolation failed/);
});
