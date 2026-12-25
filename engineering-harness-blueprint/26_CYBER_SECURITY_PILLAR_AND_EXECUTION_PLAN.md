# 26 — 6º Pilar Transversal: Cyber Security, Supply Chain e Plano de Execução

**Responsável pelo produto:** Lucas de Lima *(autoridade do Blueprint; em projetos-alvo, a autoridade é o **dono do produto / operador**)*  
**Estado:** decisão de arquitetura e especificação canônica aprovadas no Blueprint (`v0.4.0-blueprint`); pronto para propagação ao repositório executável `portable-engineering-harness`  
**Documentos relacionados:** `03_E2E_PIPELINE.md`, `04_AI_FIRST_ONBOARDING.md`, `05_COMPONENT_INTEGRATION_CATALOG.md`, `06_CONTRACTS_AND_ARTIFACTS.md`, `16_PILARES_AGENTES_E_PIPELINES.md`, `20_POLITICA_DE_SEGURANCA_PORTABILIDADE_E_DEPENDENCIAS.md`, `25_VALIDACAO_AUTONOMA_DE_PROJETOS.md`, `references/SOURCE_CATALOG.md`

---

## 1. Visão e Decisão Arquitetural (Opção A3 Confirmada)

A segurança da aplicação-alvo (**Application Security, Threat Modeling, Software Supply Chain, Infra/Edge e AI/Agentic Security**) passa a ser uma disciplina de **primeira classe** no Portable Engineering Harness através do **6º Pilar — Cyber Security (`security`)**, operado pelo agente especialista **`security-specialist`**.

Diferente dos 5 pilares de construção sequencial (`Produto`, `Arquitetura`, `Engenharia`, `Gestão de Backlog`, `Desenvolvimento`), **Cyber Security é um pilar transversal de governança contínua** com **dupla entrada obrigatória (Shift-Left + Shift-Right)** e **escopo estritamente `read_only` sobre o código da aplicação**:

1. **Não edita código silenciosamente:** O `security-specialist` atua como **Red Team / AppSec / Supply Chain Auditor** implacável ("sem dó nem piedade"). Ele ataca a proposta ou o diff, aponta o caminho de ataque real, exige mitigação verificável e possui **poder formal de veto/bloqueio** sobre findings `CRITICAL` e `HIGH`.
2. **Separação cognitiva limpa com o `challenger-specialist`:**
   - **`challenger-specialist` (`cross_cutting`, `read_only`):** Foca em **mérito de produto (anti-goals, MVP vs. futuro)**, **arquitetura (over-engineering, acoplamento, alternativas simples)** e **engenharia (versões defasadas doc vs. runtime local, compatibilidade e modernização)**. Deixa de carregar a responsabilidade primária de AppSec profundo (removendo `agent-security-hardening` do seu bundle padrão para evitar diluição cognitiva).
   - **`security-specialist` (`security`, `read_only`):** Assume 100% da lente adversarial de **Cyber Security**: fronteiras de confiança, classificação de dados/LGPD, abuso de lógica de negócio, AuthN/AuthZ/RLS, criptografia, injeção, SSRF, BOLA/IDOR, defaults *fail-open*, libraries externas/Supply Chain, borda/CDN/Cloud/CI e riscos de IA/LLMs/MCP.
3. **Filtro anti-ruído obrigatório (Evidência > Teoria):** Ser implacável não significa travar entregas com alertas genéricos copiados de cartilhas. Todo finding bloqueante (`CRITICAL` ou `HIGH`) deve demonstrar:
   - **Fonte controlada ou vetor plausível** (`source` / ator / fronteira alcançável);
   - **Caminho até o impacto** (`sink` / `arquivo:linha`, contrato arquitetural ou manifesto/lockfile afetado);
   - **Cenário concreto de exploração ou abuso** + **critério verificável de remediação** (preferencialmente testável via TDD).

---

## 2. Ancoragem no Estado da Arte (2025–2026) e Regra "Live Advisory"

O contrato do `security-specialist` não depende do operador humano dominar Cyber Security; o próprio especialista embute os três referenciais mais atuais da indústria:

