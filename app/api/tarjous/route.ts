import { NextResponse } from "next/server";
import { CONTACT } from "../../site-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SERVICE_NAMES: Record<string, string> = {
  yard: "Piha- ja talkkarityöt",
  home: "Kotiapu ja siivous",
  wood: "Puu- ja polttopuutyöt",
  snow: "Lumityöt",
  clear: "Tyhjennys ja poisvienti",
};

type Quote = {
  palvelu: string;
  nimi: string;
  puhelin: string;
  sahkoposti: string | null;
  postinumero: string;
  osoite: string | null;
  ajankohta: string | null;
  kuvaus: string;
  lisapalvelu: boolean;
  arvio: { tunnit: number; matka: string; hinta: number } | null;
};

// Kevyt muistinvarainen rajoitin roskapostia vastaan (per palvelininstanssi).
const recent = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > 5;
}

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, max);
}

function longText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").trim().slice(0, max);
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function parse(body: Record<string, unknown>): { quote?: Quote; error?: string } {
  const palvelu = text(body.palvelu, 20);
  const nimi = text(body.nimi, 120);
  const puhelin = text(body.puhelin, 30);
  const sahkoposti = text(body.sahkoposti, 160).toLowerCase();
  const postinumero = text(body.postinumero, 5);
  const kuvaus = longText(body.kuvaus, 2000);

  if (!SERVICE_NAMES[palvelu]) return { error: "Valitse palvelu." };
  if (nimi.length < 2) return { error: "Anna nimi." };
  if (!/^[+0-9][0-9 -]{5,25}$/.test(puhelin)) return { error: "Tarkista puhelinnumero." };
  if (sahkoposti && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sahkoposti)) return { error: "Tarkista sähköpostiosoite." };
  if (!/^\d{5}$/.test(postinumero)) return { error: "Anna viisinumeroinen postinumero." };
  if (kuvaus.length < 3) return { error: "Kerro lyhyesti, mitä työ koskee." };

  let arvio: Quote["arvio"] = null;
  const a = body.arvio as Record<string, unknown> | null | undefined;
  if (a && typeof a === "object" && Number.isFinite(a.tunnit) && Number.isFinite(a.hinta)) {
    arvio = { tunnit: Number(a.tunnit), matka: text(a.matka, 40), hinta: Number(a.hinta) };
  }

  return {
    quote: {
      palvelu,
      nimi,
      puhelin,
      sahkoposti: sahkoposti || null,
      postinumero,
      osoite: text(body.osoite, 200) || null,
      ajankohta: text(body.ajankohta, 120) || null,
      kuvaus,
      lisapalvelu: body.lisapalvelu === true,
      arvio,
    },
  };
}

async function saveToSupabase(quote: Quote) {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return "skipped" as const;
  const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/pihapaku_quotes`, {
    method: "POST",
    headers: {
      apikey: key,
      // Vanhat service_role-avaimet ovat JWT:itä; uudet sb_secret_-avaimet riittävät apikey-otsakkeessa.
      ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}),
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      service: quote.palvelu,
      name: quote.nimi,
      phone: quote.puhelin,
      email: quote.sahkoposti,
      postal_code: quote.postinumero,
      address: quote.osoite,
      preferred_time: quote.ajankohta,
      description: quote.kuvaus,
      needs_extra: quote.lisapalvelu,
      estimate: quote.arvio,
    }),
  });
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${await response.text()}`);
  return "saved" as const;
}

async function sendEmail(payload: Record<string, unknown>) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!key || !from) return "skipped" as const;
  const base = (process.env.RESEND_API_URL ?? "https://api.resend.com").replace(/\/$/, "");
  const response = await fetch(`${base}/emails`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, ...payload }),
  });
  if (!response.ok) throw new Error(`Resend ${response.status}: ${await response.text()}`);
  return "sent" as const;
}

