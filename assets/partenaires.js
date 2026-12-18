/* Produits des boutiques partenaires Awin dans les guides (18 déc 2026, Jeremy).
   Uniquement les marchands où le site est accepté ; liens suivis Awin ; mis à jour chaque nuit.
   On ne rapproche que des noms de produits précis (bougie, savon, chocolat...) cités dans le guide. */
(function(){var box=document.getElementById("part-guide");if(!box)return;
var NOMS="bougie savon shampoing bracelet collier boucle bijou chocolat cafe rhum whisky vin gin biere baume creme diffuseur parfum calendrier carnet plaid mug tasse coussin puzzle gourmand epicerie apero miel confiture".split(" ");
function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]+/g," ")}
function toks(s){return norm(s).replace(/\bsans [a-z]+/g," ").split(" ").filter(Boolean).map(function(w){return w.replace(/(x|s)$/,"")})}
function anglais(t){return /\b(the|of|with|and|scented|home)\b/i.test(t)}
var ESOT=/magique|rituel|seduction|witchcraft|encens|sorcel|chakra|oracle|pendule|envoutement|wicca|tarot/;
function tete(tt){return /^(coffret|calendrier|box|pack)$/.test(tt[0]||"")?tt:tt.slice(0,2)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var g=toks(box.getAttribute("data-k")),cles={};NOMS.forEach(function(n){var c=g.filter(function(w){return w===n}).length;if(c)cles[n]=c});
if(!Object.keys(cles).length)return;
var max=parseFloat(box.getAttribute("data-max"))||100;
fetch("/assets/awin.json").then(function(r){return r.json()}).then(function(d){var res=[];(d.produits||[]).forEach(function(x){if(x.p>max||x.u.indexOf("awin1.com")<0||anglais(x.t)||ESOT.test(norm(x.t+" "+x.c)))return;var tt=tete(toks(x.t)),sc=0;for(var n in cles)if(tt.indexOf(n)>=0)sc+=cles[n];if(sc)res.push([sc,x])});
 res.sort(function(a,b){return b[0]-a[0]});var out=[],vus={},parM={};res.forEach(function(r){var x=r[1],k=norm(x.t).slice(0,22);if(vus[k]||(parM[x.m]||0)>=2||out.length>=4)return;vus[k]=1;parM[x.m]=(parM[x.m]||0)+1;out.push(x)});
 if(!out.length)return;
 box.innerHTML='<b class="pg-t">Chez nos boutiques partenaires</b>'+out.map(function(x){return '<div class="pg-p"><img src="'+esc(x.i)+'" alt="" loading="lazy"><div><b>'+esc(x.t)+'</b><small>'+x.p.toFixed(2).replace(".",",")+' € chez '+esc(x.m.replace(/ FR$/,""))+'</small><a class="btn p petit" href="'+esc(x.u)+'" target="_blank" rel="sponsored nofollow noopener">Voir le produit</a></div></div>'}).join("")+'<small class="pg-n">Liens affiliés : le site touche une petite commission, sans surcoût pour vous.</small>';
 box.style.display="block";box.addEventListener("click",function(e){var a=e.target.closest("a");if(a)try{window.qoaqHit&&window.qoaqHit("awin","guide")}catch(z){}})}).catch(function(){})})();
