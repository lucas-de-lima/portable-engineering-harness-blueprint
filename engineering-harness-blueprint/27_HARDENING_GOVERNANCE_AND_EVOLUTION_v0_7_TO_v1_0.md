# 27 — Hardening, Governança de Release, Self-Update e Evolução (`v0.7.0` → `v1.0.0`)

**Responsável pelo produto:** Lucas de Lima *(autoridade do Blueprint; em projetos-alvo, a autoridade é o **Dono do Produto / Operador**)*  
**Estado:** especificação canônica aprovada no Blueprint (`v0.7.0-blueprint`), consolidando todos os 6 checkpoints pós-`v0.6.2` para propagação ordenada ao repositório executável `portable-engineering-harness`.  
**Documentos sincronizados:** `01`–`26`, `AGENTS.md`, `AGENT_START_HERE.md`, `BLUEPRINT_STATUS.yaml`, `README.md`, `diagrams/*.mmd`.

---

## 1. Propósito e Mapa de Ondas

Este documento fecha de forma unificada os **6 checkpoints estruturais** levantados após a validação ao vivo da `v0.6.2`:

| Onda | Versão Alvo (`harness_source`) | Escopo |
|---|---|---|
| **Onda 1** | `v0.7.0` | **Git Branching & GMUD** (sem push direto na `main`, `cherry-pick` controlado) + **Política de Severidade Shift-Right** (`CRITICAL`/`HIGH`/`MEDIUM`/`LOW` + `TECH-DEBT.md`) + **Higiene & Fonte Única de Verdade** (`verify-blueprint.mjs`). |
| **Onda 2** | `v0.8.0` | **Separação `upstream/` vs. Projeto + Self-Update (`harness-update.mjs`) + Uninstall** + **Guardas Determinísticos (`verify-delivery-gate.mjs`), Tiers `T0/T1/T2`, Orçamento/Tiering de Modelos e Segurança do Próprio Harness** (Workspace Trust Gate + Redação Pré-LLM). |
| **Onda 3** | `v0.9.0` | **Prontidão Multi-Dev & Empresas**: logs/ADRs livres de conflito, `dev_join`, Brownfield Vivo (reconciliação de commits humanos), Monorepo/Cross-Repo, Modo Offline, Rollback limpo e avaliação estatística `Harness²`. |
| **Onda 4** | `v1.0.0` | **Base Canônica em Inglês no Payload `upstream/` + Detecção de Idioma no Prompt 0** (`docs_language`/`code_language`) + **Comandos Agnósticos `.harness/upstream/commands/` e Gerador de Wrappers de IDE**. |

---

## 2. Governança de Branches Git & Promoção por GMUD (Checkpoint 1 — Prioridade Alta)

### 2.1 Invariante absoluta
Durante `work_mode: delivery`, **é estritamente proibido realizar commit ou push direto na branch `main` (ou `master`)**.

### 2.2 Topologia de branches
1. **`main`:** Branch protegida de referência de produção/release. Só recebe alterações via branch de **GMUD** explicitamente autorizada pelo Dono do Produto / Operador.
2. **`feat/us-XX-<slug>`** *(ou `fix/<id>-<slug>`, `hotfix/<id>-<slug>`, e opcionalmente `feat/<epic>-<slug>`)*:
   - Criada pelo Orchestrator **antes** de delegar ao `development-specialist`.
   - **Regra crítica de base:** Nasce **sempre a partir de `main`** (ou da branch de uma `US` da qual depende explicitamente no backlog), **nunca a partir de `homolog`**. Isso garante que cada história seja um conjunto atômico de commits que pode ser promovido via `cherry-pick` sem arrastar código não aprovado de outras histórias.
3. **`homolog`** *(e `develop` opcional por perfil do projeto)*:
   - Recebe merge (`git merge --no-ff feat/us-XX-<slug>`) **somente após** `development-specialist` (TDD) + `runner.mjs` verde + Shift-Right paralelo (`review-specialist: approved` + `security-specialist: approved|skipped(reason)`).
   - **Proibido fazer bulk-merge `homolog` → `main`**, pois `homolog` pode misturar histórias aprovadas, em teste e reprovadas.
