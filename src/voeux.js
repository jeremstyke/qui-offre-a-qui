// Liste de vœux en famille (18 déc 2026, refaite le 19 déc 2026 à la demande de Jeremy).
// Un seul lien pour toute la famille, mais chacun ne peut modifier que sa partie : en cliquant « C'est moi »,
// on reçoit une clé privée gardée sur cet appareil. Sans elle, impossible d'ajouter ou d'effacer les envies d'un autre.
(function(){
var API="https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq-voeux",TAG="quioffreaqui-21";
function $(i){return document.getElementById(i)}
function post(o){return fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)}).then(function(r){return r.json().then(function(j){j._s=r.status;return j})})}
function hit(k,t){try{window.qoaqHit&&window.qoaqHit(k,t)}catch(e){}}
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var id=null,L=null,t=null;
function mes(){try{return JSON.parse(localStorage.getItem("qoaq_voeux")||"[]")}catch(e){return[]}}
function memo(i,titre){var m=mes().filter(function(x){return x.id!==i});m.unshift({id:i,t:titre});try{localStorage.setItem("qoaq_voeux",JSON.stringify(m.slice(0,20)))}catch(e){}}
function cles(){try{return JSON.parse(localStorage.getItem("qoaq_voeux_cles")||"{}")}catch(e){return{}}}
function maCle(cat){var c=cles();return (c[id]||{})[cat]||""}
function garderCle(cat,cle){var c=cles();c[id]=c[id]||{};c[id][cat]=cle;try{localStorage.setItem("qoaq_voeux_cles",JSON.stringify(c))}catch(e){}}
function rendreMes(){var m=mes();$("vx-mes").classList.toggle("cache",!m.length);$("vx-mes-l").innerHTML=m.map(function(x){return '<li><a href="#l='+x.id+'">'+esc(x.t)+'</a></li>'}).join("")}
function lien(){return location.origin+location.pathname+"#l="+id}
function amz(k){return "https://www.amazon.fr/s?k="+encodeURIComponent(k)+"&tag="+TAG}
function rendre(){
  if(!L)return;memo(id,L.titre);$("vx-v-titre").textContent=L.titre;document.title=L.titre+" : liste de vœux en famille";
  $("vx-wa").href="https://wa.me/?text="+encodeURIComponent(L.titre+" : ajoute tes envies de cadeaux ici "+lien());
  var g=$("vx-gens");if(g.contains(document.activeElement)&&document.activeElement.value)return;
  var ordre=[],par={},prot={};L.items.forEach(function(i){if(!par[i.cat]){par[i.cat]=[];ordre.push(i.cat)}if(i.prot)prot[i.cat]=1;if((i.label||"").trim())par[i.cat].push(i)});
  var moi=ordre.filter(function(c){return maCle(c)});
  $("vx-moi-bloc").classList.toggle("cache",moi.length>0);
  if(!ordre.length){g.innerHTML='<p class="sous" style="text-align:center">Personne n\'a encore ajouté d\'envies. Commencez par écrire votre prénom.</p>';return}
  ordre.sort(function(a,b){return (maCle(b)?1:0)-(maCle(a)?1:0)});
  var aChercher=[];
  g.innerHTML=ordre.map(function(c){var l=par[c],peut=!prot[c]||!!maCle(c);
    return '<section class="vx-p'+(maCle(c)?' vx-moi':'')+'" data-c="'+esc(c)+'"><h3>🎁 '+esc(c)+(maCle(c)?' <small>(vous)</small>':'')+'</h3>'
    +(l.length?'<ul>'+l.map(function(i){var k=aChercher.length;if(!maCle(c))aChercher.push(i.label);return '<li data-w="'+(maCle(c)?'':k)+'"><span>'+esc(i.label)+'</span>'
      +(maCle(c)?'<button type="button" class="vx-x" data-id="'+i.id+'" aria-label="Retirer">×</button>':(peut?'<button type="button" class="vx-x" data-id="'+i.id+'" aria-label="Retirer">×</button>':'')+'<a class="vx-amz" target="_blank" rel="sponsored nofollow noopener" href="'+esc(amz(i.label))+'">Voir sur Amazon</a>')+'</li>'}).join("")+'</ul>':'<p class="vide">Pas encore d\'envie.</p>')
    +(peut?'<div class="vx-ligne"><input class="vx-in" type="text" maxlength="120" placeholder="Une envie pour '+esc(c)+'" aria-label="Nouvelle envie pour '+esc(c)+'"><button type="button" class="btn s" data-add="1">Ajouter</button></div>':'<p class="vx-lock">🔒 Seul(e) '+esc(c)+' peut modifier sa liste.</p>')+'</section>'}).join("");
  try{if(window.qoaqAwin&&aChercher.length)window.qoaqAwin(aChercher).then(function(r){r.forEach(function(x,k){if(!x)return;var li=g.querySelector('li[data-w="'+k+'"]');if(!li)return;var a=li.querySelector(".vx-amz");if(a)a.outerHTML=window.qoaqAwinCarte(x,esc)})})}catch(e){}
}
function charger(){post({action:"lire",id:id}).then(function(j){if(j.ok){L=j.liste;rendre()}else if(j._s===404){id=null;location.hash="";$("vx-err").textContent="Ce tableau n'existe pas ou a été supprimé."}}).catch(function(){})}
function route(){
  var m=location.hash.match(/l=([a-z0-9]{10})/);clearInterval(t);
  if(m){id=m[1];$("vx-creer").classList.add("cache");$("vx-vue").classList.remove("cache");charger();t=setInterval(charger,15000);try{$("vx-moi").value=localStorage.getItem("qoaq_prenom")||""}catch(e){}}
  else{$("vx-vue").classList.add("cache");$("vx-creer").classList.remove("cache");rendreMes()}
}
$("vx-go").onclick=function(){var b=this;b.disabled=true;$("vx-err").textContent="";
  post({action:"creer",titre:$("vx-titre").value.trim()||"Les envies de la famille"}).then(function(j){b.disabled=false;
    if(!j.ok){$("vx-err").textContent=j._s===429?"Trop de tableaux créés depuis votre connexion. Réessayez dans une heure.":"La création n'a pas marché. Réessayez.";return}
    hit("voeux","creer");location.hash="l="+j.liste.id}).catch(function(){b.disabled=false;$("vx-err").textContent="Pas de connexion. Réessayez."})};