### 2.1 OWASP Top 10:2025 (Web, APIs e Sistemas Distribuídos)
- **A01:2025 — Broken Access Control** *(inclui SSRF + BOLA/IDOR + isolamento multi-tenant / Row- & Column-Level Security)*;
- **A02:2025 — Security Misconfiguration** *(headers, CORS refletido com credenciais, exposição de `/.git/HEAD`, source maps, buckets/bancos públicos)*;
- **A03:2025 — Software Supply Chain Failures** *(libraries open-source vulneráveis/abandonadas, scripts de install maliciosos, falta de lockfile, CI actions sem pin de SHA)*;
- **A04:2025 — Cryptographic Failures** *(hashing fraco de senha, JWT sem validação estrita de algoritmo/segredo/expiração, segredos hardcoded, falta de TLS/HSTS)*;
- **A05:2025 — Injection** *(SQL/NoSQL/Command/Template injection, XSS/CSP fraca)*;
- **A06:2025 — Insecure Design** *(abuso de lógica de negócio, race conditions em votos/saldos/estoque, ausência de idempotência ou rate limiting em fluxos caros/sensíveis)*;
- **A07:2025 — Authentication Failures** *(armazenamento inseguro de sessão/tokens, ausência de rotação/revogação, brute-force/credential stuffing)*;
- **A08:2025 — Software or Data Integrity Failures** *(desserialização insegura, webhooks sem verificação criptográfica de assinatura + proteção de replay, falta de SRI)*;
- **A09:2025 — Security Logging and Alerting Failures** *(falta de trilha de auditoria para eventos críticos ou vazamento de segredos/PII em logs e traces)*;
- **A10:2025 — Mishandling of Exceptional Conditions** *(sistemas que falham abertos / `fail-open`, vazam stack traces internos para o cliente ou sofrem exaustão de memória/CPU/payload sem `MaxBytesReader`/limites rígidos)*.

### 2.2 OWASP Top 10 for LLM & Agentic Applications (2026 Edition — Condicional à Superfície)
Ativado obrigatoriamente sempre que o projeto-alvo integrar LLMs, RAG, embeddings, MCP servers, tool-calling ou agentes autônomos:
- **LLM01 / ASI01:** Prompt Injection (direto e indireto via documentos/web/banco) & *Agent Goal Hijack*;
- **LLM02 / LLM08:** Sensitive Information Disclosure & *Hidden Context Exposure* (vazamento de system prompts, estado interno ou documentos de outros tenants no RAG);
- **LLM03 / ASI02 / ASI03:** *Excessive Agency*, *Tool Misuse* e *Identity/Privilege Abuse* (agentes herdando credenciais de admin/service-role sem escopo por usuário);
- **LLM04 / ASI04:** *AI & Agentic Supply Chain* (modelos, plugins, MCPs externos ou skills não pinadas);
- **LLM06:** *Unbounded Consumption / Denial of Wallet* (ausência de cota, rate limit por usuário e teto de tokens/custo em rotas que chamam APIs pagas de IA ou mídia);
- **ASI05 / ASI06 / ASI07:** *Unexpected Code Execution (RCE)*, *Memory & Context Poisoning* e *Insecure Inter-Agent Communication*.

### 2.3 Regra de Verificação Antenada (*Live Advisory & Tooling Rule*)
Como o treino estático de qualquer LLM possui data de corte:
1. Sempre que o projeto possuir manifestos/lockfiles, o `security-specialist` (ou o runner determinístico local sob sua recomendação) deve priorizar **ferramentas locais determinísticas de advisory** quando disponíveis no ambiente (`npm audit`, `pnpm audit`, `govulncheck`, `pip-audit`, `cargo audit`, `dotnet list package --vulnerable`, `osv-scanner`, `semgrep`).
2. Quando o executor suportar busca web / consulta externa autorizada pela política do projeto (Nível C de `20_POLITICA_DE_SEGURANCA_PORTABILIDADE_E_DEPENDENCIAS.md`), o especialista deve verificar **CVEs, advisories recentes, status de manutenção e existência real do pacote** para bibliotecas críticas (auth, criptografia, parsers, frameworks web, SDKs).
3. Se o ambiente estiver offline e sem scanner local instalado, o relatório **nunca** deve afirmar "zero vulnerabilidades conhecidas"; deve registrar explicitamente `supply_chain_advisory_status: unverified_offline` com a lista exata de pacotes que precisam de varredura.

---

## 3. Operação em Dupla Entrada (Shift-Left + Shift-Right)

