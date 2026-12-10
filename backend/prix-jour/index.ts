// Le Prix du jour (qui-offre-a-qui.fr/prix-du-jour/) : mène la partie (prix cachés jusqu'à la réponse, 10 s par question),
// classement national, ligues entre amis, compte facultatif par e-mail (lien de connexion). Généré par src/build.py depuis src/prix_jour.py.
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ORIGINS = ["https://qui-offre-a-qui.fr", "https://www.qui-offre-a-qui.fr", "http://localhost:8000"];
const P: [string, string, number, string, string][] = [["Console PS5 (avec lecteur)", "🎮", 64999, "prix conseillé Sony depuis avril 2026", "PS5 console lecteur"], ["Console PS5 Digital Edition", "🕹️", 59999, "prix conseillé Sony depuis avril 2026", "PS5 digital edition"], ["Console PS5 Pro", "🎮", 89999, "prix conseillé Sony depuis avril 2026", "PS5 Pro"], ["PlayStation Portal", "📺", 24999, "prix conseillé Sony depuis avril 2026", "PlayStation Portal"], ["Nintendo Switch 2 (console seule)", "🎮", 49999, "prix conseillé Nintendo depuis septembre 2026", "Nintendo Switch 2"], ["Xbox Series X", "🎮", 79999, "prix conseillé Microsoft depuis août 2026", "Xbox Series X"], ["iPhone 17 (256 Go)", "📱", 96900, "prix Apple France", "iPhone 17 256 Go"], ["iPhone 17 Pro (256 Go)", "📱", 132900, "prix Apple France", "iPhone 17 Pro"], ["iPhone 17 Pro Max (2 To)", "📱", 247900, "prix Apple France", "iPhone 17 Pro Max"], ["AirPods Pro 3", "🎧", 24900, "prix Apple France", "AirPods Pro 3"], ["Robot Thermomix TM7", "🍲", 159900, "prix Vorwerk France", ""], ["LEGO Titanic (9 090 pièces)", "🚢", 67999, "prix conseillé LEGO", "LEGO Titanic 10294"], ["Timbre vert (lettre de 20 g)", "✉️", 152, "tarif La Poste 2026", ""], ["Lettre Services Plus (20 g)", "📮", 347, "tarif La Poste 2026", ""], ["Passeport adulte (timbre fiscal)", "🛂", 8600, "service-public.gouv.fr", ""], ["Passeport pour un ado de 15 à 17 ans", "🛂", 4200, "service-public.gouv.fr", ""], ["Netflix Standard avec pub (1 mois)", "🍿", 799, "tarif Netflix France", ""], ["Netflix Standard (1 mois)", "🍿", 1499, "tarif Netflix France", ""], ["Netflix Premium (1 mois)", "🍿", 2199, "tarif Netflix France", ""], ["Spotify Premium Personnel (1 mois)", "🎵", 1214, "tarif Spotify France", ""], ["Spotify Premium Étudiants (1 mois)", "🎵", 707, "tarif Spotify France", ""], ["Amazon Prime (1 an)", "📦", 6990, "tarif Amazon France", ""], ["Amazon Prime (1 mois)", "📦", 699, "tarif Amazon France", ""], ["Ticket de métro à Paris", "🚇", 255, "tarif Île-de-France Mobilités 2026", ""], ["Ticket bus-tram en Île-de-France", "🚌", 205, "tarif Île-de-France Mobilités 2026", ""], ["Passe Navigo Mois (toutes zones)", "🚆", 9080, "tarif Île-de-France Mobilités 2026", ""], ["Passe Navigo Semaine", "🚆", 3240, "tarif Île-de-France Mobilités 2026", ""], ["Forfait Navigo Jour", "🚆", 1230, "tarif Île-de-France Mobilités 2026", ""], ["Paris Visite 1 jour (adulte)", "🗼", 3060, "tarif Île-de-France Mobilités 2026", ""], ["Tour Eiffel, 2e étage par l'escalier (adulte)", "🗼", 1480, "tarif officiel tour Eiffel 2026", ""], ["Entrée au Louvre (résident européen)", "🖼️", 2200, "tarif officiel du Louvre 2026", ""], ["Entrée au Louvre (visiteur hors Europe)", "🖼️", 3200, "tarif officiel du Louvre 2026", ""]];
const CH = 10 * 1000 + 2500; // marge réseau

