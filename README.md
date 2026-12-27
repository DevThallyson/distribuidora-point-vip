# Distribuidora Point Vip — Site Oficial (Ibiporã, PR)

Site editorial interativo desenvolvido para a **Distribuidora Point Vip** (Ibiporã – PR), com garrafas 3D flutuantes em WebGL puro, montador interativo de Copões VIP, catálogo filtrável, duas unidades de Ibiporã e conformidade técnica com **LGPD** e **Políticas do Google**.

## Recursos Implementados

- **Motor 3D WebGL sem dependências externas (`scene3d.js`)**:
  - Garrafas 3D procedurais com shader de vidro de estúdio, líquido dinâmico que balança com a rotação, rótulos pintados em alta resolução e cubos de gelo 3D flutuantes: **Jack Daniel's Old No. 7**, **Johnnie Walker Red Label (com rótulo diagonal 24°)**, **Gin Tanqueray** e **Heineken**.
  - Coreografia ligada à rolagem da página + manipulação direta: arraste em 360°, deslize lateralmente, use `Shift + Scroll` / trackpad horizontal ou o carrossel inferior para orbitar entre as garrafas.
  - Botões de controle: *Inclinar & Servir*, *Zoom Rótulo*, *Mais Gelo 3D* e *Pausar 3D* (WCAG 2.2.2).
- **Políticas do Google, Privacidade, Cookies e +18 (`compliance.js`)**:
  - **Verificação de Maioridade (+18)** bloqueante na primeira visita (Lei Federal nº 13.106/2015 e Política de Bebidas Alcoólicas do Google).
  - **Google Consent Mode v2** nativo (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`, `functionality_storage`, `security_storage`) iniciando tudo opcional em `denied`.
  - **Banner de Cookies sem dark patterns** (botões com destaque equilibrado: *Rejeitar opcionais*, *Personalizar*, *Aceitar todos*), painel de preferências granulares, cookie real (`pv_consent_v2`), recibo auditável LGPD, respeito a GPC/DNT e botões funcionais de **Exportar Dados (JSON)** e **Apagar Dados / Revogar Cookies** (LGPD Art. 18).
  - Páginas dedicadas indexáveis pelo Google: `privacidade.html`, `cookies.html` e `termos.html`, além de `robots.txt`, `sitemap.xml` e dados estruturados JSON-LD (`LiquorStore`).

## Como Personalizar Antes de Publicar

1. **Google Analytics 4 (opcional):** em `index.html`, preencha `window.POINT_VIP_CONFIG.ga4MeasurementId` com seu ID (ex.: `'G-XXXXXXXXXX'`). O script do Google só será carregado se o usuário aceitar cookies de estatística.
2. **Domínio definitivo:** atualize o endereço em `robots.txt` e `sitemap.xml`.
3. **Nota importante sobre Google Ads / AdSense:** as políticas de anúncios pagos do Google proíbem promoção paga de pods/cigarros eletrônicos e exigem restrição etária para álcool; por isso o catálogo foi redigido de forma informativa e neutra, pronto para aprovação orgânica no Google Busca e Google Perfil da Empresa.
