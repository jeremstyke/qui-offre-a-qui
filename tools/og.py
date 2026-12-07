# Génère le favicon (PNG, ICO, apple-touch) et une image de partage 1200x630 par page (og/<slug>.png).
# Usage : python3 tools/og.py   (nécessite playwright + chromium). Les images existantes sont régénérées.
import os, sys, base64, html, io
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, 'src'))
from pages import PAGES
from pages_noel import PAGES_NOEL
from pages_budget import PAGES_BUDGET
from pages_mots import PAGES_MOTS
from playwright.sync_api import sync_playwright
from PIL import Image
PAGES = PAGES + PAGES_NOEL + PAGES_BUDGET + PAGES_MOTS
def f64(n): return base64.b64encode(open(os.path.join(HERE, 'fonts', n), 'rb').read()).decode()
SVG = open(os.path.join(ROOT, 'assets', 'favicon.svg')).read()
FONTS = f"""@font-face{{font-family:B;font-weight:800;src:url(data:font/woff2;base64,{f64('bricolage-grotesque-latin-800-normal.woff2')}) format('woff2')}}
@font-face{{font-family:A;font-weight:400;src:url(data:font/woff2;base64,{f64('atkinson-hyperlegible-latin-400-normal.woff2')}) format('woff2')}}
@font-face{{font-family:A;font-weight:700;src:url(data:font/woff2;base64,{f64('atkinson-hyperlegible-latin-700-normal.woff2')}) format('woff2')}}"""
ICON = 'data:image/svg+xml;base64,' + base64.b64encode(SVG.encode()).decode()

