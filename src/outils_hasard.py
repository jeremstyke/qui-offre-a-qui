# Outils de hasard gratuits (8 déc 2026, Jeremy : « fait tout »). Trafic toute l'année, puis renvoi vers le tirage Secret Santa.
# Chaque outil : slug, title, desc, h1, intro, outil (HTML), js, corps (HTML), faq [(q, r)].
# Tirages faits dans le navigateur avec crypto.getRandomValues (vrai hasard du système), rien n'est envoyé.

CSS = """
.oh{background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:18px;margin:16px 0}
.oh label{display:block;font-weight:700;margin:10px 0 4px}
.oh textarea,.oh input[type=number]{width:100%;box-sizing:border-box;font:16px system-ui,sans-serif;padding:10px 12px;border:1px solid #c9d6d0;border-radius:10px}
.oh textarea{min-height:130px}
.oh .ligne{display:flex;gap:10px;flex-wrap:wrap}.oh .ligne>div{flex:1 1 120px}
.oh .go{display:block;width:100%;margin:14px 0 0;font:700 18px system-ui,sans-serif;padding:14px;border:0;border-radius:12px;background:var(--baie,#b3263a);color:#fff;cursor:pointer}
.oh .go:disabled{opacity:.6}
.oh .res{font:800 clamp(28px,8vw,48px)/1.15 "Bricolage Grotesque",sans-serif;text-align:center;margin:16px 0 4px;min-height:1.2em;word-break:break-word}
.oh .res small{display:block;font:400 15px system-ui,sans-serif;color:var(--gris)}
.oh .hist{font-size:14px;color:var(--gris);text-align:center;margin:6px 0 0}
.oh .eq{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:14px 0 0}
.oh .eq div{background:#f3f6f4;border-radius:10px;padding:10px 12px}.oh .eq b{display:block;margin:0 0 4px}
.oh .chk{display:flex;gap:10px;align-items:center;margin:12px 0 0;font-weight:400}
.oh .chk input{width:20px;height:20px;flex:0 0 20px;margin:0}
.roue-box{position:relative;max-width:420px;margin:10px auto 0}
.roue-box canvas{width:100%;height:auto;display:block}
.roue-box .fl{position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:30px solid #123d34;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))}
.piece{width:150px;height:150px;margin:16px auto 0;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 26px "Bricolage Grotesque",sans-serif;color:#5a4300;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e9b949 55%,#b88a1d);box-shadow:inset 0 0 0 8px rgba(255,255,255,.35),0 8px 20px rgba(0,0,0,.2)}
.piece.tourne{animation:tour .9s ease-in-out}
@keyframes tour{0%{transform:rotateY(0)}100%{transform:rotateY(1800deg)}}
@media (prefers-reduced-motion:reduce){.piece.tourne{animation:none}}
.ss-box{background:var(--pin,#123d34);color:#fff;border-radius:16px;padding:18px 20px;margin:24px 0}
.ss-box h2{color:#fff;margin:0 0 6px}.ss-box a.btn{background:var(--or,#e9b949);color:var(--encre,#14201c)}
"""

ALEA = "function alea(n){var a=new Uint32Array(1),lim=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=lim);return a[0]%n}\nfunction melange(t){t=t.slice();for(var i=t.length-1;i>0;i--){var j=alea(i+1),x=t[i];t[i]=t[j];t[j]=x}return t}\nfunction lignes(id){return document.getElementById(id).value.split(/\\n|,|;/).map(function(s){return s.trim()}).filter(Boolean)}\nfunction trk(k){try{window.qoaqHit&&window.qoaqHit('partage','hasard:'+k)}catch(e){}}\n"

SS = """<div class="ss-box"><h2>Vous organisez des cadeaux pour Noël ?</h2><p>Notre tirage au sort Secret Santa envoie à chacun le prénom de la personne à qui il offre, en secret, par e-mail ou WhatsApp. Gratuit et sans compte.</p><p><a class="btn" href="/generateur-secret-santa/?src=hasard">Faire un tirage Secret Santa</a></p></div>"""

