# 28 — Local Runtime, E2E Test Pyramid & Operator-First Handoff (`v1.1.0`)

**Responsável pelo produto:** Lucas de Lima *(autoridade do Blueprint; em projetos-alvo, a autoridade é o **Dono do Produto / Operador**)*  
**Estado:** especificação canônica aprovada no Blueprint (`v1.1.0-blueprint`), pronta para futura propagação ao repositório executável `portable-engineering-harness`.  
**Motivação:** validação real em projeto-alvo (`US-01`..`US-10`) onde o MVP foi declarado concluído apenas com testes unitários em memória, sem ambiente local (Docker/containers), sem testes de integração/E2E, sugerindo deploy em nuvem antes de rodar localmente e sem um handoff pronto para inspeção humana.

---

> **Nota de terminologia:** Este documento adiciona um **protocolo e gate transversal** (`v1.1.0`) — **não cria um novo pilar**. Os **6 pilares** (`product`, `architecture`, `engineering`, `security` / Cyber Security, `backlog`, `development`) permanecem inalterados.

## 1. Princípio Fundamental: Servir o Operador Primeiro

O Harness não existe apenas para passar nos próprios testes unitários e acumular hashes de commit. Ele atua como um **time de engenharia empenhado em servir o Operador**, entregando:
1. **Ambiente local funcional** (quando tecnicamente viável para a stack), com execução e validação antes de qualquer deploy em nuvem.
2. **Pirâmide de testes completa** (`unit` → `integration` → `e2e`).
3. **Handoff pronto para inspeção humana** (*Operator Inspection Handoff*), com URLs locais, status de serviços, comandos prontos (`curl` / Bruno / Postman) e resultados de E2E/Playwright.
4. **Honestidade técnica** quando a stack não permitir execução local trivial (ex.: COBOL/mainframe, SAP S/4HANA, ERP legado proprietário).

---

## 2. Níveis Honestos de Viabilidade (`local_runtime_mode`)

Definidos em `ARCHITECTURE.md` / `PROFILE.md` durante Arquitetura & Engenharia (antes do Backlog) e aprovados pelo Operador:

| Modo | Significado | Exigência mínima |
|---|---|---|
| **`full_local`** | Stack inteira sobe localmente (ex.: 1 comando `docker compose up`) com testes de integração e E2E automatizados. | Container/runtime local + banco/emuladores reais + E2E automatizado. |
| **`partial_local`** | Parte sobe localmente (ex.: API + banco) e o restante usa mock/emulador ou sandbox externo. | Subir tudo que for viável localmente + documentar o que depende de sandbox/mock. |
| **`external_sandbox`** | Não roda localmente (ex.: SAP S/4HANA, COBOL/mainframe, serviços SaaS fechados). | Validar contra ambiente sandbox/QA remoto ou testes de contrato explícitos. |
| **`not_feasible`** | Sem runtime automatizado viável no momento. | Justificativa explícita, alternativa de verificação (ex.: checklist manual + evidência) e aceite do Operador. |

> **Regra de honestidade:** o Harness **nunca** deve fingir que testou localmente nem entrar em loop tentando containerizar uma stack inviável. Deve classificar o modo corretamente, explicar o porquê e propor a melhor alternativa honesta.

---

## 3. Catálogo de Ferramentas Preferenciais (Adaptativo por Stack)

Defaults recomendados — **não obrigatórios**. `architecture-specialist` e `engineering-specialist` escolhem a melhor ferramenta para a stack real do projeto:

| Categoria | Defaults preferenciais | Alternativas comuns |
|---|---|---|
| **Ambiente local** | Docker Compose | Podman, Dev Containers, runtime nativo documentado |
| **Frontend / E2E** | Playwright | Cypress, Appium / Maestro (mobile), testes de componente |
| **API / Contratos** | `curl` + OpenAPI/Swagger | Coleção Bruno / Postman / Insomnia, `grpcurl` |
| **Banco & Dependências** | Container real / Testcontainers | MinIO (emulando S3/R2), Mailpit (SMTP), Redis, etc. |