4. **`gmud/<gmud-id>-<slug>`:**
   - Criada pelo `release-readiness-specialist` **a partir de `main`** apenas para histórias explicitamente aprovadas pelo Operador em homologação.
   - Aplica exatamente os commits/PRs aprovados via `git cherry-pick -x <commit-sha>` (preservando a origem no histórico).
   - Em caso de conflito no `cherry-pick`, **para e escala** (nunca resolve conflito de GMUD silenciosamente).
   - O merge `gmud/<gmud-id>-<slug>` → `main` exige registro `.harness/gmuds/<gmud-id>.yaml` com `operator_approved: true`.

### 2.3 Trava determinística (`verify-git-gate.mjs`)
O payload `upstream/scripts/verify-git-gate.mjs` (invocável pelo runner e instalável como hook local `pre-push` opcional):
- Bloqueia commit/push direto em `main` quando `work_mode == delivery` e não há `.harness/gmuds/<id>.yaml` aprovado correspondendo aos commits.
- Valida convenção de nome de branch (`feat/*`, `fix/*`, `hotfix/*`, `homolog`, `develop`, `gmud/*`).
- No **Git Bootstrap Gate (`v0.6.0`+)**, quando o projeto habilitar fluxo enterprise/GMUD, cria também a branch `homolog` e oferece ativar **Branch Protection na `main`** no GitHub via `gh`.

---

## 3. Política de Remediação de Severidade no Shift-Right (Checkpoint 2)

Aplicada uniformemente aos findings emitidos por `review-specialist` e `security-specialist`:

| Severidade | Ação Padrão | Exceção / Rastreabilidade |
|---|---|---|
| **`CRITICAL` / `HIGH`** | **Bloqueio absoluto (`changes_requested`).** Obrigatório corrigir + adicionar teste de regressão antes de fechar a história. | Aceite de risco residual (*waiver*) exclusivo do Dono do Produto / Operador, registrado em `.harness/decisions/` ou `.harness/SECURITY-BASELINE.md`. |
| **`MEDIUM`** | **Corrigir antes de fechar (`fix_before_close`).** Aproveita o baixo custo marginal da IA com contexto quente para manter dívida zero. | Só pode ser adiado se exigir mudança arquitetural ou autorização explícita do Operador (`deferred_with_owner_ok`), entrando em `.harness/TECH-DEBT.md`. |
| **`LOW`** | **Não bloqueia a história**, mas **nunca se perde no chat**. Registrado obrigatoriamente em `.harness/TECH-DEBT.md` (`id`, `story_origin`, `file:line`, `severity: LOW`, `status: open`). | Governado pelo **Teto de Dívida (`low_debt_cap`)**. |

- **Teto de Dívida (`low_debt_cap`, padrão `10` itens abertos):** Ao atingir o teto em `.harness/TECH-DEBT.md`, o Orchestrator injeta automaticamente uma proposta de limpeza (`chore/tech-debt-sweep`) antes do próximo épico ou solicita priorização ao Operador.
- **Freio Anti-Loop (`max_review_rounds: 2`):** Máximo de 2 rodadas de correção Shift-Right por história; persistindo divergência em `MEDIUM`/`LOW`, escala ao Operador.

---

## 4. Arquitetura Atualizável: `upstream/` vs. Projeto, Self-Update e Uninstall (Checkpoint 3)

### 4.1 Separação física obrigatória em `.harness/`
Para eliminar conflitos de atualização e regressões como regras novas não propagadas ao `AGENTS.md` local:

