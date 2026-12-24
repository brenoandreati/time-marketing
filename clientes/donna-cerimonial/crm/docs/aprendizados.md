# Aprendizados

Cada erro apontado pelo Breno e como foi resolvido.

- 22/12/2026: busca sem números trazia contatos que não combinavam (o filtro de telefone ficava vazio e casava com todos). Corrigido: sem números, a busca olha só o nome. Teste cobre.

## Publicação (24/12/2026)
- No ar em https://donna-crm.brenoandreati.workers.dev (cron das automações: 11h UTC = 8h Brasília).
- Banco real `donna-crm` (id b446ca68-…) criado e migrado pela conexão Cloudflare do Claude, porque a chave do
  wrangler não tem permissão de D1. As 5 migrações foram registradas em `d1_migrations`, então um
  `wrangler d1 migrations apply donna-crm --remote` futuro só aplica as novas (quando a chave tiver D1).
- `preview_database_id = "local-dev"` mantém `npm run dev` e os testes no banco de teste do computador.
- Usuários reais: criar com o hash do `scripts/criar-usuario.mjs` (sem `--remoto` enquanto a chave não tiver D1).
- Falta o segredo `BOT_SENHA` (o mesmo `PAINEL_SENHA` do robô) para responder pelo Atendimento.
