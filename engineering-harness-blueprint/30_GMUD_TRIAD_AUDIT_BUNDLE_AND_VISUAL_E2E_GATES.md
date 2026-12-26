# 30 — GMUD Triad, Mandatory Audit Bundle & Visual E2E Gates (`v1.3.0`)

**Responsável pelo produto:** Lucas de Lima *(autoridade do Blueprint; em projetos-alvo, a autoridade é o **Dono do Produto / Operador**)*  
**Estado:** especificação canônica aprovada no Blueprint (`v1.3.0-blueprint`), pronta para propagação ao `portable-engineering-harness`.

> **Nota de terminologia:** Este documento **não cria um novo pilar nem um novo especialista**. Os **6 pilares** (`product`, `architecture`, `engineering`, `security` / Cyber Security, `backlog`, `development`) permanecem inalterados. As travas abaixo reforçam a governança usando os papéis já existentes (`backlog-management`, `development-specialist`, `review-specialist`, `security-specialist` e `challenger` em modo `fresh_adversarial`).

**Origem:** Auditoria pós-mortem da sessão Quorum (`2026-12-25`), consolidando os achados **#1–#12** (incluindo falha de validação visual de screenshots com mojibake UTF-8 e E2E não delegado).

---

## 1. Pacote Mínimo de Auditoria (*Mandatory Audit Bundle*) — **P0 (#7, #11)**

Nenhum especialista em modo `fresh_adversarial` (`review-specialist`, `security-specialist`, `challenger`) pode emitir veredicto sobre uma `US-*` ou GMUD recebendo apenas um recorte isolado de arquivos.

O Orquestrador é **obrigado** a enviar o **Audit Bundle completo**:
1. **Diff / arquivos alterados** no escopo (ou commit SHA alvo).
2. **Referências canônicas globais:** `PRODUCT-BRIEF.md`, `BACKLOG.md` (cards e critérios de aceite) e `TECH-DEBT.md` (todos os `TD-*` abertos).
3. **Evidências reais de execução de testes:** logs/saídas completas de unitários, integração/RLS e E2E (Playwright).
4. **Screenshots reais** (desktop + mobile) quando a entrega tocar superfície visual/UI.

**Proibição explícita (#11):** O Orquestrador é **proibido** de auto-validar o fluxo E2E ("rodei na mão e está 100%"). O resultado do E2E **sempre** deve ser analisado por especialista independente dentro do *Audit Bundle*.

---

## 2. Tríade de GMUD (*Grill Me with Docs*) — **P0 (#10, #6) + P1 (#9, #3)**

Sem criar um 7º pilar ou papel dedicado, a promoção `homolog` → `main` (GMUD) exige a **Tríade de GMUD**:

1. **`backlog-management` (Dono do Card / Stakeholder):** confronta cada critério de aceite em `BACKLOG.md` com o que está fisicamente na codebase.
2. **`development-specialist` (Executor):** apresenta evidências verificáveis (arquivos, rotas, migrations, logs reais de teste e screenshots).
3. **`challenger` (`fresh_adversarial` — *Grill Me with Docs*):** recebe o **Audit Bundle completo** (`PRODUCT-BRIEF.md`, `BACKLOG.md`, `TECH-DEBT.md`, codebase real, logs de teste e screenshots), ataca as afirmações do `development` e do `backlog`, e emite **`approved`** ou **`blocked`**.

### Gate físico Shift-Right (#6)
- Nenhuma `US-*` pode ser promovida para `homolog` ou `main` sem evidência registrada de `review-specialist` **e** `security-specialist` com veredicto `approved` para o escopo/SHA atual.
- Veredicto `changes_requested` ou ausência de evidência **bloqueia** fisicamente o merge/GMUD.

### Honestidade de Status & Bloqueio por Camada Real (#9, #3)
- É **proibido** usar status absoluto ("100% concluído" / "MVP concluído") sem qualificar explicitamente a **camada real** de cada item:
  - `domain_only` — apenas lógica de domínio / testes unitários em memória;
  - `vertical_slice_local` — UI + API + banco real validados localmente;
  - `homolog_integrated` — integrado em `homolog` com suite E2E + Shift-Right aprovados;
  - `production_ready` — pronto para produção (requer GMUD aprovada e integrações externas reais).
- Todo relatório de fechamento ou GMUD deve informar a **contagem explícita de débitos abertos** em `TECH-DEBT.md`.

---

## 3. E2E Visual, Screenshots & Check Anti-Mojibake — **P0 (#12)**

Em qualquer história *user-facing* ou fluxo E2E com Playwright:
1. **Screenshots obrigatórios:** capturar imagens das telas principais em **desktop e mobile** e incluí-las no *Audit Bundle* para **inspeção visual efetiva** pelo especialista antes de fechar a história.
2. **Asserção automática anti-mojibake no DOM:** o teste E2E deve falhar se detectar corrupção de encoding UTF-8 / Windows-1252 no texto visível renderizado (ex.: regex `/(Ã[£§©­³¡¢ªº]|â€|\uFFFD)/` ou equivalente para o idioma do projeto).
3. **Coerência com o `PRODUCT-BRIEF.md`:** telas prometidas no brief (ex.: tela de login, fluxo principal de votação) ausentes na navegação real geram veredicto `changes_requested` / `blocked` no E2E e na GMUD.

---

## 4. Diretrizes de Escopo, Produto & Higiene — **P2 (#4, #8) e P3 (#2, #1, #5)**

- **Ancoragem no `PRODUCT-BRIEF.md` (#4 — P2):** antes de implementar qualquer tela, o prompt de delegação ao `development-specialist` deve citar a jornada/tela real do `PRODUCT-BRIEF.md` (anti-*UI slop* reforçando o Doc 29).
- **Checkpoint Charter (#8 — P2):** todo ciclo deve abrir com escopo congelado explícito (quais US entram, critério objetivo de saída e o que fica para o próximo ciclo).
- **Sincronia de artefatos (#2 — P3):** toda US trabalhada deve existir em `BACKLOG.md` antes da execução, e `ARCHITECTURE.md`/`PROFILE.md` devem declarar `local_runtime_mode`.
- **Clareza taxonômica (#1 — P3):** seções transversais do `CORE_PROTOCOL.md` (ex.: Seção 6) **não** são novos pilares.
- **UI de Banco Local (#5 — P3):** preferência recomendada pelo **pgAdmin 4** para PostgreSQL em vez de interfaces legadas como Adminer (recomendação de DX, não gate bloqueador).

---

## 5. Roteiro de Propagação para `portable-engineering-harness` (`v1.3.0`)

1. Atualizar `docs/bootstrap/CORE_PROTOCOL.md` com: **Audit Bundle obrigatório**, **Tríade de GMUD (*Grill Me with Docs*)**, **taxonomia de camadas reais** (`domain_only` .. `production_ready`), **contagem obrigatória de `TD-*`**, **delegação obrigatória da análise E2E**, **screenshots + anti-mojibake**.
2. Atualizar `config/roles-catalog.v1.json` garantindo que `challenger` tenha `requiredContextRefs` para `PRODUCT-BRIEF.md`, `BACKLOG.md`, `TECH-DEBT.md`, logs de teste e screenshots em GMUDs.
3. Bump de `VERSION` para `1.3.0` e execução de `node scripts/verify-all.mjs`.
