# Le Prix du jour (10 déc 2026, Jeremy : « J'adore fait », « classement national », « et classement entre amis »,
# « 10 secondes par produit », « Vas-y met dessus » sur Qui offre à qui).
# Chaque jour, la même partie pour toute la France : 7 produits, on devine si chacun coûte plus ou moins cher que le précédent.
# Les prix ne sont jamais envoyés au navigateur avant la réponse : la fonction Supabase prix-jour mène la partie,
# chronomètre chaque question (10 s) et calcule le score.
import json
from prix_jour_data import PRODUITS, RELEVE

FN = "https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/prix-jour"
DEBUT = "2026-12-10"
TAG = "quioffreaqui-21"
CHRONO = 10

DATA = json.dumps([[p["n"], p["e"], p["p"], p["s"], p["a"] or ""] for p in PRODUITS], ensure_ascii=False)

# Tirage du jour (serveur seulement).
TIRAGE = r"""
function pjRng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function pjPartie(jour,P){var r=pjRng(parseInt(jour.replace(/-/g,""),10)*7919+13),idx=[];for(var i=0;i<P.length;i++)idx.push(i);
for(var i=idx.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),x=idx[i];idx[i]=idx[j];idx[j]=x}
var out=[idx[0]],pris={};pris[idx[0]]=1;while(out.length<7){var a=P[out[out.length-1]][2],up=r()<0.5,c=-1,g=-1,f=-1;
for(var k=0;k<idx.length;k++){var i=idx[k];if(pris[i])continue;var b=P[i][2],q=Math.max(a,b)/Math.min(a,b);if(q<1.05)continue;if(q<=3){if((b>a)==up){c=i;break}if(g<0)g=i}if(f<0)f=i}
if(c<0)c=g;if(c<0)c=f;if(c<0)break;out.push(c);pris[c]=1;idx.push(idx.splice(idx.indexOf(c),1)[0])}return out}
"""