```mermaid
flowchart LR
  P0["Pilar 1: Produto<br/>(PRODUCT-BRIEF.md)"] --> P12["Pilares 2 & 3:<br/>Arquitetura + Engenharia"]
  P12 --> SEC_L["Pilar 6 (Shift-Left):<br/>security-specialist<br/>Threat Model & Supply Chain Vetting"]
  SEC_L --> BASE["SECURITY-BASELINE.md<br/>(CONFIRMED pelo Operador)"]
  BASE --> P4["Pilar 4: Backlog<br/>(Stories + Security ACs)"]
  P4 --> P5["Pilar 5: Desenvolvimento<br/>(TDD Red -> Green)"]
  P5 --> VER["Runner Determinístico<br/>(Build + Tests + Audit)"]
  VER --> PAR{"Revisão Paralela<br/>Independente (read_only)"}
  PAR --> REV["review-specialist<br/>(Qualidade, Spec, Arquitetura)"]
  PAR --> SEC_R["Pilar 6 (Shift-Right):<br/>security-specialist<br/>Adversarial Diff & Exploit Audit"]
  REV --> GATE{"0 Findings Bloqueantes?"}
  SEC_R --> GATE
  GATE -->|Não: CRITICAL/HIGH| P5
  GATE -->|Sim ou Risco Aceito pelo Operador| HOM["Convergência / Homologação / GMUD"]
```

### 3.1 Momento 1 — Shift-Left (Onboarding Pass 5, Re-análise Pré-Backlog e Mudanças Arquiteturais)
- **Quando roda:** Logo após `architecture-specialist` e `engineering-specialist` consolidarem suas propostas (e passarem pelo `challenger-specialist`), **antes** de travar o baseline como `CONFIRMED` e **antes** de o `backlog-specialist` gerar épicos/histórias para desenvolvimento.
- **O que faz:**
  1. Classifica os dados do sistema (`public`, `internal`, `confidential`, `regulated/PII/LGPD`).
  2. Mapeia superfícies expostas, atores/papéis e fronteiras de confiança (`source -> validator -> action/sink`).
  3. Executa **Threat Modeling proporcional (STRIDE + Abuso de Lógica de Negócio + Sharp Edges / Insecure Defaults)**.
  4. Audita a **Supply Chain inicial** (bibliotecas propostas pela Engenharia ou já existentes no repositório legado).
  5. Emite os **Requisitos e Invariantes Obrigatórios de Segurança** que o `backlog-specialist` é obrigado a transformar em **Critérios de Aceite (`AC-SEC-*`)** ou histórias dedicadas de fundação.
- **Saída canônica:** `.harness/SECURITY-BASELINE.md` (promovido a `CONFIRMED` após aprovação do dono do produto / operador).

### 3.2 Momento 2 — Shift-Right (Daily Delivery Protocol — Paralelo ao `review-specialist`)
- **Quando roda:** Após o `development-specialist` concluir a implementação TDD (Red → Green) e os testes passarem, executando **em paralelo** ao `review-specialist` (ambos `read_only`, em contextos frescos e independentes do implementador).
- **Política de gatilho proporcional ao risco (Risk-Based Trigger Matrix):**
  - **OBRIGATÓRIO (Hard Gate — o Orchestrator NÃO pode pular):** qualquer entrega que toque em:
    1. Autenticação, sessão, JWT, OAuth, MFA, RBAC/ABAC, permissões ou isolamento multi-tenant / RLS;
    2. Entrada externa controlada pelo usuário, formulários, APIs públicas/privadas, webhooks, parsers, serialização ou upload/download de arquivos;
    3. Banco de dados, queries SQL/NoSQL, migrations, grants ou políticas de acesso a dados;
    4. Lógica crítica de negócio sujeita a abuso financeiro, fraude, concorrência/race condition (pagamentos, saldos, votos, cupons, convites, filas) ou negação de serviço/carteira;
    5. Integrações externas, chamadas HTTP outbound (risco de SSRF), cloud storage, filas ou mensageria;
    6. **Adição, atualização ou remoção de qualquer dependência externa**, lockfile (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `go.sum`, `Cargo.lock`, `poetry.lock`, `requirements.txt`), `Dockerfile`, IaC ou workflow de CI/CD;
    7. Variáveis de ambiente, segredos, criptografia, cookies, CORS, CSP, headers HTTP, proxy/CDN ou tratamento global de erros/logging;
    8. Qualquer feature envolvendo LLMs, prompts, RAG, ferramentas MCP ou agentes.
  - **DISPENSÁVEL COM REGISTRO EXPLÍCITO:** alterações estritamente cosméticas de UI estática (CSS/copy sem dados dinâmicos), documentação interna ou refatoração local pura sem mudança de I/O, auth ou dependências. Quando dispensado, o `Orchestrator` **deve** registrar em `.harness/LOG.md` e no resumo da run: `security_gate: skipped (reason: <justificativa objetiva verificada contra o diff>)`. Omissão silenciosa é violação de protocolo.
