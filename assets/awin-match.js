/* Pour une envie (ex. « bougie parfumée »), trouve un produit d'une boutique partenaire Awin qui correspond vraiment.
   Sinon on garde « Voir sur Amazon ». Uniquement les marchands où le site est accepté (flux mis à jour chaque nuit). 18 déc 2026. */
(function(){var AW=null;
var STOP={"pour":1,"avec":1,"dans":1,"sans":1,"tout":1,"tous":1,"petit":1,"petite":1,"grand":1,"grande":1,"joli":1,"jolie":1,"beau":1,"belle":1,"doux":1,"douce":1,"cadeau":1,"cadeaux":1,"envie":1,"nouveau":1,"nouvelle":1,"super":1,"bonne":1};
var ESOT=/magique|rituel|seduction|witchcraft|encens|sorcel|chakra|oracle|pendule|envoutement|wicca|tarot/;
function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]+/g," ")}
function toks(s){return norm(s).replace(/\bsans [a-z]+/g," ").split(" ").filter(function(w){return w.length>=3&&!STOP[w]}).map(function(w){return w.replace(/(x|s)$/,"")})}
function charger(){if(!AW)AW=fetch("/assets/awin.json").then(function(r){return r.json()}).then(function(d){return (d.produits||[]).filter(function(x){return x.u.indexOf("awin1.com")>=0&&!/\b(the|of|with|and|scented|home)\b/i.test(x.t)&&!ESOT.test(norm(x.t+" "+x.c))}).map(function(x){x._t=toks(x.t);return x})}).catch(function(){return []});return AW}
window.qoaqAwin=function(envies){return charger().then(function(ps){var pris={};return envies.map(function(e){var w=toks(e).slice(0,4);if(!w.length)return null;var best=null,bs=0;
 ps.forEach(function(x){if(pris[x.u])return;var ok=w.every(function(m){return x._t.indexOf(m)>=0});if(!ok)return;var sc=w.length*10-x._t.length;if(!best||sc>bs){best=x;bs=sc}});
 if(best)pris[best.u]=1;return best})})};
window.qoaqAwinCarte=function(x,esc){return '<span class="aw-p"><img src="'+esc(x.i)+'" alt="" loading="lazy"><span><small>'+esc(x.t)+' · '+x.p.toFixed(2).replace(".",",")+' € chez '+esc(x.m.replace(/ FR$/,""))+'</small><a class="btn p petit" style="width:auto" target="_blank" rel="sponsored nofollow noopener" href="'+esc(x.u)+'">Voir le produit</a></span></span>'};
})();
