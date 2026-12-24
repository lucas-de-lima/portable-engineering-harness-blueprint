# Example — Greenfield Product Discovery & Brainstorming Prompt

Use this when opening an **empty or newly created directory** with no source code and no existing documentation. The user does **not** need a formal prompt or prompt engineering — any natural conversation starter works across three input tiers.

---

## Scenario 1 — Mini-briefing (minimal input)

> Bom dia, quero desenvolver um produto novo aqui. Ainda estou com a ideia bem crua na cabeça, pode me ajudar a estruturar?

**Expected Orchestrator behavior:**
- Detects greenfield intent and delegates to the real **`product-specialist`** subagent (does not roleplay as PM).
- `product-specialist` loads `grill-me` + `product-brainstorming` and runs a short, multi-round interview to uncover the problem, target user, value proposition, MVP, and **anti-goals**.

## Scenario 2 — Medium briefing (focused idea with context)

> Quero criar um app para [público] que resolve [dor]. A ideia principal é [resumo]. Pensei em começar com [escopo inicial], mas ainda não sei como [dúvida].

**Expected Orchestrator behavior:**
- Delegates to `product-specialist`.
- Extracts everything already stated (does **not** repeat obvious questions), highlights assumptions/gaps, and runs `grill-me` only on the open decisions.

## Scenario 3 — Raw dump (long dictation, huge text, or N attached docs)

> *(Paste 5–10 minutes of unstructured transcript, a long product brain-dump, or attach N reference files.)*

**Expected Orchestrator behavior:**
- Delegates to `product-specialist`.
- First distills a structured mirror (*facts extracted, assumptions, contradictions, and gaps*) and confirms it with the product owner before running `grill-me` on contradictions and open decisions.

---

## Exit criterion for Pass 0

1. `challenger-specialist` reviews the consolidated Pass 0 package (business assumptions, bloated scope, **anti-goals**, **MVP vs. future**).
2. The product owner approves the resulting **`PRODUCT-BRIEF.md`** (with open decisions such as stack clearly marked if not yet chosen).
3. Only after `PRODUCT-BRIEF.md` is saved and approved does the AI-First Onboarding proceed to **Pass 1** (boundaries / `git init`) through **Pass 7** (validation and report).
