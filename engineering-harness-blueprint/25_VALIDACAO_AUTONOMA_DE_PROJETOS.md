# 25 - Validacao autonoma de projetos

## 1. Objetivo

Definir um procedimento executavel e agnostico para que um agente externo
valide qualquer projeto novo ou legado sem contaminar o blueprint, o repositorio
fonte do Harness ou outro projeto-alvo.

Cada stack entra apenas no runner/adapters locais do projeto. O blueprint nao
codifica ferramentas, testes ou evidencias de uma tecnologia especifica.

## 2. Identidade obrigatoria

A nova sessao abre o repositorio-alvo como workspace primario e le:

1. `.harness/AGENTS.md`
2. `.harness/project-manifest.yaml`
3. `.harness/TARGET_CONTEXT.yaml`, quando existir
4. `.harness/MEMORY.md`
5. `.harness/LOG.md`
6. `.harness/SECURITY-BASELINE.md`, quando ja confirmado no projeto
7. `.harness/blueprint/` (incluindo `providers.snapshot.json` local para portabilidade sem depender de path absoluto externo)
8. `.harness/roles/` e `.harness/skills/` (catalogo dos papeis especialistas nos **6 pilares** — Produto, Arquitetura, Engenharia, Cyber Security transversal / `security-specialist`, Gestao de Backlog e Desenvolvimento — e skills curadas)
9. consultar `ai-memory` (quando disponivel) por contexto previo do projeto
10. arquivos canonicos da stack do projeto

Antes de executar, confirme Git root, remote, branch, estado do worktree,
`workspace_kind=managed_target`, work mode e versao pinned do Harness.
Reportar explicitamente ao operador o estado de cada provedor/etapa (inclusive
quando adiado por falta de insumos, explicando o porquê), atuar como **Orchestrator**
delegando aos especialistas por pilar com suas skills curadas (nunca "vibe coding
agentico" generalista — toda delegacao deve passar os paths exatos das
`SKILL.md` mapeadas ao `roleId` em `.harness/roles/roles-catalog.json`, e o
subagente deve ler suas `SKILL.md` antes de responder), e concluir
`onboarding_status: completed` **antes** de iniciar qualquer entrega de backlog.

Antes de travar qualquer baseline como `CONFIRMED`, cada pilar de planejamento aciona o
**`challenger-specialist`** (`cross_cutting`, `read_only`, com `grill-me`,
`grill-with-docs` e `change-impact`) **ao final da propria etapa**, e logo apos
Arquitetura + Engenharia o Orchestrator aciona obrigatoriamente o **6o Pilar Transversal —
Cyber Security (`security-specialist`)** (`security`, `read_only`, combinando skills de
`ECC` e `trailofbits/skills` conforme `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`)
para modelagem de ameacas, classificacao de dados, auditoria de dependencias externas
(Supply Chain) e geracao de `.harness/SECURITY-BASELINE.md` + invariantes `AC-SEC-*`
antes da decomposicao do Backlog (se o host nao permitir delegacao
aninhada no Challenger, o pilar marca `challenge_pending` e o Orchestrator apenas roteia
mecanicamente sem julgar o merito). O Orchestrator recebe o pacote maduro
(`proposta inicial -> critica do Challenger / Security -> proposta ajustada / trade-offs`)
e sintetiza a secao **"Critical Challenges / Security / Modernization"** sem
alterar codigo ou dependencias sem aprovacao. Nao aceitar passivamente versoes
antigas, stacks legadas ou escolhas de doc antigo como verdade absoluta,
**a menos que** o operador tenha dito explicitamente desde o inicio para
preserva-las; mesmo assim, confirmar com o operador antes de promover para
`CONFIRMED`.

Sem identificacao suficiente, produza `needs_input` ou `blocked`. Nao inferir
apenas pelo nome da pasta.

## 3. Contrato de isolamento

A copia em `.harness/blueprint/` pertence ao projeto. Ela pode registrar
baseline local, evidencias do projeto e adapters locais.

Ela nao pode alterar diretamente:

- o repositorio central `portable-engineering-harness`
- o blueprint oficial
- outro projeto-alvo
- produtos ou subsistemas nao solicitados

Promover uma evidencia ou padrao ao blueprint oficial exige generalizacao,
remocao de dados/nomes/paths, fixture sintetica, revisao e aprovacao.

Da mesma forma, agentes operando no blueprint oficial ou no repositorio central
`portable-engineering-harness` podem:

- realizar **auditoria em modo leitura** nas instalacoes `.harness/` de projetos-alvo
  ou de experimentacao para validar conformidade e identificar melhorias no
  blueprint/Harness;
- executar a **Fase A (Instalacao Fisica / Vendor do payload portatil)** em um
  novo projeto-alvo **somente quando explicitamente autorizado pelo dono**: copiar
  apenas o payload portatil do `portable-engineering-harness` para `<alvo>/.harness/`
  (com `onboarding_status: pending`, `work_mode: onboarding`, `blueprint/` e
  helpers reutilizaveis), `AGENTS.md` fino na raiz e `.gitignore`, **sem**
  executar descoberta do alvo, ler arquitetura/stack do alvo ou gerar
  `PROFILE.md`/`ARCHITECTURE.md`/runner de stack.

Esses agentes **nunca** devem executar a **Fase B (Onboarding AI-First Passes 0–7 ou
operacao do alvo)**, nem modificar ou interferir em arquivos de um projeto-alvo ja
onboardado. Apenas a sessao do agente aberta diretamente no projeto-alvo opera e
grava em sua instancia; qualquer excecao de escrita em alvo onboardado exige
evidencia concreta, justificativa valida e autorizacao explicita do dono.

