(function(){
var $=function(i){return document.getElementById(i)};
var noms=["","",""],mails=["","",""];
var API="https://txvrlvcxfnylnrpdrxtt.supabase.co/functions/v1/qoaq";
var MSG="Pour votre Père Noël secret ou votre échange de cadeaux : le tirage au sort se fait en 2 minutes, gratuit et sans compte, et chacun reçoit son résultat par e-mail. https://qui-offre-a-qui.fr/";
function brancherPartage(){
  document.querySelectorAll("[data-wa]").forEach(function(a){a.href="https://wa.me/?text="+encodeURIComponent(MSG.replace("https://qui-offre-a-qui.fr/","https://qui-offre-a-qui.fr/?src=wa-"+a.dataset.wa));a.onclick=function(){try{window.qoaqHit&&window.qoaqHit("partage","site-wa-"+a.dataset.wa)}catch(e){}}});
  document.querySelectorAll("[data-partage]").forEach(function(b){b.onclick=function(){var u="https://qui-offre-a-qui.fr/?src=partage-"+b.dataset.partage;try{window.qoaqHit&&window.qoaqHit("partage","site-"+b.dataset.partage)}catch(e){}
    if(navigator.share){navigator.share({title:"Qui offre à qui",text:MSG.replace(/ https.*$/,""),url:u}).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(MSG.replace("https://qui-offre-a-qui.fr/",u)).then(function(){b.textContent="Lien copié"})}}});
}
try{if(/[?&]src=participant/.test(location.search))localStorage.setItem("qoaq_src","participant");else if(/[?&]src=/.test(location.search)&&!localStorage.getItem("qoaq_src"))localStorage.setItem("qoaq_src",(location.search.match(/[?&]src=([a-z0-9-]{1,30})/)||[,""])[1])}catch(e){}
function escH(x){return String(x||"").replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function rendreListe(){
  var l=$("liste");l.innerHTML="";
  noms.forEach(function(n,i){
    var d=document.createElement("div");d.className="pers";
    d.innerHTML='<input class="nom" aria-label="Prénom '+(i+1)+'" placeholder="Prénom" value="'+escH(n)+'"><input class="mail" type="email" inputmode="email" autocomplete="off" aria-label="E-mail de la personne '+(i+1)+'" placeholder="E-mail (facultatif)" value="'+escH(mails[i])+'"><button class="x" aria-label="Retirer">×</button>';
    var ins=d.querySelectorAll("input");
    ins[0].oninput=function(e){noms[i]=e.target.value;rendreExc()};
    ins[1].oninput=function(e){mails[i]=e.target.value.trim()};
    d.querySelector("button").onclick=function(){noms.splice(i,1);mails.splice(i,1);excs=excs.filter(function(p){return p[0]!==i&&p[1]!==i}).map(function(p){return [p[0]>i?p[0]-1:p[0],p[1]>i?p[1]-1:p[1]]});rendreListe();rendreExc()};
    l.appendChild(d);
  });
}
var excs=[];
function opts(sel){return noms.map(function(n,i){return '<option value="'+i+'"'+(i==sel?" selected":"")+'>'+(n||"Personne "+(i+1))+'</option>'}).join("")}
function rendreExc(){
  var e=$("excs");e.innerHTML="";
  var peu=noms.length<4;if(peu)excs=[];
  $("exc-info").classList.toggle("cache",!peu);$("ajoutExc").classList.toggle("cache",peu);
  excs=excs.filter(function(p){return p[0]<noms.length&&p[1]<noms.length});
  excs.forEach(function(p,k){
    var d=document.createElement("div");d.className="exc";
    d.innerHTML='<select aria-label="Personne">'+opts(p[0])+'</select><span>et</span><select aria-label="Personne">'+opts(p[1])+'</select><button class="x" aria-label="Retirer">×</button>';
    var s=d.querySelectorAll("select");
    s[0].onchange=function(){p[0]=+this.value};s[1].onchange=function(){p[1]=+this.value};
    d.querySelector("button").onclick=function(){excs.splice(k,1);rendreExc()};
    e.appendChild(d);
  });
}
$("ajout").onclick=function(){noms.push("");mails.push("");rendreListe();rendreExc();var ins=document.querySelectorAll("#liste input.nom");ins[ins.length-1].focus()};
$("ajoutExc").onclick=function(){if(noms.length>3){excs.push([0,1]);rendreExc()}};
function excValides(){var vu={};return excs.filter(function(p){if(p[0]===p[1])return false;var k=Math.min(p[0],p[1])+"-"+Math.max(p[0],p[1]);if(vu[k])return false;vu[k]=1;return true})}
function possible(n,ex){var no={};ex.forEach(function(p){no[p[0]+"-"+p[1]]=1;no[p[1]+"-"+p[0]]=1});var pris=[];function f(i){if(i===n)return true;for(var j=0;j<n;j++){if(j!==i&&!pris[j]&&!no[i+"-"+j]){pris[j]=1;if(f(i+1))return true;pris[j]=0}}return false}return n<=12?f(0):true}

function decode(t){var s=atob(t),r="";for(var i=0;i<s.length;i++)r+=String.fromCharCode(s.charCodeAt(i)^23);return JSON.parse(decodeURIComponent(escape(r)))}
var EMAIL=/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,24}$/i;
var courant=null;
function post(o){return fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)}).then(function(r){return r.json().then(function(j){j._s=r.status;return j})})}
function ics(T){
  var y=new Date().getFullYear()+1,u="https://qui-offre-a-qui.fr/#refaire="+T.id+"."+T.g;
  var c=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Qui offre a qui//FR","BEGIN:VEVENT","UID:qoaq-"+T.id+"-"+y+"@qui-offre-a-qui.fr","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART;VALUE=DATE:"+y+"1115","DTEND;VALUE=DATE:"+y+"1116","SUMMARY:Refaire le tirage"+(T.ev?" "+T.ev.replace(/[,;\\]/g," "):"")+" (Qui offre à qui)","DESCRIPTION:Refaire le tirage en 1 clic avec les mêmes personnes, sans retomber sur les mêmes paires : "+u,"URL:"+u,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Refaire le tirage","TRIGGER:PT9H","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
  return URL.createObjectURL(new Blob([c],{type:"text/calendar"}));
}
function anProchain(T){var z=document.getElementById("an-prochain");if(z)z.remove()} // 15 déc 2026 (Jeremy) : seul le rappel par e-mail reste
function afficherSuivi(T,parts,neuf){
  courant=T;$("res").classList.remove("cache");anProchain(T);
  var ok=parts.filter(function(p){return p.statut==="envoye"}).length,nl=parts.filter(function(p){return p.statut==="lien"}).length,nm=parts.length-nl;
  $("res-titre").textContent=neuf?(nl?"C'est tiré !":"C'est tiré et envoyé !"):"Suivi de votre tirage";
  $("res-info").textContent=(T.ev?"« "+T.ev+" » : ":"")+(nm?(ok>1?ok+" participants ont reçu leur résultat":ok+" participant a reçu son résultat")+" par e-mail. ":"")+(nl?"Envoyez à "+(nl>1?"chacun des "+nl+" autres":"la dernière personne")+" son lien privé ci-dessous, par WhatsApp ou SMS, sans l'ouvrir vous-même : il dévoile son résultat. ":"Personne ne connaît le tirage, pas même vous.")+(ok<nm?" Certains envois ont échoué : vérifiez l'adresse et renvoyez.":"")+(function(){var v=parts.filter(function(p){return p.vu}).length;return neuf?"":" "+v+" sur "+parts.length+" "+(v>1?"ont":"a")+" déjà ouvert leur résultat."})();
  var rr=$("res-repas");if(false&&T.liste){rr.innerHTML='Liste commune du repas : <a href="/qui-apporte-quoi/#l='+escH(T.liste)+'">voir qui apporte quoi</a>. Les participants la retrouvent sous leur résultat.';rr.classList.remove("cache")}else rr.classList.add("cache");
  var ul=$("suivi");ul.innerHTML="";
  parts.forEach(function(p){
    var li=document.createElement("li");
    if(p.statut==="lien"){
      var txt=p.nom+", voici ton lien pour le tirage"+(T.ev?" « "+T.ev+" »":"")+" : tu es le seul à voir à qui tu offres un cadeau. "+p.url;
      li.innerHTML='<div class="l1"><b>'+escH(p.nom)+'</b><span class="ok">'+(p.vu?'Résultat vu ✓':'Lien privé')+'</span></div><div class="l2"><span class="em">Ne l\'ouvrez pas : envoyez-le à '+escH(p.nom)+'</span><span class="act"><a class="btn s petit" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(txt)+'">WhatsApp</a><a class="btn s petit" href="sms:?&body='+encodeURIComponent(txt)+'">SMS</a><button class="btn s petit cp">Copier</button></span></div><p class="msg" role="status"></p>';
      li.querySelector(".cp").onclick=function(){var b=this;if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){b.textContent="Copié"});};
      li.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){try{window.qoaqHit&&window.qoaqHit("partage","lien-"+(a.href.indexOf("wa.me")>0?"wa":"sms"))}catch(e){}})});
      ul.appendChild(li);return;
    }
    var st=p.statut==="envoye"?(p.vu?'<span class="ok">Résultat vu ✓</span>':'<span class="ok">Envoyé, pas encore ouvert</span>'):'<span class="ko">Échec de l\'envoi</span>';
    li.innerHTML='<div class="l1"><b>'+escH(p.nom)+'</b>'+st+'</div><div class="l2"><span class="em">'+escH(p.email)+'</span><span class="act"><button class="btn s petit r1">Renvoyer</button><button class="btn s petit r2">Corriger l\'e-mail</button></span></div><div class="l3 cache"><input type="email" inputmode="email" aria-label="Nouvelle adresse de '+escH(p.nom)+'" value="'+escH(p.email)+'"><button class="btn s petit r3">Envoyer</button></div><p class="msg" role="status"></p>';
    var msg=li.querySelector(".msg");
    function renvoyer(email,bt){
      bt.disabled=true;var avant=bt.textContent;bt.textContent="Envoi...";msg.textContent="";
      post({action:"renvoyer",id:T.id,g:T.g,i:p.i,email:email||""}).then(function(j){
        if(j.ok){afficherSuivi(T,j.participants,false);}
        else{bt.disabled=false;bt.textContent=avant;msg.textContent=j._s===429?"Trop de renvois pour ce tirage.":j.raison==="email"?"Cette adresse n'est pas valide.":"L'envoi n'a pas marché, réessayez."}
      }).catch(function(){bt.disabled=false;bt.textContent=avant;msg.textContent="Pas de connexion, réessayez."});
    }
    li.querySelector(".r1").onclick=function(){renvoyer("",this)};
    li.querySelector(".r2").onclick=function(){li.querySelector(".l3").classList.toggle("cache");li.querySelector(".l3 input").focus()};
    li.querySelector(".r3").onclick=function(){var v=li.querySelector(".l3 input").value.trim();if(!EMAIL.test(v)){msg.textContent="Cette adresse n'est pas valide.";return}renvoyer(v,this)};
    ul.appendChild(li);
  });
}
function memoriser(T){
  try{var L=JSON.parse(localStorage.getItem("qoaq_suivis")||"[]");L.unshift(T);localStorage.setItem("qoaq_suivis",JSON.stringify(L.slice(0,8)))}catch(e){}
  rendreMes();
}
function suivre(T){
  $("res").classList.remove("cache");$("suivi").innerHTML="";$("res-titre").textContent="Suivi de votre tirage";$("res-info").textContent="Chargement...";
  post({action:"etat",id:T.id,g:T.g}).then(function(j){
    if(j.ok){T.ev=j.ev;T.liste=j.liste||T.liste;afficherSuivi(T,j.participants,false)}
    else $("res-info").textContent="Ce tirage n'est plus disponible : les adresses sont effacées 30 jours après l'échange.";
  }).catch(function(){$("res-info").textContent="Pas de connexion, réessayez."});
  $("res").scrollIntoView({behavior:"smooth"});
}
function rendreMes(){
  var L=[],R=[];try{L=JSON.parse(localStorage.getItem("qoaq_suivis")||"[]");R=JSON.parse(localStorage.getItem("qoaq_resultats")||"[]")}catch(e){}
  var c=$("mes");if(!c)return;
  if(!L.length&&!R.length){c.classList.add("cache");return}
  c.classList.remove("cache");var ul=$("mes-l");ul.innerHTML="";
  R.forEach(function(x){var li=document.createElement("li");li.innerHTML='<span><b>'+escH(x.ev)+'</b><small>Votre résultat ('+escH(x.de)+')</small></span><span class="act"><a class="btn s petit" href="'+escH(x.u)+'">Revoir</a></span>';ul.appendChild(li)});
  L.forEach(function(T,k){
    var li=document.createElement("li");
    var dt=new Date(T.ts).toLocaleDateString("fr-FR",{day:"numeric",month:"long"});
    li.innerHTML='<span><b>'+escH(T.ev)+'</b><small>'+T.n+' participants, tiré le '+dt+'</small></span><span class="act"><button class="btn s petit">Suivre</button><button class="x" aria-label="Oublier ce tirage">×</button></span>';
    var b=li.querySelectorAll("button");
    b[0].onclick=function(){suivre(T)};
    b[1].onclick=function(){L.splice(k,1);try{localStorage.setItem("qoaq_suivis",JSON.stringify(L))}catch(e){}rendreMes()};
    ul.appendChild(li);
  });
}