- **Poder de Veto e Resolução:**
  - Findings `CRITICAL` ou `HIGH` retornam `status: changes_requested` (`blocking_security_findings`) → o pipeline **trava** antes da homologação e devolve ao `development-specialist` exigindo correção + **teste automatizado de regressão de segurança** (ex.: teste provando `403` em acesso cross-tenant, rejeição de payload acima do limite, falha de assinatura inválida).
  - O `Orchestrator` **jamais** pode fazer override ou aceitar risco de segurança por conta própria.
  - Caso um finding `HIGH`/`MEDIUM` seja uma limitação consciente de negócio/infraestrutura, somente o **Dono do Produto / Operador** pode aprovar exceção explícita, que fica gravada com data, justificativa e prazo/condição de revisão na seção `Accepted Residual Risks` do `.harness/SECURITY-BASELINE.md`.

---

## 4. Governança de Dependências Externas e Open-Source (3 Portas de Supply Chain)

Para eliminar ataques modernos à cadeia de suprimentos de software (OWASP A03:2025), toda biblioteca externa ou dependência open-source passa por **3 portas complementares**:

1. **Porta 1 — Pre-Adoption Vetting (Antes de instalar pacote novo na Engenharia/Dev):**
   - **Princípio Vanilla-First:** A biblioteca é realmente necessária ou a stdlib/stack já resolve com segurança em poucas linhas? (Exceção explícita: **nunca** implementar criptografia, parser de JWT/OAuth ou sanitizador HTML "na mão" — para esses domínios, exigir biblioteca padrão ouro amplamente auditada).
   - **Anti-Slopsquatting / Anti-Hallucination Check:** Verificar que o nome exato do pacote existe oficialmente e aponta para o repositório canônico verdadeiro (prevenindo pacotes alucinados por LLM registrados por atacantes).
   - **Saúde, Governança e Licença:** Verificar atividade/manutenção, risco de pacote abandonado ou *single-maintainer takeover*, compatibilidade de licença com o projeto (alertar licenças copyleft restritivas como `GPL`/`AGPL` quando incompatíveis) e peso da árvore transitiva.
   - **Install-Script Inspection:** Alertar ou bloquear pacotes com hooks de execução arbitrária na instalação (`preinstall`, `postinstall`, `install` scripts opacos, download de binários sem hash).
2. **Porta 2 — Baseline Audit no Onboarding / Re-análise (`Pass 5`):**
   - Inventariar manifestos existentes, exigir **lockfiles commitados** no Git, verificar pinagem de GitHub Actions/containers por SHA/digest e rodar/recomendar auditoria de CVEs conhecidas.
3. **Porta 3 — Differential Lockfile & CI Review (No Shift-Right por PR/Story):**
   - Qualquer diff em manifesto, lockfile, `Dockerfile` ou `.github/workflows/` aciona `supply-chain-risk-auditor` + `differential-review` no `security-specialist`.

---

## 5. Contrato do Artefato Canônico `.harness/SECURITY-BASELINE.md`

Todo projeto onboardado (greenfield ou legado) deve manter `.harness/SECURITY-BASELINE.md` versionado junto a `PROFILE.md` e `ARCHITECTURE.md` (e `PRODUCT-BRIEF.md` quando existir). Estrutura mínima obrigatória:

```markdown
# Security Baseline & Threat Model — <Project Name>

- **Status:** `OBSERVED` | `PROPOSED` | `CONFIRMED`
- **Last Verified Revision:** `<git-commit-or-pending>`
- **Updated At:** `<ISO-8601>`
- **Security Posture Tier:** `<standard | sensitive_pii_financial | high_assurance | ai_agentic>`

## 1. Data Classification & Privacy (LGPD / PII / Secrets)
- **Regulated / PII:** [dados pessoais, votos, documentos, saúde, finanças, retenção e base legal/minimização]
- **Confidential / Internal:** [regras internas, logs operacionais, metadados de tenants]
- **Secrets & Keys:** [variáveis exigidas apenas por nome — NUNCA valores — rotação e onde vivem]

## 2. Trust Boundaries & Entrypoints
- [Mapa conciso `Actor / External Source -> Entrypoint -> AuthN/AuthZ Boundary -> Data Store / External Sink`]

## 3. Threat Model (STRIDE + Business Logic Abuse + Sharp Edges)
| ID | Ameaça / Vetor de Abuso | Categoria (OWASP 2025 / ASI 2026) | Severidade | Mitigação Arquitetural / Engenharia Obrigatória | Status |
|---|---|---|---|---|---|
| TM-01 | Ex.: Acesso cross-tenant via ID manipulável (BOLA/IDOR) | A01:2025 | CRITICAL | Escopo por `tenant_id` extraído do token + RLS / filtro obrigatório no repositório + teste cross-tenant | REQUIRED |

## 4. External Dependencies & Supply Chain Policy
- **Lockfile & Pinning State:** [status do lockfile, CI actions, containers]
- **Advisory Scan Status:** `verified_clean` | `findings_recorded` | `unverified_offline` (com ferramenta/versão usada)
- **Approved Critical Libraries (Auth/Crypto/Parsers):** [lista enxuta justificada]

## 5. Mandatory Security Acceptance Criteria for Backlog (`AC-SEC-*`)
- [Lista de invariantes que o `backlog-specialist` DEVE injetar nas histórias correspondentes antes do desenvolvimento]

## 6. Accepted Residual Risks (Owner-Approved Only)
- [Vazio por padrão. Somente entradas explicitamente aprovadas pelo Dono do Produto / Operador com data, motivo e condição de revisão]
```