OUTILS = [
dict(slug="roue-aleatoire", title="Roue aléatoire en ligne gratuite : faites tourner la roue",
 desc="Roue aléatoire en ligne gratuite : entrez vos choix, faites tourner la roue et laissez le hasard décider. Prénoms, idées de repas, gages, sans inscription.",
 h1="Roue aléatoire en ligne", intro="Entrez vos choix, un par ligne, puis faites tourner la roue. Le hasard décide pour vous : un prénom, un repas, un gage, une activité. Gratuit, sans inscription, rien n'est enregistré.",
 outil="""<div class="oh"><label for="rv">Vos choix (un par ligne)</label><textarea id="rv">Pizza
Sushi
Burger
Crêpes
Salade
Curry</textarea>
<label class="chk"><input type="checkbox" id="rsup"> Retirer le choix tiré après chaque tour</label>
<div class="roue-box"><div class="fl" aria-hidden="true"></div><canvas id="rc" width="840" height="840" role="img" aria-label="Roue aléatoire"></canvas></div>
<button class="go" id="rgo" type="button">Faire tourner la roue</button>
<p class="res" id="rres" aria-live="polite"></p><p class="hist" id="rhist"></p></div>""",
 js="""var C=["#b3263a","#123d34","#e9b949","#1f6b4f","#d9644a","#2e5a88","#8a3f8f","#5b8c3a"],ang=0,tourne=false,hist=[];
function dessine(){var t=lignes("rv"),c=document.getElementById("rc"),x=c.getContext("2d"),r=c.width/2,n=Math.max(t.length,1);x.clearRect(0,0,c.width,c.height);
for(var i=0;i<n;i++){var a0=ang+i*2*Math.PI/n,a1=a0+2*Math.PI/n;x.beginPath();x.moveTo(r,r);x.arc(r,r,r-6,a0,a1);x.closePath();x.fillStyle=t.length?C[i%C.length]:"#ccc";x.fill();x.strokeStyle="#fff";x.lineWidth=4;x.stroke();
if(t[i]){x.save();x.translate(r,r);x.rotate(a0+Math.PI/n);x.textAlign="right";x.fillStyle=C[i%C.length]=="#e9b949"?"#14201c":"#fff";x.font="bold "+(n>16?22:30)+"px system-ui,sans-serif";var s=t[i].length>18?t[i].slice(0,17)+"…":t[i];x.fillText(s,r-28,10);x.restore()}}
x.beginPath();x.arc(r,r,34,0,2*Math.PI);x.fillStyle="#fff";x.fill()}
document.getElementById("rv").addEventListener("input",dessine);dessine();
document.getElementById("rgo").onclick=function(){var t=lignes("rv");if(t.length<2){document.getElementById("rres").textContent="Ajoutez au moins 2 choix";return}if(tourne)return;tourne=true;this.disabled=true;
var n=t.length,k=alea(n),seg=2*Math.PI/n,cible=-Math.PI/2-(k*seg+seg*(0.2+0.6*alea(1000)/1000)),depart=ang,tours=5+alea(3),d=((cible-depart)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),fin=depart+tours*2*Math.PI+d;
var dur=matchMedia("(prefers-reduced-motion: reduce)").matches?10:4200,t0=performance.now(),b=this;
(function f(now){var p=Math.min((now-t0)/dur,1),e=1-Math.pow(1-p,3);ang=depart+(fin-depart)*e;dessine();if(p<1)requestAnimationFrame(f);else{tourne=false;b.disabled=false;var g=t[k];document.getElementById("rres").innerHTML=g.replace(/[&<>]/g,"")+"<small>a été tiré au sort</small>";hist.unshift(g);document.getElementById("rhist").textContent="Derniers tirages : "+hist.slice(0,6).join(", ");trk("roue");
if(document.getElementById("rsup").checked){var v=t.slice();v.splice(k,1);document.getElementById("rv").value=v.join("\\n");setTimeout(dessine,900)}}})(t0)};""",
 corps="""<h2>Comment utiliser la roue aléatoire ?</h2>
<ol><li>Écrivez vos choix dans la liste, un par ligne (ou séparés par des virgules). La roue se met à jour aussitôt.</li>
<li>Cliquez sur « Faire tourner la roue ». Le choix désigné par la flèche en haut est le gagnant.</li>
<li>Cochez « Retirer le choix tiré » pour enchaîner sans retomber sur le même, par exemple pour fixer l'ordre de passage.</li></ol>
<h2>Le tirage est-il vraiment au hasard ?</h2>
<p>Oui. Le résultat est choisi avant l'animation par le générateur aléatoire de votre navigateur (crypto.getRandomValues), le même que celui utilisé pour la sécurité, puis la roue s'arrête sur ce choix. Chaque case a exactement la même chance. Rien n'est envoyé ni enregistré : vos choix restent sur votre appareil.</p>
<h2>Idées d'utilisation</h2>
<ul><li><strong>En famille</strong> : qui débarrasse la table, quel film ce soir, quel jeu de société.</li>
<li><strong>Entre amis</strong> : gages de soirée, restaurant du vendredi, ordre de passage au karaoké.</li>
<li><strong>En classe ou au travail</strong> : qui présente en premier, désigner un volontaire, tirer un sujet d'exposé.</li>
<li><strong>Pour les fêtes</strong> : tirer l'ordre d'ouverture des cadeaux, ou un thème de Noël avec nos <a href="/theme-secret-santa/">idées de thèmes</a>.</li></ul>
<p>Pour tirer plusieurs gagnants d'une liste ou faire des équipes, utilisez plutôt le <a href="/tirage-au-sort-noms/">tirage au sort de noms</a>.</p>""",
 faq=[("La roue aléatoire est-elle gratuite ?", "Oui, entièrement gratuite et sans inscription. Rien n'est enregistré, vos choix restent dans votre navigateur."),
      ("Combien de choix peut-on mettre sur la roue ?", "Autant que vous voulez. Au-delà d'une vingtaine, le texte devient petit : pour de longues listes, le tirage au sort de noms est plus lisible."),
      ("Peut-on éviter de retomber sur le même choix ?", "Oui, cochez « Retirer le choix tiré après chaque tour » : le gagnant disparaît de la roue avant le tour suivant.")]),

dict(slug="nombre-aleatoire", title="Nombre aléatoire : générateur de nombres au hasard gratuit",
 desc="Générateur de nombre aléatoire gratuit : choisissez un minimum et un maximum, tirez un ou plusieurs nombres au hasard, avec ou sans doublons. Idéal pour loto, jeux et concours.",
 h1="Générateur de nombre aléatoire", intro="Choisissez l'intervalle et combien de nombres vous voulez : le générateur tire au hasard, avec ou sans doublons. Pratique pour un jeu, un concours, une tombola ou un numéro gagnant.",
 outil="""<div class="oh"><div class="ligne"><div><label for="nmin">Minimum</label><input type="number" id="nmin" value="1" inputmode="numeric"></div><div><label for="nmax">Maximum</label><input type="number" id="nmax" value="100" inputmode="numeric"></div><div><label for="nnb">Combien de nombres</label><input type="number" id="nnb" value="1" min="1" max="1000" inputmode="numeric"></div></div>
<label class="chk"><input type="checkbox" id="nuniq" checked> Sans doublons</label><label class="chk"><input type="checkbox" id="ntri"> Trier du plus petit au plus grand</label>
<button class="go" id="ngo" type="button">Tirer au sort</button><p class="res" id="nres" aria-live="polite"></p><p class="hist" id="nhist"></p></div>""",
 js="""document.getElementById("ngo").onclick=function(){var a=parseInt(document.getElementById("nmin").value,10),b=parseInt(document.getElementById("nmax").value,10),k=parseInt(document.getElementById("nnb").value,10)||1,u=document.getElementById("nuniq").checked,r=document.getElementById("nres");
if(isNaN(a)||isNaN(b)){r.textContent="Indiquez un minimum et un maximum";return}if(a>b){var x=a;a=b;b=x}var n=b-a+1;k=Math.min(Math.max(k,1),1000);
if(u&&k>n){r.innerHTML="Impossible<small>Il n'y a que "+n+" nombres entre "+a+" et "+b+"</small>";return}var out=[];
if(u){var s={};while(out.length<k){var v=a+alea(n);if(!s[v]){s[v]=1;out.push(v)}}}else{for(var i=0;i<k;i++)out.push(a+alea(n))}
if(document.getElementById("ntri").checked)out.sort(function(p,q){return p-q});r.innerHTML=out.join(", ")+"<small>"+(k>1?k+" nombres tirés":"tiré")+" entre "+a+" et "+b+"</small>";trk("nombre")};""",
 corps="""<h2>Comment tirer un nombre au hasard ?</h2>
<ol><li>Indiquez le plus petit et le plus grand nombre possibles (par exemple de 1 à 100).</li>
<li>Choisissez combien de nombres tirer. Gardez « Sans doublons » coché si un même nombre ne doit pas sortir deux fois, comme au loto.</li>
<li>Cliquez sur « Tirer au sort ». Vous pouvez recommencer autant de fois que nécessaire.</li></ol>
<h2>Exemples d'utilisation</h2>
<table><thead><tr><th>Besoin</th><th>Réglage</th></tr></thead><tbody>
<tr><td>Lancer un dé</td><td>de 1 à 6, 1 nombre</td></tr>
<tr><td>Numéro gagnant d'une tombola de 250 tickets</td><td>de 1 à 250, 1 nombre</td></tr>
<tr><td>Grille de loto (5 numéros sur 49)</td><td>de 1 à 49, 5 nombres, sans doublons, triés</td></tr>
<tr><td>Ordre de passage de 12 élèves</td><td>de 1 à 12, 12 nombres, sans doublons</td></tr>
</tbody></table>
<h2>Le hasard est-il fiable ?</h2>
<p>Le générateur utilise crypto.getRandomValues, la source aléatoire de votre navigateur prévue pour la sécurité, et une méthode qui donne à chaque nombre exactement la même chance. Rien n'est envoyé : le tirage se fait sur votre appareil. Pour un concours officiel avec un enjeu important, faites constater le tirage par une personne extérieure ou un huissier.</p>
<p>Pour tirer des prénoms plutôt que des numéros, utilisez le <a href="/tirage-au-sort-noms/">tirage au sort de noms</a>.</p>""",
 faq=[("Comment tirer un nombre aléatoire entre 1 et 10 ?", "Mettez 1 en minimum, 10 en maximum, 1 nombre, puis cliquez sur « Tirer au sort ». Chaque nombre de 1 à 10 a la même chance de sortir."),
      ("Peut-on tirer plusieurs nombres sans doublons ?", "Oui, indiquez combien de nombres vous voulez et gardez la case « Sans doublons » cochée, jusqu'à 1 000 nombres d'un coup."),
      ("Le tirage est-il enregistré ?", "Non, tout se passe dans votre navigateur. Faites une capture d'écran si vous devez garder une trace.")]),

dict(slug="tirage-au-sort-noms", title="Tirage au sort de noms en ligne : gagnants et équipes",
 desc="Tirage au sort de noms en ligne gratuit : collez une liste de prénoms, tirez un ou plusieurs gagnants, ou formez des équipes aléatoires. Concours, classe, sport, jeux.",
 h1="Tirage au sort de noms et d'équipes", intro="Collez une liste de prénoms, puis tirez un ou plusieurs gagnants, ou répartissez tout le monde en équipes au hasard. Gratuit, sans inscription, rien n'est enregistré.",
 outil="""<div class="oh"><label for="tv">La liste (un nom par ligne)</label><textarea id="tv">Alice
Bastien
Chloé
David
Emma
Farid
Gabrielle
Hugo</textarea>
<div class="ligne"><div><label for="tmode">Je veux</label><select id="tmode" style="width:100%;font:16px system-ui,sans-serif;padding:10px;border:1px solid #c9d6d0;border-radius:10px"><option value="g">tirer des gagnants</option><option value="e">faire des équipes</option><option value="o">un ordre de passage</option></select></div><div><label for="tnb" id="tlab">Nombre de gagnants</label><input type="number" id="tnb" value="1" min="1" inputmode="numeric"></div></div>
<button class="go" id="tgo" type="button">Tirer au sort</button><div id="tres" aria-live="polite"></div></div>""",
 js="""var tm=document.getElementById("tmode");tm.onchange=function(){document.getElementById("tlab").textContent=tm.value=="e"?"Nombre d'équipes":tm.value=="g"?"Nombre de gagnants":"(toute la liste)";document.getElementById("tnb").disabled=tm.value=="o";document.getElementById("tnb").value=tm.value=="e"?2:1};
function esc(s){return s.replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
document.getElementById("tgo").onclick=function(){var t=lignes("tv"),k=parseInt(document.getElementById("tnb").value,10)||1,o=document.getElementById("tres");if(t.length<2){o.innerHTML='<p class="res">Ajoutez au moins 2 noms</p>';return}
var m=melange(t);if(tm.value=="g"){k=Math.min(k,t.length);o.innerHTML='<p class="res">'+m.slice(0,k).map(esc).join(", ")+"<small>"+(k>1?k+" gagnants tirés":"gagnant tiré")+" parmi "+t.length+"</small></p>"}
else if(tm.value=="o"){o.innerHTML='<ol style="font-size:18px;margin:14px 0 0">'+m.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+"</ol>"}
else{k=Math.min(Math.max(k,2),t.length);var eq=[];for(var i=0;i<k;i++)eq.push([]);m.forEach(function(x,i){eq[i%k].push(x)});o.innerHTML='<div class="eq">'+eq.map(function(e,i){return"<div><b>Équipe "+(i+1)+"</b>"+e.map(esc).join("<br>")+"</div>"}).join("")+"</div>"}trk("noms-"+tm.value)};""",
 corps="""<h2>Trois façons de tirer au sort</h2>
<ul><li><strong>Tirer des gagnants</strong> : pour un concours, une tombola entre amis, désigner un volontaire. Indiquez combien de gagnants, chaque nom ne peut sortir qu'une fois.</li>
<li><strong>Faire des équipes</strong> : pour un match, un jeu, un travail de groupe. Les noms sont mélangés puis répartis de façon équilibrée : les équipes ont toutes le même nombre de joueurs, à une personne près.</li>
<li><strong>Un ordre de passage</strong> : toute la liste est remise dans un ordre au hasard, pratique pour des exposés ou un tournoi.</li></ul>
<h2>Comment faire un concours équitable ?</h2>
<p>Annoncez les règles avant le tirage (date, nombre de gagnants, qui peut participer), retirez les doublons de la liste, puis tirez devant les participants ou en direct. Le tirage utilise le générateur aléatoire sécurisé de votre navigateur et donne à chaque nom la même chance. Pour un jeu concours avec obligation d'achat ou un lot de valeur, renseignez-vous sur les règles des jeux concours, qui peuvent imposer un règlement.</p>
<h2>Et pour un échange de cadeaux ?</h2>
<p>Ce tirage montre tous les résultats à l'écran. Pour un Secret Santa, où chacun doit découvrir en secret à qui il offre, utilisez plutôt notre <a href="/generateur-secret-santa/">générateur de Secret Santa</a> : chacun reçoit son résultat en privé, et l'organisateur peut jouer aussi.</p>""",
 faq=[("Comment faire des équipes au hasard ?", "Collez la liste des prénoms, choisissez « faire des équipes », indiquez le nombre d'équipes et cliquez sur « Tirer au sort ». Les équipes ont le même nombre de joueurs, à une personne près."),
      ("Un nom peut-il être tiré deux fois ?", "Non, chaque nom de la liste ne sort qu'une fois. Si un nom apparaît deux fois dans la liste, il a deux chances : retirez les doublons avant."),
      ("Peut-on faire un Secret Santa avec cet outil ?", "Ce tirage affiche tous les résultats à l'écran. Pour garder le secret, utilisez le générateur de Secret Santa du site, qui envoie à chacun son résultat en privé.")]),

dict(slug="pile-ou-face", title="Pile ou face en ligne : lancer une pièce au hasard",
 desc="Pile ou face en ligne gratuit : lancez une pièce virtuelle d'un clic, avec un vrai tirage au hasard et le compte des résultats. Pour trancher un choix en une seconde.",
 h1="Pile ou face en ligne", intro="Une décision à prendre à deux ? Lancez la pièce : pile ou face, une chance sur deux, en un clic. Le compteur garde la trace des lancers.",
 outil="""<div class="oh"><div class="piece" id="pp" aria-hidden="true">?</div><button class="go" id="pgo" type="button">Lancer la pièce</button><p class="res" id="pres" aria-live="polite"></p><p class="hist" id="phist"></p></div>""",
 js="""var np=0,nf=0;document.getElementById("pgo").onclick=function(){var p=document.getElementById("pp"),b=this,r=alea(2)?"Pile":"Face";b.disabled=true;p.classList.remove("tourne");void p.offsetWidth;p.classList.add("tourne");p.textContent="";
setTimeout(function(){p.textContent=r;document.getElementById("pres").textContent=r;if(r=="Pile")np++;else nf++;document.getElementById("phist").textContent=(np+nf)+" lancers : "+np+" pile, "+nf+" face";b.disabled=false;trk("piece")},matchMedia("(prefers-reduced-motion: reduce)").matches?50:900)};""",
 corps="""<h2>Pile ou face, comment ça marche ?</h2>
<p>Cliquez sur « Lancer la pièce » : le résultat est tiré par le générateur aléatoire de votre navigateur, avec exactement une chance sur deux pour pile et pour face. Le compteur affiche le nombre de lancers depuis l'ouverture de la page.</p>
<h2>Pourquoi le compteur n'est-il pas à 50/50 ?</h2>
<p>Sur quelques lancers, il est normal d'avoir des séries : 4 piles de suite arrivent environ une fois sur 16. Plus vous lancez, plus la proportion se rapproche de la moitié. C'est la loi des grands nombres, et c'est justement le signe d'un vrai hasard.</p>
<h2>Idées d'utilisation</h2>
<ul><li>Décider qui commence une partie, qui choisit le film, qui fait la vaisselle.</li>
<li>Trancher entre deux options quand on hésite vraiment : le résultat vous fait souvent comprendre ce que vous espériez.</li>
<li>Pour plus de deux choix, faites tourner la <a href="/roue-aleatoire/">roue aléatoire</a>.</li></ul>""",
 faq=[("Le pile ou face en ligne est-il équitable ?", "Oui, chaque lancer a exactement une chance sur deux de donner pile ou face, grâce au générateur aléatoire sécurisé du navigateur."),
      ("Pourquoi ai-je eu plusieurs fois le même résultat de suite ?", "C'est normal avec le hasard : 3 ou 4 résultats identiques de suite arrivent régulièrement. Sur beaucoup de lancers, on se rapproche de 50 % chacun."),
      ("Et pour choisir entre plus de deux options ?", "Utilisez la roue aléatoire : entrez vos choix et faites-la tourner.")]),
]
