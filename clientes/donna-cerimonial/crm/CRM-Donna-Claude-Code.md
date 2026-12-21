# CRM Donna Cerimonial: especificação para o Claude Code

> Cole este arquivo na raiz de uma pasta vazia, junto com `design/index.html` (o protótipo atual do CRM), e diga ao Claude Code:
> **"Leia CRM-Donna-Claude-Code.md e siga as fases na ordem. Pare no fim de cada fase e me mostre o que fez."**

## 0. Quem eu sou e como falar comigo

- Não sou programador. Explique em linguagem simples, sem jargão. Quando precisar de uma decisão minha, me dê no máximo 3 opções e diga qual você recomenda.
- Não peça que eu edite código. Se precisar de algo meu (chave, token, login), diga exatamente onde clicar para pegar.
- Antes de qualquer comando que apague dados, publique na internet ou gaste dinheiro, peça minha confirmação.

## 1. Contexto do negócio

- **Cliente:** Donna Cerimonial & Eventos, cerimonial em Glória, Vila Velha/ES. Foco em casamentos e festas de 15 anos.
- **Quem usa o CRM:** a Donna, a equipe de atendimento dela e eu (Breno), que cuido do Instagram, do tráfego pago e do robô de WhatsApp.
- **Problema:** os contatos chegam pelo Instagram e pelo WhatsApp e se perdem. Ninguém sabe quem já recebeu orçamento, quem marcou visita e quem fechou.
- **Objetivo:** um CRM simples onde cada contato vira um card no funil, com ficha, agenda, painel e as conversas do WhatsApp dentro do sistema.

## 2. O que já existe (reaproveitar, não refazer)

1. **Protótipo visual:** `design/index.html`. Já tem as telas Painel, Funil, Clientes, Agenda e WhatsApp, as cores, as fontes e os campos. Use como referência de layout e comportamento. O visual final deve ficar igual ou melhor.
2. **Robô de WhatsApp:** app "donna atendimento" na Meta (WhatsApp Cloud API oficial), com webhook rodando num Worker da Cloudflare. Hoje usa um **número de teste**; o número oficial da Donna ainda não foi migrado.
   - Antes de mexer no webhook, me peça o nome do Worker atual e leia o código dele.
   - O robô continua funcionando. O CRM passa a **receber uma cópia** de cada mensagem e a mostrar a conversa.

## 3. Stack (decidido, não trocar sem me perguntar)

- **Cloudflare**, que eu já uso: Workers (API), Pages ou Workers Assets (telas), **D1** (banco de dados).
- **WhatsApp:** só a API oficial da Meta (Cloud API). Não usar Evolution API, Z-API nem nada por QR code.
- Front-end simples: HTML + CSS + JavaScript, ou um framework leve se ajudar de verdade. Nada que precise de servidor rodando o tempo todo.
- Segredos (token da Meta, verify token, chave de sessão) só em `wrangler secret`, **nunca** no código nem no GitHub.
- Um repositório só (monorepo): `/web` (telas), `/api` (Worker), `/db` (migrações), `/docs`.

## 4. Modelo de dados (D1)

Toda tabela tem `workspace_id`, mesmo sendo só a Donna por enquanto. Assim o CRM pode virar produto para outros cerimoniais no futuro sem refazer o banco.

- **users:** id, workspace_id, nome, email, senha_hash, papel (`admin` | `atendente`), criado_em
- **leads:** id, workspace_id, nome, telefone (formato E.164, ex. `5527999990000`), tipo_evento (`Casamento` | `15 anos` | `Bodas` | `Corporativo` | `Outro`), data_evento, convidados, valor_contrato, etapa, origem (`Instagram` | `WhatsApp` | `Indicação` | `Google` | `Outro`), visita_em, notas, responsavel_id, robo_pausado (bool), criado_em, atualizado_em
- **etapas do funil (fixas):** `novo`, `atendimento`, `orcamento`, `visita`, `fechado`, `realizado`, `perdido`
- **mensagens:** id, workspace_id, lead_id, direcao (`entrada` | `saida`), autor (`cliente` | `robo` | `humano`), texto, wa_message_id (único, para não duplicar), enviado_em, status
- **historico:** id, workspace_id, lead_id, user_id, acao (ex. "mudou etapa de orçamento para visita"), criado_em

## 5. Funcionalidades

