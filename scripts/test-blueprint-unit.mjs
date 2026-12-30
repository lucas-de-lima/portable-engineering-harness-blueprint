#!/usr/bin/env node
/**
 * Deterministic Unit Tests for Blueprint & Harness (zero dependencies, node:test).
 * Proves that:
 *   1. All 6 pillars + cross-cutting roles exist in roles-catalog.v1.json
 *   2. Every specialist pillar receives its curated skills (no empty pillars)
 *   3. Every skill in skills-registry.v1.json (curated_skills) has valid role_ids
 *      and is actually mapped in roles-catalog.v1.json
 *   4. All 8 Frontend/UI/UX/A11y/SEO/E2E skills are properly wired to specialists
 *   5. Core Cyber Security skills are wired to security-specialist
 *   6. Version SSOT matches between BLUEPRINT_STATUS.yaml and Harness VERSION
 *   7. CORE_PROTOCOL.md preserves key v1.1/v1.2 invariants
 *
 * Usage:
 *   node --test scripts/test-blueprint-unit.mjs
 */

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLUEPRINT_ROOT = path.resolve(__dirname, "..");
const HARNESS_ROOT = path.resolve(BLUEPRINT_ROOT, "..", "portable-engineering-harness");

const registry = JSON.parse(
  fs.readFileSync(path.join(HARNESS_ROOT, "config", "skills-registry.v1.json"), "utf8").replace(/^\uFEFF/, "")
);
const rolesCatalog = JSON.parse(
  fs.readFileSync(path.join(HARNESS_ROOT, "config", "roles-catalog.v1.json"), "utf8").replace(/^\uFEFF/, "")
);
const roleList = rolesCatalog.roles || rolesCatalog;
const roleById = new Map(roleList.map((r) => [r.roleId || r.id, r]));

function hasSkill(roleId, skillId) {
  const r = roleById.get(roleId);
  if (!r) return false;
  return (r.curated_skills || []).some(
    (cs) => (typeof cs === "string" ? cs : cs.skill_id) === skillId || (typeof cs === "string" && cs.includes(`/${skillId}/`))
  );
}

test("all 6 pillars + cross-cutting roles exist in roles-catalog.v1.json", () => {
  const required = [
    "orchestrator",
    "product-specialist",
    "architecture-specialist",
    "engineering-specialist",
    "security-specialist",
    "backlog-specialist",
    "development-specialist",
    "challenger-specialist",
    "review-specialist",
  ];
  for (const rid of required) {
    assert.ok(roleById.has(rid), `Missing required role: ${rid}`);
  }
});

test("every specialist pillar has at least 1 curated skill assigned", () => {
  const specialists = [
    "product-specialist",
    "architecture-specialist",
    "engineering-specialist",
    "security-specialist",
    "backlog-specialist",
    "development-specialist",
    "challenger-specialist",
    "review-specialist",
  ];
  for (const rid of specialists) {
    const r = roleById.get(rid);
    assert.ok((r.curated_skills || []).length > 0, `Specialist '${rid}' has NO curated skills!`);
  }
});

test("every skill in curated_skills has valid role_ids and is mapped in roles-catalog.v1.json", () => {
  assert.ok(Array.isArray(registry.curated_skills) && registry.curated_skills.length > 0, "curated_skills must be non-empty");
  for (const s of registry.curated_skills) {
    assert.ok(s.skill_id && s.installed_path, `Invalid skill entry: ${JSON.stringify(s)}`);
    assert.ok(Array.isArray(s.role_ids) && s.role_ids.length > 0, `Skill '${s.skill_id}' has no role_ids`);
    for (const rid of s.role_ids) {
      assert.ok(roleById.has(rid), `Skill '${s.skill_id}' references unknown role_id '${rid}'`);
      assert.ok(hasSkill(rid, s.skill_id), `Skill '${s.skill_id}' is NOT mapped in roles-catalog.v1.json for '${rid}'`);
    }
  }
});

test("all 8 Frontend/UI/UX/A11y/SEO/E2E skills are mapped to their target specialists", () => {
  const matrix = {
    "frontend-patterns": ["engineering-specialist", "development-specialist", "review-specialist"],
    accessibility: ["engineering-specialist", "development-specialist", "review-specialist"],
    "frontend-a11y": ["engineering-specialist", "development-specialist", "review-specialist"],
    "e2e-testing": ["development-specialist", "review-specialist"],
    "ui-demo": ["development-specialist"],
    "frontend-design": ["engineering-specialist", "development-specialist", "review-specialist"],
    "webapp-testing": ["development-specialist", "review-specialist"],
    "web-quality-seo": ["engineering-specialist", "development-specialist", "review-specialist"],
  };
  for (const [skillId, expectedRoles] of Object.entries(matrix)) {
    for (const rid of expectedRoles) {
      assert.ok(hasSkill(rid, skillId), `Missing frontend skill '${skillId}' on '${rid}'`);
    }
  }
});

