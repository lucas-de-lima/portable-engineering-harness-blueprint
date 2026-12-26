# 31 — Design-to-Code Visual Parity Loop (`v1.5.0`)

**Responsável pelo produto:** Lucas de Lima *(autoridade do Blueprint; em projetos-alvo, a autoridade é o **Dono do Produto / Operador**)*  
**Estado:** especificação canônica aprovada e publicada (`v1.5.0-blueprint`).  
> **Nota interna de validação:** **`EXPERIMENTAL — validação extensiva pendente.`** Esta capacidade ainda precisa ser testada incansavelmente em projetos reais, cobrindo **tanto referências em `HTML` quanto referências em imagem (`PNG`/`JPG`/`WebP`)**, antes de ser considerada `live_verified`.

> **Nota de terminologia:** Este documento **não cria um novo pilar**. Os **6 pilares** (`product`, `architecture`, `engineering`, `security`, `backlog`, `development`) permanecem inalterados. O loop visual reutiliza `development-specialist` e `review-specialist` (`fresh_adversarial`).

---

## 1. Contrato de Entrada (`.harness/design-refs/`)

- **Fase 1 (obrigatória):** o operador pode tanto **anexar/colar diretamente no chat** (e o Orquestrador salva e organiza automaticamente em `.harness/design-refs/<screen-slug>.(html|png|jpg|webp)`) quanto depositar manualmente os arquivos em `.harness/design-refs/`:
  - **Imagens:** `PNG`, `JPG` ou `WebP` (prints, mockups gerados por IA, exportações do Figma/Canva).
  - **Protótipos `HTML`:** arquivos HTML/CSS aprovados pelo operador (renderizados pelo próprio Playwright na mesma viewport do app real para comparação fiel).
- **Fase 2 (futura):** integrações diretas via API/MCP (Figma, Canva, etc.).

---

## 2. Fluxo do Loop (com Circuit-Breaker)

1. **`development-specialist`** implementa a tela conforme `.harness/design-refs/` e captura screenshots reais com Playwright (`desktop` + `mobile`).
2. **Diff numérico híbrido (superpoder do especialista):** quando aplicável, gera-se um score/overlay de diferenças visuais (ex.: `pixelmatch` / comparação de imagens) comparando a referência (ou o render Playwright do `HTML` de referência) com a tela real. O diff numérico é **evidência**, **nunca** juiz cego sozinho (evita falsos positivos por dados dinâmicos reais vs. texto placeholder).
3. **`review-specialist` (`fresh_adversarial`)** analisa **lado a lado** (referência × render real × overlay) nas 4 camadas:
   1. **Estrutura & Hierarquia** (seções, ordem, grid, navegação, CTAs);
   2. **Tokens Visuais** (paleta, contraste WCAG 2.2 AA, tipografia, raios, espaçamento);
   3. **Estados & Responsividade** (desktop + mobile, vazio, loading, erro, foco/hover);
   4. **Fidelidade de Copy & Superfície** (sem placeholder, sem jargão técnico, sem mojibake).
4. **Circuit-breaker:** máximo de **`max_visual_rounds: 3`**. Se não atingir paridade em 3 rodadas, escala para o operador com o comparativo lado a lado.

---

## 3. Regra de Viewport (Desktop → Mobile)

- Se o operador fornecer apenas referência **desktop**, o Harness **deriva o mobile automaticamente** seguindo regras de responsividade.
- **Exceção explícita:** se o operador declarar que fornecerá o mockup mobile depois, o agente implementa o desktop e **aguarda** a referência mobile antes de fechar o layout mobile.

---

## 4. Registro de Validação Pendente

- Testar com múltiplos protótipos `HTML` (incluindo layouts complexos, formulários, tabelas e estados).
- Testar com múltiplas imagens (`PNG`/`JPG`/`WebP`, incluindo mockups gerados por IA com dados fictícios) para calibrar tolerância de diff e falsos positivos do `review-specialist`.
