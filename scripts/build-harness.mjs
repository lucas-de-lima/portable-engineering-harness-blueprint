#!/usr/bin/env node
/**
 * Real Deterministic Harness Builder (v1.6.0, zero dependencies).
 *
 * Chains:
 *   1. Blueprint integrity & hygiene (verify-blueprint.mjs)
 *   2. Harness hardening + Hard-Lock suites (test-v1-hardening.mjs) & Blueprint unit tests
 *   3. Standalone pinned-commit release bundle builder (`portable-engineering-harness/scripts/build-release-bundle.mjs`),
 *      optionally producing `--archive <harness-bundle-vX.Y.Z.tar.gz>` + `SHA256SUMS.txt`
 *   4. Cross-repo SSOT version parity check (`BLUEPRINT_STATUS.yaml` <-> `VERSION` <-> `upstream-lock.json`)
 *
 * Usage:
 *   node scripts/build-harness.mjs --out <output-dir> [--archive <file.tar.gz>] [--harness <harness-root>]
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLUEPRINT_ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const archIdx = args.indexOf("--archive");
const hIdx = args.indexOf("--harness");

if (outIdx === -1 || !args[outIdx + 1]) {
  console.error("Usage: node scripts/build-harness.mjs --out <output-dir> [--archive <file.tar.gz>] [--harness <harness-root>]");
  process.exit(1);
}

const OUT_ROOT = path.resolve(args[outIdx + 1]);
const ARCHIVE_PATH = archIdx !== -1 && args[archIdx + 1] ? path.resolve(args[archIdx + 1]) : null;
const HARNESS_ROOT = hIdx !== -1
  ? path.resolve(args[hIdx + 1])
  : path.resolve(BLUEPRINT_ROOT, "..", "portable-engineering-harness");

function fail(step, msg) {
  console.error(`\n[BUILD FAIL] ${step}: ${msg}`);
  process.exit(1);
}

console.log("[BUILD 1/4] Verifying Blueprint & Harness integrity & hygiene...");
const bpRes = spawnSync(process.execPath, [path.join(BLUEPRINT_ROOT, "scripts", "verify-blueprint.mjs")], { stdio: "inherit" });
if (bpRes.status !== 0) fail("Blueprint", "verify-blueprint.mjs failed");

console.log("\n[BUILD 2/4] Running Harness hardening & Blueprint unit tests...");
const testRes = spawnSync(process.execPath, [path.join(HARNESS_ROOT, "scripts", "test-v1-hardening.mjs")], { stdio: "inherit" });
if (testRes.status !== 0) fail("Harness Tests", "test-v1-hardening.mjs failed");
const unitRes = spawnSync(process.execPath, ["--test", path.join(BLUEPRINT_ROOT, "scripts", "test-blueprint-unit.mjs")], { stdio: "inherit" });
if (unitRes.status !== 0) fail("Blueprint Unit Tests", "test-blueprint-unit.mjs failed");

console.log(`\n[BUILD 3/4] Assembling pinned release bundle via build-release-bundle.mjs...`);
const { buildReleaseBundle } = await import(
  `file://${path.join(HARNESS_ROOT, "scripts", "build-release-bundle.mjs").replace(/\\/g, "/")}`
);
const report = buildReleaseBundle({
  harnessRoot: HARNESS_ROOT,
  outRoot: OUT_ROOT,
  archivePath: ARCHIVE_PATH,
});

console.log("\n[BUILD 4/4] Verifying Blueprint <-> Harness <-> Bundle SSOT version parity...");
const statusText = fs.readFileSync(path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint", "BLUEPRINT_STATUS.yaml"), "utf8");
const bpVer = (statusText.match(/executable_harness_latest_verified:\s*"?([^"\r\n]+)"?/) || [])[1]?.trim();
const lock = JSON.parse(fs.readFileSync(path.join(OUT_ROOT, ".harness", "upstream-lock.json"), "utf8").replace(/^\uFEFF/, ""));
if (bpVer !== report.version || (lock.harness_version || lock.version) !== report.version) {
  fail("Version Parity", `Mismatch: blueprint=${bpVer}, harness=${report.version}, lock=${lock.harness_version || lock.version}`);
}

console.log(`\n[BUILD PASS] Ready-to-use Harness v${report.version} built at ${OUT_ROOT}`);
console.log(JSON.stringify(report, null, 2));