```text
.harness/
├── AGENTS.md                  # Índice curto (~10 linhas): carrega upstream/CORE_PROTOCOL.md + PROJECT_OVERRIDES.md
├── upstream/                  # ZONA IMUTÁVEL DO HARNESS (substituída por inteiro no update)
│   ├── CORE_PROTOCOL.md       # Daily Delivery, 6 pilares, Hard-Gates, Git/GMUD, Tiers, Shift-Right
│   ├── roles/                 # roles-catalog.json
│   ├── skills/                # skills-registry.v1.json + curated/<skill>/SKILL.md
│   ├── blueprint/             # providers.snapshot.json e docs de referência
│   ├── commands/              # receitas agnósticas (status, backlog, update, security-audit, gmud, dev-join)
│   └── scripts/               # target-runner.mjs, otlp-proto-exporter.mjs, verify-git-gate.mjs, verify-delivery-gate.mjs, harness-update.mjs, harness-uninstall.mjs
├── upstream-lock.json         # versão instalada, URL upstream, commit_sha, installed_at, mapa path -> sha256
├── PROJECT_OVERRIDES.md       # ZONA DO PROJETO (nunca sobrescrita pelo atualizador)
├── project-manifest.yaml      # Manifesto do projeto (nunca sobrescrito)
├── runner.mjs                 # Wrapper fino com comandos aprovados da stack (nunca sobrescrito)
├── PRODUCT-BRIEF.md / PROFILE.md / ARCHITECTURE.md / SECURITY-BASELINE.md / BACKLOG.md / TECH-DEBT.md
├── MEMORY.md                  # Resumo vivo consolidado do estado atual
├── decisions/                 # Um arquivo por ADR: ADR-XXXX-<slug>.md
├── log/                       # Um arquivo por execução/história: YYYY-MM-DD-<id>.md (livre de conflito Git)
└── gmuds/                     # Registros de GMUD aprovados
```

### 4.2 Self-Update (`harness-update.mjs`)
1. **`--check` (read-only):** Compara `upstream-lock.json` (`harness_version`) com a última release no GitHub (`upstream_repo`). Em ambiente offline, retorna `status: offline_skipped` sem erro.
2. **`--apply` (exige aprovação do Operador):**
   - Suporta origem online (GitHub release tarball) **e** offline/USB (`--from <caminho-local>`).
   - Compara SHA-256 atuais em `.harness/upstream/` contra `upstream-lock.json` (verificação 3-way): se houver edição local inesperada em `upstream/`, avisa e cria backup em `.harness-local/backups/<timestamp>/`.
   - Substitui exclusivamente `.harness/upstream/`, executa `verify-phase-a.mjs`, atualiza `upstream-lock.json` e `project-manifest.yaml`, e emite relatório de mudanças + eventuais retro-triggers recomendados.

### 4.3 Desinstalação limpa (`harness-uninstall.mjs`)
- Todo bloco inserido pelo Harness no `AGENTS.md` raiz ou `.gitignore` é envolvido por marcadores `<!-- HARNESS:START -->` e `<!-- HARNESS:END -->`.
- A desinstalação remove apenas `.harness/upstream/`, `.harness-local/` e esses blocos delimitados, preservando integralmente conteúdo pré-existente do usuário e perguntando se a documentação de engenharia gerada (`ARCHITECTURE.md`, `decisions/`, etc.) deve ser mantida ou removida.

---

## 5. Guardas Determinísticos, Tiers `T0`/`T1`/`T2`, Orçamento e Segurança do Harness (Checkpoint 4)

### 5.1 Verificador determinístico de entrega (`verify-delivery-gate.mjs`)
Executado antes de declarar qualquer história concluída:
- Confere via `git diff --name-only` que somente arquivos dentro do escopo autorizado foram modificados.
- Confere que o último `runner.mjs` concluiu com `exit_code: 0`.
- Confere presença de `dev_agent: development-specialist`, `review_gate: approved` e `security_gate: approved|skipped(reason)` no registro da entrega.
- Confere que a branch ativa não é `main`. Falha fechada (`exit 1`) se qualquer condição faltar.

### 5.2 Tiers de Complexidade & Orçamento
Declarados em `project-manifest.yaml`:

| Tier | Quando usar | Fluxo mínimo obrigatório |
|---|---|---|
| **`T0` (Fast-Path / Hotfix / Docs)** | Ajuste trivial ou hotfix urgente (`≤ 3` arquivos, sem alterar auth, banco/migrations, API pública, dependências ou CI). | `Orchestrator` → `development-specialist` (TDD quando código) → `runner.mjs` → `review-specialist` (`security-specialist` apenas se tocar gatilho de risco). |
| **`T1` (História padrão)** | Entrega normal de backlog (`US-*`). | `backlog` → `engineering` + `challenger` (se decisão técnica) → `development-specialist` → `runner.mjs` → `review-specialist` + `security-specialist` em paralelo. |
| **`T2` (Arquitetural / Alto Risco)** | Novo serviço, mudança de arquitetura, auth/multi-tenant ou nova superfície crítica. | Todos os 6 pilares completos + Shift-Left `security-specialist` + aprovação explícita do Operador. |