$("tirer").onclick=function(){
  var bt=this,err=$("err");err.textContent="";
  var liste=noms.map(function(n){return n.trim()});
  if(liste.length<3||liste.some(function(n){return !n})){err.textContent="Il faut au moins 3 prénoms, sans ligne vide.";return}
  if(liste.length>40){err.textContent="40 personnes maximum par tirage. Pour un groupe plus grand, faites 2 tirages séparés.";return}
  for(var q=0;q<liste.length;q++){if(mails[q]&&!EMAIL.test(mails[q])){err.textContent="L'e-mail de "+liste[q]+" n'est pas valide (ou laissez la case vide pour recevoir un lien à partager).";var m=document.querySelectorAll("#liste input.mail")[q];m&&m.focus();return}}
  var exv=excValides();
  if(exv.length&&!possible(liste.length,exv)){err.textContent=liste.length===3?"À 3 personnes, une exclusion rend le tirage impossible (les 2 personnes exclues devraient offrir à la même). Retirez l'exclusion ou ajoutez une 4e personne.":"Ces exclusions rendent le tirage impossible : retirez-en une ou ajoutez une personne.";return}
  var o=$("m-orga").value.trim();
  if(o&&!EMAIL.test(o)){err.textContent="Votre e-mail n'est pas valide (ou laissez la case vide).";return}
  var ty=$("type").value,ev=$("ev").value.trim()||NOMS[ty],b=$("budget").value,d=$("date").value;
  bt.disabled=true;var avant=bt.textContent;bt.textContent="Tirage et envoi en cours...";
  post({t:ty,ev:ev,b:b,d:d,orga:o,rappel:$("m-rappel").checked,excl:exv,prev:PREV||undefined,parts:liste.map(function(n,i){return {nom:n,email:mails[i]}})}).then(function(j){
    bt.disabled=false;bt.textContent=avant;
    if(j.id){
      try{window.qoaqConv&&window.qoaqConv(liste.length)}catch(e){}
      var T={id:j.id,g:j.g,ev:ev,ts:Date.now(),n:liste.length,liste:j.liste||null};
      memoriser(T);afficherSuivi(T,j.participants,true);if(PREV&&j.evite){$("res-info").textContent+=" Personne n'est retombé sur la même personne que la dernière fois.";}PREV="";
      try{if(j.g)fetch("https://txvrlvcxfnylnrpdrxtt.supabase.co/rest/v1/rpc/qoaq_src_site",{method:"POST",headers:{"content-type":"application/json",apikey:"sb_publishable_7aA-njoU5fU2ialO0ExwQQ_REHjAEIe"},body:JSON.stringify({p_g:j.g}),keepalive:true}).catch(function(){})}catch(e){}try{var src="";try{src=localStorage.getItem("qoaq_src")||""}catch(e){}if(window.qoaqHit){window.qoaqHit("tirage",ty+"|"+liste.length+"|"+b+"|"+src);window.qoaqHit("mail",String(j.envoyes))}}catch(e){}try{qrPromo()}catch(e){}
      // 17 déc 2026 (Jeremy) : la newsletter proposée à l'organisateur après le tirage, s'il n'a pas coché la case (inscription confirmée par e-mail)
      (function(){var old=document.getElementById("res-nl");if(old)old.remove();var dj=false;try{dj=localStorage.getItem("qoaq_nl")==="1"}catch(e){}if($("m-rappel").checked||dj)return;
        var bx=document.createElement("div");bx.id="res-nl";bx.className="astuce";bx.style.cssText="display:block;margin:14px 0 4px";
        bx.innerHTML='<b style="display:block;font-size:15px">🎄 Recevoir nos idées cadeaux et le rappel pour Noël 2027 ?</b><span style="display:block;font-size:13px;color:#6b7772;margin:2px 0 8px">2 e-mails par mois au plus, désinscription en un clic.</span><form class="nlf" data-src="apres-tirage" novalidate><input type="email" name="email" inputmode="email" autocomplete="email" placeholder="votre@email.fr" aria-label="Votre e-mail" required><button type="submit">Je m\'inscris</button></form><p class="nlm" role="status"></p>';
        var ri=$("res-info");ri.parentNode.insertBefore(bx,ri.nextSibling);var oe=($("m-orga").value||"").trim();if(oe)bx.querySelector("input").value=oe;})();
      $("res").scrollIntoView({behavior:"smooth"});
    } else err.textContent=j.raison==="exclusions"?"Ces exclusions rendent le tirage impossible : retirez-en une ou ajoutez une personne.":j.raison==="email"?"Une adresse e-mail n'est pas valide : vérifiez la liste.":j.raison==="participants"?"Il faut entre 3 et 40 personnes.":j.raison==="orga"?"Votre e-mail n'est pas valide (ou laissez la case vide).":j._s===429?"Trop de tirages depuis votre connexion. Réessayez dans une heure.":"Le tirage n'a pas marché. Réessayez dans un instant.";
  }).catch(function(){bt.disabled=false;bt.textContent=avant;err.textContent="Pas de connexion. Vérifiez votre réseau et réessayez."});
};