---

## 6. Arsenal Curado de Skills (`ECC` + `Trail of Bits` + `Matt Pocock`)

Para respeitar a política `one-canonical-skill-per-capability-no-duplicates` e **não inflar a janela de contexto**, o `security-specialist` possui um conjunto enxuto de skills carregadas **sob demanda por momento e superfície**:

| `skill_id` | Fonte | Licença | Momento / Gatilho de Carregamento | Papel Exato |
|---|---|---|---|---|
| `security-review` | `ecc` | `MIT` | **Core (Shift-Left & Shift-Right)** | Checklist e padrões práticos de AppSec: secrets, validação/uploads por magic bytes, SQLi, AuthN/AuthZ, RLS column-level, XSS/CSP, CSRF/Fetch Metadata, rate limit e logs |
| `grill-with-docs` | `matt-pocock` | `MIT` | **Shift-Left (Threat Modeling)** | Confrontar arquitetura/docs prometidos contra o repositório real e expor lacunas sem inventar fatos |
| `sharp-edges` | `trailofbits` | `CC-BY-SA-4.0` | **Shift-Left & API/Crypto Design** | Avaliar APIs, configs e escolhas criptográficas contra *footguns* (garantir *Pit of Success* / *Secure by Default*) |
| `insecure-defaults` | `trailofbits` | `CC-BY-SA-4.0` | **Shift-Left & Config/Env Audit** | Detectar configurações *fail-open*, segredos/fallbacks default perigosos e ausência de hard bounds (OWASP A02/A10:2025) |
| `differential-review` | `trailofbits` | `CC-BY-SA-4.0` | **Core Shift-Right (Code/PR Diff)** | Auditoria adversarial focada no diff, verificando checks removidos no Git, *blast radius* de callers e lacunas de testes |
| `security-bounty-hunter` | `ecc` | `MIT` | **Core Shift-Right (Exploit Path)** | Mentalidade Red Team: rastrear `user-controlled input -> sink` remotamente alcançável e descartar ruído teórico |
| `supply-chain-risk-auditor` | `trailofbits` | `CC-BY-SA-4.0` | **Sob demanda (Onboarding + Mudança de Deps/Lockfile)** | Auditar libraries open-source, OSV/CVEs por versão, scripts de install, abandono de upstream e risco de maintainer |
| `web-perimeter-owasp-2025-audit` | `ecc` | `MIT` | **Sob demanda (Web/API Edge, CORS, Headers, CDN)** | Auditoria passiva não-destrutiva de borda (OWASP 2025, cache poisoning isolado, exposição de `.git`/lockfiles, cookies/CSP/HSTS) |
| `cloud-infrastructure-security` | `ecc` | `MIT` | **Sob demanda (Cloud, Docker, IaC, CI/CD)** | IAM least privilege, OIDC no CI/CD, GitHub Actions pinadas por SHA, secrets manager/rotação, rede/backups *(nota: no upstream ECC vive em `skills/security-review/cloud-infrastructure-security.md` e deve ser empacotada como `.harness/skills/curated/cloud-infrastructure-security/SKILL.md`)* |
| `production-audit` | `ecc` | `MIT` | **Sob demanda (Pré-Homologação / Release Readiness)** | Prontidão para produção com evidência local: idempotência de webhooks, segurança de migrations/rollback e fronteiras de auth |
| `agent-security-hardening` | `ecc` | `MIT` | **Sob demanda (Projetos com IA / LLM / RAG / MCP / Agentes)** | Hardening de fronteiras onde dados não confiáveis viram ações de tool, filesystem, rede ou memória (OWASP LLM/Agentic 2026) |

