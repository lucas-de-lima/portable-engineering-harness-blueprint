#!/usr/bin/env node
/**
 * Unified Release & Global Availability Gate (v1.6.0, zero dependencies).
 *
 * Improvements over v1.5:
 *   1. Pre-validates `CHANGELOG.md` entry for `<version>` BEFORE mutating any files.
 *   2. Non-destructive `--dry-run` (restores original file contents cleanly after verification).
 *   3. Delegates `PACKAGE_MANIFEST.json` refresh to `verify-blueprint.mjs --fix` (4-space JSON,
 *      covering ALL changed Blueprint files instead of only `BLUEPRINT_STATUS.yaml`).
 *   4. Global verification confirms that GitHub Releases `/releases/latest` serves `v<version>`
 *      AND has uploaded both `harness-bundle-v<version>.tar.gz` and `SHA256SUMS.txt` assets!
 *
 * Usage:
 *   node scripts/release.mjs <version> [--dry-run] [--message "release summary"]
 */

import { spawnSync } from "node:child_process";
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
  console.error('Usage: node scripts/release.mjs <X.Y.Z> [--dry-run] [--message "summary"]');
  process.exit(1);
}

// 0. Pre-flight check: CHANGELOG.md must already document <version>
const changelogPath = path.join(HARNESS_ROOT, "CHANGELOG.md");
const changelogText = fs.existsSync(changelogPath) ? fs.readFileSync(changelogPath, "utf8") : "";
const escapedVer = version.replace(/\./g, "\\.");
if (!new RegExp(`^##\\s+\\[${escapedVer}\\]`, "m").test(changelogText)) {
  console.error(`[RELEASE PREFLIGHT FAIL] ${changelogPath} is missing '## [${version}]' section. Add release notes first.`);
  process.exit(1);
}

function run(cmd, cmdArgs, cwd = BLUEPRINT_ROOT) {
  console.log(`> (${path.basename(cwd)}) ${cmd} ${cmdArgs.join(" ")}`);
  const res = spawnSync(cmd, cmdArgs, { cwd, stdio: "inherit" });
  if (res.status !== 0) {
    throw new Error(`Command failed (exit=${res.status ?? 1}): ${cmd} ${cmdArgs.join(" ")}`);
  }
}

async function verifyGlobalRelease(expectedTag) {
  const expectedBundle = `harness-bundle-${expectedTag}.tar.gz`;
  const maxAttempts = 24; // up to ~2 minutes for GitHub Actions ubuntu-latest bundle build + upload
  const headers = { "User-Agent": "portable-engineering-harness-release-check" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  for (let i = 1; i <= maxAttempts; i++) {
    const res = await fetch(GH_RELEASES_LATEST, { headers });
    if (res.ok) {
      const data = await res.json();
      if (data.tag_name === expectedTag) {
        const assets = Array.isArray(data.assets) ? data.assets : [];
        const bundle = assets.find((a) => a.name === expectedBundle && a.state === "uploaded" && a.size > 0);
        const sums = assets.find((a) => a.name === "SHA256SUMS.txt" && a.state === "uploaded" && a.size > 0);
        if (bundle && sums) {
          console.log(
            `[GLOBAL VERIFY PASS] GitHub Releases latest is ${data.tag_name} with assets '${bundle.name}' (${bundle.size}B) + 'SHA256SUMS.txt' (${data.html_url})`
          );
          return;
        }
        console.log(
          `[WAIT ${i}/${maxAttempts}] Tag ${data.tag_name} is live, waiting for '${expectedBundle}' + 'SHA256SUMS.txt' assets...`
        );
      } else {
        console.log(`[WAIT ${i}/${maxAttempts}] latest is ${data.tag_name}, waiting for ${expectedTag}...`);
      }
    } else {
      console.log(`[WAIT ${i}/${maxAttempts}] GitHub API HTTP ${res.status}, retrying...`);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  console.error(`[RELEASE FAIL] GitHub Releases /latest did not serve ${expectedTag} + ${expectedBundle} in time.`);
  process.exit(1);
}

const statusPath = path.join(BP_DIR, "BLUEPRINT_STATUS.yaml");
const manifestPath = path.join(BP_DIR, "PACKAGE_MANIFEST.json");
const versionPath = path.join(HARNESS_ROOT, "VERSION");

const origStatus = fs.readFileSync(statusPath, "utf8");
const origManifest = fs.readFileSync(manifestPath, "utf8");
const origVersion = fs.readFileSync(versionPath, "utf8");

try {
  // 1. Bump SSOT versions
  const updatedStatus = origStatus
    .replace(/release_version:\s*"[^"]+"/, `release_version: "${version}-blueprint"`)
    .replace(/executable_harness_latest_verified:\s*"[^"]+"/, `executable_harness_latest_verified: "${version}"`)
    .replace(/status_updated_at:\s*"[^"]+"/, `status_updated_at: "${new Date().toISOString()}"`);
  fs.writeFileSync(statusPath, updatedStatus, "utf8");
  fs.writeFileSync(versionPath, `${version}\n`, "utf8");

  // 2. Refresh full PACKAGE_MANIFEST.json with canonical 4-space formatting
  run(process.execPath, [path.join(BLUEPRINT_ROOT, "scripts", "verify-blueprint.mjs"), "--fix"], BLUEPRINT_ROOT);

  // 3. Mandatory fail-closed verification
  run(process.execPath, [path.join(BLUEPRINT_ROOT, "scripts", "verify-all.mjs")], BLUEPRINT_ROOT);

  if (dryRun) {
    fs.writeFileSync(statusPath, origStatus, "utf8");
    fs.writeFileSync(manifestPath, origManifest, "utf8");
    fs.writeFileSync(versionPath, origVersion, "utf8");
    console.log(`[DRY-RUN PASS] Version ${version} verified end-to-end and working tree restored cleanly.`);
    process.exit(0);
  }
} catch (err) {
  if (dryRun) {
    fs.writeFileSync(statusPath, origStatus, "utf8");
    fs.writeFileSync(manifestPath, origManifest, "utf8");
    fs.writeFileSync(versionPath, origVersion, "utf8");
  }
  console.error(`[RELEASE FAIL] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}

// 4. Commit, tag & push both repos (never using --no-verify!)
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

// 5. Verify global availability + packaged bundle asset via GitHub Releases API
await verifyGlobalRelease(tag);