- **Freios de execução obrigatórios no manifesto:**
  - `max_challenge_rounds: 2` (evita ping-pong infinito com `challenger-specialist`).
  - `max_review_rounds: 2` (evita loop infinito no Shift-Right).
  - `max_subagent_calls_per_story: 10` (circuit-breaker de custo).
  - `model_tiering` (opcional por papel): `high_reasoning` para `architecture-specialist`, `security-specialist`, `challenger-specialist`; `balanced` para `development-specialist`, `engineering-specialist`, `review-specialist`; `fast` para descoberta/formatação.

### 5.3 Segurança do Próprio Harness (Distinta da AppSec da App-Alvo)
1. **Workspace Trust Gate:** Antes de carregar `.harness/PROJECT_OVERRIDES.md`, `.harness/runner.mjs` ou `.agents/skills/` de um repositório recém-clonado/terceiros, verificar `~/.harness/trusted-workspaces.json`. Se o `repo_root` não for confiável, **pausar e exigir confirmação explícita do Operador**.
2. **Redação Pré-LLM de Segredos:** O `target-runner.mjs` sanitiza `stdout`/`stderr` (regex de credenciais conhecidas + detector de alta entropia para chaves/JWTs/connection strings) **antes** de retornar a saída ao contexto do modelo ou gravar em disco, somado à denylist de leitura (`.env*`, `*.pem`, `*.key`, `*credentials*`).

### 5.4 Resolução definitiva da contradição do OmniRoute
Regra canônica única em todo o Blueprint:
- **Transporte principal do executor host** (Codex, Claude Code, Antigravity, OpenCode): gerenciado nativamente pelo próprio executor; o Harness não bloqueia a operação quando OmniRoute não está configurado.
- **Chamadas auxiliares iniciadas pelo Harness** (ou projetos cujo perfil exija roteamento/auditoria centralizada por classe de dado): usam **OmniRoute** como gateway loopback com allowlist explícita por classe de dado; se o perfil exigir OmniRoute (`model_gateway.mode: required`) e não houver rota elegível, falha fechado sem fallback silencioso.

---

## 6. Prontidão Multi-Dev, Brownfield Vivo, Monorepo, Offline e `Harness²` (Checkpoint 4C)

1. **Multi-Dev sem conflito de Git:** Trocar logs monolíticos por arquivos individuais em `.harness/log/YYYY-MM-DD-<id>.md` e ADRs em `.harness/decisions/ADR-XXXX-<slug>.md`. `MEMORY.md` mantém apenas o estado consolidado enxuto.
2. **Entrada de 2º desenvolvedor (`dev_join`):** Quando `onboarding_status: completed` já existe no Git, o novo dev executa apenas a receita `dev-join` para inicializar `.harness-local/`, checar ferramentas locais e construir índices locais (CodeGraph/Graphify) sem refazer onboarding.
3. **Brownfield Vivo (reconciliação de commits humanos):** Registrar `last_harness_commit` localmente; ao retomar uma sessão, `git log --stat <ultimo>..HEAD` detecta mudanças humanas, atualiza contexto levemente e aciona `architecture-specialist`/`security-specialist` apenas se commits humanos alterarem fronteiras sensíveis.
4. **Monorepo & Cross-Repo:** `project-manifest.yaml` aceita `scope_path` opcional (permitindo escopo por serviço/pacote em monorepos) e `linked_repos` para GMUD coordenada entre repositórios.
5. **Modo Offline (`network_mode: offline`):** Desativa consultas GitHub/web/Phoenix remoto, usa `harness-update --from <usb-path>`, registra `supply_chain_advisory_status: unverified_offline` e mantém 100% do fluxo local funcional.
6. **Rollback limpo:** Antes de delegar escrita ao `development-specialist`, registrar o commit base na branch `feat/us-XX-*`; em caso de timeout/falha parcial no meio da escrita, oferecer restauração limpa para o ponto anterior em 1 comando.
7. **`Harness²` com rigor estatístico:** Exigir mínimo de `N >= 3` execuções repetidas (`pass@k` / taxa de sucesso) em fixtures anonimizadas extraídas de regressões reais (via spans OTel de governança: `delegation.skill_loaded`, `pillar.challenge_verdict`, `review.verdict`, `security.verdict`, `runner.exit_code`) antes de promover mudanças de skill/prompt.
8. **Poda de over-engineering:** Aposentar o crawler contínuo de publicações da Anthropic (substituído por skills curadas + busca sob demanda), a lista teórica de 20+ sub-papéis (substituída pelo catálogo validado de 11 papéis nos 6 pilares + `challenger-specialist`) e o event-sourcing distribuído `caused_by` (substituído por journals por run + histórico Git).

