// Qui offre à qui : tirage au sort fait sur le serveur, résultat envoyé à chaque participant par e-mail (Resend).
// L'organisateur ne voit jamais les résultats. Il reçoit une confirmation et un lien de gestion pour renvoyer un e-mail.
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ORIGINS = ["https://qui-offre-a-qui.fr", "https://www.qui-offre-a-qui.fr", "https://jeremstyke.github.io", "http://localhost:8000"];
const SITE = "https://qui-offre-a-qui.fr";
const FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq";
const FROM = "Qui offre à qui <tirage@qui-offre-a-qui.fr>";
const REPLY = "contact@cvlibre.com";
const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
const MAX_PARTS = 40, MAX_PAR_HEURE = 6, MAX_RENVOIS = 30;
const NOMS: Record<string, string> = { noel: "Père Noël secret", nouvelan: "Échange de cadeaux du Nouvel An", stnicolas: "Saint-Nicolas", anniv: "Échange de cadeaux d'anniversaire", collegues: "Échange de cadeaux entre collègues", amis: "Échange de cadeaux entre amis", classe: "Échange de cadeaux de fin d'année", ange: "Jeu de l'ange gardien", autre: "Échange de cadeaux" };

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : SITE, "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST,GET,OPTIONS", "Vary": "Origin" };
}
const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const court = (s: unknown, n: number) => String(s ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);
async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function rnd(n: number) { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
// Même encodage que le site (tool.js) pour que la page de résultat fonctionne sans serveur
function code(o: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(o));
  let r = ""; for (const b of bytes) r += String.fromCharCode(b ^ 23);
  return btoa(r).replace(/=+$/, "");
}
const SECRET = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "x";
async function sig(tid: number, idx: number) { return (await sha(`abo|${tid}.${idx}|${SECRET}`)).slice(0, 16); }
async function jeton(tid: number, idx: number) { return `${tid}.${idx}.${await sig(tid, idx)}`; }
async function abonner(p: string, source: string) {
  const m = /^(\d+)\.(\d+)\.([a-f0-9]{16})$/.exec(p || "");
  if (!m || (await sig(+m[1], +m[2])) !== m[3]) return false;
  const { data: x } = await sb.from("qoaq_participants").select("nom,email").eq("tirage_id", +m[1]).eq("idx", +m[2]).maybeSingle();
  if (!x) return false;
  const { data: t } = await sb.from("qoaq_tirages").select("occasion").eq("id", +m[1]).maybeSingle();
  await sb.from("qoaq_abonnes").upsert({ email: x.email, prenom: x.nom, source, occasion: t?.occasion || null, actif: true, desabo_at: null }, { onConflict: "email" });
  return true;
}
// Inscription directe par adresse (formulaire du site, bouton dans l'e-mail de l'organisateur) : jeton signé, double opt-in
const b64u = (x: string) => btoa(unescape(encodeURIComponent(x))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deb64u = (x: string) => { try { return decodeURIComponent(escape(atob(x.replace(/-/g, "+").replace(/_/g, "/")))); } catch { return ""; } };
async function sigE(e: string, src: string) { return (await sha(`aboe|${e}|${src}|${SECRET}`)).slice(0, 16); }
async function jetonE(e: string, src: string) { return `${b64u(e)}.${src}.${await sigE(e, src)}`; }
async function abonnerE(tok: string) {
  const m = /^([A-Za-z0-9_-]{4,400})\.([a-z]{2,12})\.([a-f0-9]{16})$/.exec(tok || "");
  if (!m) return false;
  const e = deb64u(m[1]).toLowerCase();
  if (!EMAIL.test(e) || (await sigE(e, m[2])) !== m[3]) return false;
  await sb.from("qoaq_abonnes").upsert({ email: e, source: m[2], actif: true, desabo_at: null }, { onConflict: "email" });
  return true;
}
let KEY = "";
async function cle() {
  if (KEY) return KEY;
  KEY = Deno.env.get("RESEND_QOAQ") || "";
  if (!KEY) { const { data } = await sb.from("tm_cfg").select("v").eq("k", "resend_qoaq").maybeSingle(); KEY = data?.v || ""; }
  return KEY;
}
function dateFr(d: string | null) {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return "";
  return new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" });
}
function cadre(titre: string, corps: string, pied: string) {
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#f3f6f4"><div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;background:#fff;color:#1d2a26">
<div style="height:8px;background:repeating-linear-gradient(-45deg,#b3263a 0 12px,#ffffff 12px 18px,#1f6b4f 18px 30px,#ffffff 30px 36px)"></div>
<div style="padding:24px 24px 8px"><p style="margin:0 0 4px;font-size:13px;color:#5b6b66">Qui offre à qui</p><h1 style="font-size:22px;line-height:1.3;margin:0 0 16px">${titre}</h1>${corps}</div>
<div style="padding:16px 24px 24px;font-size:12px;line-height:1.5;color:#5b6b66;border-top:1px solid #e2e8e5">${pied}</div></div></body></html>`;
}
const bouton = (url: string, txt: string) => `<p style="margin:20px 0"><a href="${esc(url)}" style="display:inline-block;background:#b3263a;color:#fff;text-decoration:none;font-weight:bold;padding:14px 22px;border-radius:10px">${txt}</a></p>`;


// 9 déc 2026 : rappel 7 jours avant l'échange, seulement pour les participants qui l'ont demandé sur leur page de résultat
const IDEES: Record<string, string[][]> = {"5": [["Bonbons originaux", "Toujours un succès", "bonbons originaux"], ["Chaussettes fantaisie", "Drôles et utiles", "chaussettes fantaisie"], ["Baume à lèvres", "Indispensable en hiver", "baume levres"], ["Mini plante grasse", "Un peu de vert", "mini plante grasse"]], "10": [["Mug original", "Un classique qui fait toujours plaisir", "mug cadeau original"], ["Chaussettes de Noël", "Drôles et douillettes", "chaussettes noel fantaisie"], ["Jeu de cartes d'apéro", "Pour rire entre amis", "jeu de cartes apero"], ["Bougie parfumée", "Une ambiance cocooning", "bougie parfumee"]], "20": [["Plaid tout doux", "Pour les soirées d'hiver", "plaid polaire doux"], ["Jeu de société rapide", "Une partie en 15 minutes", "jeu de societe ambiance"], ["Coffret thé ou café", "Pour les gourmands", "coffret the cadeau"], ["Lampe veilleuse", "Jolie sur une table de nuit", "lampe veilleuse deco"]], "30": [["Enceinte Bluetooth", "Petite mais puissante", "enceinte bluetooth portable"], ["Coffret cocktail", "Pour jouer au barman", "coffret cocktail"], ["Livre de recettes", "Du nouveau en cuisine", "livre de recettes"], ["Gourde isotherme", "Utile tous les jours", "gourde isotherme inox"]], "15": [["Coffret de thés", "Pour les pauses gourmandes", "coffret the"], ["Jeu de cartes rapide", "Parfait pour les soirées", "jeu de cartes ambiance"], ["Bougie parfumée", "Une ambiance cocooning", "bougie parfumee"], ["Chaussettes de Noël", "Drôles et douillettes", "chaussettes noel fantaisie"]], "100": [["Casque à réduction de bruit", "Pour les trajets et le télétravail", "casque reduction de bruit"], ["Friteuse sans huile", "Servira tous les jours", "friteuse sans huile"], ["Liseuse", "Des milliers de livres dans la poche", "liseuse"], ["Appareil photo instantané", "Des souvenirs tout de suite", "appareil photo instantane"]], "50": [["Écouteurs sans fil", "Un vrai cadeau plaisir", "ecouteurs sans fil"], ["Appareil à fondue ou raclette", "Pour les repas à plusieurs", "appareil raclette"], ["Lampe de lecture", "Pour les lecteurs du soir", "lampe de lecture led"], ["Coffret jeu de société expert", "Des heures de jeu", "jeu de societe strategie"]]};
const TAG = "quioffreaqui-21";
function cleIdees(b: string) { const n = Number(b) || 20; const ks = Object.keys(IDEES).map(Number).sort((a, c) => a - c); let k = ks[0]; for (const x of ks) if (x <= n) k = x; return String(k); }
const amz = (q: string) => `https://www.amazon.fr/s?k=${encodeURIComponent(q)}&tag=${TAG}`;
function joursAvant(d: string) { const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" })); const t0 = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()); return Math.round((Date.parse(d + "T00:00:00Z") - t0) / 864e5); }
// 9 déc 2026 : 2 jours après le tirage, on dit à l'organisateur qui n'a pas encore ouvert son résultat (sans jamais dire qui a tiré qui)
async function relancerOrgas() {
  const de = new Date(Date.now() - 7 * 864e5).toISOString(), a = new Date(Date.now() - 2 * 864e5).toISOString();
  const { data: ts } = await sb.from("qoaq_tirages").select("id,ev,budget,date_ech,gestion,orga_contact,occasion").gte("created_at", "2026-12-10T00:00:00Z").gte("created_at", de).lte("created_at", a).is("relance_orga_le", null).not("orga_contact", "is", null);
  let n = 0;
  for (const t of ts || []) {
    const { data: ps } = await sb.from("qoaq_participants").select("nom,vu_le,statut").eq("tirage_id", t.id);
    const pas = (ps || []).filter((p) => !p.vu_le).map((p) => String(p.nom));
    await sb.from("qoaq_tirages").update({ relance_orga_le: new Date().toISOString() }).eq("id", t.id);
    if (!pas.length || !EMAIL.test(String(t.orga_contact))) continue;
    const lien = `${SITE}/#g=${t.id}.${t.gestion}`;
    const r = await envoyerLot([{ from: FROM, reply_to: REPLY, to: [t.orga_contact],
      subject: `${pas.length > 1 ? pas.length + " participants n'ont" : pas[0] + " n'a"} pas encore vu son résultat`,
      html: cadre(`Votre tirage « ${esc(t.ev)} »`, `${infos(t as T)}<p style="margin:0 0 8px;font-size:15px;line-height:1.5">Tout le monde a reçu son résultat, mais ${pas.length > 1 ? "ces personnes ne l'ont" : "cette personne ne l'a"} pas encore ouvert :</p><ul style="padding-left:18px;margin:0 0 8px;font-size:15px;line-height:1.6">${pas.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p style="margin:0;font-size:15px;line-height:1.5">Le message est peut-être dans les indésirables. Depuis votre page de suivi, vous pouvez renvoyer le lien en un clic ou corriger une adresse. Vous ne voyez toujours pas qui offre à qui.</p>${bouton(lien, "Suivre mon tirage")}`,
        `Message unique envoyé à l'organisateur du tirage sur qui-offre-a-qui.fr.`),
      text: `Votre tirage « ${t.ev} » : pas encore ouvert par ${pas.join(", ")}. Renvoyer le lien : ${lien}` }]);
    if (r[0]) n++;
  }
  return n;
}
async function envoyerRappels() {
  const auj = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const iso = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  const fin = new Date(auj); fin.setDate(fin.getDate() + 7);
  const dem = new Date(auj); dem.setDate(dem.getDate() + 1);
  const { data: ts } = await sb.from("qoaq_tirages").select("id,ev,budget,date_ech,occasion,paires").gte("date_ech", iso(dem)).lte("date_ech", iso(fin)).or("occasion.is.null,occasion.neq.ange");
  let n = 0;
  for (const t of ts || []) {
    const paires: any[] = Array.isArray(t.paires) ? t.paires : [];
    const { data: ps } = await sb.from("qoaq_participants").select("idx,nom,email,url").eq("tirage_id", t.id).eq("rappel_ok", true).is("rappel_le", null);
    const mails: unknown[] = []; const faits: number[] = [];
    for (const p of ps || []) {
      if (!p.email || !p.url || !paires[p.idx]) continue;
      const lui = String(paires[p.idx][1] || ""); const jLui = paires.findIndex((x) => String(x?.[0] || "") === lui);
      const { data: e } = jLui > -1 ? await sb.from("qoaq_envies").select("items").eq("tirage_id", t.id).eq("idx", jLui).maybeSingle() : { data: null };
      const envies: string[] = Array.isArray(e?.items) ? e!.items.slice(0, 8) : [];
      const j = joursAvant(t.date_ech); const quand = dateFr(t.date_ech);
      const ideesB = IDEES[cleIdees(t.budget)];
      const blocEnvies = envies.length ? `<p style="margin:16px 0 6px;font-size:15px;font-weight:bold">Ce que ${esc(lui)} aimerait</p><ul style="padding-left:18px;margin:0;font-size:15px;line-height:1.6">${envies.map((x) => `<li>${esc(x)} <a href="${esc(amz(x))}" style="color:#1f6b4f">voir sur Amazon</a></li>`).join("")}</ul>` : "";
      const blocIdees = `<p style="margin:16px 0 6px;font-size:15px;font-weight:bold">Des idées${t.budget ? ` autour de ${esc(t.budget)} €` : ""}</p><ul style="padding-left:18px;margin:0;font-size:15px;line-height:1.6">${ideesB.map((x) => `<li><a href="${esc(amz(x[2]))}" style="color:#1f6b4f">${esc(x[0])}</a> : ${esc(x[1])}</li>`).join("")}</ul><p style="margin:10px 0 0;font-size:15px"><a href="${esc(idees(t.budget))}" style="color:#1f6b4f">Plus d'idées</a> · <a href="${SITE}/trouver-un-cadeau/?pour=${encodeURIComponent(lui)}&b=${encodeURIComponent(t.budget || "20")}" style="color:#1f6b4f">Une idée sur mesure avec l'assistant</a></p>`;
      mails.push({ from: FROM, reply_to: REPLY, to: [p.email],
        subject: `Plus que ${j} jour${j > 1 ? "s" : ""} : votre cadeau pour ${lui}`,
        html: cadre(`${esc(p.nom)}, l'échange approche 🎁`, `${infos(t as T)}<p style="margin:0;font-size:15px;line-height:1.5">Petit rappel comme vous l'avez demandé : vous offrez un cadeau à <b>${esc(lui)}</b>${quand ? `, échange le ${esc(quand)}` : ""}. Gardez le secret !</p>${blocEnvies}${blocIdees}${bouton(p.url, "Revoir mon tirage")}`,
          `Vous recevez ce rappel unique parce que vous l'avez demandé sur votre page de résultat (qui-offre-a-qui.fr). Aucun autre e-mail ne suivra. Les liens Amazon sont affiliés : un achat peut nous rapporter une petite commission, sans frais pour vous.`),
        text: `Bonjour ${p.nom},\n\nRappel : vous offrez un cadeau à ${lui}${quand ? ` (échange le ${quand})` : ""}.\n${envies.length ? `\nSes envies :\n${envies.map((x) => "- " + x).join("\n")}\n` : ""}\nDes idées : ${idees(t.budget)}\nRevoir mon tirage : ${p.url}\n\nQui offre à qui, ${SITE}/` });
      faits.push(p.idx);
    }
    if (!mails.length) continue;
    const r = await envoyerLot(mails);
    const ok = faits.filter((_, i) => r[i]);
    if (ok.length) { await sb.from("qoaq_participants").update({ rappel_le: new Date().toISOString() }).eq("tirage_id", t.id).in("idx", ok); n += ok.length; }
  }
  return n;
}

const MOI = "juryjeremy@gmail.com";
async function alerteMoi(sujet: string, lignes: string[]) {
  try {
    await envoyerLot([{ from: "Alertes Jérémy <alertes@qui-offre-a-qui.fr>", to: [MOI], subject: sujet,
      html: cadre(esc(sujet), `<ul style="padding-left:18px;margin:0 0 8px;font-size:15px;line-height:1.6">${lignes.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`, "Alerte automatique envoyée à toi seul."),
      text: lignes.join("\n") }]);
  } catch (_) { /* rien */ }
}

async function envoyerLot(mails: unknown[]) {
  const k = await cle();
  if (!k) return mails.map(() => false);
  const res: boolean[] = [];
  for (let i = 0; i < mails.length; i += 100) {
    const lot = mails.slice(i, i + 100);
    let ok = false;
    try {
      const r = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: `Bearer ${k}`, "Content-Type": "application/json" }, body: JSON.stringify(lot) });
      ok = r.ok; if (!ok) console.log("resend", (await r.text()).slice(0, 300));
    } catch (e) { console.log("resend", String(e).slice(0, 200)); }
    lot.forEach(() => res.push(ok));
  }
  return res;
}