function msg(j){$("vx-maj").textContent=j.ok?"✓ Enregistré pour toute la famille":j.raison==="cle"?"Vous ne pouvez modifier que votre propre liste.":j.raison==="plein"?"Le tableau est plein (150 lignes).":j.raison==="pris"?"Ce prénom est déjà pris : ajoutez une initiale (ex. Paul D.).":"Pas enregistré, réessayez."}
function ajouter(cat,label){return post({id:id,action:"ajouter",cat:cat,label:label,cle:maCle(cat)}).then(function(j){if(j.liste){L=j.liste;rendre()}msg(j);return j})}
$("vx-moi-go").onclick=function(){var p=$("vx-moi").value.trim().slice(0,30);if(!p)return $("vx-moi").focus();try{localStorage.setItem("qoaq_prenom",p)}catch(e){}
  var b=this;b.disabled=true;
  post({id:id,action:"moi",cat:p}).then(function(j){b.disabled=false;if(j.ok&&j.cle){garderCle(p,j.cle);L=j.liste;rendre();var s=document.querySelector(".vx-moi input");if(s)s.focus();hit("voeux","prenom")}else msg(j)}).catch(function(){b.disabled=false;msg({})})};
$("vx-gens").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.id){var c=b.closest(".vx-p").dataset.c;post({id:id,action:"suppr",item:+b.dataset.id,cle:maCle(c)}).then(function(j){if(j.liste){L=j.liste;rendre()}if(!j.ok)msg(j)});return}
  if(b.dataset.add){var s=b.closest(".vx-p"),i=s.querySelector("input"),v=i.value.trim();if(!v)return i.focus();i.value="";ajouter(s.dataset.c,v).then(function(){var n=[].slice.call(document.querySelectorAll(".vx-p")).filter(function(x){return x.dataset.c===s.dataset.c})[0];if(n&&n.querySelector("input"))n.querySelector("input").focus()});hit("voeux","envie")}});
$("vx-gens").addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.matches(".vx-p input")){e.preventDefault();e.target.parentNode.querySelector("button").click()}});
$("vx-copie").onclick=function(){var b=this;try{navigator.clipboard.writeText(lien()).then(function(){b.textContent="Lien copié ✓"})}catch(e){prompt("Copiez ce lien :",lien())}};
window.addEventListener("hashchange",route);route();
})();