---

## 7. Base Canônica em Inglês no `upstream/`, Idioma no Prompt 0 e `.harness/commands/` (Checkpoints 5 e 6)

### 7.1 Idioma (`Prompt-0 Language Detection` + Base em Inglês no `upstream/`)
- Todo o payload distribuível em `.harness/upstream/` (`CORE_PROTOCOL.md`, `roles-catalog.json`, templates e prompts de delegação) adota **Inglês** como idioma base único para alinhamento direto com as skills curadas (`ECC`, `Trail of Bits`, `Matt Pocock`, `Anthropic`).
- O chat segue automaticamente o idioma usado pelo Operador no **Prompt 0**. No fim do primeiro turno / Pass 0, o Orchestrator confirma uma única vez e persiste em `.harness/project-manifest.yaml`:
  ```yaml
  language:
    chat: auto_from_prompt_0
    docs_language: pt-BR   # idioma de PRODUCT-BRIEF, ARCHITECTURE, BACKLOG, MEMORY, ADRs
    code_language: en      # idioma de identificadores, comentários e mensagens de commit
  ```
- Toda `delegation_request` injeta `docs_language` e `code_language` explicitamente.

### 7.2 Comandos Agnósticos (`.harness/upstream/commands/`)
Receitas Markdown enxutas como fonte única de verdade:
- `status.md` — versão do Harness, branch ativa, dívida técnica (`TECH-DEBT.md`), próximas histórias.
- `backlog.md` — épicos/histórias prontas e dependências.
- `update.md` — executa `harness-update.mjs --check` e guia atualização segura.
- `security-audit.md` — auditoria sob demanda com `security-specialist`.
- `gmud.md` — prepara branch `gmud/<id>-<slug>` via `cherry-pick` a partir de `main`.
- `dev-join.md` — configura ambiente local de um novo desenvolvedor sem refazer onboarding.

Um gerador opcional (`sync-ide-wrappers.mjs`) cria apontadores finos de 3 linhas para cada IDE (Claude Code, Antigravity, Codex, OpenCode) apontando para `.harness/upstream/commands/<cmd>.md`, eliminando manutenção duplicada.

---

## 8. Roteiro de Propagação para `portable-engineering-harness`

Seguindo a regra canônica (**Blueprint → `portable-engineering-harness` → projetos-alvo**):
1. **`v0.7.0`:** Implementar `verify-git-gate.mjs`, fluxo `feat/us-XX-*` → `homolog` → `gmud/*` cherry-pick, política `MEDIUM`/`LOW` + `TECH-DEBT.md` (`low_debt_cap: 10`), e atualizar templates/bootstrap.
2. **`v0.8.0`:** Migrar layout do payload para `.harness/upstream/` + `upstream-lock.json` + `PROJECT_OVERRIDES.md`, implementar `harness-update.mjs`, `harness-uninstall.mjs`, `verify-delivery-gate.mjs`, Tiers `T0/T1/T2`, limites de orçamento/rodadas, Workspace Trust Gate e filtro pré-LLM no `target-runner.mjs`.
3. **`v0.9.0`:** Migrar logs para `.harness/log/<id>.md` + `decisions/ADR-*.md`, adicionar `dev-join`, Brownfield Vivo, `scope_path` (monorepo), `network_mode: offline`, rollback e spans OTel de governança.
4. **`v1.0.0`:** Padronizar payload `.harness/upstream/` em inglês + `language` (`docs_language`/`code_language`) no Pass 0 + `.harness/upstream/commands/` + `sync-ide-wrappers.mjs`.