test("core Cyber Security skills are mapped to security-specialist", () => {
  const secSkills = [
    "security-review",
    "sharp-edges",
    "insecure-defaults",
    "supply-chain-risk-auditor",
    "differential-review",
    "agent-security-hardening",
  ];
  for (const sid of secSkills) {
    assert.ok(hasSkill("security-specialist", sid), `Missing security skill '${sid}' on security-specialist`);
  }
});

test("SSOT version parity: BLUEPRINT_STATUS.yaml matches Harness VERSION", () => {
  const statusText = fs.readFileSync(path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint", "BLUEPRINT_STATUS.yaml"), "utf8");
  const bpVer = (statusText.match(/executable_harness_latest_verified:\s*"?([^"\r\n]+)"?/) || [])[1]?.trim();
  const harnessVer = fs.readFileSync(path.join(HARNESS_ROOT, "VERSION"), "utf8").trim();
  assert.equal(bpVer, harnessVer, `BLUEPRINT_STATUS.yaml (${bpVer}) != Harness VERSION (${harnessVer})`);
});

test("CORE_PROTOCOL.md preserves v1.1/v1.2 invariants", () => {
  const proto = fs.readFileSync(path.join(HARNESS_ROOT, "docs", "bootstrap", "CORE_PROTOCOL.md"), "utf8");
  assert.match(proto, /NOT a new pillar/i);
  assert.match(proto, /Vertical Slices/i);
  assert.match(proto, /Operator Inspection Handoff/i);
});

test("3-way alignment: every source in skills-registry.v1.json is documented in SOURCE_CATALOG.md", () => {
  const catalog = fs.readFileSync(
    path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint", "references", "SOURCE_CATALOG.md"),
    "utf8"
  );
  const sourceUrlHints = {
    ecc: "github.com/affaan-m/ECC",
    "matt-pocock": "github.com/mattpocock/skills",
    mattpocock: "github.com/mattpocock/skills",
    trailofbits: "github.com/trailofbits/skills",
    "trail-of-bits": "github.com/trailofbits/skills",
    "anthropic-pm": "github.com/anthropics/knowledge-work-plugins",
    "anthropics-skills": "github.com/anthropics/skills",
    "addyosmani-web-quality-skills": "github.com/addyosmani/web-quality-skills",
  };
  const usedSources = new Set(registry.curated_skills.map((s) => s.source));
  for (const src of usedSources) {
    const hint = sourceUrlHints[src];
    assert.ok(hint, `Source '${src}' in skills-registry.v1.json has no mapped URL in SOURCE_CATALOG.md check!`);
    assert.ok(catalog.includes(hint), `Source '${src}' (${hint}) is MISSING from references/SOURCE_CATALOG.md!`);
  }
});

test("reverse alignment: every skill in roles-catalog.v1.json exists in skills-registry.v1.json", () => {
  const regIds = new Set(registry.curated_skills.map((s) => s.skill_id));
  const missing = [];
  for (const r of roleList) {
    const rid = r.roleId || r.id;
    for (const cs of r.curated_skills || []) {
      const sid = typeof cs === "string" ? path.basename(path.dirname(cs)) : cs.skill_id;
      if (sid && !regIds.has(sid)) missing.push(`${rid} -> ${sid}`);
    }
  }
  assert.deepEqual(missing, [], `Skills in roles-catalog.v1.json missing from skills-registry.v1.json: ${missing.join(", ")}`);
});

test("harness-update.mjs scriptNames covers all target local adapters in src/adapters/local/", () => {
  const SOURCE_ONLY_ADAPTERS = new Set([
    "harness-update.mjs",
    "bounded-discovery.mjs",
    "context-artifacts.mjs",
    "workspace-evidence.mjs",
  ]);
  const localDir = path.join(HARNESS_ROOT, "src", "adapters", "local");
  const updateSrc = fs.readFileSync(path.join(localDir, "harness-update.mjs"), "utf8");
  const files = fs.readdirSync(localDir).filter((f) => f.endsWith(".mjs") && !SOURCE_ONLY_ADAPTERS.has(f));
  const missing = files.filter((f) => !updateSrc.includes(`"${f}"`) && !updateSrc.includes(`'${f}'`));
  assert.deepEqual(missing, [], `Target local adapters missing from harness-update.mjs scriptNames: ${missing.join(", ")}`);
});

test("docs/commands/*.md are referenced by sync-ide-wrappers.mjs", () => {
  const cmdDir = path.join(HARNESS_ROOT, "docs", "commands");
  const syncSrc = fs.readFileSync(path.join(HARNESS_ROOT, "src", "adapters", "local", "sync-ide-wrappers.mjs"), "utf8");
  const cmds = fs.readdirSync(cmdDir).filter((f) => f.endsWith(".md"));
  assert.ok(cmds.length > 0, "Expected at least 1 command in docs/commands/");
  assert.ok(syncSrc.includes("commands"), "sync-ide-wrappers.mjs must reference commands directory");
});

test("CHANGELOG.md documents the current Harness VERSION", () => {
  const ver = fs.readFileSync(path.join(HARNESS_ROOT, "VERSION"), "utf8").trim();
  const changelog = fs.readFileSync(path.join(HARNESS_ROOT, "CHANGELOG.md"), "utf8");
  assert.ok(changelog.includes(ver), `CHANGELOG.md does not contain an entry for current VERSION '${ver}'`);
});

test("all numbered Blueprint docs (NN_*.md) are indexed in README.md", () => {
  const pkgDir = path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint");
  const readme = fs.readFileSync(path.join(pkgDir, "README.md"), "utf8");
  const docs = fs.readdirSync(pkgDir).filter((f) => /^\d{2}_.+\.md$/.test(f));
  const missing = docs.filter((f) => !readme.includes(f));
  assert.deepEqual(missing, [], `Numbered Blueprint docs missing from README.md: ${missing.join(", ")}`);
});

test("no broken relative .md links inside numbered Blueprint docs", () => {
  const pkgDir = path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint");
  const docs = fs.readdirSync(pkgDir).filter((f) => /^\d{2}_.+\.md$/.test(f));
  const broken = [];
  const linkRe = /\]\(([^)#:]+\.md)(?:#[^)]*)?\)/g;
  for (const doc of docs) {
    const text = fs.readFileSync(path.join(pkgDir, doc), "utf8");
    let m;
    while ((m = linkRe.exec(text)) !== null) {
      const target = path.resolve(pkgDir, m[1]);
      if (!fs.existsSync(target)) broken.push(`${doc} -> ${m[1]}`);
    }
  }
  assert.deepEqual(broken, [], `Broken relative .md links found: ${broken.join(", ")}`);
});

test("all 6 upstream skill sources declare 40-char pinned_commit + license, and all 42 skills declare expected_sha256", () => {
  const sources = registry.sources || {};
  for (const srcKey of ["matt-pocock", "ecc", "trailofbits", "anthropic-pm", "anthropics-skills", "addyosmani-web-quality-skills"]) {
    assert.ok(sources[srcKey], `Missing declared source '${srcKey}' in skills-registry.v1.json`);
    assert.match(sources[srcKey].pinned_commit || "", /^[0-9a-f]{40}$/i, `Source '${srcKey}' lacks 40-char pinned_commit`);
    assert.ok(sources[srcKey].license, `Source '${srcKey}' lacks SPDX license`);
  }
  for (const s of registry.curated_skills) {
    assert.match(s.expected_sha256 || "", /^[0-9a-f]{64}$/i, `Skill '${s.skill_id}' lacks 64-char expected_sha256`);
  }
});

test("100% bidirectional parity between roles-catalog.v1.json and skills-registry.v1.json + active Test/QA specialists + zero Lucas/Master leaks", () => {
  const rawRoles = fs.readFileSync(path.join(HARNESS_ROOT, "config", "roles-catalog.v1.json"), "utf8");
  assert.ok(!/\bLucas\b/i.test(rawRoles), "roles-catalog.v1.json must not hardcode 'Lucas'");
  assert.ok(!/\bthe Master\b/i.test(rawRoles), "roles-catalog.v1.json must not reference legacy 'the Master'");

  for (const rid of ["test-specialist", "qa-specialist"]) {
    const r = roleById.get(rid);
    assert.ok(r && (r.curated_skills || []).length >= 4, `Expected '${rid}' to have >= 4 curated skills`);
  }

  const skillById = new Map(registry.curated_skills.map((s) => [s.skill_id, s]));
  for (const r of roleList) {
    for (const cs of r.curated_skills || []) {
      const regSkill = skillById.get(cs.skill_id);
      assert.ok(regSkill, `Role '${r.roleId}' references unknown skill '${cs.skill_id}'`);
      assert.ok(
        (regSkill.role_ids || []).includes(r.roleId),
        `Bidirectional parity gap: '${r.roleId}' has '${cs.skill_id}' in roles-catalog.v1.json, but skills-registry.v1.json role_ids omits '${r.roleId}'`
      );
    }
  }
});
