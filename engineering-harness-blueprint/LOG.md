# Build Log — Portable Engineering Harness

## 2026-12-30 — `v1.6.0-blueprint`: Orchestrator Hard-Lock, Packaged Global Release Bundle, Configurable Versioning & Test/QA Activation (Doc 33)

- Authored `33_ORCHESTRATOR_HARD_LOCK_RELEASE_BUNDLE_AND_GOVERNANCE_v1_6.md` and propagated end-to-end into `portable-engineering-harness` `v1.6.0`:
  1. **Self-Contained Release Bundle (`harness-bundle-vX.Y.Z.tar.gz` + `SHA256SUMS.txt`):** `build-release-bundle.mjs` + `.github/workflows/release.yml` fetch all 6 upstream skill repos at exact 40-char `pinned_commit` SHAs, enforce static `scanSkillSafety`, verify normalized-LF `expected_sha256` across all 42 curated `SKILL.md` files, bundle `.harness/skills/NOTICE.md` + `providers.snapshot.json` + `schemas/v2/`, and verify uploaded assets via `scripts/release.mjs`.
  2. **Orchestrator Hard-Lock:** Pinned compaction-proof Orchestrator Kernel + Turn-0 Intent Triage Matrix in root `AGENTS.md`; implemented `harness-delegate.mjs` (1-command surface/phase skill filtering, Leases, physical `read_only` & `test-specialist` scope locks, SHA-256 Subagent Receipts, and `.harness-local/metrics.jsonl` ROI telemetry), `verify-delivery-gate.mjs` v2 (eliminating historical `LOG.md` bleed and enforcing SHA + Subagent Receipts), `harness-install-hooks.mjs`, `verify-onboarding-gate.mjs`, `harness-doctor.mjs`, and `sync-ide-wrappers.mjs` v2 (least-privilege Claude `.claude/agents/*.md`, modern Antigravity `.agents/skills/`, Cursor `.mdc`).
  3. **Configurable `versioning.mode` & Activated `test-specialist` / `qa-specialist`:** Added `feature_pr` (default agile), `homolog_stage`, `enterprise_gmud_cherrypick`, and `single_branch_snapshot` in `verify-git-gate.mjs` + `migrate-manifest.mjs`, and formalized independent TDD `Red` (`test-specialist`) and independent AC/E2E QA (`qa-specialist`) across modular `docs/bootstrap/protocols/*.md`.
  4. **Privacy & CLI Hardening:** Added `.gitignore`, moved target registry to `~/.harness/targets.json` (`harness-cli.mjs` now supports `targets remove/prune`, `propagate`, `build`, `release`), replaced plaintext private tokens in `verify-blueprint.mjs` with SHA-256 digests scanning both repositories, deduplicated GitHub Actions workflows, and updated `examples/AI_FIRST_BOOTSTRAP_PROMPT.md`.

## 2026-12-26 — Open checkpoint: Multi-Domain Adaptability & Context-Contemplative Harness (Beyond Software Engineering)

