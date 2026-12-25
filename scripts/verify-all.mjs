#!/usr/bin/env node
/**
 * Chained Fail-Fast Verifier (zero dependencies).
 * Runs all mandatory checks in sequence and exits 1 on the FIRST failure:
 *   1. Blueprint integrity, SSOT status, and hygiene (verify-blueprint.mjs)
 *   2. Executable Harness hardening tests (test-v1-hardening.mjs)
 *   3. Target project physical Phase-A check including SKILL.md files (verify-phase-a.mjs)
 *
 * Usage:
 *   node scripts/verify-all.mjs [--target <target-project-root>] [--harness <harness-root>]
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLUEPRINT_ROOT = path.resolve(__dirname, "..");

const args = process.argv.slice(2);
const hIdx = args.indexOf("--harness");
const tIdx = args.indexOf("--target");

const HARNESS_ROOT = hIdx !== -1
  ? path.resolve(args[hIdx + 1])
  : path.resolve(BLUEPRINT_ROOT, "..", "portable-engineering-harness");

const TARGET_ROOT = tIdx !== -1
  ? path.resolve(args[tIdx + 1])
  : path.resolve(BLUEPRINT_ROOT, "..", "quorum-assembleias");

const steps = [
  {
    name: "Blueprint integrity & hygiene (verify-blueprint.mjs)",
    cmd: process.execPath,
    args: [path.join(BLUEPRINT_ROOT, "scripts", "verify-blueprint.mjs")],
  },
  {
    name: "Harness hardening tests (test-v1-hardening.mjs)",
    cmd: process.execPath,
    args: [path.join(HARNESS_ROOT, "scripts", "test-v1-hardening.mjs")],
  },
];

if (fs.existsSync(TARGET_ROOT)) {
  steps.push({
    name: `Target Phase-A & physical SKILL.md check (${path.basename(TARGET_ROOT)})`,
    cmd: process.execPath,
    args: [
      path.join(HARNESS_ROOT, "scripts", "verify-phase-a.mjs"),
      "--target",
      TARGET_ROOT,
    ],
  });
} else {
  console.error(`[FAIL] Target directory not found: ${TARGET_ROOT}`);
  process.exit(1);
}

for (let i = 0; i < steps.length; i++) {
  const step = steps[i];
  console.log(`\n[STEP ${i + 1}/${steps.length}] ${step.name}`);
  const res = spawnSync(step.cmd, step.args, { stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`\n[VERIFY-ALL FAIL] Stopped at step ${i + 1}: ${step.name} (exit=${res.status ?? 1})`);
    process.exit(res.status || 1);
  }
}

console.log(`\n[VERIFY-ALL PASS] All ${steps.length}/${steps.length} chained checks succeeded.`);
