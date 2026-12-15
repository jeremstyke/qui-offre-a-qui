# Recherche de cadeaux avec filtres (15 déc 2026, Jeremy : « comme Drawnames »).
# Toutes les idées des guides (cartes idee()), filtrées par personne, budget et passion, sans rechargement.
import re, json, html

PASSIONS = [
    ("cuisine", "🍳 Cuisine et gourmand", r"cuisin|gourmand|chocolat|th[ée]\b|caf[ée]|[ée]pice|vin\b|ap[ée]ro|recette|p[âa]tiss|biscuit|miel|confiture|fromage|barbecue|cocktail"),
    ("sport", "🏃 Sport", r"sport|yoga|running|course|fitness|randonn|v[ée]lo|muscu|natation|gourde|tapis|halt[èe]re|foot|ski|montre connect"),
    ("tech", "🎧 Tech et geek", r"tech|[ée]couteur|enceinte|chargeur|usb|bluetooth|gadget|geek|jeu vid[ée]o|manette|console|lampe connect|batterie|cam[ée]ra"),
    ("jeux", "🎲 Jeux", r"jeu |jeux|puzzle|cartes|soci[ée]t[ée]|escape|quiz|d[ée]s\b"),
    ("lecture", "📚 Lecture et papeterie", r"livre|lecture|carnet|bd\b|roman|agenda|papeterie|stylo|journal|liseuse"),
    ("bienetre", "🛁 Bien-être et cocooning", r"bien-[êe]tre|massage|spa|soin|bain|cocooning|bougie|plaid|chaussons|peignoir|relax|diffuseur|tisane"),
    ("deco", "🪴 Maison et déco", r"d[ée]co|maison|plante|cadre|vase|coussin|mug|tasse|lampe|photo|affiche"),
    ("creatif", "🎨 Créatif et DIY", r"dessin|diy|cr[ée]atif|tricot|peinture|kit |broderie|poterie|origami|coloriage|loisirs cr"),
    ("pleinair", "🌿 Plein air et voyage", r"voyage|camping|plein air|pique-nique|jardin|nature|randonn|valise|trousse de toilette"),
    ("drole", "😂 Drôle et original", r"dr[ôo]le|rigolo|humour|insolite|original|d[ée]cal[ée]|g[ée]nial|blague|fun"),
]
POUR = [("tous", "Tout le monde"), ("femme", "Femme"), ("homme", "Homme"), ("ado", "Ado"), ("enfant", "Enfant"), ("collegue", "Collègue")]
BUDGETS = [(0, "Tous"), (10, "10 €"), (20, "20 €"), (30, "30 €"), (50, "50 €"), (100, "100 €")]


