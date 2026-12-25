#!/usr/bin/env node
/**
 * Deterministic Blueprint Integrity & Hygiene Verifier (zero dependencies).
 *
 * Usage:
 *   node scripts/verify-blueprint.mjs         # strict check (CI / pre-commit)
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
const MANIFEST_PATH = path.join(PKG_ROOT, "PACKAGE_MANIFEST.json");
const STATUS_PATH = path.join(PKG_ROOT, "BLUEPRINT_STATUS.yaml");

const FIX_MODE = process.argv.includes("--fix");

const FORBIDDEN_PRIVATE_PATTERNS = [
  { label: "private target 'gatekeeper'", regex: /\bgatekeeper\b/i },
  { label: "private project 'ValAgentBridge'", regex: /\bValAgentBridge\b/i },
  { label: "private project 'valheim'", regex: /mods-valheim-oficina/i },
  { label: "private target 'quorum-assembleias'", regex: /quorum-assembleias/i },
  { label: "private target 'projeto-dilema'", regex: /projeto-dilema-assambleia/i },
  { label: "machine-specific host path 'M:\\Projetos\\'", regex: /[A-Z]:\\+Projetos\\/i },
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
    if (entry.name === ".git" || entry.name === "node_modules") continue;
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

function main() {
  const errors = [];

  if (FIX_MODE) {
    syncManifest();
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

  // 3. Verify upstream privacy / cleanliness (no private target names or host paths)
  for (const rel of diskFiles) {
    if (!/\.(md|yaml|yml|json|mmd)$/i.test(rel)) continue;
    const lines = fs.readFileSync(path.join(PKG_ROOT, rel), "utf8").split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const rule of FORBIDDEN_PRIVATE_PATTERNS) {
        if (rule.regex.test(line)) {
          errors.push(`[HYGIENE] ${rel}:${idx + 1} contains ${rule.label}`);
        }
      }
    });
  }

  if (errors.length > 0) {
    console.error(`\n[FAIL] Blueprint verification failed with ${errors.length} issue(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[PASS] Blueprint verified: ${manifest.files.length} manifest files valid, status consistent, 0 hygiene leaks.`
  );
}

main();
