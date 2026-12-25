# 16 — Pilares, agentes especialistas e pipelines adaptáveis

**Responsável pelo produto:** Lucas de Lima *(autoridade do Blueprint; em projetos-alvo, a autoridade é o **dono do produto / operador**)*  
**Estado:** estrutura dos seis pilares confirmada (5 pilares sequenciais de construção + 6º pilar transversal de Cyber Security); composição abaixo é um modelo inicial, ajustável ao problema  
**Decisões de autoridade:** `13_LUCAS_PRODUCT_VISION_AND_DECISIONS.md` e `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`

## 1. Conceitos que não devem ser confundidos

- **Pilar:** domínio de responsabilidade do ciclo principal: produto, arquitetura, engenharia, cyber security (transversal / governança contínua), gestão de backlog ou desenvolvimento.
- **Agente:** executor especialista com instruções e entregáveis próprios. Um pilar pode reunir vários agentes; a quantidade varia por problema.
- **Etapa:** unidade de trabalho e transição verificável. Pode invocar um ou mais agentes ou uma operação determinística.
- **Pipeline:** composição declarada de etapas, gates, dependências, rotas de exceção e resultados. Pode cruzar pilares.
- **Instância de pipeline:** execução concreta, congelada para rastreabilidade, que aponta para uma definição em determinada versão.

Os seis pilares permanecem reconhecíveis, mas não exigem que toda solicitação passe por todos os agentes ou por todos os pilares. O **Orchestrator** escolhe a composição proporcional ao problema (respeitando os gatilhos obrigatórios de risco do pilar de Cyber Security definidos em `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`), registrando por que etapas foram incluídas, reutilizadas ou dispensadas.

## 2. Hierarquia e direito de decisão

```text
Dono do Produto / Operador (autoridade final de produto, risco residual de segurança e aprovação arquitetural)
└── Orchestrator (gestão, composição e coordenação)
    ├── Pilar de Produto
    ├── Pilar de Arquitetura
    ├── Pilar de Engenharia
    ├── Pilar de Cyber Security (6º Pilar Transversal — Shift-Left & Shift-Right, read_only com veto)
    ├── Pilar de Gestão de Backlog
    └── Pilar de Desenvolvimento
```

Esta árvore descreve escalonamento e coordenação, não significa que todo trabalho precise ser executado em série. O fluxo de autoridade para dúvida técnica é desenvolvimento → engenharia → arquitetura. Uma dúvida sobre escopo/tarefa segue ao agente de backlog responsável; uma dúvida sobre valor, problema, visão, público, roadmap ou métrica segue ao pilar de **Produto**; uma vulnerabilidade, falha de cadeia de suprimentos (dependências externas) ou risco de abuso/exposição é auditada pelo pilar de **Cyber Security** (`security-specialist`), que bloqueia findings `CRITICAL`/`HIGH` e escala conflitos estruturais para Arquitetura ou aceite explícito de risco residual exclusivamente ao dono do produto / operador. Se arquitetura, cyber security ou produto detectar problema grave sem solução responsável, para e consulta o dono do produto / operador. A alteração da arquitetura aprovada requer evidências e proposta de solução do arquiteto e autorização explícita do operador.

O **Orchestrator** resolve ordem, capacidade e comunicação. Ele não substitui o parecer dos pilares (nem assume o papel de `product-specialist` ou de qualquer outro especialista) e não se apropria das decisões reservadas ao dono do produto / operador.

## 3. Catálogo inicial de responsabilidades

Os nomes abaixo são categorias de especialidade, não uma lista fechada de agentes que precisam ser criados para todo projeto.

| Pilar | Agentes/capacidades candidatas | Saída típica |
|---|---|---|
| Produto | `product-specialist` (Product Manager / descoberta de produto; presente do Pass 0 ao pós-lançamento) | `PRODUCT-BRIEF.md` (opcionalmente evoluído para PRD), análise competitiva, roadmap, plano de sprint, síntese de pesquisa, revisão de métricas e comunicação com stakeholders |
| Arquitetura | Analista do problema/domínio; arquiteto de solução; arquiteto de qualidade e segurança; revisor de alternativas; registrador de decisões | Problema e restrições, opções limitadas com critérios/prós/contras/alertas, arquitetura aprovada e baseline, decisões e riscos |
| Engenharia | Engenharia de plataforma/runtime; backend/API; frontend; dados/banco; integração; confiabilidade/observabilidade; infraestrutura/DevOps | Desenhos técnicos derivados, contratos, modelos, plano de execução, análise de impacto e questões escaladas |
| Cyber Security *(6º Pilar Transversal)* | `security-specialist` (`read_only`, adversarial / Red Team / AppSec / Supply Chain Auditor; atua em dupla entrada: Shift-Left após Arquitetura/Engenharia e Shift-Right em paralelo ao `review-specialist`) | `.harness/SECURITY-BASELINE.md` (classificação de dados/LGPD, modelo de ameaças STRIDE + abuso de negócio, vetting de dependências open-source e invariantes `AC-SEC-*` para o Backlog) + auditoria adversarial de diff/borda/release com poder de veto sobre `CRITICAL`/`HIGH` |
| Gestão de backlog | Gestor de backlog; decompositor e dependências; responsável por critérios de aceite | Épicos, features, histórias, tarefas, dependências, critérios testáveis (incluindo `AC-SEC-*` do `SECURITY-BASELINE.md`) e ordem proposta |
| Desenvolvimento | Implementador por área; especialista de testes; QA; revisor independente; integração/E2E; homologação; preparação de release | Alteração implementada, testes, revisão, evidência de homologação e pacote de prontidão para mudança |

