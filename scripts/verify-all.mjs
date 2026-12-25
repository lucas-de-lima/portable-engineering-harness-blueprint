#!/usr/bin/env node
/**
 * Master Fail-Fast Verifier (zero dependencies).
 * Single mandatory gate for ANY change, fix, checkpoint, build, or push.
 *
 * Always runs:
 *   1. Blueprint integrity, SSOT status, and hygiene (verify-blueprint.mjs)
 *   2. Blueprint & Harness unit tests (test-blueprint-unit.mjs — 14/14 checks)
 *   3. Harness hardening tests (test-v1-hardening.mjs — 7/7 suites)
 *
 * When --target <dir1,dir2> is explicitly provided, also runs:
 *   4. Target Phase-A verification (verify-phase-a.mjs)
 *   5. Full skills-registry.v1.json (curated_skills) physical check (>= 100B)
 *   6. Duplicate SKILL.md SHA-256 & target roles-catalog.json parity check
 *
 * Usage:
 *   node scripts/verify-all.mjs [--target <dir1,dir2>] [--harness <harness-root>]
 */

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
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

const targets = tIdx !== -1
  ? args[tIdx + 1].split(",").map((p) => path.resolve(p.trim())).filter(Boolean)
  : [];

const steps = [
  {
    name: "Blueprint integrity & hygiene (verify-blueprint.mjs)",
    cmd: process.execPath,
    args: [path.join(BLUEPRINT_ROOT, "scripts", "verify-blueprint.mjs")],
  },
  {
    name: "Blueprint & Harness unit tests (test-blueprint-unit.mjs)",
    cmd: process.execPath,
    args: ["--test", path.join(BLUEPRINT_ROOT, "scripts", "test-blueprint-unit.mjs")],
  },
  {
    name: "Harness hardening tests (test-v1-hardening.mjs)",
    cmd: process.execPath,
    args: [path.join(HARNESS_ROOT, "scripts", "test-v1-hardening.mjs")],
  },
];

for (const targetRoot of targets) {
  if (!fs.existsSync(targetRoot)) {
    console.error(`[VERIFY-ALL FAIL] Target directory not found: ${targetRoot}`);
    process.exit(1);
  }
  steps.push({
    name: `Target Phase-A check (${path.basename(targetRoot)})`,
    cmd: process.execPath,
    args: [path.join(HARNESS_ROOT, "scripts", "verify-phase-a.mjs"), "--target", targetRoot],
  });
}

const totalSteps = targets.length > 0 ? steps.length + 2 : steps.length;

for (let i = 0; i < steps.length; i++) {
  const step = steps[i];
  console.log(`\n[STEP ${i + 1}/${totalSteps}] ${step.name}`);
  const res = spawnSync(step.cmd, step.args, { stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`\n[VERIFY-ALL FAIL] Stopped at step ${i + 1}: ${step.name} (exit=${res.status ?? 1})`);
    process.exit(res.status || 1);
  }
}

if (targets.length > 0) {
  const registryPath = path.join(HARNESS_ROOT, "config", "skills-registry.v1.json");
  const rolesPath = path.join(HARNESS_ROOT, "config", "roles-catalog.v1.json");
  const registry = JSON.parse(fs.readFileSync(registryPath, "utf8").replace(/^\uFEFF/, ""));
  const skillEntries = registry.curated_skills || [];
  if (skillEntries.length === 0) {
    console.error("[VERIFY-ALL FAIL] skills-registry.v1.json has no 'curated_skills' entries!");
    process.exit(1);
  }

  console.log(`\n[STEP ${steps.length + 1}/${totalSteps}] Target curated_skills physical check`);
  const missing = [];
  for (const targetRoot of targets) {
    for (const entry of skillEntries) {
      if (!entry.installed_path) continue;
      const full = path.join(targetRoot, entry.installed_path);
      if (!fs.existsSync(full) || fs.statSync(full).size < 100) {
        missing.push(`${path.basename(targetRoot)}: ${entry.installed_path}`);
      }
    }
  }
  if (missing.length > 0) {
    console.error(`[VERIFY-ALL FAIL] ${missing.length} skill(s) missing or empty:\n  - ${missing.join("\n  - ")}`);
    process.exit(1);
  }

  console.log(`\n[STEP ${steps.length + 2}/${totalSteps}] Target SKILL.md SHA-256 uniqueness & roles-catalog parity`);
  const srcRolesRaw = fs.readFileSync(rolesPath, "utf8").replace(/\r\n/g, "\n");
  const parityErrors = [];
  for (const targetRoot of targets) {
    const hashMap = new Map();
    for (const entry of skillEntries) {
      if (!entry.installed_path) continue;
      const full = path.join(targetRoot, entry.installed_path);
      const h = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
      if (hashMap.has(h)) {
        parityErrors.push(`${path.basename(targetRoot)}: DUPLICATE SKILL.md SHA-256 between '${hashMap.get(h)}' and '${entry.skill_id}'`);
      } else {
        hashMap.set(h, entry.skill_id);
      }
    }
    const tgtRolesPath = path.join(targetRoot, ".harness", "upstream", "roles", "roles-catalog.json");
    if (fs.existsSync(tgtRolesPath)) {
      const tgtRolesRaw = fs.readFileSync(tgtRolesPath, "utf8").replace(/\r\n/g, "\n");
      if (tgtRolesRaw !== srcRolesRaw) {
        parityErrors.push(`${path.basename(targetRoot)}: .harness/upstream/roles/roles-catalog.json differs from config/roles-catalog.v1.json`);
      }
    }
  }
  if (parityErrors.length > 0) {
    console.error(`[VERIFY-ALL FAIL] Integrity/parity issue(s):\n  - ${parityErrors.join("\n  - ")}`);
    process.exit(1);
  }
}

console.log(`\n[VERIFY-ALL PASS] All ${totalSteps}/${totalSteps} chained checks succeeded.`);