def _txt(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def _pour(slug, head):
    s = (slug + " " + head).lower()
    out = set()
    if re.search(r"femme|maman|m[èe]re|elle\b|copine|s(oe|œ)ur", s): out.add("femme")
    if re.search(r"homme|papa|p[èe]re\b|lui\b|copain|fr[èe]re", s): out.add("homme")
    if re.search(r"\bado|12-14|15-17|lyc[ée]|coll[èe]gien", s): out.add("ado")
    if re.search(r"enfant|classe|[ée]cole|maternelle", s): out.add("enfant")
    if re.search(r"coll[èe]gue|bureau|travail", s): out.add("collegue")
    return sorted(out)


def _budget(slug, head):
    m = re.match(r"idee-cadeau-(\d+)-euros", slug)
    if m: return int(m.group(1))
    h = head.lower()
    if "€" in h or "euro" in h:
        n = [int(x) for x in re.findall(r"(\d+)\s*(?:€|euro)", h)]
        if "plus de" in h and n: return 999
        if n: return max(n)
    return 0


def collecter(PAGES):
    vus, out = set(), []
    for p in PAGES:
        body, slug = p.get("body", ""), p["slug"]
        head = ""
        for m in re.finditer(r'<h[23][^>]*>(.*?)</h[23]>|<div class="idee"><b>(.*?)</b><span>(.*?)</span><a class="btn s petit" href="\{AMZ:([^}]+)\}"', body, re.S):
            if m.group(1) is not None:
                head = _txt(m.group(1)); continue
            titre, texte, kw = _txt(m.group(2)), _txt(m.group(3)), m.group(4).strip()
            k = kw.lower()
            if k in vus or re.search(r'\bcode\b|%|livraison offerte', texte, re.I): continue
            vus.add(k)
            blob = (titre + " " + texte + " " + kw + " " + head).lower()
            tags = [c for c, _, rx in PASSIONS if re.search(rx, blob)]
            out.append({"t": titre, "d": texte, "k": kw, "b": _budget(slug, head), "p": _pour(slug, head), "g": tags, "s": slug})
    return out


def CHIPS(nom, items):
    return '<div class="rc-chips" data-nom="' + nom + '">' + ''.join(f'<button type="button" class="rc-chip{" on" if i == 0 else ""}" data-v="{v}">{l}</button>' for i, (v, l) in enumerate(items)) + '</div>'


TITRE = "Recherche de cadeaux : idées par budget, personne et passion"
DESC = "Trouvez une idée de cadeau en 3 clics : filtrez par personne (femme, homme, ado, enfant, collègue), par budget de 10 à 100 € et par passion. Gratuit."


def corps(items, tag):
    data = json.dumps(items, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    pas = [("", "Toutes")] + [(c, l) for c, l, _ in PASSIONS]
    return '''<header class="hero"><div class="ruban" aria-hidden="true"></div><div class="wrap"><h1>Recherche de cadeaux</h1><p>Choisissez pour qui, votre budget et ce que la personne aime : on vous montre les idées qui collent.</p></div></header>
<main class="wrap">
<section class="carte rc-f">
<p class="rc-l">Pour qui ?</p>''' + CHIPS("pour", POUR) + '''
<p class="rc-l">Budget maximum</p>''' + CHIPS("b", BUDGETS) + '''
<p class="rc-l">Ce qu'elle aime</p>''' + CHIPS("g", pas) + '''
</section>
<p class="rc-n" id="rc-n" role="status"></p>
<div class="rc-g" id="rc-g"></div>
<p style="text-align:center"><button class="btn s" id="rc-plus" type="button" style="width:auto">Voir plus d'idées</button></p>
<a class="ia-pub" href="/trouver-un-cadeau/"><span class="ia-ic" aria-hidden="true">✨</span><span><b>Rien ne colle ?</b><small>Décrivez la personne : l'assistant cadeaux IA vous propose 6 idées sur mesure dans votre budget.</small></span><span class="ia-go">Essayer</span></a>
<p class="note">Les boutons mènent à une recherche sur Amazon : liens affiliés, le site touche une petite commission, sans surcoût pour vous. Les prix changent : vérifiez-les avant d'acheter.</p>
</main>
<script>(function(){var D=''' + data + ''',TAG="''' + tag + '''",E={'''.replace("{TAG}", tag) + ",".join(f'"{c}":"{l.split(" ")[0]}"' for c, l, _ in PASSIONS) + '''},F={pour:"tous",b:0,g:""},N=24,$=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function ok(x){if(F.pour!=="tous"&&x.p.length&&x.p.indexOf(F.pour)<0)return false;if(F.pour!=="tous"&&!x.p.length&&F.pour==="enfant")return false;if(F.b){if(!x.b||x.b>F.b)return false}if(F.g&&x.g.indexOf(F.g)<0)return false;return true}
function score(x){var s=0;if(F.pour!=="tous"&&x.p.indexOf(F.pour)>=0)s+=2;if(F.b&&x.b===F.b)s+=1;return s}
function aff(){var L=D.filter(ok);if(F.pour!=="tous"||F.b)L.sort(function(a,c){return score(c)-score(a)});$("rc-n").textContent=L.length?L.length+" idée"+(L.length>1?"s":"")+" de cadeau":"Aucune idée avec ces filtres. Essayez un budget plus large ou une autre passion.";
$("rc-g").innerHTML=L.slice(0,N).map(function(x){var ic=x.g.length?E[x.g[0]]:"🎁";return'<div class="rc-c"><span class="rc-i" aria-hidden="true">'+ic+'</span><b>'+esc(x.t)+'</b><span>'+esc(x.d)+'</span>'+(x.b&&x.b<999?'<small>Jusqu\\'à '+x.b+' €</small>':'')+'<a class="btn p petit" target="_blank" rel="sponsored nofollow noopener" data-k="'+esc(x.k)+'" href="https://www.amazon.fr/s?k='+encodeURIComponent(x.k)+'&tag='+TAG+'">Voir sur Amazon</a></div>'}).join("");$("rc-plus").style.display=L.length>N?"":"none"}
Array.prototype.forEach.call(document.querySelectorAll(".rc-chips"),function(g){g.addEventListener("click",function(e){var b=e.target.closest(".rc-chip");if(!b)return;Array.prototype.forEach.call(g.children,function(c){c.classList.remove("on")});b.classList.add("on");var n=g.dataset.nom,v=b.dataset.v;F[n]=n==="b"?+v:v;N=24;aff();try{window.qoaqHit&&window.qoaqHit("filtre",n+":"+v)}catch(x){}})});
$("rc-plus").onclick=function(){N+=24;aff()};
$("rc-g").addEventListener("click",function(e){var a=e.target.closest("a[data-k]");if(a)try{window.qoaqHit&&window.qoaqHit("amz",a.dataset.k)}catch(x){}});
try{var q=new URLSearchParams(location.search),bq=+q.get("b"),pq=q.get("pour");if(bq){var best=0;[10,20,30,50,100].forEach(function(v){if(!best&&v>=bq)best=v});F.b=best||100;Array.prototype.forEach.call(document.querySelectorAll('[data-nom="b"] .rc-chip'),function(c){c.classList.toggle("on",+c.dataset.v===F.b)})}if(pq){F.pour=pq;Array.prototype.forEach.call(document.querySelectorAll('[data-nom="pour"] .rc-chip'),function(c){c.classList.toggle("on",c.dataset.v===pq)})}}catch(e){}
aff()})();</script>'''


CSS = '''<style>.rc-f{padding:16px}.rc-l{font-weight:700;margin:12px 0 6px}.rc-l:first-child{margin-top:0}
.rc-chips{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.rc-chips::-webkit-scrollbar{display:none}
.rc-chip{flex:0 0 auto;font:inherit;font-size:15px;padding:8px 13px;border-radius:999px;border:1px solid var(--ligne);background:#fff;color:var(--encre);cursor:pointer;white-space:nowrap}
.rc-chip.on{background:var(--pin);border-color:var(--pin);color:#fff}
.rc-n{font-weight:700;margin:16px 2px 8px}
.rc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.rc-c{background:#fff;border:1px solid var(--ligne);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px}
.rc-i{font-size:28px;line-height:1}.rc-c b{font-size:15px;line-height:1.3}.rc-c span:not(.rc-i){color:var(--gris);font-size:13px;line-height:1.4;flex:1}.rc-c small{color:#b8344a;font-weight:700;font-size:12px}
.rc-c a.btn{margin-top:4px;text-align:center;font-size:14px;padding:9px 8px}
</style>'''