function pjRng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pjPartie(jour,P){var r=pjRng(parseInt(jour.replace(/-/g,""),10)*7919+13),idx=[];for(var i=0;i<P.length;i++)idx.push(i);
for(var i=idx.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),x=idx[i];idx[i]=idx[j];idx[j]=x}
var out=[idx[0]],pris={};pris[idx[0]]=1;while(out.length<7){var a=P[out[out.length-1]][2],up=r()<0.5,c=-1,g=-1,f=-1;
for(var k=0;k<idx.length;k++){var i=idx[k];if(pris[i])continue;var b=P[i][2],q=Math.max(a,b)/Math.min(a,b);if(q<1.05)continue;if(q<=3){if((b>a)==up){c=i;break}if(g<0)g=i}if(f<0)f=i}
if(c<0)c=g;if(c<0)c=f;if(c<0)break;out.push(c);pris[c]=1;idx.push(idx.splice(idx.indexOf(c),1)[0])}return out}

function cors(req: Request) { const o = req.headers.get("origin") || ""; return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST,OPTIONS", "Vary": "Origin" }; }
const jourParis = () => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris" }).format(new Date());
const APP = /^[a-f0-9-]{20,40}$/;
const INTERDITS = ["pute", "salope", "encul", "nique", "connard", "connasse", "batard", "nazi", "hitler", "pede", "negre", "bite", "chatte", "merde", "fdp", "ntm", "tg", "con", "pd", "cul"];
const sansAccent = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "");
function pseudoOk(s: string) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  if (!/^[\p{L}\p{N} _.'-]{2,16}$/u.test(s)) return null;
  const l = sansAccent(s.toLowerCase());
  if (INTERDITS.some((m) => (m.length <= 3 ? l.split(/[ _.'-]/).includes(m) : l.includes(m)))) return null;
  return s;
}
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("").slice(0, 24); }
function alea(n: number) { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", a = new Uint32Array(n); crypto.getRandomValues(a); return [...a].map((x) => A[x % A.length]).join(""); }
async function pseudos(apps: string[]) { if (!apps.length) return {} as Record<string, string>; const { data } = await sb.from("pj_joueurs").select("app,pseudo").in("app", apps); const m: Record<string, string> = {}; (data || []).forEach((r) => (m[r.app] = r.pseudo)); return m; }
const EMAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,24}$/i;
let KEY = "";
async function mail(to: string, sujet: string, corps: string) {
  if (!KEY) { KEY = Deno.env.get("RESEND_QOAQ") || ""; if (!KEY) { const { data } = await sb.from("tm_cfg").select("v").eq("k", "resend_qoaq").maybeSingle(); KEY = data?.v || ""; } }
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;color:#14201c"><h1 style="font-size:22px;color:#123d34">Le Prix du jour</h1>${corps}<p style="color:#5b6b64;font-size:13px">Le Prix du jour, sur <a href="https://qui-offre-a-qui.fr/prix-du-jour/">qui-offre-a-qui.fr</a></p></div>`;
  try { const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: "Le Prix du jour <tirage@qui-offre-a-qui.fr>", reply_to: "contact@cvlibre.com", to: [to], subject: sujet, html }) }); if (!r.ok) console.log("resend", (await r.text()).slice(0, 200)); return r.ok; } catch (e) { console.log("resend", String(e).slice(0, 200)); return false; }
}
const carte = (i: number, prix: boolean) => ({ n: P[i][0], e: P[i][1], p: prix ? P[i][2] : null });

Deno.serve(async (req) => {
  const h = { ...cors(req), "content-type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: h });
  const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: h });
  let b: any; try { b = await req.json(); } catch { return out({ err: "json" }, 400); }
  const app = String(b.app || "");
  if (!APP.test(app)) return out({ err: "app" }, 400);
  const J = jourParis(), O = pjPartie(J, P);
  try {
    if (b.a === "partie" || b.a === "go") {
      let { data: pa } = await sb.from("pj_parties").select("*").eq("jour", J).eq("app", app).maybeSingle();
      if (b.a === "go") {
        if (!pa) {
          const ip_h = await sha((req.headers.get("x-forwarded-for") || "").split(",")[0].trim() + "|" + J);
          const { count } = await sb.from("pj_parties").select("app", { count: "exact", head: true }).eq("jour", J).eq("ip_h", ip_h);
          if ((count || 0) >= 40) return out({ err: "Trop de parties depuis cette connexion aujourd'hui." });
          const now = new Date().toISOString();
          await sb.from("pj_parties").upsert({ jour: J, app, etape: 0, rep: [], debut: now, t_q: now, ip_h }, { onConflict: "jour,app", ignoreDuplicates: true });
        }
        return out({ ok: true });
      }
      const ok = (pa?.rep || []).map((r: number, i: number) => r === (P[O[i + 1]][2] > P[O[i]][2] ? 1 : 0));
      const k = ok.length, fini = !!pa?.fini;
      const cartes = O.slice(0, fini ? 7 : k + 2).map((i, j) => carte(i, j <= k));
      const r: any = { num: J, ok, cartes, fini, encours: !!pa && !fini };
      if (fini) { const { data: sc } = await sb.from("pj_scores").select("score,ms").eq("jour", J).eq("app", app).maybeSingle(); r.score = sc?.score ?? ok.filter(Boolean).length; r.ms = sc?.ms ?? 0; r.recap = O.map((i) => ({ n: P[i][0], e: P[i][1], p: P[i][2], s: P[i][3], a: P[i][4] })); }
      if (r.encours) await sb.from("pj_parties").update({ t_q: new Date().toISOString() }).eq("jour", J).eq("app", app).is("t_q", null);
      return out(r);
    }
    if (b.a === "rep") {
      const { data: pa } = await sb.from("pj_parties").select("*").eq("jour", J).eq("app", app).maybeSingle();
      if (!pa || pa.fini) return out({ err: "partie" }, 400);
      const k = pa.etape, now = Date.now();
      const delai = pa.t_q ? now - Date.parse(pa.t_q) : CH + 1;
      let r = b.r === 1 || b.r === 0 ? b.r : -1; if (delai > CH) r = -1;
      const bon = P[O[k + 1]][2] > P[O[k]][2] ? 1 : 0, ok = r === bon;
      const rep = [...(pa.rep || []), r], fini = rep.length >= 6;
      const maj: any = { etape: k + 1, rep, t_q: fini ? null : new Date(now).toISOString(), fini };
      const { data: upd } = await sb.from("pj_parties").update(maj).eq("jour", J).eq("app", app).eq("etape", k).select("app");
      if (!upd || !upd.length) return out({ err: "double" }, 409);
      const res: any = { ok, prix: P[O[k + 1]][2], fini };
      if (fini) {
        const score = rep.filter((x: number, i: number) => x === (P[O[i + 1]][2] > P[O[i]][2] ? 1 : 0)).length;
        const ms = Math.max(1000, Math.min(900000, now - Date.parse(pa.debut)));
        await sb.from("pj_scores").upsert({ jour: J, app, score, ms, ip_h: pa.ip_h }, { onConflict: "jour,app", ignoreDuplicates: true });
        res.score = score; res.ms = ms; res.recap = O.map((i) => ({ n: P[i][0], e: P[i][1], p: P[i][2], s: P[i][3], a: P[i][4] }));
      } else res.suivant = carte(O[k + 2], false);
      return out(res);
    }
    if (b.a === "top") {
      const { data: top } = await sb.from("pj_scores").select("app,score,ms").eq("jour", J).order("score", { ascending: false }).order("ms", { ascending: true }).limit(20);
      const { count: total } = await sb.from("pj_scores").select("app", { count: "exact", head: true }).eq("jour", J);
      const { data: m } = await sb.from("pj_scores").select("score,ms").eq("jour", J).eq("app", app).maybeSingle();
      let moi = null;
      if (m) { const { count } = await sb.from("pj_scores").select("app", { count: "exact", head: true }).eq("jour", J).or(`score.gt.${m.score},and(score.eq.${m.score},ms.lt.${m.ms})`); moi = { rang: (count || 0) + 1, score: m.score, ms: m.ms }; }
      const ps = await pseudos((top || []).map((r) => r.app));
      return out({ total: total || 0, moi, top: (top || []).map((r) => ({ p: ps[r.app] || null, s: r.score, ms: r.ms, moi: r.app === app })) });
    }
    if (b.a === "pseudo") {
      const p = pseudoOk(b.pseudo); if (!p) return out({ err: "Pseudo refusé : 2 à 16 lettres ou chiffres, sans grossièreté." });
      const { data: j } = await sb.from("pj_joueurs").select("app").eq("app", app).maybeSingle();
      if (j) await sb.from("pj_joueurs").update({ pseudo: p }).eq("app", app);
      else await sb.from("pj_joueurs").insert({ app, pseudo: p });
      return out({ ok: true, pseudo: p });
    }
    if (b.a === "moi") {
      const { data: j } = await sb.from("pj_joueurs").select("pseudo,email").eq("app", app).maybeSingle();
      const { data: mb } = await sb.from("pj_membres").select("code").eq("app", app);
      const codes = (mb || []).map((r) => r.code);
      const { data: lg } = codes.length ? await sb.from("pj_ligues").select("code,nom").in("code", codes) : { data: [] };
      return out({ pseudo: j?.pseudo || null, email: j?.email ? j.email.replace(/^(.).*?(@.*)$/, "$1•••$2") : null, ligues: lg || [] });
    }
    if (b.a === "compte") {
      const email = String(b.email || "").trim().toLowerCase();
      if (!EMAIL.test(email)) return out({ err: "Adresse e-mail invalide." });
      const h1 = new Date(Date.now() - 3600e3).toISOString();
      const { count: c1 } = await sb.from("pj_liens").select("token", { count: "exact", head: true }).eq("app", app).gte("created_at", h1);
      const { count: c2 } = await sb.from("pj_liens").select("token", { count: "exact", head: true }).eq("email", email).gte("created_at", h1);
      if ((c1 || 0) >= 3 || (c2 || 0) >= 3) return out({ err: "Trop de demandes, réessaie dans une heure." });
      const a8 = new Uint8Array(24); crypto.getRandomValues(a8); const token = [...a8].map((x) => x.toString(16).padStart(2, "0")).join("");
      await sb.from("pj_liens").insert({ token, app, email, expire: new Date(Date.now() + 2 * 3600e3).toISOString() });
      const { data: ex } = await sb.from("pj_joueurs").select("app").eq("email", email).maybeSingle();
      const lien = "https://qui-offre-a-qui.fr/prix-du-jour/?connexion=" + token;
      const ok = await mail(email, ex ? "Ton lien de connexion au Prix du jour" : "Confirme ton compte Le Prix du jour",
        `<p>Bonjour,</p><p>${ex ? "Voici ton lien pour te connecter à ton compte Le Prix du jour sur cet appareil." : "Pour créer ton compte Le Prix du jour et garder tes scores et tes ligues sur tous tes appareils, confirme ton adresse :"}</p><p><a href="${lien}" style="display:inline-block;background:#123d34;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:bold">${ex ? "Me connecter" : "Confirmer mon compte"}</a></p><p style="color:#5b6b64;font-size:13px">Ce lien est valable 2 heures. Si tu n'as rien demandé, ignore cet e-mail : aucun compte ne sera créé.</p>`);
      return ok ? out({ ok: true }) : out({ err: "L'e-mail n'a pas pu partir, réessaie plus tard." });
    }
    if (b.a === "connexion") {
      const t = String(b.token || ""); if (!/^[a-f0-9]{48}$/.test(t)) return out({ err: "lien" });
      const { data: l } = await sb.from("pj_liens").select("*").eq("token", t).maybeSingle();
      if (!l || l.utilise || Date.parse(l.expire) < Date.now()) return out({ err: "Ce lien a expiré ou a déjà servi. Redemande un lien." });
      await sb.from("pj_liens").update({ utilise: true }).eq("token", t);
      const { data: ex } = await sb.from("pj_joueurs").select("app,pseudo").eq("email", l.email).maybeSingle();
      if (ex) return out({ app: ex.app, pseudo: ex.pseudo });
      const { data: j } = await sb.from("pj_joueurs").select("app,pseudo").eq("app", l.app).maybeSingle();
      if (j) { await sb.from("pj_joueurs").update({ email: l.email }).eq("app", l.app); return out({ app: l.app, pseudo: j.pseudo }); }
      const ps = "Joueur " + alea(4); await sb.from("pj_joueurs").insert({ app: l.app, pseudo: ps, email: l.email });
      return out({ app: l.app, pseudo: ps });
    }
    if (b.a === "creer") {
      const nom = String(b.nom || "").replace(/[\r\n\t<>]+/g, " ").trim().slice(0, 30);
      if (nom.length < 2 || !pseudoOk(nom.slice(0, 16).replace(/[^\p{L}\p{N} _.'-]/gu, "") || "xx")) return out({ err: "Ce nom de ligue n'est pas accepté." });
      const { count } = await sb.from("pj_ligues").select("code", { count: "exact", head: true }).eq("createur", app);
      if ((count || 0) >= 10) return out({ err: "Tu as déjà créé 10 ligues." });
      for (let i = 0; i < 5; i++) { const code = alea(6); const { error } = await sb.from("pj_ligues").insert({ code, nom, createur: app }); if (!error) { await sb.from("pj_membres").insert({ code, app }); return out({ code, nom }); } }
      return out({ err: "Réessaie." });
    }
    if (b.a === "rejoindre") {
      const code = String(b.code || ""); if (!/^[A-Z0-9]{6}$/.test(code)) return out({ err: "code" }, 400);
      const { data: l } = await sb.from("pj_ligues").select("nom").eq("code", code).maybeSingle(); if (!l) return out({ err: "Ligue introuvable." });
      const { count } = await sb.from("pj_membres").select("app", { count: "exact", head: true }).eq("code", code); if ((count || 0) >= 100) return out({ err: "Ligue complète." });
      await sb.from("pj_membres").upsert({ code, app }, { onConflict: "code,app", ignoreDuplicates: true }); return out({ nom: l.nom });
    }
    if (b.a === "ligue") {
      const code = String(b.code || ""); if (!/^[A-Z0-9]{6}$/.test(code)) return out({ err: "code" }, 400);
      const { data: l } = await sb.from("pj_ligues").select("nom").eq("code", code).maybeSingle(); if (!l) return out({ err: "introuvable" });
      const { data: mb } = await sb.from("pj_membres").select("app").eq("code", code).limit(100);
      const apps = (mb || []).map((r) => r.app); const ps = await pseudos(apps);
      const { data: sc } = apps.length ? await sb.from("pj_scores").select("app,jour,score,ms").in("app", apps).limit(20000) : { data: [] };
      const m = apps.map((a) => { const s = (sc || []).filter((r) => r.app === a), t = s.find((r) => r.jour === J); return { p: ps[a] || "Joueur anonyme", moi: a === app, pts: s.reduce((x, r) => x + r.score, 0), n: s.length, s: t ? t.score : null, ms: t ? t.ms : null }; });
      return out({ code, nom: l.nom, m });
    }
    if (b.a === "effacer") {
      await sb.from("pj_membres").delete().eq("app", app); await sb.from("pj_ligues").update({ createur: "efface" }).eq("createur", app);
      await sb.from("pj_scores").delete().eq("app", app); await sb.from("pj_parties").delete().eq("app", app); await sb.from("pj_liens").delete().eq("app", app); await sb.from("pj_joueurs").delete().eq("app", app);
      return out({ ok: true });
    }
    return out({ err: "action" }, 400);
  } catch (e) { console.error(e); return out({ err: "serveur" }, 500); }
});