type T = { ev: string; budget: string; date_ech: string | null; orga_email?: string | null; liste?: string | null; occ?: string | null };
const lienListe = (l: string, nom?: string) => `${SITE}/qui-apporte-quoi/#l=${l}${nom ? "&n=" + encodeURIComponent(nom) : ""}`;
function infos(t: T) {
  const quand = dateFr(t.date_ech);
  return `<p style="margin:0 0 8px;font-size:15px;line-height:1.5">${esc(t.ev)}${quand ? `, échange le ${esc(quand)}` : ""}${t.budget ? `. Budget : ${esc(t.budget)} € environ.` : "."}</p>`;
}
const AUTRE = `<div style="border:2px dashed #1f6b4f;border-radius:12px;padding:14px 16px;margin:0 0 16px"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">Un autre groupe à organiser ?</p><p style="margin:0 0 10px;font-size:15px;line-height:1.5">Collègues, amis, belle-famille, club... Faites leur tirage en 2 minutes, gratuitement et sans compte.</p><a href="${SITE}/?src=email-participant#outil" style="color:#1f6b4f;font-weight:bold">Organiser mon propre tirage</a></div>`;
const AUTRE_TXT = `\n\nUn autre groupe à organiser ? Faites leur tirage en 2 minutes, gratuitement : ${SITE}/?src=email-participant`;
function okB(b: string) { const n = Number(b); return Number.isInteger(n) && n >= 5 && n <= 100 && n % 5 === 0; }
function idees(b: string) { return okB(b) ? `${SITE}/idee-cadeau-${b}-euros/?utm_source=email` : `${SITE}/guides/?utm_source=email`; }
function mailParticipant(t: T, p: { nom: string; email: string; url: string; jeton?: string }) {
  if (t.occ === "ange") return mailAnge(t, p);
  const quand = dateFr(t.date_ech);
  return {
    from: FROM, reply_to: REPLY, to: [p.email],
    subject: `${p.nom}, votre tirage pour « ${t.ev} » est prêt`,
    html: cadre(`Bonjour ${esc(p.nom)}, votre tirage est prêt`,
      `${infos(t)}<p style="margin:0;font-size:15px;line-height:1.5">Le tirage au sort a été fait. Le nom de la personne à qui vous offrez un cadeau vous attend derrière ce bouton. Vous êtes le seul à le voir : même l'organisateur ne le connaît pas. Gardez le secret !</p>${bouton(p.url, "Découvrir à qui j'offre")}<div style="background:#f3f6f4;border-radius:12px;padding:14px 16px;margin:0 0 16px"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">Besoin d'une idée de cadeau ?</p><p style="margin:0;font-size:15px;line-height:1.5"><a href="${esc(idees(t.budget))}" style="color:#1f6b4f;font-weight:bold">${okB(t.budget) ? `Voir 15 idées cadeaux à ${esc(t.budget)} €` : "Voir nos idées cadeaux par budget"}</a>, classées par goût et faciles à commander.</p><p style="margin:8px 0 0;font-size:15px;line-height:1.5">✨ Ou décrivez la personne à notre <a href="${SITE}/trouver-un-cadeau/${okB(t.budget) ? "?b=" + esc(t.budget) : ""}" style="color:#1f6b4f;font-weight:bold">assistant cadeaux IA</a> : 6 idées sur mesure en 30 secondes.</p></div>${t.liste ? `<div style="background:#fdf6e3;border-radius:12px;padding:14px 16px;margin:0 0 16px"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">Et pour le repas, qui apporte quoi ?</p><p style="margin:0 0 10px;font-size:15px;line-height:1.5">Une liste commune est prête pour tous les participants : dites ce que vous apportez.</p><a href="${esc(lienListe(t.liste, p.nom))}" style="color:#1f6b4f;font-weight:bold">Voir la liste du repas</a></div>` : ""}${AUTRE}<p style="margin:0 0 8px;font-size:14px;color:#5b6b66">Gardez ce message : le bouton vous permet de revoir votre résultat à tout moment. Vous l'avez perdu ? <a href="${SITE}/retrouver/" style="color:#5b6b66">Retrouvez votre tirage ici</a>.</p>${p.jeton ? `<div style="border:1px solid #e2e8e5;border-radius:12px;padding:14px 16px;margin:16px 0 8px"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">Recevoir nos idées cadeaux ?</p><p style="margin:0 0 10px;font-size:14px;line-height:1.5;color:#5b6b66">Nos meilleures trouvailles avant les fêtes, et un rappel pour le tirage de l'an prochain. Pas plus de 2 e-mails par mois, désinscription en un clic.</p><a href="${FN}?abo=${esc(p.jeton)}" style="display:inline-block;background:#1f6b4f;color:#fff;text-decoration:none;font-weight:bold;padding:10px 16px;border-radius:10px;font-size:14px">Oui, je m'inscris</a></div>` : ""}`,
      `Vous recevez ce message parce que l'organisateur de « ${esc(t.ev)} » vous a inscrit au tirage au sort sur <a href="${SITE}/" style="color:#5b6b66">qui-offre-a-qui.fr</a>. Votre adresse sert à vous envoyer ce résultat ; vous ne recevrez rien d'autre sans votre accord.`),
    text: `Bonjour ${p.nom},\n\nLe tirage au sort pour « ${t.ev} » est fait${quand ? ` (échange le ${quand})` : ""}.\nDécouvrez à qui vous offrez un cadeau (vous êtes le seul à le voir) : ${p.url}\n\nBesoin d'une idée de cadeau ? ${idees(t.budget)}\n\nGardez ce message pour revoir votre résultat. Perdu ? ${SITE}/retrouver/${AUTRE_TXT}\n\nQui offre à qui, ${SITE}/`,
  };
}

