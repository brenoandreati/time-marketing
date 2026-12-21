# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack
Decidido pelo Breno na especificação (`CRM-Donna-Claude-Code.md`): Cloudflare Workers (API) + Workers Assets (telas) + D1 (banco). Front em HTML, CSS e JavaScript puros. WhatsApp só pela Cloud API oficial da Meta. Segredos só em `wrangler secret`.

## Users
- **Equipe de atendimento da Donna (Cecília e quem mais atender):** passa o dia respondendo WhatsApp, quase sempre pelo celular. Precisa saber quem está esperando resposta e em que ponto está cada contato.
- **Donna (dona):** quer ver o mês: quantos contatos, quantos contratos, valor fechado, visitas da semana.
- **Breno (gestor de Instagram, tráfego e robô):** acompanha a origem dos contatos e mexe na configuração.

## Product Purpose
Hoje os contatos chegam pelo Instagram e pelo WhatsApp e se perdem: ninguém sabe quem já recebeu orçamento, quem marcou visita e quem fechou. O CRM transforma cada contato em um card no funil (novo, atendimento, orçamento, visita, fechado, realizado, perdido), com ficha, agenda, painel e as conversas do WhatsApp dentro do sistema. Sucesso: nenhum contato fica sem resposta sem que alguém veja.

## Positioning
Feito para cerimonial de casamento e 15 anos: o funil tem as etapas reais da venda (visita ao espaço, contrato, evento realizado), e a ficha guarda data do evento, convidados e valor. O robô de WhatsApp e a equipe dividem a mesma conversa, com "Assumir conversa".

## Operating Context
- Atendimento acontece no WhatsApp (número de teste hoje; número oficial da Donna ainda será migrado).
- Robô atual: app "donna atendimento" na Meta, webhook num Worker da Cloudflare.
- Uso no celular durante o dia e no computador no escritório.
- Fuso: America/Sao_Paulo. Moeda: real.

## Capabilities and Constraints
- Login com papel `admin` ou `atendente`. Tudo filtrado por `workspace_id` (pode virar produto para outros cerimoniais).
- Janela de 24h da Meta: fora dela, só template aprovado.
- Fora do escopo agora: pagamentos, contratos em PDF, Google Agenda, Instagram Direct, multi-idioma, app de celular.
- Não guardar CPF nem cartão (LGPD).

## Brand Commitments
- Nome: Donna Cerimonial & Eventos. Na fala, "o Donna", no masculino. Bordão "Vem pro Donna" (uso em marketing, não na interface).
- Identidade usada no sistema de conteúdo: preto, creme e dourado; Playfair Display + Figtree; logo em `../logo-donna.png`.
- Protótipo do CRM (`design/index.html`) usa vinho e rosa com DM Serif Display + DM Sans. **Qual das duas vale para o CRM está em aberto** (pergunta 1 do plano).
- Tom: acolhedor, direto, prático.

## Evidence on Hand
- Protótipo funcional: `design/index.html` (telas Painel, Funil, Clientes, Agenda, WhatsApp e ficha em modal).
- Nenhum dado real de contato no repositório. Não inventar contatos, valores ou métricas; dados de teste ficam marcados como teste.

## Product Principles
1. Quem está esperando resposta aparece primeiro, sempre.
2. Uma ação comum (responder, mudar etapa, marcar visita) leva um toque a partir da ficha.
3. O celular é a tela principal da equipe, não uma versão reduzida.
4. Nada é apagado ou enviado sem a pessoa ver o que vai acontecer.
5. Toda mudança fica registrada no histórico.

## Accessibility & Inclusion
WCAG 2.1 AA: contraste, foco visível, alvos de toque de 44px, funcionamento sem arrastar (seletor de etapa), respeito a movimento reduzido.
