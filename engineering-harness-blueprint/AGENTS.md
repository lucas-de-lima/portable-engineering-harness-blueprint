# Repository Guidance — Engineering Harness Blueprint

This directory is the canonical specification package for the Portable Engineering Harness. Executable code lives in the separate `harness_source` repository (`portable-engineering-harness`), never inside this package.

`BLUEPRINT_STATUS.yaml` is the **sole source of truth** for current release version, implementation readiness (layered by dimension), active build/evolution plan, and next required work item. Do not rely on historical status prose in older design records (`01`–`24`); always consult `BLUEPRINT_STATUS.yaml`, `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`, and `27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md` for current state and superseding contracts.

## Start here

- For an implementation task, read `AGENT_START_HERE.md` first.
- Read `23_IDENTIDADE_DO_WORKSPACE_E_MODOS_DE_TRABALHO.md` to classify the workspace and invocation before choosing a task.
- Use `24_PLANO_MESTRE_DE_CONSTRUCAO_DO_HARNESS.md` as the ordered source of truth for the build backlog, phase gates, readiness definition, and next work item.
- Treat `13_LUCAS_PRODUCT_VISION_AND_DECISIONS.md` as the source of confirmed product decisions. When an earlier requirement conflicts with a later clarification, the clarified decision governs.
- Read `21_ARQUITETURA_INTEGRADA_E_PLANO_DE_IMPLEMENTACAO.md` for the overall design and acceptance criteria.
- Read `22_PLANO_DE_AMARRACAO_E_INTEGRACAO_FUNCIONAL.md` before implementing or installing providers, skills, memory, observability, or evaluation tools.
- Consult `15`–`22` for the detailed contracts relevant to the task. Use `01`–`12` as the original requirements and design baseline, while checking for superseding decisions in `13`–`24`.

## Preserve product invariants

- The **Orchestrator** is a management coordinator. Real specialist agents form the **six pillars**: product, architecture, engineering, cyber security (`security-specialist` — cross-cutting Shift-Left + Shift-Right governance), backlog-management, and development; persona switching is not a substitute for delegated agents.
- Until a release-ready decision is recorded, work in a `harness_source` repository is `harness_build`; do not treat the Harness source as a managed target system or invent target-system feature work.
- A fixture used to validate the Harness is `harness_fixture`/`harness_verification`, not the user's undisclosed product.
- Pipelines may be composed dynamically, but every run must preserve authority, evidence, safety, and production-boundary rules.
- An approved architecture baseline cannot be reopened without the architect's evidence-backed proposal and explicit Product Owner / Operator authorization.
- The project artifacts are the canonical memory. External memory and knowledge graphs provide retrieval, not authority over project decisions.
- CodeGraph and Graphify are intended to work together; validate their roles, provenance, freshness, and access from specialist agents.
- Development includes appropriate test-first work, verification, independent review, and QA, and stops before production deployment. GMUD is a post-homologation change-authorization process when required, not a branch strategy.

## Work and reporting

- Keep confirmed decisions, design proposals, and unresolved choices clearly distinguished.
- Do not claim an integration is functional until an agent has invoked it successfully and its output and provenance have been checked.
- Before installing an upstream component, verify its official source, pinned version, license, platform support, data handling, installation side effects, and removal path.
- When changing this specification package, update `PACKAGE_MANIFEST.json` and verify the recorded file sizes and SHA-256 hashes.
- Do not infer that production deployment or an irreversible external action is in scope.
- **Target-installation isolation (read-only audit & owner-authorized clean install; target operation prohibited):** Agents operating in this blueprint or in `harness_source` may:
  - Inspect target/experimentation project `.harness/` installations in **read-only mode** to audit compliance and identify blueprint/harness gaps.
  - Perform **Phase A (Physical Harness Installation)** into a new target project **only when explicitly authorized by the owner**: copy the portable Harness payload from `portable-engineering-harness` into `<target>/.harness/` (plus thin root `AGENTS.md` and `.gitignore` exclusions) with `onboarding_status: pending` and `work_mode: onboarding`, **without** performing target discovery, reading target architecture/docs to infer a profile, probing target language toolchains, or writing `PROFILE.md`, `ARCHITECTURE.md`, or stack-specific runners.
  - Agents in the blueprint or `harness_source` must **never** perform **Phase B (AI-First Onboarding or Target Operation)** — never modify target application code, never run target discovery/onboarding, and never interfere with an already-onboarded target instance. Only the target project's own agent session (opened in the target workspace) runs Passes 0–6 of onboarding and operates its `.harness/` instance; any write exception to an onboarded target requires concrete evidence, a valid justification, and explicit owner authorization.

## Inviolable memory persistence rule

- A build work item is not complete unless `harness-build.yaml`, `MEMORY.md`,
  `LOG.md`, and the matching run/handoff are synchronized and committed in the
  executable Harness source repository.
- Update this blueprint's `BLUEPRINT_STATUS.yaml`, `MEMORY.md`, and `LOG.md` at
  every checkpoint, including the start, interruption, or phase transition of
  source work. Keep the active item and next item aligned with the source
  `harness-build.yaml`.
- Before closing or reporting work, the agent must verify that canonical
  memory, the build log, build state, and evidence are mutually consistent.
  A conversation summary or transcript is not durable evidence.
- Changes to this blueprint package must update `PACKAGE_MANIFEST.json` and
  verify its recorded byte sizes and SHA-256 hashes.
- **INVIOLABLE SKILL & COMPLETION GATE:** No request, update, or propagation is
  complete until `node scripts/verify-all.mjs` exits `0` from the repository
  root. Registering a skill name in JSON without physically downloading and
  installing its real `SKILL.md` file (`>= 100` bytes) at its exact
  `installed_path` is a **hard failure**.
- **INVIOLABLE GLOBAL RELEASE GATE:** When closing a checkpoint or propagating
  changes to `portable-engineering-harness`, the task is **NOT** complete until
  the release is tagged (`v<X.Y.Z>`), pushed, published via GitHub Releases
  (`.github/workflows/release.yml` / `scripts/release.mjs`), and verified live
  via the GitHub Releases API (`/releases/latest`) so any target installation
  worldwide can fetch it with `harness-update.mjs`.

This file guides work on the blueprint package. The executable Harness repository must receive its own root `AGENTS.md` and executor-specific entrypoints based on these specifications.