var NOMS={noel:"Père Noël secret",nouvelan:"Échange de cadeaux du Nouvel An",stnicolas:"Saint-Nicolas",anniv:"Échange de cadeaux d'anniversaire",collegues:"Échange de cadeaux entre collègues",amis:"Échange de cadeaux entre amis",classe:"Échange de cadeaux de fin d'année",ange:"Jeu de l'ange gardien",autre:"Échange de cadeaux"};
var DEF={noel:["Noël en famille 2026","2026-12-24"],nouvelan:["Nouvel An entre amis","2026-12-31"],stnicolas:["Saint-Nicolas en famille","2026-12-06"],anniv:["Anniversaire de Léa",""],collegues:["Cadeaux de l'équipe",""],amis:["Soirée cadeaux entre amis",""],classe:["Fin d'année du club",""],ange:["EVJF de Léa",""],autre:["Échange de cadeaux",""]};
function ajuste(x){if(!x[1])return x;var now=new Date(),y=now.getFullYear(),md=x[1].slice(5);if(new Date(y+"-"+md+"T23:59:59")<now)y++;return [x[0].replace(/20\d\d/,String(y)),y+"-"+md]}
$("type").onchange=function(){var x=ajuste(DEF[this.value]);$("ev").value=x[0];$("date").value=x[1]};
try{var tq=(location.search.match(/[?&]t=([a-z]{3,12})/)||[])[1];if(tq&&DEF[tq]){$("type").value=tq;$("type").onchange()}}catch(e){}
/* 16 déc 2026 (Jeremy) : QR Code Gratuit fermé, la promo après le tirage est retirée */
function qrPromo(){/* 29 déc 2026 (Jeremy) : après un tirage, sur iPhone, proposer l'appli (suivi des tirages) */
  if(!(/iPhone|iPod|iPad/.test(navigator.userAgent||"")||(/Macintosh/.test(navigator.userAgent||"")&&navigator.maxTouchPoints>1))||document.getElementById("r-appli-orga"))return;
  var ri=$("res-info");if(!ri)return;
  var ap=document.createElement("div");ap.id="r-appli-orga";ap.className="astuce";ap.style.cssText="margin:14px 0";
  ap.innerHTML='<span class="ast-ic" aria-hidden="true">📱</span><span class="ast-t"><b>Suivez ce tirage sur votre iPhone ou iPad</b><small>L\'appli Qui offre à qui ? est gratuite, sans compte</small></span><a class="ast-go" href="https://apps.apple.com/fr/app/id6846871174">App Store</a>';
  ri.parentNode.insertBefore(ap,ri.nextSibling);
  try{window.qoaqHit&&window.qoaqHit("appli","vu:apres-tirage")}catch(e){}
  ap.querySelector("a").addEventListener("click",function(){try{window.qoaqHit&&window.qoaqHit("appli","apres-tirage")}catch(e){}});}
