# Robô de WhatsApp da Donna

Sistema próprio de atendimento no WhatsApp: robô com menu, painel para a equipe responder e simulador para testar. Usa a API oficial da Meta e roda na Cloudflare (plano grátis).

## O que tem aqui
| Arquivo | O que é |
|---|---|
| `src/conteudo.js` | **Textos e dados da Donna** (preço, pacotes, horário, endereço). É o arquivo que você mais vai mexer. |
| `src/engine.js` | Lógica da conversa: menu, perguntas, respostas por palavra-chave, passagem para a equipe |
| `src/painel.html` | Painel de atendimento e simulador |
| `src/whatsapp.js` | Conversa com a API da Meta |
| `src/db.js`, `schema.sql` | Banco de dados (Cloudflare D1) |
| `src/index.js` | Rotas do sistema |
| `test/` | Testes automáticos do fluxo |

![Simulador e caixa de entrada](docs/simulador.png)

**Sem as chaves do WhatsApp configuradas, o sistema funciona só no modo simulador.** Dá para publicar e mostrar para a Donna antes de ligar qualquer número.

---

## 1. Testar no seu computador
Precisa do Node.js 20 ou mais novo (nodejs.org).

```bash
cd clientes/donna-cerimonial/whatsapp/robo
```
```bash
npm install
```
```bash
npm run db:local
```
Crie o arquivo `.dev.vars` (ele não vai para o Git) com:
```
PAINEL_SENHA=uma-senha-sua
VERIFY_TOKEN=qualquer-texto
```
```bash
npm run dev
```
Abra http://localhost:8787/painel#simulador. Usuário: qualquer um. Senha: a do `.dev.vars`.

No simulador você faz o papel da cliente. A caixa de entrada do lado mostra a conversa como a equipe vai ver. Quando o robô passar para a equipe, responda por lá e veja a resposta chegar no celular simulado.

Para rodar os testes:
```bash
npm test
```

---

## 2. Publicar na Cloudflare (grátis)
1. Crie uma conta em dash.cloudflare.com.
2. No terminal, dentro da pasta `robo`:
```bash
npx wrangler login
```
```bash
npx wrangler d1 create donna-whatsapp
```
3. O comando mostra um `database_id`. Cole no `wrangler.toml`, no lugar de `TROCAR_PELO_ID_DO_D1`.
4. Crie as tabelas e as senhas:
```bash
npm run db:remoto
```
```bash
npx wrangler secret put PAINEL_SENHA
```
```bash
npx wrangler secret put VERIFY_TOKEN
```
(cada comando pede o valor; use uma senha forte no painel e um texto qualquer, difícil de adivinhar, no VERIFY_TOKEN)
5. Publique:
```bash
npm run deploy
```
O endereço aparece no fim, algo como `https://donna-whatsapp.SEU-USUARIO.workers.dev`. O painel fica em `/painel`.

Nesse ponto já dá para mandar o link do simulador para a Donna testar: `https://.../painel#simulador`.

---

## 3. Ligar no WhatsApp com o número de teste da Meta
Os nomes dos menus da Meta mudam de vez em quando; se algum não bater, procure o equivalente.

1. Acesse developers.facebook.com, entre com o Facebook e vá em **Meus apps → Criar app**. Escolha o caso de uso de **WhatsApp** (ou tipo **Empresa**) e ligue ao Gerenciador de Negócios.
2. No app, abra **WhatsApp → Configuração da API**. A Meta cria um **número de teste** grátis. Anote:
   - **Phone number ID**
   - **Token de acesso temporário** (vale 24 horas, serve para testar)
3. Ainda nessa tela, em **Para**, adicione o seu celular como destinatário de teste e confirme o código.
4. Coloque as chaves no Worker:
```bash
npx wrangler secret put WHATSAPP_TOKEN
```
```bash
npx wrangler secret put WHATSAPP_PHONE_ID
```
```bash
npx wrangler secret put APP_SECRET
```
(o APP_SECRET fica em **Configurações do app → Básico → Chave secreta do aplicativo**)
5. Em **WhatsApp → Configuração → Webhook**, clique em editar:
   - URL de callback: `https://donna-whatsapp.SEU-USUARIO.workers.dev/webhook`
   - Token de verificação: o mesmo que você pôs no VERIFY_TOKEN
   - Depois de verificar, **assine o campo `messages`**.
