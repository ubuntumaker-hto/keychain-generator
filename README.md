Gerador de chaveiros

## Google Analytics 4

Versão experimental: **27.1.0**.

A integração usa a propriedade `G-M36REG812P` e Consent Mode básico. O aviso oferece **Aceitar** e **Recusar**. **Preferências de cookies**, ao final da página, permite alterar a decisão. A preferência e o prefixo de cookies são exclusivos desta ferramenta. A revogação bloqueia eventos futuros e remove os cookies de estatísticas da ferramenta.

A branch `ubuntumaker-teste` usa `environment: "test"`: o aviso funciona sem carregar a tag. Uma eventual ativação em produção exige consentimento, a página oficial <https://ubuntumaker-hto.github.io/keychain-generator/> (ou seu `index.html`) e ausência de parâmetros de consulta. Ambas as rotas usam a URL canônica e o título **Gerador de chaveiros - NuRIA**. Prévias e endereços locais ficam fora da coleta.

O módulo envia somente a visualização da página, sem parâmetros de URL, conteúdo inserido ou arquivos. Os sinais do Google e a personalização de anúncios estão desativados no código. Antes de ativar em produção, confirme no painel do GA4 que Medição otimizada, recursos publicitários e coleta de dados fornecidos pelo usuário estão desativados.

Nos testes automatizados, sirva os arquivos pela interceptação de requisições do navegador. Para validar o consentimento no modo de produção simulado, intercepte a origem oficial, a tag e o endpoint do Google. Não envie eventos reais.
