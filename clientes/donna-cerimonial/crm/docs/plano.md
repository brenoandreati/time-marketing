# Plano do CRM Donna (Fase 1)

Base: `CRM-Donna-Claude-Code.md` (especificação) e `design/index.html` (protótipo).
Design: `docs/design-brief.md`. Produto: `PRODUCT.md`.

## Em uma frase
Um site com login, hospedado na Cloudflare, onde cada contato do Instagram e do WhatsApp vira um card no funil. A equipe vê quem está esperando resposta, responde pelo próprio CRM e pode tirar o robô da conversa.

## Como fica organizado
```
crm/
  web/     telas (HTML, CSS, JS)
  api/     Worker: login, contatos, agenda, painel, WhatsApp
  db/      migrações do banco D1
  docs/    plano, briefing de design, aprendizados, backlog
  design/  protótipo original (só referência)
```
Um Worker só serve as telas e a API no mesmo endereço. Isso deixa o login por cookie simples e seguro.

## Blocos e tarefas

### M1. Base (Fase 2)
1. Criar as pastas, o `wrangler.toml` e o banco D1 local.
2. Migração 001: tabelas `workspaces`, `users`, `sessoes`, `leads`, `mensagens`, `historico`, com índices por `workspace_id`.
3. Login: senha com PBKDF2 e salt (WebCrypto). Cookie `HttpOnly`, `Secure` e `SameSite=Lax`. Bloqueio depois de 5 tentativas erradas. Logout.
4. Um comando que cria o usuário admin de teste. A senha aparece só no terminal, nunca no código.
5. API de contatos: listar, criar, editar, mudar etapa e excluir. Toda consulta usa parâmetros e filtra por `workspace_id`. Toda mudança de etapa grava no `historico`.
6. Layout: menu lateral no computador e barra de abas embaixo no celular.
7. Telas de Funil e Clientes ligadas ao banco.
8. Teste: rodar com `wrangler dev` e passar o link.

### M2. Telas completas (Fase 3)
1. Painel: contatos ativos, novos no mês, contratos, conversão, valor em contrato, contatos por etapa e próximos compromissos. Os números são calculados no servidor.
2. Ficha do contato em página própria (link direto `#/contato/123`): todos os campos, histórico e a conversa.
3. Agenda: visitas e eventos futuros, agrupados por semana.
4. Telas para vazio, carregando e erro, nas três telas acima.

### M3. WhatsApp (Fase 4)
1. Migração 002: guardar o `wa_id` e a hora da última mensagem do cliente, que é o que conta para a janela de 24h.
2. Rota do webhook: `GET` para a verificação da Meta e `POST` para as mensagens. O `POST` valida a assinatura `X-Hub-Signature-256` com o App Secret.
3. Número desconhecido vira lead na etapa `novo`, com origem WhatsApp e o nome do perfil.
4. Toda mensagem é salva uma vez só, sem duplicar, pelo `wa_message_id` único.
5. Caixa de entrada: conversas com as mais recentes no topo e destaque para as que estão sem resposta. O número de conversas sem resposta aparece no menu.
6. Responder pela ficha usando a Graph API. Com a janela de 24h fechada, aparece um aviso e só um template aprovado pode ser enviado.
7. Botões "Assumir conversa" e "Devolver ao robô".
8. Ligar o robô ao CRM. **Só depois de você ver o que muda no robô:**
   - A Meta aceita um único endereço de webhook por app. Por isso o Worker do robô continua recebendo e repassa uma cópia de cada mensagem ao CRM, com a assinatura original. A ligação entre os dois Workers fica dentro da Cloudflare (service binding), sem passar pela internet.
   - Antes de responder, o robô pergunta ao CRM se aquele contato está pausado.
   - Depois de responder, o robô avisa o CRM do que enviou, para a conversa ficar completa.

### M4. Teste com você (Fase 5)
Um roteiro curto de cliques por tela. Cada erro que você apontar vai para `docs/aprendizados.md`.

