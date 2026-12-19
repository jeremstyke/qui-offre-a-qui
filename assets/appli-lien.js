/* 19 déc 2026 (Jeremy) : sur iPhone, quand on ouvre un lien reçu (résultat de tirage, liste d'envies),
   on propose de l'ouvrir dans l'appli Qui offre à qui, ou de continuer sur le site. */
(function(){
  if(!/iPhone|iPod/.test(navigator.userAgent||""))return;
  var h=location.hash||"";if(!/^#(r|l)=/.test(h))return;
  if(/^\/liste-de-voeux-en-famille\/|^\/qui-apporte-quoi\//.test(location.pathname))return;
  try{if(sessionStorage.getItem("qoaq_bandeau")==="1")return}catch(e){}
  var STORE="https://apps.apple.com/fr/app/id6846871174";
  var b=document.createElement("div");b.id="appli-bandeau";
  b.innerHTML='<style>#appli-bandeau{position:fixed;left:8px;right:8px;top:8px;z-index:9999;background:#123d34;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.25);font:15px/1.35 system-ui,-apple-system,sans-serif}#appli-bandeau b{display:block;margin:0 0 8px}#appli-bandeau .ab-l{display:flex;gap:8px}#appli-bandeau a,#appli-bandeau button{flex:1;text-align:center;border-radius:10px;padding:10px 8px;font-weight:700;font-size:15px;text-decoration:none;border:0;cursor:pointer}#appli-bandeau a{background:#e9b949;color:#123d34}#appli-bandeau button{background:rgba(255,255,255,.15);color:#fff}</style>'
    +'<b>📱 Ouvrir dans l\'appli Qui offre à qui ?</b><div class="ab-l"><a id="ab-app" href="#">Ouvrir dans l\'appli</a><button type="button" id="ab-site">Continuer sur le site</button></div>';
  function fermer(){try{sessionStorage.setItem("qoaq_bandeau","1")}catch(e){}b.remove()}
  function go(){document.body.appendChild(b);
    document.getElementById("ab-site").onclick=fermer;
    document.getElementById("ab-app").onclick=function(e){e.preventDefault();try{window.qoaqHit&&window.qoaqHit("appli","bandeau")}catch(x){}
      var t=Date.now(),parti=false;document.addEventListener("visibilitychange",function(){if(document.hidden)parti=true},{once:true});
      location.href="quioffreaqui://ouvrir?u="+encodeURIComponent(location.href);
      setTimeout(function(){if(!parti&&!document.hidden&&Date.now()-t<3000)location.href=STORE},1600);fermer()};}
  if(document.body)go();else document.addEventListener("DOMContentLoaded",go);
})();
