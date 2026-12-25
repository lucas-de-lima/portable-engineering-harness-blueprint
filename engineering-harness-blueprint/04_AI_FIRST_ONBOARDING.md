# 04 — AI-First Onboarding and Project Specialization

## 1. Non-negotiable requirement

The project installation and specialization process must be managed by an AI agent **from moment zero**. Do not require the user to run a complex scanner, setup CLI, or preflight script before the agent can participate.

The agent is the onboarding orchestrator. It inspects the project, chooses which evidence to collect, runs optional helpers when appropriate, interprets findings, creates the project instance, and validates the result.

## 2. User experience

The intended user experience is conversational:

1. User opens the target repository in a supported coding agent.
2. User points the agent to the harness bootstrap entrypoint (or uses a previously installed global/project skill).
3. User asks the agent to onboard the current repository using the Portable Engineering Harness.
4. The agent explains the plan briefly and begins targeted discovery.
5. The agent asks only questions that require human knowledge or confirmation.
6. The agent creates the project-specific files and adapter instructions.
7. The agent validates the installation and produces a concise onboarding report.

The user should not need to manually edit a dozen files or run a suite of opaque commands.

### Two-phase boundary: Physical Installation vs. AI-First Onboarding

To prevent role confusion across sessions, separate two distinct moments:

- **Phase A — Physical Harness Installation (Copy/Vendor of the portable payload):**
  - Triggered when the owner asks to install the Portable Engineering Harness into a target repository (including from a `blueprint_package` or `harness_source` session).
  - Copies **only** the portable, stack-agnostic Harness payload from `portable-engineering-harness` into `<target>/.harness/` (including `AGENTS.md`, `project-manifest.yaml` with `onboarding_status: pending` and `work_mode: onboarding`, `MEMORY.md`, `LOG.md`, `blueprint/` with `providers.snapshot.json`, and reusable runtime helpers/schemas), plus a thin root `AGENTS.md` pointer and `.gitignore` exclusions for `.harness/runs/` and `.harness-local/`.
  - **Does NOT** copy `harness_source` build artifacts (`.git`, `harness-build.yaml`, `build/`, internal `scripts/test-h*`), **does NOT** run target discovery or probe target language toolchains, and **does NOT** create `PROFILE.md`, `ARCHITECTURE.md`, or stack-specific runners.
- **Phase B — AI-First Onboarding (Passes 0–6 below):**
  - Performed **exclusively** by the AI agent inside a session opened directly in the target repository.
  - Reads `.harness/AGENTS.md` and `.harness/blueprint/AI_FIRST_BOOTSTRAP.md`, runs progressive discovery (Passes 0–7), starts with Product Discovery (`Pass 0`) when greenfield or when requested by the operator, proposes `PROFILE.md` / `ARCHITECTURE.md` / `SECURITY-BASELINE.md` (via the 6th pillar `security-specialist`), adapts the stack-specific `.harness/runner.mjs`, validates Pass 7, and promotes `onboarding_status: completed`.

## 3. Bootstrap entrypoint

Provide one concise, executor-neutral bootstrap instruction file/skill that tells the agent:

- What the harness is.
- Where the core repository/files are.
- How to read the specification and skills.
- How to lead progressive discovery.
- How to invoke optional deterministic helpers.
- How to create and validate `.harness/` and native agent instructions.
- Which actions require approval.
- How to report the result.

Generate thin native entrypoints (for example `AGENTS.md`, `CLAUDE.md`, or provider-specific configuration) through the AI-led onboarding. These files should be short pointers to the versioned project instance, not duplicated giant instructions.

If the harness is on a USB drive or another path, paths must be discovered at runtime and converted to portable references where possible. Do not write absolute machine-specific paths into committed project files.

## 4. Progressive discovery protocol

### Pass 0 — product discovery (Ideação e Visão de Produto)

**Entry point of the AI-First Onboarding lifecycle** (anti-product-vibe-coding gate).