function mailAnge(t: T, p: { nom: string; email: string; url: string; jeton?: string }) {
  const quand = dateFr(t.date_ech);
  return {
    from: FROM, reply_to: REPLY, to: [p.email],
    subject: `${p.nom}, découvrez de qui vous êtes l'ange gardien 😇`,
    html: cadre(`Bonjour ${esc(p.nom)}, votre mission vous attend`,
      `<p style="margin:0 0 8px;font-size:15px;line-height:1.5">${esc(t.ev)}${quand ? `, jusqu'au ${esc(quand)}` : ""}.</p><p style="margin:0;font-size:15px;line-height:1.5">Le tirage de l'ange gardien a été fait. Derrière ce bouton se cache le nom de la personne que vous allez chouchouter en secret : petits mots, attentions, services rendus, sans vous faire démasquer. Vous êtes le seul à le voir, même l'organisateur ne le connaît pas.</p>${bouton(p.url, "Découvrir mon protégé")}<div style="background:#f3f6f4;border-radius:12px;padding:14px 16px;margin:0 0 16px"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">Besoin d'idées d'attentions ?</p><p style="margin:0;font-size:15px;line-height:1.5"><a href="${SITE}/jeu-ange-gardien/?utm_source=email" style="color:#1f6b4f;font-weight:bold">Voir nos idées pour un ange gardien</a>, gratuites ou à petit prix.</p></div>${AUTRE}<p style="margin:0 0 8px;font-size:14px;color:#5b6b66">Gardez ce message : le bouton vous permet de revoir votre résultat à tout moment. Perdu ? <a href="${SITE}/retrouver/" style="color:#5b6b66">Retrouvez votre tirage ici</a>.</p>`,
      `Vous recevez ce message parce que l'organisateur de « ${esc(t.ev)} » vous a inscrit au tirage au sort sur <a href="${SITE}/" style="color:#5b6b66">qui-offre-a-qui.fr</a>. Votre adresse sert à vous envoyer ce résultat ; vous ne recevrez rien d'autre sans votre accord.`),
    text: `Bonjour ${p.nom},\n\nLe tirage de l'ange gardien pour « ${t.ev} » est fait. Découvrez de qui vous êtes l'ange gardien (vous êtes le seul à le voir) : ${p.url}\n\nIdées d'attentions : ${SITE}/jeu-ange-gardien/${AUTRE_TXT}\n\nQui offre à qui, ${SITE}/`,
  };
}

function tirer(n: number, ex: Set<string>, dir?: Set<string>) {
  const interdit = (a: number, b: number) => a === b || ex.has(a + "-" + b) || ex.has(b + "-" + a) || !!dir?.has(a + ">" + b);
  for (let essai = 0; essai < 2000; essai++) {
    const ordre: number[] = [], pris = new Set<number>(); let ok = true;
    const idx = [...Array(n).keys()].sort(() => rnd(3) - 1);
    const res: number[] = new Array(n);
    for (const i of idx) {
      const c: number[] = []; for (let j = 0; j < n; j++) if (!pris.has(j) && !interdit(i, j)) c.push(j);
      if (!c.length) { ok = false; break; }
      const k = c[rnd(c.length)]; res[i] = k; pris.add(k); ordre.push(k);
    }
    if (ok) return res;
  }
  return null;
}

