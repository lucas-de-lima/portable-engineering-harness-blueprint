# Build Memory — Portable Engineering Harness

## Canonical context

- Workspace: `engineering-harness-blueprint` (`workspace_kind=blueprint_package`).
- Product state: see `BLUEPRINT_STATUS.yaml` as the sole source of truth (do not duplicate version or completion status here); executable source repository is the separate `harness_source` repo (`portable-engineering-harness`).
- Current request: maintain canonical Blueprint specifications and enforce deterministic package integrity via `node scripts/verify-blueprint.mjs`.

## Closed checkpoint — 2026-12-30: `v1.6.0` — Orchestrator Hard-Lock, Packaged Release Bundle, Configurable Versioning & Test/QA Activation (Doc 33)

- **Packaged Global Release Asset (`harness-bundle-vX.Y.Z.tar.gz` + `SHA256SUMS.txt`):** Pinned all 6 upstream skill repositories by exact 40-char `pinned_commit` SHA and normalized-LF `expected_sha256` across all 42 curated `SKILL.md` files, added static `scanSkillSafety`, bundled `.harness/skills/NOTICE.md` + `providers.snapshot.json` + `schemas/v2/`, and updated `.github/workflows/release.yml`, `harness-update.mjs`, and `scripts/release.mjs` so global updates install all 42 skills atomically without local clones.
- **Orchestrator Hard-Lock (`harness-delegate.mjs`, `verify-delivery-gate.mjs` v2, `harness-install-hooks.mjs`, `verify-onboarding-gate.mjs`, `harness-doctor.mjs`, `sync-ide-wrappers.mjs` v2):** Pinned compaction-proof Orchestrator Kernel + Turn-0 Intent Triage Matrix in root `AGENTS.md`; added 1-command surface/phase-filtered briefs, Leases, physical `read_only` & `test-specialist` scope locks, SHA-256 Subagent Receipts, managed Git hooks, and native least-privilege IDE subagents/skills.
- **Configurable `versioning.mode` & Activated `test-specialist` / `qa-specialist`:** Added `feature_pr`, `homolog_stage`, `enterprise_gmud_cherrypick`, and `single_branch_snapshot` in `verify-git-gate.mjs` + `migrate-manifest.mjs`, formalized independent TDD `Red` (`test-specialist`) and independent AC/E2E QA (`qa-specialist`), moved local target registry to `~/.harness/targets.json`, and replaced plaintext private token checks in `verify-blueprint.mjs` with SHA-256 digests.

## Open checkpoint — 2026-12-26: Multi-Domain Adaptability & Context-Contemplative Harness (Beyond Software Engineering)

