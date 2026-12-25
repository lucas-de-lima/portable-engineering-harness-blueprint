# 29 — Frontend, UI/UX, Acessibilidade, SEO, E2E & Vertical Slices (`v1.2.0`)

**Responsável pelo produto:** Lucas de Lima *(autoridade do Blueprint; em projetos-alvo, a autoridade é o **Dono do Produto / Operador**)*  
**Estado:** especificação canônica aprovada no Blueprint (`v1.2.0-blueprint`), pronta para propagação ao `portable-engineering-harness`.

> **Nota de terminologia:** Este documento **não cria um novo pilar**. Os **6 pilares** (`product`, `architecture`, `engineering`, `security` / Cyber Security, `backlog`, `development`) permanecem inalterados. O objetivo é **equilibrar as skills e regras** dos especialistas existentes para que frontend, UI/UX, acessibilidade, SEO e E2E tenham o mesmo peso que backend, banco e CLI.

---

## 1. Pacote de Skills Curadas (Frontend, UI/UX, A11y, SEO & E2E)

| Fonte | Skill | Foco | Especialistas que recebem |
|---|---|---|---|
| **`affaan-m/ECC`** (`MIT`, auditado) | **`frontend-patterns`** | React/Next.js, composição atômica, estado, responsividade e performance. | `engineering`, `development`, `review` |
| **`affaan-m/ECC`** (`MIT`, auditado) | **`accessibility`** | **WCAG 2.2 AA/AAA**, princípios POUR (Web, iOS, Android). | `engineering`, `development`, `review` |
| **`affaan-m/ECC`** (`MIT`, auditado) | **`frontend-a11y`** | Leitores de tela, ARIA, navegação por teclado, foco, contraste e alvos de toque. | `engineering`, `development`, `review` |
| **`affaan-m/ECC`** (`MIT`, auditado) | **`e2e-testing`** | Playwright estável (Page Object Model, `data-testid`, isolamento, screenshots/traces). | `development`, `review` |
| **`affaan-m/ECC`** (`MIT`, auditado) | **`ui-demo`** | **Obrigatório (não opcional):** grava walkthrough/vídeo curto com Playwright para o Operador ver a tela funcionando no *Operator Inspection Handoff*. | `development` |
| **`anthropics/skills`** (oficial) | **`frontend-design`** | Qualidade visual de produção, hierarquia visual, tipografia e layout (anti-*"AI slop"*). | `engineering`, `development`, `review` |
| **`anthropics/skills`** (oficial) | **`webapp-testing`** | Testes reais em navegador (console, network, screenshots, helper `with_server.py`). | `development`, `review` |
| **`addyosmani/web-quality-skills`** | **Web Quality / SEO / Lighthouse** | **SEO**, Core Web Vitals, HTML semântico e auditoria Lighthouse. | `engineering`, `development`, `review` |

---

## 2. Regras de Equilíbrio & Completude de Superfície

1. **Vertical Slices por Padrão (`backlog-specialist`):**
   - Histórias *user-facing* devem entregar o caminho real (**UI + API + banco**), evitando empilhar lotes apenas de backend sem interface utilizável.
2. **Completude de Superfície no Fechamento de MVP:**
   - Se o `PRODUCT-BRIEF.md` prevê interface de usuário, o MVP **não pode** ser declarado concluído apenas com backend/API/banco. Todas as superfícies acordadas precisam estar funcionando localmente e validadas para o Operador ver, clicar e avaliar.
3. **Sem Stub / Sem UI Slop (`development-specialist` & `review-specialist`):**
   - Nenhuma história *user-facing* é aprovada com placeholder (*"em breve"*) ou apenas testes em camada de serviço.
   - Checagem básica de **acessibilidade (WCAG 2.2 AA)**, **SEO/semântica** (quando web pública) e **fluxo real no navegador** (Playwright + `ui-demo`).

---

## 3. Roteiro de Propagação para `portable-engineering-harness` (`v1.2.0`)

1. Registrar as 8 skills acima em `config/skills-registry.v1.json` e mapear em `config/roles-catalog.v1.json` para `engineering-specialist`, `development-specialist` e `review-specialist`.
2. Atualizar `docs/bootstrap/CORE_PROTOCOL.md` com a regra de **Vertical Slices** e **Completude de Superfície** (mantendo os 6 pilares intactos).
3. Bump de `VERSION` para `1.2.0` e rodar `scripts/test-v1-hardening.mjs`.
