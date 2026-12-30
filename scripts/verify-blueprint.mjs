#!/usr/bin/env node
/**
 * Deterministic Blueprint & Harness Integrity & Privacy Verifier (v1.6.0, zero dependencies).
 *
 * Improvements over v1.5:
 *   1. Zero plaintext private project names in public source code — matches lowercase
 *      tokens/slugs against SHA-256 digests so private identifiers are never exposed!
 *   2. Scans `engineering-harness-blueprint/`, Blueprint root files (`AGENTS.md`, `README.md`,
 *      `scripts/*.mjs`), AND public files in sibling `portable-engineering-harness` (when present).
 *   3. Validates `PACKAGE_MANIFEST.json` completeness/SHA-256 and `BLUEPRINT_STATUS.yaml` consistency.
 *
 * Usage:
 *   node scripts/verify-blueprint.mjs         # strict check (CI / pre-commit / pre-push)
 *   node scripts/verify-blueprint.mjs --fix   # sync PACKAGE_MANIFEST.json then verify
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const PKG_ROOT = path.join(REPO_ROOT, "engineering-harness-blueprint");
const HARNESS_ROOT = path.resolve(REPO_ROOT, "..", "portable-engineering-harness");
const MANIFEST_PATH = path.join(PKG_ROOT, "PACKAGE_MANIFEST.json");
const STATUS_PATH = path.join(PKG_ROOT, "BLUEPRINT_STATUS.yaml");

const FIX_MODE = process.argv.includes("--fix");

// SHA-256 digests of forbidden private project identifiers (never store plaintext names in public Git!)
const FORBIDDEN_TOKEN_SHA256 = new Set([
  "9ce00b27299cbd844c8a86508251fcdde9d040b9b1681ffd088580d489510628",
  "929c56663d2621301ca0d80abb0642bc2eb4ff44bbda5c8181ee0d0aa9571906",
  "f755cb021dc77fab70a9bbe5bcd1096e679826ef09e6bfc43305b956738e706b",
  "403c623d79d6a30e392066d054c269112c61a868eb9937874b8d9d8288d710dc",
  "4205bb1bc0c208928aeb8d14382ecdd58e7b729c071f8c8a69eec79d6bc8a775",
]);

const FORBIDDEN_PATH_PATTERNS = [
  { label: "machine-specific Windows workspace path", regex: /[A-Z]:\\+Projetos\\/i },
  { label: "machine-specific Windows user profile path", regex: /[A-Z]:\\+Users\\+[A-Za-z0-9._-]+\\+/i },
];

const ENTRYPOINT_FILES = [
  "AGENTS.md",
  "AGENT_START_HERE.md",
  "README.md",
  "MEMORY.md",
];

function walkFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === ".harness-local" || entry.name === "dist") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).replace(/\\/g, "/");
      if (rel !== "PACKAGE_MANIFEST.json") {
        results.push(rel);
      }
    }
  }
  return results.sort();
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    bytes: buf.length,
    sha256: crypto.createHash("sha256").update(buf).digest("hex"),
  };
}

function sha256Token(str) {
  return crypto.createHash("sha256").update(str.toLowerCase(), "utf8").digest("hex");
}

function readJsonNoBom(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, ""));
}

function syncManifest() {
  const manifest = readJsonNoBom(MANIFEST_PATH);
  const allFiles = walkFiles(PKG_ROOT);
  manifest.files = allFiles.map((relPath) => {
    const full = path.join(PKG_ROOT, relPath);
    const { bytes, sha256 } = sha256File(full);
    return { path: relPath, bytes, sha256 };
  });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 4) + "\n", "utf8");
  console.log(`[FIX] Synchronized PACKAGE_MANIFEST.json (${manifest.files.length} files).`);
}

function scanFileHygiene(fullPath, displayLabel, errors, { skipRegexLiterals = false } = {}) {
  const lines = fs.readFileSync(fullPath, "utf8").split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (!(skipRegexLiterals && line.includes("regex:"))) {
      for (const rule of FORBIDDEN_PATH_PATTERNS) {
        if (rule.regex.test(line)) {
          errors.push(`[HYGIENE] ${displayLabel}:${idx + 1} contains ${rule.label}`);
        }
      }
    }
    const tokens = line.match(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*/g) || [];
    for (const tok of tokens) {
      if (tok.length < 6) continue;
      if (FORBIDDEN_TOKEN_SHA256.has(sha256Token(tok))) {
        errors.push(`[HYGIENE] ${displayLabel}:${idx + 1} contains forbidden private project identifier`);
      }
      // Also check bare alphanumeric words split on hyphens
      if (tok.includes("-")) {
        for (const sub of tok.split("-")) {
          if (sub.length >= 8 && FORBIDDEN_TOKEN_SHA256.has(sha256Token(sub))) {
            errors.push(`[HYGIENE] ${displayLabel}:${idx + 1} contains forbidden private project sub-token`);
          }
        }
      }
    }
  });
}