- **Problem & field evidence (anonymized):**
  - The Harness generated from this Blueprint is currently tightly coupled to traditional software engineering assumptions (code repositories, software architectures, TDD/build runners, software-centric product specs).
  - **Game modding workshop (C# mods + creative/product workshop):** Because modding involves C#, the Harness partially recognized the code layer, **but collided completely on the product/domain layer** — failing to interpret the workshop as a product and even recommending **skipping onboarding altogether** so as "not to contaminate what already existed", instead of understanding the core essence ("cerne") of the workshop and adapting around it.
  - **Terminal roguelike game (Go):** The Harness integrated reasonably well with the Go/terminal code structure, yet still showed noticeable friction with domain-specific semantics — showing that even code-adjacent niches expose rigidity.
- **Unbounded target-domain spectrum (*ad infinitum*) to contemplate:**
  1. **Low-code / No-code Management & Operations (e.g., ERP management):** Little or no source code; focused on operational workflows, rules, configurations, and governance.
  2. **Real-Time Monitoring & Telemetry Operations:** Ingesting live logs, structured data streams, commands, and real-time histories of tools and machines.
  3. **Creative / Editorial / Authoring Projects (e.g., book & series writing):** Operator shares raw imagination/essays; AI refines them into pages, chapters, and series (e.g., per-chapter folders with Markdown drafts, memory/refinement/review files) and generates visual illustrations for scenes — serving both beginner and veteran writers integrating AI into writing, revision, and content-creation workflows.
  4. **Lightweight Operational & Notes Workspaces with MCPs/Automations:** Note-driven operations (ordering products, managing inventory, stocktaking, cash-register closing) connected to multiple MCP servers and automations, with zero traditional application code.
- **Desired capability & design direction:**
  1. **Contemplative, story-driven discovery:** Combine the operator's narrative/context with workspace inspection during Pass 0 / Pass 1 to understand the **essence of the project and its environment** before imposing structure — never refusing to onboard simply because a repo is not a standard software app.
  2. **Adaptive 6-pillar & gate reinterpretation:** Define how each of the **6 pillars** (`product`, `architecture`, `engineering`, `security`, `backlog`, `development`) — plus onboarding artifacts and delivery/verification gates — adapts its mental model, vocabulary, artifacts, skills, and Definition of Done to the target domain (e.g., narrative bible/worldbuilding/continuity/editorial QA for a book; MCP/automation reliability & safety for an ops/notes workspace; telemetry/runbooks for monitoring; product+creative loop for a modding workshop).
  3. **Domain profile classification:** Introduce an explicit domain adaptability contract (e.g., software engineering, hybrid creative/code, operations/monitoring, creative authoring, notes+MCP automation, or custom operator-defined domain) so non-code gates never block valid non-software work while preserving authority, evidence, safety, and quality discipline.
- **Status:** OPEN (queued for next Blueprint design & specification wave).

## Closed checkpoint — 2026-12-25: Mechanical SHA-Locked Shift-Right Gate (`verify-delivery-gate.mjs`) — **shipped in `v1.4.0` and hardened with Subagent Receipts in `v1.6.0`**

- Implemented `computeGitHeadSha`, `computeWorkingTreeDiffHash`, `--strict-sha`, `audited_head_sha` / `audited_diff_hash` staleness checks, and `TECH-DEBT.md` `low_debt_cap` enforcement in `src/adapters/local/verify-delivery-gate.mjs`.
- Pending owner confirmation to release/propagate as `v1.4.0`.

## Open checkpoint — 2026-12-25: Validate Design-to-Code Visual Parity Loop (Doc 31, `v1.5.0`) — **EXPERIMENTAL**

- **Spec & protocol shipped (`v1.5.0`):** `31_DESIGN_TO_CODE_VISUAL_PARITY_LOOP.md` + Section 8 of `CORE_PROTOCOL.md` (`.harness/design-refs/` accepting images and interactive `HTML` prototypes, hybrid visual diff evidence + `review-specialist` 4-layer critique, `max_visual_rounds: 3`, auto-derived mobile viewport unless operator defers).
- **Internal validation note:** **Needs relentless live field testing** with both `HTML` prototypes and raster image mockups (`PNG`/`JPG`/`WebP`) before marking `live_verified`.

## Closed checkpoint — 2026-12-25: Propagate `v1.3.0` (Doc 30) — GMUD Triad, Audit Bundle & Visual E2E Gates

- Shipped and verified globally through `v1.3.0` → `v1.3.4` (`github:v1.3.4`).

## Open checkpoint — 2026-12-25: Harness CLI / Unified Sync & Registry Scripts

## Recurring failure & inviolable lesson — 2026-12-25: NEVER declare done before physical verification

- **What kept failing:** Multiple times in a row, work was reported as "done" after only updating paper/JSON (`BLUEPRINT_STATUS.yaml`, `skills-registry.v1.json`, stale target folder name), without physically verifying on disk (`SKILL.md` actually downloaded & installed at `installed_path`, real `<target-project>` path, `portable-engineering-harness` state, and `MEMORY.md` SSOT).
- **Mandatory local gates now enforced:**
  1. Root `AGENTS.md` + `engineering-harness-blueprint/AGENTS.md`: **NO task is complete** until `node scripts/verify-all.mjs` exits `0`.
  2. `scripts/verify-all.mjs` chains 4 fail-fast checks: `verify-blueprint.mjs` → `test-v1-hardening.mjs` → `verify-phase-a.mjs` → full `skills-registry.v1.json` physical check (`>= 100` bytes).
  3. `harness-update.mjs --apply` fails closed (`ok: false`, `exit 1`) if any `skills-registry.v1.json` `SKILL.md` is missing or empty (`< 100` bytes).
  4. Local `.git/hooks/pre-push` executes `node scripts/verify-all.mjs` before allowing any push.

- **Problem:** Repeated manual drift when bumping versions, finding/updating renamed target-project paths, and propagating across Blueprint → `portable-engineering-harness` → installed target projects.
- **Desired capability:** Build a lightweight CLI/script suite (zero-dependency Node `.mjs`) providing:
  1. Single-command version bump + SSOT validation across Blueprint & `portable-engineering-harness`.
  2. Local registry of installed target-project paths (detecting renames/missing paths instead of blindly writing to stale paths).
  3. One-shot atomic propagation (`Blueprint → harness_source → all registered targets`) with clear diff summary and exit-code checks.
- **Status:** OPEN (queued for next Blueprint/Harness wave).
- Build & evolution plan authority: `27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` (with `24_PLANO_MESTRE_DE_CONSTRUCAO_DO_HARNESS.md` as historical foundation record and `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md` for the 6th Pillar).

## Initial discovery checkpoint — 2026-11-19

- Inspected the package instructions, identity contract, master build plan, execution-adapter contract, memory contract, integration plan, and authoritative product decision record.
- Confirmed `H0-01` requires a separate executable Harness source repository and link to this blueprint.
- Identified the repository destination and initial executor/runtime as decisions reserved for Lucas.

## Build bootstrap checkpoint — 2026-11-19

- Lucas approved `<harness_source>` as the separate `harness_source` repository and Codex on native Windows as the initial executor candidate.
- Created and initialized the source repository with Git; the initial commit is `199526a` (`chore: bootstrap harness source and build state`).
- Completed `H0-01` and `H0-02` in the source repository: source identity, version and pre-release license state; build manifest; durable run record; and handoff.
- Completed `H0-06`: source storage and recovery policy separates canonical repository artifacts from local sessions, caches, backups, temporary data, and secrets.
- `H0-03` is now prepared: the source contains a capability matrix and controlled synthetic probe for Codex Desktop on native Windows. It remains unverified until actual delegation is observed.
- `H0-03` is complete: a synthetic run observed distinct specialists, result association, controlled failure, interruption, and reconstruction by a fresh coordinator. Codex Desktop/native Windows is `smoke_verified_with_gaps`, not unconditionally supported.
- `H0-04` and `H0-07` are complete: Windows is the primary profile; Linux and WSL2 are explicitly unsupported pending evidence; release 1 begins with one extensible Codex Desktop/native-Windows adapter.
- `H0-05` is complete: Lucas selected local/loopback OmniRoute as the required initial gateway for all model calls. `synthetic`, `public`, `internal` and `confidential` data may be sent only when necessary, context-minimized and matched to an explicitly eligible upstream route; secrets, credentials, authentication material and regulated data remain prohibited by default. No credential, endpoint, model identifier, gateway installation, or external provider call exists yet.
- No provider/model integration or target-system work has been started.

## Current limitation

- The local Python environment lacks a YAML parser module. The source state was structurally checked without installing an unplanned dependency; semantic YAML validation remains a tracked tooling gap.
- This Codex host only permits creating subagents when the user explicitly requests delegation. The required `H0-03` runtime probe is therefore waiting for that explicit authorization; the Harness will not substitute same-context personas.
- The gateway policy changes external data exposure, retention, cost, and provider ownership. Its local installation, upstream route allowlist and smoke evidence remain to be completed without committing secrets.

## Implementation checkpoint — 2026-11-21

- The executable source repository `<harness_source>` now contains implemented work through `H3-02`.
- H2-09 completed Master synthesis and layered escalation.
- H3-01 completed durable project storage layout and atomic-persistence behavior.
- H3-02 completed canonical repository memory and a stable artifact index.
- The newly introduced executable modules use `.mts`, not `.mjs`.
- A persistence protocol violation occurred when an earlier session did not fully
  synchronize all memory surfaces before closing an implementation checkpoint.
- This is now an inviolable rule: build state, `MEMORY.md`, `LOG.md`, run,
  handoff, evidence, and commit must move together.
- The next required source work item is `H3-03`: run/event log, evidence index,
  checkpoint, and handoff.
- `H3-03` started on 2026-11-21. At this checkpoint, the source and blueprint
  states agree that H3-03 is active; next checkpoints must also update this
  status file, this memory, and the blueprint build log.
- Intermediate H3-03 checkpoint: event/evidence persistence and recovery
  artifacts are implemented and initial tests pass. Full regression is pending;
  H3-03 remains active in `BLUEPRINT_STATUS.yaml`.
- H3-03 completed after full regression and durable final evidence. H3-04 is now
  active to recover build state and select ready work from canonical plan
  dependencies; `BLUEPRINT_STATUS.yaml` and both repositories' memory/log
  records were advanced at this checkpoint.
- H3-04 intermediate recovery found duplicate top-level active/next keys in the
  source build state. They were normalized, and the recovery parser now rejects
  duplicate fields and mismatched active-run records. The item remains active
  pending full regression.
- H3-04 completed after full regression: build-state recovery resumes the
  matching active run or selects the first dependency-ready plan item. Duplicate
  state keys, unknown dependencies, and conflicting pointers fail explicitly.
  The next required item is H3-05, pipeline graph schema and validator.
- The source CLI verified H3-05 as the actual next item after H3-04 closed;
  H3-05 is now active. Its objective is pre-execution validation of pipeline
  graph dependencies, cycles, inputs/outputs, and roles.
- H3-05 intermediate checkpoint: schema, graph validator, and valid/invalid
  fixtures are implemented; initial tests and 24 contract fixtures passed.
  Full regressions remain pending and the item remains active.
- H3-05 completed after full regression and durable final evidence. H3-06 is
  now active for proportional pipeline composition; the blueprint status,
  memory, and log were advanced at this checkpoint.
- H3-06 completed: pipeline composition selects a deterministic smallest eligible reusable graph or creates a validated temporary graph; undeclared external inputs fail explicitly. Run snapshots are canonical JSON, content-addressed, and hash-verified on recovery. Full H1-H3/H2 regressions and 26 schema-contract fixtures passed.
- H3-07 is now active for per-stage state, gates, pause/resume, retries, and exception routing. Source `harness-build.yaml` and this blueprint's `BLUEPRINT_STATUS.yaml`, `MEMORY.md`, and `LOG.md` were advanced together.
- H3-07 completed: snapshot-linked stage/run state, durable SHA-256 integrity, append-only transitions, dependency/output/evidence gates, pause/resume, bounded retries, and explicit exhaustion routes are implemented. Durable pipeline-definition revision proposals link source and proposed snapshots and verify review evidence; they remain `review_required` and are never applied by H3-07.
- H3-07 final validation passed all H2/H3 regression scripts, 30 schema-contract fixtures, 8 transition invariants, 5 authority/event/compatibility invariants, `.mjs` syntax checks, and whitespace validation. Evidence is indexed in the source H3-07 run.
- H3-08 is complete: grouped review requests, action-specific actors from a SHA-256-pinned H1-05 policy, append-only decisions, evidence-backed escalation, idempotency, deadlines, and explicit timeout states are implemented. Missing/tampered/outside-root evidence, unauthorized actors, late replies, and production requests fail closed. All H2/H3 regressions passed with 32 contract fixtures, 8 transition invariants, and 5 authority/event/compatibility invariants. No live notification or human identity provider exists; actor IDs are policy-checked labels, not authenticated identities.
- H3-09 is complete in source run `build/runs/build-20261121-h3-install-reconciliation/`: evidence-based reconciliation creates immutable request-keyed decisions and one append-only run event, verifies hashes/timestamps and fails closed on toggle conflicts, changed evidence, invalid paths, and duplicate YAML manifest keys. It reads the canonical top-level YAML manifest subset and JSON. All 17 H2/H3 regression scripts, 34 contract fixtures, 8 transition invariants, and 5 authority/event/compatibility invariants passed. No target installation or operator authentication is performed; trusted host attestation remains required. H3-10, explicit temporary-pipeline promotion, is the next required item.
- H3-10 is complete: the source now has explicit, review-gated promotion of temporary pipelines to project/upstream targets with immutable provenance, generalization, review evidence and Lucas-only authority. Repeated and terminal-state persistence is controlled and evidence drift fails closed. The next required item is H4-01.
- H4-01 through H4-10 are complete. The source has nine specialist roles and integrated synthetic pillar artifacts for architecture, legacy analysis, engineering compatibility, backlog, TDD development, QA/review, homologation/GMUD, and Lucas-selected next scope. Production deployment remains prohibited. The next required item is H5-01.
- H5-01 through H5-18 are complete as provider manifest and integration contracts. Live external integrations remain unconfigured or contract-only; local memory handoffs, skill discovery, publication index rules, Spec Kit mapping, isolated Harness2 proposal, trace fallback, federated context assembly and per-role capability matrix are implemented and tested. The next required item is H6-01.
- H6-01 through H6-09 and H7-01 through H7-07 are complete as security and synthetic portability artifacts. Executor/model profiles, untrusted content, secrets, trust policy, provider changes, migration/rollback, retention and SBOM policy are implemented. Windows/WSL/install/recovery/graph/performance scenarios are covered; Linux and WSL2 remain unsupported until real probes.
- H8-01 through H8-11 are complete as synthetic integrated E2E validation. The source module and test cover new-system, legacy, four-pillar, reopen, GMUD, dynamic-pipeline, provider collaboration, Harness2, traceability, operations and readiness evidence.
- H8-12 was decided by Lucas as `release_candidate` version `0.2.0`; `ready_for_target_use=false`. H9 and H10 were a prompt-entry mistake and do not exist in the master plan.
- Live native-Windows evidence marked CodeGraph 1.6.4 and Graphify 0.9.115 as smoke_verified in temporary fixtures. OmniRoute health was observed, but the exact upstream model route remains unconfigured.
- Lucas authorized `ready_for_target_use=true` for version 0.2.0. Provider limitations remain explicit: OmniRoute live model-call smoke (`POST /v1/chat/completions` with `openrouter/nvidia/nemotron-3.5-lightning:free` → `HTTP 200`) was verified on `2026-12-17` in `portable-engineering-harness/build/evidence/omniroute-smoke-verification.txt`; Linux/WSL2 is intentionally deferred until there is demand; ai-memory is experimental on native Windows; and external benchmarks/skills must be independently provisioned.

- The blueprint includes `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`.
  It defines a stack-agnostic target-local agent startup, isolation, tool
  reconciliation, deterministic runners, persistent run evidence, result
  classification, independent review and terminal states. Platform-specific
  procedures belong only in target-local runners and adapters.

## Target onboarding pilot refinement — 2026-12-18

- Verified in a live isolated target-onboarding run that progressive AI-first discovery, epistemic tagging (`OBSERVED`/`UNKNOWN`), proportional structural-tool restraint, and `ai-memory` MCP/hooks operate as designed.
- Generalized three upstream improvements into `04_AI_FIRST_ONBOARDING.md` and `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md` (without target-specific data):
  1. Target `.harness/blueprint/` should carry a self-contained `providers.snapshot.json` for cross-machine portability instead of relying solely on an absolute host path.
  2. Provider entries should document explicit invocation/health-probe commands (e.g., `npx` fallback or loopback health endpoint) so target agents do not guess when tools are outside `PATH`.
  3. Clarified `pending` onboarding persistence: `OBSERVED` discovery facts go to `LOG.md`, while architecture/profile baselines become `CONFIRMED` in `MEMORY.md` only after owner approval.
- Pilot verification also caught that a core structural CLI (`CodeGraph`) was missing from `PATH` despite earlier smoke status; updated `05_COMPONENT_INTEGRATION_CATALOG.md` to require global `PATH` installation (no `npx` temporary cache) and live version verification before target onboarding.
- Follow-up read-only pilot audit (2026-12-18) identified three additional onboarding safeguards, now generalized in `04_AI_FIRST_ONBOARDING.md` and fixed in `portable-engineering-harness` (`docs/bootstrap/AI_FIRST_BOOTSTRAP.md` and `src/application/ai-first-bootstrap.mjs`):
  1. Explicitly verify `.gitignore` exists and ignores `.harness/runs/` and `.harness-local/` before marking `onboarding_status: completed`.
  2. Do not leave machine-specific absolute host paths in committed `.harness/project-manifest.yaml` when `.harness/blueprint/providers.snapshot.json` is present.
  3. Owner-approved `CONFIRMED` baselines must be promoted into canonical local `.harness/` artifacts (`MEMORY.md`, `PROFILE.md`/`ARCHITECTURE.md`, `decisions/`), not only into auxiliary `ai-memory`.
- Unassisted Round 2 pilot test (2026-12-18) exposed why a fresh session bypassed `.harness/` and fell back to direct vibe coding:
  1. No thin root-level `AGENTS.md` (or `.agents/rules/` / `CLAUDE.md`) existed at the target repository root, so fresh sessions never auto-loaded `.harness/AGENTS.md`.
  2. `.harness/AGENTS.md` only covered onboarding/isolation and lacked a mandatory **Daily Delivery Protocol** (anti-vibe-coding gate).
  - Updated `04_AI_FIRST_ONBOARDING.md` and `portable-engineering-harness` (`docs/bootstrap/AI_FIRST_BOOTSTRAP.md`, `src/application/ai-first-bootstrap.mjs`) to make both mandatory before `onboarding_status: completed`.
- Round 1–3 consolidated pilot refinement (2026-12-18):
  - `09_OBSERVABILITY_EVALUATION_AND_LEARNING.md`: standardized `otlp-http-proto` (`application/x-protobuf`) for Phoenix `/v1/traces` export (avoiding `HTTP 415` on `application/json`) via a reusable Harness helper with redacted local fallback.
  - `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`: standardized providing a reusable, stack-agnostic target-runner helper/template parameterized by project-approved commands.

## 2026-12-24 — Context Isolation (`continuity` vs. `fresh_adversarial`) & Delta Re-validation Gate (`v0.5.0`)

- **Problem identified during live 6th-pillar validation:**
  1. When an operator's answer diverges from the presented options or introduces a new requirement/technology (e.g., Google OAuth 2.0/OIDC + 2FA TOTP, or a stack swap like Go → Java), the Orchestrator must not silently stamp `CONFIRMED` without re-validating with the affected specialist pillars.
  2. Specialists are stateless by design: some roles need **artifact continuity** (previous baseline/ADR literals, never just an Orchestrator summary), while adversarial roles need **fresh isolated context** (anti-bias / anti-blindness, no author reasoning trace).
- **Implemented 4-piece mechanism (`v0.5.0`):**
  1. `contextMode` (`"continuity"` | `"fresh_adversarial"`), `requiredContextRefs`, and `forbiddenContext` declared per role in `role-registry.mjs` and `roles-catalog.v1.json`.
  2. `createDelegationRequest` enforces `contextMode`, sets `isolateAuthorReasoning: true` for `"fresh_adversarial"`, and accepts `previousDecisionRef` + `operatorDelta` for delta re-validation.
  3. Binary **Delta Re-validation Gate** in `AI_FIRST_BOOTSTRAP.md` and `.harness/AGENTS.md`: classify operator replies as `option_selected` (may confirm directly) vs. `delta_proposed` (must re-route `previousDecisionRef` + `operatorDelta` to affected pillars before `CONFIRMED`).
  4. Auditable `LOG.md` fields: `roleId`, `contextMode`, `contextRefs`, `decision_type` (`option_selected` | `delta_revalidated`).
- **Live E2E validation — SUCCESS (2026-12-24):** Tested on `pilot-greenfield-b` right after introducing unvetted requirements (Google OAuth 2.0/OIDC + 2FA TOTP).
  - Orchestrator automatically separated `option_selected` (Whisper self-hosted + Go session) from `delta_proposed` (OAuth + 2FA TOTP).
  - Dispatched parallel real subagents: `architecture-specialist` (`continuity` with literal refs) separated global identity tables from RLS multi-tenant tables (`users`, `user_identities`, `unit_invites`, `totp_factors`, `totp_recovery_codes`, `sessions.aal`), while a fresh `security-specialist` (`fresh_adversarial`) caught `TM-10`..`TM-14` (OAuth PKCE/`nonce`, `email_verified=true` + immutable `sub`, `mfa_pending` → `mfa_verified` session rotation, encrypted `totp_secret` + hashed recovery codes, anti-brute-force/anti-replay) and emitted `AC-SEC-11`..`AC-SEC-15`.
  - Logged complete audit trail in `.harness/LOG.md` (`roleId`, `contextMode`, `contextRefs`, `decision_type: delta_revalidated`). Ready to highlight in future README feature list.

## 2026-12-24 — `v0.6.2`: Story Delivery Hard-Gate (Mandatory `development-specialist` + Automatic Shift-Right)

- **Problem identified during live `US-01` validation (`pilot-greenfield-c`):** Even on a scaffold story, the Orchestrator coded directly in its own context (skipping `development-specialist`), declared `US-01` "concluída", and asked the operator if they wanted to run Shift-Right or skip straight to commit/push and `US-02`.
- **Implemented hard-gate (`v0.6.2`):**
  1. **No inline coding:** Orchestrator is strictly a coordinator and must **never** write application/test/migration code in its own context — every `US-*` delegates to real **`development-specialist`** (`assigned_write`, `continuity`, TDD Red → Green).
  2. **Automatic parallel Shift-Right (never optional, never ask):** Immediately after `development-specialist` finishes, run **`review-specialist` + `security-specialist`** (`read_only`, `fresh_adversarial`) in parallel. Forbidden to declare `done` or ask *"run Shift-Right or commit/advance?"*. Only purely cosmetic/docs diffs may skip `security-specialist` with explicit `security_gate: skipped (reason: ...)`.
  3. **Mandatory `.harness/LOG.md` proof before reporting:** `dev_agent: development-specialist`, `review_gate: approved`, `security_gate: approved` (or justified `skipped`).

## 2026-12-24 — `v0.6.0`: Project Identity & Git Bootstrap Gate (Greenfield)

- **Problem identified during live greenfield validation:** On `pilot-greenfield-b`, onboarding reached `onboarding_status: completed` and `work_mode: delivery` **without** confirming the official product/project name, initializing Git (`git init` + initial baseline commit), or deciding on a remote GitHub repository.
- **Implemented mechanism (`v0.6.0`):**
  1. **End of Pass 0 (`PRODUCT-BRIEF.md`):** ask the operator for the product/project name; if undefined, `product-specialist` offers **up to 5 provisional name suggestions** and records `working_title` (`project_name_status: provisional`).
  2. **Onboarding Exit Gate (before `onboarding_status: completed` / `work_mode: delivery`):**
     - If `project_name_status` is still `provisional`, ask explicitly whether to make it official or pick another name; record `project_name`, `project_slug` (`kebab-case`), and `project_name_status`.
     - Ensure local `git init` (if missing) and create the **initial baseline commit**.
     - Present **3 explicit GitHub remote options**: (1) create now **private** + push, (2) create now **public** + push, (3) keep **local-only for now** (recording future intent).
     - Record `project_name`, `project_slug`, `project_name_status`, `git_status`, and `remote_repo` in `.harness/project-manifest.yaml`.
- **Status:** Propagated to `portable-engineering-harness` `v0.6.0` and target project.
- **Refinement `v0.6.1` — Presentable Repository Baseline (2026-12-24):** When creating a remote GitHub repository (private or public), the gate also requires:
  - Root **`README.md`** (product name, 1–2 line summary, current status, stack summary, quick links to `PRODUCT-BRIEF.md`, `ARCHITECTURE.md`, `BACKLOG.md`, `.harness/SECURITY-BASELINE.md`).
  - GitHub **`description`** (1 sentence) and **4–6 relevant `topics`** (via `gh repo create` / `gh repo edit` when authenticated).
  - Optional initial Git tag (`v0.0.1-baseline`). No premature CI/CD, fake badges, or unapproved `LICENSE`.

## Future topic checkpoint — 2026-12-24: Blueprint Hardening & Consistency Audit (`v0.6.2` Delta)

- **Context:** Re-evaluated the full Blueprint audit after the evolution from `v0.2.0` to `v0.6.2` (5th Pillar Product + Pass 0, 6th Pillar Cyber Security + 3-Gate Supply Chain, Context Isolation `continuity` vs. `fresh_adversarial` + Delta Re-validation Gate, Project Identity & Git Bootstrap Gate, and Story Delivery Hard-Gate).
- **Resolved / retired since `v0.2.0`:**
  - `Master` → `Orchestrator` rename and `Product Owner / Operator` abstraction in active pillar specs (`16`, `26`, `diagrams/*.mmd`).
  - Open-source Supply Chain vetting (Vanilla-first, anti-slopsquatting, `preinstall`/`postinstall` checks, 3 Gates, deterministic local scanners, `unverified_offline` marker).
  - Confirmation bias on reviewers/adversaries (`fresh_adversarial`, `isolateAuthorReasoning: true`) and unvetted mid-stream operator changes (`Delta Re-validation Gate`).
  - Inline Orchestrator coding and optional Shift-Right bypass (`v0.6.2` Story Delivery Hard-Gate) + Phase A physical skill verification (`verify-phase-a.mjs`).
  - Greenfield ideation (`PRODUCT-BRIEF.md`), official project naming, Git init, and presentable repo baseline (`v0.6.0`–`v0.6.1`).
- **Reinforced (now higher priority in `v0.6.2`):**
  1. **Deterministic enforcement outside prompt prose:** `v0.6.2` live `US-01` regression + repeated `PACKAGE_MANIFEST.json` hash drift + `BLUEPRINT_STATUS.yaml` stuck at `0.4.0-blueprint` while Harness is `0.6.2` prove that critical gates (manifest integrity, `dev_agent`/`review_gate`/`security_gate` proof, `write_scope` diff checks) need deterministic scripts/CI hooks, not prompt discipline alone.
  2. **Token/cost budgets, model tiering, and `T0`/`T1`/`T2` complexity tiers (Fast-Path / Hotfix):** With 6 pillars + Delta Gate + mandatory `development-specialist` + automatic parallel Shift-Right, a single story now spawns 6–8 subagents. Needs cost/token caps, model-tier routing by role, `max_challenge_rounds` circuit-breaker, and formal `T0` (trivial/hotfix) vs. `T1` (standard) vs. `T2` (architectural) tiers.
  3. **Physical separation `upstream/` (immutable) vs. `overrides/` (local) + `upstream-lock.json` + clean `uninstall`:** Must be built into the existing **Self-Update Mechanism** checkpoint so frequent Harness upgrades (`0.2.0` → `0.6.2`) never collide with project customizations.
  4. **Upstream hygiene:** Target-project and personal references (`pilot-brownfield-a`, `unrelated-personal-project`, `pilot-greenfield-b`, `pilot-greenfield-c`) continue accumulating in upstream `MEMORY.md`/`LOG.md` and should be anonymized or separated from the portable Blueprint.
- **Maintained (still open in `v0.6.2`):**
  1. **Single Source of Truth & doc reconciliation:** Sync `BLUEPRINT_STATUS.yaml` (`0.4.0-blueprint` → `0.6.2`), remove stale `"initial foundation build (historical H0 note)"` / `H0-01` prose from `AGENTS.md`, `AGENT_START_HERE.md`, `MEMORY.md`, `13`, `14`, `21`, `24`; resolve OmniRoute mandatory (`D-019`/`13`/`22`) vs. optional (`01`/`02`/`05`/`19`/`architecture.mmd`); sync `challenger-specialist` + 6 pillars into `13`, `17`, `21`, `22`, `24`; finish replacing hardcoded `"Lucas"` in legacy docs `13`–`24` and H3 policies; align pillar order (`13` vs. `17`), `.harness/` layout (`18` vs. `04`/`25`), and `work_mode` enums (`23` vs. `04`/`0.6.0`); use tiered readiness status (`live_verified` vs. `synthetic_only` vs. `unsupported`).
  2. **Harness-level security (distinct from target-app AppSec in Doc 26):** Add **Workspace Trust Gate** before loading `.harness/` or `.agents/skills/` from cloned/third-party repos, and **pre-LLM secret redaction** (before tool stdout/stderr reaches the model, not just at trace export).
  3. **Team & enterprise readiness:** Conflict-free per-run/per-ADR files instead of monolithic `MEMORY.md`/`LOG.md` for multi-dev Git workflows, `dev_join` onboarding for a 2nd developer, human-commit drift reconciliation ("living brownfield"), monorepo/cross-repo scoping, full offline/air-gapped matrix, rollback/compensating actions on mid-stage timeout, multi-trial statistical eval (`pass@k`) + OTel-to-Harness² feedback bridge, and pruning over-engineered legacy items (Anthropic continuous crawler, distributed `caused_by` event-sourcing, 20+ theoretical sub-roles).
- **Status:** SPECIFIED IN BLUEPRINT (`27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md`) — READY FOR PROPAGATION (`v0.7.0`–`v1.0.0`).

## Open checkpoint — 2026-12-24: Git Branching & GMUD Release Governance (No Direct Push to `main`)

- **Problem identified during live `US-01`..`US-04` loop (`pilot-greenfield-c`):** The Orchestrator committed and pushed every story directly to `origin/main`.
- **Target enterprise-grade flow (to design & propagate in a future version):**
  1. **No direct commits/pushes to `main`** during delivery loops.
  2. **Dedicated branch per unit of work:** `feat/us-XX-<slug>` (optionally rolled up into `feat/<epic>-<slug>` when epics exist).
  3. **Integration branch (`homolog`, and optional `develop`):** approved `US-*` branches (after Shift-Right `review-specialist` + `security-specialist`) merge into `homolog` for validation/testing.
  4. **Never bulk-merge `homolog` → `main`:** `homolog` may hold a mix of approved, pending, and rejected changes.
  5. **GMUD (Gestão de Mudanças) promotion via `cherry-pick`:** for operator-approved items only, cut a `gmud/<id>-<source-branch>` branch from `main`, `cherry-pick` the exact approved commit/PR hash(es), and merge into `main` only with explicit operator/GMUD authorization (ties directly into `release-readiness-specialist`).
- **Status:** SPECIFIED IN BLUEPRINT (`27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` §2) — READY FOR PROPAGATION (`v0.7.0`).

## Future topic checkpoint — 2026-12-24: Shift-Right Severity Remediation Policy (`CRITICAL` / `HIGH` / `MEDIUM` / `LOW`)

- **Open reflection:** Define a clear remediation policy for findings emitted by `review-specialist` and `security-specialist` during Shift-Right:
  - Currently `CRITICAL` and `HIGH` strictly block delivery.
  - Question to decide: require fixing `MEDIUM` (and/or `LOW`) immediately before closing the story — leveraging low AI cost to keep debt at zero — **vs.** deferring `LOW` items into a tracked debt list/backlog with a cap so they never silently pile up into hundreds of unresolved warnings.
- **Status:** SPECIFIED IN BLUEPRINT (`27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` §3) — READY FOR PROPAGATION (`v0.7.0`).

## Future topic checkpoint — 2026-12-24: Optional Polish — English Base & Prompt-0 Language Detection

- **Idea (2 steps):**
  1. **English canonical base:** translate the Blueprint and `portable-engineering-harness` (docs, templates, prompts, code) to English as the single base language.
  2. **Prompt-0 language detection (`docs_language` & `code_language`):** detect the operator's language from Prompt 0 (chat follows it automatically) and, at the end of the first turn/Pass 0, confirm once what language to persist in `.harness/project-manifest.yaml` for **documentation/artifacts (`docs_language`)** and **code/identifiers/commits (`code_language`)** (e.g., `pt-BR` for docs + `en` for code, all `en`, or all operator language).
- **Status:** SPECIFIED IN BLUEPRINT (`27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` §7.1) — READY FOR PROPAGATION (`v1.0.0`).

## Future topic checkpoint — 2026-12-24: Optional Polish — Agnostic `.harness/commands/` & Slash-Command Wrappers

- **Idea:** Provide standardized, repeatable read/status/governance shortcuts (e.g., `/harness-status`, `/harness-backlog`, `/harness-update`, `/security-audit`) so operators never have to recall every section in a manual prompt.
- **Recommended portable design (low priority / post-`US-01` validation):**
  1. Keep **executor-agnostic Markdown recipes** in `.harness/commands/` (e.g., `status.md`, `backlog.md`) as the single source of truth.
  2. Only later generate thin IDE-specific slash-command wrappers (Claude Code, Antigravity, OpenCode, Codex) to avoid cross-IDE maintenance drift while the core Harness is still stabilizing.
- **Status:** SPECIFIED IN BLUEPRINT (`27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` §7.2) — READY FOR PROPAGATION (`v1.0.0`).

## Future topic checkpoint — 2026-12-24: Self-Update Mechanism for Installed Target `.harness/`

- **Context / Problem:** Target projects receive `.harness/` via copy (not a nested `git clone`) to avoid managing two Git repositories at once. Because of this, installed `.harness/` instances currently have no built-in way to know when `portable-engineering-harness` has shipped a newer release on GitHub.
- **Desired capability to explore next:**
  1. Each installed `.harness/` records its **current installed version** (e.g., `0.4.0`) and the **canonical upstream repository URL** (`https://github.com/lucas-de-lima/portable-engineering-harness`).
  2. The Harness can check upstream on GitHub for a newer version (`local_version < remote_version`).
  3. When an update is available, the Harness intelligently pulls/applies the update to itself (with operator approval, preserving all target-project canonical artifacts such as `PRODUCT-BRIEF.md`, `PROFILE.md`, `ARCHITECTURE.md`, `SECURITY-BASELINE.md`, `MEMORY.md`, `LOG.md`, `decisions/`, and `runs/`).
- **Status:** SPECIFIED IN BLUEPRINT (`27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` §4) — READY FOR PROPAGATION (`v0.8.0`).

## 6th Pillar (Cyber Security & Open-Source Supply Chain) Blueprint checkpoint — 2026-12-24 (SPECIFIED — READY FOR EXECUTOR)

- **Decision approved by Lucas (Option A3):** Adopted **Cyber Security** (`pillar: "security"`, role: `security-specialist`, `writeScope: "read_only"`) as the **6th Pillar (Cross-Cutting & Continuous Governance)** alongside the 5 sequential construction pillars (`Produto`, `Arquitetura`, `Engenharia`, `Gestão de Backlog`, `Desenvolvimento`).
- **Canonical specification & execution brief:** [`26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`](26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md), synchronized across `03`, `04`, `05`, `06`, `16`, `20`, `25`, `README.md`, `AGENTS.md`, `AGENT_START_HERE.md`, `references/SOURCE_CATALOG.md` (added item 37: `trailofbits/skills`), `references/INTEGRATION_NOTES.md`, and `diagrams/*.mmd`.
- **Key architectural mechanics:**
  1. **Dual-entry lifecycle:**
     - **Shift-Left (after Architecture + Engineering, before Backlog):** Threat Modeling (STRIDE + business-logic abuse + sharp-edges/insecure-defaults), data classification (LGPD/PII), and external dependency vetting → produces canonical **`.harness/SECURITY-BASELINE.md`** and injects mandatory **`AC-SEC-*`** criteria into the Backlog.
     - **Shift-Right (Daily Delivery Protocol, in parallel with `review-specialist`):** Adversarial diff & exploit-path auditing on all objective risk triggers (auth/session/RLS, user inputs/uploads/parsers, DB/migrations, critical business logic/concurrency, outbound HTTP/webhooks, external dependency/lockfile/CI changes, env/secrets/headers/CORS, AI/LLM/MCP). `CRITICAL`/`HIGH` findings block convergence/homologation (`changes_requested` requiring fix + security regression test); residual-risk waivers belong exclusively to the Product Owner / Operator (never the Orchestrator).
  2. **Clean cognitive separation from `challenger-specialist`:** `challenger-specialist` focuses strictly on product scope/anti-goals, architectural simplicity, and stack modernization (`grill-me`, `grill-with-docs`, `change-impact`), while `security-specialist` owns 100% of adversarial AppSec, Red Team attack paths, and Supply Chain auditing.
  3. **3-Gate Open-Source Supply Chain Governance (OWASP A03:2025):** (Gate 1) Pre-adoption vetting (Vanilla-first except crypto/auth/sanitization, anti-slopsquatting/hallucinated package check, maintainer/abandonment/license check, `preinstall`/`postinstall` inspection); (Gate 2) Onboarding baseline lockfile/CI-SHA/CVE audit; (Gate 3) Differential lockfile & CI workflow review on every PR/story. Includes **Live Advisory & Tooling Rule** (use deterministic local scanners / web advisories when available, or explicitly mark `unverified_offline`).
  4. **Curated skill arsenal (`ECC` MIT + `trailofbits/skills` CC-BY-SA-4.0 + `matt-pocock` MIT, loaded progressively on demand):**
     - `trailofbits/skills` (`CC-BY-SA-4.0`, preserving Trail of Bits attribution and `NOTICE.md`): `sharp-edges`, `insecure-defaults`, `supply-chain-risk-auditor`, `differential-review`.
     - `affaan-m/ECC` (`MIT`): `security-review`, `security-bounty-hunter`, `web-perimeter-owasp-2025-audit`, `cloud-infrastructure-security`, `production-audit`, `agent-security-hardening`.
     - `mattpocock/skills` (`MIT`): `grill-with-docs`.
  5. **Pre-Backlog Security Retro-Trigger:** Documented in `04` (Section 9) and `26` (Section 7) so an already-onboarded target project paused right before Backlog decomposition (such as Lucas's active project) can upgrade `.harness/`, run Shift-Left `security-specialist` against existing `PRODUCT-BRIEF.md` + `PROFILE.md` + `ARCHITECTURE.md` without losing confirmed work, lock `SECURITY-BASELINE.md`, and feed `AC-SEC-*` directly into Backlog cards.
- **Next step (delegated to executor agent):** Execute **Section 8 of `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`** in `<harness_source>` to release `v0.4.0`, then apply the upgraded payload + Security Retro-Trigger to the paused target project.

## Greenfield validation checkpoint — 2026-12-23 (SUCCESS)

- **Live greenfield test (`pilot-greenfield-b`, empty dir + raw dump):**
  - **Pass 0 (Product Discovery):** `Orchestrator` delegated to real `product-specialist` (read `grill-me`, `product-brainstorming`, `write-spec`), distilled structured mirror, ran 6 business `grill-me` questions, and ran `challenger-specialist` (caught 5 concrete risks: legal `1 voto por unidade`, video cost/peak, LGPD/RLS, CSV import for administradoras, sync/async vote idempotency). Closed with owner-approved `PRODUCT-BRIEF.md`.
  - **Architecture & Engineering:** Parallel delegation to `architecture-specialist` + `engineering-specialist` → `challenger-specialist` (caught 4 required mitigations: RLS `SET LOCAL`/pooler, LiveKit JWT hardening, vote integrity/UTC, media egress bounds/DLQ).
- **Phase A guardrail added:** Created `portable-engineering-harness/scripts/verify-phase-a.mjs` (zero-dependency, read-only) to verify all required files and **every physical `SKILL.md` referenced in `roles-catalog.json`**. Exit code `1` on any missing file; verified `PASSED` (exit code `0`) after populating all 25 curated `SKILL.md` files (including `anthropics/knowledge-work-plugins` Product Management skills).
- **Status:** Blueprint and executable Harness `v0.3.0` pushed to `main` on GitHub.

## Current session handoff checkpoint — 2026-12-23

- **Greenfield / Product Discovery gap resolved in Blueprint:**
  - Added **5th Pillar — Produto** (`product-specialist`) in `16_PILARES_AGENTES_E_PIPELINES.md`, extracting *Analista de produto/PO* from `Gestão de backlog` and mapping on-demand end-to-end PM skills from `anthropics/knowledge-work-plugins` (`product-brainstorming`, `write-spec`, `competitive-brief`, `roadmap-management`, `sprint-planning`, `metrics-review`, `user-research-synthesis`, `stakeholder-comms`) alongside `grill-me` (`mattpocock/skills`).
  - Added **Pass 0 — product discovery** inside `04_AI_FIRST_ONBOARDING.md` (shifting old Passes 0–6 to **1–7** intact), with mandatory real subagent delegation (`product-specialist`), natural detection across 3 input tiers (*mini-briefing*, *medium briefing*, *raw dump*), end-of-pillar `challenger-specialist` review (anti-goals, MVP vs. future), and `PRODUCT-BRIEF.md` as exit criterion.
  - Renamed **`Master` → `Orchestrator`** across active Blueprint specifications, index, and diagrams.
  - Abstracted target-project authority to **Dono do Produto / Operador** (keeping Lucas only as Blueprint author/authority).
  - Registered `anthropics/knowledge-work-plugins` in `references/SOURCE_CATALOG.md` and added `examples/GREENFIELD_BRAINSTORM_PROMPT.md`.
- **Next step:** Propagate the `Orchestrator` rename, 5th pillar (`product-specialist`), and `Pass 0` onboarding changes to `portable-engineering-harness` when ready for implementation.

## Current session handoff checkpoint — 2026-12-18

- **Blueprint repo:** `https://github.com/lucas-de-lima/portable-engineering-harness-blueprint` (synced with pilot Rounds 1–3, read-only target audit rule, and OTLP/target-runner refinements).
- **Executable Harness repo:** `https://github.com/lucas-de-lima/portable-engineering-harness` (`0.2.0`, commit `41ad446`, 27/27 scripts passing, live Phoenix `otlp-http-proto` verified at `HTTP 200`, schema-aligned `target-runner.mjs` and hardened `AI_FIRST_BOOTSTRAP.md`).
- **Next step:** Install the updated Harness into a fresh target project in a new session and run unassisted E2E validation to verify zero recurrence of pilot gaps (`.gitignore`, root `AGENTS.md` + Daily Delivery Protocol, portable manifest refs, canonical `CONFIRMED` baseline, and live Phoenix OTLP export).
- **Two-phase installation vs. onboarding clarification (2026-12-18):** Updated `AGENTS.md`, `04_AI_FIRST_ONBOARDING.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, and `portable-engineering-harness/docs/bootstrap/AI_FIRST_BOOTSTRAP.md` to explicitly separate **Phase A (Physical Harness Installation / Vendor copy of the portable payload with `onboarding_status: pending`, permitted when owner-authorized)** from **Phase B (AI-First Onboarding Passes 0–6, restricted exclusively to the target project's own agent session)**.
- **Pillar orchestration, curated skills, and onboarding Turn-1 safeguards (2026-12-18):** Target-project audit revealed Turn 1 skipped `providers.snapshot.json`, `ai-memory`, bundled onboarding with `US-01`, and omitted specialist-pillar delegation + curated skills ("agentic vibe coding"). Updated `04_AI_FIRST_ONBOARDING.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, and `portable-engineering-harness/docs/bootstrap/AI_FIRST_BOOTSTRAP.md` to mandate: (1) reading `providers.snapshot.json`, `roles/roles-catalog.json`, `skills/skills-registry.v1.json`, and querying `ai-memory` in Pass 1; (2) reporting every provider/step including explicit justification when deferred; (3) Master delegation to pillar specialists equipped with curated `SKILL.md` files (exported into `.harness/roles/` and `.harness/skills/`); and (4) completing `onboarding_status: completed` before starting any backlog story.
- **Non-negotiable specialist skill loading (2026-12-18):** Follow-up trace audit showed `engineering-specialist` and `backlog-specialist` responded without reading their `SKILL.md` files because `roles-catalog.json` lacked explicit `curated_skills` paths and `skills-registry.v1.json` used short aliases. Mapped exact `role_ids` in `skills-registry.v1.json`, embedded `curated_skills` per `roleId` in `roles-catalog.v1.json`, and enforced passing + reading those `SKILL.md` paths on every specialist delegation in `04_AI_FIRST_ONBOARDING.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, `AI_FIRST_BOOTSTRAP.md`, and `.harness/AGENTS.md`.
- **Pilot-Brownfield-A E2E validation & newly discovered "Gap da Passividade" (2026-12-18 — OPEN FOR NEXT SESSION):**
  - Clean two-phase separation (`Phase A` physical install vs. `Phase B` AI-first onboarding), Master + pillar delegation (`backlog-specialist`, `development-specialist` with `tdd/SKILL.md`, `review-specialist` read-only with `code-review/SKILL.md`), `runner.mjs` (`target-runner.mjs` + `otlp-proto-exporter.mjs`), live Phoenix OTLP protobuf (`HTTP 200`), and canonical + `ai-memory` persistence were all verified end-to-end on `<pilot-brownfield-a>` through `US-01`.
  - **New gap identified by Lucas ("Gap da Passividade" / lack of Challenger posture):** Master and specialists accepted `Go 1.23` from old docs passively even though `go1.27.2` was installed locally, without questioning version currency, legacy-vs-refactor intent, or suboptimal choices (e.g., `Bcrypt` vs `Argon2id`).
  - **4 agreed root causes:** (1) defensive "onboarding is not a migration" rule in `04_AI_FIRST_ONBOARDING.md` has no critical-challenge counterweight; (2) passive specialist `mission`s in `role-registry.mjs` / `roles-catalog.v1.json` lack a constructive-challenge / "challenger" intelligence mandate; (3) `grill-me` is underused and omitted from `engineering-specialist`; (4) no mandatory "Critical Challenges / Risks / Modernization" section is required before `CONFIRMED` (synthesized by Master from specialist challenges, not invented by Master alone).
  - **Lucas's verdict & nuance for next session:** Apply "challenger" intelligence to strategic specialists (`architecture-specialist`, `engineering-specialist`, `backlog-specialist`, `review-specialist`). **Soften absolute "never" phrasing:** agents *should not accept outdated versions, legacy stacks, or old doc choices passively unless the operator explicitly stated from the outset to preserve them (e.g., keep legacy version / no refactoring) — and even then, confirm with the operator before locking `CONFIRMED`*.
  - **Open items to resume next session:** (1) Update `04_AI_FIRST_ONBOARDING.md` and `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`; (2) Update `portable-engineering-harness` (`src/application/role-registry.mjs`, `config/roles-catalog.v1.json`, `config/skills-registry.v1.json`, `docs/bootstrap/AI_FIRST_BOOTSTRAP.md`); (3) Sync `pilot-brownfield-a/.harness/` (`AGENTS.md`, `roles/`, `skills/`, `blueprint/`) so `US-02`+ benefit from Challenger posture.
- **Gap da Passividade implemented in Blueprint & Harness (2026-12-22):**
  - Updated `04_AI_FIRST_ONBOARDING.md` and `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md` with the Challenger posture on strategic specialists (`architecture-specialist`, `engineering-specialist`, `backlog-specialist`, `review-specialist`), the `"Critical Challenges / Risks / Modernization"` synthesis gate before `CONFIRMED`, `grill-me` added to `engineering-specialist`, and the softened operator-intent nuance (do not accept outdated versions/legacy stacks passively unless explicitly preserved from the outset — and even then, confirm with the operator).
  - Propagated to `<harness_source>` (`src/application/role-registry.mjs`, `config/roles-catalog.v1.json`, `config/skills-registry.v1.json`, `docs/bootstrap/AI_FIRST_BOOTSTRAP.md`).
  - Audited `<pilot-brownfield-a>\.harness/` in read-only mode (no writes performed). The sync is **small/surgical** (4 files: `.harness/blueprint/25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, `.harness/blueprint/AI_FIRST_BOOTSTRAP.md`, `.harness/roles/roles-catalog.json`, `.harness/skills/skills-registry.v1.json`), awaiting owner decision between surgical sync vs. full reinstall.
- **Canonical propagation rule (recorded 2026-12-22):**
  1. Always update **Blueprint** (`engineering-harness-blueprint`) first (the source spec).
  2. Propagate changes into **`portable-engineering-harness`** (the executable package generated from the Blueprint).
  3. Update the **target project** (`.harness/`) **only from `portable-engineering-harness`** (never directly from the Blueprint): small/surgical changes may be synced in place when owner-authorized; medium/large changes require deleting `<target>/.harness/` and reinstalling Phase A from `portable-engineering-harness`.
- **Pilot-Brownfield-A surgical sync completed (2026-12-22):** Synced the 4 updated files (`25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, `AI_FIRST_BOOTSTRAP.md`, `roles-catalog.json`, `skills-registry.v1.json`) into `<pilot-brownfield-a>\.harness/` with owner approval. Ready for clean-session `US-02` validation.
- **US-02 clean-session validation & `challenger-specialist` design (2026-12-22):**
  - Clean 1-line prompt (`"Quero implementar a US-02 do backlog do projeto"`) auto-discovered `.harness/`, delegated to all 4 specialists (`backlog`, `engineering`, `development` with TDD Red→Green, `review` read-only), verified `SKILL.md` reads (`tdd`, `backend-patterns`, `change-impact`), ran `runner.mjs`, and updated `MEMORY.md`/`LOG.md`.
  - Also fixed `ai-memory` cross-project `profile/` entry (`unrelated-personal-project`/GABS): moved and pinned into `default/unrelated-personal-project-scope` (`_rules/operacoes-reutilizaveis-na-bridge.md`) and deleted from `scope: "profile"`.
  - Adopted **Option C (Hybrid):** added dedicated **`challenger-specialist`** (`cross_cutting`, `read_only`) with curated skills `grill-me`, `grill-with-docs`, `change-impact`, `agent-security-hardening`. Invoked at the **end of each pillar** before handoff to Master (or via `challenge_pending` mechanical routing by Master when nested delegation is unsupported), keeping the Master purely a coordinator.
- **US-03 & US-04 clean-session validation PASSED 10/10 (2026-12-22):**
  - `US-03` revealed the exact reason `challenger-specialist` was not yet triggered: the rule had been synced to `AI_FIRST_BOOTSTRAP.md` and `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, but not to the **Daily Delivery Protocol** in `.harness/AGENTS.md`.
  - Updated `04_AI_FIRST_ONBOARDING.md`, `portable-engineering-harness/docs/bootstrap/AI_FIRST_BOOTSTRAP.md`, and `pilot-brownfield-a/.harness/AGENTS.md` (10 roles, step 3: `End-of-Pillar Challenge`).
  - `US-04` (Login & JWT Auth) with a 1-line prompt (`"Quero implementar a US-04 do backlog do projeto"`) passed end-to-end with zero babysitting:
    - `backlog-specialist`: read `grill-with-docs`, `to-spec` → `AC-01..AC-08`.
    - `engineering-specialist`: read all 7 skills (including `grill-me`) → emitted `challenge_pending`.
    - `challenger-specialist` (separate read-only subagent): read all 4 skills (`grill-me`, `grill-with-docs`, `change-impact`, `agent-security-hardening`) → `PROCEED` with concrete security guardrails (`JWT_SECRET` ≥ 32B, `JWT_TTL > 0`, `WithValidMethods(HS256)`, `http.MaxBytesReader`, dummy bcrypt, log redaction).
    - `development-specialist`: read all 4 skills (`tdd`, `diagnosing-bugs`, `api-design`, `backend-patterns`) → TDD Red→Green across 8 packages.
    - `review-specialist` (read-only): read `code-review`, `agent-security-hardening` → `approved`, 0 blocking findings.
    - `node .harness/runner.mjs` (`run-2026-12-23T01-36-41-747Z`, `completed`) + `MEMORY.md`/`LOG.md` updated.