> **Regra de Licenciamento e Atribuição (`trailofbits/skills` — `CC-BY-SA-4.0`):**  
> As 4 skills oriundas de `https://github.com/trailofbits/skills` (`sharp-edges`, `insecure-defaults`, `supply-chain-risk-auditor`, `differential-review`) permanecem como arquivos Markdown independentes sob `.harness/skills/curated/<skill_id>/SKILL.md` (mais eventuais arquivos `references/` internos da própria skill). Cada uma **deve** preservar os créditos explícitos à **Trail of Bits**, o link do repositório/commit de origem e a declaração `license: CC-BY-SA-4.0` no frontmatter e em `skills-registry.v1.json` (além de um `NOTICE.md` na pasta da skill ou em `.harness/skills/NOTICE.md`), garantindo conformidade integral com `CC-BY-SA-4.0` sem alterar a licença do código-fonte do Harness.

---

## 7. Protocolo de Re-entrada / Retro-Trigger (Projetos Já Onboardados ou Parados Pré-Backlog)

Quando um projeto-alvo já concluiu `Pass 0` (Produto) e `Arquitetura + Engenharia`, mas **ainda não abriu/concluiu o Backlog ou o Desenvolvimento** (ex.: projeto aguardando decomposição de histórias após upgrade do Harness para `v0.4.0`), o Harness define um fluxo limpo e determinístico de **Security Retro-Trigger**:

1. **Atualização da instância `.harness/` (via `portable-engineering-harness`):**
   - Como a adição do 6º Pilar inclui novo papel (`security-specialist`), novas skills curadas (`ECC` + `Trail of Bits`) e atualização do `AGENTS.md` / `AI_FIRST_BOOTSTRAP.md`, atualizar a pasta `.harness/` do projeto-alvo preservando **intactos** os artefatos canônicos já aprovados do projeto (`PRODUCT-BRIEF.md`, `PROFILE.md`, `ARCHITECTURE.md`, `GLOSSARY.md`, `CONVENTIONS.md`, `decisions/`, `MEMORY.md`, `LOG.md` e `runs/`).
2. **Acionamento na sessão do projeto-alvo:**
   - O operador informa ao `Orchestrator` do projeto-alvo para executar a **re-análise do 6º Pilar (Cyber Security Shift-Left)** sobre os baselines atuais antes de prosseguir para o Backlog.
3. **Execução pelo `Orchestrator` no alvo:**
   - Lê `PRODUCT-BRIEF.md`, `PROFILE.md`, `ARCHITECTURE.md` e `decisions/`;
   - Delega ao subagente real **`security-specialist`** (`read_only`) carregando `security-review`, `grill-with-docs`, `sharp-edges`, `insecure-defaults` (e `supply-chain-risk-auditor` / `cloud-infrastructure-security` / `agent-security-hardening` conforme a stack escolhida);
   - O `security-specialist` ataca a arquitetura e as escolhas de engenharia aprovadas:
     - Se encontrar **falha estrutural incompatível com a arquitetura aprovada**, aciona o fluxo formal de escalonamento para `architecture-specialist` → proposta com evidência → autorização explícita do **Dono do Produto / Operador** para ajuste pontual da baseline arquitetural;
     - Para todos os controles acopláveis à arquitetura vigente, gera a proposta de **`.harness/SECURITY-BASELINE.md`** com `TM-01..TM-N` e os critérios obrigatórios `AC-SEC-*`;
   - Após confirmação do operador, grava `.harness/SECURITY-BASELINE.md` como `CONFIRMED`, atualiza `MEMORY.md`/`LOG.md` e libera o **`backlog-specialist`** já alimentado pelo `SECURITY-BASELINE.md` para criar os épicos/cards com segurança embutida desde a `US-01`.

---

## 8. Plano de Execução Cirúrgico para o Agente Implementador (`portable-engineering-harness` → `v0.4.0`)

> **Instrução para o próximo agente executor:**  
> O Blueprint oficial já foi atualizado e validado. Sua missão é propagar esta especificação para o repositório executável **`portable-engineering-harness` (`harness_source`)**, seguindo rigorosamente a regra canônica (`Blueprint -> portable-engineering-harness -> target .harness/`), mantendo 100% dos testes existentes verdes e adicionando cobertura para o 6º Pilar. **Não modifique nenhum projeto-alvo durante a etapa de build do `portable-engineering-harness` sem autorização explícita do Dono do Produto / Operador.**

