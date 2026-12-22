# Instalar o DeskcommCRM para o Donna Cerimonial

> **Como usar este arquivo:** crie uma pasta vazia no seu computador (ex.: `Documentos/deskcomm-donna`),
> coloque este arquivo dentro, abra o Claude Code nessa pasta e escreva:
> **"Leia o CONTEXTO-CRM-DONNA.md e o INSTALAR-DESKCOMM.md e siga as fases, uma de cada vez."**
>
> Se você recebeu o pacote ZIP, descompacte tudo na pasta: ele traz também o CRM que já foi
> construído para o Donna (`crm-donna/`) e o código do robô atual (`robo-atual/`).

---

## Para o Claude: quem é o usuário e como falar com ele

- O usuário é o **Breno Andreati**, videomaker e social media do **Donna Cerimonial & Eventos**
  (@donnacerimonial.eventos, Glória, Vila Velha, ES). Cerimonial de casamento e 15 anos.
- **Ele não é programador.** Fale em português, simples e direto, sem jargão.
- Quando precisar de uma decisão dele, dê **no máximo 3 opções** e diga qual você recomenda.
- **Não peça para ele editar código.** Se precisar de algo dele (chave, token, login, senha),
  diga **exatamente onde clicar** para pegar. Ele cola chaves direto no terminal ou no arquivo de
  configuração quando o instalador pedir, **nunca no chat**.
- Faça **uma fase por vez** e pare no fim de cada uma, dizendo o que funcionou e o que vem depois.

## Regras de segurança (não negociáveis)

1. **Antes de qualquer comando que apague dados, publique algo na internet ou gaste dinheiro,
   peça confirmação** e diga em uma frase o que vai acontecer.
2. **WhatsApp só pelo canal oficial da Meta (Cloud API).** O Deskcomm conecta por padrão via
   **QR code (WAHA)**. **Não usar QR code** com o número do Donna: não é oficial e pode fazer o
   número ser bloqueado. QR code só é aceitável com um **chip de teste descartável**, na Fase 2,
   e mesmo assim só se o Breno confirmar.
3. **Não mexer no robô atual sem mostrar antes.** Hoje o número do Donna já está na API oficial,
   ligado a um robô na Cloudflare chamado **`donna-whatsapp`** (conta Cloudflare do Breno).
   A Meta manda as mensagens para **um endereço de webhook só**. Se o Deskcomm assumir esse
   número, o robô atual **para de receber mensagens**. Isso só acontece na Fase 5, com plano
   aprovado pelo Breno.
4. **Segredos** (token da Meta, chaves do Supabase, chave de IA, senhas) ficam só no arquivo
   `.env` local/servidor ou no gerenciador de segredos. **Nunca** em commit, GitHub ou chat.
5. Não guardar CPF nem dados de cartão de clientes.
6. Leia antes de rodar: antes de executar qualquer script do repositório, abra e leia o que ele faz.

## Contexto: o que já existe

- **Robô de WhatsApp `donna-whatsapp`** (Cloudflare Worker): recebe o webhook da Meta, responde
  com menu, passa para a equipe, respeita a janela de 24h e pausa quando a equipe assume.
- **CRM próprio do Donna** (Cloudflare Workers + D1), já construído e testado no repositório
  `brenoandreati/time-marketing`, pasta `clientes/donna-cerimonial/crm/`. Lê as conversas do robô,
  tem funil, ficha do cliente, caixa de atendimento e responde pelo robô. **Ainda não publicado.**
