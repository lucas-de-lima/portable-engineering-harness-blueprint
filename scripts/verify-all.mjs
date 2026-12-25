#!/usr/bin/env node
/**
 * Chained Fail-Fast Verifier (zero dependencies).
 * Runs all mandatory checks in sequence and exits 1 on the FIRST failure:
 *   1. Blueprint integrity, SSOT status, and hygiene (verify-blueprint.mjs)
 *   2. Executable Harness hardening tests (test-v1-hardening.mjs)
 *   3. Target project physical Phase-A check (verify-phase-a.mjs)
 *   4. Full skills-registry.v1.json physical check (every installed_path exists & >= 100 bytes)
 *
 * Usage:
 *   node scripts/verify-all.mjs [--target <root1,root2>] [--harness <harness-root>]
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

const rawTargets = tIdx !== -1
  ? args[tIdx + 1].split(",").map((p) => path.resolve(p.trim())).filter(Boolean)
  : [path.resolve(BLUEPRINT_ROOT, "..", "quorum-assembleias")];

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

for (const targetRoot of rawTargets) {
  if (!fs.existsSync(targetRoot)) {
    console.error(`[FAIL] Target directory not found: ${targetRoot}`);
    process.exit(1);
  }
  steps.push({
    name: `Target Phase-A check (${path.basename(targetRoot)})`,
    cmd: process.execPath,
    args: [
      path.join(HARNESS_ROOT, "scripts", "verify-phase-a.mjs"),
      "--target",
      targetRoot,
    ],
  });
}

for (let i = 0; i < steps.length; i++) {
  const step = steps[i];
  console.log(`\n[STEP ${i + 1}/${steps.length + 1}] ${step.name}`);
  const res = spawnSync(step.cmd, step.args, { stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`\n[VERIFY-ALL FAIL] Stopped at step ${i + 1}: ${step.name} (exit=${res.status ?? 1})`);
    process.exit(res.status || 1);
  }
}

// Final step: verify EVERY skill in skills-registry.v1.json exists and is non-empty (>= 100 bytes)
console.log(`\n[STEP ${steps.length + 1}/${steps.length + 1}] Full skills-registry.v1.json physical check`);
const registryPath = path.join(HARNESS_ROOT, "config", "skills-registry.v1.json");
if (!fs.existsSync(registryPath)) {
  console.error(`[VERIFY-ALL FAIL] Missing registry: ${registryPath}`);
  process.exit(1);
}
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8").replace(/^\uFEFF/, ""));
const skillEntries = registry.curated_skills;
if (!Array.isArray(skillEntries) || skillEntries.length === 0) {
  console.error(`[VERIFY-ALL FAIL] skills-registry.v1.json has no 'curated_skills' entries!`);
  process.exit(1);
}
const missingOrEmpty = [];
for (const targetRoot of rawTargets) {
  for (const entry of skillEntries) {
    if (!entry.installed_path) continue;
    const full = path.join(targetRoot, entry.installed_path);
    if (!fs.existsSync(full)) {
      missingOrEmpty.push(`${path.basename(targetRoot)}: MISSING ${entry.installed_path}`);
      continue;
    }
    const stat = fs.statSync(full);
    if (stat.size < 100) {
      missingOrEmpty.push(`${path.basename(targetRoot)}: EMPTY/STUB (${stat.size}B) ${entry.installed_path}`);
    }
  }
}
if (missingOrEmpty.length > 0) {
  console.error(`\n[VERIFY-ALL FAIL] ${missingOrEmpty.length} skill(s) missing or empty in target(s):`);
  for (const item of missingOrEmpty) console.error(`  - ${item}`);
  process.exit(1);
}

// Cross-check: every skill_id -> role_id in skills-registry.v1.json MUST exist in roles-catalog.v1.json
console.log(`\n[STEP ${steps.length + 2}/${steps.length + 2}] Cross-check skills-registry.v1.json <-> roles-catalog.v1.json`);
const rolesCatalogPath = path.join(HARNESS_ROOT, "config", "roles-catalog.v1.json");
const rolesCatalog = JSON.parse(fs.readFileSync(rolesCatalogPath, "utf8").replace(/^\uFEFF/, ""));
const roleList = rolesCatalog.roles || rolesCatalog;
const unmapped = [];
for (const s of skillEntries) {
  for (const rid of s.role_ids || []) {
    const r = roleList.find((x) => x.roleId === rid || x.id === rid);
    if (!r) {
      unmapped.push(`UNKNOWN role_id '${rid}' referenced by skill '${s.skill_id}'`);
      continue;
    }
    const cs = r.curated_skills || [];
    if (!cs.some((c) => (typeof c === "string" ? c : c.skill_id) === s.skill_id || (typeof c === "string" && c.includes(s.skill_id)))) {
      unmapped.push(`${s.skill_id} -> ${rid}`);
    }
  }
}
if (unmapped.length > 0) {
  console.error(`\n[VERIFY-ALL FAIL] ${unmapped.length} role->skill mapping(s) invalid or missing in roles-catalog.v1.json:`);
  for (const u of unmapped) console.error(`  - ${u}`);
  process.exit(1);
}

// Step 6: SSOT version parity (BLUEPRINT_STATUS.yaml <-> Harness VERSION <-> target upstream-lock.json)
console.log(`\n[STEP ${steps.length + 3}/${steps.length + 4}] SSOT version parity check`);
const statusText = fs.readFileSync(path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint", "BLUEPRINT_STATUS.yaml"), "utf8");
const bpVerMatch = statusText.match(/executable_harness_latest_verified:\s*"?([^"\r\n]+)"?/);
const harnessVer = fs.readFileSync(path.join(HARNESS_ROOT, "VERSION"), "utf8").trim();
const versionErrors = [];
if (!bpVerMatch || bpVerMatch[1].trim() !== harnessVer) {
  versionErrors.push(`BLUEPRINT_STATUS.yaml (${bpVerMatch ? bpVerMatch[1].trim() : "missing"}) != Harness VERSION (${harnessVer})`);
}
for (const targetRoot of rawTargets) {
  const lockPath = path.join(targetRoot, ".harness", "upstream-lock.json");
  if (fs.existsSync(lockPath)) {
    const lock = JSON.parse(fs.readFileSync(lockPath, "utf8").replace(/^\uFEFF/, ""));
    const lockVer = lock.harness_version || lock.version;
    if (lockVer !== harnessVer) {
      versionErrors.push(`${path.basename(targetRoot)} upstream-lock.json (${lockVer}) != Harness VERSION (${harnessVer})`);
    }
  }
}
if (versionErrors.length > 0) {
  console.error(`\n[VERIFY-ALL FAIL] Version parity mismatch:`);
  for (const ve of versionErrors) console.error(`  - ${ve}`);
  process.exit(1);
}

// Step 7: Duplicate SKILL.md SHA-256 detection + target roles-catalog.json parity
console.log(`\n[STEP ${steps.length + 4}/${steps.length + 4}] SKILL.md duplicate SHA-256 & target roles-catalog parity`);
const shaErrors = [];
const srcRolesRaw = fs.readFileSync(rolesCatalogPath, "utf8").replace(/\r\n/g, "\n");
for (const targetRoot of rawTargets) {
  const hashMap = new Map();
  for (const entry of skillEntries) {
    if (!entry.installed_path) continue;
    const full = path.join(targetRoot, entry.installed_path);
    const h = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
    if (hashMap.has(h)) {
      shaErrors.push(`${path.basename(targetRoot)}: DUPLICATE SKILL.md content between '${hashMap.get(h)}' and '${entry.skill_id}'`);
    } else {
      hashMap.set(h, entry.skill_id);
    }
  }
  const tgtRolesPath = path.join(targetRoot, ".harness", "upstream", "roles", "roles-catalog.json");
  if (fs.existsSync(tgtRolesPath)) {
    const tgtRolesRaw = fs.readFileSync(tgtRolesPath, "utf8").replace(/\r\n/g, "\n");
    if (tgtRolesRaw !== srcRolesRaw) {
      shaErrors.push(`${path.basename(targetRoot)}: .harness/upstream/roles/roles-catalog.json is out of sync with Harness config/roles-catalog.v1.json`);
    }
  }
}
if (shaErrors.length > 0) {
  console.error(`\n[VERIFY-ALL FAIL] Integrity/parity issue(s):`);
  for (const se of shaErrors) console.error(`  - ${se}`);
  process.exit(1);
}

console.log(`\n[VERIFY-ALL PASS] All ${steps.length + 4}/${steps.length + 4} chained checks succeeded.`);
