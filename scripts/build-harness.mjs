#!/usr/bin/env node
/**
 * Real Deterministic Harness Builder (zero dependencies).
 * Builds a complete, ready-to-use .harness/ package into --out <dir> and
 * fails closed (exit 1) if ANY check fails:
 *   1. Blueprint integrity & hygiene (verify-blueprint.mjs)
 *   2. Harness hardening tests (test-v1-hardening.mjs)
 *   3. Deploy .harness/upstream/ + upstream-lock.json via harness-update.mjs
 *   4. Resolve & copy ALL 34 curated SKILL.md files from skills-sources/
 *   5. Run full integrity verification on the BUILT output:
 *      - Every skill in curated_skills physically exists & >= 100 bytes
 *      - Every skill_id -> role_id exists in roles-catalog.v1.json (no ghost roles)
 *      - Every role's curated_skills list contains its mapped skills
 *      - Zero duplicate SKILL.md SHA-256 across different skill_ids
 *      - Version parity (BLUEPRINT_STATUS.yaml <-> VERSION <-> upstream-lock.json)
 *      - Built roles-catalog.json matches Harness config/roles-catalog.v1.json
 *   6. Writes build-report.json in the output directory.
 *
 * Usage:
 *   node scripts/build-harness.mjs --out <output-dir> [--harness <harness-root>]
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
const outIdx = args.indexOf("--out");
const hIdx = args.indexOf("--harness");

if (outIdx === -1 || !args[outIdx + 1]) {
  console.error("Usage: node scripts/build-harness.mjs --out <output-dir> [--harness <harness-root>]");
  process.exit(1);
}

const OUT_ROOT = path.resolve(args[outIdx + 1]);
const HARNESS_ROOT = hIdx !== -1
  ? path.resolve(args[hIdx + 1])
  : path.resolve(BLUEPRINT_ROOT, "..", "portable-engineering-harness");

function fail(step, msg) {
  console.error(`\n[BUILD FAIL] ${step}: ${msg}`);
  process.exit(1);
}

function findSkillFile(sourcesRoot, skillId, relHint) {
  const aliases = {
    "web-quality-seo": path.join(sourcesRoot, "web-quality-skills", "skills", "seo", "SKILL.md"),
    "roadmap-management": path.join(sourcesRoot, "anthropic-pm", "product-management", "skills", "roadmap-update", "SKILL.md"),
    "user-research-synthesis": path.join(sourcesRoot, "anthropic-pm", "product-management", "skills", "synthesize-research", "SKILL.md"),
    "stakeholder-comms": path.join(sourcesRoot, "anthropic-pm", "product-management", "skills", "stakeholder-update", "SKILL.md"),
  };
  if (aliases[skillId] && fs.existsSync(aliases[skillId])) return aliases[skillId];
  const candidates = [
    path.join(sourcesRoot, "ecc", "skills", skillId, "SKILL.md"),
    path.join(sourcesRoot, "anthropics-skills", "skills", skillId, "SKILL.md"),
    path.join(sourcesRoot, "web-quality-skills", "skills", skillId === "web-quality-seo" ? "seo" : skillId, "SKILL.md"),
    path.join(sourcesRoot, "matt-pocock", skillId, "SKILL.md"),
    path.join(sourcesRoot, "matt-pocock", "skills", skillId, "SKILL.md"),
    path.join(sourcesRoot, "trailofbits", "skills", skillId, "SKILL.md"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  // Fallback: check relHint or recursive scan for <skillId>/SKILL.md
  if (relHint) {
    const clean = relHint.replace(/\\/g, "/");
    for (const sub of fs.readdirSync(sourcesRoot)) {
      const p = path.join(sourcesRoot, sub, clean);
      if (fs.existsSync(p)) return p;
    }
  }
  // Targeted recursive search limited to skills folders
  const targetFolder = skillId === "web-quality-seo" ? "seo" : skillId;
  const stack = [sourcesRoot];
  while (stack.length > 0) {
    const cur = stack.pop();
    if (!fs.existsSync(cur)) continue;
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.name === ".git" || ent.name === "node_modules") continue;
      const full = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === targetFolder && fs.existsSync(path.join(full, "SKILL.md"))) {
          return path.join(full, "SKILL.md");
        }
        stack.push(full);
      }
    }
  }
  return null;
}

// 1. Verify Blueprint
console.log("[BUILD 1/5] Verifying Blueprint integrity & hygiene...");
const bpRes = spawnSync(process.execPath, [path.join(BLUEPRINT_ROOT, "scripts", "verify-blueprint.mjs")], { stdio: "inherit" });
if (bpRes.status !== 0) fail("Blueprint", "verify-blueprint.mjs failed");

// 2. Verify Harness tests & Blueprint unit tests
console.log("\n[BUILD 2/5] Running Harness hardening & Blueprint unit tests...");
const testRes = spawnSync(process.execPath, [path.join(HARNESS_ROOT, "scripts", "test-v1-hardening.mjs")], { stdio: "inherit" });
if (testRes.status !== 0) fail("Harness Tests", "test-v1-hardening.mjs failed");
const unitRes = spawnSync(process.execPath, ["--test", path.join(BLUEPRINT_ROOT, "scripts", "test-blueprint-unit.mjs")], { stdio: "inherit" });
if (unitRes.status !== 0) fail("Blueprint Unit Tests", "test-blueprint-unit.mjs failed");

// 3. Stage clean output directory & copy upstream/ via harness-update.mjs logic (without failing before skills are copied)
console.log(`\n[BUILD 3/5] Assembling .harness/ payload in ${OUT_ROOT}...`);
fs.rmSync(OUT_ROOT, { recursive: true, force: true });
fs.mkdirSync(OUT_ROOT, { recursive: true });

// Dynamically import applyUpdateFromSource from harness-update.mjs
const { applyUpdateFromSource } = await import(
  `file://${path.join(HARNESS_ROOT, "src", "adapters", "local", "harness-update.mjs").replace(/\\/g, "/")}`
);
const applied = applyUpdateFromSource({ targetRoot: OUT_ROOT, fromSource: HARNESS_ROOT });
console.log(`  upstream/ assembled (version=${applied.version}, managedFiles=${applied.managedFileCount})`);

// 4. Copy ALL curated SKILL.md files from skills-sources/ (auto-cloning missing upstream repos)
console.log("\n[BUILD 4/5] Installing physical curated SKILL.md files & Phase-A scaffold...");
const sourcesRoot = path.join(HARNESS_ROOT, ".harness-local", "skills-sources");
fs.mkdirSync(sourcesRoot, { recursive: true });
const upstreamRepos = [
  ["ecc", "https://github.com/affaan-m/ECC.git"],
  ["matt-pocock", "https://github.com/mattpocock/skills.git"],
  ["trailofbits", "https://github.com/trailofbits/skills.git"],
  ["anthropic-pm", "https://github.com/anthropics/knowledge-work-plugins.git"],
  ["anthropics-skills", "https://github.com/anthropics/skills.git"],
  ["web-quality-skills", "https://github.com/addyosmani/web-quality-skills.git"],
];
for (const [dirName, repoUrl] of upstreamRepos) {
  const dest = path.join(sourcesRoot, dirName);
  if (!fs.existsSync(dest)) {
    console.log(`  [AUTO-CLONE] Missing ${dirName} — cloning from ${repoUrl}...`);
    const cRes = spawnSync("git", ["clone", "--depth", "1", repoUrl, dest], { stdio: "inherit" });
    if (cRes.status !== 0) fail("Auto-Clone", `Failed to clone ${repoUrl} into ${dest}`);
  }
}
const registryPath = path.join(HARNESS_ROOT, "config", "skills-registry.v1.json");
const rolesPath = path.join(HARNESS_ROOT, "config", "roles-catalog.v1.json");
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8").replace(/^\uFEFF/, ""));
const rolesCatalog = JSON.parse(fs.readFileSync(rolesPath, "utf8").replace(/^\uFEFF/, ""));
const skillEntries = registry.curated_skills || [];
if (skillEntries.length === 0) fail("Skills", "skills-registry.v1.json has empty curated_skills");

// Collect union of all skills from registry + roles-catalog.v1.json
const allSkillsMap = new Map();
for (const entry of skillEntries) {
  allSkillsMap.set(entry.skill_id, { skill_id: entry.skill_id, source: entry.source, path: entry.path, installed_path: entry.installed_path });
}
const roleList = rolesCatalog.roles || rolesCatalog;
for (const r of roleList) {
  for (const cs of r.curated_skills || []) {
    const sid = typeof cs === "string" ? path.basename(path.dirname(cs)) : cs.skill_id;
    const ipath = typeof cs === "string" ? cs : cs.path;
    if (sid && ipath && !allSkillsMap.has(sid)) {
      allSkillsMap.set(sid, { skill_id: sid, source: "roles-catalog", path: null, installed_path: ipath });
    }
  }
}

let installedCount = 0;
const missingSources = [];
for (const entry of allSkillsMap.values()) {
  const srcFile = findSkillFile(sourcesRoot, entry.skill_id, entry.path);
  if (!srcFile) {
    missingSources.push(`${entry.skill_id} (source=${entry.source}, path=${entry.path})`);
    continue;
  }
  const dstFile = path.join(OUT_ROOT, entry.installed_path);
  fs.mkdirSync(path.dirname(dstFile), { recursive: true });
  fs.copyFileSync(srcFile, dstFile);
  installedCount++;
}
if (missingSources.length > 0) {
  fail("Skills Copy", `Could not find ${missingSources.length} SKILL.md source(s):\n  - ${missingSources.join("\n  - ")}`);
}
console.log(`  Installed ${installedCount}/${allSkillsMap.size} physical SKILL.md files (registry + roles-catalog).`);

// Write minimal Phase-A scaffold files
fs.writeFileSync(
  path.join(OUT_ROOT, "AGENTS.md"),
  "<!-- HARNESS:START -->\nBefore doing any work, read `.harness/AGENTS.md`.\n<!-- HARNESS:END -->\n",
  "utf8"
);
fs.writeFileSync(
  path.join(OUT_ROOT, ".gitignore"),
  "<!-- HARNESS:START -->\n.harness/runs/\n.harness-local/\n<!-- HARNESS:END -->\n",
  "utf8"
);
fs.writeFileSync(
  path.join(OUT_ROOT, ".harness", "AGENTS.md"),
  "# Harness Thin Index\n\nRead `.harness/upstream/CORE_PROTOCOL.md` and `.harness/PROJECT_OVERRIDES.md`.\n",
  "utf8"
);
fs.writeFileSync(
  path.join(OUT_ROOT, ".harness", "project-manifest.yaml"),
  `schema_version: 2\nharness_version: "${applied.version}"\nonboarding_status: pending\nwork_mode: onboarding\n`,
  "utf8"
);
fs.writeFileSync(
  path.join(OUT_ROOT, ".harness", "MEMORY.md"),
  "# Project Memory\n\nOnboarding pending.\n",
  "utf8"
);

// 5. Full non-naive verification on the built artifact
console.log("\n[BUILD 5/5] Verifying built package (Phase-A, roles, skills, SHA-256, version parity)...");
const errors = [];
const hashMap = new Map();

for (const entry of skillEntries) {
  const full = path.join(OUT_ROOT, entry.installed_path);
  if (!fs.existsSync(full) || fs.statSync(full).size < 100) {
    errors.push(`Missing or empty built skill: ${entry.installed_path}`);
    continue;
  }
  const h = crypto.createHash("sha256").update(fs.readFileSync(full)).digest("hex");
  if (hashMap.has(h)) {
    errors.push(`Duplicate SKILL.md SHA-256: '${hashMap.get(h)}' and '${entry.skill_id}'`);
  } else {
    hashMap.set(h, entry.skill_id);
  }
  for (const rid of entry.role_ids || []) {
    const r = roleList.find((x) => x.roleId === rid || x.id === rid);
    if (!r) {
      errors.push(`UNKNOWN role_id '${rid}' referenced by skill '${entry.skill_id}'`);
      continue;
    }
    const cs = r.curated_skills || [];
    if (!cs.some((c) => (typeof c === "string" ? c : c.skill_id) === entry.skill_id || (typeof c === "string" && c.includes(entry.skill_id)))) {
      errors.push(`Skill '${entry.skill_id}' NOT mapped in roles-catalog.v1.json for '${rid}'`);
    }
  }
}

const statusText = fs.readFileSync(path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint", "BLUEPRINT_STATUS.yaml"), "utf8");
const bpVer = (statusText.match(/executable_harness_latest_verified:\s*"?([^"\r\n]+)"?/) || [])[1]?.trim();
const lock = JSON.parse(fs.readFileSync(path.join(OUT_ROOT, ".harness", "upstream-lock.json"), "utf8").replace(/^\uFEFF/, ""));
if (bpVer !== applied.version || (lock.harness_version || lock.version) !== applied.version) {
  errors.push(`Version mismatch: blueprint=${bpVer}, harness=${applied.version}, lock=${lock.harness_version || lock.version}`);
}

const builtRoles = fs.readFileSync(path.join(OUT_ROOT, ".harness", "upstream", "roles", "roles-catalog.json"), "utf8").replace(/\r\n/g, "\n");
const srcRoles = fs.readFileSync(rolesPath, "utf8").replace(/\r\n/g, "\n");
if (builtRoles !== srcRoles) {
  errors.push("Built .harness/upstream/roles/roles-catalog.json differs from config/roles-catalog.v1.json");
}

if (errors.length > 0) {
  fail("Artifact Verification", `\n  - ${errors.join("\n  - ")}`);
}

const report = {
  ok: true,
  built_at: new Date().toISOString(),
  version: applied.version,
  managed_files: applied.managedFileCount,
  skills_installed: installedCount,
  unique_skill_hashes: hashMap.size,
  roles_count: roleList.length,
  output_dir: OUT_ROOT,
};
fs.writeFileSync(path.join(OUT_ROOT, "build-report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");

console.log(`\n[BUILD PASS] Ready-to-use Harness v${applied.version} built at ${OUT_ROOT}`);
console.log(JSON.stringify(report, null, 2));