### Skills sob demanda do Pilar de Produto (`product-specialist`)

As skills são carregadas sob demanda conforme a etapa (sem inchar o contexto):

- **Entrevista em rodadas (transversal):** `grill-me` (`mattpocock/skills`)
- **Começo (Pass 0 — Ideação):** `product-brainstorming` + `write-spec` (`anthropics/knowledge-work-plugins`)
- **Análise de mercado (sob demanda):** `competitive-brief` (`anthropics/knowledge-work-plugins`)
- **Meio (durante o desenvolvimento):** `roadmap-management` + `sprint-planning` (`anthropics/knowledge-work-plugins`)
- **Fim / Produto no ar:** `metrics-review` + `user-research-synthesis` + `stakeholder-comms` (`anthropics/knowledge-work-plugins`)
- **Gate de desafio (`challenger-specialist`):** critica o pacote consolidado de Produto usando critérios de **anti-goals** e **MVP vs. versão ideal** (inspirados no `product-lens` da ECC, sem duplicar skill).

O Harness pode informar ao usuário em linguagem simples quando uma skill não se aplica ainda (por exemplo, `metrics-review` antes do produto estar no ar), mantendo-a disponível para quando fizer sentido.

### Skills sob demanda do 6º Pilar Transversal — Cyber Security (`security-specialist`)

Combinando o melhor de `affaan-m/ECC` (`MIT`), `trailofbits/skills` (`CC-BY-SA-4.0`, com atribuição preservada) e `mattpocock/skills` (`MIT`), carregadas sob demanda conforme a etapa e superfície (ver contrato completo em `26_CYBER_SECURITY_PILLAR_AND_EXECUTION_PLAN.md`):

- **Shift-Left (Threat Modeling, Design & Defaults pós-Arquitetura/Engenharia):** `security-review` (`ecc`), `grill-with-docs` (`matt-pocock`), `sharp-edges` (`trailofbits`) e `insecure-defaults` (`trailofbits`).
- **Shift-Right (Adversarial Diff & Exploit Path em paralelo ao Code Review):** `differential-review` (`trailofbits`), `security-bounty-hunter` (`ecc`) e `security-review` (`ecc`).
- **Dependências Externas / Open-Source Supply Chain (3 Portas — pré-adoção, onboarding e diff de lockfile/CI):** `supply-chain-risk-auditor` (`trailofbits`).
- **Superfícies sob demanda:** `web-perimeter-owasp-2025-audit` (`ecc`, borda/CDN/CORS/headers), `cloud-infrastructure-security` (`ecc`, Cloud/IAM/CI-CD/OIDC), `production-audit` (`ecc`, pré-homologação/release) e `agent-security-hardening` (`ecc`, quando o projeto-alvo possuir LLMs/RAG/MCP/agentes).
- **Separação com `challenger-specialist`:** O `challenger-specialist` foca em escopo/anti-goals (Produto), simplicidade/padrões (Arquitetura) e atualidade/compatibilidade de stack (Engenharia), enquanto o `security-specialist` concentra 100% da bateria adversarial de Cyber Security e Supply Chain.

O usuário pode aprovar especialidades e limites específicos por projeto. Agentes de revisão e QA devem, quando viável, receber evidência independente da execução original; aprovação não deve ser mera repetição do relatório do implementador.

## 4. Contrato de papel de agente

Cada papel tem manifesto com `role_id`, nome, pilar, versão, missão, responsabilidades, exclusões/autoridade, gatilhos de invocação, entradas obrigatórias, formato de saída, fontes autorizadas, ferramentas permitidas, escopo de escrita, regras de evidência, critérios de conclusão e caminhos de escalonamento.

Um agente deve declarar incerteza. Deve separar `observed`, `inferred`, `proposed` e `human_confirmed`; referenciar caminhos/linhas, comandos, testes, versões e datas quando aplicável. Se não consegue cumprir o contrato, retorna `needs_input` ou `blocked` com motivo, evidência coletada e pergunta concisa. Não completa por suposição silenciosa.