---

## 4. Responsabilidades dos Especialistas Existentes & Gates

1. **`architecture-specialist` & `engineering-specialist` (Shift-Left):**
   - Registrar obrigatoriamente a seção **`Local Runtime & Test Topology`** em `ARCHITECTURE.md` / `PROFILE.md`, definindo `local_runtime_mode`, ferramentas escolhidas e estratégia `unit` → `integration` → `e2e`.
2. **`backlog-specialist`:**
   - Incluir cedo no backlog (logo após o scaffold) a story de **Infraestrutura Local & Walking Skeleton** (ex.: `Dockerfile`, `docker-compose.yml`, migrations reais, emuladores locais e `/healthz`).
   - **Proibido** priorizar deploy em nuvem antes de existir execução e validação local (quando `local_runtime_mode` for `full_local` ou `partial_local`).
3. **`challenger-specialist`:**
   - Cobrar explicitamente no fim de Arquitetura/Engenharia/Backlog:
     - *Onde está o ambiente local (1 comando)?*
     - *Como os fluxos críticos serão provados ponta a ponta (ex.: RLS real no Postgres, storage S3/MinIO, UI no Playwright)?*
     - *O plano está pronto para o Operador inspecionar?*
4. **Gate Determinístico de Fechamento de Épico / MVP (`verify-delivery-gate.mjs --mvp-close`):**
   - Falha fechado (`exit 1`) ao tentar declarar Épico ou MVP concluído sem os campos obrigatórios no log/manifesto:
     - `local_runtime_mode:` (`full_local` | `partial_local` | `external_sandbox` | `not_feasible`)
     - `integration_tests:` (`pass` | `not_applicable (reason: ...)` | `deferred_by_operator (reason: ...)`)
     - `e2e_tests:` (`pass` | `not_applicable (reason: ...)` | `deferred_by_operator (reason: ...)`)
     - `operator_handoff:` (`provided` | `not_applicable (reason: ...)`)

---

## 5. Protocolo de Entrega ao Operador (*Operator Inspection Handoff*)

Sempre que concluir uma story com superfície executável/visível (API, banco, frontend, E2E) ou fechar um Épico/MVP, o Orchestrator deve encerrar com um resumo objetivo e pronto para validação humana:

- **Frontend** *(quando houver UI)*: URL local (`http://localhost:...`), o que mudou em relação ao último pedido, status do E2E/Playwright e sugestões ou pontos de atenção.
- **Backend / API** *(quando houver)*: URL local + status de `/healthz`, conexão com banco, exemplo pronto de `curl` (e referência ao spec/collection para uso em **Bruno / Postman / Insomnia**).
- **Banco & Serviços Locais** *(quando houver)*: status dos containers (`docker compose`), migrations aplicadas, RLS/emuladores de pé e portas expostas.
- **Dificuldades & Próximo Passo**: obstáculos encontrados, limitações conhecidas e pergunta direta: *“Está do seu agrado ou quer ajustar algo antes de seguir?”*

---

## 6. Roteiro de Propagação Futura para `portable-engineering-harness` (`v1.1.0`)

*(Não propagar até autorização explícita do Operador.)*

1. Atualizar `docs/bootstrap/CORE_PROTOCOL.md` (Seção 6: *Local Runtime, Test Pyramid & Operator-First Handoff*).
2. Atualizar `config/roles-catalog.v1.json` e `src/application/role-registry.mjs` (`architecture-specialist`, `engineering-specialist`, `backlog-specialist`, `challenger-specialist`).
3. Estender `src/adapters/local/verify-delivery-gate.mjs` com `--mvp-close` / `--epic-close` validando `local_runtime_mode`, `integration_tests`, `e2e_tests` e `operator_handoff`.
4. Adicionar testes automatizados cobrindo bloqueio de MVP unit-only e aprovação com evidência E2E ou exceção `not_feasible`.
