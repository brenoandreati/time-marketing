# Briefing de design do CRM (impeccable · shape)

Modo: **Operate**. Quem usa está no meio de uma tarefa (responder, mover, marcar visita), então a interface some e a tarefa aparece.

## 1. Quem usa e quando
- **A atendente**, no celular, entre uma conversa e outra. Ela precisa ver em 2 segundos quem está esperando resposta.
- **A Donna**, no computador, uma vez por dia. Ela quer o mês em uma tela.
- **O Breno**, no computador, para acompanhar a origem dos contatos e a configuração do robô.

## 2. Resultado
- A tarefa principal é **responder quem está esperando e mover o contato para a próxima etapa**.
- Para a atendente, sucesso é zerar a caixa "sem resposta".
- Para a Donna, sucesso é ler o painel sem precisar perguntar nada a ninguém.

## 3. Direção (proposta, depende da dúvida 1 do plano)
- **Mundo:** a agenda de uma cerimonialista. Papel creme, tinta preta e o dourado usado só onde há ação ou atenção. É uma ferramenta calma e precisa, sem cara de painel de startup.
- **Tipografia:**
  - Figtree em toda a interface: botões, rótulos, tabelas e números.
  - Playfair Display só no título de cada tela e no nome do contato na ficha.
  - Nada de fonte decorativa em rótulo ou dado.
- **Cor:**
  - Comedida. O dourado escuro (texto e bordas, com contraste AA) e o dourado claro (preenchimento com texto escuro) marcam ação principal, seleção e estado.
  - As 7 etapas ganham tons próprios e discretos, só no marcador e nunca no fundo do card inteiro.
  - Tem modo escuro.
- **Momento-foco:** a fila "Esperando resposta" no topo do Painel e da Caixa de entrada, com o tempo de espera de cada contato.

## 4. O que muda em relação ao protótipo (melhorias de uso)
| Protótipo | CRM |
|---|---|
| Ficha em janela modal | Ficha em página própria, com link direto. No computador ela abre ao lado da lista |
| Funil com 7 colunas rolando de lado no celular | No celular, uma etapa por vez, com abas de etapa e contagem. No computador, o kanban com arrastar |
| Menu em abas no topo | Menu lateral no computador e barra de abas embaixo no celular, ao alcance do polegar |
| "WhatsApp" abre o wa.me | Caixa de entrada com conversa, resposta, janela de 24h e Assumir/Devolver ao robô |
| Mudança de etapa sem retorno | Aviso "Movido para Orçamento enviado" com Desfazer por alguns segundos, e registro no histórico |
| Excluir com clique duplo | Mantém a confirmação em dois passos, mais o registro no histórico |
| Telas vazias com "Nada agendado" | Estado vazio que ensina, por exemplo: "Marque a visita na ficha do contato e ela aparece aqui" |
| Sem carregamento | Esqueleto das linhas enquanto carrega e erro com "Tentar de novo" |

## 5. Volumes e estados
- **Contatos:** de 0 a cerca de 2.000 por ano. A lista pagina a partir de 50 e a busca acontece no servidor.
- **Funil:** cada coluna pode ter de 0 a 100 cards. A coluna rola sozinha e mostra o contador.
- **Conversas:** de 1 a centenas de mensagens. Ao abrir, carregam as 50 últimas.
- **Nomes:** podem vir longos, ou só como telefone (perfil sem nome). Sempre corto com reticências e mostro o nome completo na ficha.
- **Estados a cobrir:** primeiro acesso (sem contatos), carregando, erro de rede, sem permissão, janela de 24h fechada, robô pausado, mensagem que falhou ao enviar.

## 6. Limites
- Componentes padrão: botões, selects, tabelas e diálogos nativos. Nada de controle inventado.
- Animação de no máximo 200 ms e só quando algo muda de estado.
- Nada de gráfico decorativo. O painel usa barras simples e números grandes.
- Sem foto de banco de imagem. A logo da Donna fica no menu.

## 7. Decisões que não vou inventar
- Cores finais (dúvida 1).
- Modelos de mensagem (templates) aprovados na Meta: vêm da conta do Breno na Fase 4.
- Quem pode excluir contato. A proposta é que só `admin` possa. Confirmar.