function operatorEmail(quote: Quote) {
  const service = SERVICE_NAMES[quote.palvelu];
  const rows: [string, string][] = [
    ["Palvelu", service],
    ["Nimi", quote.nimi],
    ["Puhelin", quote.puhelin],
    ["Sähköposti", quote.sahkoposti ?? "–"],
    ["Postinumero", quote.postinumero],
    ["Osoite", quote.osoite ?? "–"],
    ["Toivottu ajankohta", quote.ajankohta ?? "–"],
    ["Poisvienti / toinen tekijä", quote.lisapalvelu ? "Kyllä" : "Ei"],
    ["Laskurin arvio", quote.arvio ? `${quote.arvio.hinta.toFixed(2).replace(".", ",")} € (${quote.arvio.tunnit} h, ${quote.arvio.matka})` : "–"],
  ];
  const textBody = [...rows.map(([k, v]) => `${k}: ${v}`), "", "Työn kuvaus:", quote.kuvaus].join("\n");
  const html = `<h2>Uusi tarjouspyyntö – PihaPaku</h2><table cellpadding="4">${rows
    .map(([k, v]) => `<tr><td><b>${escapeHtml(k)}</b></td><td>${escapeHtml(v)}</td></tr>`)
    .join("")}</table><p><b>Työn kuvaus:</b><br>${escapeHtml(quote.kuvaus).replace(/\n/g, "<br>")}</p>`;
  return {
    to: [process.env.QUOTE_TO_EMAIL ?? CONTACT.email],
    ...(quote.sahkoposti ? { reply_to: quote.sahkoposti } : {}),
    subject: `PihaPaku tarjouspyyntö: ${service} – ${quote.nimi} (${quote.postinumero})`,
    text: textBody,
    html,
  };
}

function customerEmail(quote: Quote) {
  const service = SERVICE_NAMES[quote.palvelu];
  const textBody = `Hei ${quote.nimi},\n\nkiitos tarjouspyynnöstä (${service}). Palaamme asiaan mahdollisimman pian.\nKiireellisissä asioissa soita ${CONTACT.phone}.\n\nYstävällisin terveisin\nPihaPaku\n${CONTACT.phone} · ${CONTACT.email}`;
  return {
    to: [quote.sahkoposti!],
    reply_to: CONTACT.email,
    subject: "Kiitos tarjouspyynnöstä – PihaPaku",
    text: textBody,
    html: `<p>${escapeHtml(textBody).replace(/\n/g, "<br>")}</p>`,
  };
}

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Virheellinen pyyntö." }, { status: 400 });
  }

  // Roskapostiansa: ihminen ei täytä piilotettua kenttää.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Liian monta pyyntöä. Yritä hetken päästä uudelleen." }, { status: 429 });
  }

  const { quote, error } = parse(body);
  if (!quote) return NextResponse.json({ error }, { status: 400 });

  const [saved, mailed] = await Promise.allSettled([saveToSupabase(quote), sendEmail(operatorEmail(quote))]);
  if (saved.status === "rejected") console.error("Tarjouksen tallennus epäonnistui", saved.reason);
  if (mailed.status === "rejected") console.error("Tarjoussähköposti epäonnistui", mailed.reason);

  const delivered =
    (saved.status === "fulfilled" && saved.value === "saved") ||
    (mailed.status === "fulfilled" && mailed.value === "sent");

  if (!delivered) {
    const notConfigured =
      saved.status === "fulfilled" && saved.value === "skipped" && mailed.status === "fulfilled" && mailed.value === "skipped";
    return NextResponse.json(
      { error: notConfigured ? "Lähetys ei ole käytössä." : "Lähetys epäonnistui." },
      { status: 503 },
    );
  }

  if (quote.sahkoposti && mailed.status === "fulfilled" && mailed.value === "sent" && process.env.QUOTE_CONFIRMATION !== "off") {
    await sendEmail(customerEmail(quote)).catch((err) => console.error("Vahvistusviesti epäonnistui", err));
  }

  return NextResponse.json({ ok: true });
}