async function etat(id: number) {
  const { data } = await sb.from("qoaq_participants").select("idx,nom,email,envois,statut,last_sent,url,vu_le").eq("tirage_id", id).order("idx");
  return (data || []).map((p) => ({ i: p.idx, nom: p.nom, email: p.email, envois: p.envois, statut: p.statut, le: p.last_sent, vu: !!p.vu_le, url: p.statut === "lien" ? p.url : undefined }));
}

// Listes de repas partagées « qui apporte quoi » : toute personne qui a le lien peut modifier
const LID = /^[a-z0-9]{10}$/;
function rid() { const a = new Uint8Array(10); crypto.getRandomValues(a); return [...a].map((x) => "abcdefghijkmnpqrstuvwxyz23456789"[x % 32]).join(""); }
const MODELES: Record<string, [string, string[]][]> = {
  noel: [["Apéritif", ["Biscuits apéro", "Toasts et tartinades"]], ["Entrée", ["Entrée"]], ["Plat", ["Plat principal", "Accompagnement"]], ["Fromage", ["Plateau de fromages"]], ["Dessert", ["Bûche de Noël", "Chocolats"]], ["Boissons", ["Champagne", "Vin", "Jus de fruits et sodas"]], ["Pain et divers", ["Pain", "Glaçons"]]],
  nouvelan: [["Apéritif", ["Biscuits apéro", "Verrines"]], ["Plat", ["Plat principal"]], ["Dessert", ["Dessert"]], ["Boissons", ["Champagne pour minuit", "Vin", "Softs"]], ["Fête", ["Cotillons", "Glaçons"]]],
  anniv: [["Salé", ["Chips", "Quiches ou pizzas"]], ["Sucré", ["Gâteau d'anniversaire", "Bonbons"]], ["Boissons", ["Jus de fruits", "Sodas"]], ["Fête", ["Bougies", "Décoration"]]],
  autre: [["Salé", ["Plat salé", "Plat salé"]], ["Sucré", ["Dessert", "Dessert"]], ["Boissons", ["Boissons", "Boissons"]], ["Divers", ["Pain", "Gobelets et serviettes"]]],
};
async function creerListe(titre: string, date_ev: string | null, occ: string, ipH: string) {
  const id = rid();
  const { error } = await sb.from("qoaq_listes").insert({ id, titre: titre.slice(0, 80), date_ev, ip_hash: ipH });
  if (error) return null;
  const m = MODELES[occ === "stnicolas" ? "noel" : occ] || MODELES.autre;
  const items: any[] = []; m.forEach(([cat, l]) => l.forEach((label) => items.push({ liste_id: id, cat, label, pos: items.length })));
  await sb.from("qoaq_liste_items").insert(items);
  return id;
}
async function lireListe(id: string) {
  const { data: l } = await sb.from("qoaq_listes").select("id,titre,date_ev,lieu,updated_at").eq("id", id).maybeSingle();
  if (!l) return null;
  const { data: it } = await sb.from("qoaq_liste_items").select("id,cat,label,qui,note,pos").eq("liste_id", id).order("pos").order("id");
  return { ...l, items: it || [] };
}