def page(kicker, titre, sous, gros=None):
    big = f'<div class="gros">{html.escape(gros)}</div>' if gros else ''
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{FONTS}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;background:#123d34;color:#fff;font-family:A;position:relative;overflow:hidden}}
.ruban{{position:absolute;right:-70px;top:-20px;bottom:-20px;width:230px;background:#b8344a;transform:skewX(-12deg)}}
.ruban:after{{content:"";position:absolute;left:92px;top:0;bottom:0;width:26px;background:#e9b949}}
.noeud{{position:absolute;right:58px;top:46px;width:150px}}
.c{{position:absolute;left:72px;top:64px;right:{470 if gros else 300}px;bottom:60px;display:flex;flex-direction:column}}
.k{{font:700 26px A;color:#e9b949;margin-bottom:18px}}
h1{{font:800 {64 if len(titre) < 48 else 56}px/1.04 B;letter-spacing:-.01em;text-wrap:balance}}
p{{font:400 28px/1.35 A;color:#d6e4de;margin-top:22px;max-width:760px}}
.pied{{margin-top:auto;display:flex;align-items:center;gap:16px;font:700 28px A}}
.pied img{{width:54px;height:54px}}
.pied span{{color:#9fc0b4;font-weight:400;margin-left:6px}}
.pills{{display:flex;gap:12px;margin-top:34px;flex-wrap:wrap}}
.pills span{{font:700 24px A;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.16);border-radius:999px;padding:9px 20px}}
.gros{{position:absolute;right:280px;top:200px;font:800 190px/1 B;color:#e9b949;letter-spacing:-.03em}}
</style></head><body><div class="ruban"></div>
<svg class="noeud" viewBox="0 0 150 90"><path d="M75 80C62 50 22 30 12 52 4 70 40 82 75 80zm0 0c13-30 53-50 63-28 8 18-28 30-63 28z" fill="#e9b949"/><circle cx="75" cy="78" r="11" fill="#f3d27a"/></svg>
<div class="c"><div class="k">{html.escape(kicker)}</div><h1>{html.escape(titre).replace(' €', '&nbsp;€').replace(' ?', '&nbsp;?').replace(' :', '&nbsp;:')}</h1><p>{html.escape(sous).replace(' :', '&nbsp;:').replace(' ?', '&nbsp;?').replace('e-mail', 'e&#8209;mail')}</p><div class="pills"><span>Gratuit</span><span>Sans compte</span><span>2 minutes</span></div>
<div class="pied"><img src="{ICON}">Qui offre à qui<span>qui-offre-a-qui.fr</span></div></div>{big}</body></html>"""


PHOTOS = os.path.join(ROOT, 'assets', 'photos')
def photo_de(slug):
    f = os.path.join(PHOTOS, slug + '.jpg')
    return f if os.path.exists(f) else None

def page_photo(kicker, titre, sous, photo, gros=None):
    b64 = base64.b64encode(open(photo, 'rb').read()).decode()
    big = f'<div class="gros">{html.escape(gros)}</div>' if gros else ''
    t = html.escape(titre).replace(' €', '&nbsp;€').replace(' ?', '&nbsp;?').replace(' :', '&nbsp;:')
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{FONTS}
*{{margin:0;box-sizing:border-box}}
body{{width:1200px;height:630px;font-family:A;position:relative;overflow:hidden;background:#123d34}}
.ph{{position:absolute;inset:0;background:url(data:image/jpeg;base64,{b64}) center/cover no-repeat}}
.voile{{position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,48,41,.94) 0%,rgba(14,48,41,.86) 42%,rgba(14,48,41,.25) 72%,rgba(14,48,41,0) 100%)}}
.c{{position:absolute;left:64px;top:58px;width:640px;bottom:54px;display:flex;flex-direction:column;color:#fff}}
.k{{font:700 25px A;color:#e9b949;margin-bottom:16px}}
h1{{font:800 {62 if len(titre) < 44 else 54}px/1.05 B;letter-spacing:-.01em;text-wrap:balance;text-shadow:0 2px 18px rgba(0,0,0,.25)}}
p{{font:400 27px/1.35 A;color:#e3eee9;margin-top:20px}}
.pied{{margin-top:auto;display:flex;align-items:center;gap:14px;font:700 27px A}}
.pied img{{width:52px;height:52px}}
.pied span{{color:#b9d3c9;font-weight:400;margin-left:4px}}
.gros{{position:absolute;right:46px;bottom:40px;font:800 120px/1 B;color:#fff;background:#b8344a;border-radius:26px;padding:18px 30px;box-shadow:0 10px 40px rgba(0,0,0,.3)}}
.bande{{position:absolute;left:0;top:0;bottom:0;width:12px;background:#b8344a}}.bande:after{{content:"";position:absolute;left:0;right:0;top:0;height:100%;background:linear-gradient(#e9b949,#e9b949) 0 50%/100% 60px no-repeat}}
</style></head><body><div class="ph"></div><div class="voile"></div><div class="bande"></div>
<div class="c"><div class="k">{html.escape(kicker)}</div><h1>{t}</h1><p>{html.escape(sous).replace(' :', '&nbsp;:').replace(' ?', '&nbsp;?').replace('e-mail', 'e&#8209;mail')}</p>
<div class="pied"><img src="{ICON}">Qui offre à qui<span>qui-offre-a-qui.fr</span></div></div>{big}</body></html>"""

def image_article(slug):
    """Photo recadrée 1200x675 en WebP pour le haut du guide : /img/<slug>.webp"""
    f = photo_de(slug)
    if not f: return
    im = Image.open(f).convert('RGB'); W, H = 1200, 675
    r = max(W / im.width, H / im.height); im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x = (im.width - W) // 2; y = (im.height - H) // 2
    os.makedirs(os.path.join(ROOT, 'img'), exist_ok=True)
    im.crop((x, y, x + W, y + H)).save(os.path.join(ROOT, 'img', slug + '.webp'), 'WEBP', quality=78, method=6)

def main():
    os.makedirs(os.path.join(ROOT, 'og'), exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
        def shot(htmls, out):
            pg.set_content(htmls); pg.wait_for_timeout(150); pg.screenshot(path=out)
        def carte(slug, kicker, titre, sous, out_png, gros=None):
            # Avec photo : image de partage en JPEG (og/<slug>.jpg ou og.jpg) ; sinon l'ancienne carte PNG.
            ph = photo_de(slug)
            if ph:
                out = out_png[:-4] + '.jpg'
                pg.set_content(page_photo(kicker, titre, sous, ph, gros)); pg.wait_for_timeout(250)
                pg.screenshot(path=out, type='jpeg', quality=86)
                if os.path.exists(out_png): os.remove(out_png)
                image_article(slug)
            else:
                shot(page(kicker, titre, sous, gros), out_png)
        # Accueil
        carte('accueil', "Père Noël secret, Secret Santa", "Le tirage au sort de cadeaux, en 2 minutes", "Chacun reçoit son résultat par e-mail. Même l'organisateur ne sait pas qui offre à qui.", os.path.join(ROOT, 'og.png'))
        carte('guides', "Idées et conseils", "Tous nos guides cadeaux", "Des idées par budget, de 5 à 100 €, et des conseils pour organiser votre Père Noël secret.", os.path.join(ROOT, 'og', 'guides.png'))
        carte('trouver-un-cadeau', "Assistant cadeaux gratuit", "Trouver une idée de cadeau avec l'IA", "6 idées sur mesure en 30 secondes, dans votre budget, de 5 à 100 €.", os.path.join(ROOT, 'og', 'trouver-un-cadeau.png'))
        carte('qui-apporte-quoi', "Repas de Noël, Nouvel An, anniversaire", "Qui apporte quoi ? La liste du repas", "Partagez un lien, chacun coche ce qu'il apporte. Fini les trois bûches et zéro pain.", os.path.join(ROOT, 'og', 'qui-apporte-quoi.png'))
        for q in PAGES:
            t = q['title']; titre, _, reste = t.partition(' : ')
            if 'euros' in q['slug']:
                b_ = q['slug'].split('-')[-2]
                carte(q['slug'], "Idées cadeaux par budget", f"Idée cadeau à {b_} €", reste[:1].upper() + reste[1:] + ".", os.path.join(ROOT, 'og', q['slug'] + '.png'))
            else:
                carte(q['slug'], "Guide Qui offre à qui", titre, ((reste[:1].upper() + reste[1:] + ".") if reste else "Le tirage au sort de cadeaux en ligne."), os.path.join(ROOT, 'og', q['slug'] + '.png'))
        # Favicons
        for n in (16, 32, 48, 180, 192, 512):
            pg.set_viewport_size({'width': n, 'height': n})
            pg.set_content(f'<html><body style="margin:0;background:transparent">{SVG.replace("<svg ", f"<svg width={n} height={n} ", 1)}</body></html>')
            pg.screenshot(path=os.path.join(ROOT, 'assets', f'icon-{n}.png'), omit_background=True)
        b.close()
    ims = [Image.open(os.path.join(ROOT, 'assets', f'icon-{n}.png')) for n in (16, 32, 48)]
    ims[2].save(os.path.join(ROOT, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)], append_images=ims[:2])
    # Apple : fond plein (pas de transparence)
    a = Image.open(os.path.join(ROOT, 'assets', 'icon-180.png')).convert('RGBA'); bg = Image.new('RGBA', a.size, (18, 61, 52, 255)); bg.alpha_composite(a); bg.convert('RGB').save(os.path.join(ROOT, 'assets', 'apple-touch-icon.png'))
    # Compression des images de partage
    for root in (ROOT, os.path.join(ROOT, 'og')):
        for f in os.listdir(root):
            if f.endswith('.png') and (root.endswith('og') or f == 'og.png'):
                pth = os.path.join(root, f); Image.open(pth).convert('RGB').quantize(colors=128, method=Image.Quantize.MEDIANCUT).save(pth, optimize=True)
    print('ok', len(PAGES) + 2, 'images')
main()