- O Breno quer **avaliar o DeskcommCRM** (https://github.com/melgarafael/DeskcommCRM), um CRM open
  source mais completo (agentes de IA, automações, kanban, vários números), para decidir qual usar.

## O que o DeskcommCRM precisa (lido no README do projeto)

| Item | Para quê | Observação |
|---|---|---|
| Docker | roda tudo em containers | no Windows: **WSL2 + Docker Desktop** |
| Supabase | banco de dados e login | conta grátis em supabase.com, ou Supabase local |
| Chave de IA | os agentes de IA | OpenRouter, Anthropic ou OpenAI (paga por uso) |
| Servidor (VPS) | deixar no ar 24h | só na Fase 4; 4 GB de RAM recomendados |
| Domínio | endereço com HTTPS | só na Fase 4 (ex.: `crm.` + domínio do Donna) |
| WhatsApp | atendimento | canal oficial da Meta (ver regra 2) |

O repositório tem uma skill própria de instalação em **`.agents/skills/deskcomm-instalar/`**,
um guia completo em **`docs/SETUP.md`** e o instalador da VPS em **`hostgator-setup-kit/`**.
**Leia esses arquivos antes de cada fase** e siga o que eles dizem quando divergirem deste md
(o projeto muda rápido), sempre respeitando as regras de segurança acima.

---

## Fase 0: conferir o computador

1. Descubra o sistema (Windows, Mac ou Linux) e a memória RAM livre.
2. Confira se estão instalados: `git`, `docker` (rodando), Node 22 (só se o guia pedir).
3. **Windows:** confira se o WSL2 está ativo e se o Docker Desktop usa o WSL2. Se faltar algo,
   explique em passos de clique como instalar (e peça confirmação antes de instalar).
4. Diga ao Breno se o PC aguenta (o Supabase local pede pelo menos 4 GB livres; com menos,
   use o Supabase grátis na nuvem).

**Pare aqui** e mostre o resultado.

## Fase 1: baixar e ler

1. `git clone https://github.com/melgarafael/DeskcommCRM.git` dentro desta pasta.
2. Leia `README.md`, `docs/SETUP.md`, `.agents/skills/deskcomm-instalar/` e `hostgator-setup-kit/README.md`.
3. Resuma para o Breno, em até 10 linhas: o que vai ser instalado, o que ele vai precisar criar
   (contas e chaves) e quanto custa cada coisa **segundo as páginas oficiais** (não invente preço).

**Pare aqui.**

## Fase 2: testar no próprio computador (sem tocar no WhatsApp do Donna)

Objetivo: o Breno ver o Deskcomm funcionando antes de gastar com servidor.

1. Siga o caminho de teste local que o repositório indicar (`docs/SETUP.md` ou o instalador local).
2. Banco: recomende **Supabase grátis na nuvem** (mais leve para o PC). Guie o Breno clique a
   clique para criar o projeto e pegar as chaves, e para colar no `.env.local`.
3. Chave de IA: guie para criar uma chave (recomende uma só; OpenRouter dá acesso a vários modelos).
   Avise que o uso é cobrado e sugira um limite de gasto no painel do provedor.
4. Suba o app e abra `http://localhost:3000`. Confira `http://localhost:3000/api/v1/health`.
5. Crie o usuário admin e mostre ao Breno onde ficam: funil (kanban), contatos, agentes de IA,
   automações, conexões de WhatsApp.
6. **WhatsApp neste teste:** nenhum, ou um chip de teste descartável (regra 2). Nunca o número do Donna.

**Pare aqui** e peça a decisão:
- (a) ficar com o **CRM próprio do Donna** (Cloudflare, grátis, já pronto) — encerrar aqui;
- (b) seguir com o **Deskcomm** em servidor;
- (c) usar os dois por um tempo (Deskcomm só com número de teste).

## Fase 3: preparar a conta da Meta (só se escolher Deskcomm)

1. Leia no repositório como o Deskcomm conecta o **canal oficial da Meta** (busque por
   "canal oficial", "Cloud API" em `docs/`).
2. Recomende começar com **um número de teste da Meta** ou um número novo, não o do Donna.
3. Guie o Breno no **Meta for Developers** e no **Gerenciador do WhatsApp** para pegar o que o
   Deskcomm pedir (ID do número, ID da conta WhatsApp Business, token permanente de usuário do
   sistema, app secret, verify token). Diga onde clicar em cada um. Ele cola no Deskcomm, não no chat.

**Pare aqui.**

## Fase 4: colocar no ar numa VPS (gasta dinheiro: pedir confirmação)

1. Explique as opções de servidor (no máximo 3) com o preço que estiver na página oficial.
   O README indica a HostGator por **link de afiliado**; diga isso ao Breno e deixe ele escolher.
2. Guie a compra do domínio/subdomínio e o registro **A** apontando para o IP da VPS.
3. Guie o Breno a entrar na VPS por SSH (ele digita a senha; nada aparece na tela, é normal).
4. Na VPS: `git clone`, depois `bash hostgator-setup-kit/install.sh` (leia o script antes).
   O instalador pergunta domínio, chaves e senha do admin e configura HTTPS, cron e atualizações.
5. Confira a saúde no fim e mostre como fazer **backup** (`backup.sh`) e **atualizar** (`update.sh`).

**Pare aqui.**

## Fase 5: trocar o número do Donna para o Deskcomm (a parte delicada)

Só com aprovação explícita do Breno, e **num horário calmo** (sem evento no dia).

1. Mostre o plano antes de qualquer mudança:
   - o que o robô `donna-whatsapp` faz hoje e o que vai parar;
   - como recriar no Deskcomm o essencial do robô (menu, passagem para a equipe, mensagens fixas)
     — **sem inventar preços ou pacotes**: os textos vêm do robô atual ou do Breno;
   - como voltar atrás em 5 minutos (reapontar o webhook da Meta para o robô antigo).
2. Só então trocar a **URL de callback do webhook** no app da Meta para a do Deskcomm.
3. Testar mandando mensagem de outro celular. Conferir que chegou, que a resposta saiu e que a
   janela de 24h é respeitada.
4. Deixar o robô antigo **desligado, não apagado**, por pelo menos 2 semanas.

## Sobre "coexistência" (WhatsApp no celular e no sistema juntos)

O Breno perguntou sobre usar o número no **app WhatsApp Business do celular e no sistema ao mesmo
tempo**. A Meta tem um cadastro chamado **coexistência** para isso. Antes de prometer:
- confirme nas **páginas oficiais da Meta** os requisitos atuais (versão do app, países, limites);
- confirme se o Deskcomm suporta esse cadastro (busque "coexist" no repositório);
- diga claramente o que **não** foi confirmado.

## Ao terminar cada fase

- Anote em `NOTAS.md` (nesta pasta): o que foi feito, onde estão as coisas (sem segredos),
  problemas encontrados e como foram resolvidos.
- Diga ao Breno, em 3 linhas: o que está pronto, o que falta, e a próxima decisão dele.
