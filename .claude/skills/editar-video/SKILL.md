---
name: editar-video
description: O editor do time. Pega um vídeo decupado (transcrição/roteiro com tempos e/ou os arquivos brutos) da Scale ou do JP e aplica um estilo da biblioteca `estilos/`, entregando o plano de edição corte a corte e, se houver os arquivos, o vídeo renderizado. Use quando disserem "edita esse vídeo no estilo X", "decupei esse vídeo", "aplica o estilo X pro JP/Scale", "qual estilo usar nesse vídeo".
---

# Editar vídeo com um estilo da biblioteca

## 1. Entradas
- **Cliente:** Scale ou JP. Leia `clientes/<cliente>/perfil-edicao.md`.
- **Estilo:** o nome dito pelo usuário. Se não disse, leia `estilos/INDICE.md` e sugira o que melhor combina com o vídeo (1 linha de por quê) e siga com ele.
- **Decupagem:** falas com tempo de entrada/saída, takes bons, B-rolls disponíveis. Se vier só o bruto, transcreva (Gemini) e decupe você: tire respiros, erros, repetições.

## 2. Ler o estilo
`estilos/<nome>/estilo.md` + `estilos/<nome>/aplicacao-<cliente>.md`. Quem manda são os parâmetros da **aplicação do cliente** (a receita final), não os do estilo cru.

## 3. Plano de edição (sempre entregue)
Tabela corte a corte:
| # | entra–sai no bruto | tempo no final | fala | enquadramento/zoom | legenda (texto, destaque) | B-roll/elemento | SFX/trilha | transição |

Depois: gancho escolhido (e 2 alternativas), trilha (clima + BPM; não invente música "em alta"), capa, e um checklist da assinatura do estilo pra conferir no fim.

## 4. Render (quando os arquivos estiverem disponíveis)
- Monte com ffmpeg (ou gere projeto/roteiro pra CapCut/Premiere se o usuário edita lá).
- Confira o resultado extraindo frames do render (`ferramentas/destrinchar_video.py`) e comparando com os frames-chave do estilo.
- Entregue o arquivo com `SendUserFile`.
