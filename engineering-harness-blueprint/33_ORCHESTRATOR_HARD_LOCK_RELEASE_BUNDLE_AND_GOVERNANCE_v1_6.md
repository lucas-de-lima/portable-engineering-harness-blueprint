# 33 — Orchestrator Hard-Lock, Packaged Global Release Bundle, Configurable Versioning & Test/QA Specialist Activation (`v1.6.0`)

**Product Owner:** Lucas de Lima *(Blueprint authority; in target projects, authority belongs exclusively to the **Product Owner / Operator**)*  
**Status:** Canonical specification implemented and verified in `v1.6.0` (`1.6.0-blueprint`).

> **Terminology & Invariants:** This specification **does not create a 7th pillar**. The **6 pillars** (`product-specialist`, `architecture-specialist`, `engineering-specialist`, `security-specialist` cross-cutting Shift-Left + Shift-Right, `backlog-specialist`, and `development-specialist` + `test-specialist`) and the cross-cutting verification roles (`challenger-specialist`, `review-specialist`, `qa-specialist`, `release-readiness-specialist`) remain canonical.

---

## 1. Packaged Self-Contained Global Release Asset (`harness-bundle-vX.Y.Z.tar.gz`)

To guarantee that any target project worldwide can install or upgrade via `harness-update.mjs --apply` without requiring local clones of third-party skill repositories:

1. **6-Source Commit Pinning & Normalized-LF `expected_sha256` (`config/skills-registry.v1.json`):**
   - Every upstream skill source (`matt-pocock`, `ecc`, `trailofbits`, `anthropic-pm`, `anthropics-skills`, `addyosmani-web-quality-skills`) MUST declare its exact 40-character `pinned_commit` SHA and SPDX `license`.
   - Every entry in `curated_skills` (42 skills) MUST record its exact upstream relative `path`, normalized-LF `expected_sha256`, and 100% bidirectionally synchronized `role_ids` matching `config/roles-catalog.v1.json`.
   - Third-party attribution (`config/skills-NOTICE.md`, including Trail of Bits `CC-BY-SA-4.0`) MUST be packaged at `.harness/skills/NOTICE.md`, and `config/providers.v1.json` MUST be packaged at `.harness/upstream/blueprint/providers.snapshot.json`.
2. **Static Skill Safety Gate (`scanSkillSafety`):**
   - `scripts/build-release-bundle.mjs` scans every curated `SKILL.md` before bundling, failing closed on prompt-override directives, system-prompt exfiltration instructions, or pipe-to-shell remote execution snippets.
3. **GitHub Release Asset Publication & Atomic `harness-update.mjs --apply`:**
   - `.github/workflows/release.yml` runs `scripts/test-v1-hardening.mjs`, executes `node scripts/build-release-bundle.mjs --out dist/bundle --archive "dist/harness-bundle-${TAG}.tar.gz"`, and attaches both `harness-bundle-vX.Y.Z.tar.gz` and `SHA256SUMS.txt` to the GitHub Release.
   - `harness-update.mjs --apply` prefers the `harness-bundle-vX.Y.Z.tar.gz` asset, verifies its SHA-256 against `SHA256SUMS.txt`, and stages `.harness/upstream/` + `.harness/skills/curated/` + `.harness/skills/NOTICE.md` transactionally in a temporary directory before modifying the live target.
   - `scripts/release.mjs` fails closed unless GitHub Releases `/releases/latest` serves both the new tag `vX.Y.Z` and the uploaded `harness-bundle-vX.Y.Z.tar.gz` + `SHA256SUMS.txt` assets.

---

## 2. Orchestrator Hard-Lock Architecture (Zero-Bypass Mechanics & Inverted Friction)

To eliminate inline Orchestrator coding and post-compaction protocol amnesia while making proper delegation faster than bypassing:

1. **Compaction-Proof Root `AGENTS.md` Routing Kernel:**
   - Instead of a passive 1-line pointer that loses all rules after `/compact`, `<!-- HARNESS:START --> ... <!-- HARNESS:END -->` in root `AGENTS.md` pins the **Orchestrator Hard-Lock Kernel**: explicit coordinator-only identity, hard write boundary (`.harness/**` only during delivery), the **Turn-0 Intent Triage Matrix** covering 100% of operator prompts (including ad-hoc questions, diagnoses, tweaks, deltas, and stories), and the 1-command `harness-delegate.mjs` syntax.
2. **1-Command Delegation Packager, Selective Skill Activation & Subagent Receipts (`harness-delegate.mjs`):**
   - `roles-catalog.v1.json` annotates each role-skill link with `activation` (`mode: "always"` core skills vs. `mode: "conditional"` by `surfaces` and `phases`).
   - `harness-delegate.mjs prepare` auto-detects touched surfaces (`code`, `web_ui`, `api`, `deps`, `ci`, `infra`, `mcp`, `docs_only`), selects only the `2`–`5` relevant skills (preventing 12-skill attention dilution on non-web tasks), attaches literal disk pointers for `requiredContextRefs` and the **Mandatory Audit Bundle**, mints a Lease in `.harness-local/leases/<leaseId>.json` capturing pre-delegation Git state, and prints a ready-to-dispatch subagent prompt requiring `< 400`-token returns.
   - `harness-delegate.mjs complete` validates that assigned skills were physically read, enforces physical write boundaries (failing closed with `READ_ONLY_SCOPE_VIOLATION` if any `read_only` specialist modified files, or `TEST_SPECIALIST_SCOPE_VIOLATION` if `test-specialist` modified production code), writes a SHA-256-sealed **Subagent Receipt** in `.harness-local/receipts/<leaseId>.json`, and appends ROI telemetry to `.harness-local/metrics.jsonl`.
