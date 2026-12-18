// 18 déc 2026 (Jeremy) : liste de vœux en famille, un seul tableau partagé, chacun écrit ses envies sous son prénom.
// Même stockage que « Qui apporte quoi » (actions liste_*) : une catégorie par personne, une ligne par envie.
(function(){
var API="https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq";
function $(i){return document.getElementById(i)}
function post(o){return fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)}).then(function(r){return r.json().then(function(j){j._s=r.status;return j})})}
function hit(k,t){try{window.qoaqHit&&window.qoaqHit(k,t)}catch(e){}}
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var id=null,L=null,t=null;
function mes(){try{return JSON.parse(localStorage.getItem("qoaq_voeux")||"[]")}catch(e){return[]}}
function memo(i,titre){var m=mes().filter(function(x){return x.id!==i});m.unshift({id:i,t:titre});try{localStorage.setItem("qoaq_voeux",JSON.stringify(m.slice(0,20)))}catch(e){}}
function rendreMes(){var m=mes();$("vx-mes").classList.toggle("cache",!m.length);$("vx-mes-l").innerHTML=m.map(function(x){return '<li><a href="#l='+x.id+'">'+esc(x.t)+'</a></li>'}).join("")}
function lien(){return location.origin+location.pathname+"#l="+id}
function rendre(){
  if(!L)return;memo(id,L.titre);$("vx-v-titre").textContent=L.titre;document.title=L.titre+" : liste de vœux en famille";
  $("vx-wa").href="https://wa.me/?text="+encodeURIComponent(L.titre+" : ajoute tes envies de cadeaux ici "+lien());
  var g=$("vx-gens");if(g.contains(document.activeElement)&&document.activeElement.value)return;
  var ordre=[],par={};L.items.forEach(function(i){if(!par[i.cat]){par[i.cat]=[];ordre.push(i.cat)}if((i.label||"").trim())par[i.cat].push(i)});
  if(!ordre.length){g.innerHTML='<p class="sous" style="text-align:center">Personne n\'a encore ajouté d\'envies. Commencez par écrire votre prénom.</p>';return}
  g.innerHTML=ordre.map(function(c){var l=par[c];return '<section class="vx-p" data-c="'+esc(c)+'"><h3>🎁 '+esc(c)+'</h3>'
    +(l.length?'<ul>'+l.map(function(i){return '<li><span>'+esc(i.label)+'</span><button type="button" data-id="'+i.id+'" aria-label="Retirer">×</button></li>'}).join("")+'</ul>':'<p class="vide">Pas encore d\'envie.</p>')
    +'<div class="vx-ligne"><input class="vx-in" type="text" maxlength="120" placeholder="Une envie pour '+esc(c)+'" aria-label="Nouvelle envie pour '+esc(c)+'"><button type="button" class="btn s" data-add="1">Ajouter</button></div></section>'}).join("");
}
function charger(){post({action:"liste_lire",id:id}).then(function(j){if(j.ok){L=j.liste;rendre()}else if(j._s===404){id=null;route();$("vx-err").textContent="Ce tableau n'existe pas ou a été supprimé."}}).catch(function(){})}
function route(){
  var m=location.hash.match(/l=([a-z0-9]{10})/);clearInterval(t);
  if(m){id=m[1];$("vx-creer").classList.add("cache");$("vx-vue").classList.remove("cache");charger();t=setInterval(charger,15000);try{$("vx-moi").value=localStorage.getItem("qoaq_prenom")||""}catch(e){}}
  else{$("vx-vue").classList.add("cache");$("vx-creer").classList.remove("cache");rendreMes()}
}
$("vx-go").onclick=function(){var b=this;b.disabled=true;$("vx-err").textContent="";
  post({action:"liste_creer",titre:$("vx-titre").value.trim()||"Les envies de la famille",date:"",lieu:"",items:[]}).then(function(j){b.disabled=false;
    if(!j.ok){$("vx-err").textContent=j._s===429?"Trop de tableaux créés depuis votre connexion. Réessayez dans une heure.":"La création n'a pas marché. Réessayez.";return}
    hit("voeux","creer");location.hash="l="+j.liste.id}).catch(function(){b.disabled=false;$("vx-err").textContent="Pas de connexion. Réessayez."})};
function ajouter(cat,label){return post({id:id,action:"liste_ajouter",cat:cat,label:label,qui:"",note:""}).then(function(j){if(j.ok){L=j.liste;rendre();$("vx-maj").textContent="✓ Enregistré pour toute la famille"}else{$("vx-maj").textContent=j.raison==="plein"?"Le tableau est plein (150 lignes).":"Pas enregistré, réessayez."}})}
$("vx-moi-go").onclick=function(){var p=$("vx-moi").value.trim();if(!p)return $("vx-moi").focus();try{localStorage.setItem("qoaq_prenom",p)}catch(e){}
  var deja=L&&L.items.some(function(i){return i.cat.toLowerCase()===p.toLowerCase()});
  var fin=function(){var s=[].slice.call(document.querySelectorAll(".vx-p")).filter(function(x){return x.dataset.c.toLowerCase()===p.toLowerCase()})[0];if(s){s.scrollIntoView({behavior:"smooth",block:"center"});s.querySelector("input").focus()}};
  if(deja)fin();else ajouter(p,"").then(fin);hit("voeux","prenom")};
$("vx-gens").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.dataset.id){post({id:id,action:"liste_suppr",item:+b.dataset.id}).then(function(j){if(j.ok){L=j.liste;rendre()}});return}
  if(b.dataset.add){var s=b.closest(".vx-p"),i=s.querySelector("input"),v=i.value.trim();if(!v)return i.focus();i.value="";ajouter(s.dataset.c,v).then(function(){var n=[].slice.call(document.querySelectorAll(".vx-p")).filter(function(x){return x.dataset.c===s.dataset.c})[0];if(n)n.querySelector("input").focus()});hit("voeux","envie")}});
$("vx-gens").addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.matches(".vx-p input")){e.preventDefault();e.target.parentNode.querySelector("button").click()}});
$("vx-copie").onclick=function(){var b=this;try{navigator.clipboard.writeText(lien()).then(function(){b.textContent="Lien copié ✓"})}catch(e){prompt("Copiez ce lien :",lien())}};
window.addEventListener("hashchange",route);route();
})();
