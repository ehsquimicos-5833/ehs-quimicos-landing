import { createClient } from "npm:@supabase/supabase-js@2";

const ORIGENS = ["https://ehsquimicos.com.br", "https://www.ehsquimicos.com.br"];
const DESTINO = "contato@ehsquimicos.com.br";
const LIMITE_POR_HORA = 30;

const limpar = (v: unknown, max: number) =>
  String(v ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);

Deno.serve(async (req) => {
  const origem = req.headers.get("origin") ?? "";
  const permitida = ORIGENS.includes(origem);
  const headers = {
    "Access-Control-Allow-Origin": permitida ? origem : ORIGENS[0],
    "Access-Control-Allow-Headers": "content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
    "Vary": "Origin",
  };
  const responder = (status: number, corpo: unknown) =>
    new Response(JSON.stringify(corpo), { status, headers });

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST" || !permitida) return responder(403, { erro: "não permitido" });

  let d: Record<string, unknown>;
  try {
    d = await req.json();
    if (!d || typeof d !== "object") throw new Error();
  } catch {
    return responder(400, { erro: "formato inválido" });
  }

  // Campo escondido: só robô preenche.
  if (d.site) return responder(200, { ok: true });

  const lead = {
    nome: limpar(d.nome, 120),
    empresa: limpar(d.empresa, 160),
    email: limpar(d.email, 200),
    whatsapp: limpar(d.whatsapp, 40),
    qtd_produtos: limpar(d.qtd, 40),
  };
  if (!lead.nome || !lead.empresa || !lead.whatsapp || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return responder(400, { erro: "dados incompletos" });
  }

  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  const umaHora = new Date(Date.now() - 3_600_000).toISOString();
  const { count } = await db.from("site_leads")
    .select("id", { count: "exact", head: true }).gte("criado_em", umaHora);
  if ((count ?? 0) >= LIMITE_POR_HORA) return responder(429, { erro: "tente mais tarde" });

  const { data, error } = await db.from("site_leads").insert(lead).select("id").single();
  if (error) {
    console.error("erro ao salvar", error.message);
    return responder(500, { erro: "não foi possível salvar" });
  }

  // O pedido já está salvo. Se o e-mail falhar, email_enviado fica false.
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Site EHS Químicos <site@ehsquimicos.com.br>",
        to: [DESTINO],
        reply_to: lead.email,
        subject: `Pedido de demonstração: ${lead.empresa}`,
        text: `Nome: ${lead.nome}\nEmpresa: ${lead.empresa}\nE-mail: ${lead.email}\nWhatsApp: ${lead.whatsapp}\nProdutos químicos: ${lead.qtd_produtos}`,
      }),
    });
    if (r.ok) await db.from("site_leads").update({ email_enviado: true }).eq("id", data.id);
    else console.error("erro no e-mail", r.status);
  } catch (e) {
    console.error("erro no e-mail", e);
  }
  return responder(200, { ok: true });
});