### Passo 1 — Sincronizar e Pinar Fontes de Skills (`ECC` + `Trail of Bits`)
1. Verificar o cache local em `<harness_source>/.harness-local/skills-sources/`:
   - `ecc` e `matt-pocock` já estão cacheados.
   - Clonar (shallow/pinned) `https://github.com/trailofbits/skills` em `.harness-local/skills-sources/trailofbits` e registrar o commit SHA exato, data de verificação e licença `CC-BY-SA-4.0`.
2. Inspecionar a estrutura exata das 4 skills no clone de `trailofbits/skills` (`plugins/sharp-edges`, `plugins/insecure-defaults`, `plugins/supply-chain-risk-auditor`, `plugins/differential-review` — confirmando os paths exatos das `SKILL.md` e eventuais subarquivos de referência necessários para que cada skill seja autossuficiente).
3. Copiar/empacotar todas as novas skills curadas para o payload distribuível do `portable-engineering-harness` (no diretório fonte que alimenta `.harness/skills/curated/<skill_id>/SKILL.md`), garantindo:
   - Do `ecc` (`MIT`): `security-review`, `security-bounty-hunter`, `web-perimeter-owasp-2025-audit`, `cloud-infrastructure-security` (extraída de `skills/security-review/cloud-infrastructure-security.md` com frontmatter padronizado), `production-audit`, além de manter `agent-security-hardening`.
   - Do `trailofbits` (`CC-BY-SA-4.0`): `sharp-edges`, `insecure-defaults`, `supply-chain-risk-auditor`, `differential-review`, acompanhadas de cabeçalho/frontmatter de atribuição e arquivo `NOTICE.md` com créditos à Trail of Bits e licença `CC-BY-SA-4.0`.

### Passo 2 — Atualizar Catálogos e Registro de Papéis no Código-Fonte
1. **`src/application/role-registry.mjs` (ou `.mts` conforme convenção dos módulos existentes — verificar imports e testes H2/H4 antes de alterar extensão):**
   - Adicionar `"security"` ao `allowedPillars` (junto com `"product"`, `"architecture"`, `"engineering"`, `"backlog"`, `"development"`, `"cross_cutting"` — **atenção:** aproveitar para garantir que `"product"` / `product-specialist` e a renomeação `orchestrator` com alias/compatibilidade nos testes H1–H8 estejam 100% alinhados entre `role-registry.mjs` e `config/roles-catalog.v1.json`, pois `role-registry.mjs` ainda tinha `master` sem `product` na lista `allowedPillars`!).
   - Registrar o papel **`security-specialist`**:
     - `pillar`: `"security"`
     - `writeScope`: `"read_only"`
     - `allowedCapabilities`: `["artifact.read", "code_structure.query", "cross_artifact.query", "project_memory.recall"]`
     - `outputContract`: `["security_baseline_or_audit", "attack_paths_and_supply_chain_risks", "blocking_security_findings"]`
     - `escalationPolicy`: `"Block promotion on CRITICAL/HIGH exploitable or supply-chain findings; escalate architectural security conflicts to architecture-specialist and residual-risk acceptance exclusively to the product owner / operator through the Orchestrator."`
   - Ajustar `challenger-specialist` para refletir a separação limpa com `security-specialist` (focando em escopo/anti-goals, arquitetura/complexidade e engenharia/modernização de stack, removendo `agent-security-hardening` de `challenger-specialist` para não duplicar com `security-specialist`).
   - Atualizar `review-specialist`: substituir `agent-security-hardening` por foco em qualidade de código, aderência à spec, manutenibilidade e contratos (`code-review`), operando em paralelo ao `security-specialist` nos gatilhos de risco (ou mantendo `security-review` apenas se útil, sem substituir a delegação obrigatória ao `security-specialist`). *Recomendação limpa:* deixar `review-specialist` com `code-review` + `change-impact` e deixar toda a bateria de segurança concentrada no `security-specialist`.
2. **`config/roles-catalog.v1.json`:**
   - Adicionar `security-specialist` com as 11 skills curadas mapeadas em `curated_skills` (documentando na `mission` o carregamento sob demanda Shift-Left vs. Shift-Right).
   - Atualizar `challenger-specialist` e `review-specialist` conforme acima.
3. **`config/skills-registry.v1.json`:**
   - Adicionar `trailofbits` (e confirmar `anthropic-pm`) no bloco `sources` com `repository`, `version`/`pinned_commit`, `license: "CC-BY-SA-4.0"` e `local_cache`.
   - Registrar todas as entradas em `curated_skills` com `skill_id`, `source`, `path`, `role_ids` exatos e `installed_path`.