### Telas (copiar do protótipo)
- **Login** (não existe no protótipo, criar no mesmo estilo).
- **Painel:** contatos ativos, novos no mês, contratos fechados, conversão, valor em contrato, contatos por etapa, próximos compromissos.
- **Funil:** kanban com as 7 etapas. Arrastar no computador, seletor de etapa no celular. Toda mudança vai para o `historico`.
- **Clientes:** lista com busca e filtro por tipo de evento. Clicar abre a ficha.
- **Ficha:** todos os campos, histórico de ações e a conversa do WhatsApp do contato.
- **Agenda:** visitas e eventos futuros, em ordem de data.
- **Atendimento (WhatsApp):** caixa de entrada com as conversas, as mais recentes primeiro, marcando as que estão sem resposta.

### Integração WhatsApp
1. Webhook (`GET` para verificação da Meta, `POST` para mensagens). Validar a assinatura `X-Hub-Signature-256` com o App Secret.
2. Mensagem nova de um número desconhecido: cria um lead na etapa `novo`, origem `WhatsApp`, com o nome do perfil.
3. Toda mensagem (do cliente, do robô e da equipe) é salva em `mensagens`, sem duplicar.
4. Na ficha, a equipe responde pelo CRM. O envio usa a Graph API (`/{phone_number_id}/messages`).
5. Respeitar a **janela de 24h** da Meta: fora dela, só template aprovado. Mostre um aviso claro na tela quando a janela estiver fechada.
6. Botão **"Assumir conversa"**: marca `robo_pausado = true` e o robô para de responder aquele contato. Botão "Devolver ao robô" desfaz.

### Segurança e LGPD
- Senhas com hash forte (PBKDF2 pela WebCrypto, com salt). Sessão por cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
- Toda consulta filtra por `workspace_id` da sessão. Nenhuma rota devolve dados sem login.
- Validar tudo que chega (formulários e webhook). Nunca montar SQL juntando texto: só consultas com parâmetros.
- Não guardar CPF nem dado de cartão.

## 6. Fora do escopo agora (não construir)

Pagamentos e cobrança, contratos em PDF, integração com Google Agenda, Instagram Direct, multi-idioma, aplicativo de celular. Anote em `/docs/backlog.md` o que surgir de ideia nova.

## 7. Fases (siga na ordem, pare ao fim de cada uma)

**Fase 1: Plano.** Leia este arquivo e `design/index.html`. Escreva `/docs/plano.md` com:
- o que vai construir, em blocos (M1, M2, M3…), cada um com tarefas pequenas;
- quais tarefas podem rodar em paralelo (subagentes) e quais dependem de outras;
- as dúvidas que precisa que eu responda.
Me mostre e espere meu ok.

**Fase 2: Base (M1).** Estrutura de pastas, D1 com as migrações, login, layout com menu, tela de Funil e Clientes com dados reais do banco. Crie um usuário admin de teste e me diga como entrar. Rode localmente (`wrangler dev`) e me passe o link.

**Fase 3: Telas completas (M2).** Painel, Ficha com histórico, Agenda. Todas iguais ao protótipo.

**Fase 4: WhatsApp (M3).** Webhook, caixa de entrada, envio de resposta, janela de 24h e "Assumir conversa". Teste com o número de teste da Meta. Só mexa no Worker atual do robô depois de me mostrar o que vai mudar.

**Fase 5: Teste comigo.** Me dê um roteiro curto do que clicar para testar cada tela. Eu testo e falo o que não funcionou em linguagem simples, você corrige. Repete até eu aprovar.

**Fase 6: Publicar.** Deploy na Cloudflare, com domínio ou subdomínio que eu escolher. Antes, me mostre a lista de segredos que preciso cadastrar e onde pego cada um.

## 8. Skills e jeito de trabalhar

- Se houver skills instaladas que sirvam para a tarefa (design de interface, revisão de código, segurança, testes), **use-as** na fase certa e me diga qual usou e por quê.
- Trabalhe por especificação: antes de cada bloco, escreva em `/docs` o que vai fazer e como vai testar.
- Use subagentes para as tarefas que podem rodar em paralelo, conforme o plano da Fase 1.
- Ao terminar cada bloco, rode os testes e uma revisão de segurança (login, `workspace_id`, SQL com parâmetros, segredos fora do código).
- Mantenha `/docs/aprendizados.md`: cada erro que eu apontar e como foi resolvido, para não repetir.
- Faça commits pequenos com mensagem em português explicando o que mudou.

## 9. Pronto quando

- [ ] Eu e a Donna entramos com login e senha, pelo computador e pelo celular.
- [ ] Um contato criado à mão aparece no funil, na lista e no painel.
- [ ] Mudar a etapa grava no histórico.
- [ ] Mensagem enviada para o número de teste cria o lead sozinho e aparece na caixa de entrada.
- [ ] Respondo pelo CRM e a mensagem chega no WhatsApp.
- [ ] "Assumir conversa" faz o robô parar de responder aquele contato.
- [ ] Nenhum segredo aparece no repositório.