- Recorded a new open architectural/product checkpoint in `MEMORY.md` based on live field installs across non-traditional domains (a C# game modding workshop where the Harness failed to read the workshop as a product and suggested skipping onboarding to avoid contaminating existing structure, and a Go terminal roguelike where code integration worked but domain semantics caused friction).
- Captured the broader target-domain spectrum the Harness must contemplate (*ad infinitum*): low-code/no-code management & ERP systems, real-time monitoring/telemetry/tool-log operations, creative authoring/book-writing workflows (chapter Markdown folders, refinement/review memory, and scene illustration generation), and notes/inventory/cash-closing workspaces powered by MCPs and automations.
- Defined the core design challenge for the upcoming wave: making the Harness contemplative and domain-adaptive — using the operator's story + workspace context to understand the project's core essence and adapting how each of the 6 pillars, onboarding passes, artifacts, and gates operate across any domain.
- Synchronized `BLUEPRINT_STATUS.yaml` (cleaned duplicate `status_updated_at`) and `PACKAGE_MANIFEST.json`.

## 2026-12-25 — `v1.3.0-blueprint`: GMUD Triad, Audit Bundle & Visual E2E Gates (Doc 30)

- Authored `30_GMUD_TRIAD_AUDIT_BUNDLE_AND_VISUAL_E2E_GATES.md` addressing all 12 findings from the Quorum audit post-mortem (`2026-12-25`), including 2 operator-added findings (un-delegated E2E validation and missing Playwright screenshot inspection with UTF-8 mojibake in PostgreSQL-seeded UI strings).
- Preserved the 6 pillars invariant by designing a **GMUD Triad** (`backlog-management` + `development-specialist` + `challenger` in `fresh_adversarial` *Grill Me with Docs* mode) instead of creating a new pillar/specialist.
- Enforced mandatory **Audit Bundle**, physical Shift-Right gate, real-layer status taxonomy (`domain_only` | `vertical_slice_local` | `homolog_integrated` | `production_ready`), open `TECH-DEBT.md` count, mandatory E2E specialist delegation, desktop+mobile screenshots, and automated anti-mojibake DOM assertions.
- Updated `BLUEPRINT_STATUS.yaml` to `1.3.0-blueprint` and synchronized `PACKAGE_MANIFEST.json`.

## 2026-12-24 — `v0.7.0-blueprint`: Unified Hardening Specification (Doc 27) & Deterministic Verifier

- Authored `27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` specifying concrete solutions for all 6 open checkpoints across 4 propagation waves (`v0.7.0` → `v1.0.0`): Git Branching & GMUD (`feat/us-XX-*` → `homolog` → `gmud/*` cherry-pick + `verify-git-gate.mjs`), Shift-Right severity remediation (`MEDIUM` fix-before-close, `LOW` capped at 10 in `TECH-DEBT.md`), physical `upstream/` vs. project separation + `upstream-lock.json` + `harness-update.mjs` / `harness-uninstall.mjs`, `verify-delivery-gate.mjs` + Tiers `T0/T1/T2` + Budgets + Workspace Trust Gate + Pre-LLM secret redaction, multi-dev/Brownfield/monorepo/offline/rollback/`Harness²`, Prompt-0 language detection + English `upstream/` base, and `.harness/upstream/commands/`.
- Reconciled `04`, `06`, `07`, `08`, `09`, `11`, `12`, `13`, `14`, `16`, `21`, `24`, `25`, `AGENTS.md`, `AGENT_START_HERE.md`, `README.md`, root `README.md`, `BLUEPRINT_STATUS.yaml` (layered `readiness_matrix`), and `diagrams/pipeline.mmd`.
- Added deterministic zero-dependency verifier `scripts/verify-blueprint.mjs` + `.github/workflows/verify-blueprint.yml`, anonymized private pilot names/host paths across `MEMORY.md`, `LOG.md`, and Doc 26, and verified 100% PASS on `PACKAGE_MANIFEST.json`.

## 2026-12-24 — Open checkpoint: Git Branching & GMUD Release Governance (no direct push to `main`)

- Identified during live `US-01`..`US-04` loop (`pilot-greenfield-c`): all stories were pushed directly to `origin/main`. Recorded high-priority design checkpoint in `MEMORY.md`: dedicated `feat/us-XX-*` (and optional `feat/<epic>-*`) branches → `homolog` (optional `develop`) → **never bulk-merge `homolog` into `main`** → promote only operator-approved items via `gmud/<id>-<source>` branch using `cherry-pick` from `main`.

## 2026-12-24 — Open checkpoint: Blueprint Hardening & Consistency Audit (`v0.6.2` Delta)

- Re-audited the Blueprint after the `v0.2.0` → `v0.6.2` evolution and recorded the consolidated **Retire / Reinforce / Maintain** checkpoint in `MEMORY.md` alongside the 4 existing open checkpoints (Shift-Right severity policy, English base + Prompt-0 language detection, `.harness/commands/` shortcuts, and Self-Update mechanism). Synchronized `PACKAGE_MANIFEST.json`.

## 2026-12-24 — Open checkpoint: Shift-Right severity remediation policy (`MEDIUM` / `LOW`)

- Recorded reflection topic in `MEMORY.md`: decide whether Shift-Right should require fixing `MEDIUM` and/or `LOW` findings immediately (zero-debt in the AI era) vs. deferring `LOW` items to a capped/tracked tech-debt list so warnings never accumulate silently.

## 2026-12-24 — `v0.6.2`: Story Delivery Hard-Gate

- Fixed live `US-01` regression (`pilot-greenfield-c`) where the Orchestrator coded inline and asked to skip Shift-Right. Enforced mandatory `development-specialist` delegation, automatic parallel Shift-Right (`review-specialist` + `security-specialist`, forbidden to ask/skip), and required `.harness/LOG.md` proof (`dev_agent`, `review_gate`, `security_gate`) before presenting any `US-*` as complete.

## 2026-12-24 — Optional refinement checkpoint: English base & Prompt-0 language detection

- Recorded 2-step optional refinement in `MEMORY.md`: translate Blueprint + `portable-engineering-harness` to English as the canonical base, and add Prompt-0 language detection confirming `docs_language` and `code_language` in `.harness/project-manifest.yaml`.

## 2026-12-24 — `v0.6.1`: Presentable Repository Baseline (Git Bootstrap Gate refinement)

- Extended the `v0.6.0` Git Bootstrap Gate so remote GitHub repositories are never left bare ("Add a README" / empty About): require initial root `README.md`, GitHub `description`, 4–6 `topics` (via `gh` when available), and optional `v0.0.1-baseline` tag (no premature CI/CD or unapproved `LICENSE`).

## 2026-12-24 — Optional polish checkpoint: Agnostic `.harness/commands/` & slash-command wrappers

- Recorded low-priority DX/UX topic in `MEMORY.md`: executor-agnostic command recipes under `.harness/commands/` (e.g., `status.md`, `backlog.md`, `update.md`) with optional thin IDE-specific slash-command wrappers later, deferred until after `US-01` delivery validation.

## 2026-12-24 — `v0.6.0`: Project Identity & Git Bootstrap Gate (Greenfield)

- Formalized and propagated the two-stage greenfield identity & Git gate:
  - End of Pass 0: ask for product/project name (offering up to 5 provisional suggestions if undefined, recorded as `working_title` / `project_name_status: provisional`).
  - Onboarding Exit Gate (before `completed` / `delivery`): confirm official name + `project_slug`, run `git init` + initial baseline commit, and present 3 GitHub remote options (create private + push, create public + push, keep local-only). Persist fields in `.harness/project-manifest.yaml`.

## 2026-12-24 — Open checkpoint: Project Identity & Git Bootstrap Gate (Greenfield)

- Identified during live greenfield validation (`pilot-greenfield-b`): onboarding transitioned to `completed` / `work_mode: delivery` without confirming an official product/project name, running `git init` + initial baseline commit, or deciding on a remote GitHub repository. Opened as the next design checkpoint (fix the mechanism, not a prompt workaround).

## 2026-12-24 — `v0.5.0` Live E2E Validation SUCCESS (6th Pillar + Delta Re-validation Gate)

- Verified live on `pilot-greenfield-b`: adding Google OAuth 2.0/OIDC + 2FA TOTP triggered `delta_proposed` automatically (while keeping Whisper self-hosted + Go session as `option_selected`).
- Parallel real subagents executed with exact `contextMode`: `architecture-specialist` (`continuity`) separated global identity vs. RLS multi-tenant tables, and a fresh `security-specialist` (`fresh_adversarial`) caught `TM-10`..`TM-14` and produced `AC-SEC-11`..`AC-SEC-15`. Audit trail recorded in target `.harness/LOG.md`. Marked for future README feature list.

## 2026-12-24 — `v0.5.0`: Context Isolation (`continuity` vs. `fresh_adversarial`) & Delta Re-validation Gate

- Formalized the 4-piece mechanism preventing silent operator pivots and ensuring stateless specialists receive the exact right context without bias:
  - Per-role `contextMode`, `requiredContextRefs`, and `forbiddenContext` in `role-registry.mjs` and `roles-catalog.v1.json`.
  - `createDelegationRequest` carries `contextMode`, `isolateAuthorReasoning`, and optional `previousDecisionRef` + `operatorDelta`.
  - Binary **Delta Re-validation Gate** (`option_selected` vs. `delta_proposed`) in `AI_FIRST_BOOTSTRAP.md` and target `.harness/AGENTS.md`.
  - Auditable `LOG.md` trace (`roleId`, `contextMode`, `contextRefs`, `decision_type`).

## 2026-12-24 — Future checkpoint: Self-update mechanism for installed target `.harness/`

- Recorded open design topic in `MEMORY.md`: how installed target `.harness/` copies (non-nested Git) can know their current version, store the canonical `portable-engineering-harness` GitHub URL, detect newer upstream releases, and safely update themselves while preserving target-project artifacts and operator approval.

## 2026-12-24 — 6th Pillar (Cyber Security), 3-Gate Open-Source Supply Chain & `v0.4.0` Execution Plan

- **Architecture decision (Option A3 approved by Lucas):** Designed and specified the **6th Pillar — Cyber Security (`security-specialist`, `pillar: "security"`, `writeScope: "read_only"`)** as a cross-cutting, continuous-governance pillar with veto authority over `CRITICAL`/`HIGH` vulnerabilities and supply-chain risks.
- **Master specification created:** Added `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md` anchoring the pillar in **OWASP Top 10:2025**, **OWASP Top 10 for LLM & Agentic Applications (2026)**, and a **Live Advisory & Tooling Rule** (`verified_clean` / `findings_recorded` / `unverified_offline`).
- **Dual-entry & Challenger separation:**
  - **Shift-Left (post-Architecture/Engineering, pre-Backlog):** Produces canonical `.harness/SECURITY-BASELINE.md` and mandatory `AC-SEC-*` backlog acceptance criteria.
  - **Shift-Right (Daily Delivery Protocol, parallel to `review-specialist`):** Runs adversarial diff, exploit-path, and lockfile/CI review on all objective risk triggers; blocks convergence on unresolved `CRITICAL`/`HIGH` findings.
  - Focused `challenger-specialist` exclusively on product scope/anti-goals, architectural simplicity, and stack modernization (preventing cognitive dilution).
- **3-Gate External Dependency & Open-Source Supply Chain Governance:** Formalized Pre-Adoption Vetting (anti-slopsquatting, license, maintenance, install-script inspection), Onboarding Baseline Audit, and Differential Lockfile/CI Review, powered by `trailofbits/skills` (`supply-chain-risk-auditor`, `sharp-edges`, `insecure-defaults`, `differential-review` under `CC-BY-SA-4.0` with preserved attribution) paired with `affaan-m/ECC` (`security-review`, `security-bounty-hunter`, `web-perimeter-owasp-2025-audit`, `cloud-infrastructure-security`, `production-audit`, `agent-security-hardening`).
- **Pre-Backlog Security Retro-Trigger & Executor Handoff:** Specified the exact re-entry workflow for projects paused pre-Backlog and wrote a step-by-step, file-by-file execution plan (Section 8 of Doc 26) for the implementation agent to build `portable-engineering-harness` `v0.4.0`.
- **Blueprint synchronization:** Updated `03`, `04`, `05`, `06`, `16`, `20`, `25`, `README.md` (root and package), `AGENTS.md`, `AGENT_START_HERE.md`, `BLUEPRINT_STATUS.yaml`, `MEMORY.md`, `references/SOURCE_CATALOG.md`, `references/INTEGRATION_NOTES.md`, `diagrams/architecture.mmd`, `diagrams/pipeline.mmd`, and verified all SHA-256 entries in `PACKAGE_MANIFEST.json`.

## 2026-12-23 — Greenfield Pass 0 E2E validation SUCCESS & Phase A guardrail (`verify-phase-a.mjs`)

- **Live greenfield E2E validation:** Tested `v0.3.0` in an empty directory with a raw brainstorming dump (`pilot-greenfield-b`). Verified Turn-1 auto-load, real `product-specialist` delegation with physical `SKILL.md` reads, `grill-me` interview, `challenger-specialist` review, `PRODUCT-BRIEF.md` gate, and parallel `architecture-specialist` + `engineering-specialist` → `challenger-specialist` flow.
- **Guardrail added:** Created `portable-engineering-harness/scripts/verify-phase-a.mjs` so Phase A can never pass silently with missing `SKILL.md` files (caught all 25 missing skills on first run; passed with exit code `0` once all 25 skills including `anthropics/knowledge-work-plugins` were copied).
- **Status:** Checkpoint marked **SUCCESS** and pushed to `main` on both repositories.

## 2026-12-23 — 5th Pillar (Produto), Pass 0 Product Discovery, and Master → Orchestrator rename

- **Gap identified:** Greenfield / empty-directory projects with raw brainstorming ideas had only 2 generic lines in `04_AI_FIRST_ONBOARDING.md` and no product/business discovery flow.
- **5th Pillar added (`16_PILARES_AGENTES_E_PIPELINES.md`):** Extracted *Analista de produto/PO* from `Gestão de backlog` into the new **Produto** pillar (`product-specialist`), covering the full product lifecycle (begin → middle → end) with on-demand skills from `anthropics/knowledge-work-plugins` (Product Management) + `grill-me` (`mattpocock/skills`).
- **Pass 0 added (`04_AI_FIRST_ONBOARDING.md`):** Inserted **Pass 0 — product discovery** inside AI-First Onboarding (renumbering old Passes 0–6 to **1–7** intact), enforcing real subagent delegation (`product-specialist`), 3 natural input scenarios (*mini-briefing*, *medium briefing*, *raw dump*), existing-docs check in plain language, end-of-pillar `challenger-specialist` review (anti-goals, MVP vs. future), and `PRODUCT-BRIEF.md` as the exit criterion.
- **Rename & authority abstraction:** Renamed **`Master` → `Orchestrator`** across active Blueprint docs, `README.md` (index), `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, `MEMORY.md`, and `LOG.md`, and abstracted target-project authority to **Dono do Produto / Operador**.
- **Catalog & example:** Registered `anthropics/knowledge-work-plugins` in `references/SOURCE_CATALOG.md` (item 36) and created `examples/GREENFIELD_BRAINSTORM_PROMPT.md`.

## 2026-12-18 — Pilot-Brownfield-A E2E validation checkpoint & "Gap da Passividade" (Challenger posture) logged for next session

- **Pilot-Brownfield-A E2E validation (`US-01`):** Verified two-phase installation/onboarding separation, Master + specialist pillar delegation with curated `SKILL.md` reading (`tdd/SKILL.md`, `code-review/SKILL.md`), TDD Red → Green, read-only independent review, `target-runner.mjs` recovery from Windows `-race` failure, live Phoenix OTLP protobuf (`HTTP 200`), and canonical + `ai-memory` persistence.
- **New finding ("Gap da Passividade"):** Lucas observed that Master and specialists accepted `Go 1.23` from old docs without questioning `go1.27.2` installed locally or asking about modernization/refactoring intent.
- **Verdict recorded (pending implementation in next session):** Add "challenger" intelligence to strategic specialists (`architecture-specialist`, `engineering-specialist`, `backlog-specialist`, `review-specialist`), add `grill-me` to `engineering-specialist`, and require a specialist-backed Critical Challenges / Risks / Modernization check before `CONFIRMED` — with Lucas's nuance: do not accept old versions/legacy stacks passively *unless* the operator explicitly stated from the outset to preserve them, and still confirm with the operator.
- **Next session resume point:** Implement this fix in Blueprint (`04_AI_FIRST_ONBOARDING.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`), propagate to `portable-engineering-harness`, and sync `pilot-brownfield-a/.harness/` before `US-02`.

## 2026-12-18 — Mandatory specialist skill loading per roleId

- Screenshot audit of target subagent traces showed `architecture-specialist` read its curated `SKILL.md` files, whereas `engineering-specialist` and `backlog-specialist` acted from prompt instructions alone without reading their `SKILL.md` files.
- Updated `04_AI_FIRST_ONBOARDING.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, and `portable-engineering-harness/docs/bootstrap/AI_FIRST_BOOTSTRAP.md` to make passing and reading mapped `SKILL.md` files non-negotiable for every specialist delegation.
- Enriched `portable-engineering-harness/config/skills-registry.v1.json` with exact `role_ids` and `config/roles-catalog.v1.json` with explicit `curated_skills` paths per `roleId`.
- Updated `MEMORY.md`, `BLUEPRINT_STATUS.yaml`, `PACKAGE_MANIFEST.json`, and (with owner permission) `pilot-brownfield-a/.harness/` (`roles-catalog.json`, `skills-registry.v1.json`, `AGENTS.md`, `blueprint/`).

## 2026-12-18 — Pillar orchestration, curated skills payload, and onboarding Turn-1 safeguards

- Target-project validation audit exposed four gaps in Turn-1 onboarding: ignoring `providers.snapshot.json`, skipping `ai-memory`, bundling onboarding with `US-01`, and generalist "agentic vibe coding" without delegating to specialist pillars (`role-registry.mjs`) or curated skills (`skills-registry.v1.json`).
- Updated `04_AI_FIRST_ONBOARDING.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, and `portable-engineering-harness/docs/bootstrap/AI_FIRST_BOOTSTRAP.md` to enforce Master-to-specialist delegation with curated skills, explicit reporting of all providers (including deferred justifications), `ai-memory` lookup in Pass 1, and strict separation between onboarding completion and backlog execution.
- Exported `portable-engineering-harness/config/roles-catalog.v1.json` (9 roles) and verified all 17 curated `SKILL.md` files for inclusion in target `.harness/roles/` and `.harness/skills/`.
- Updated `MEMORY.md`, `BLUEPRINT_STATUS.yaml`, and `PACKAGE_MANIFEST.json`.

## 2026-12-18 — Two-phase boundary: Physical Installation (Phase A) vs. AI-First Onboarding (Phase B)

- Updated `AGENTS.md`, `04_AI_FIRST_ONBOARDING.md`, and `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md` (plus `portable-engineering-harness/docs/bootstrap/AI_FIRST_BOOTSTRAP.md`) to explicitly separate:
  - **Phase A (Physical Harness Installation)**: owner-authorized copy/vendor of the portable Harness payload (`AGENTS.md` root pointer, `.gitignore`, `.harness/` with `onboarding_status: pending`, `blueprint/`, reusable runtime helpers/schemas) into a target repo without performing target discovery or writing `PROFILE.md`/`ARCHITECTURE.md`.
  - **Phase B (AI-First Onboarding & Operation)**: progressive discovery (Passes 0–6), stack runner specialization, and target operation performed exclusively by the target project's own agent session.
- Updated `MEMORY.md`, `BLUEPRINT_STATUS.yaml`, and `PACKAGE_MANIFEST.json`.

## 2026-12-18 — Blueprint evolved with OTLP protobuf and reusable target-runner contracts

- Updated `09_OBSERVABILITY_EVALUATION_AND_LEARNING.md` (`Phoenix role`) to specify `otlp-http-proto` (`application/x-protobuf`) for `/v1/traces` export via a reusable Harness helper with redacted local fallback (resolving the `HTTP 415` JSON rejection observed in pilot runs).
- Updated `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md` (`Runner deterministic`) to require a reusable, stack-agnostic target-runner helper/template parameterized by approved project commands.
- Updated `MEMORY.md` and `PACKAGE_MANIFEST.json` before propagating these refinements to `portable-engineering-harness`.

## 2026-12-18 — Root entrypoint and daily delivery protocol promoted from Round 2 pilot

- Unassisted Round 2 target-project test revealed that omitting a root-level `AGENTS.md` pointer and a daily delivery protocol in `.harness/AGENTS.md` caused a fresh session to bypass the Harness entirely.
- Updated `04_AI_FIRST_ONBOARDING.md` (Pass 6), `MEMORY.md`, and `portable-engineering-harness` (`docs/bootstrap/AI_FIRST_BOOTSTRAP.md`, `src/application/ai-first-bootstrap.mjs`, `scripts/test-h2-02-bootstrap.mjs`) to require a thin root `AGENTS.md` pointing to `.harness/AGENTS.md` and an explicit Daily Delivery Protocol before `onboarding_status: completed`.

## 2026-12-18 — Target-installation isolation rule reinforced

- Recorded explicit bidirectional isolation in `AGENTS.md` and `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`: agents operating in the blueprint or `harness_source` may inspect target `.harness/` installations in **read-only mode** for compliance auditing and gap discovery, but must never directly modify or interfere with files inside any target or experimentation project unless concrete evidence, valid justification, and explicit owner authorization are provided.

## 2026-12-18 — Pilot onboarding safeguards promoted to blueprint and portable Harness

- Generalized three findings from read-only pilot auditing into `04_AI_FIRST_ONBOARDING.md` and `MEMORY.md`, and applied matching fixes in `portable-engineering-harness` (`docs/bootstrap/AI_FIRST_BOOTSTRAP.md`, `src/application/ai-first-bootstrap.mjs`, and `scripts/test-h2-02-bootstrap.mjs`):
  - Require `.gitignore` existence and coverage of `.harness/runs/` and `.harness-local/` before `onboarding_status: completed`.
  - Prohibit machine-specific absolute host paths in committed `.harness/project-manifest.yaml` (prefer `.harness/blueprint/providers.snapshot.json` and portable refs).
  - Require promoting owner-approved `CONFIRMED` baselines to canonical local `.harness/` artifacts, not only auxiliary `ai-memory`.

## 2026-12-18 — Session handoff checkpoint

- Recorded current handoff state in `MEMORY.md`: Blueprint and Harness `0.2.0` (`b99c88a`) are synced on GitHub with all 11 providers verified and pilot refinements applied; next step is continuing isolated target-project validation (deterministic runner, `ai-memory` MCP round-trip, `codegraph` on `PATH`, and `OmniRoute` health check).

## 2026-12-18 — Target onboarding pilot refinements

- Generalized three findings from the first isolated target-onboarding run into `04_AI_FIRST_ONBOARDING.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, and `MEMORY.md` (without target-specific identifiers):
  - Self-contained `providers.snapshot.json` inside `.harness/blueprint/` for host-independent portability.
  - Explicit invocation/health-probe hints for configured providers.
  - Clear separation between `OBSERVED` discovery notes in `LOG.md` during `pending` onboarding and `CONFIRMED` baselines in `MEMORY.md` after owner approval.
  - Updated `05_COMPONENT_INTEGRATION_CATALOG.md` to require global `PATH` installation (no `npx` temporary cache) and live version verification for core structural CLI providers such as CodeGraph.

## 2026-11-21 — Stack-agnostic autonomous project validation corrected

- Replaced the former platform-specific legacy procedure with
  `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`.
- The generic procedure covers target identity, isolation, tool discovery,
  deterministic runners, persistent evidence, independent review and terminal
  states without prescribing a platform stack.

## 2026-11-21 — Ready-for-target-use 0.2.0

- Lucas approved `ready_for_target_use=true`.
- The executable source records version 0.2.0 and the explicit provider
  limitations instead of converting unconfigured integrations to smoke success.

## 2026-11-21 — H8-12 release-candidate decision

- Lucas selected `release_candidate` version `0.2.0`.
- The result remains below `ready_for_target_use`; live provider evidence is
  required before provider states can be changed from contract-only/unconfigured.
- H9 and H10 do not exist in the master plan and were removed as an entry error.

## 2026-11-21 — H8-01 through H8-11 completed in executable source

- Added synthetic H8 integrated validation for H8-01 through H8-11.
- All H1-H8 tests and contract validators pass; H8-12 remains the next item
  pending explicit Lucas decision on `ready_for_target_use` and release version.
- Live provider integrations and Linux/WSL2 probes remain unclaimed.

## 2026-11-19 — Discovery checkpoint

- **Scope:** assessed the blueprint package before beginning implementation.
- **Evidence reviewed:** `AGENTS.md`, `AGENT_START_HERE.md`, `BLUEPRINT_STATUS.yaml`, documents `13`–`15`, `18`, `21`–`24`, and the integration notes.
- **Outcome:** `H0-01` is the first work item and requires a separate executable repository. The product package deliberately leaves the repository destination and initial executor/runtime as material choices for Lucas.
- **Status:** blocked pending those two decisions; no unsupported assumptions or implementation artifacts were introduced.
- **Next:** create the executable repository and record its identity once the destination and initial executor are confirmed.

## 2026-11-19 — Harness source bootstrap completed

- **Decision recorded:** Lucas approved `<harness_source>` and Codex on native Windows as the initial executor candidate.
- **H0-01 completed:** separate executable repository created, Git initialized, source identity/version/license state created, and blueprint link recorded.
- **H0-02 completed:** durable `harness-build.yaml`, run record, and handoff created in the source repository.
- **Evidence:** source commit `199526a` (`chore: bootstrap harness source and build state`); working tree clean after commit.
- **Validation:** required state fields and Git whitespace check passed. Python has no YAML module, so no unplanned parser dependency was added.
- **Next:** `H0-03`, the observed capability probe for real Codex specialist delegation on native Windows.

## 2026-11-19 — Storage policy and executor probe preparation

- **H0-06 completed:** source storage policy, local-only recovery/cache paths, Git exclusions, retention baseline, recovery order, and secret-exclusion rules implemented and verified (`52dfb7a`).
- **H0-03 prepared:** current official OpenAI multi-agent documentation recorded; Codex Desktop/Windows capability matrix and synthetic probe contract added (`7b514a6`).
- **Truthful integration state:** Codex remains `selected_for_validation`; documentation and configuration are not treated as a successful adapter.
- **Blocker:** the host requires an explicit user request before creating subagents. The actual delegation/failure/resume probe therefore cannot run until Lucas authorizes delegated agents.

## 2026-11-19 — Executor validation, platform baseline, and provider-decision preparation

- **H0-03 completed:** a real synthetic Codex run exercised two distinct specialists, preserved a controlled command failure, interrupted a running specialist, and proved artifact-only resumption through a fresh coordinator (`f4abaaf`).
- **H0-04 and H0-07 completed:** Windows is primary with declared gaps; Linux/WSL2 are not claimed supported; release 1 begins with one extensible Codex Desktop/native-Windows adapter (`b826356`).
- **H0-05 prepared:** no direct provider or credential is configured. The source now has a decision record and safe no-call policy (`10a8cd5`).
- **Current blocker:** Lucas must select the initial direct provider/model policy and the maximum project-data classification it may receive; this decision controls external data exposure and cannot be guessed.

## 2026-11-20 — Gateway and data policy decided

- Lucas selected OmniRoute as the mandatory local/loopback gateway for all initial Harness model calls; no direct-provider path is part of the initial release path.
- `synthetic`, `public`, `internal` and `confidential` data may be sent only when necessary and context-minimized, through an exact upstream provider/model route locally allowlisted for the request's classification.
- Secrets, credentials, authentication material and regulated data remain prohibited by default. No eligible route means fail closed, with no silent fallback.
- The source-repository ADR and H0-05 state were updated. Gateway installation and a synthetic/public smoke call still need evidence before an integration is declared functional.

## 2026-11-21 — H2-09, H3-01, and H3-02 progress

- `H2-09` completed Master synthesis and layered escalation in the executable source repository.
- `H3-01` completed the canonical/local/external/regenerable storage layout and validated atomic-persistence behavior.
- `H3-02` completed canonical memory domains and a stable artifact index with ownership, provenance, containment, and SHA-256 evidence.
- Newly created executable modules use `.mts`; `.mjs` was not to be introduced for new work.

## 2026-11-21 — Memory-persistence protocol correction

- An earlier agent left part of the canonical memory synchronized incorrectly at a checkpoint.
- `AGENTS.md` in both the blueprint and executable source repositories now declares
  the rule inviolable: build state, `MEMORY.md`, `LOG.md`, run/handoff, evidence,
  and commit must be updated and verified together.
- The blueprint `MEMORY.md` and `LOG.md` are now updated to match the source's
  actual current state. The next source work item is `H3-03`.

## 2026-11-21 — H3-03 checkpoint started

- The source repository began implementing durable run events, evidence index,
  checkpoint and handoff artifacts.
- `BLUEPRINT_STATUS.yaml` now records H3-03 as active; both repositories'
  memory/log files were updated at the checkpoint boundary.

## 2026-11-21 — H3-03 intermediate checkpoint

- Implemented append-only event persistence, a SHA-256 evidence index, and
  machine-readable checkpoint/handoff storage and recovery.
- Initial unit tests and 18 contract fixtures passed. Full regression remains
  pending, and the work item remains active.

## 2026-11-21 — H3-03 completed; H3-04 started

- H3-03 passed H3/H2 regression suites and 22 contract fixtures, with final
  event, evidence-index, checkpoint, handoff, and validation artifacts stored.
- H3-04 is now the active source work item. `BLUEPRINT_STATUS.yaml`,
  `MEMORY.md`, and this log were updated at the checkpoint boundary.

## 2026-11-21 — H3-04 intermediate recovery checkpoint

- The recovery implementation detected duplicate active/next-state fields in
  the source build manifest. The source state was normalized and duplicate
  detection added to recovery.
- The live CLI recovered H3-04 from durable state and its matching run record;
  final regressions remain pending.

## 2026-11-21 — H3-04 completed; H3-05 ready

- H3-04 passed all relevant H2/H3 regressions and H1 contract/state/policy checks.
- Build-state recovery and dependency-driven work selection are implemented;
  final event/evidence/checkpoint/handoff artifacts are persisted.
- `BLUEPRINT_STATUS.yaml` and both repositories' memory/log files now identify
  H3-05 as the next required source work item.

## 2026-11-21 — H3-05 checkpoint started

- The source build-recovery CLI selected H3-05 after H3-04 completion, and the
  result is durably indexed as evidence.
- H3-05 is active for pipeline graph schema and validation.

## 2026-11-21 — H3-05 intermediate checkpoint

- Implemented the pipeline graph schema and validator for roles, dependencies,
  cycles, inputs/outputs and stable execution order.
- Initial H3-05 tests and 24 contract fixtures passed; final integrated
  regression remains pending.

## 2026-11-21 — H3-05 completed; H3-06 started

- H3-05 passed full H2/H3 regression and H1 schema/state/policy checks. Final
  evidence, checkpoint and handoff were persisted.
- H3-06 is active for proportional pipeline composition.

## 2026-11-21 — H3-06 completed; H3-07 started

- H3-06 delivers deterministic proportional pipeline composition, H3-05 graph
  validation, explicit external-input contracts, provenance, and per-run
  canonical snapshots verified by content hash.
- Full H1-H3/H2 regressions, 26 schema-contract fixtures, 8 transition
  invariants, 5 authority/event/compatibility invariants, syntax checks, and
  whitespace validation passed. Durable evidence is indexed in the source run.
- H3-07 is active for per-stage lifecycle state, gates, pause/resume, retries,
  and exception routing. Both repositories' status and memory records agree.

## 2026-11-21 — H3-07 intermediate lifecycle checkpoint

- Implemented per-run pipeline instances linked to immutable H3-06 snapshots,
  with durable hash verification and append-only transition history.
- Dependency, output, evidence, pause/resume, bounded retry, and exhaustion
  exception-routing behavior passed focused tests and all H1-H3/H2 regressions.
- 28 schema-contract fixtures passed. Review-linked pipeline-definition
  proposals remain open; approval authority validation is deferred to H3-08.

## 2026-11-21 — H3-08 completed; H3-09 started

- H3-08 added policy-pinned grouped human reviews, actor/action checks,
  append-only decisions, evidence-backed escalation, bounded deadlines, and
  explicit timeouts. Silence and late responses cannot approve; production
  deployment is denied.
- Full H2/H3 regressions passed with 32 schema-contract fixtures, 8
  transition invariants, 5 authority/event/compatibility invariants, JavaScript
  syntax, and whitespace checks. Final evidence is in the source H3-08 run.
- No live notification or human identity provider is configured. Actor IDs are
  checked against policy but are not authenticated identities; trusted host
  attestation remains required for real approvals.
- H3-09 is active for idempotent installation/reconciliation through the
  AI-first workflow. Source state and this blueprint's status, memory, and log
  now agree on H3-09.

## 2026-11-21 — H3-07 completed; H3-08 started

- H3-07 added immutable pipeline-definition revision proposals linked to both
  source and proposed snapshots. Persistence verifies proposal, snapshot, and
  review-evidence hashes; proposals remain `review_required`.
- Full H2/H3 regressions passed, with 30 schema-contract fixtures, 8
  transition invariants, 5 authority/event/compatibility invariants, JavaScript
  syntax checks, and whitespace validation. Final evidence is indexed in the
  source H3-07 run.
- H3-08 is active for grouped human-review questions, evidence-backed
  escalation, and H1-05 authority validation. Silence, timeout, or missing
  evidence must never become approval. The source run is
  `build/runs/build-20261121-h3-human-review/`.

## 2026-11-21 — H6-01 through H6-09 and H7-01 through H7-07 completed

- Implemented H6 security policies and H7 portability contracts as synthetic,
  evidence-backed artifacts.
- Native Windows remains the observed primary profile; Linux and WSL2 remain
  unsupported pending real host probes and separate caches.
- H6-H7 focused tests and build recovery passed. H8-01 is next.

## 2026-11-21 — H5-01 through H5-18 completed

- Added provider manifest and integration contracts for H5.
- External providers remain opt-in and honest about unavailable/contract-only state.
- Added local trace, canonical handoff, skill discovery, publication mapping, Spec Kit mapping, Harness2 evaluation isolation, context assembly and capability matrix.
- H5 focused tests passed. H6-01 is next.

## 2026-11-21 — H4-01 through H4-10 completed

- Expanded the source specialist registry and implemented the complete H4 four-pillar workflow.
- The synthetic H4 test covers architecture pipeline and approval, legacy analysis-only mode, compatibility escalation, architecture reopening, backlog, TDD, independent QA/review, homologation, GMUD, and next-scope control.
- Reserved authority and the pre-production boundary are preserved. H5-01 is next.

## 2026-11-21 — H3-09 completed; H3-10 next

- Implemented pure, evidence-based installation reconciliation and a local
  adapter that hashes explicitly named project files and re-verifies them on
  read. Decisions are immutable and keyed by run/request ID; retries return
  the same result, while changed input under a reused request ID is rejected.
- Appended one `installation.reconciled` event per decision. Bad toggles,
  timestamp conflicts, changed evidence, and invalid paths fail closed.
- The adapter reads the canonical top-level YAML manifest subset using the
  existing parser, rejects duplicate keys, and also accepts JSON manifests.
- No installer, managed-target write, external service, or human identity
  attestation is performed by this adapter.
- All 17 H2/H3 regression scripts passed with 34 schema-contract fixtures,
  8 transition invariants, and 5 authority/event/compatibility invariants.
  Final evidence is indexed in the source H3-09 run.
- H3-10, explicit promotion of a temporary pipeline to a project/upstream, is
  the next required item; source and blueprint state now agree.

## 2026-11-21 — H3-10 completed

- Added explicit promotion of temporary pipelines to project or upstream targets.
- The promotion record preserves source snapshot provenance and generalization,
  requires project-contained review evidence, and allows authority only for
  Lucas under the `promote_project_pipeline` action.
- Repeated promotion persistence is idempotent; only review-required can
  become promoted or rejected, and terminal states cannot regress.
- The focused H3-10 test passed. H4-01 is the next required item.

## 2026-12-22 — `challenger-specialist` & clean-session US-04 validation checkpoint

- Recorded canonical propagation rule: **Blueprint → `portable-engineering-harness` → target `.harness/`** (surgical sync when small & owner-approved; delete + reinstall Phase A from `portable-engineering-harness` when medium/large).
- Implemented **Option C (Hybrid):** dedicated `challenger-specialist` (`cross_cutting`, `read_only`) with curated skills `grill-me`, `grill-with-docs`, `change-impact`, `agent-security-hardening`, invoked at the end of each pillar (or via `challenge_pending` mechanical routing by Master when nested delegation is unsupported).
- Verified clean-session `US-04` (Login & JWT Auth) in `<pilot-brownfield-a>` with a 1-line prompt (zero babysitting):
  - `backlog-specialist` → `AC-01..AC-08`
  - `engineering-specialist` → read all 7 skills (incl. `grill-me`), emitted `challenge_pending`
  - `challenger-specialist` (separate read-only subagent) → read all 4 skills, returned `PROCEED` with security guardrails (`JWT_SECRET` ≥ 32B, `JWT_TTL > 0`, `WithValidMethods(HS256)`, `http.MaxBytesReader`, dummy bcrypt, log redaction)
  - `development-specialist` → TDD Red→Green across 8 packages
  - `review-specialist` (read-only) → `approved`, 0 blocking findings
  - `node .harness/runner.mjs` (`run-2026-12-23T01-36-41-747Z`, `completed`) + `MEMORY.md`/`LOG.md` updated.
- Moved `ai-memory` `unrelated-personal-project`/GABS rule out of global cross-project `scope: "profile"` and pinned it inside `default/unrelated-personal-project-scope`.

## 2026-12-25 — Recurring failure logged & local hard gates enforced

- **Failure:** Repeatedly reported tasks complete after updating metadata/JSON (`BLUEPRINT_STATUS.yaml`, `skills-registry.v1.json`, stale target path) without verifying physical state on disk (actual `SKILL.md` downloads/installs, real `<target-project>` path, and `portable-engineering-harness` version).
- **Fix enforced:** Added root `AGENTS.md`, updated `engineering-harness-blueprint/AGENTS.md`, chained 4/4 fail-fast checks in `scripts/verify-all.mjs` (including full `skills-registry.v1.json` physical check `>= 100` bytes), installed `.git/hooks/pre-push`, and made `harness-update.mjs --apply` fail closed (`ok: false`, `exit 1`) on missing/empty skills.