function main() {
  const errors = [];

  if (FIX_MODE) {
    syncManifest();
  }

  // 0. Ensure repo-local .harness-targets.json is never present inside Blueprint root
  if (fs.existsSync(path.join(REPO_ROOT, ".harness-targets.json"))) {
    errors.push("[HYGIENE] Repo-local .harness-targets.json found in Blueprint root; move to ~/.harness/targets.json.");
  }

  // 1. Verify PACKAGE_MANIFEST.json completeness & hashes
  const manifest = readJsonNoBom(MANIFEST_PATH);
  const manifestMap = new Map(manifest.files.map((f) => [f.path, f]));
  const diskFiles = walkFiles(PKG_ROOT);

  for (const rel of diskFiles) {
    if (!manifestMap.has(rel)) {
      errors.push(`[MANIFEST] Unlisted file on disk: ${rel}`);
    }
  }

  for (const entry of manifest.files) {
    const full = path.join(PKG_ROOT, entry.path);
    if (!fs.existsSync(full)) {
      errors.push(`[MANIFEST] Missing file listed in manifest: ${entry.path}`);
      continue;
    }
    const { bytes, sha256 } = sha256File(full);
    if (bytes !== entry.bytes || sha256 !== entry.sha256.toLowerCase()) {
      errors.push(
        `[MANIFEST] Integrity mismatch on ${entry.path} (manifest=${entry.bytes}B, actual=${bytes}B)`
      );
    }
  }

  // 2. Verify BLUEPRINT_STATUS.yaml consistency with entrypoints
  const statusText = fs.readFileSync(STATUS_PATH, "utf8");
  const isComplete = /implementation_status:\s*complete\b/.test(statusText);
  if (isComplete) {
    for (const rel of ENTRYPOINT_FILES) {
      const content = fs.readFileSync(path.join(PKG_ROOT, rel), "utf8");
      if (/implementation has not started/i.test(content)) {
        errors.push(`[STATUS] Stale "implementation has not started" found in ${rel}`);
      }
      if (/Product state:\s*`under_construction`/i.test(content)) {
        errors.push(`[STATUS] Stale "Product state: under_construction" found in ${rel}`);
      }
    }
  }

  // 3. Verify upstream privacy / cleanliness across Blueprint package, Blueprint root, and Harness repo
  for (const rel of diskFiles) {
    if (!/\.(md|yaml|yml|json|mmd)$/i.test(rel)) continue;
    scanFileHygiene(path.join(PKG_ROOT, rel), `blueprint/${rel}`, errors);
  }
  for (const rootRel of ["AGENTS.md", "README.md", ".gitignore"]) {
    const p = path.join(REPO_ROOT, rootRel);
    if (fs.existsSync(p)) scanFileHygiene(p, rootRel, errors);
  }
  for (const scriptFile of fs.readdirSync(path.join(REPO_ROOT, "scripts")).filter((f) => f.endsWith(".mjs"))) {
    scanFileHygiene(
      path.join(REPO_ROOT, "scripts", scriptFile),
      `scripts/${scriptFile}`,
      errors,
      { skipRegexLiterals: scriptFile === "verify-blueprint.mjs" }
    );
  }
  if (fs.existsSync(HARNESS_ROOT)) {
    for (const hRel of [
      "README.md",
      "AGENTS.md",
      "MEMORY.md",
      "CHANGELOG.md",
      "harness-build.yaml",
      "config/providers.v1.json",
      "config/roles-catalog.v1.json",
      "config/skills-registry.v1.json",
    ]) {
      const hp = path.join(HARNESS_ROOT, hRel);
      if (fs.existsSync(hp)) scanFileHygiene(hp, `harness/${hRel}`, errors);
    }
  }

  if (errors.length > 0) {
    console.error(`\n[FAIL] Blueprint verification failed with ${errors.length} issue(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[PASS] Blueprint & Harness hygiene verified: ${manifest.files.length} manifest files valid, status consistent, 0 privacy leaks.`
  );
}

main();
