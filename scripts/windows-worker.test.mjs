import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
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
    /release-expired-holds\.mjs\s+if \(\$LASTEXITCODE -ne 0\) \{ exit \$LASTEXITCODE \}/,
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