6. Mande "oi" do seu celular para o número de teste. O robô responde, e a conversa aparece em **Conversas** no painel.

### Token que não expira
O token temporário dura 24 horas. Para o definitivo:
1. Em business.facebook.com: **Configurações do negócio → Usuários do sistema → Adicionar** (função Admin).
2. Atribua o app e a conta do WhatsApp a esse usuário.
3. **Gerar token**, sem expiração, com as permissões `whatsapp_business_messaging` e `whatsapp_business_management`.
4. Troque com `npx wrangler secret put WHATSAPP_TOKEN`.

### Aviso no WhatsApp da Donna (opcional)
```bash
npx wrangler secret put NOTIFICAR_NUMERO
```
Coloque o número pessoal com DDI e DDD, só números (ex.: 5527999999999). A cada lead passado para a equipe, o robô manda o resumo para esse número.

Limitação: o WhatsApp só entrega se esse número tiver mandado mensagem para o número do robô nas últimas 24 horas. Por isso o aviso principal é o próprio painel, que apita e mostra notificação no navegador enquanto está aberto.

---

## 4. Passar para o número da Donna
Só depois de testado e aprovado. São três caminhos:

1. **Coexistência:** o robô e o app no mesmo número, com a Donna continuando a usar o celular. A Meta faz isso pelo "Embedded Signup". Precisa testar se o cadastro por conta própria é liberado para a conta dela.
2. **Mover o número para a API:** o número sai do app e a Donna atende pelo painel.
3. **Número novo só para o robô.**

Para qualquer um dos três: fazer a **verificação da empresa** no Gerenciador de Negócios e aprovar o **nome de exibição** (Donna Cerimonial & Eventos).

---

## 5. Mudar textos e regras
- **Preço, itens, horário, endereço, fotos:** em `src/conteudo.js`. Campo com `null` não aparece para a cliente (o robô manda falar com a equipe).
- **Fotos do espaço:** coloque links públicos (https) em `FOTOS`. O robô manda junto com o pacote.
- **Respostas rápidas do painel:** na lista `RAPIDAS`, no começo do script de `src/painel.html`.

Depois de mudar, rode `npm test` e `npm run deploy`.

---

## Como o robô se comporta
- **Primeira mensagem:** boas-vindas e menu. Se a mensagem disser "Instagram" ou "direct", a conversa ganha a etiqueta Instagram.
- **Casamento, 15 anos ou outros:** pergunta data, convidados e nome. Depois manda o pacote com 3 botões: agendar visita, checar data e valor, só pesquisando.
- **Palavras-chave** (preço, o que inclui, capacidade, endereço, pagamento, fornecedor, bebida): responde em qualquer etapa.
- **Passa para a equipe e fica em silêncio por 24 horas quando:**
  - a cliente pede para checar data e valor
  - quer agendar visita
  - pergunta do Baile
  - é cliente
  - pede atendente
  - manda áudio
  - o robô não entende 2 vezes seguidas
- **A cliente escreve "menu":** o robô volta.
- **Resposta da equipe pelo painel:** pausa o robô por 24 horas naquela conversa. O botão **Pausar robô** desliga de vez, até ligar de novo.
- **"SAIR":** o robô para de responder até a pessoa mandar "oi".
- **Data:** o robô nunca confirma se uma data está livre. Quem confirma é sempre a equipe.

## Limites desta versão
- Depois de 24 horas sem mensagem da cliente, o WhatsApp só aceita mensagem de modelo aprovado pela Meta. O painel avisa e bloqueia o envio. O envio de modelos (para fazer follow-up) entra numa próxima versão.
- Áudio e foto que a cliente manda aparecem no painel só como aviso. Para ouvir, use o app enquanto estiver em coexistência; caso contrário, isso entra numa próxima versão.
- Uma senha só para o painel. Login por pessoa entra numa próxima versão.
- A IA (Gemini) para perguntas abertas entra na fase 3, usando o `base-de-conhecimento.md`.
