// Mesure d'audience anonyme (pages vues et clics vers Amazon), partagée avec les autres sites.
(function(){
  var SITE = 'qoaq';
  var SB = 'https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/vcs_hits';
  var KEY = 'sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe';
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } }
  if (/[?&]moi=1/.test(location.search)) ls('aff_moi', '1');
  if (/[?&]moi=0/.test(location.search)) ls('aff_moi', '0');
  var bot = (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview|google-|googleother|inspection|mediapartners|pagespeed|gtmetrix/i.test(navigator.userAgent));
  var vid = ls('aff_vid'); if (!vid) { vid = Math.random().toString(36).slice(2, 12); ls('aff_vid', vid); }
  var dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop';
  var ref = document.referrer ? (document.referrer.indexOf(location.host) > -1 ? 'interne' : document.referrer.split('/')[2] || '') : '';
  // Source marquée dans le lien (?src=yt, fb, pin...) : gardée pour toute la visite et ajoutée à la provenance
  var sm = location.search.match(/[?&]src=([a-z0-9-]{1,30})/i); if (sm) { try { sessionStorage.setItem('qoaq_s', sm[1]); } catch(e){} }
  var srcv = sm ? sm[1] : (function(){ try { return sessionStorage.getItem('qoaq_s'); } catch(e){ return null; } })();
  if (srcv && ref !== 'interne') ref = 'src:' + srcv + (ref ? ' ' + ref : '');
  else if (srcv) ref = 'interne src:' + srcv;
  function hit(kind, target){
    if (bot || ls('aff_moi') === '1') return;
    var body = JSON.stringify({site: SITE, kind: kind, path: location.pathname.slice(0, 290), ref: ref.slice(0, 290), dev: dev, vid: vid, target: (target || '').slice(0, 290)});
    try { fetch(SB, {method: 'POST', keepalive: true, headers: {'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal'}, body: body}); } catch(e){}
  }
  var EMB = /[?&]e=1/.test(location.search);
  if (!EMB) hit('view');
  window.qoaqHit = hit;
  // Temps passé : on envoie les secondes visibles à chaque fois que la page passe en arrière-plan ou se ferme
  var vu = document.visibilityState === 'visible' ? Date.now() : 0, cumul = 0;
  function envoyerDuree(){ if (vu) { cumul += (Date.now() - vu) / 1000; vu = 0; } var s = Math.round(cumul); if (s >= 2) { hit('duree', String(Math.min(s, 1800))); } cumul = 0; }
  document.addEventListener('visibilitychange', function(){ if (document.visibilityState === 'hidden') envoyerDuree(); else vu = Date.now(); });
  window.addEventListener('pagehide', envoyerDuree);
  document.addEventListener('click', function(e){
    var sh = e.target.closest && e.target.closest('#liens .act a, #liens .act button');
    if (sh) hit('partage', /wa\.me/.test(sh.href || '') ? 'whatsapp' : /^sms/.test(sh.href || '') ? 'sms' : 'copie');
    var aw = e.target.closest && e.target.closest('a[href*="awin1.com"]');
    if (aw) { var mm = aw.href.match(/awinmid=(\d+)/); hit('awin', (mm ? mm[1] : '') + ' ' + location.pathname); }
    var a = e.target.closest && e.target.closest('a[href*="amazon.fr"]');
    if (a) { var m = a.href.match(/[?&]k=([^&]+)/); hit('amz', m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : a.href.split('?')[0]); }
  }, true);
})();

