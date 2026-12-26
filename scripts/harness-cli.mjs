#!/usr/bin/env node
/**
 * Unified Harness CLI (zero dependencies).
 *
 * Commands:
 *   node scripts/harness-cli.mjs status
 *   node scripts/harness-cli.mjs targets list
 *   node scripts/harness-cli.mjs targets add <path>
 *   node scripts/harness-cli.mjs release <X.Y.Z> [--dry-run] [--message "summary"]
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLUEPRINT_ROOT = path.resolve(__dirname, "..");
const HARNESS_ROOT = path.resolve(BLUEPRINT_ROOT, "..", "portable-engineering-harness");
const REGISTRY_FILE = path.join(BLUEPRINT_ROOT, ".harness-targets.json");

function readRegistry() {
  if (!fs.existsSync(REGISTRY_FILE)) return { targets: [] };
  return JSON.parse(fs.readFileSync(REGISTRY_FILE, "utf8"));
}

function writeRegistry(data) {
  fs.writeFileSync(REGISTRY_FILE, JSON.stringify(data, null, 2) + "\n", "utf8");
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
  console.log(JSON.stringify({
    blueprint_release: bp.release_version,
    blueprint_verified_harness: bp.executable_harness_latest_verified,
    harness_version: h,
    ssot_parity: parity,
    registered_targets: readRegistry().targets.length,
  }, null, 2));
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
  const entries = reg.targets.map((p) => ({ path: p, exists: fs.existsSync(p) }));
  console.log(JSON.stringify({ targets: entries }, null, 2));
  process.exit(0);
}

if (cmd === "release") {
  const releaseArgs = [path.join(BLUEPRINT_ROOT, "scripts", "release.mjs"), sub, ...rest].filter(Boolean);
  const res = spawnSync(process.execPath, releaseArgs, { stdio: "inherit" });
  process.exit(res.status ?? 1);
}

console.error(`Unknown command: ${cmd}. Use: status | targets [list|add <path>] | release <X.Y.Z>`);
process.exit(1);