## 4. Descoberta de ferramentas

O agente nao assume uma stack ou runner.

Ele verifica de forma read-only: sistema operacional, shell, runtimes,
gerenciadores de dependencias, manifestos de build/test, ferramentas instaladas,
servidor/DB/emulador quando declarados, contratos de invocacao/health-probe de
provedores declarados no snapshot local e variaveis por nome sem publicar
segredos.

Os comandos sao definidos pelo projeto. Nao referenciar tecnologia, ferramenta ou comando no documento generico.
Toda familia de stack deve ser declarada pelo projeto local e aprovada pelo
runner da instancia.
- web: build/test/e2e declarado pelo projeto

Se nao houver runner, o agente cria uma proposta local, pede aprovacao para
instalar ferramentas e nao executa acoes irreversiveis.

## 5. Runner deterministic

O runner local deve:

1. criar um `run_id`
2. registrar workspace, work mode, commit e objetivo
3. descobrir ferramentas sem instalar implicitamente
4. registrar versoes
5. executar somente comandos aprovados
6. capturar exit code, stdout, stderr e artefatos
7. preservar evidencias antigas
8. calcular SHA-256
9. persistir checkpoint/handoff
10. terminar em estado explicito

O runner coleta fatos. O agente interpreta resultados e separa fatos observados
de hipoteses.

O Harness deve fornecer um helper/template reutilizavel e agnostico de stack
para o runner local (parametrizado pelos comandos aprovados do projeto), evitando
que cada projeto-alvo reescreva do zero a geracao de `run_id`, metadados
Git/toolchain, indice SHA-256, `checkpoint`/`handoff` e exportacao OTLP
(`otlp-http-proto`) com fallback local.

## 6. Evidencias persistentes

Cada execucao gera no alvo:

- `.harness/runs/<run-id>/run.json`
- `.harness/runs/<run-id>/events.jsonl`
- `.harness/runs/<run-id>/checkpoint.json`
- `.harness/runs/<run-id>/evidence-index.json`
- `.harness/runs/<run-id>/handoff.md`

Artefatos adicionais ficam em `artifacts/` e precisam ser indexados.
Atualizacoes posteriores preservam `.harness/MEMORY.md`, `.harness/LOG.md`,
baseline local e historico de runs.

Uma conversa ou resumo do agente nao substitui esses arquivos.

## 7. Classificacao do resultado

Usar:

- `passed`
- `failed`
- `observed`
- `blocked`
- `needs_input`
- `not_applicable`
- `unknown`
- `completed`

Regras:

- ausencia de runtime = `blocked`, nao falha da aplicacao
- teste nao executado = `not_run`/`blocked`, nao `passed`
- erro do projeto = `failed`
- erro de infraestrutura = `blocked`
- resultado ambíguo = `unknown`
- onboarding concluido sem implementacao = `completed`

Nunca omitir stderr, exit code, versao ou limitacao.

## 8. Revisao independente e Gate de Cyber Security

Para mudanca de codigo:

- especialista implementa (com vetting previo na Porta 1 caso proponha nova dependencia externa)
- **`review-specialist`** (`read_only`) verifica diff, aderencia a spec, contratos e qualidade
- **`security-specialist`** (`read_only`, **Shift-Right em paralelo ao `review-specialist`**) audita caminhos de ataque exploraveis, bordas de auth/tenant, defaults fail-open e diffs de manifestos/lockfiles/CI sempre que qualquer gatilho de risco de `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md` estiver presente (dispensavel apenas em alteracoes estritamente cosmeticas/docs internas com justificativa registrada em `LOG.md`)
- QA verifica testes
- Orchestrator coordena sem substituir especialistas e sem poder de perdoar findings de seguranca
- especialistas estrategicos (`architecture-specialist`, `engineering-specialist`, `backlog-specialist`, `review-specialist`) exercem postura **Challenger** (questionam versoes, riscos e escolhas antigas sem alterar nada sem aprovacao)
- findings bloqueantes (`CRITICAL`/`HIGH` de review ou de cyber security) impedem encerramento e exigem correcao + teste de regressao (ou aceite explicito de risco residual pelo dono do produto / operador gravado em `.harness/SECURITY-BASELINE.md`); `MEDIUM` e corrigido antes de fechar por padrao; `LOW` e registrado em `.harness/TECH-DEBT.md` com `low_debt_cap: 10` (ver `27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md`)
- nenhuma entrega em `work_mode: delivery` faz commit ou push direto em `main`: usar `feat/us-XX-<slug>` (a partir de `main`) -> `homolog` -> `gmud/<id>-<slug>` via `cherry-pick`, validado por `verify-git-gate.mjs` e `verify-delivery-gate.mjs`

Somente quando aplicavel: arquitetura autoriza fronteiras, o Dono do Produto / Operador autoriza
reopening reservado, homologacao externa autoriza release e producao permanece
fora do scope normal do agente.

## 9. Estados finais

Um run termina em `completed`, `failed`, `blocked`, `needs_input` ou
`waiting_for_request`.

Nenhuma feature nova deve ser criada por inferencia. Entrega exige pedido
explicito, baseline aprovado, arquitetura compativel, test-first, testes,
review independente e gate apropriado.

## 10. Criterio de operacionalizacao

O sistema esta apto quando possui identificacao explicita do workspace, runner
local persistente, schemas de run/checkpoint/evidence, discovery agnostico,
instalacoes opt-in e pinned, write scope isolado, memoria local duravel,
review independente e promocao explicitamente revisada.
