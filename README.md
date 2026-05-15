# SaaS Onboarding Journey Manager

Aplicacao web offline para acompanhar jornadas de onboarding de clientes SaaS.

## Objetivo

Demonstrar uma interface operacional para:

- acompanhar etapas de implantacao;
- identificar bloqueios;
- medir tempo ate ativacao;
- priorizar clientes com atraso;
- organizar responsaveis por etapa;
- entregar uma experiencia simples e responsiva.

## Estrutura

```text
saas-onboarding-journey-manager/
├── index.html
├── styles.css
├── app.js
├── .gitignore
└── README.md
```

## Como executar

Abra `index.html` no navegador.

O projeto nao usa backend, CDN ou dependencias externas.

## Funcionalidades

- KPIs de onboarding.
- Filtros por status e responsavel.
- Lista de clientes em implantacao.
- Linha do tempo por etapa.
- Priorizacao automatica por atraso e bloqueio.

## Possiveis evolucoes

- Persistir dados no navegador.
- Adicionar edicao de etapas.
- Exportar relatorio CSV.
- Integrar com CRM ou ferramenta de projetos.
