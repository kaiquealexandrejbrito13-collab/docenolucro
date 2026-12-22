import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";
// ATENÇÃO: nomes de campos e eventos são suposições comuns. Ajuste com um envio real da Wiven.
const PAGO = ["paid","approved","aprovado","pago","renewed","renovada","purchase_approved","subscription_renewed"];
const ESTORNO = ["refunded","reembolsado","chargeback","chargedback","purchase_refunded"];

Deno.serve(async (req) => {
  const token = new URL(req.url).searchParams.get("token");
  const secret = Deno.env.get("WEBHOOK_TOKEN");
  if (!secret || token !== secret) return new Response("negado", { status: 401 });
  const b = await req.json().catch(() => null);
  if (!b) return new Response("json inválido", { status: 400 });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const d = b.data ?? b;
  const email = String(d.customer?.email ?? d.buyer?.email ?? d.client?.email ?? d.email ?? "").trim().toLowerCase();
  const ev = [b.event, b.type, b.status, d.status, d.payment?.status].map((v) => String(v ?? "").toLowerCase().replaceAll(".", "_"));
  const now = new Date().toISOString();
  let result = "ignorado", error = null;

  if (email && ev.some((e) => ESTORNO.includes(e))) {
    ({ error } = await db.from("subscribers").update({ status: "blocked", updated_at: now }).eq("email", email));
    result = "bloqueado";
  } else if (email && ev.some((e) => PAGO.includes(e))) {
    const tx = String(d.transaction_id ?? d.transaction?.id ?? d.payment?.id ?? d.id ?? "");
    // valor em reais; se a Wiven enviar em centavos, divida por 100
    const valor = Number(d.amount ?? d.value ?? d.payment?.amount ?? d.total ?? 0);
    if (tx) {
      const r = await db.rpc("registrar_pagamento", { p_tx: tx, p_email: email, p_valor: valor });
      error = r.error;
      result = r.data ?? "erro";
      if (result === "liberado" || result === "repetido") {
        // cria o usuário já com e-mail confirmado
        const u = await db.auth.admin.createUser({ email, email_confirm: true });
        if (u.error && u.error.code !== "email_exists") error = u.error;
      }
    } else result = "sem id da transação";
  }
  await db.from("webhook_events").insert({ payload: b, result: error ? "erro: " + error.message : result });
  return new Response(error ? "erro" : result, { status: error ? 500 : 200 });
});