CSS = """
.pj{max-width:620px;margin:0 auto}
.pj-tete{text-align:center;margin:8px 0 14px}.pj-tete h1{margin:0 0 4px}.pj-tete p{margin:0;color:var(--gris)}
.pj-defi{background:#fff6dc;border:1px solid #e9b949;border-radius:14px;padding:12px 14px;margin:0 0 14px;text-align:center;font-weight:700}
.pj-jeu{background:#fff;border:1px solid var(--ligne);border-radius:18px;padding:16px}
.pj-barre{display:flex;gap:6px;justify-content:center;margin:0 0 12px}.pj-barre i{width:30px;height:8px;border-radius:4px;background:#e3ebe7}.pj-barre i.ok{background:#1f8a5b}.pj-barre i.ko{background:#c8323f}.pj-barre i.ici{background:#123d34}
.pj-carte{display:flex;align-items:center;gap:14px;border-radius:14px;padding:14px;background:#f3f6f4;margin:0 0 10px}
.pj-carte .em{font-size:40px;line-height:1;flex:0 0 auto}.pj-carte b{display:block;font-size:18px;line-height:1.25}
.pj-carte .px{font:800 24px "Bricolage Grotesque",sans-serif;color:#123d34;margin-top:2px}.pj-carte .px.q{color:#9aa8a2}
.pj-carte.nv{background:#fff;border:2px dashed #c9d6d0}.pj-carte.ok{border:2px solid #1f8a5b;background:#eaf7f0}.pj-carte.ko{border:2px solid #c8323f;background:#fdeef0}
.pj-q{text-align:center;font-weight:700;margin:4px 0 10px}
.pj-chrono{height:8px;border-radius:4px;background:#e3ebe7;overflow:hidden;margin:0 0 12px}.pj-chrono i{display:block;height:100%;width:100%;background:#e9b949;transform-origin:left}
.pj-chrono.vite i{background:#c8323f}
.pj-bt{display:flex;gap:10px}.pj-bt button{flex:1;font:800 18px system-ui,sans-serif;padding:16px 8px;border:0;border-radius:14px;cursor:pointer;color:#fff}
.pj-bt .plus{background:#1f6b4f}.pj-bt .moins{background:#b3263a}.pj-bt button:disabled{opacity:.5}
.pj-fin{text-align:center}.pj-fin .sc{font:800 56px/1 "Bricolage Grotesque",sans-serif;color:#123d34;margin:6px 0}
.pj-fin .gr{font-size:28px;letter-spacing:4px;margin:4px 0 8px}
.pj-go{display:block;width:100%;font:800 18px system-ui,sans-serif;padding:15px;border:0;border-radius:14px;background:#123d34;color:#fff;cursor:pointer;margin:10px 0 0}
.pj-go.or{background:#e9b949;color:#14201c}.pj-go.cl{background:#fff;color:#123d34;border:2px solid #123d34}.pj-go:disabled{opacity:.6}
.pj-box{background:#fff;border:1px solid var(--ligne);border-radius:18px;padding:16px;margin:16px 0}.pj-box h2{margin:0 0 8px;font-size:22px}.pj-box h3{margin:14px 0 6px;font-size:18px}
.pj-tab{width:100%;border-collapse:collapse;font-size:16px}.pj-tab td{padding:7px 6px;border-bottom:1px solid #edf2ef}.pj-tab td:first-child{width:36px;font-weight:800;color:#5b6b64}.pj-tab td:last-child{text-align:right;white-space:nowrap}.pj-tab tr.moi td{background:#fff6dc;font-weight:800}
.pj-in{display:flex;gap:8px;margin:8px 0 0}.pj-in input{flex:1;min-width:0;font:16px system-ui,sans-serif;padding:12px;border:1px solid #c9d6d0;border-radius:12px}.pj-in button{font:700 16px system-ui,sans-serif;padding:12px 14px;border:0;border-radius:12px;background:#123d34;color:#fff;cursor:pointer}
.pj-onglets{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}.pj-onglets button{font:700 14px system-ui,sans-serif;padding:8px 12px;border:1px solid #c9d6d0;border-radius:20px;background:#fff;cursor:pointer}.pj-onglets button.on{background:#123d34;color:#fff;border-color:#123d34}
.pj-recap li{margin:0 0 10px}.pj-recap .am{display:inline-block;margin-top:4px;font:700 14px system-ui,sans-serif;padding:6px 10px;border-radius:9px;background:#ffd814;color:#111;text-decoration:none}
.pj-petit{font-size:14px;color:var(--gris)}.pj-msg{min-height:1.2em;font-size:15px;color:#b3263a;margin:6px 0 0}
.pj-lien{background:none;border:0;padding:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit}
@media (prefers-reduced-motion:no-preference){.pj-carte.nv{animation:pjin .25s ease-out}@keyframes pjin{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}}
"""

CORPS = f"""<main class="wrap"><div class="pj">
<div class="pj-tete"><h1>Le Prix du jour</h1><p id="pj-num">Plus cher ou moins cher ? 6 questions, {CHRONO} secondes chacune, la même partie pour toute la France.</p></div>
<div id="pj-defi"></div>
<div id="pj-zone" class="pj-jeu"><p class="pj-q">Chargement…</p></div>
<div id="pj-apres" hidden>
<section class="pj-box"><h2>Classements</h2>
<div class="pj-onglets" id="pj-ong"></div>
<div id="pj-pseudo" hidden><p>Choisis un pseudo pour apparaître dans les classements :</p><div class="pj-in"><input id="pj-ps" maxlength="16" placeholder="Ton pseudo" autocomplete="nickname"><button id="pj-psok" type="button">Valider</button></div><p class="pj-msg" id="pj-psm"></p></div>
<div id="pj-cl"></div></section>
<section class="pj-box"><h2>Ligue entre amis</h2><p>Crée une ligue pour ta famille, tes amis ou ton bureau, et envoie le lien : chaque jour, vous voyez qui a fait le meilleur score, et les points s'additionnent.</p>
<div class="pj-in"><input id="pj-ln" maxlength="30" placeholder="Nom de la ligue (ex. Famille Martin)"><button id="pj-lc" type="button">Créer</button></div><p class="pj-msg" id="pj-lm"></p></section>
<section class="pj-box"><h2>Les prix d'aujourd'hui</h2><ul class="pj-recap" id="pj-recap"></ul><p class="pj-petit">Prix de référence relevés en {RELEVE} : prix conseillés des marques et tarifs officiels. En magasin, une promotion peut faire baisser le prix. Les boutons « Voir sur Amazon » sont des liens affiliés : si vous achetez, le site touche une petite commission, sans surcoût pour vous.</p></section>
</div>
<section class="pj-box"><h2>Mon compte</h2><div id="pj-compte"><p class="pj-petit">Chargement…</p></div><p class="pj-msg" id="pj-cm"></p>
<p class="pj-petit"><button type="button" id="pj-eff" class="pj-lien">Supprimer mon compte et mes scores</button></p></section>
<section class="pj-box"><h2>Comment jouer ?</h2>
<p>On te montre un produit et son prix. Le produit suivant coûte-t-il <strong>plus cher</strong> ou <strong>moins cher</strong> ? Tu as {CHRONO} secondes pour répondre, 6 fois de suite. Chaque bonne réponse rapporte un point, et en cas d'égalité, le plus rapide passe devant.</p>
<p>La partie change chaque jour à minuit, et tout le monde joue la même. Compare ton score avec la France entière, crée une ligue avec tes proches, et partage ton résultat sans dévoiler les réponses.</p>
<p class="pj-petit">On peut jouer sans compte. Le compte, gratuit et facultatif, sert seulement à retrouver ses scores et ses ligues sur un autre appareil. Ton pseudo, ton e-mail et tes scores ne servent qu'au jeu, et tu peux tout supprimer à tout moment.</p></section>
</div></main>"""

