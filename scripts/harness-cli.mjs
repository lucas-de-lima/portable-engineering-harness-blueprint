#!/usr/bin/env node
/**
 * Unified Harness CLI (v1.6.0, zero dependencies).
 * Stores local target registry in `~/.harness/targets.json` (never inside public Git).
 *
 * Commands:
 *   node scripts/harness-cli.mjs status
 *   node scripts/harness-cli.mjs targets [list | add <path> | remove <path> | prune]
 *   node scripts/harness-cli.mjs propagate [--dry-run]
 *   node scripts/harness-cli.mjs build --out <dir> [--archive <file.tar.gz>]
 *   node scripts/harness-cli.mjs release <X.Y.Z> [--dry-run] [--message "summary"]
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLUEPRINT_ROOT = path.resolve(__dirname, "..");
const HARNESS_ROOT = path.resolve(BLUEPRINT_ROOT, "..", "portable-engineering-harness");
const REGISTRY_FILE = path.join(os.homedir(), ".harness", "targets.json");

function readRegistry() {
  if (!fs.existsSync(REGISTRY_FILE)) return { schema_version: 1, targets: [] };
  const parsed = JSON.parse(fs.readFileSync(REGISTRY_FILE, "utf8"));
  return { schema_version: 1, targets: Array.isArray(parsed.targets) ? parsed.targets : [] };
}

function writeRegistry(data) {
  fs.mkdirSync(path.dirname(REGISTRY_FILE), { recursive: true });
  fs.writeFileSync(REGISTRY_FILE, JSON.stringify({ schema_version: 1, targets: data.targets }, null, 2) + "\n", "utf8");
}

function readBlueprintVersions() {
  const text = fs.readFileSync(path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint", "BLUEPRINT_STATUS.yaml"), "utf8");
  const rel = text.match(/release_version:\s*"([^"]+)"/)?.[1] || "unknown";
  const exec = text.match(/executable_harness_latest_verified:\s*"([^"]+)"/)?.[1] || "unknown";
  return { release_version: rel, executable_harness_latest_verified: exec };
}

function readHarnessVersion() {
  const vp = path.join(HARNESS_ROOT, "VERSION");
  return fs.existsSync(vp) ? fs.readFileSync(vp, "utf8").trim() : "missing";
}

const [, , cmd, sub, ...rest] = process.argv;

if (!cmd || cmd === "status") {
  const bp = readBlueprintVersions();
  const h = readHarnessVersion();
  const parity = bp.executable_harness_latest_verified === h;
  const reg = readRegistry();
  const existingTargets = reg.targets.filter((p) => fs.existsSync(p));
  console.log(
    JSON.stringify(
      {
        blueprint_release: bp.release_version,
        blueprint_verified_harness: bp.executable_harness_latest_verified,
        harness_version: h,
        ssot_parity: parity,
        registry_path: REGISTRY_FILE,
        registered_targets: reg.targets.length,
        reachable_targets: existingTargets.length,
        stale_targets: reg.targets.length - existingTargets.length,
      },
      null,
      2
    )
  );
  process.exit(parity ? 0 : 1);
}

if (cmd === "targets") {
  const reg = readRegistry();
  if (sub === "add") {
    const targetPath = rest[0] ? path.resolve(rest[0]) : null;
    if (!targetPath) {
      console.error("Usage: node scripts/harness-cli.mjs targets add <path>");
      process.exit(1);
    }
    if (!fs.existsSync(targetPath)) {
      console.error(`[HARNESS-CLI FAIL] Target path does not exist: ${targetPath}`);
      process.exit(1);
    }
    if (!reg.targets.includes(targetPath)) {
      reg.targets.push(targetPath);
      reg.targets.sort();
      writeRegistry(reg);
    }
    console.log(JSON.stringify({ ok: true, added: targetPath, total: reg.targets.length }, null, 2));
    process.exit(0);
  }

  if (sub === "remove") {
    const targetPath = rest[0] ? path.resolve(rest[0]) : null;
    if (!targetPath) {
      console.error("Usage: node scripts/harness-cli.mjs targets remove <path>");
      process.exit(1);
    }
    const before = reg.targets.length;
    reg.targets = reg.targets.filter((p) => path.resolve(p).toLowerCase() !== targetPath.toLowerCase());
    writeRegistry(reg);
    console.log(JSON.stringify({ ok: true, removed: before - reg.targets.length, total: reg.targets.length }, null, 2));
    process.exit(0);
  }

  if (sub === "prune") {
    const removed = reg.targets.filter((p) => !fs.existsSync(p));
    reg.targets = reg.targets.filter((p) => fs.existsSync(p));
    writeRegistry(reg);
    console.log(JSON.stringify({ ok: true, pruned: removed, remaining: reg.targets.length }, null, 2));
    process.exit(0);
  }

  const entries = reg.targets.map((p) => ({
    path: p,
    exists: fs.existsSync(p),
    hasHarness: fs.existsSync(path.join(p, ".harness")),
  }));
  console.log(JSON.stringify({ registry_path: REGISTRY_FILE, targets: entries }, null, 2));
  process.exit(0);
}

if (cmd === "propagate") {
  const dryRun = [sub, ...rest].includes("--dry-run");
  const reg = readRegistry();
  const updater = path.join(HARNESS_ROOT, "src", "adapters", "local", "harness-update.mjs");
  const doctor = path.join(HARNESS_ROOT, "src", "adapters", "local", "harness-doctor.mjs");
  const results = [];
  let failed = false;

  for (const t of reg.targets) {
    if (!fs.existsSync(t)) {
      results.push({ target: t, ok: false, reason: "missing_on_disk (run `targets prune` or `targets add <new-path>`)" });
      failed = true;
      continue;
    }
    const flag = dryRun ? "--check" : "--apply";
    const uRes = spawnSync(process.execPath, [updater, "--target", t, flag, "--from", HARNESS_ROOT], { encoding: "utf8" });
    if (uRes.status !== 0) {
      results.push({ target: t, ok: false, stderr: uRes.stderr?.trim() || uRes.stdout?.trim() });
      failed = true;
      continue;
    }
    const dRes = dryRun
      ? { status: 0 }
      : spawnSync(process.execPath, [doctor, "--target", t], { encoding: "utf8" });
    results.push({
      target: t,
      ok: dRes.status === 0,
      mode: dryRun ? "check" : "applied",
    });
    if (dRes.status !== 0) failed = true;
  }

  console.log(JSON.stringify({ ok: !failed, dryRun, results }, null, 2));
  process.exit(failed ? 1 : 0);
}

if (cmd === "build") {
  const buildArgs = [path.join(BLUEPRINT_ROOT, "scripts", "build-harness.mjs"), sub, ...rest].filter(Boolean);
  const res = spawnSync(process.execPath, buildArgs, { stdio: "inherit" });
  process.exit(res.status ?? 1);
}

if (cmd === "release") {
  const releaseArgs = [path.join(BLUEPRINT_ROOT, "scripts", "release.mjs"), sub, ...rest].filter(Boolean);
  const res = spawnSync(process.execPath, releaseArgs, { stdio: "inherit" });
  process.exit(res.status ?? 1);
}

console.error("Unknown command. Use: status | targets [list|add|remove|prune] | propagate [--dry-run] | build --out <dir> | release <X.Y.Z>");
process.exit(1);
