# Time Marketing — memória do projeto

## Edição de vídeo: o sistema de estilos (regra permanente)

Este repositório guarda uma **biblioteca de estilos de edição** que vira skill.
Os clientes de edição de vídeo são **Scale** e **JP**. O chat "vídeo JP" é onde os vídeos
deles são editados; ele lê daqui.

### Toda vez que o usuário mandar um vídeo de referência ("gostei desse estilo")
Rode a skill **`analisar-estilo`**, sem perguntar se é pra rodar. Ela:
1. destrincha o vídeo frame a frame (`ferramentas/destrinchar_video.py`);
2. documenta o estilo em `estilos/<nome>/estilo.md` (ritmo, cortes, zoom, legenda, B-roll, SFX, trilha, cor, gancho, CTA);
3. **mescla com Scale e JP**: escreve `estilos/<nome>/aplicacao-scale.md` e `aplicacao-jp.md`
   (o que do estilo entra, o que adapta e o que NÃO entra, respeitando a identidade de cada perfil);
4. cria a skill `.claude/skills/estilo-<nome>/SKILL.md`, pronta pra ser chamada com um vídeo decupado;
5. registra no índice `estilos/INDICE.md`, faz commit e push.

### Quando chegar um vídeo decupado + "usa o estilo X"
Rode `.claude/skills/estilo-<nome>` (ou `editar-video` se o estilo não for dito): ela lê o
perfil do cliente + a aplicação do estilo pra ele e entrega o plano de edição corte a corte
(e o vídeo renderizado quando os arquivos brutos estiverem disponíveis).

### Perfis dos clientes
- `clientes/scale/perfil-edicao.md`
- `clientes/jp/perfil-edicao.md`
O perfil de cada um é a **régua**: o estilo novo se adapta ao perfil, nunca o contrário.
Se um perfil estiver incompleto, analise o estilo mesmo assim e marque nas aplicações o que
precisa ser confirmado.

### Regras
- A sessão é efêmera: tudo que for memória mora neste repo e precisa de commit + push
  (branch de trabalho indicada na sessão).
- Vídeos baixados ficam no scratchpad, não no repo (só entram no repo frames-chave escolhidos,
  em `estilos/<nome>/frames-chave/`, poucos e pequenos).
- Escreva em português, direto, sem enrolação.
