# Portable Engineering Harness

**Blueprint and build authority for an AI-first, portable engineering system.**

This repository defines the architecture, contracts, lifecycle, execution
policies, and implementation plan for a Harness that can be specialized for
new or legacy software projects while keeping the upstream blueprint clean.

> This repository contains the specification package. It is not an executable
> Harness source repository.

## What the Harness is

The Portable Engineering Harness is an operating model and engineering toolbox
for AI-assisted software delivery. It combines:

- **Six pillars**: five sequential construction pillars (product, architecture,
  software engineering, backlog management, and development) plus the **6th
  cross-cutting governance pillar — Cyber Security (`security-specialist`)**,
  operating Shift-Left (`SECURITY-BASELINE.md` + open-source supply-chain vetting)
  and Shift-Right (adversarial audit in parallel with Code Review).
- AI-first project discovery instead of opaque pre-install scanning.
- Real specialist-agent delegation and evidence-backed orchestration.
- Spec-driven implementation, pipelines, reviews, and resumable runs.
- Canonical project memory, handoffs, run logs, checkpoints, and evidence.
- Provider-neutral model access and replaceable integration adapters.
- Security, portability, observability, evaluation, and controlled learning.
- Explicit authority boundaries for architecture, homologation, GMUD, and
  production deployment.

## Separation of concerns

The repository contains the **upstream blueprint**. A project receives a
**local copy/instance** that takes the shape of that project:

- Blueprint repository: generic rules and reusable contracts.
- Managed target: project-specific instructions, memory, adapters, and evidence.
- Harness source: executable implementation maintained separately.
- Verification artifacts: synthetic or real evidence for the target project.

Results and decisions collected in a project must not silently become upstream
rules. Generalization requires a separate review of the evidence, removal of
project-specific data, creation of synthetic fixtures, and explicit approval.

## Repository structure

```text
engineering-harness-blueprint/
  01_PRODUCT_VISION_AND_REQUIREMENTS.md
  02_ARCHITECTURE.md
  03_E2E_PIPELINE.md
  ...
  24_PLANO_MESTRE_DE_CONSTRUCAO_DO_HARNESS.md
  25_VALIDACAO_AUTONOMA_DE_PROJETOS.md
  26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md
  27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md
  28_LOCAL_RUNTIME_E2E_AND_OPERATOR_HANDOFF.md
  29_FRONTEND_UI_UX_A11Y_SEO_AND_VERTICAL_SLICES.md
  30_GMUD_TRIAD_AUDIT_BUNDLE_AND_VISUAL_E2E_GATES.md
  31_DESIGN_TO_CODE_VISUAL_PARITY_LOOP.md
  33_ORCHESTRATOR_HARD_LOCK_RELEASE_BUNDLE_AND_GOVERNANCE_v1_6.md
  AGENTS.md
  AGENT_START_HERE.md
  BLUEPRINT_STATUS.yaml
  MEMORY.md
  LOG.md
  PACKAGE_MANIFEST.json
  diagrams/
  examples/
  references/
```

## Start here

For implementation or maintenance work:

1. Read [`AGENTS.md`](engineering-harness-blueprint/AGENTS.md).
2. Read [`AGENT_START_HERE.md`](engineering-harness-blueprint/AGENT_START_HERE.md).
3. Use [`BLUEPRINT_STATUS.yaml`](engineering-harness-blueprint/BLUEPRINT_STATUS.yaml)
   to identify the current state.
4. Follow [`24_PLANO_MESTRE_DE_CONSTRUCAO_DO_HARNESS.md`](engineering-harness-blueprint/24_PLANO_MESTRE_DE_CONSTRUCAO_DO_HARNESS.md)
   as the ordered build backlog.
5. Consult [`25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`](engineering-harness-blueprint/25_VALIDACAO_AUTONOMA_DE_PROJETOS.md)
   for the stack-neutral autonomous validation procedure.
6. Consult [`26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`](engineering-harness-blueprint/26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md)
   for the 6th Pillar (`security-specialist`), open-source supply-chain governance,
   and pre-Backlog Retro-Trigger.
7. Consult [`27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md`](engineering-harness-blueprint/27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md)
   through [`33_ORCHESTRATOR_HARD_LOCK_RELEASE_BUNDLE_AND_GOVERNANCE_v1_6.md`](engineering-harness-blueprint/33_ORCHESTRATOR_HARD_LOCK_RELEASE_BUNDLE_AND_GOVERNANCE_v1_6.md)
   for Orchestrator Hard-Lock (`harness-delegate.mjs` Leases & Subagent Receipts), packaged
   self-contained release bundles (`harness-bundle-vX.Y.Z.tar.gz`), configurable `versioning.mode`,
   activated `test-specialist` / `qa-specialist`, Local Runtime/Vertical Slices/GMUD Triad,
   and feature-flagged experimental Visual Parity.

## Core invariants

- AI remains the orchestrator; deterministic helpers provide bounded evidence,
  not hidden architectural decisions.
- The **Orchestrator** coordinates real specialist agents; it does not replace them.
- An approved architecture baseline cannot be reopened without evidence and
  the owner's authorization.
- Project memory is canonical for project decisions. External memory remains
  retrieval support.
- Production deployment is outside normal build and implementation boundaries.
- Upstream releases, local instances, provider states, platform support, and
  test evidence must remain explicit and versioned.

## Documentation model

The specification starts with requirements and architecture, then covers:

- AI-first onboarding and workspace identity.
- Execution adapters and real delegation.
- Specialist pillars and dynamic pipelines.
- Durable state, memory, evidence, handoffs, and recovery.
- Security and portability.
- Integration adapters and provider capability states.
- Observability, evaluation, learning, and release readiness.
- Autonomous target validation and evidence collection.

## Integrity

The blueprint package is integrity-checked with:

- [PACKAGE_MANIFEST.json](engineering-harness-blueprint/PACKAGE_MANIFEST.json)
- Relative file sizes and SHA-256 hashes for every recorded package file.
- Deterministic verifier: `node scripts/verify-blueprint.mjs` (and `--fix` to resync manifest hashes).

## Status

The repository is a specification package used to build and verify the
Portable Engineering Harness. It does not claim that every referenced provider
is installed or that every executor/platform integration has live smoke
evidence.
