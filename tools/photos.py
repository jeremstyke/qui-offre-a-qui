# Télécharge les photos de tools/photos.txt (Unsplash) dans assets/photos/<slug>.jpg, 1600 px de large.
# Lancé par GitHub Actions (.github/workflows/photos.yml) : le bac à sable de Claude n'a pas accès à Unsplash.
import os, io, re, urllib.request
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'photos'); os.makedirs(OUT, exist_ok=True)
rapport = []
for ligne in open(os.path.join(ROOT, 'tools', 'photos.txt'), encoding='utf-8'):
    ligne = ligne.strip()
    if not ligne or ligne.startswith('#'): continue
    slug, pid = ligne.split()[:2]
    dest = os.path.join(OUT, slug + '.jpg')
    marque = os.path.join(OUT, slug + '.id')
    if os.path.exists(dest) and os.path.exists(marque) and open(marque).read().strip() == pid: continue
    try:
        H = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'fr'}
        page = urllib.request.urlopen(urllib.request.Request(f'https://unsplash.com/photos/{pid}', headers=H), timeout=60).read().decode('utf-8', 'ignore')
        m = re.search(r'https://images\.unsplash\.com/photo-[A-Za-z0-9_-]+', page)
        if not m: raise Exception('pas de photo libre (Unsplash+ ?)')
        data = urllib.request.urlopen(urllib.request.Request(m.group(0) + '?w=1600&q=82&fm=jpg', headers=H), timeout=60).read()
        im = Image.open(io.BytesIO(data)).convert('RGB')
        if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        im.save(dest, 'JPEG', quality=82, optimize=True, progressive=True)
        open(marque, 'w').write(pid)
        rapport.append(f'ok {slug} {pid} {im.width}x{im.height}')
    except Exception as e:
        rapport.append(f'ECHEC {slug} {pid} {e}')
open(os.path.join(OUT, 'rapport.txt'), 'w').write('\n'.join(rapport) + '\n')
print('\n'.join(rapport))
