# Tarefa: finalizar a configuração do app "donna atendimento" no Meta for Developers

Você está no navegador do Breno, já logado no Meta for Developers. O objetivo é deixar o app pronto para que mensagens reais de WhatsApp enviadas ao número de teste cheguem ao nosso robô (um webhook já pronto na Cloudflare).

## Dados

- App: **donna atendimento** (App ID `1553465796590063`)
- Business ID: `2366172947124477`
- Número de teste: +1 (555) 139-4117, Phone Number ID `1542576342264945`
- URL de callback do webhook: `https://donna-whatsapp.brenoandreati.workers.dev/webhook`
- Token de verificação do webhook: `donna-f16baf9fbc5a9da7d3ed0714`
- URL da Política de Privacidade: `https://donna-whatsapp.brenoandreati.workers.dev/privacidade`
- Destinatário de teste já cadastrado: +55 27 99971-5520

## NÃO FAÇA (importante)

- **Não** clique em "Adicionar número de telefone" nem registre nenhum número. O número oficial da Donna não pode ir para a API agora.
- **Não** clique em "Gerar token" nem "Gerar novo token". Gerar um novo token derruba o que está configurado no robô.
- **Não** use "Enviar mensagem" com modelo (template).
- **Não** adicione forma de pagamento, não inicie verificação da empresa, não envie o app para análise (App Review).
- **Não** remova a assinatura do webhook nem altere a URL se ela já estiver igual à de cima.
- Se alguma tela pedir senha, código de e-mail, 2FA ou dados de cartão, **pare e avise o Breno**.

## Passo 1: conferir o webhook e disparar um teste

1. Abra: `https://developers.facebook.com/apps/1553465796590063/use_cases/customize/wa-configurations-v2/?business_id=2366172947124477&use_case_enum=WHATSAPP_BUSINESS_MESSAGING`
2. Expanda **Configurar webhooks**.
3. Confira se **URL de callback** é exatamente `https://donna-whatsapp.brenoandreati.workers.dev/webhook`.
   - Se for diferente: troque, preencha o **Verificar token** com `donna-f16baf9fbc5a9da7d3ed0714` e clique em **Verificar e salvar**.
4. Na tabela **Campos do webhook**, encontre a linha **messages**:
   - Se estiver "Cancelou a assinatura", ligue a chave para **Assinado**.
   - Clique em **Teste** nessa linha e depois em **Enviar para meu servidor** (ou equivalente).
5. Anote a hora do teste e se apareceu alguma mensagem de erro.

## Passo 2: preencher as configurações básicas do app

1. No menu da esquerda, abra **Configurações do app → Básico** (ou acesse `https://developers.facebook.com/apps/1553465796590063/settings/basic/`).
2. Preencha somente o que estiver vazio:
   - **URL da Política de Privacidade:** `https://donna-whatsapp.brenoandreati.workers.dev/privacidade`
   - **URL dos Termos de Serviço** (se pedir): a mesma URL acima
   - **Categoria:** "Negócios e páginas" (ou a opção mais próxima de mensagens/negócios)
   - **E-mail de contato:** se já estiver preenchido, mantenha
   - **Ícone do app (1024x1024):** se for obrigatório e não houver arquivo disponível, **pule e avise o Breno**
3. Clique em **Salvar alterações**.

## Passo 3: publicar o app

1. No menu da esquerda, clique em **Publicar** (aparecia como "Não publicado").
2. Se a página listar pendências, resolva só as que forem campos do Passo 2. Qualquer outra pendência (verificação da empresa, análise, pagamento): **não faça, apenas anote**.
3. Se o botão **Publicar** estiver disponível, clique e confirme.

## Ao terminar, responda ao Breno com

- Se o webhook estava com a URL certa e se **messages** está Assinado
- Hora em que clicou em **Teste** no campo messages
- Se o app ficou **Publicado** ou, se não, quais pendências a Meta mostrou (copie o texto)
- Qualquer tela em que você parou por segurança

Depois disso o Breno manda "oi" do celular para +1 555 139 4117 para testar o robô.