// Formulaires d'inscription à la newsletter (double opt-in : un e-mail de confirmation est envoyé)
(function(){
  var FN = 'https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq';
  document.addEventListener('submit', function(e){
    var f = e.target; if (!f.classList || !f.classList.contains('nlf')) return;
    e.preventDefault();
    var i = f.querySelector('input'), b = f.querySelector('button'), m = f.nextElementSibling;
    var v = (i.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) { m.textContent = 'Cette adresse ne semble pas valide.'; i.focus(); return; }
    b.disabled = true; b.textContent = 'Envoi...';
    fetch(FN, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({action: 'inscrire', email: v, src: f.getAttribute('data-src') || 'site'})})
      .then(function(r){ return r.json().then(function(j){ j._s = r.status; return j; }); })
      .then(function(j){
        if (j.ok) {
          f.style.display = 'none';
          m.textContent = j.deja ? 'Vous êtes déjà inscrit, merci !' : 'Presque fini : cliquez sur le lien que nous venons de vous envoyer par e-mail (pensez aux spams).';
          try { window.qoaqHit && window.qoaqHit('lead', 'form_' + (f.getAttribute('data-src') || 'site')); } catch(_){}
        } else {
          b.disabled = false; b.textContent = 'Je m\'inscris';
          m.textContent = j._s === 429 ? 'Trop de demandes, réessayez dans une heure.' : j.raison === 'email' ? 'Cette adresse ne semble pas valide.' : 'Ça n\'a pas marché, réessayez.';
        }
      }).catch(function(){ b.disabled = false; b.textContent = 'Je m\'inscris'; m.textContent = 'Pas de connexion, réessayez.'; });
  });
})();

// Vidéo YouTube chargée seulement au clic (pas de cookie avant)
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('.vid button'); if (!b) return;
  var v = b.parentNode, id = v.getAttribute('data-yt'); if (!id) return;
  var f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
  f.title = b.getAttribute('aria-label') || 'Vidéo'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
  v.innerHTML = ''; v.appendChild(f);
  try { window.qoaqHit && window.qoaqHit('video', id); } catch(_){}
});

// Publicité Microsoft (Bing UET) : mode consentement, refusé par défaut.
// Les cookies Microsoft ne sont activés que si le visiteur accepte les cookies publicitaires dans le message de consentement (TCF, finalité 1).
(function(){
  var EMB = /[?&]e=1/.test(location.search);
  if (EMB || (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview|google-|googleother|inspection|mediapartners|pagespeed|gtmetrix/i.test(navigator.userAgent))) return;
  window.uetq = window.uetq || [];
  window.uetq.push('consent', 'default', {'ad_storage': 'denied'});
  (function(w, d, t, u, o){w[u] = w[u] || [], o.ts = (new Date).getTime();var n = d.createElement(t);n.src = "https://bat.bing.net/bat.js?ti=" + o.ti + ("uetq" != u ? "&q=" + u : ""),n.async = 1, n.onload = n.onreadystatechange = function(){var s = this.readyState;s && "loaded" !== s && "complete" !== s || (o.q = w[u], w[u] = new UET(o), w[u].push("pageLoad"), n.onload = n.onreadystatechange = null)};var i = d.getElementsByTagName(t)[0];i.parentNode.insertBefore(n, i);})(window, document, "script", "uetq", {ti: "187301481", enableAutoSpaTracking: true});
  var essais = 0;
  function brancherTcf(){
    if (typeof window.__tcfapi !== 'function') { if (++essais < 40) setTimeout(brancherTcf, 500); return; }
    window.__tcfapi('addEventListener', 2, function(tc, ok){
      if (!ok || !tc || (tc.eventStatus !== 'tcloaded' && tc.eventStatus !== 'useractioncomplete')) return;
      var oui = !tc.gdprApplies || (tc.purpose && tc.purpose.consents && tc.purpose.consents[1]);
      window.uetq.push('consent', 'update', {'ad_storage': oui ? 'granted' : 'denied'});
    });
  }
  brancherTcf();
  // Conversion : un tirage vient d'être créé
  window.qoaqConv = function(n){
    try { window.uetq.push('event', 'tirage_cree', {'event_category': 'tirage', 'event_label': 'secret_santa', 'event_value': n || 1}); } catch(e){}
    try { window.qoaqHit && window.qoaqHit('conv', 'tirage ' + (n || '')); } catch(e){}
  };
})();