- **Existing repository / docs check:** Before running Pass 0, quickly check if product docs or source code already exist. If they do, ask the operator in plain, concise language (using the runtime's native question/prompt mechanism without breaking the conversation flow) whether they want to run Product Discovery anyway or go straight to repository boundaries and technical discovery.
- **Empty / greenfield repository:** Enter Pass 0 directly. Do **not** assume `README`, manifests, or `git init` already exist.
- **Mandatory subagent delegation:** The **Orchestrator** must **not** roleplay as Product Manager. It delegates Pass 0 to the real **`product-specialist`** subagent with its assigned `SKILL.md` paths (`grill-me`, `product-brainstorming`, `write-spec`, and optional skills on demand from `anthropics/knowledge-work-plugins`).
- **3 natural input scenarios (no magic prompt required):**
  1. **Mini-briefing (minimal input):** e.g., *"Bom dia, quero desenvolver um produto novo."* Start from zero with `product-brainstorming` + `grill-me` in short rounds.
  2. **Medium briefing (focused idea with context):** Extract what is already answered (do not repeat obvious questions), surface gaps/assumptions, and run `grill-me` only on open decisions.
  3. **Raw dump (long dictation, huge text, or N attached docs):** First distill a structured mirror (*facts extracted, assumptions, contradictions, and gaps*) and confirm it with the operator; only then run `grill-me` on contradictions and open decisions.
- **End-of-pillar challenge:** After the `product-specialist` consolidates the full Pass 0 package, **`challenger-specialist`** reviews it for business assumptions, bloated scope, **anti-goals**, and **MVP vs. future** before handing it to the Orchestrator for operator approval. (If nested delegation is unsupported, emit `challenge_pending` and have the Orchestrator mechanically route it.)
- **Exit criterion:** A **`PRODUCT-BRIEF.md`** (optionally formalized later as a PRD) confirmed by the **product owner / operator**, containing problem, target audience, value proposition, MVP scope, **anti-goals**, and open decisions (including stack if not yet chosen). Once saved, onboarding proceeds to Pass 1.

### Pass 1 — establish boundaries

The agent should confirm the repository root, current Git status, branch/revision (or note that `git init` is pending in a greenfield folder), whether there are uncommitted user changes, and whether onboarding may create `.harness/` and adapter files. Do not overwrite existing user files.

### Pass 2 — low-cost orientation

Use native agent tools first:

- List top-level files and directories.
- Read README and existing project/agent instructions.
- Inspect Git metadata and status.
- Identify likely manifests (package files, build files, project files, dependency manifests, lockfiles, CI workflows).
- Detect existing `.harness/`, `.agents/`, `.claude/`, `AGENTS.md`, and other relevant configuration.
- Read `.harness/blueprint/providers.snapshot.json`, `.harness/roles/roles-catalog.json`, and `.harness/skills/skills-registry.v1.json` (when present) so provider capabilities, specialist pillars, and curated skills are loaded before making proposals.
- Query `ai-memory` (when configured/available) for prior project context or decisions, and explicitly report if no prior entries exist or if `ai-memory` is unavailable.

Do not read every source file.

### Pass 3 — targeted technical discovery

Based on evidence, inspect only the relevant manifests and representative source/test structure. Identify:

- Languages and runtimes.
- Build, test, lint, format, type-check and package commands.
- Frameworks and major dependencies.
- Main entrypoints and architectural modules.
- Data stores, external integrations, message brokers, API contracts, schemas and migrations.
- CI/CD and deployment workflows.
- Existing testing strategy and gaps.
- Security-sensitive areas and operational constraints.
- Existing ADRs, architecture docs and domain glossary.

Run commands only when safe and useful. Do not execute application code or install dependencies without an explicit reason and appropriate policy.

### Pass 4 — structural intelligence

Decide whether a structural knowledge provider is useful (`CodeGraph`, `Graphify`). **Always report this decision explicitly to the operator** — if deferred or skipped (for example, an empty/greenfield repository with no source code yet), state the exact reason why instead of silently omitting it. If yes:

- Explain why graph construction will help this project.
- Use the selected provider (Graphify or an alternative) through a narrow adapter.
- Scope ignored/generated/vendor directories.
- Record source revision, graph version, coverage, and known unsupported languages.
- Store generated indexes/caches outside Git unless a specific project policy says otherwise.
- Do not treat inferred edges as facts.

### Pass 5 — domain and workflow discovery (Orchestrator + Specialist Pillars + Curated Skills)

Do **not** perform "agentic vibe coding" where a single generalist agent invents architecture, library choices, security posture, or backlog plans on its own. The main session agent acts as the **Orchestrator** (`orchestrator`) and delegates analysis/proposals across the six pillars to real specialist subagents equipped with the curated skills in `.harness/skills/` (when the runtime supports subagents; otherwise declare the runtime limitation explicitly):

- **Non-negotiable skill-loading rule:** Every role in `.harness/roles/roles-catalog.json` explicitly lists its `curated_skills` (`skill_id` and `.harness/skills/curated/<skill_id>/SKILL.md` path). Every Orchestrator delegation MUST include those exact `SKILL.md` paths in the subagent's prompt/system prompt, and every specialist subagent MUST read its assigned `SKILL.md` files before producing its output (never act on role-name prompting alone).

- `product-specialist` (with `grill-me`, `product-brainstorming`, `write-spec`, and on-demand `competitive-brief`, `roadmap-management`, `sprint-planning`, `metrics-review`, `user-research-synthesis`, `stakeholder-comms`) for end-to-end product discovery, `PRODUCT-BRIEF.md` maintenance, roadmap, sprint planning, metrics, and stakeholder alignment;
- `architecture-specialist` (with `codebase-design`, `domain-modeling`, `improve-codebase-architecture`, `api-design`, `architecture-decision-records`, `brownfield-retrospective`) for architectural constraints, alternatives, and **challenger review** of outdated patterns/decisions;
- `engineering-specialist` (with `codebase-design`, `improve-codebase-architecture`, `backend-patterns`, `change-impact`, `brownfield-retrospective`, `grill-me`) for stack/library/tooling compatibility and **challenger review** of doc vs. installed runtime vs. state of the art;
- `security-specialist` (**6th Pillar — Cyber Security, Shift-Left**, `read_only`, loading `security-review`, `grill-with-docs`, `sharp-edges`, `insecure-defaults`, plus `supply-chain-risk-auditor` when external dependencies/lockfiles exist and `agent-security-hardening` / `cloud-infrastructure-security` when applicable) **immediately after Architecture + Engineering and before Backlog decomposition**, producing `.harness/SECURITY-BASELINE.md` (data classification/LGPD, trust boundaries, STRIDE + business-logic abuse threat model, external dependency supply-chain vetting, and mandatory `AC-SEC-*` invariants for the Backlog; see `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`);
- `backlog-specialist` (with `grill-with-docs`, `to-spec`) for scope decomposition, acceptance criteria (incorporating mandatory `AC-SEC-*` criteria from `SECURITY-BASELINE.md`), and **challenger review** of assumptions and missing edge cases.

### Constructive-challenge gate (`challenger-specialist`, end-of-pillar before handoff) & Security Separation

A dedicated **`challenger-specialist`** (`cross_cutting`, `read_only`) provides fresh, adversarial context on **product scope/anti-goals, architectural simplicity, and engineering stack modernization** without confirmation bias. Its curated skills are `grill-me`, `grill-with-docs`, and `change-impact` — while deep adversarial AppSec, threat modeling, and open-source supply-chain auditing are owned exclusively by **`security-specialist`** so neither role suffers cognitive dilution.

- **Triggered at the end of each pillar (not by the Orchestrator judging technical merit):** Before a pillar specialist (`product-specialist`, `architecture-specialist`, `engineering-specialist`, `backlog-specialist`, or `review-specialist`) hands its consolidated proposal to the Orchestrator, it invokes `challenger-specialist` to critique the proposal across docs, current code, locally installed runtimes/tooling, and current industry best practices.
- **Runtime fallback for non-nested hosts:** If the host runtime does not allow specialist subagents to spawn nested subagents, the pillar specialist emits `challenge_pending` in its output contract and the Orchestrator **mechanically routes** that package to `challenger-specialist` without evaluating its technical merit or acting as the Challenger itself.
- **Mature handoff to the Orchestrator:** The Orchestrator receives `initial_proposal → challenger_critique → adjusted_proposal_or_open_tradeoffs`, and synthesizes a **"Critical Challenges / Risks / Modernization"** section before promoting any baseline to `CONFIRMED`.
- **Operator-intent nuance:** Do **not** passively accept outdated versions, legacy stacks, or old documentation choices as absolute truth — **unless** the operator explicitly stated from the outset to preserve them (e.g., keep a legacy version or avoid refactoring); even then, confirm with the operator whether that constraint still holds. Raising a challenge never authorizes editing code or upgrading dependencies without explicit operator approval.

Generate or update:

- `PROFILE.md` — project summary and observed stack.
- `ARCHITECTURE.md` — architecture evidence and known uncertainties.
- `SECURITY-BASELINE.md` — data classification, trust boundaries, threat model (`TM-*`), external dependency supply-chain audit, mandatory backlog security invariants (`AC-SEC-*`), and owner-accepted residual risks.
- `GLOSSARY.md` — project vocabulary.
- `CONVENTIONS.md` — coding/testing practices discovered.
- `decisions/` — only confirmed durable decisions, not speculative notes.

Do not invent ADRs or claim a particular architecture solely from folder names. During `pending` onboarding, `OBSERVED` discovery facts may be recorded in `LOG.md`, while profile, architecture, and security baselines are promoted to `CONFIRMED` in canonical local `.harness/` artifacts (`MEMORY.md`, `PROFILE.md`, `ARCHITECTURE.md`, `SECURITY-BASELINE.md`, and `decisions/`) only after explicit owner approval; writing to auxiliary memory (`ai-memory`) does not replace updating these canonical local files.

### Pass 6 — integration and configuration

Report the observed/configured state of **every** declared provider in `.harness/blueprint/providers.snapshot.json` (`ai-memory`, `codegraph`, `graphify`, `opentelemetry`/`phoenix`, `omniroute`, `ecc`, `matt-pocock`, etc.), explicitly explaining any deferred or unconfigured item and why. Configure only what is useful and supported:

- Native agent adapter and instruction pointer.
- Selected skills and workflow catalog.
- Pipeline defaults and project quality gates.
- Structural knowledge provider.
- Memory provider (ai-memory if compatible/configured).
- Model provider or optional gateway.
- OpenTelemetry trace export or local fallback.

Missing credentials or unavailable services should be reported as unconfigured, not faked.

### Pass 7 — validate and report

The agent must:

- Read back generated files.
- Validate schemas/configuration.
- Confirm `.gitignore` exists and actually ignores runtime/ephemeral paths (`.harness/runs/`, `.harness-local/`, local caches/artifacts) before marking onboarding `completed`.
- Confirm `project-manifest.yaml` and other committed `.harness/` files contain no machine-specific absolute host paths (prefer `.harness/blueprint/providers.snapshot.json` and portable references).
- Confirm at least one **thin root-level native entrypoint** (such as `AGENTS.md` at the repository root, plus executor-native pointers like `.agents/rules/` or `CLAUDE.md` when applicable) exists and points to `.harness/AGENTS.md` before marking `onboarding_status: completed`.
- Confirm `.harness/AGENTS.md` includes a mandatory **Daily Delivery Protocol** (anti-vibe-coding gate): on every post-onboarding task, read canonical `.harness/` context (`MEMORY.md`, `PROFILE.md`, `ARCHITECTURE.md`, `SECURITY-BASELINE.md`), define Spec/acceptance criteria (including applicable `AC-SEC-*`), vet any newly proposed external dependency before adoption (anti-slopsquatting, canonical upstream, license, maintenance, install scripts), run **`challenger-specialist`** (`read_only`, with `grill-me`, `grill-with-docs`, `change-impact`) at the end of each planning/assessment pillar (or via `challenge_pending` mechanical routing by the Orchestrator when nested delegation is unsupported), apply TDD (Red → Green), delegate **parallel independent review** without write scope to **`review-specialist`** AND **`security-specialist`** (Shift-Right, mandatory on all risk triggers defined in `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`, blocking promotion on `CRITICAL`/`HIGH` findings; skippable only for purely cosmetic/internal-doc changes with explicit logged justification), execute the deterministic local runner, record telemetry/fallback, and update `.harness/MEMORY.md` / `.harness/LOG.md`.
- Complete and validate onboarding (`onboarding_status: completed`, `work_mode: ready`) **separately before** executing any backlog implementation story (such as `US-01`); never bundle onboarding completion and backlog implementation into a single unconfirmed batch.
- Confirm native agent entrypoints point to the right instructions.
- Run harmless self-checks or a small representative discovery/verification action.
- Report created/modified files, detected project facts, evidence, assumptions, missing integrations, user decisions required, and how to run the pipeline.

## 5. Use of scripts and deterministic helpers

Scripts are permitted as **subordinate tools** when the agent decides they are useful. Examples:

- List tracked files while respecting `.gitignore`.
- Read package/build manifests into structured metadata.
- Compute file hashes/revision fingerprints.
- Run known build/test commands.
- Invoke Graphify's deterministic AST extraction.
- Validate a YAML/JSON schema.
- Compare managed files during upgrade.

Requirements:

- Small, documented, inspectable, and scoped.
- Explicit input and output contracts.
- No hidden network calls or package installation.
- No destructive changes without approval.
- No automatic upload of source or traces.
- The agent explains material operations and interprets their results.
- A helper must fail safely and report uncertainty; it must not make architectural decisions.

Forbidden onboarding design:

- One massive script that scans the entire repo, calls multiple services, edits files, generates architecture conclusions, and installs everything before AI review.
- A mandatory CLI installer that must complete before an agent is involved.
- Unbounded recursive scans or indiscriminate source-file ingestion.
- Automatic installation of all upstream projects and their dependencies.

## 6. Project profile confidence model

Each significant claim should use one of:

- `OBSERVED`: direct evidence (file, command, test, code reference).
- `INFERRED`: plausible conclusion, with evidence and confidence.
- `CONFIRMED`: user or owner explicitly validated it.
- `UNKNOWN`: not enough evidence.

Example:

```yaml
architecture:
  style:
    value: hexagonal
    status: INFERRED
    confidence: medium
    evidence:
      - internal/domain/
      - internal/adapters/
    notes: "Naming and dependency direction suggest ports-and-adapters; not yet confirmed."
```

## 7. Project onboarding is not a migration

Onboarding must not:

- Reformat the project.
- Change architecture.
- Install new frameworks.
- Add tests merely to make a score look better.
- Rewrite existing documentation wholesale.
- Modify CI/CD without an explicit project need and approval.

It should first document what exists and identify optional opportunities separately. **Counterweight (non-passive posture):** not altering anything during onboarding does *not* mean accepting outdated versions, legacy stacks, or old documentation choices passively as absolute truth. Unless the operator explicitly stated from the outset to preserve them, specialists must flag discrepancies (e.g., docs vs. installed runtime vs. current best practices) and confirm with the operator before locking `CONFIRMED`.

## 8. Existing and empty repositories

### Existing / legacy project

Discover actual behavior and constraints. Preserve current conventions unless there is a clear, approved reason to change them. Explicitly record gaps such as missing tests or incomplete documentation.

### Empty/new project

Use the project owner's stated goals and stack decisions to initialize the profile. Mark decisions as confirmed only after confirmation. Do not infer a stack from the harness defaults.

## 9. Re-onboarding / refresh

A later AI-led refresh compares current evidence with the stored profile, security baseline, and graph metadata. It produces a proposed diff, distinguishes observed changes from hypotheses, and updates only approved project facts. Refresh must be incremental where possible and must not silently replace human-maintained documentation.

### Security Retro-Trigger (projects already onboarded or paused pre-Backlog)

When an existing target project upgrades to a Harness version introducing the 6th Pillar (`security-specialist`) — including projects that already completed Product (`Pass 0`), Architecture, and Engineering baselines and are paused right before Backlog decomposition — the operator may trigger a targeted **Security Shift-Left Re-Analysis** without redoing completed passes. The Orchestrator preserves existing `CONFIRMED` artifacts, delegates `security-specialist` against `PRODUCT-BRIEF.md` + `PROFILE.md` + `ARCHITECTURE.md`, escalates only if a critical flaw requires reopening Architecture, records `.harness/SECURITY-BASELINE.md` upon operator confirmation, and feeds `AC-SEC-*` directly into `backlog-specialist` (see Section 7 of `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`).

## 10. Post-Onboarding Operational Protocols (`v0.7.0`–`v1.0.0`, see Doc 27)

- **Workspace Trust Gate:** Before loading `.harness/PROJECT_OVERRIDES.md`, `.harness/runner.mjs`, or `.agents/skills/` from an untrusted or newly cloned repository, verify `~/.harness/trusted-workspaces.json` and pause for explicit operator confirmation if absent.
- **Prompt-0 Language Detection:** Follow the operator's chat language automatically; at the end of Pass 0, confirm once and persist `language.docs_language` and `language.code_language` in `.harness/project-manifest.yaml`.
- **Git Branching & GMUD Gate:** During `work_mode: delivery`, never commit or push directly to `main`. Create `feat/us-XX-<slug>` from `main` (or explicit dependency branch), merge to `homolog` after Shift-Right approval, and promote approved commits to `main` exclusively via `gmud/<id>-<slug>` + `cherry-pick` (enforced by `verify-git-gate.mjs`).
- **Shift-Right Severity Policy:** `CRITICAL`/`HIGH` strictly block (`changes_requested` + regression test); `MEDIUM` is fixed before closing by default; `LOW` is logged to `.harness/TECH-DEBT.md` with `low_debt_cap: 10`.
- **Complexity Tiers (`T0`/`T1`/`T2`) & Delivery Gate:** Apply proportional governance (`T0` fast-path/hotfix, `T1` standard story, `T2` architectural) and enforce `verify-delivery-gate.mjs` before closing any story.
- **Multi-Dev & Living Brownfield:** Use `.harness/log/<id>.md` and `.harness/decisions/ADR-*.md` (merge-conflict free), provide `.harness/upstream/commands/dev-join.md` for a 2nd developer joining an already-onboarded repo, and reconcile human commits via `git log --stat <last_harness_commit>..HEAD` on session resume.