### Passo 3 — Atualizar Bootstrap, Payload de Fase A e Guardrails
1. **`docs/bootstrap/AI_FIRST_BOOTSTRAP.md` e `src/application/ai-first-bootstrap.mjs`:**
   - Incluir o **6º Pilar Transversal — Cyber Security (`security-specialist`)** no Onboarding (Shift-Left após Arquitetura + Engenharia, gerando `.harness/SECURITY-BASELINE.md` antes do Backlog e antes de `onboarding_status: completed`).
   - Incluir a seção de **Security Retro-Trigger** para projetos já onboardados ou parados pré-Backlog.
   - Atualizar o template do `.harness/AGENTS.md` gerado no alvo (**Daily Delivery Protocol**) para exigir:
     - Leitura de `.harness/SECURITY-BASELINE.md` junto com `MEMORY.md`, `PROFILE.md` e `ARCHITECTURE.md`;
     - Vetting de dependências novas (Porta 1 — anti-slopsquatting, licença, manutenção, install scripts);
     - Execução paralela de `review-specialist` + `security-specialist` (Shift-Right) em todos os gatilhos objetivos de risco, travando a entrega em findings `CRITICAL`/`HIGH` (ou registrando justificativa auditável quando dispensado em tarefa puramente cosmética/docs).
2. **`scripts/verify-phase-a.mjs`:**
   - Validar que `roles-catalog.json` contém os **12 papéis** (`orchestrator` + 5 pilares de construção + `security-specialist` + 5 especialistas `cross_cutting`/`development`: `test-specialist`, `qa-specialist`, `review-specialist`, `release-readiness-specialist`, `challenger-specialist`) e que **100% dos arquivos `SKILL.md`** referenciados (incluindo as novas skills de `ecc` e `trailofbits`, mais o `NOTICE.md` de atribuição CC-BY-SA-4.0) existem fisicamente no payload instalado.

### Passo 4 — Testes, Regressão Completa e Evidência Durável
1. Atualizar/criar testes unitários e de contrato no `portable-engineering-harness` cobrindo:
   - Validação do pilar `"security"` e do papel `security-specialist` (`read_only`, capabilities, outputContract);
   - Presença física e integridade de todas as `SKILL.md` no `verify-phase-a.mjs` contra uma fixture temporária;
   - Presença do protocolo de `SECURITY-BASELINE.md` e do gate paralelo `review-specialist` + `security-specialist` no `AI_FIRST_BOOTSTRAP.md` / `ai-first-bootstrap.mjs`.
2. Rodar **toda a suíte de regressão existente** (`test-h1*` a `test-h8*` + `verify-phase-a.mjs`) garantindo zero quebras.
3. Sincronizar `harness-build.yaml` / `package.json` (bump para `0.4.0`), `MEMORY.md`, `LOG.md`, evidências de run e realizar commit limpo no `portable-engineering-harness` (e atualizar o checkpoint correspondente no Blueprint se necessário).

---

## 9. Critérios de Aceite da Implementação (Definition of Done para o Executor)

- [ ] `trailofbits/skills` clonado com commit SHA pinado e atribuição `CC-BY-SA-4.0` (`NOTICE.md` + frontmatter + `skills-registry.v1.json`).
- [ ] Todas as novas `SKILL.md` de segurança (`sharp-edges`, `insecure-defaults`, `supply-chain-risk-auditor`, `differential-review`, `security-review`, `security-bounty-hunter`, `web-perimeter-owasp-2025-audit`, `cloud-infrastructure-security`, `production-audit`, `agent-security-hardening`) fisicamente presentes e verificadas por `verify-phase-a.mjs` (`exit code 0`).
- [ ] `security-specialist` registrado no pilar `"security"` (`writeScope: "read_only"`) tanto em `src/application/role-registry.mjs` quanto em `config/roles-catalog.v1.json`, sem divergência entre código e catálogo JSON.
- [ ] `challenger-specialist` desonerado de AppSec profundo para manter foco cirúrgico em Produto/Arquitetura/Engenharia.
- [ ] `AI_FIRST_BOOTSTRAP.md` e `ai-first-bootstrap.mjs` exigem `.harness/SECURITY-BASELINE.md` no Shift-Left (pré-Backlog), vetting de Supply Chain em 3 portas, protocolo de *Retro-Trigger* e auditoria Shift-Right paralela ao `review-specialist` no Daily Delivery Protocol.
- [ ] 100% da suíte de regressão do `portable-engineering-harness` passando sem regressões e `MEMORY.md` + `LOG.md` sincronizados no commit `v0.4.0`.
