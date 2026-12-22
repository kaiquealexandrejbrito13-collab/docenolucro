# Doce no Lucro

## 1. Supabase
1. SQL Editor: rode `supabase/schema.sql`.
2. Edge Functions: crie `wiven-webhook`, cole o `index.ts` e **desative "Verify JWT"**.
3. Secrets da função: `WEBHOOK_TOKEN` (senha longa inventada por você)..
4. Authentication > URL Configuration: Site URL = endereço da Vercel.
5. Authentication > SMTP: configure um SMTP próprio. O padrão do Supabase é só para testes.

## 2. GitHub e Vercel
Envie o conteúdo desta pasta para um repositório **privado** e importe na Vercel. Variáveis:
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (secreta), `CHECKOUT_URL`.

## 3. Wiven
URL do webhook: `https://SEU-PROJETO.supabase.co/functions/v1/wiven-webhook?token=SEU_TOKEN`

Faça uma compra teste e confira a tabela `webhook_events`. Se o resultado for `ignorado`, ajuste os campos na função.

## Planos
R$ 47,90 = 1 mês, R$ 197 = 6 meses, R$ 297 = 12 meses.

## Teste sem pagar
`select registrar_pagamento('teste-1', 'seu@email.com', 47.90);`

Cancelamento não corta o período já pago; reembolso e chargeback bloqueiam na hora.
