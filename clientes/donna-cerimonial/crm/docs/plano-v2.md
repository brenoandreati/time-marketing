# Plano v2: CRM do Donna com a funcionalidade e a simplicidade de um CRM de WhatsApp (ref.: Datacrazy)

Referência lida em 24/12/2026: datacrazy.io (home, /planos, /whatsapp-crazy-ia). Copiamos a **lógica**
(tudo num lugar só, cada conversa vira negócio, funil com números), não a marca nem o visual:
o CRM continua preto, creme e dourado do Donna.

## O que a referência tem × o que o CRM do Donna já tem

| Recurso da referência | No CRM do Donna hoje | Plano |
|---|---|---|
| Kanban de negócios (nome, valor, responsável, data, origem, atividades) | funil por etapa | **B1:** card mais completo + ganho/perdido com motivo |
| Conversas WhatsApp, "cada conversa vira um negócio" | Atendimento + conversa na ficha | já feito (M3) |
| Multiatendimento (responsável por conversa) | responsável na ficha | **B1:** filtro "minhas conversas" |
| Atividades no card ("Sem atividades") | não tem | **B1:** tarefas com data + lista "Hoje" |
| Etiquetas | não tem (o robô tem) | **B1:** etiquetas no contato |
| Dashboard: total / ganhos / perdidos / em aberto, conversão por origem, tempo por etapa | tela Painel "em construção" | **B2:** Painel com esses números |
| Agenda | "em construção" | **B2:** visitas, eventos e tarefas por dia |
| Automações | não tem | **B3:** regras prontas de ligar/desligar (sem editor complicado) |
| IA (intenção, sentimento, assistente) | não tem | **B4:** resumo da conversa e sugestão de resposta |
| Campanhas / disparo em massa no WhatsApp | não tem | **B5 (depois):** só com modelo aprovado pela Meta |
| Instagram Direct | fora do escopo da especificação | fica de fora |
| API, webhooks, MCP, vários funis ilimitados | não precisa para um cerimonial | fica de fora |

## Blocos

**B1. Funil completo e tarefas** (maior ganho no dia a dia) — **feito em 24/12/2026, ver `b1.md`**
- Card do funil: nome, tipo e data do evento, valor, responsável, origem, próxima tarefa.
- Marcar **Ganho** ou **Perdido** (com motivo: preço, data ocupada, fechou com outro, sumiu).
- **Tarefas**: "ligar", "mandar proposta", "visita" com data e responsável; tela "Hoje" com o que vence hoje e o que atrasou.
- **Etiquetas** livres no contato (ex.: "indicação", "orçamento enviado").
- Atendimento: filtro "minhas conversas".

**B2. Painel e Agenda** — **feito em 24/12/2026, ver `b2.md`**
- Painel: contatos no mês, em aberto, ganhos, perdidos, valor fechado, conversão por origem, tempo médio por etapa.
- Agenda: semana e mês com visitas ao espaço, datas de evento e tarefas.

**B3. Automações simples** — **feito em 24/12/2026, ver `b3.md`** (liga/desliga, sem montar fluxo)
- Mudou para "Visita agendada" → cria tarefa de confirmar a visita no dia anterior.
- Contato esperando resposta há mais de 2 horas → aviso no Painel.
- Sem movimento há 7 dias → tarefa "retomar contato".
- Mensagem automática para o cliente **não** entra aqui: fora das 24h a Meta exige modelo aprovado e cobra.

**B4. IA no atendimento** (opcional, gasta por uso)
- Resumo da conversa em 3 linhas na ficha; sugestão de resposta que a atendente edita antes de enviar;
  preencher sozinho tipo de evento, data e convidados a partir da conversa.
- Precisa de uma chave de IA guardada como segredo na Cloudflare. Nunca envia nada sozinha.

**B5. Campanhas** (só depois, com cuidado)
- Disparo para uma lista usando modelo aprovado pela Meta, respeitando quem pediu para sair.
  Cada mensagem é cobrada pela Meta. Decidir só depois de B1 a B3 em uso.

## Simplicidade (regras de produto)
- 5 telas no menu: Painel, Funil, Atendimento, Agenda, Clientes.
- Toda ação no máximo a 2 toques no celular.
- Nada de configuração obrigatória: vem pronto com as etapas e motivos do Donna.

## Continua valendo
- Sem preço inventado, segredos só em `wrangler secret`, consultas filtradas por workspace,
  testes e revisão de segurança no fim de cada bloco, commits pequenos em português.
- Publicação ainda depende da permissão D1 no token da Cloudflare.