JS = r"""
var FN='""" + FN + r"""',DEBUT='""" + DEBUT + r"""',TAG='""" + TAG + r"""',CH=""" + str(CHRONO) + r""";
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ls(k,v){try{if(v===undefined){var x=localStorage.getItem(k);return x?JSON.parse(x):null}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function euro(c){var s=(c/100).toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g," ");return s.replace(/,00$/,"")+" €"}
function jourParis(){return new Intl.DateTimeFormat("fr-CA",{timeZone:"Europe/Paris"}).format(new Date())}
function numero(j){return Math.round((Date.parse(j)-Date.parse(DEBUT))/864e5)+1}
function nouvApp(){return(crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g,function(){return(Math.random()*16|0).toString(16)}))}
function app(){var a=ls("pj_app");if(!a||!/^[a-f0-9-]{20,40}$/.test(a)){a=nouvApp();ls("pj_app",a)}return a}
function api(o){o.app=app();return fetch(FN,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(o)}).then(function(r){return r.json()})}
function trk(k){try{window.qoaqHit&&window.qoaqHit("jeu",k)}catch(e){}}
var J=jourParis(),N=numero(J),E=null,hist=ls("pj_hist")||{},chronoT=null,occupe=false;
var U=new URLSearchParams(location.search);
$("pj-num").textContent="Partie n°"+N+" · Plus cher ou moins cher ? 6 questions, "+CH+" secondes chacune.";
if(U.get("defi")){var ds=parseInt(U.get("s"),10),dt=parseInt(U.get("t"),10);if(ds>=0&&ds<=6)$("pj-defi").innerHTML='<div class="pj-defi">'+esc(U.get("defi").slice(0,16))+" te défie : "+ds+"/6"+(dt>0?" en "+dt+" s":"")+". À toi de faire mieux !</div>"}
function carte(c,cl){return'<div class="pj-carte '+(cl||"")+'"><span class="em" aria-hidden="true">'+c.e+'</span><div><b>'+esc(c.n)+'</b><div class="px'+(c.p==null?" q":"")+'">'+(c.p==null?"? €":euro(c.p))+"</div></div></div>"}
function barre(){var h="";for(var i=0;i<6;i++)h+="<i class='"+(i<E.ok.length?(E.ok[i]?"ok":"ko"):i==E.ok.length?"ici":"")+"'></i>";return'<div class="pj-barre" aria-hidden="true">'+h+"</div>"}
function boutons(dis){return'<div class="pj-bt"><button class="plus" type="button" data-r="1"'+(dis?" disabled":"")+'>⬆️ Plus cher</button><button class="moins" type="button" data-r="0"'+(dis?" disabled":"")+">⬇️ Moins cher</button></div>"}
function question(){var k=E.ok.length,a=E.cartes[k],b=E.cartes[k+1];
$("pj-zone").innerHTML=barre()+carte(a)+'<p class="pj-q">Et celui-ci, il coûte…</p>'+carte(b,"nv")+'<div class="pj-chrono" id="pj-ch"><i id="pj-chi"></i></div>'+boutons(false);
[].forEach.call(document.querySelectorAll(".pj-bt button"),function(x){x.onclick=function(){repond(+x.getAttribute("data-r"))}});
var t0=performance.now(),dur=CH*1000;clearInterval(chronoT);chronoT=setInterval(function(){var r=1-(performance.now()-t0)/dur;var i=$("pj-chi");if(!i){clearInterval(chronoT);return}
i.style.transform="scaleX("+Math.max(r,0)+")";if(r<0.3)$("pj-ch").className="pj-chrono vite";if(r<=0){clearInterval(chronoT);repond(-1)}},100)}
function repond(r){if(occupe)return;occupe=true;clearInterval(chronoT);[].forEach.call(document.querySelectorAll(".pj-bt button"),function(b){b.disabled=true});
api({a:"rep",r:r}).then(function(x){occupe=false;if(!x||x.err){$("pj-zone").innerHTML='<p class="pj-q">Oups, la connexion a coupé.</p><button class="pj-go" type="button" onclick="location.reload()">Reprendre</button>';return}
var k=E.ok.length;E.cartes[k+1].p=x.prix;E.ok.push(x.ok);if(x.suivant)E.cartes.push(x.suivant);
$("pj-zone").innerHTML=barre()+carte(E.cartes[k])+'<p class="pj-q">'+(r<0?"Temps écoulé !":x.ok?"Bien vu !":"Raté !")+"</p>"+carte(E.cartes[k+1],x.ok?"ok":"ko")+boutons(true);
setTimeout(function(){if(x.fini){E.fini=true;E.score=x.score;E.ms=x.ms;E.recap=x.recap;garde();resultat();trk("fin")}else question()},matchMedia("(prefers-reduced-motion: reduce)").matches?500:1100)})
.catch(function(){occupe=false;$("pj-zone").innerHTML='<p class="pj-q">Pas de connexion.</p><button class="pj-go" type="button" onclick="location.reload()">Reprendre</button>'})}
function garde(){hist[J]={ok:E.ok,score:E.score,ms:E.ms};ls("pj_hist",hist)}
function serie(){var n=0,d=new Date(Date.parse(J));while(true){var k=d.toISOString().slice(0,10);if(hist[k])n++;else break;d.setUTCDate(d.getUTCDate()-1)}return n}
function grille(){return E.ok.map(function(o){return o?"🟩":"🟥"}).join("")}
function texte(){return"Le Prix du jour n°"+N+" : "+grille()+" "+E.score+"/6 en "+Math.round(E.ms/1000)+" s\nPlus cher ou moins cher ? Tu fais mieux ?"}
function lienDefi(){var ps=ls("pj_pseudo")||"Un ami";return location.origin+"/prix-du-jour/?defi="+encodeURIComponent(ps)+"&s="+E.score+"&t="+Math.round(E.ms/1000)}
function mailDefi(){var b=texte()+"\n\nJoue la même partie que moi ici : "+lienDefi()+"\n\nUne partie dure 1 minute, sans inscription.";return"mailto:?subject="+encodeURIComponent("Je te défie au Prix du jour : "+E.score+"/6")+"&body="+encodeURIComponent(b)}
function partager(){var t=texte(),u=lienDefi();trk("partage");if(navigator.share){navigator.share({text:t,url:u}).catch(function(){})}else{try{navigator.clipboard.writeText(t+"\n"+u);$("pj-pm").textContent="Copié ! Colle-le dans WhatsApp, Messenger ou un SMS."}catch(e){$("pj-pm").textContent=t+" "+u}}}
function minuit(){var p=new Date(new Date().toLocaleString("en-US",{timeZone:"Europe/Paris"})),s=86400-(p.getHours()*3600+p.getMinutes()*60+p.getSeconds());return Math.floor(s/3600)+" h "+String(Math.floor(s%3600/60)).padStart(2,"0")}
function appli(){var st=matchMedia("(display-mode: standalone)").matches||navigator.standalone;if(st)return"";var ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
return'<p class="pj-petit" style="background:#f3f6f4;border-radius:12px;padding:10px">📲 <strong>Mets le jeu sur ton écran d\'accueil</strong> pour jouer chaque jour en un geste : '+(ios?"dans Safari, touche le bouton Partager puis « Sur l'écran d'accueil ».":"dans le menu du navigateur, choisis « Installer l'application » ou « Ajouter à l'écran d'accueil ».")+"</p>"}
function resultat(){var mots=["Aïe, demain sera meilleur !","Pas facile, hein ?","Peut mieux faire.","La moitié, pas mal !","Joli coup d'œil !","Presque parfait !","Parfait, champion des prix !"],s=serie();
$("pj-zone").innerHTML='<div class="pj-fin"><p>'+mots[E.score]+'</p><div class="sc">'+E.score+'/6</div><div class="gr">'+grille()+'</div><p>en '+Math.round(E.ms/1000)+" s · série de "+s+" jour"+(s>1?"s":"")+'</p><button class="pj-go or" id="pj-share" type="button">Défier mes amis</button><a class="pj-go cl" id="pj-mail" style="text-decoration:none;box-sizing:border-box" href="'+mailDefi()+'">✉️ Défier par e-mail</a><p class="pj-petit" id="pj-pm"></p><p class="pj-petit">Prochaine partie dans '+minuit()+"</p>"+appli()+"</div>";
$("pj-share").onclick=partager;$("pj-mail").onclick=function(){trk("mail")};$("pj-apres").hidden=false;recap();affOng()}
function recap(){$("pj-recap").innerHTML=(E.recap||[]).map(function(p){return"<li>"+p.e+" <strong>"+esc(p.n)+"</strong> : "+euro(p.p)+' <span class="pj-petit">('+esc(p.s)+")</span>"+(p.a?'<br><a class="am" href="https://www.amazon.fr/s?k='+encodeURIComponent(p.a)+"&tag="+TAG+'" rel="sponsored nofollow noopener" target="_blank">Voir sur Amazon</a>':"")+"</li>"}).join("")}
var onglet="fr";
function affOng(){var L=ls("pj_ligues")||[],h='<button type="button" data-o="fr" class="'+(onglet=="fr"?"on":"")+'">🇫🇷 France</button>';L.forEach(function(l){h+='<button type="button" data-o="'+esc(l.c)+'" class="'+(onglet==l.c?"on":"")+'">'+esc(l.n)+"</button>"});$("pj-ong").innerHTML=h;
[].forEach.call($("pj-ong").querySelectorAll("button"),function(b){b.onclick=function(){onglet=b.getAttribute("data-o");affOng()}});$("pj-pseudo").hidden=!!ls("pj_pseudo");classement()}
function ligne(i,ps,v,moi){return"<tr"+(moi?' class="moi"':"")+"><td>"+i+"</td><td>"+esc(ps)+"</td><td>"+v+"</td></tr>"}
function classement(){var z=$("pj-cl");z.innerHTML='<p class="pj-petit">Chargement…</p>';
if(onglet=="fr"){api({a:"top"}).then(function(x){if(!x||!x.top){z.innerHTML='<p class="pj-petit">Classement indisponible pour le moment.</p>';return}
var h='<table class="pj-tab">'+x.top.map(function(r,i){return ligne(i+1,r.p||"Joueur anonyme",r.s+"/6 · "+Math.round(r.ms/1000)+" s",r.moi)}).join("")+"</table>";
if(x.moi)h='<p><strong>Tu es '+x.moi.rang+(x.moi.rang==1?"er":"e")+" sur "+x.total+" joueur"+(x.total>1?"s":"")+" aujourd'hui.</strong></p>"+h;z.innerHTML=h}).catch(function(){z.innerHTML='<p class="pj-petit">Pas de connexion.</p>'})}
else{api({a:"ligue",code:onglet}).then(function(x){if(!x||!x.m){z.innerHTML='<p class="pj-petit">Ligue introuvable.</p>';return}
var auj=x.m.filter(function(m){return m.s!=null}).sort(function(a,b){return b.s-a.s||a.ms-b.ms}),tot=x.m.slice().sort(function(a,b){return b.pts-a.pts});
var lien=location.origin+"/prix-du-jour/?ligue="+x.code;
z.innerHTML="<h3>Aujourd'hui</h3>"+(auj.length?'<table class="pj-tab">'+auj.map(function(m,i){return ligne(i+1,m.p,m.s+"/6 · "+Math.round(m.ms/1000)+" s",m.moi)}).join("")+"</table>":'<p class="pj-petit">Personne n\'a encore joué aujourd\'hui.</p>')+
"<h3>Classement général</h3>"+'<table class="pj-tab">'+tot.map(function(m,i){return ligne(i+1,m.p,m.pts+" pts · "+m.n+" partie"+(m.n>1?"s":""),m.moi)}).join("")+"</table>"+
'<button class="pj-go cl" type="button" id="pj-inv">Inviter dans « '+esc(x.nom)+' »</button><p class="pj-petit" id="pj-invm"></p>';
$("pj-inv").onclick=function(){var t="Rejoins ma ligue « "+x.nom+" » au Prix du jour : chaque jour, plus cher ou moins cher ?";trk("invite");if(navigator.share)navigator.share({text:t,url:lien}).catch(function(){});else{try{navigator.clipboard.writeText(t+" "+lien);$("pj-invm").textContent="Lien copié !"}catch(e){$("pj-invm").textContent=lien}}}}).catch(function(){z.innerHTML='<p class="pj-petit">Pas de connexion.</p>'})}}
function ajoutLigue(c,n){var L=ls("pj_ligues")||[];if(!L.some(function(l){return l.c==c}))L.push({c:c,n:n});ls("pj_ligues",L);onglet=c}
function compte(){api({a:"moi"}).then(function(x){if(!x)return;if(x.pseudo)ls("pj_pseudo",x.pseudo);if(x.ligues)ls("pj_ligues",x.ligues.map(function(l){return{c:l.code,n:l.nom}}));
if(x.email){$("pj-compte").innerHTML='<p>Connecté'+(x.pseudo?" en tant que <strong>"+esc(x.pseudo)+"</strong>":"")+" avec "+esc(x.email)+'.</p><p class="pj-petit">Tes scores et tes ligues te suivent sur tous tes appareils.</p><p class="pj-petit"><button type="button" id="pj-deco" class="pj-lien">Me déconnecter de cet appareil</button></p>';
$("pj-deco").onclick=function(){["pj_pseudo","pj_ligues","pj_app","pj_hist"].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});location.reload()}}
else{$("pj-compte").innerHTML='<p>Tu joues sans compte : tes scores restent sur cet appareil. <strong>Crée un compte gratuit</strong> pour les retrouver sur ton téléphone, ta tablette ou ton ordinateur. Déjà un compte ? Entre ton e-mail, on t\'envoie un lien de connexion.</p><div class="pj-in"><input id="pj-em" type="email" inputmode="email" autocomplete="email" placeholder="ton@email.fr"><button id="pj-emok" type="button">Recevoir mon lien</button></div><p class="pj-petit">Pas de mot de passe : tu te connectes en cliquant sur le lien reçu par e-mail.</p>';
$("pj-emok").onclick=function(){var b=this;b.disabled=true;api({a:"compte",email:$("pj-em").value.trim()}).then(function(r){b.disabled=false;$("pj-cm").style.color=r&&r.ok?"#1f6b4f":"";$("pj-cm").textContent=r&&r.ok?"C'est envoyé ! Ouvre l'e-mail et clique sur le lien (pense aux spams).":(r&&r.err||"Ça n'a pas marché, réessaie.");if(r&&r.ok)trk("compte")}).catch(function(){b.disabled=false;$("pj-cm").textContent="Pas de connexion."})}}
if(!$("pj-apres").hidden)affOng()}).catch(function(){})}
$("pj-lc").onclick=function(){var n=$("pj-ln").value.trim();if(n.length<2){$("pj-lm").textContent="Donne un nom à ta ligue.";return}
if(!ls("pj_pseudo")){$("pj-lm").textContent="Choisis d'abord ton pseudo, juste au-dessus.";$("pj-ps").focus();return}
var b=this;b.disabled=true;api({a:"creer",nom:n}).then(function(x){b.disabled=false;if(x&&x.code){ajoutLigue(x.code,x.nom);$("pj-ln").value="";$("pj-lm").textContent="Ligue créée ! Invite tes proches avec le bouton du classement.";trk("ligue");affOng();$("pj-cl").scrollIntoView({behavior:"smooth",block:"start"})}else $("pj-lm").textContent=x&&x.err||"Ça n'a pas marché, réessaie."}).catch(function(){b.disabled=false;$("pj-lm").textContent="Pas de connexion."})};
$("pj-psok").onclick=function(){api({a:"pseudo",pseudo:$("pj-ps").value.trim()}).then(function(x){if(x&&x.ok){ls("pj_pseudo",x.pseudo);compte();affOng()}else $("pj-psm").textContent=x&&x.err||"Ce pseudo n'est pas accepté."}).catch(function(){$("pj-psm").textContent="Pas de connexion."})};
$("pj-eff").onclick=function(){if(!confirm("Supprimer ton compte, ton pseudo, ton e-mail, tes scores et tes ligues ?"))return;api({a:"effacer"}).then(function(){["pj_pseudo","pj_ligues","pj_app","pj_hist"].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});location.reload()})};
if("serviceWorker" in navigator){try{navigator.serviceWorker.register("/prix-du-jour/sw.js",{scope:"/prix-du-jour/"})}catch(e){}}
function accueil(){$("pj-zone").innerHTML='<div class="pj-fin">'+carte(E.cartes[0])+'<p class="pj-q">Premier produit du jour. Le suivant coûte-t-il plus ou moins cher ? Tu as '+CH+' secondes par question.</p><button class="pj-go" id="pj-start" type="button">Jouer</button></div>';
$("pj-start").onclick=function(){this.disabled=true;api({a:"go"}).then(function(x){if(x&&x.ok){trk("debut");question()}else $("pj-zone").innerHTML='<p class="pj-q">'+esc(x&&x.err||"Impossible de lancer la partie.")+"</p>"}).catch(function(){$("pj-zone").innerHTML='<p class="pj-q">Pas de connexion.</p>'})}}
function lance(){var t=U.get("connexion");if(t&&/^[a-f0-9]{48}$/.test(t)){history.replaceState(null,"",location.pathname);return api({a:"connexion",token:t}).then(function(x){if(x&&x.app){ls("pj_app",x.app);if(x.pseudo)ls("pj_pseudo",x.pseudo);ls("pj_hist",{});trk("connexion");location.reload()}else{$("pj-zone").innerHTML='<p class="pj-q">'+esc(x&&x.err||"Lien invalide.")+'</p><button class="pj-go" type="button" onclick="location.reload()">Continuer</button>'}}).catch(function(){location.reload()})}
var g=U.get("ligue");var p=g&&/^[A-Z0-9]{6}$/.test(g)?api({a:"rejoindre",code:g}).then(function(x){if(x&&x.nom){ajoutLigue(g,x.nom);$("pj-lm").textContent="Tu as rejoint la ligue « "+x.nom+" »."}}).catch(function(){}):Promise.resolve();
p.then(function(){return api({a:"partie"})}).then(function(x){if(!x||!x.cartes){$("pj-zone").innerHTML='<p class="pj-q">Le jeu est indisponible pour le moment.</p>';return}E=x;
if(E.fini){garde();resultat()}else if(E.ok.length||E.encours)question();else accueil();compte()}).catch(function(){$("pj-zone").innerHTML='<p class="pj-q">Pas de connexion. Réessaie dans un instant.</p>'})}
lance();
"""

TS = r"""// Le Prix du jour (qui-offre-a-qui.fr/prix-du-jour/) : mène la partie (prix cachés jusqu'à la réponse, 10 s par question),
// classement national, ligues entre amis, compte facultatif par e-mail (lien de connexion). Généré par src/build.py depuis src/prix_jour.py.
import { createClient } from "npm:@supabase/supabase-js@2";
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ORIGINS = ["https://qui-offre-a-qui.fr", "https://www.qui-offre-a-qui.fr", "http://localhost:8000"];
const P: [string, string, number, string, string][] = __DATA__;
const CH = __CHRONO__ * 1000 + 2500; // marge réseau
__TIRAGE__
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
"""

def fonction_ts():
    return TS.replace("__DATA__", DATA).replace("__TIRAGE__", TIRAGE).replace("__CHRONO__", str(CHRONO))

TITRE = "Le Prix du jour : plus cher ou moins cher ? Le jeu quotidien"
DESC = "Le Prix du jour : chaque jour, 6 questions pour deviner si un produit coûte plus ou moins cher. Classement national, ligues entre amis, gratuit et sans inscription."