## 5. Contrato da etapa de pipeline

Campos mínimos propostos para uma etapa:

```yaml
stage_id: develop.feature
version: 1
pillar: development
purpose: Implementar a unidade de escopo aprovada com desenvolvimento guiado por testes.
depends_on: [engineering.design-approved, backlog.scope-approved]
agent_roles: [developer, test-specialist]
inputs: [approved_scope, engineering_contract, architecture_baseline_ref]
outputs: [change_set, test_report, evidence_index]
write_scope: [assigned_worktree]
completion_policy: all_required_outputs_present_and_verified
on_needs_input: pause_and_route
on_failure: preserve_attempt_and_escalate
retry_policy: bounded_with_new_attempt_record
```

O YAML é ilustrativo; schema formal deve ser versionado. Uma etapa inclui responsável pelo gate, evidência necessária, efeitos colaterais, timeout e política de repetição. Uma pipeline não pode apagar evidências nem enfraquecer invariantes de produto.

## 6. Pipelines estáveis, de projeto e temporárias

1. **Padrão upstream:** composição genérica revisada e versionada junto ao Harness.
2. **Reutilizável do projeto:** particularidade aprovada para domínio, cliente ou stack; vive na especialização do projeto.
3. **Temporária:** criada pelo mestre para uma solicitação/execução. Pode ser eliminada como definição ativa após o uso, mas a instância, a versão, os passos e os resultados permanecem auditáveis.
4. **Derivada:** cópia de um template com mudanças registradas; mantém origem e diferença.

Promover pipeline temporária exige evidência de reutilização, revisão de segurança/autoridade, entradas/saídas genéricas, ausência de dados sensíveis no template e aprovação conforme governança do projeto. O mestre pode criar e usar uma pipeline nova dentro das invariantes; não pode promover silenciosamente padrões específicos para o upstream.

## 7. Validação e invariantes da pipeline

Antes da execução, conferir: IDs únicos; referências e dependências existentes; ciclo no grafo de etapas; entradas produzidas antes do consumo; agente/adapter suportado; permissões suficientes e não excessivas; destinos de escrita sem disputa; gates de aprovação; tratamento de erro/retry; condição de parada; pontos de HITL; efeitos externos declarados; fronteira de homologação/GMUD/produção; proveniência da definição.

Uma definição com ciclo não intencional, autoridade incompatível, ausência de saída, etapa sem executor ou caminho de produção deve ser rejeitada. O mestre registra validação e o motivo. Uma etapa reprovada não é contornada removendo-a dinamicamente; é necessário criar uma nova versão ou uma rota segura autorizada.

## 8. Finalização e limites

- Arquitetura: pipeline de arquitetura encerra quando o Dono do Produto / Operador seleciona uma alternativa; os artefatos resultantes viram baseline versionado.
- Backlog: encerra com hierarquia e relações de escopo entregues (incluindo critérios `AC-SEC-*`).
- Desenvolvimento: encerra no escopo limitado acordado (épico, feature ou história em branch `feat/us-XX-*` → `homolog`, nunca direto em `main`), com QA, Shift-Right paralelo (`review-specialist` + `security-specialist`, política `CRITICAL`/`HIGH`/`MEDIUM`/`LOW` de `27_HARDENING_GOVERNANCE_AND_EVOLUTION_v0_7_TO_v1_0.md`), `verify-delivery-gate.mjs` e prontidão para homologação; o Orchestrator espera o Operador selecionar o próximo escopo ou autorizar GMUD via `cherry-pick`.
- Pipeline mestre: instala/analisa, aplica o tier proporcional (`T0`/`T1`/`T2`) e para no resultado solicitado. Um legado sem solicitação de mudança pode encerrar após baseline `as-is`.
- Todas: podem parar para HITL quando a intenção do produto não estiver clara ou quando uma decisão reservada não puder ser tomada pelo Harness.

## 9. Regra de custo e esforço proporcional

O arquiteto e o mestre primeiro caracterizam escala, qualidade, restrições, contexto e risco. Exploram um conjunto de opções plausíveis para o caso, sem uma obrigação de enumerar padrões irrelevantes. Devem declarar critérios de busca e explicar por que uma alternativa simples é suficiente ou por que maior sofisticação se justifica. Complexidade da análise cresce com incerteza, risco e impacto, não com a extensão de um catálogo de arquiteturas.

## 10. Questões abertas que não impedem este contrato

- Esquema executável final e tecnologia de validação.
- Nomes, cardinalidade e instruções concretas de cada especialista.
- Quantidade de concorrência e regras específicas de isolamento por executor.
- Critérios quantitativos de “alto risco” e de promoção para pipeline upstream.

Essas escolhas devem ser fechadas nas sessões de runtime, segurança e critérios de aceite, sem alterar a existência dos seis pilares ou o requisito de agentes delegáveis.
