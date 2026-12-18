# Liste d'envies en ligne (8 déc 2026, élargie à toutes les occasions le 19 déc 2026) : à partager par un lien, sans compte.
TITRE = "Liste d'envies en ligne gratuite : Noël, anniversaire, naissance"
DESC = "Créez votre liste d'envies en ligne en 1 minute, gratuitement et sans compte : Noël, anniversaire, naissance, mariage. Partagez le lien par WhatsApp ou SMS, modifiez-la quand vous voulez."
CORPS = """<main class="wrap"><article>
<h1>Ma liste d'envies en ligne</h1>
<p>Pour Noël, un anniversaire, une naissance ou un mariage : écrivez vos envies, recevez un lien à envoyer à vos proches par WhatsApp, SMS ou e-mail. Ils voient votre liste et trouvent des idées en un clic. Gratuit, sans compte, sans application.</p>
<div class="oh" id="wl-creer">
<label for="wl-prenom">Votre prénom</label><input id="wl-prenom" maxlength="40" autocomplete="given-name" style="width:100%;box-sizing:border-box;font:16px system-ui,sans-serif;padding:10px 12px;border:1px solid #c9d6d0;border-radius:10px">
<label for="wl-titre">Titre (facultatif)</label><input id="wl-titre" maxlength="80" placeholder="Mes envies pour mon anniversaire" style="width:100%;box-sizing:border-box;font:16px system-ui,sans-serif;padding:10px 12px;border:1px solid #c9d6d0;border-radius:10px">
<label for="wl-items">Vos envies, une par ligne</label><textarea id="wl-items" maxlength="1600" placeholder="Un roman policier&#10;Des écouteurs sans fil&#10;Un bon pour un restaurant"></textarea>
<button class="go" id="wl-ok" type="button">Créer ma liste</button><p class="note" id="wl-msg" role="status"></p>
</div>
<div class="oh" id="wl-pret" hidden>
<h2 style="margin-top:0">Votre liste est prête 🎁</h2>
<p>Envoyez le lien à la personne qui vous a tiré au sort : elle verra vos envies et saura quoi vous offrir.</p>
<p><b>Lien à partager</b> (vos proches voient la liste) :</p><p><input id="wl-lien" readonly style="width:100%;box-sizing:border-box;font:15px system-ui,sans-serif;padding:10px;border:1px solid #c9d6d0;border-radius:10px"></p>
<p class="act"><button class="btn p petit" id="wl-copie">Copier le lien</button> <a class="btn s petit" id="wl-wa" target="_blank" rel="noopener" href="#">Envoyer sur WhatsApp</a></p>
<p class="note"><b>Lien privé pour modifier votre liste</b> (gardez-le pour vous) : <a id="wl-edit" href="#">modifier ma liste</a>. Il est aussi gardé sur cet appareil.</p>
</div>
<div class="oh" id="wl-voir" hidden>
<h2 id="wl-vt" style="margin-top:0"></h2><ul class="envies" id="wl-vl"></ul><style>.aw-p{display:flex;gap:10px;align-items:center;margin-top:8px}.aw-p img{width:64px;height:64px;object-fit:contain;border-radius:10px;background:#f6f8f7;flex:none}.aw-p small{display:block;color:#5b6b66;margin-bottom:6px;line-height:1.35}</style><script src="/assets/awin-match.js?v=1"></script>
<p class="note">Les liens « Voir sur Amazon » lancent une recherche : choisissez le modèle qui convient.</p>
<p class="act"><a class="btn p petit" href="/liste-d-envies/">Faire ma liste aussi</a></p>
</div>
<h2>Comment ça marche ?</h2>
<ol><li><b>Écrivez vos envies</b>, une par ligne : un objet, une marque, une expérience, une taille.</li>
<li><b>Partagez le lien</b> à votre famille ou vos amis. Ils voient votre liste, sans compte, avec un lien de recherche pour chaque idée.</li>
<li><b>Modifiez-la quand vous voulez</b> grâce à votre lien privé : ajoutez une idée, retirez ce que vous avez déjà reçu.</li></ol>
<h2>Une liste pour un Secret Santa</h2>
<p>Si vous faites un tirage au sort avec <a href="/generateur-secret-santa/">notre générateur de Secret Santa</a>, chaque participant peut écrire sa liste d'envies directement sous son résultat : la personne qui a tiré son nom la voit et reçoit un e-mail, sans que le secret soit éventé. Pour savoir quoi y mettre, voyez notre guide de la <a href="/liste-envies-secret-santa/">liste d'envies Secret Santa</a>.</p>
<h2>Conseils pour une bonne liste</h2>
<ul><li>Mettez plusieurs prix, du petit plaisir au cadeau plus important, pour que chacun trouve à son budget.</li>
<li>Soyez précis quand c'est utile : taille, couleur, édition, ou ce que vous avez déjà.</li>
<li>Ajoutez une ou deux idées d'expériences (sortie, atelier) pour ceux qui préfèrent ne pas offrir d'objet.</li></ul>
<h2>Questions fréquentes</h2><div class="faq">
<details><summary>La liste d'envies en ligne est-elle gratuite ?</summary><p>Oui, gratuite et sans compte. Vous recevez un lien à partager et un lien privé pour la modifier.</p></details>
<details><summary>Qui peut voir ma liste ?</summary><p>Seulement les personnes à qui vous envoyez le lien. Elle n'est pas publiée sur le site ni dans les moteurs de recherche.</p></details>
<details><summary>Comment modifier ma liste ?</summary><p>Avec le lien privé affiché à la création, gardé aussi sur votre appareil. Ouvrez-le, changez vos envies, enregistrez : le lien à partager reste le même.</p></details>
</div>
</article></main>"""
JS = r"""
var API="https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq";
function $(i){return document.getElementById(i)}
function post(o){return fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)}).then(function(r){return r.json()})}
function escH(x){return String(x||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function items(){return $("wl-items").value.split("\n").map(function(x){return x.trim()}).filter(Boolean).slice(0,12)}
function hit(k,t){try{window.qoaqHit&&window.qoaqHit(k,t)}catch(e){}}
var B=location.origin+"/liste-d-envies/",h=location.hash,mv=h.match(/^#l=([a-z0-9]{8})$/),me=h.match(/^#e=([a-z0-9]{8})\.([a-f0-9]{20})$/);
function pret(id,cle){var l=B+"#l="+id;$("wl-creer").hidden=true;$("wl-pret").hidden=false;$("wl-lien").value=l;$("wl-edit").href=B+"#e="+id+"."+cle;$("wl-wa").href="https://wa.me/?text="+encodeURIComponent("Voici ma liste d'envies : "+l);try{localStorage.setItem("qoaq_wl",id+"."+cle)}catch(e){}}
$("wl-copie").onclick=function(){var i=$("wl-lien");i.select();try{navigator.clipboard.writeText(i.value)}catch(e){document.execCommand("copy")}this.textContent="Lien copié";hit("partage","wl-copie")};
$("wl-wa").addEventListener("click",function(){hit("partage","wl-wa")});
if(mv){$("wl-creer").hidden=true;$("wl-voir").hidden=false;post({action:"wl_lire",id:mv[1]}).then(function(j){if(!j.ok){$("wl-vt").textContent="Cette liste n'existe plus.";return}$("wl-vt").textContent=j.titre||((j.prenom?"Les envies de "+j.prenom:"Ma liste d'envies"));var its=j.items||[];$("wl-vl").innerHTML=its.map(function(x,k){return'<li data-i="'+k+'"><b>'+escH(x)+'</b> <a target="_blank" rel="sponsored nofollow noopener" href="https://www.amazon.fr/s?k='+encodeURIComponent(x)+'&tag=quioffreaqui-21">Voir sur Amazon</a></li>'}).join("")||"<li>Liste vide pour l'instant.</li>";
try{window.qoaqAwin&&window.qoaqAwin(its).then(function(r){r.forEach(function(x,k){if(!x)return;var li=document.querySelector('#wl-vl li[data-i="'+k+'"]');if(!li)return;var a=li.querySelector("a");a.outerHTML=window.qoaqAwinCarte(x,escH);li.querySelector(".aw-p a").addEventListener("click",function(){hit("awin","liste")})})})}catch(e){}hit("liste","wl-vue")})}
else if(me){$("wl-ok").textContent="Enregistrer ma liste";post({action:"wl_lire",id:me[1]}).then(function(j){if(j.ok){$("wl-prenom").value=j.prenom||"";$("wl-titre").value=j.titre||"";$("wl-items").value=(j.items||[]).join("\n")}})}
$("wl-ok").onclick=function(){var b=this,it=items();if(!it.length){$("wl-msg").textContent="Écrivez au moins une envie.";return}b.disabled=true;var o={prenom:$("wl-prenom").value,titre:$("wl-titre").value,items:it};
  if(me){o.action="wl_maj";o.id=me[1];o.cle=me[2]}else o.action="wl_creer";
  post(o).then(function(j){b.disabled=false;if(!j.ok){$("wl-msg").textContent=j.raison==="limite"?"Trop de listes créées, réessayez dans une heure.":"Oups, réessayez dans un instant.";return}if(me){pret(me[1],me[2]);hit("liste","wl-maj")}else{pret(j.id,j.cle);hit("liste","wl-cree")}}).catch(function(){b.disabled=false;$("wl-msg").textContent="Oups, réessayez dans un instant."})};
"""
