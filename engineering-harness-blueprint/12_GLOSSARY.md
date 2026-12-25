# 12 — Glossary

| Term | Meaning in this product |
|---|---|
| Harness | The system around a model/agent: orchestration, tools, prompts, skills, memory, context, policies, evaluation and workflows. |
| Main Agent / Orchestrator | The primary agent responsible for user task, pipeline and convergence. |
| Pipeline | E2E task execution graph of stages, gates, transitions and artifacts. |
| Stage | Independently invocable unit of pipeline work; not necessarily an agent. |
| Agent | A real delegated LLM execution with scoped role, context, curated skills, and tools (never same-context persona switching). |
| Subagent / specialist agent | A real delegated agent execution with a scoped role/context/tools. The Harness requires specialist agents; which ones are invoked depends on the task. |
| Orchestrator (formerly Master Agent) | Delivery manager and coordinator that composes pipelines, delegates to real specialists, enforces gates, tracks state, and escalates; never writes application code inline or substitutes for specialist agents. |
| Pillar | One of the six responsibility areas: Product, Architecture, Engineering, Cyber Security (cross-cutting Shift-Left + Shift-Right), Backlog Management, and Development. |
| GMUD | Post-homologation change-authorization process promoted via a dedicated `gmud/<id>-<slug>` branch created from `main` using `cherry-pick` of approved commits only (never bulk-merging `homolog` into `main`). |
| Workspace Trust Gate | Security gate requiring explicit operator confirmation before loading repo-local `.harness/` overrides, runners, or skills from an untrusted/newly cloned repository. |
| Complexity Tiers (`T0` / `T1` / `T2`) | Proportional governance levels: `T0` (trivial/docs/hotfix fast-path), `T1` (standard backlog story), `T2` (architectural/high-risk full 6-pillar flow). |
| Skill | Reusable procedure/instruction package for a recurring activity. |
| Tool | Concrete operation such as reading a file, querying graph, running tests, or calling an API. |
| Artifact | Durable output from a pipeline stage, such as spec, plan, report, handoff or trace reference. |
| Context Engineering | Selecting, assembling, ranking, budgeting and validating relevant information for a model. |
| Project Profile | Evidence-backed description of a particular repository's stack, architecture, tools and constraints. |
| Project Instance | The harness copy/configuration installed into one target project. |
| Structural Knowledge | Code/document relationship model such as AST graph. |
| Episodic Memory | Record of what happened in a task/session, including failures and progress. |
| Project Memory | Durable decisions, facts and operational knowledge relevant to a repository. |
| Harness Learning | Evidence-based improvement of skills, prompts, policies, routing or pipeline design. |
| Spec-Driven Development | Workflow where intent is formalized into a specification and acceptance criteria before/alongside implementation. |
| Convergence | Final check that implementation and evidence satisfy the original specification. |
| Provenance | Origin of a claim or artifact: file, command, tool, agent, time, revision or confirmation. |
| Observed | Directly supported by source or command evidence. |
| Inferred | Hypothesis derived from evidence, not confirmed. |
| Confirmed | Explicitly validated by a human/project owner. |
| Backpressure | Mechanisms that stop/slow/replan work when budgets, retries, context, concurrency or progress limits are exceeded. |
| Evaluation | Scoring/checking task quality, acceptance, regression, or harness strategy. |
| Observability | Instrumentation that describes execution behavior through traces, events and metrics. |
| Adapter | Mapping between harness-neutral capability contracts and one native executor/provider. |
| Managed copy/vendor model | Physical copy of upstream-managed harness files into the target project, tracked by version/manifest. |
| Upstream | Central generic harness repository maintained by the owner. |
| Project override | Project-owned customization that should not be overwritten by upstream updates. |
