# Histórico de alterações

## Não publicado — 27.1.0

- Adiciona GA4 em modo de teste com Consent Mode básico, escolha persistente e revogação.
- Configura URL canônica e título próprios para esta ferramenta, com isolamento da preferência e dos cookies.
- Base: `2b79c24`. A integração adiciona `analytics.js` e `analytics.css` e atualiza `index.html` e `README.md`.
- Regressão Playwright/Chromium aprovada: edição de texto e prévia vetorial. Consentimento, revogação e bloqueio de ambientes foram testados com requisições do GA4 simuladas e sem servidor local.