### M5. Publicar (Fase 6)
Antes de publicar, você recebe a lista de segredos, cada um com o lugar exato onde pegar. Depois vem o deploy no subdomínio que você escolher.

## O que pode rodar em paralelo

| Bloco | Em paralelo (subagentes) | Depende de |
|---|---|---|
| M1 | Tarefa 3 (login) e tarefa 5 (API de contatos), depois que a migração 001 estiver pronta | Tarefas 1 e 2 vêm primeiro e são feitas por mim |
| M1 | Tarefa 6 (layout) em paralelo com tarefas 3 a 5 | Briefing de design aprovado |
| M2 | Painel, Ficha e Agenda: três subagentes | M1 pronto |
| M3 | Webhook (tarefas 2 a 4), caixa de entrada (tarefa 5) e envio (tarefa 6) | Tarefa 1 (migração 002) primeiro |
| M3 | Tarefa 8 (robô) | Tudo de M3, mais o seu ok |

Ao fim de cada bloco:
- testes automáticos da API;
- revisão de segurança com a skill `security-audit` (login, `workspace_id`, SQL com parâmetros, segredos fora do código);
- revisão visual com a skill `impeccable`, no celular (390 px) e no computador (1280 px);
- commits pequenos, com mensagem em português.

## Skills usadas

| Skill | Fase | Para quê |
|---|---|---|
| `impeccable` | 1, 2, 3 e 5 | Briefing de design agora, depois construção e auditoria (acessibilidade e celular) |
| `frontend-design` / `hallmark` | 2 e 3 | Apoio de direção visual nas telas |
| `security-audit` | ao fim de cada bloco | Revisão de segurança |
| `mattpocock-skills:tdd` | 2 a 4 | Testes da API escritos antes do código |
| `code-review` | ao fim de cada bloco | Revisão de bugs |

| `ui-ux-pro-max` | 2, 3 e 5 | Checklist de UX (acessibilidade, toque, formulários, navegação). Instalada em `.claude/skills/ui-ux-pro-max` |
| `design-taste-frontend` (Taste Skill) | 2, 3 e 5 | Revisão anti-genérico das telas e dos textos (`taste-copywriting`). Instalada com `ferramentas/instalar-taste-skill.sh` (fica fora do repo, ~120 MB) |

As paletas prontas dessas skills não substituem a identidade do Donna: a marca manda na cor e na fonte.

## Decisões (aprovadas em 21/12/2026)

- Cores: identidade do Donna (preto, creme e dourado).
- Código: pasta `clientes/donna-cerimonial/crm` deste repositório; vai para repositório próprio antes de publicar.
- Contatos antigos: começa vazio (sem resposta explícita; seguida a recomendação).

## Dúvidas que foram feitas

1. **Cores do CRM.**
   - **(a) Recomendo:** a identidade do Donna (preto, creme e dourado, com a logo), a mesma do sistema de conteúdo. A versão é clara para o dia a dia e tem modo escuro.
   - (b) O vinho e rosa do protótipo.
2. **Onde guardar o código.**
   - **(a) Recomendo:** começar na pasta `clientes/donna-cerimonial/crm` deste repositório, que já funciona sem nenhum passo seu. Antes de publicar, a gente move para um repositório próprio.
   - (b) Criar agora um repositório só do CRM. Você só precisa confirmar num formulário.
3. **Contatos que já existem.** O protótipo tem contatos cadastrados que precisam vir para o CRM?
   - (a) Não, começa vazio.
   - (b) Sim. Nesse caso, me mande a lista.

Duas coisas que só vou pedir na Fase 4:
- o nome do Worker do robô e acesso ao código dele;
- quem mais da equipe precisa de login (nome e e-mail).

## Como vou testar a Fase 2
- Você entra com o usuário de teste.
- Cria um contato e ele aparece no funil e na lista.
- Muda a etapa e a mudança aparece no histórico. Confiro isso no banco.
- Sem login, nenhuma rota devolve dados. Confiro com uma chamada direta à API.