// 7 déc 2026 (Jeremy) : encart de partage en étiquette en bas des guides (aperçu de l'image de partage + boutons)
(function(){try{
  var P = location.pathname;
  if (P === '/' || /^\/(retrouver|qui-apporte-quoi|newsletter|mentions-legales|codes-promo)\//.test(P)) return;
  var IA = P === '/trouver-un-cadeau/';
  var zone = IA ? document.querySelector('main') : document.querySelector('main article'); if (!zone || document.getElementById('qq-partage')) return;
  var url = location.origin + P, titre = IA ? "Pas d'idée de cadeau ? L'IA trouve pour vous" : (document.querySelector('h1') || {}).textContent || document.title;
  var U = encodeURIComponent(url + '?src=partage'), T = encodeURIComponent(titre.trim());
        var ic = {
          wa: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.8-2.7-1.1-4.4-3.9-4.5-4.1-.1-.2-1.1-1.4-1.1-2.7 0-1.3.7-1.9.9-2.2.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2 .9c.3.2.5.2.6.4 0 .1 0 .7-.4 1.4Z"/>',
          fb: '<path d="M14 8V6.3c0-.8.2-1.3 1.4-1.3H17V2.1A20 20 0 0 0 14.6 2C12.2 2 10.6 3.4 10.6 6v2H8v3.2h2.6V22H14V11.2h2.6L17 8h-3Z"/>',
          ms: '<path d="M12 2C6.4 2 2 6.1 2 11.5c0 2.9 1.4 5.4 3.6 7.1V22l3.3-1.8c1 .3 2 .4 3.1.4 5.6 0 10-4.1 10-9.5S17.6 2 12 2Zm1 12.8-2.6-2.7-5 2.7 5.5-5.8 2.6 2.7 5-2.7-5.5 5.8Z"/>',
          sms: '<path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2Zm3 7a1.3 1.3 0 1 0 0 .01Zm5 0a1.3 1.3 0 1 0 0 .01Zm5 0a1.3 1.3 0 1 0 0 .01Z"/>',
          mail: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.5L4 7.3V17h16V7.3l-8 5.2Zm0-2.3L19 6H5l7 4.2Z"/>',
          lien: '<path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 1 1 4.2 4.2l-2 2a1 1 0 1 1-1.4-1.4l2-2a1 1 0 1 0-1.4-1.4l-3.5 3.5a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-3.5 3.5a3 3 0 1 1-4.2-4.2l2-2a1 1 0 1 1 1.4 1.4l-2 2a1 1 0 1 0 1.4 1.4l3.5-3.5a1 1 0 0 1 1.4 0Z"/>'
        };
        var mob = /Android|iPhone|iPad/i.test(navigator.userAgent);
        var B = [
          ["wa", "WhatsApp", "#25D366", "https://wa.me/?text=" + T + "%20" + U],
          ["fb", "Facebook", "#1877F2", "https://www.facebook.com/sharer/sharer.php?u=" + U],
          mob ? ["ms", "Messenger", "#0084FF", "fb-messenger://share/?link=" + U] : null,
          mob ? ["sms", "SMS", "#5B6475", "sms:?&body=" + T + "%20" + U] : null,
          ["mail", "E-mail", "#5B6475", "mailto:?subject=" + T + "&body=" + T + "%0A%0A" + U],
          (navigator.share && mob) ? null : ["lien", "Copier le lien", "#123d34", "#"] /* 17 déc 2026 : sur mobile le bouton natif copie déjà le lien, tout tient sur une ligne */
        ].filter(Boolean);
        // 7 déc 2026 (Jeremy) : encart de partage en forme d'étiquette (aperçu de l'image de partage + boutons).
        var og = ""; /* 15 déc 2026 (Jeremy) : encart de partage compact, sans image */
        var dom = location.hostname.replace(/^www\./, "");
        /* 17 déc 2026 (Jeremy) : partage discret, une ligne de petites icônes */
        var d = document.createElement("div"); d.id = "qq-partage";
        d.style.cssText = "margin:22px 0 8px;display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-size:14px;color:#6b7385";
        var st = "display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#f5f7fa;border:1px solid #e4e8ee;cursor:pointer;padding:0";
        var h = '<span style="margin-right:2px">' + (IA ? "Partager l'assistant" : "Partager") + ' :</span>';
        if (navigator.share && mob) h += '<button type="button" data-n="natif" aria-label="Partager" style="' + st + '"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#5B6475" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg></button>';
        B.forEach(function (b) {
          h += '<a data-n="' + b[0] + '" href="' + b[3] + '"' + (/^https/.test(b[3]) ? ' target="_blank" rel="noopener"' : '') + ' aria-label="Partager par ' + b[1] + '" title="' + b[1] + '" style="' + st + '"><svg width="17" height="17" viewBox="0 0 24 24" fill="' + b[2] + '" aria-hidden="true">' + ic[b[0]] + '</svg><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">' + b[1] + '</span></a>';
        });
        d.innerHTML = h;

  var h2 = [].slice.call(zone.querySelectorAll('h2')).filter(function(x){return /lire aussi/i.test(x.textContent)})[0];
  if (IA) { var r = document.getElementById('tc-res'); r.parentNode.insertBefore(d, r.nextSibling); d.style.margin = '14px 0'; }
  else if (h2) h2.parentNode.insertBefore(d, h2); else zone.appendChild(d);
  d.addEventListener('click', function (e) {
    var a = e.target.closest('[data-n]'); if (!a) return;
    var n = a.getAttribute('data-n');
    if (n === 'natif') { e.preventDefault(); navigator.share({ title: titre.trim(), url: url + '?src=partage' }).catch(function () {}); }
    if (n === 'lien') { e.preventDefault(); var ok = function () { a.style.background = '#d9f2e3'; a.title = 'Lien copié'; setTimeout(function () { a.style.background = '#f5f7fa'; a.title = 'Copier le lien'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () { prompt('Copiez le lien :', url); }); else prompt('Copiez le lien :', url); }
  });
}catch(e){}})();

/* Encart Audible (18 déc 2026) : un seul par page, sur les pages de contenu, jamais si la page a déjà un lien Audible. */
(function(){try{
  var m=document.querySelector('main')||document.body; if(!m||document.getElementById('aud-box'))return;
  if(document.querySelector('a[href*="audible"]'))return;
  var ps=m.querySelectorAll('p'); if(ps.length<6)return;
  var hs=m.querySelectorAll('h2'), ref=hs.length>=3?hs[2]:(hs.length?hs[hs.length-1]:null);
  if(ref){var ins=m.querySelectorAll('input,select,textarea,button[type=submit]');for(var i=0;i<ins.length;i++){if(ins[i].compareDocumentPosition(ref)&4){ref=null;break;}}} /* outil avant ce titre : l'encart va en bas */
  var d=document.createElement('aside'); d.id='aud-box';
  d.setAttribute('style','margin:26px 0;padding:18px 20px;border-radius:14px;background:#fff7e6;border:1px solid #f3d9a4;color:#3b2a06;font-size:16px;line-height:1.55');
  d.innerHTML='<div style="font-weight:800;font-size:18px;margin:0 0 6px">🎧 Pour les trajets des fêtes : des livres audio gratuits</div><p style="margin:0 0 12px">Avec l&#39;essai gratuit d&#39;Audible, vous écoutez un livre audio offert en voiture, en cuisinant ou pendant les longues soirées d&#39;hiver. C&#39;est résiliable à tout moment, et le livre vous reste même après.</p><a href="https://www.amazon.fr/hz/audible/mlp?actionCode=AMSTM1450129210001&tag=quioffreaqui-21" rel="sponsored nofollow noopener" target="_blank" data-aud="qoaq" style="display:inline-block;background:#f59e0b;color:#1f1300;font-weight:800;padding:11px 18px;border-radius:10px;text-decoration:none">Essayer Audible gratuitement</a><div style="font-size:12.5px;color:#7a6234;margin-top:8px">Lien partenaire Amazon : le site peut toucher une commission, sans frais pour vous.</div>';
  if(ref&&ref.parentNode)ref.parentNode.insertBefore(d,ref); else m.appendChild(d);
}catch(e){}})();
