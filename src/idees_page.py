# Page « Trouver un cadeau avec l'IA » (7 déc 2026, demande de Jeremy). Importée par build.py.
TITRE = "Trouver une idée de cadeau avec l'IA : gratuit, en 30 secondes"
DESC = "Décrivez la personne et votre budget : l'assistant cadeaux vous propose 6 idées sur mesure, de 5 à 100 €. Parfait pour un Secret Santa. Gratuit, sans compte."
CHIPS = lambda nom, items, multi=False: '<div class="tc-chips" data-nom="' + nom + '"' + (' data-multi="1"' if multi else '') + '>' + ''.join(f'<button type="button" class="tc-chip" data-v="{v}">{l}</button>' for v, l in items) + '</div>'
CORPS = '''<header class="hero"><div class="ruban" aria-hidden="true"></div><div class="wrap"><h1>Trouver une idée de cadeau avec l'IA</h1><p>Vous avez tiré un nom et vous séchez ? Décrivez la personne en quelques clics : l'assistant vous propose 6 idées qui tiennent dans votre budget.</p></div></header>
<main class="wrap">
<section class="carte tc-form" id="tc">
<label for="tc-pour">Pour qui ? <span class="tc-opt">(prénom facultatif)</span></label><input id="tc-pour" maxlength="40" placeholder="Par exemple : Léa" autocomplete="off">
<p class="tc-l">C'est...</p>''' + CHIPS("genre", [("une femme", "Une femme"), ("un homme", "Un homme"), ("un ado", "Un ado"), ("un enfant", "Un enfant"), ("un couple", "Un couple")]) + '''
<label for="tc-age">Son âge</label><select id="tc-age"><option value="">Je ne sais pas</option><option>moins de 12 ans</option><option>12 à 17 ans</option><option>18 à 25 ans</option><option>26 à 35 ans</option><option>36 à 50 ans</option><option>51 à 65 ans</option><option>plus de 65 ans</option></select>
<p class="tc-l">Vous êtes...</p>''' + CHIPS("relation", [("de la même famille", "De la famille"), ("amis", "Amis"), ("collègues", "Collègues"), ("en couple", "En couple"), ("tirés au sort, on se connaît peu", "On se connaît peu")]) + '''
<p class="tc-l">Votre budget</p>''' + CHIPS("budget", [(str(b), f"{b} €") for b in (5, 10, 15, 20, 25, 30, 40, 50, 75, 100)]) + '''
<label for="tc-gouts">Ce qu'elle aime</label><textarea id="tc-gouts" rows="2" maxlength="300" placeholder="Par exemple : le yoga, le thé, les séries, la cuisine italienne..."></textarea>
''' + CHIPS("gouts", [(x, x.capitalize()) for x in ("cuisine", "sport", "lecture", "jeux de société", "jeux vidéo", "musique", "déco", "voyage", "jardin et plantes", "high-tech", "beauté", "thé et café", "animaux", "bricolage")], True) + '''
<p class="tc-l">Plutôt un cadeau...</p>''' + CHIPS("style", [(x, x.capitalize()) for x in ("utile", "drôle", "gourmand", "original", "cocooning", "chic")], True) + '''
<label for="tc-eviter">À éviter <span class="tc-opt">(facultatif)</span></label><input id="tc-eviter" maxlength="200" placeholder="Par exemple : bougies, alcool, chocolat...">
<button class="btn p" id="tc-go" type="button">Trouver 6 idées</button><p class="note" id="tc-msg" role="status"></p>
</section>
<section id="tc-res" class="cache" aria-live="polite"><h2 id="tc-titre">Nos idées</h2><p id="tc-intro"></p><div id="tc-liste" class="tc-liste"></div>
<div class="tc-actions"><button class="btn s" id="tc-autre" type="button">D'autres idées</button><a class="btn s" href="#tc">Modifier la description</a></div>
<div class="tc-nl" id="tc-nl" style="margin:18px 0 0;padding:16px;background:#eef5f1;border:1px solid #cfe3d8;border-radius:14px"><b>🎄 Des idées pour toutes les fêtes</b><p style="margin:4px 0 10px">Recevez nos meilleures trouvailles avant Noël, les anniversaires et la fête des mères, et un rappel pour le tirage de Noël 2027. Pas plus de 2 e-mails par mois, désinscription en un clic.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="email" id="tc-nl-mail" placeholder="votre@email.fr" autocomplete="email" aria-label="Votre adresse e-mail" style="flex:1;min-width:200px;padding:12px;border:1px solid #cfd8d4;border-radius:10px;font-size:16px"><button class="btn p" id="tc-nl-ok" type="button" style="width:auto">Je m'inscris</button></div><p class="note" id="tc-nl-msg" role="status" style="margin:8px 0 0"></p></div>
<p class="note">Les boutons mènent à une recherche sur Amazon : liens affiliés, le site touche une petite commission, sans surcoût pour vous. Vérifiez le prix avant d'acheter.</p></section>
<div class="encart"><b>Pas encore fait le tirage ?</b><p>Le tirage au sort se fait en 2 minutes, sans compte : chacun reçoit en secret le nom de la personne à qui il offre.</p><a class="btn" href="/#outil">Faire un tirage gratuit</a></div>
<section class="carte"><h2>Comment marche l'assistant cadeaux ?</h2><p>Vous décrivez la personne (âge, lien avec vous, ce qu'elle aime) et votre budget. L'assistant, une intelligence artificielle, propose 6 idées variées qui tiennent dans ce budget : un cadeau utile, un plaisir, une idée plus originale... Chaque idée a un bouton pour voir les modèles et les prix sur Amazon.</p><p>C'est pensé pour le Père Noël secret et le Secret Santa, quand on doit offrir à quelqu'un qu'on connaît parfois peu, avec un budget fixé par le groupe. Mais ça marche aussi pour un anniversaire, la fête des mères ou un cadeau de départ.</p><p>Vous préférez des listes toutes faites ? Voyez nos <a href="/guides/">guides d'idées cadeaux</a> par budget et par personne.</p></section>
<section class="carte"><h2>Questions fréquentes</h2>
<h3>L'assistant cadeaux est-il gratuit ?</h3><p>Oui, entièrement, et sans compte. Vous pouvez demander jusqu'à 15 séries d'idées par jour.</p>
<h3>Mes réponses sont-elles enregistrées ?</h3><p>Non. Votre description sert seulement à générer les idées, puis elle n'est pas gardée. N'écrivez pas d'informations personnelles sensibles.</p>
<h3>Les prix sont-ils garantis ?</h3><p>Non. L'assistant propose des idées qui tiennent en général dans votre budget, mais les prix changent. Le bouton vous montre les modèles disponibles : choisissez celui qui respecte votre budget.</p>
<h3>Je n'aime aucune idée, que faire ?</h3><p>Cliquez sur « D'autres idées », ou ajoutez des précisions (ce qu'elle aime, ce qu'il faut éviter) : plus la description est précise, meilleures sont les idées.</p>
</section></main>'''
CSS = '''<style>.tc-form label,.tc-l{display:block;font-weight:700;margin:16px 0 6px}.tc-form label:first-child{margin-top:0}.tc-opt{font-weight:400;color:var(--gris)}
.tc-form textarea{width:100%;font:inherit;padding:12px;border:1px solid var(--ligne);border-radius:12px;resize:vertical;box-sizing:border-box}
.tc-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0}.tc-chip{font:inherit;font-size:15px;padding:8px 13px;border-radius:999px;border:1px solid var(--ligne);background:#fff;color:var(--encre);cursor:pointer}
.tc-chip[aria-pressed="true"]{background:var(--pin);border-color:var(--pin);color:#fff}
#tc-go{margin-top:20px}.tc-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin:14px 0}
.tc-idee{background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 16px rgba(18,61,52,.06)}
.tc-idee .n{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;background:#fdf6e3;color:#b8344a;font-weight:800}
.tc-idee b{font-size:17px;line-height:1.3}.tc-idee p{margin:0;color:var(--gris);font-size:15px;line-height:1.45;flex:1}.tc-idee a.btn{margin-top:4px;text-align:center}
.tc-actions{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 10px}.tc-attente{display:inline-block;width:18px;height:18px;border:3px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;animation:tcr 1s linear infinite;vertical-align:-3px;margin-right:8px}@keyframes tcr{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.tc-attente{animation:none}}</style>'''
JS = '''<script>(function(){
var nlb=document.getElementById("tc-nl-ok");if(nlb)nlb.onclick=function(){var em=(document.getElementById("tc-nl-mail").value||"").trim(),msg=document.getElementById("tc-nl-msg");if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(em)){msg.textContent="Indiquez une adresse e-mail valide.";return}nlb.disabled=true;msg.textContent="Un instant...";fetch("https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"inscrire",email:em,src:"ia"})}).then(function(r){return r.json()}).then(function(j){if(j.ok){msg.textContent=j.deja?"Vous êtes déjà inscrit, merci !":"Presque fini : cliquez sur le lien reçu par e-mail pour confirmer.";try{localStorage.setItem("qoaq_nl","1");window.qoaqHit&&window.qoaqHit("lead","ia")}catch(e){}}else{nlb.disabled=false;msg.textContent=j.raison==="limite"?"Trop d'essais, réessayez plus tard.":"Ça n'a pas marché, réessayez."}}).catch(function(){nlb.disabled=false;msg.textContent="Pas de connexion, réessayez."})};
var $=function(i){return document.getElementById(i)},TAG="quioffreaqui-21",API="https://cvlibre-ai-production.up.railway.app/qoaq-idees";
document.querySelectorAll(".tc-chips").forEach(function(g){g.addEventListener("click",function(e){var b=e.target.closest(".tc-chip");if(!b)return;var on=b.getAttribute("aria-pressed")==="true";
 if(!g.dataset.multi)g.querySelectorAll(".tc-chip").forEach(function(x){x.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed",on&&g.dataset.multi?"false":"true")});
 g.querySelectorAll(".tc-chip").forEach(function(x){x.setAttribute("aria-pressed","false")})});
function val(n){return [].slice.call(document.querySelectorAll('.tc-chips[data-nom="'+n+'"] .tc-chip[aria-pressed="true"]')).map(function(b){return b.dataset.v}).join(", ")}
function choisir(n,v){var b=document.querySelector('.tc-chips[data-nom="'+n+'"] .tc-chip[data-v="'+v+'"]');if(b)b.click()}
var q=new URLSearchParams(location.search);if(q.get("pour"))$("tc-pour").value=q.get("pour").slice(0,40);choisir("budget",q.get("b")||"20");if(q.get("r"))choisir("relation",q.get("r"));
function esc(x){return String(x||"").replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function amz(k){return "https://www.amazon.fr/s?k="+encodeURIComponent(k)+"&tag="+TAG}
var deja=[];
function go(autre){var bt=$("tc-go"),m=$("tc-msg");m.textContent="";var budget=val("budget")||"20";
 var gouts=[$("tc-gouts").value.trim(),val("gouts")].filter(Boolean).join(", ");
 var corps={pour:$("tc-pour").value.trim(),genre:val("genre"),age:$("tc-age").value,relation:val("relation"),budget:budget,gouts:gouts,style:val("style"),eviter:[$("tc-eviter").value.trim(),autre&&deja.length?"ces idées déjà proposées : "+deja.join(", "):""].filter(Boolean).join(" ; ")};
 bt.disabled=true;$("tc-autre").disabled=true;var av=bt.innerHTML;bt.innerHTML='<span class="tc-attente" aria-hidden="true"></span>L\\'assistant réfléchit...';
 fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(corps)}).then(function(r){return r.json().then(function(j){j._s=r.status;return j})}).then(function(j){
  bt.disabled=false;$("tc-autre").disabled=false;bt.innerHTML=av;
  if(!j.idees){m.textContent=j._s===429?"Vous avez atteint la limite du jour (15 recherches). Revenez demain, ou voyez nos guides d'idées cadeaux.":j._s===503?"L'assistant est très demandé en ce moment. Réessayez dans un moment, ou voyez nos guides d'idées cadeaux.":"Ça n'a pas marché, réessayez.";return}
  var p=corps.pour;$("tc-titre").textContent="6 idées"+(p?" pour "+p:"")+" à "+budget+" €";$("tc-intro").textContent=j.intro||"";
  $("tc-liste").innerHTML=j.idees.map(function(i,k){return '<div class="tc-idee"><span class="n">'+(k+1)+'</span><b>'+esc(i.titre)+'</b><p>'+esc(i.pourquoi)+'</p><a class="btn p petit" href="'+esc(amz(i.recherche))+'" target="_blank" rel="sponsored nofollow noopener" data-k="'+esc(i.recherche)+'">Voir les prix sur Amazon</a></div>'}).join("");
  deja=deja.concat(j.idees.map(function(i){return i.titre})).slice(-18);
  $("tc-res").classList.remove("cache");$("tc-res").scrollIntoView({behavior:"smooth"});
  try{if(localStorage.getItem("qoaq_nl")==="1")$("tc-nl").style.display="none"}catch(e){}
  try{window.qoaqHit&&window.qoaqHit("ia",budget)}catch(e){}
 }).catch(function(){bt.disabled=false;$("tc-autre").disabled=false;bt.innerHTML=av;m.textContent="Pas de connexion, réessayez."})}
$("tc-go").onclick=function(){deja=[];go(false)};$("tc-autre").onclick=function(){go(true)};
$("tc-liste").addEventListener("click",function(e){var a=e.target.closest("a[data-k]");if(a)try{window.qoaqHit&&window.qoaqHit("amz",a.dataset.k)}catch(x){}});
})();</script>'''
FAQ = [("L'assistant cadeaux est-il gratuit ?", "Oui, entièrement, et sans compte. Vous pouvez demander jusqu'à 15 séries d'idées par jour."),
       ("Mes réponses sont-elles enregistrées ?", "Non. Votre description sert seulement à générer les idées, puis elle n'est pas gardée."),
       ("Les prix sont-ils garantis ?", "Non. Les idées tiennent en général dans votre budget, mais les prix changent : choisissez le modèle qui respecte votre budget."),
       ("Je n'aime aucune idée, que faire ?", "Cliquez sur « D'autres idées », ou ajoutez des précisions sur ce que la personne aime et ce qu'il faut éviter.")]