/* Partenaires affiliés (Awin...) : passer on:true et remplir lien quand le programme est accepté. Budget mini en euros. */
var PARTENAIRES=[
  {on:false,nom:"Ici Présent",txt:"Un coffret d'artisans français : la personne choisit elle-même son cadeau",lien:"",min:20},
  {on:false,nom:"Photobox",txt:"Un cadeau photo personnalisé : mug, calendrier, cadre",lien:"",min:10},
  {on:false,nom:"Darty",txt:"High-tech et petit électroménager, retrait en magasin",lien:"",min:20},
  {on:false,nom:"Lidl",txt:"Petits prix maison, jeux et déco",lien:"",min:5},
  {on:false,nom:"Ice-Watch",txt:"Une montre colorée, sans souci de taille",lien:"",min:50}
];
var IDEES={
 "5":[["Bonbons originaux","Toujours un succès","bonbons originaux"],["Chaussettes fantaisie","Drôles et utiles","chaussettes fantaisie"],["Baume à lèvres","Indispensable en hiver","baume levres"],["Mini plante grasse","Un peu de vert","mini plante grasse"]],
 "10":[["Mug original","Un classique qui fait toujours plaisir","mug cadeau original"],["Chaussettes de Noël","Drôles et douillettes","chaussettes noel fantaisie"],["Jeu de cartes d'apéro","Pour rire entre amis","jeu de cartes apero"],["Bougie parfumée","Une ambiance cocooning","bougie parfumee"]],
 "20":[["Plaid tout doux","Pour les soirées d'hiver","plaid polaire doux"],["Jeu de société rapide","Une partie en 15 minutes","jeu de societe ambiance"],["Coffret thé ou café","Pour les gourmands","coffret the cadeau"],["Lampe veilleuse","Jolie sur une table de nuit","lampe veilleuse deco"]],
 "30":[["Enceinte Bluetooth","Petite mais puissante","enceinte bluetooth portable"],["Coffret cocktail","Pour jouer au barman","coffret cocktail"],["Livre de recettes","Du nouveau en cuisine","livre de recettes"],["Gourde isotherme","Utile tous les jours","gourde isotherme inox"]],
 "15":[["Coffret de thés","Pour les pauses gourmandes","coffret the"],["Jeu de cartes rapide","Parfait pour les soirées","jeu de cartes ambiance"],["Bougie parfumée","Une ambiance cocooning","bougie parfumee"],["Chaussettes de Noël","Drôles et douillettes","chaussettes noel fantaisie"]],
 "100":[["Casque à réduction de bruit","Pour les trajets et le télétravail","casque reduction de bruit"],["Friteuse sans huile","Servira tous les jours","friteuse sans huile"],["Liseuse","Des milliers de livres dans la poche","liseuse"],["Appareil photo instantané","Des souvenirs tout de suite","appareil photo instantane"]],
 "50":[["Écouteurs sans fil","Un vrai cadeau plaisir","ecouteurs sans fil"],["Appareil à fondue ou raclette","Pour les repas à plusieurs","appareil raclette"],["Lampe de lecture","Pour les lecteurs du soir","lampe de lecture led"],["Coffret jeu de société expert","Des heures de jeu","jeu de societe strategie"]]
};
function afficherRes(o){
  try{localStorage.setItem("qoaq_src","participant")}catch(e){}
  try{var R=JSON.parse(localStorage.getItem("qoaq_resultats")||"[]").filter(function(x){return x.u!==location.href});R.unshift({u:location.href,ev:o.e,de:o.de,ts:Date.now()});localStorage.setItem("qoaq_resultats",JSON.stringify(R.slice(0,8)))}catch(e){}
  $("vue-orga").classList.add("cache");$("vue-res").classList.remove("cache");
  $("r-titre").textContent="Bonjour "+o.de;
  var dt=o.d?new Date(o.d+"T12:00").toLocaleDateString("fr-FR",{day:"numeric",month:"long"}):"";
  $("r-ev").textContent=o.e+(dt?", échange le "+dt:"");
  if(o.t&&o.t!=="noel"){document.getElementById("r-titre").style.maxWidth="none"}
  $("r-pour").textContent=o.a;$("r-budget").textContent="Budget : "+o.b+" € environ";if(o.t==="ange"){$("r-intro").textContent="Votre tirage est prêt. Appuyez sur le paquet pour découvrir de qui vous êtes l'ange gardien.";$("r-qui").textContent="Vous êtes l'ange gardien de";$("r-budget").textContent="Faites-lui de petites attentions en secret, sans vous faire démasquer 😇"+(o.b?" (budget : "+o.b+"\u00a0€ environ)":"")}$("r-b").textContent=o.b;var nb=parseInt(o.b,10);$("r-guide").href=$("r-guide2").href=(nb>=5&&nb<=100&&nb%5===0)?"/idee-cadeau-"+nb+"-euros/":"/idee-cadeau-20-euros/";$("r-b2").textContent=o.b;
  var g=$("grille");g.innerHTML="";
  (IDEES[o.b]||IDEES[Object.keys(IDEES).map(Number).sort(function(a,c){return a-c}).reduce(function(k,x){return x<=(parseInt(o.b,10)||20)?x:k},5)]).slice(0,3).forEach(function(x){
    var a=document.createElement("div");a.className="idee";
    a.innerHTML='<span class="id-t"><b>'+x[0]+'</b><span>'+x[1]+'</span></span><a class="btn s petit" target="_blank" rel="sponsored nofollow noopener" href="https://www.amazon.fr/s?k='+encodeURIComponent(x[2])+'&tag=quioffreaqui-21">Amazon</a>';
    g.appendChild(a);
  });
  /* 19 déc 2026 (Jeremy) : « Voir plus » mène à une recherche Amazon filtrée sur le budget */
  (function(){var gl=$("r-guide");if(!gl)return;var bb=parseInt(o.b,10)||20,mn=Math.max(1,Math.round(bb*0.6));gl.href="https://www.amazon.fr/s?k="+encodeURIComponent("idée cadeau")+"&rh=p_36%3A"+(mn*100)+"-"+(bb*100)+"&tag=quioffreaqui-21";gl.target="_blank";gl.rel="sponsored nofollow noopener";gl.textContent="Voir plus d'idées à "+bb+" € sur Amazon";gl.hidden=false;gl.onclick=function(){try{window.qoaqHit&&window.qoaqHit("amazon","plus")}catch(e){}}})();
  (function(){var nb0=parseInt(o.b,10)||20,L=PARTENAIRES.filter(function(x){return x.on&&x.lien&&nb0>=x.min});var pz=$("r-parts");/* 17 déc 2026 (Jeremy) : moins de blocs après la révélation, plus de « Chez nos partenaires » */L=[];if(!L.length||o.t==="ange"){if(pz)pz.remove();return}if(!pz){pz=document.createElement("div");pz.id="r-parts";g.parentNode.insertBefore(pz,g.nextSibling)}
    pz.style.cssText="margin:14px 0 0";pz.innerHTML='<p class="sous" style="margin:0 0 8px">Chez nos partenaires (liens affiliés) :</p><div class="idees">'+L.map(function(x){return '<div class="idee"><b>'+escH(x.nom)+'</b><span>'+escH(x.txt)+'</span><a class="btn s petit" target="_blank" rel="sponsored nofollow noopener" data-part="'+escH(x.nom)+'" href="'+escH(x.lien)+'">Voir</a></div>'}).join("")+'</div>';
    pz.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){try{window.qoaqHit&&window.qoaqHit("part",a.getAttribute("data-part"))}catch(e){}})});})();
  if(false&&o.t!=="ange"){/* 19 déc 2026 : plus de lien assistant sous le résultat */var ia=document.getElementById("r-ia");if(!ia){ia=document.createElement("div");ia.id="r-ia";g.parentNode.insertBefore(ia,g.nextSibling)}
    ia.className="astuce";ia.style.cssText="";
    ia.innerHTML='<span class="ast-ic" aria-hidden="true">✨</span><span class="ast-t"><b>Pas d\'idée pour '+escH(o.a)+' ?</b><small>6 idées sur mesure en 30 secondes</small></span><a class="ast-go" href="/trouver-un-cadeau/?pour='+encodeURIComponent(o.a)+'&b='+encodeURIComponent(o.b||"20")+'">Essayer</a>';}
  // 17 déc 2026 (Jeremy) : appli iPhone en ligne ; sur iPhone seulement, une ligne discrète après la révélation
  (function(){/* 29 déc 2026 (Jeremy) : remis, sur iPhone seulement */if(!(/iPhone|iPod|iPad/.test(navigator.userAgent||"")||(/Macintosh/.test(navigator.userAgent||"")&&navigator.maxTouchPoints>1)))return;var ap=document.getElementById("r-appli");if(!ap){ap=document.createElement("div");ap.id="r-appli";var ref=document.getElementById("r-joko")||document.getElementById("r-ia")||g;ref.parentNode.insertBefore(ap,ref.nextSibling)}
    ap.className="astuce";ap.innerHTML='<span class="ast-ic" aria-hidden="true">📱</span><span class="ast-t"><b>L\'appli Qui offre à qui ?</b><small>Gratuite sur iPhone et iPad, pour votre prochain tirage</small></span><a class="ast-go" href="https://apps.apple.com/fr/app/id6846871174">App Store</a>';
    ap.querySelector("a").addEventListener("click",function(){try{window.qoaqHit&&window.qoaqHit("appli","reveal")}catch(e){}});})();
  (function(){var rp=$("r-rappel"),pr=location.hash.match(/[&#]p=(\d+\.\d+\.[a-f0-9]{16})/);if(!rp||!pr||o.t==="ange"||!o.d)return;var j=Math.round((new Date(o.d+"T12:00")-new Date())/864e5);if(j<3)return;var cle="qoaq_rappel_"+pr[1];var deja=false;try{deja=localStorage.getItem(cle)==="1"}catch(e){}rp.classList.remove("cache");var bt=$("r-rappel-ok");if(deja){bt.disabled=true;bt.textContent="Rappel prévu ✓";return}
    /* 19 déc 2026 (Jeremy) : si le participant n'a pas d'e-mail (tirage sans adresses), on la lui demande ; « Rappel prévu » seulement si le serveur l'a vraiment enregistré */
    bt.onclick=function(){var ei=$("r-rappel-em"),em=ei?ei.value.trim():"";if(ei&&!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)){ei.focus();ei.style.borderColor="#b3263a";return}bt.disabled=true;bt.textContent="Un instant...";post({action:"rappel_ok",p:pr[1],email:em}).then(function(x){if(x.ok){bt.textContent="Rappel prévu ✓";if(ei)ei.disabled=true;try{localStorage.setItem(cle,"1");window.qoaqHit&&window.qoaqHit("etape","rappel-ok")}catch(e){}var nlc=$("r-nl-ck");if(nlc&&nlc.checked){post({action:"abo",p:pr[1]}).then(function(y){if(y.ok){try{localStorage.setItem("qoaq_nl","1");window.qoaqHit&&window.qoaqHit("lead","newsletter")}catch(e){}}}).catch(function(){})}}else if(x.raison==="email"){if(!ei){ei=document.createElement("input");ei.type="email";ei.id="r-rappel-em";ei.placeholder="Votre e-mail";ei.autocomplete="email";ei.style.cssText="display:block;width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px;border:1px solid #cfe3d8;border-radius:10px;font-size:16px";bt.parentNode.insertBefore(ei,bt)}else{ei.style.borderColor="#b3263a"}ei.focus();bt.disabled=false;bt.textContent="Recevoir le rappel"}else{bt.disabled=false;bt.textContent="Réessayer"}}).catch(function(){bt.disabled=false;bt.textContent="Réessayer"})};})();
  var lienPerso=location.href;
  $("r-copie").onclick=function(){var bt=this;navigator.clipboard&&navigator.clipboard.writeText(lienPerso).then(function(){bt.textContent="Lien copié"})};
  var pm=location.hash.match(/[&#]p=(\d+\.\d+\.[a-f0-9]{16})/);
  if(pm){var dejaNl=false;try{dejaNl=localStorage.getItem("qoaq_nl")==="1"}catch(e){}
    if(!dejaNl){$("nl-ok").onclick=function(){var bt=this;bt.disabled=true;bt.textContent="Inscription...";
      post({action:"abo",p:pm[1]}).then(function(x){if(x.ok){bt.textContent="C'est noté, merci !";$("nl-msg").textContent="C'est noté : on vous prévient pour Noël 2027, avec nos meilleures idées cadeaux.";setTimeout(function(){$("nl").classList.add("cache")},4000);try{localStorage.setItem("qoaq_nl","1");window.qoaqHit&&window.qoaqHit("lead","newsletter")}catch(e){}}else{bt.disabled=false;bt.textContent="Réessayer"}}).catch(function(){bt.disabled=false;bt.textContent="Réessayer"})};}
  }
  /* 19 déc 2026 (Jeremy) : plus de repas sous le résultat */if(false&&o.l&&/^[a-z0-9]{10}$/.test(o.l)){
    var lien="/qui-apporte-quoi/#l="+o.l+"&n="+encodeURIComponent(o.de);$("r-repas-lien").href=lien;
    var monterRepas=function(){
      if($("r-repas-l").firstChild)return;
      var f=document.createElement("iframe");f.className="rr-frame";f.title="Tableau du repas : qui apporte quoi";f.loading="lazy";
      f.src="/qui-apporte-quoi/?e=1#l="+o.l+"&n="+encodeURIComponent(o.de);$("r-repas-l").appendChild(f);
      window.addEventListener("message",function(ev){if(ev.origin===location.origin&&ev.data&&ev.data.qoaqH&&ev.source===f.contentWindow)f.style.height=Math.min(Math.max(ev.data.qoaqH,420),4000)+"px"});
    };
    post({action:"liste_lire",id:o.l}).then(function(x){if(x.ok){monterRepas();$("r-repas").dataset.ok="1";if($("paquet").classList.contains("ouvert"))$("r-repas").classList.remove("cache")}}).catch(function(){});
    try{var M=JSON.parse(localStorage.getItem("qoaq_listes")||"[]").filter(function(x){return x.id!==o.l});M.unshift({id:o.l,t:o.e,ts:Date.now()});localStorage.setItem("qoaq_listes",JSON.stringify(M.slice(0,12)));localStorage.setItem("qoaq_prenom",o.de)}catch(e){}
  }
  function ouvrir(){if(!$("paquet").classList.contains("ouvert")){if(pm){var d0=false;try{d0=localStorage.getItem("qoaq_nl")==="1"}catch(e){}if(!d0&&$("r-rappel").classList.contains("cache"))$("nl").classList.remove("cache")}try{window.qoaqHit&&window.qoaqHit("reveal",o.b)}catch(e){}if(pm){try{post({action:"vu",p:pm[1]}).catch(function(){})}catch(e){}}}$("paquet").classList.add("ouvert");$("nom").classList.remove("cache");$("r-idees").classList.remove("cache");$("r-autre").classList.remove("cache");envies()}
  function envies(){/* 19 déc 2026 (Jeremy) : liste d'envies retirée */return;if(!pm||o.t==="ange"||$("r-envies").dataset.ok)return;$("r-envies").dataset.ok="1";$("r-envies").classList.remove("cache");try{if(o.b)$("r-cherche").href="/trouver-un-cadeau/?b="+o.b}catch(e){}$("r-siennes").addEventListener("click",function(e){var a=e.target.closest("a[data-k]");if(a)try{window.qoaqHit&&window.qoaqHit("amz","envie:"+a.dataset.k)}catch(x){}});
    function aff(l){var d=$("r-siennes");if(!l||!l.length)return;d.innerHTML='<p class="sous">'+escH(o.a)+' aimerait :</p><ul class="envies">'+l.map(function(x,k){return'<li data-i="'+k+'"><b>'+escH(x)+'</b> <a class="btn s petit" style="width:auto" target="_blank" rel="sponsored nofollow noopener" data-k="'+escH(x)+'" href="https://www.amazon.fr/s?k='+encodeURIComponent(x)+'&tag=quioffreaqui-21">Voir sur Amazon</a></li>'}).join("")+"</ul>";
      try{window.qoaqAwin&&window.qoaqAwin(l).then(function(r){r.forEach(function(x,k){if(!x)return;var li=d.querySelector('li[data-i="'+k+'"]');if(!li)return;li.querySelector("a").outerHTML=window.qoaqAwinCarte(x,escH)})})}catch(e){}}
    function tab(l){if(!l||!l.length)return;var r=l.map(function(x){var c=(x.items&&x.items.length)?x.items.map(function(i){return escH(i)+' <a target="_blank" rel="sponsored nofollow noopener" href="https://www.amazon.fr/s?k='+encodeURIComponent(i)+'&tag=quioffreaqui-21">Amazon</a>'}).join("<br>"):'<span class="sous">Pas encore de liste</span>';return"<tr><th>"+escH(x.nom)+"</th><td>"+c+"</td></tr>"}).join("");$("r-tous").innerHTML='<table class="tenv"><thead><tr><th>Qui</th><th>Veut quoi</th></tr></thead><tbody>'+r+"</tbody></table>"}
    function lire(){return post({action:"envies_lire",p:pm[1]}).then(function(j){if(!j.ok)return;aff(j.siennes);tab(j.tous);if(j.mes&&j.mes.length&&!$("r-mes").value)$("r-mes").value=j.mes.join("\n")}).catch(function(){})}
    lire();
    $("r-mes-ok").onclick=function(){var b=this,it=$("r-mes").value.split("\n").map(function(x){return x.trim()}).filter(Boolean).slice(0,12);b.disabled=true;$("r-mes-msg").textContent="";
      post({action:"envies_maj",p:pm[1],items:it}).then(function(j){b.disabled=false;if(j.ok)lire();$("r-mes-msg").textContent=j.ok?(it.length?"C'est enregistré. La personne qui vous offre un cadeau est prévenue.":"Liste vidée."):"Oups, réessayez dans un instant.";if(j.ok)try{window.qoaqHit&&window.qoaqHit("liste","envies:"+it.length)}catch(e){}}).catch(function(){b.disabled=false;$("r-mes-msg").textContent="Oups, réessayez dans un instant."})}}
  $("paquet").onclick=ouvrir;$("paquet").onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();ouvrir()}};
}
window.addEventListener("hashchange",function(){if(/r=/.test(location.hash))location.reload()});
var PREV="";
var rf=location.hash.match(/refaire=(\d+)\.([a-f0-9]{24})/);
if(rf){post({action:"refaire",id:+rf[1],g:rf[2]}).then(function(j){
  if(!j.ok||!j.noms||j.noms.length<3)return;
  try{if(j.t&&DEF[j.t]){$("type").value=j.t;$("type").onchange()}}catch(e){}
  var an=new Date().getFullYear();$("ev").value=(j.ev||"").replace(/20\d\d/g,String(an))||$("ev").value;var dv=$("date").value;if(dv)$("date").value=dv.replace(/^20\d\d/,String(an));
  if(j.b)$("budget").value=j.b;if(j.orga)$("m-orga").value=j.orga;
  noms=j.noms.slice(0,40);mails=noms.map(function(_,i){return (j.emails&&j.emails[i])||""});
  PREV=rf[1]+"."+rf[2];rendreListe();rendreExc();
  var n=document.createElement("p");n.style.cssText="margin:0 0 14px;padding:12px 16px;background:#fdf6e3;border:1px solid #e9d9a6;border-radius:14px;color:#1c2b27";
  n.innerHTML="🔁 <b>On reprend votre tirage de l'an dernier.</b> "+(j.paires?"Personne ne retombera sur la même personne. ":"")+"Vérifiez les prénoms et les e-mails, ajoutez ou retirez des personnes, puis lancez le tirage.";
  $("tirer").parentNode.insertBefore(n,$("tirer"));
  try{history.replaceState(null,"",location.pathname+location.search+"#outil")}catch(e){}
  var o=$("outil")||$("liste");o&&o.scrollIntoView({behavior:"smooth"});
  try{window.qoaqHit&&window.qoaqHit("partage","refaire")}catch(e){}
})}
var gm=location.hash.match(/g=(\d+)\.([a-f0-9]{24})/);
var m=location.hash.match(/r=([^&]+)/);
if(m){try{afficherRes(decode(m[1]))}catch(e){rendreListe();rendreExc();rendreMes()}}else{rendreListe();rendreExc();rendreMes();if(gm){var GT={id:+gm[1],g:gm[2],ev:"",ts:Date.now(),n:0};suivre(GT)}}
brancherPartage();
})();
/* 7 déc 2026 (Jeremy) : mesurer chaque étape du tirage (début de saisie, 3 prénoms, clic sur Lancer, erreur affichée). */
(function(){
  var vu={};function et(k){if(vu[k])return;vu[k]=1;try{window.qoaqHit&&window.qoaqHit("etape",k)}catch(e){}}
  document.addEventListener("input",function(e){var t=e.target;if(!t||!t.closest)return;if(t.closest("#liste")){et("saisie");var n=[].slice.call(document.querySelectorAll("#liste input.nom")).filter(function(x){return x.value.trim()}).length;if(n>=3)et("3-prenoms")}else if(t.closest("#vue-orga main"))et("saisie")},true);
  var bt=document.getElementById("tirer");if(bt)bt.addEventListener("click",function(){et("clic-lancer")},true);
  var er=document.getElementById("err");if(er&&window.MutationObserver)new MutationObserver(function(){var x=er.textContent.trim();if(x){try{window.qoaqHit&&window.qoaqHit("etape","erreur:"+x.slice(0,60))}catch(e){}}}).observe(er,{childList:true,characterData:true,subtree:true});
})();
