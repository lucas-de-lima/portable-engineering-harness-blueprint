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