Deno.serve(async (req) => {
  const H = cors(req);
  const J = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...H, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { headers: H });
  const u = new URL(req.url);

  if (req.method === "GET") {
    const go = (r: string) => new Response(null, { status: 302, headers: { Location: `${SITE}/newsletter/?r=${r}` } });
    const abo = u.searchParams.get("abo");
    if (abo) return go((await abonner(abo, "email")) ? "ok" : "lien");
    const ins = u.searchParams.get("ins");
    if (ins) return go((await abonnerE(ins)) ? "ok" : "lien");
    const t = u.searchParams.get("stop") || "";
    if (/^[a-f0-9]{24}$/.test(t)) {
      const { data } = await sb.from("qoaq_tirages").select("orga_email").eq("unsub", t).maybeSingle();
      if (data?.orga_email) {
        await sb.from("qoaq_tirages").update({ rappel: false }).eq("orga_email", data.orga_email);
        await sb.from("qoaq_abonnes").update({ actif: false, desabo_at: new Date().toISOString() }).eq("email", data.orga_email);
        return go("stop");
      }
      const { data: ab } = await sb.from("qoaq_abonnes").select("email").eq("unsub", t).maybeSingle();
      if (ab) { await sb.from("qoaq_abonnes").update({ actif: false, desabo_at: new Date().toISOString() }).eq("email", ab.email); return go("stop"); }
    }
    return go("lien");
  }
  if (req.method !== "POST") return J({ ok: false }, 405);

  let b: any;
  try { b = await req.json(); } catch { return J({ ok: false, raison: "format" }, 400); }


  if (typeof b.action === "string" && b.action.startsWith("liste_")) {
    const ip0 = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
    if (b.action === "liste_creer") {
      const ipH0 = await sha("qoaq|" + ip0);
      const { count } = await sb.from("qoaq_listes").select("id", { count: "exact", head: true }).eq("ip_hash", ipH0).gte("created_at", new Date(Date.now() - 3600e3).toISOString());
      if ((count || 0) >= 10) return J({ ok: false, raison: "limite" }, 429);
      const titre = court(b.titre, 80) || "Notre repas";
      const date_ev = /^\d{4}-\d{2}-\d{2}$/.test(String(b.date || "")) ? b.date : null;
      const id = rid();
      const { error } = await sb.from("qoaq_listes").insert({ id, titre, date_ev, lieu: court(b.lieu, 80) || null, ip_hash: ipH0 });
      if (error) return J({ ok: false, raison: "serveur" }, 500);
      const items = (Array.isArray(b.items) ? b.items.slice(0, 80) : []).map((x: any, i: number) => ({ liste_id: id, cat: court(x?.cat, 30) || "Autre", label: court(x?.label, 60), pos: i })).filter((x: any) => x.label);
      if (items.length) await sb.from("qoaq_liste_items").insert(items);
      return J({ ok: true, liste: await lireListe(id) });
    }
    const id = String(b.id || "");
    if (!LID.test(id)) return J({ ok: false, raison: "lien" }, 400);
    const l = await lireListe(id);
    if (!l) return J({ ok: false, raison: "introuvable" }, 404);
    const item = parseInt(b.item);
    if (b.action === "liste_prendre" && item) {
      await sb.from("qoaq_liste_items").update({ qui: court(b.qui, 30) || null }).eq("id", item).eq("liste_id", id);
    } else if (b.action === "liste_ajouter") {
      if (l.items.length >= 150) return J({ ok: false, raison: "plein" }, 400);
      const label = court(b.label, 60);
      await sb.from("qoaq_liste_items").insert({ liste_id: id, cat: court(b.cat, 30) || "Autre", label, qui: court(b.qui, 30) || null, note: court(b.note, 80) || null, pos: 1000 + l.items.length });
    } else if (b.action === "liste_maj" && item) {
      const ch: any = {};
      if (typeof b.label === "string") ch.label = court(b.label, 60);
      if (typeof b.qui === "string") ch.qui = court(b.qui, 30) || null;
      if (typeof b.note === "string") ch.note = court(b.note, 80) || null;
      if (typeof b.cat === "string" && court(b.cat, 30)) ch.cat = court(b.cat, 30);
      if (Object.keys(ch).length) await sb.from("qoaq_liste_items").update(ch).eq("id", item).eq("liste_id", id);
    } else if (b.action === "liste_suppr" && item) {
      await sb.from("qoaq_liste_items").delete().eq("id", item).eq("liste_id", id);
    } else if (b.action === "liste_info") {
      await sb.from("qoaq_listes").update({ titre: court(b.titre, 80) || l.titre, date_ev: /^\d{4}-\d{2}-\d{2}$/.test(String(b.date || "")) ? b.date : l.date_ev, lieu: court(b.lieu, 80) || null }).eq("id", id);
    } else if (b.action === "liste_mail") {
      const em = court(b.email, 254).toLowerCase();
      if (!EMAIL.test(em)) return J({ ok: false, raison: "email" }, 400);
      const ipH1 = await sha("qoaq|" + ip0);
      const { count: nm } = await sb.from("qoaq_retrouver").select("id", { count: "exact", head: true }).eq("ip_hash", ipH1).gte("at", new Date(Date.now() - 3600e3).toISOString());
      if ((nm || 0) >= 10) return J({ ok: false, raison: "limite" }, 429);
      await sb.from("qoaq_retrouver").insert({ email_hash: await sha(em), ip_hash: ipH1 });
      const url = `${SITE}/qui-apporte-quoi/#l=${id}`;
      const quand = dateFr(l.date_ev);
      const [ok] = await envoyerLot([{ from: FROM, reply_to: REPLY, to: [em], subject: `Votre liste « ${l.titre} » : qui apporte quoi`,
        html: cadre(`Votre liste « ${esc(l.titre)} »`, `<p style="margin:0 0 8px;font-size:15px;line-height:1.5">${quand ? `Repas du ${esc(quand)}. ` : ""}Voici le lien de votre liste : gardez cet e-mail pour la retrouver et suivre qui apporte quoi, depuis n'importe quel appareil.</p>${bouton(url, "Ouvrir la liste")}<p style="margin:0;font-size:14px;color:#5b6b66">Partagez ce même lien avec les invités pour qu'ils choisissent ce qu'ils apportent.</p>`, `Vous recevez ce message parce que vous avez demandé le lien de cette liste sur <a href="${SITE}/qui-apporte-quoi/" style="color:#5b6b66">qui-offre-a-qui.fr</a>. Votre adresse n'est pas conservée.`),
        text: `Votre liste « ${l.titre} » : ${url}\nGardez cet e-mail pour la retrouver.\n\nQui offre à qui, ${SITE}/` }]);
      return J({ ok });
    } else if (b.action !== "liste_lire") return J({ ok: false }, 400);
    if (b.action !== "liste_lire" && b.action !== "liste_mail") await sb.from("qoaq_listes").update({ updated_at: new Date().toISOString() }).eq("id", id);
    return J({ ok: true, liste: b.action === "liste_lire" ? l : await lireListe(id) });
  }

  // Nettoyage : les adresses des participants sont supprimées 8 mois après le tirage (les abonnés à la newsletter sont gardés à part)
  try {
    const vieux = new Date(Date.now() - 240 * 864e5).toISOString();
    await sb.from("qoaq_participants").delete().lt("created_at", vieux);
    await sb.from("qoaq_tirages").update({ orga_contact: null }).lt("created_at", vieux).not("orga_contact", "is", null);
    await sb.from("qoaq_tirages").update({ paires: null }).lt("created_at", new Date(Date.now() - 425 * 864e5).toISOString()).not("paires", "is", null);
  } catch (_) { /* ignore */ }


  // 8 déc 2026 : listes d'envies. Dans un tirage, chaque participant écrit ses envies ; celui qui lui offre les voit.
  const nettoie = (x: unknown) => (Array.isArray(x) ? x : []).map((v) => court(v, 120)).filter(Boolean).slice(0, 12);
  if (b.action === "envies_lire" || b.action === "envies_maj") {
    const m = /^(\d+)\.(\d+)\.([a-f0-9]{16})$/.exec(String(b.p || ""));
    if (!m || (await sig(+m[1], +m[2])) !== m[3]) return J({ ok: false, raison: "lien" }, 400);
    const tid = +m[1], idx = +m[2];
    const { data: t } = await sb.from("qoaq_tirages").select("ev,paires,budget").eq("id", tid).maybeSingle();
    const paires: any[] = Array.isArray(t?.paires) ? t!.paires : [];
    if (!t || !paires[idx]) return J({ ok: false, raison: "tirage" }, 404);
    const moi = String(paires[idx][0] || ""), lui = String(paires[idx][1] || "");
    const jLui = paires.findIndex((x) => String(x?.[0] || "") === lui);
    if (b.action === "envies_maj") {
      const items = nettoie(b.items);
      await sb.from("qoaq_envies").upsert({ tirage_id: tid, idx, items, updated_at: new Date().toISOString() }, { onConflict: "tirage_id,idx" });
      // Prévenir celui qui m'offre un cadeau (au plus une fois toutes les 6 heures), sans jamais dire qui il est aux autres
      const jDonneur = paires.findIndex((x) => String(x?.[1] || "") === moi);
      if (items.length && jDonneur > -1) {
        const { data: e0 } = await sb.from("qoaq_envies").select("notif_at").eq("tirage_id", tid).eq("idx", idx).maybeSingle();
        if (!e0?.notif_at || Date.now() - new Date(e0.notif_at).getTime() > 6 * 3600e3) {
          const { data: d } = await sb.from("qoaq_participants").select("email,url,nom").eq("tirage_id", tid).eq("idx", jDonneur).maybeSingle();
          if (d?.email && d?.url) {
            const liste = items.map((x) => `<li style="margin:0 0 4px">${esc(x)}</li>`).join("");
            await envoyerLot([{ from: FROM, reply_to: REPLY, to: [d.email], subject: `${moi} a écrit sa liste d'envies`,
              html: cadre(`${esc(moi)} a écrit sa liste d'envies 🎁`, `<p style="margin:0 0 10px;font-size:15px;line-height:1.5">Bonne nouvelle pour « ${esc(t.ev)} » : la personne à qui vous offrez un cadeau vient de noter ses envies. Elle ne sait pas que c'est vous qui les lisez.</p><ul style="padding-left:18px;margin:0 0 8px;font-size:15px">${liste}</ul>${bouton(d.url, "Voir ses envies et des idées")}`, `Vous recevez cet e-mail parce que vous participez au tirage « ${esc(t.ev)} ».`),
              text: `${moi} a écrit sa liste d'envies pour « ${t.ev} » :\n${items.map((x) => "- " + x).join("\n")}\n\nVoir ses envies : ${d.url}` }]);
            await sb.from("qoaq_envies").update({ notif_at: new Date().toISOString() }).eq("tirage_id", tid).eq("idx", idx);
          }
        }
      }
    }
    const { data: ev } = await sb.from("qoaq_envies").select("idx,items").eq("tirage_id", tid);
    const de = (i: number) => (ev || []).find((x: any) => x.idx === i)?.items || [];
    // Tableau de tout le groupe : chacun voit les envies de tous (ça ne révèle pas qui offre à qui)
    const tous = paires.map((x, i) => ({ nom: String(x?.[0] || ""), items: de(i) }));
    return J({ ok: true, mes: de(idx), siennes: jLui > -1 ? de(jLui) : [], pour: lui, tous });
  }

  // Liste de Noël en ligne seule (sans tirage) : un lien à partager, un lien privé pour la modifier
  if (b.action === "wl_creer" || b.action === "wl_maj" || b.action === "wl_lire") {
    if (b.action === "wl_lire") {
      const { data } = await sb.from("qoaq_wl").select("prenom,titre,items,updated_at").eq("id", court(b.id, 16)).maybeSingle();
      return data ? J({ ok: true, ...data }) : J({ ok: false, raison: "introuvable" }, 404);
    }
    const prenom = court(b.prenom, 40), titre = court(b.titre, 80), items = nettoie(b.items);
    if (b.action === "wl_creer") {
      const ip1 = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
      const ipH1 = await sha("qoaqwl|" + ip1);
      const { count } = await sb.from("qoaq_wl").select("id", { count: "exact", head: true }).eq("ip_hash", ipH1).gte("created_at", new Date(Date.now() - 3600e3).toISOString());
      if ((count || 0) >= 10) return J({ ok: false, raison: "limite" }, 429);
      const A = "abcdefghjkmnpqrstuvwxyz23456789";
      const id = Array.from({ length: 8 }, () => A[rnd(A.length)]).join(""), cle = (await sha(id + crypto.randomUUID())).slice(0, 20);
      const { error } = await sb.from("qoaq_wl").insert({ id, cle, prenom, titre, items, ip_hash: ipH1 });
      if (error) return J({ ok: false, raison: "serveur" }, 500);
      return J({ ok: true, id, cle });
    }
    const { data: w0 } = await sb.from("qoaq_wl").select("cle").eq("id", court(b.id, 16)).maybeSingle();
    if (!w0 || w0.cle !== court(b.cle, 40)) return J({ ok: false, raison: "lien" }, 403);
    await sb.from("qoaq_wl").update({ prenom, titre, items, updated_at: new Date().toISOString() }).eq("id", court(b.id, 16));
    return J({ ok: true });
  }

  if (b.action === "retrouver") {
    const em = court(b.email, 254).toLowerCase();
    if (!EMAIL.test(em)) return J({ ok: false, raison: "email" }, 400);
    const ipR = await sha("qoaq|" + (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?"));
    const eh = await sha(em), depuis = new Date(Date.now() - 3600e3).toISOString();
    const { count: ni } = await sb.from("qoaq_retrouver").select("id", { count: "exact", head: true }).eq("ip_hash", ipR).gte("at", depuis);
    const { count: ne } = await sb.from("qoaq_retrouver").select("id", { count: "exact", head: true }).eq("email_hash", eh).gte("at", depuis);
    if ((ni || 0) >= 8 || (ne || 0) >= 3) return J({ ok: false, raison: "limite" }, 429);
    await sb.from("qoaq_retrouver").insert({ email_hash: eh, ip_hash: ipR });
    const { data: ps } = await sb.from("qoaq_participants").select("nom,url,tirage_id").eq("email", em).order("id", { ascending: false }).limit(20);
    const ids = [...new Set((ps || []).map((x) => x.tirage_id))];
    const { data: tp } = ids.length ? await sb.from("qoaq_tirages").select("id,ev,date_ech,liste_id").in("id", ids) : { data: [] as any[] };
    const { data: to } = await sb.from("qoaq_tirages").select("id,ev,date_ech,gestion,liste_id").eq("orga_contact", em).order("id", { ascending: false }).limit(20);
    const tmap = new Map((tp || []).map((x: any) => [x.id, x]));
    if ((ps || []).length || (to || []).length) {
      const blocs: string[] = [], lignes: string[] = [];
      (ps || []).forEach((x) => { const t: any = tmap.get(x.tirage_id) || {}; const q = dateFr(t.date_ech);
        blocs.push(`<li style="margin:0 0 14px"><b>${esc(t.ev || "Votre tirage")}</b>${q ? ` (${esc(q)})` : ""}<br><a href="${esc(x.url)}" style="color:#b3263a;font-weight:bold">Voir mon résultat (${esc(x.nom)})</a>${t.liste_id ? ` · <a href="${esc(lienListe(t.liste_id, x.nom))}" style="color:#1f6b4f">Liste du repas</a>` : ""}</li>`);
        lignes.push(`${t.ev || "Tirage"} : ${x.url}`); });
      (to || []).forEach((t: any) => { const q = dateFr(t.date_ech);
        blocs.push(`<li style="margin:0 0 14px"><b>${esc(t.ev)}</b>${q ? ` (${esc(q)})` : ""} <span style="color:#5b6b66">(vous êtes l'organisateur)</span><br><a href="${SITE}/#g=${t.id}.${t.gestion}" style="color:#1f6b4f;font-weight:bold">Suivre le tirage</a>${t.liste_id ? ` · <a href="${esc(lienListe(t.liste_id))}" style="color:#1f6b4f">Liste du repas</a>` : ""}</li>`);
        lignes.push(`${t.ev} (organisateur) : ${SITE}/#g=${t.id}.${t.gestion}`); });
      // 7 déc 2026 : case « Prévenez-moi l'an prochain » cochée sur /retrouver/ : la confirmation se fait par le bouton de cet e-mail (double opt-in)
      const { data: dejaR } = b.abo ? await sb.from("qoaq_abonnes").select("actif").eq("email", em).maybeSingle() : { data: null };
      const lienR = b.abo && !dejaR?.actif ? `${FN}?ins=${await jetonE(em, "retrouver")}` : "";
      const insR = lienR ? `<div style="border:1px solid #e2e8e5;border-radius:12px;padding:14px 16px;margin:18px 0 8px"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">On vous prévient l'an prochain ?</p><p style="margin:0 0 10px;font-size:14px;line-height:1.5;color:#5b6b66">Vous l'avez demandé : confirmez d'un clic pour recevoir un rappel avant le tirage de l'an prochain et nos meilleures idées cadeaux. 2 e-mails par mois au plus, désinscription en un clic.</p><a href="${lienR}" style="display:inline-block;background:#1f6b4f;color:#fff;text-decoration:none;font-weight:bold;padding:10px 16px;border-radius:10px;font-size:14px">Oui, prévenez-moi</a></div>` : "";
      await envoyerLot([{ from: FROM, reply_to: REPLY, to: [em], subject: "Vos tirages au sort sur Qui offre à qui",
        html: cadre("Vos tirages au sort", `<p style="margin:0 0 14px;font-size:15px;line-height:1.5">Vous avez demandé à retrouver vos tirages. Voici vos liens : gardez cet e-mail.</p><ul style="padding-left:18px;margin:0;font-size:15px;line-height:1.5">${blocs.join("")}</ul>${insR}`, `Vous recevez ce message parce que quelqu'un a demandé à retrouver les tirages liés à cette adresse sur <a href="${SITE}/retrouver/" style="color:#5b6b66">qui-offre-a-qui.fr</a>. Si ce n'est pas vous, ignorez-le : personne d'autre ne reçoit ces liens.`),
        text: "Vos tirages :\n" + lignes.join("\n") + (lienR ? `\n\nÊtre prévenu l'an prochain (confirmez) : ${lienR}` : "") + `\n\nQui offre à qui, ${SITE}/` }]);
    }
    return J({ ok: true });
  }

  if (b.action === "alerte") {
    const { data: sec } = await sb.from("tm_cfg").select("v").eq("k", "alerte_secret").maybeSingle();
    if (!sec?.v || String(b.s || "") !== sec.v) return J({ ok: false }, 403);
    await alerteMoi(court(b.sujet, 120) || "Alerte", (Array.isArray(b.lignes) ? b.lignes : []).slice(0, 10).map((x: unknown) => court(x, 200)));
    return J({ ok: true });
  }
  if (b.action === "resume") {
    const { data: sec } = await sb.from("tm_cfg").select("v").eq("k", "alerte_secret").maybeSingle();
    if (!sec?.v || String(b.s || "") !== sec.v) return J({ ok: false }, 403);
    const jour = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());
    const debut = new Date(new Date(jour + "T00:00:00Z").getTime() - 2 * 3600e3).toISOString();
    const { data: ts } = await sb.from("qoaq_tirages").select("id,ev,occasion,budget,nb,envoyes,echecs,orga_contact,mode,created_at").gte("created_at", debut).order("created_at");
    const L = (ts || []).filter((t: any) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date(t.created_at)) === jour);
    const nP = (L as any[]).reduce((a, t) => a + (t.nb || 0), 0);
    const occ: Record<string, number> = {};
    for (const t of L as any[]) occ[t.occasion || "autre"] = (occ[t.occasion || "autre"] || 0) + 1;
    const env = (L as any[]).reduce((a, t) => a + (t.envoyes || 0), 0), ech = (L as any[]).reduce((a, t) => a + (t.echecs || 0), 0);
    const tests = (L as any[]).filter((t) => t.orga_contact === MOI).length;
    const heure = (d: string) => new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(new Date(d));
    const lignes = [
      `Tirages aujourd'hui : ${L.length}${tests ? ` (dont ${tests} test${tests > 1 ? "s" : ""} à toi)` : ""}`,
      `Participants : ${nP}`,
      `E-mails envoyés : ${env}${ech ? `, échecs : ${ech}` : ""}`,
      `Occasions : ${Object.entries(occ).map(([k, v]) => `${k} ${v}`).join(", ") || "aucune"}`,
      ...(L as any[]).slice(-6).map((t) => `${heure(t.created_at)} : ${court(t.ev || "Tirage", 60)}${t.budget ? ` (${t.budget} €)` : ""}`),
    ];
    await alerteMoi(`🎁 Résumé du jour : ${L.length} tirage${L.length > 1 ? "s" : ""}, ${nP} participants`, lignes);
    return J({ ok: true, tirages: L.length });
  }
  if (b.action === "vu") {
    const m = /^(\d+)\.(\d+)\.([a-f0-9]{16})$/.exec(String(b.p || ""));
    if (!m || (await sig(+m[1], +m[2])) !== m[3]) return J({ ok: false }, 400);
    await sb.from("qoaq_participants").update({ vu_le: new Date().toISOString() }).eq("tirage_id", +m[1]).eq("idx", +m[2]).is("vu_le", null);
    return J({ ok: true });
  }
  if (b.action === "rappel_ok") {
    const m = /^(\d+)\.(\d+)\.([a-f0-9]{16})$/.exec(String(b.p || ""));
    if (!m || (await sig(+m[1], +m[2])) !== m[3]) return J({ ok: false, raison: "lien" }, 400);
    const { error } = await sb.from("qoaq_participants").update({ rappel_ok: true }).eq("tirage_id", +m[1]).eq("idx", +m[2]).not("email", "is", null);
    return J({ ok: !error });
  }
  if (b.action === "rappels") {
    const { data: k } = await sb.from("tm_cfg").select("v").eq("k", "qoaq_rappel_key").maybeSingle();
    if (!k?.v || String(b.k || "") !== k.v) return J({ ok: false }, 403);
    return J({ ok: true, envoyes: await envoyerRappels(), orgas: await relancerOrgas() });
  }
  if (b.action === "abo") return J({ ok: await abonner(String(b.p || ""), "resultat") });

  // Inscription depuis un formulaire du site : e-mail de confirmation (double opt-in)
  if (b.action === "inscrire") {
    const em = court(b.email, 200).toLowerCase();
    if (!EMAIL.test(em)) return J({ ok: false, raison: "email" }, 400);
    const src = /^[a-z]{2,12}$/.test(String(b.src || "")) ? String(b.src) : "site";
    const { data: deja } = await sb.from("qoaq_abonnes").select("actif").eq("email", em).maybeSingle();
    if (deja?.actif) return J({ ok: true, deja: true });
    const ipI = await sha("qoaq|" + (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?"));
    const ehI = await sha("ins|" + em), depuisI = new Date(Date.now() - 3600e3).toISOString();
    const { count: ni } = await sb.from("qoaq_retrouver").select("id", { count: "exact", head: true }).eq("ip_hash", ipI).gte("at", depuisI);
    const { count: ne } = await sb.from("qoaq_retrouver").select("id", { count: "exact", head: true }).eq("email_hash", ehI).gte("at", depuisI);
    if ((ni || 0) >= 8 || (ne || 0) >= 2) return J({ ok: false, raison: "limite" }, 429);
    await sb.from("qoaq_retrouver").insert({ email_hash: ehI, ip_hash: ipI });
    const lien = `${FN}?ins=${await jetonE(em, src)}`;
    await envoyerLot([{ from: FROM, reply_to: REPLY, to: [em], subject: "Confirmez votre inscription à Qui offre à qui",
      html: cadre("Plus qu'un clic", `<p style="margin:0 0 12px;font-size:15px;line-height:1.5">Confirmez votre adresse pour recevoir nos meilleures idées cadeaux avant les fêtes et un rappel pour le tirage de l'an prochain.</p>${bouton(lien, "Oui, je confirme")}`, `Vous recevez ce message parce que cette adresse a été saisie sur <a href="${SITE}/" style="color:#5b6b66">qui-offre-a-qui.fr</a>. Si ce n'est pas vous, ignorez-le : sans clic, vous ne recevrez rien.`),
      text: `Confirmez votre inscription : ${lien}\n\nSi ce n'est pas vous, ignorez ce message.` }]);
    return J({ ok: true });
  }

  // Gestion par l'organisateur : voir l'état ou renvoyer un e-mail (sans jamais voir les résultats)
  if (b.action === "refaire") {
    const id = parseInt(b.id), g = String(b.g || "");
    if (!id || !/^[a-f0-9]{24}$/.test(g)) return J({ ok: false, raison: "lien" }, 400);
    const { data: t } = await sb.from("qoaq_tirages").select("id,ev,occasion,budget,gestion,paires,orga_contact").eq("id", id).maybeSingle();
    if (!t || t.gestion !== g) return J({ ok: false, raison: "lien" }, 404);
    const { data: ps } = await sb.from("qoaq_participants").select("idx,nom,email").eq("tirage_id", id).order("idx");
    const noms: string[] = ps?.length ? ps.map((p: any) => p.nom) : (Array.isArray(t.paires) ? t.paires.map((x: any) => String(x?.[0] || "")) : []);
    const emails: string[] = ps?.length ? ps.map((p: any) => p.email || "") : noms.map(() => "");
    return J({ ok: true, ev: t.ev, t: t.occasion, b: t.budget, orga: t.orga_contact || "", noms, emails, paires: Array.isArray(t.paires) && t.paires.length > 0 });
  }

  if (b.action === "etat" || b.action === "renvoyer") {
    const id = parseInt(b.id), g = String(b.g || "");
    if (!id || !/^[a-f0-9]{24}$/.test(g)) return J({ ok: false, raison: "lien" }, 400);
    const { data: t } = await sb.from("qoaq_tirages").select("id,ev,budget,date_ech,gestion,renvois,created_at,liste_id,occasion").eq("id", id).maybeSingle();
    if (!t || t.gestion !== g) return J({ ok: false, raison: "lien" }, 404);
    if (b.action === "renvoyer") {
      if (t.renvois >= MAX_RENVOIS) return J({ ok: false, raison: "limite" }, 429);
      const i = parseInt(b.i);
      const { data: p } = await sb.from("qoaq_participants").select("id,nom,email,url,envois").eq("tirage_id", id).eq("idx", i).maybeSingle();
      if (!p) return J({ ok: false, raison: "inconnu" }, 404);
      let email = p.email;
      const nouv = court(b.email, 254).toLowerCase();
      if (nouv) { if (!EMAIL.test(nouv)) return J({ ok: false, raison: "email" }, 400); email = nouv; }
      if (!email) return J({ ok: false, raison: "email" }, 400);
      const [ok] = await envoyerLot([mailParticipant({ ...(t as any), liste: t.liste_id, occ: (t as any).occasion } as T, { nom: p.nom, email, url: p.url, jeton: await jeton(id, i) })]);
      await sb.from("qoaq_participants").update({ email, envois: p.envois + 1, statut: ok ? "envoye" : "echec", last_sent: new Date().toISOString() }).eq("id", p.id);
      await sb.from("qoaq_tirages").update({ renvois: t.renvois + 1 }).eq("id", id);
      return J({ ok, participants: await etat(id) });
    }
    return J({ ok: true, ev: t.ev, budget: t.budget, date: t.date_ech, cree: t.created_at, liste: t.liste_id, participants: await etat(id) });
  }

  // Nouveau tirage
  const occ = court(b.t, 20);
  const ev = court(b.ev, 80) || NOMS[occ] || "Échange de cadeaux";
  const budget = court(b.b, 4), d = court(b.d, 10);
  const parts = Array.isArray(b.parts) ? b.parts.slice(0, MAX_PARTS + 1) : [];
  if (parts.length < 3 || parts.length > MAX_PARTS) return J({ ok: false, raison: "participants" }, 400);
  const P = parts.map((p: any) => ({ nom: court(p?.nom, 40), email: court(p?.email, 254).toLowerCase() }));
  const bad = P.findIndex((p) => !p.nom || (p.email !== "" && !EMAIL.test(p.email)));
  if (bad > -1) return J({ ok: false, raison: "email", i: bad }, 400);
  const orga = court(b.orga, 254).toLowerCase();
  if (orga && !EMAIL.test(orga)) return J({ ok: false, raison: "orga" }, 400);
  const rappel = !!b.rappel && !!orga;
  const ex = new Set<string>();
  for (const e of Array.isArray(b.excl) ? b.excl.slice(0, 60) : []) { const x = +e?.[0], y = +e?.[1]; if (x >= 0 && y >= 0 && x < P.length && y < P.length && x !== y) ex.add(x + "-" + y); }

  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const ipH = await sha("qoaq|" + ip);
  const { count } = await sb.from("qoaq_tirages").select("id", { count: "exact", head: true }).eq("ip_hash", ipH).gte("created_at", new Date(Date.now() - 3600e3).toISOString());
  if ((count || 0) >= MAX_PAR_HEURE) return J({ ok: false, raison: "limite" }, 429);

  // 7 déc 2026 : « refaire le tirage » : on évite les paires du tirage précédent (jamais montrées à personne)
  let prevId: number | null = null; const dir = new Set<string>();
  const pm = /^(\d+)\.([a-f0-9]{24})$/.exec(String(b.prev || ""));
  if (pm) {
    const { data: pt } = await sb.from("qoaq_tirages").select("id,gestion,paires").eq("id", +pm[1]).maybeSingle();
    if (pt && pt.gestion === pm[2]) {
      prevId = pt.id;
      const pos = new Map(P.map((p, i) => [p.nom.trim().toLowerCase(), i] as [string, number]));
      for (const pr of Array.isArray(pt.paires) ? pt.paires : []) {
        const a = pos.get(String(pr?.[0] || "").trim().toLowerCase()), c = pos.get(String(pr?.[1] || "").trim().toLowerCase());
        if (a !== undefined && c !== undefined) dir.add(a + ">" + c);
      }
    }
  }
  let evite = dir.size > 0;
  let res = evite ? tirer(P.length, ex, dir) : null;
  if (!res) { evite = false; res = tirer(P.length, ex); }
  if (!res) return J({ ok: false, raison: "exclusions" }, 400);

  let date_ech = /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null;
  if (date_ech) {
    let y = +date_ech.slice(0, 4); if (y < 100) y += 2000;
    const an = new Date().getUTCFullYear();
    date_ech = y >= an - 1 && y <= an + 3 ? String(y) + date_ech.slice(4) : null;
  }
  const { data: row, error } = await sb.from("qoaq_tirages").insert({
    ev, occasion: occ, budget, date_ech, nb: P.length,
    orga_email: rappel ? orga : null, orga_contact: orga || null, rappel, rappel_at: rappel ? new Date().toISOString() : null, ip_hash: ipH,
    paires: P.map((p, i) => [p.nom, P[res![i]].nom]), prev_id: prevId,
  }).select("id,unsub,gestion").single();
  if (error || !row) return J({ ok: false, raison: "serveur" }, 500);

  const listeId = occ === "ange" ? null : await creerListe(ev, date_ech, occ, ipH);
  if (listeId) await sb.from("qoaq_tirages").update({ liste_id: listeId }).eq("id", row.id);
  const t: T = { ev, budget, date_ech, liste: listeId, occ };
  const jetons = await Promise.all(P.map((_, i) => jeton(row.id, i)));
  const lignes = P.map((p, i) => ({ tirage_id: row.id, idx: i, nom: p.nom, email: p.email, url: `${SITE}/#r=${code({ e: ev, t: occ, b: budget, d, de: p.nom, a: P[res[i]].nom, l: listeId || undefined })}&p=${jetons[i]}` }));
  // Participants sans e-mail : pas de mail, l'organisateur reçoit leur lien privé à transmettre (WhatsApp, SMS)
  const avecMail = lignes.map((l, i) => i).filter((i) => lignes[i].email);
  const mails: unknown[] = avecMail.map((i) => mailParticipant(t, { ...lignes[i], jeton: jetons[i] }));
  const sansMail = lignes.filter((l) => !l.email);
  const gestion = `${SITE}/#g=${row.id}.${row.gestion}`;
  if (orga) {
    const stop = `${FN}?stop=${row.unsub}`;
    const insOrga = rappel ? "" : `<div style="border:1px solid #e2e8e5;border-radius:12px;padding:14px 16px;margin:16px 0 8px"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">On vous prévient l'an prochain ?</p><p style="margin:0 0 10px;font-size:14px;line-height:1.5;color:#5b6b66">Un rappel pour refaire le tirage en 2 minutes et nos meilleures idées cadeaux avant les fêtes. Désinscription en un clic.</p><a href="${FN}?ins=${await jetonE(orga, "orga")}" style="display:inline-block;background:#1f6b4f;color:#fff;text-decoration:none;font-weight:bold;padding:10px 16px;border-radius:10px;font-size:14px">Oui, je m'inscris</a></div>`;
    const liste = P.map((p) => `<li style="margin:0 0 6px"><b>${esc(p.nom)}</b> <span style="color:#5b6b66">${p.email ? esc(p.email) : "sans e-mail : lien privé ci-dessous"}</span></li>`).join("");
    const liensOrga = sansMail.length ? `<div style="background:#fdf6e3;border-radius:12px;padding:14px 16px;margin:12px 0"><p style="margin:0 0 6px;font-size:15px;font-weight:bold">Liens privés à transmettre</p><p style="margin:0 0 10px;font-size:14px;line-height:1.5">Ces personnes n'ont pas d'e-mail. Envoyez à chacune SON lien (WhatsApp, SMS) sans l'ouvrir vous-même : il dévoile son résultat.</p><ul style="padding-left:18px;margin:0;font-size:14px;line-height:1.6">${sansMail.map((l) => `<li><b>${esc(l.nom)}</b> : <a href="${esc(l.url)}" style="color:#1f6b4f">lien de ${esc(l.nom)}</a></li>`).join("")}</ul></div>` : "";
    mails.push({
      from: FROM, reply_to: REPLY, to: [orga],
      subject: `Tirage « ${ev} » fait : ${P.length} participants prévenus`,
      html: cadre(`Votre tirage « ${esc(ev)} » est fait`,
        `${infos(t)}<p style="margin:0 0 12px;font-size:15px;line-height:1.5">Chaque participant a reçu son résultat par e-mail. Personne d'autre ne le connaît, pas même vous : vous pouvez donc participer sans tricher.</p><ul style="padding-left:18px;margin:0 0 8px;font-size:15px">${liste}</ul>${liensOrga}<p style="margin:12px 0 0;font-size:15px;line-height:1.5">Quelqu'un n'a rien reçu ou s'est trompé d'adresse ? Renvoyez-lui son e-mail depuis la page de suivi, sans voir son résultat.</p>${bouton(gestion, "Suivre mon tirage")}<p style="margin:0 0 12px;font-size:14px;line-height:1.5;color:#5b6b66">Gardez cet e-mail : l'an prochain, <a href="${SITE}/#refaire=${row.id}.${row.gestion}" style="color:#1f6b4f;font-weight:bold">refaites ce tirage en 1 clic</a>, avec les mêmes personnes et sans retomber sur les mêmes paires.</p>${listeId ? `<p style="margin:0;font-size:15px;line-height:1.5">Une liste commune « qui apporte quoi » a été créée pour le repas : <a href="${esc(lienListe(listeId))}" style="color:#1f6b4f;font-weight:bold">voir la liste</a>. Les participants la retrouvent sous leur résultat.</p>` : ""}`,
        rappel ? `Vous êtes inscrit à notre newsletter (rappel du tirage de l'an prochain et idées cadeaux). <a href="${esc(stop)}" style="color:#5b6b66">Se désinscrire</a>.` : `Votre adresse sert à cette confirmation et à retrouver vos tirages. Vous ne recevrez rien d'autre sans votre accord.`),
      text: `Votre tirage « ${ev} » est fait. Chaque participant a reçu son résultat par e-mail, personne d'autre ne le connaît.\n\n` + P.map((p) => `${p.nom} : ${p.email || "sans e-mail"}`).join("\n") + (sansMail.length ? "\n\nLiens privés à transmettre (sans les ouvrir) :\n" + sansMail.map((l) => `${l.nom} : ${l.url}`).join("\n") : "") + `\n\nSuivre le tirage et renvoyer un e-mail : ${gestion}\n\nL'an prochain, refaire ce tirage en 1 clic (sans les mêmes paires) : ${SITE}/#refaire=${row.id}.${row.gestion}\n\nQui offre à qui, ${SITE}/` + (rappel ? `\nSe désinscrire de la newsletter : ${stop}` : ""),
      headers: rappel ? { "List-Unsubscribe": `<${stop}>` } : undefined,
    });
  }
  if (rappel) await sb.from("qoaq_abonnes").upsert({ email: orga, source: "organisateur", occasion: occ, actif: true, desabo_at: null }, { onConflict: "email" });
  const oks = await envoyerLot(mails);
  const now = new Date().toISOString();
  const okDe = (i: number) => oks[avecMail.indexOf(i)];
  await sb.from("qoaq_participants").insert(lignes.map((l, i) => ({ ...l, envois: l.email ? 1 : 0, statut: !l.email ? "lien" : okDe(i) ? "envoye" : "echec", last_sent: l.email ? now : null })));
  const nOk = oks.slice(0, avecMail.length).filter(Boolean).length;
  await sb.from("qoaq_tirages").update({ envoyes: oks.filter(Boolean).length, echecs: oks.filter((x) => !x).length }).eq("id", row.id);
  const { count: nJour } = await sb.from("qoaq_tirages").select("id", { count: "exact", head: true }).gte("created_at", new Date(new Date().toDateString()).toISOString());
  // 16 déc 2026 (Jeremy) : plus d'alerte à chaque tirage, seulement un résumé par jour (action "resume") ; on garde l'alerte si des e-mails n'ont pas pu partir.
  if (nOk < avecMail.length) await alerteMoi(`⚠️ Tirage avec e-mails non envoyés : ${ev} (${P.length} pers.)`, [`Événement : ${ev}`, `Occasion : ${occ || "?"}`, `Participants : ${P.length}`, `Budget : ${budget ? budget + " €" : "non précisé"}`, `Mails envoyés : ${nOk}/${avecMail.length}`, `Sans e-mail (lien) : ${sansMail.length}`, `Organisateur avec e-mail : ${orga ? (orga === MOI ? "toi (test)" : "oui") : "non"}`, `Tirages aujourd'hui : ${nJour ?? "?"}`]);
  return J({ ok: nOk === avecMail.length, envoyes: nOk, id: row.id, g: row.gestion, liste: listeId, evite, participants: await etat(row.id) });
});
