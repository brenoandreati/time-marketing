# Lara 15 anos: como colocar a página no ar (uns 5 minutos)

Festa: **12/12, às 19h**. A página aceita fotos até **20/12** (dá pra mudar em `ACEITA_ATE`, no `Code.gs`).

As fotos caem na pasta do Drive: https://drive.google.com/drive/folders/1rDcAe9gd_HbNvbt1fRSNoHhq8DfsNIAX

Faça isso logado na **mesma conta do Google que é dona dessa pasta** (ou que pode editá-la). Se for outra conta, o envio falha.

## 1. Criar o projeto
1. Abra **script.google.com** e clique em **Novo projeto**.
2. Clique em "Projeto sem título" e dê o nome **Fotos Lara 15 anos**.

## 2. Colar os 2 arquivos
1. Apague o que estiver no `Código.gs` e cole todo o conteúdo de `apps-script/Code.gs`.
2. Clique no **+** ao lado de "Arquivos", escolha **HTML** e dê o nome **Pagina** (sem acento e sem ".html").
3. Apague o que vier dentro dele e cole todo o conteúdo de `apps-script/Pagina.html`.
4. Salve (Ctrl+S).

## 3. Autorizar (só uma vez)
1. No menu de funções lá em cima, escolha **configurar** e clique em **Executar**.
2. O Google vai pedir permissão. Clique em **Revisar permissões**, escolha a sua conta e depois em **Avançado → Acessar Fotos Lara 15 anos (não seguro)** e **Permitir**.
   - O aviso de "não seguro" aparece porque o script é seu e não passou pela verificação do Google. É normal.
3. No **Registro de execução**, tem que aparecer "Tudo certo!" com o nome da pasta. Se der erro, a conta logada não tem acesso à pasta.

## 4. Publicar
1. Clique em **Implantar → Nova implantação**.
2. Na engrenagem, escolha **App da Web**.
3. Configure assim:
   - **Executar como:** Eu (sua conta)
   - **Quem pode acessar:** **Qualquer pessoa** ← importante, é isso que dispensa o login do convidado
4. Clique em **Implantar** e copie o **URL do app da Web** (termina em `/exec`).

## 5. Testar e mandar o link
1. Abra o link no **celular, numa aba anônima**, e envie uma foto de teste. Ela tem que aparecer na pasta.
2. Mande o link pro Claude, que ele gera o QR definitivo e o PDF do centro de mesa pra gráfica.

## Se precisar mudar algo depois
- Depois de editar o código, vá em **Implantar → Gerenciar implantações → lápis (editar) → Versão: Nova versão → Implantar**. Assim o link (e o QR) continua o mesmo.
- **Nunca** crie uma "Nova implantação" depois de imprimir, porque isso gera um link novo e o QR impresso para de funcionar.

## Depois da festa
Compartilhe a pasta com a família, ou baixe tudo (botão direito → Fazer download, que gera um .zip).
Cada arquivo fica com o nome de quem enviou, por exemplo `Tia Ana - 21-14-03 - k3f9.jpg`.
