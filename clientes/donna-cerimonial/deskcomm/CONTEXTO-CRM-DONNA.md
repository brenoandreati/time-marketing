# Contexto: o CRM próprio do Donna (já construído)

> Para o Claude do PC do Breno. Este pacote traz, além do guia do Deskcomm, o **CRM que já foi
> construído para o Donna** (pasta `crm-donna/`) e o **código do robô de WhatsApp que está no ar**
> (pasta `robo-atual/`, só para consulta). Leia este arquivo antes de começar a Fase 0 do
> `INSTALAR-DESKCOMM.md`.

## O que tem neste pacote

| Pasta / arquivo | O que é |
|---|---|
| `INSTALAR-DESKCOMM.md` | guia em fases para avaliar e instalar o DeskcommCRM |
| `CONTEXTO-CRM-DONNA.md` | este arquivo |
| `crm-donna/` | o CRM próprio do Donna, completo (código, testes, docs) |
| `robo-atual/index.js` | cópia do código do Worker `donna-whatsapp` que está no ar. **Só leitura.** |

O original do CRM mora no GitHub do Breno: `brenoandreati/time-marketing`, branch
`claude/inspiring-lamport-judlhl`, pasta `clientes/donna-cerimonial/crm/`. Se for mudar o CRM,
mude lá (ou combine com o Breno), não só na cópia.

## O CRM do Donna em uma página

**O que faz:** funil de vendas (kanban por etapa), lista de clientes com busca e filtro, ficha do
cliente (contato, evento, andamento, histórico de mudanças), login com papéis (admin e atendente),
e a parte de WhatsApp: caixa de **Atendimento** com quem está esperando resposta, conversa na
ficha, **responder pelo CRM**, **Assumir conversa / Devolver ao robô**.

**Tecnologia:** Cloudflare Workers + Workers Assets + D1 (SQLite). Front em HTML/CSS/JS puro
(sem framework). Fontes Figtree e Playfair Display, ícones Lucide. Cores do Donna: preto, creme
e dourado (#d4af5a). Pensado primeiro para celular.

**Segurança já feita:** senha com PBKDF2 (100 mil rodadas), bloqueio após 5 erros por 15 min,
cookie `__Host-` HttpOnly/Secure/SameSite=Lax, só o hash da sessão no banco, toda consulta filtrada
por `workspace_id`, SQL só com parâmetros, checagem de Origin em toda escrita, CSP rígido
(`web/_headers`), sem CPF nem cartão.

**Como o WhatsApp funciona (decisão importante):** o CRM **não tem webhook próprio**. Ele usa o
robô `donna-whatsapp`, que já recebe o webhook oficial da Meta:
- lê o banco D1 do robô (binding `BOT_DB`) para conversas e mensagens;
- pede ao robô para responder ou pausar pela ligação interna da Cloudflare (service binding `BOT`),
  com a senha do painel do robô guardada no CRM como segredo `BOT_SENHA`;
- número novo no WhatsApp vira contato na etapa "Novo contato", origem WhatsApp.
O robô **não foi alterado**.

**Estado em 22/12/2026:**
- Construído e testado localmente: blocos M1 (login, funil, clientes, ficha) e M3 (WhatsApp).
  10 testes automáticos passando. Telas conferidas no computador e no celular.
- **Não publicado ainda.** Falta:
  1. o Breno dar permissão **D1 › Editar** ao token de API da Cloudflare
     (dash.cloudflare.com › ícone do perfil › Perfil › Tokens de API › Editar › adicionar Conta › D1 › Editar);
  2. criar o banco: `npx wrangler d1 create donna-crm` e trocar `database_id = "local-dev"` no
     `wrangler.toml` pelo id real;
  3. `npx wrangler d1 migrations apply donna-crm --remote` e `npx wrangler deploy` (publica: confirmar com o Breno);
  4. criar os logins reais: `npm run usuario -- --nome "..." --email "..." --papel admin --remoto`
     (falta o Breno dizer nomes e e-mails: ele, a Donna, talvez a Cecília como atendente);
  5. o Breno cadastrar o segredo `BOT_SENHA` no painel: Workers › donna-crm › Configurações ›
     Variáveis e segredos › Adicionar › Segredo (mesmo valor da senha do painel do robô).
- Endereço previsto: `donna-crm.brenoandreati.workers.dev`.
- Ainda "em construção": telas Painel e Agenda. Backlog: trocar a própria senha, tela de equipe.

**Como rodar no PC para ver:**
```bash
cd crm-donna
npm install
npm run migrar
npx wrangler d1 execute donna-whatsapp --local --file db/bot-local.sql
npm run usuario -- --nome "Breno" --email "breno@teste.local" --papel admin
echo BOT_SENHA=senha-local > .dev.vars
npx wrangler dev -c wrangler.toml -c test/robo-falso/wrangler.toml --port 8787
```
Abrir `http://127.0.0.1:8787`. O `test/robo-falso` imita o robô de verdade, sem tocar na Meta.
Testes: com o servidor acima rodando, `npm test`.

**Documentos que explicam tudo (em `crm-donna/`):**
- `CRM-Donna-Claude-Code.md`: a especificação original do Breno (regras de trabalho e segurança).
- `PRODUCT.md` e `docs/design-brief.md`: para quem é, princípios e direção visual.
- `docs/plano.md`: blocos M1 a M5 e decisões aprovadas.
- `docs/m1.md`, `docs/m3.md`: o que foi feito, testes e revisão de segurança.
- `docs/aprendizados.md`, `docs/backlog.md`.

## O robô atual (`robo-atual/index.js`)

Worker `donna-whatsapp` na conta Cloudflare do Breno. Variáveis/segredos (os valores **não** estão
aqui): `APP_SECRET`, `VERIFY_TOKEN`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WABA_ID`,
`GRAPH_VERSION` (v25.0), `PAINEL_SENHA`, banco D1 `donna-whatsapp`.
Rotas: `/webhook` (Meta, assinatura validada), `/painel` e `/api/*` (senha do painel):
conversas, responder (só dentro de 24h; pausa o robô 24h), robô ligar/desligar, etiqueta,
resolver, diagnóstico, métricas, simular.
Os textos do menu do robô citam pacotes e valores: **use só esses textos ou o que o Breno
confirmar; nunca invente preço.**

## Comparando com o Deskcomm (para a decisão da Fase 2)

| | CRM do Donna | DeskcommCRM |
|---|---|---|
| Custo do sistema | Cloudflare grátis (plano free) | VPS + domínio + IA por uso |
| WhatsApp | robô oficial atual, sem mexer no número | canal oficial (trocar o webhook) ou QR (proibido no número do Donna) |
| Pronto para usar | falta só publicar (passos acima) | instalar, configurar, migrar o robô |
| Recursos | funil, clientes, ficha, atendimento | muito mais: agentes de IA, automações, vários números, agenda |
| Manutenção | código pequeno, nosso | projeto grande de terceiros, atualizações frequentes |

Recomendação até aqui: publicar o CRM do Donna primeiro (resolve o dia a dia já) e avaliar o
Deskcomm em paralelo, só com número de teste.
