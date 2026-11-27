# Email Marketing / HTML

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Plataforma de email marketing em HTML + Tailwind: dashboard (assinantes, abertura, cliques), campanhas (criar, agendar, métricas), contatos e listas/segmentos, automações (fluxos gatilho → email → espera → condição), galeria de templates e relatórios. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Campanhas: criar, agendar e métricas (abertura/clique)
- Automações: fluxos gatilho → email → espera → condição
- Contatos, listas e segmentos
- Galeria de templates + relatórios + dashboard
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Campanhas: Criar e métricas
- Automações: Fluxos visuais
- Templates: Galeria de emails
- Dashboard: Aberturas e cliques

## Stack

- HTML5
- JavaScript
- Tailwind CSS v4
- ApexCharts

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `growth@empresa.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.
Gera as páginas e assets otimizados em `dist/`. Os arquivos HTML também funcionam servidos direto por qualquer servidor estático.

## Estrutura do projeto

```
16 HTML pages at the root
assets/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/marketing-react
- Vue 3: https://github.com/danilo62x/marketing-vue3
- Angular 19: https://github.com/danilo62x/marketing-angular
- Laravel 11: https://github.com/danilo62x/marketing-laravel

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