3. **Hardened Mechanical Gates & Native Multi-Executor Enforcement:**
   - **`verify-delivery-gate.mjs` v2:** Reads ONLY the latest `.harness/log/*.md` entry (or the final `## ` section of legacy `LOG.md`, eliminating historical story bleed), defaults `--strict-sha` to `true` in Git repositories, verifies cryptographic Subagent Receipts against the live working-tree diff hash (invalidating approvals if 1 byte changes post-review), blocks `security_gate: skipped` on `deps`/`ci`/`infra`/`mcp` diffs, and detects `.harness/project-manifest.yaml` flag tampering (`GATE_TAMPERING_DETECTED`).
   - **`harness-install-hooks.mjs`:** Installs non-destructive `# HARNESS-MANAGED-HOOK` `pre-commit` and `pre-push` hooks in `.git/hooks/`, chaining any pre-existing user hooks.
   - **`sync-ide-wrappers.mjs` v2:** Generates Claude Code `.claude/agents/<roleId>.md` with host-enforced least-privilege `tools:` (stripping `Edit` and `Write` from all `read_only` specialists), modern Antigravity `.agents/skills/harness-*/SKILL.md`, and Cursor `.cursor/rules/harness-orchestrator.mdc`.
   - **`verify-onboarding-gate.mjs` & `harness-doctor.mjs`:** Block transition to `onboarding_status: completed` while `project_name_status: provisional`, baselines, valid `# HARNESS:START` `.gitignore` markers, or Git hooks are missing, and provide `< 1s` unified health + Pillar ROI diagnostics.

---

## 3. Configurable Project `versioning.mode` & Schema v2 Migration

Projects declare their Git promotion topology in `.harness/project-manifest.yaml` (`schemas/v2/project-manifest.schema.json`, migrated non-destructively via `migrate-manifest.mjs`) and enforce it through `verify-git-gate.mjs`:

- **`feature_pr` *(default agile)*:** Blocks direct commits on `main`/`master`; stories work on `feat/*`, `fix/*`, `hotfix/*`, `chore/*` and merge cleanly into `main` after `verify-delivery-gate.mjs` verification.
- **`homolog_stage`:** Verified branches merge (`--no-ff`) into `homolog`; validated releases promote `homolog` / `release/*` → `main` with GMUD Triad + operator-approved `.harness/gmuds/<id>.yaml`.
- **`enterprise_gmud_cherrypick`:** Strict enterprise release train (`feat/us-XX-*` off `main` → `homolog` → `gmud/<id>-<slug>` via `git cherry-pick -x` with approved `.harness/gmuds/<id>.yaml`).
- **`single_branch_snapshot`:** Opt-in single-branch mode for non-code creative, editorial, or operational workspaces explicitly chosen by the operator.
- **Fail-Closed `work_mode` Normalization:** Legacy values (`ready`, `target_delivery`) normalize to `delivery` so `main` protection never fails open.

---

## 4. Formal Activation of `test-specialist` & `qa-specialist` + Modular Phase Protocols

1. **`test-specialist` (Independent TDD `Red` Author on `T1` / `T2`):**
   - Runs *before* `development-specialist` on `T1`/`T2` executable stories (`strict_tdd: true`), authoring failing `Red` unit/integration/contract tests directly from `BACKLOG.md` acceptance criteria and `AC-SEC-*`.
   - Restricted strictly to test/spec/fixture paths; `development-specialist` implements `Green` and is prohibited from deleting, skipping, or weakening `Red` assertions. (`T0` Fast-Path stories `<= 3` files retain single-step `development-specialist` TDD for low latency.)
2. **`qa-specialist` (Independent Adversarial AC Traceability & E2E Verifier):**
   - Runs in `fresh_adversarial` `read_only` mode alongside `review-specialist` and `security-specialist` on `T1`/`T2` stories touching UI, E2E, or multi-component API integration, and is mandatory on `--epic-close` / `--mvp-close` and GMUD promotions.
   - Audits 100% AC-to-test coverage, negative/error paths, Zero Dead Controls, Spec-Order Compliance, Copy Hygiene, and DOM anti-mojibake assertions.
3. **Modular Phase Protocols (`docs/bootstrap/protocols/*.md`):**
   - `CORE_PROTOCOL.md` acts as a lean routing kernel loading `DELIVERY_AND_QA_PROTOCOL.md`, `VERSIONING_AND_GMUD_PROTOCOL.md`, and feature-flagged `VISUAL_PARITY_PROTOCOL.md` (`experimental_features.visual_parity_loop`) on demand.
