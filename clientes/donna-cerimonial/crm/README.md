# CRM Donna

Especificação: `CRM-Donna-Claude-Code.md`. Plano: `docs/plano.md`. Design: `docs/design-brief.md`.

## Rodar no computador (precisa do Node 22)
```bash
npm install
npm run migrar          # cria o banco local
npm run usuario -- --nome "Seu nome" --email voce@exemplo.com --papel admin
npm run dev             # abre em http://127.0.0.1:8787 (com robô falso e teste do cron)
```
Testes da API (com o `npm run dev` rodando em outra janela): `npm test`.

## Pastas
- `web/` telas · `api/` Worker · `db/migrations/` banco · `docs/` plano, design, aprendizados, backlog · `design/` protótipo original
