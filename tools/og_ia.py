# Image de partage dédiée de l'assistant cadeaux IA (og/trouver-un-cadeau.jpg). Usage : python3 tools/og_ia.py
import os, sys, io
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
import base64
def f64(n): return base64.b64encode(open(os.path.join(HERE, 'fonts', n), 'rb').read()).decode()
FONTS = f"""@font-face{{font-family:B;font-weight:800;src:url(data:font/woff2;base64,{f64('bricolage-grotesque-latin-800-normal.woff2')}) format('woff2')}}
@font-face{{font-family:A;font-weight:400;src:url(data:font/woff2;base64,{f64('atkinson-hyperlegible-latin-400-normal.woff2')}) format('woff2')}}
@font-face{{font-family:A;font-weight:700;src:url(data:font/woff2;base64,{f64('atkinson-hyperlegible-latin-700-normal.woff2')}) format('woff2')}}"""
ICON = 'data:image/svg+xml;base64,' + base64.b64encode(open(os.path.join(ROOT, 'assets', 'favicon.svg')).read().encode()).decode()
from playwright.sync_api import sync_playwright
from PIL import Image
CARTES = [("Coffret de thés bio", "Pour ses pauses, elle adore le thé", "🍵", -5, 0),
          ("Tapis de yoga liège", "Doux, antidérapant, joli", "🧘", 3, 1),
          ("Carnet de gratitude", "Un petit rituel du soir", "📓", -2, 2)]
cards = "".join(f'<div class="card" style="transform:rotate({r}deg);top:{70+i*150}px;left:{i*34}px"><div class="em">{e}</div><div><b>{t}</b><span>{s}</span><i>Voir les prix</i></div></div>' for t, s, e, r, i in CARTES)
H = f"""<!doctype html><html><head><meta charset="utf-8"><style>{FONTS}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;background:radial-gradient(120% 120% at 85% 10%,#1f5a4c 0,#123d34 55%,#0d2f28 100%);color:#fff;font-family:A;position:relative;overflow:hidden}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(233,185,73,.18) 2px,transparent 2.5px);background-size:38px 38px;mask:linear-gradient(90deg,transparent 40%,#000 100%)}}
.c{{position:absolute;left:70px;top:62px;width:560px;bottom:56px;display:flex;flex-direction:column}}
.k{{display:inline-flex;align-self:flex-start;gap:10px;font:700 24px A;color:#123d34;background:#e9b949;border-radius:999px;padding:8px 20px;margin-bottom:22px}}
h1{{font:800 64px/1.02 B;letter-spacing:-.015em}}
h1 em{{font-style:normal;color:#f3d27a}}
p{{font:400 27px/1.35 A;color:#d6e4de;margin-top:20px}}
.chips{{display:flex;gap:10px;margin-top:26px;flex-wrap:wrap}}
.chips span{{font:700 21px A;border:2px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 16px;color:#e8f1ed}}
.pied{{margin-top:auto;display:flex;align-items:center;gap:14px;font:700 27px A}}
.pied img{{width:50px;height:50px}} .pied span{{color:#9fc0b4;font-weight:400}}
.stack{{position:absolute;left:660px;top:0;width:520px;height:630px}}
.card{{position:absolute;width:450px;background:#fff;color:#172033;border-radius:22px;padding:20px 22px;display:flex;gap:18px;align-items:center;box-shadow:0 20px 50px rgba(0,0,0,.35)}}
.card .em{{font-size:54px;width:84px;height:84px;border-radius:18px;background:#fdf6e3;display:grid;place-items:center;flex:none}}
.card b{{display:block;font:800 28px/1.1 B}}
.card span{{display:block;font:400 19px A;color:#5b6b66;margin:5px 0 10px}}
.card i{{font:700 17px A;font-style:normal;color:#fff;background:#b8344a;border-radius:999px;padding:6px 14px}}
.spark{{position:absolute;color:#f3d27a;font:800 60px B}}
</style></head><body><div class="dots"></div>
<div class="c"><div class="k">✨ Assistant cadeaux gratuit</div><h1>Pas d'idée de cadeau&nbsp;? <em>L'IA trouve.</em></h1>
<p>Décrivez la personne, 6 idées sur mesure en 30 secondes.</p>
<div class="chips"><span>De 5 à 100 €</span><span>Sans compte</span><span>Gratuit</span></div>
<div class="pied"><img src="{ICON}"> Qui offre à qui <span>qui-offre-a-qui.fr</span></div></div>
<div class="stack">{cards}<div class="spark" style="left:470px;top:28px">✦</div><div class="spark" style="left:20px;top:540px;font-size:40px">✦</div></div>
</body></html>"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.set_content(H); pg.wait_for_timeout(400)
    png = pg.screenshot(); b.close()
im = Image.open(io.BytesIO(png)).convert("RGB")
im.save(os.path.join(ROOT, 'og', 'trouver-un-cadeau.jpg'), quality=88, optimize=True, progressive=True)
print("ok")
