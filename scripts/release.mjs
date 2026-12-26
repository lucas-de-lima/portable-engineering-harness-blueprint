#!/usr/bin/env node
/**
 * Unified Release & Global Availability Gate (zero dependencies).
 *
 * Automates:
 *   1. Bumps BLUEPRINT_STATUS.yaml (release_version + executable_harness_latest_verified)
 *      and portable-engineering-harness/VERSION
 *   2. Recomputes engineering-harness-blueprint/PACKAGE_MANIFEST.json (bytes + SHA-256)
 *   3. Runs node scripts/verify-all.mjs (fail-closed)
 *   4. Commits & pushes both repos, creates & pushes tag v<version> on Harness
 *   5. Verifies the GitHub Release API (/releases/latest) serves v<version> globally
 *
 * Usage:
 *   node scripts/release.mjs <version> [--dry-run] [--message "release summary"]
 */

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BLUEPRINT_ROOT = path.resolve(__dirname, "..");
const HARNESS_ROOT = path.resolve(BLUEPRINT_ROOT, "..", "portable-engineering-harness");
const BP_DIR = path.join(BLUEPRINT_ROOT, "engineering-harness-blueprint");
const GH_RELEASES_LATEST = "https://api.github.com/repos/lucas-de-lima/portable-engineering-harness/releases/latest";

const args = process.argv.slice(2);
const version = args.find((a) => !a.startsWith("--"));
const dryRun = args.includes("--dry-run");
const msgIdx = args.indexOf("--message");
const message = msgIdx !== -1 && args[msgIdx + 1] ? args[msgIdx + 1] : `release v${version}`;

if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error("Usage: node scripts/release.mjs <X.Y.Z> [--dry-run] [--message \"summary\"]");
  process.exit(1);
}

function run(cmd, cmdArgs, cwd = BLUEPRINT_ROOT) {
  console.log(`> (${path.basename(cwd)}) ${cmd} ${cmdArgs.join(" ")}`);
  const res = spawnSync(cmd, cmdArgs, { cwd, stdio: "inherit" });
  if (res.status !== 0) {
    console.error(`[RELEASE FAIL] Command failed (exit=${res.status ?? 1}): ${cmd} ${cmdArgs.join(" ")}`);
    process.exit(res.status || 1);
  }
}

function updateManifest(files) {
  const mPath = path.join(BP_DIR, "PACKAGE_MANIFEST.json");
  const m = JSON.parse(fs.readFileSync(mPath, "utf8"));
  for (const rel of files) {
    const buf = fs.readFileSync(path.join(BP_DIR, rel));
    const sha = crypto.createHash("sha256").update(buf).digest("hex");
    const entry = m.files.find((x) => x.path === rel);
    if (entry) {
      entry.bytes = buf.length;
      entry.sha256 = sha;
    } else {
      m.files.push({ path: rel, bytes: buf.length, sha256: sha });
    }
  }
  m.files.sort((a, b) => a.path.localeCompare(b.path));
  fs.writeFileSync(mPath, JSON.stringify(m, null, 2) + "\n", "utf8");
}

async function verifyGlobalRelease(expectedTag) {
  const maxAttempts = 12;
  for (let i = 1; i <= maxAttempts; i++) {
    const res = await fetch(GH_RELEASES_LATEST, {
      headers: { "User-Agent": "portable-engineering-harness-release-check" },
    });
    if (res.ok) {
      const data = await res.json();
      if (data.tag_name === expectedTag) {
        console.log(`[GLOBAL VERIFY PASS] GitHub Releases latest is ${data.tag_name} (${data.html_url})`);
        return;
      }
      console.log(`[WAIT ${i}/${maxAttempts}] latest is ${data.tag_name}, waiting for ${expectedTag}...`);
    } else {
      console.log(`[WAIT ${i}/${maxAttempts}] GitHub API HTTP ${res.status}, retrying...`);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  console.error(`[RELEASE FAIL] GitHub Releases /latest did not report ${expectedTag} in time.`);
  process.exit(1);
}

// 1. Bump SSOT versions
const statusPath = path.join(BP_DIR, "BLUEPRINT_STATUS.yaml");
let statusText = fs.readFileSync(statusPath, "utf8");
statusText = statusText
  .replace(/release_version:\s*"[^"]+"/, `release_version: "${version}-blueprint"`)
  .replace(/executable_harness_latest_verified:\s*"[^"]+"/, `executable_harness_latest_verified: "${version}"`)
  .replace(/status_updated_at:\s*"[^"]+"/, `status_updated_at: "${new Date().toISOString()}"`);
fs.writeFileSync(statusPath, statusText, "utf8");

fs.writeFileSync(path.join(HARNESS_ROOT, "VERSION"), `${version}\n`, "utf8");

// 2. Refresh PACKAGE_MANIFEST.json
updateManifest(["BLUEPRINT_STATUS.yaml"]);

// 3. Mandatory fail-closed verification
run(process.execPath, [path.join(BLUEPRINT_ROOT, "scripts", "verify-all.mjs")], BLUEPRINT_ROOT);

if (dryRun) {
  console.log(`[DRY-RUN PASS] Version ${version} bumped and verified locally. Skipping commit/push/tag.`);
  process.exit(0);
}

// 4. Commit, tag & push both repos
const bpTag = `v${version}-blueprint`;
run("git", ["add", "-A"], BLUEPRINT_ROOT);
run("git", ["commit", "-m", `chore(release): ${message} (${version})`], BLUEPRINT_ROOT);
run("git", ["tag", "-a", bpTag, "-m", `${bpTag} — ${message}`], BLUEPRINT_ROOT);
run("git", ["push", "origin", "HEAD"], BLUEPRINT_ROOT);
run("git", ["push", "origin", bpTag], BLUEPRINT_ROOT);

const tag = `v${version}`;
run("git", ["add", "-A"], HARNESS_ROOT);
run("git", ["commit", "-m", `chore(release): ${message} (${tag})`], HARNESS_ROOT);
run("git", ["tag", "-a", tag, "-m", `${tag} — ${message}`], HARNESS_ROOT);
run("git", ["push", "origin", "HEAD"], HARNESS_ROOT);
run("git", ["push", "origin", tag], HARNESS_ROOT);

// 5. Verify global availability via GitHub Releases API
await verifyGlobalRelease(tag);
