# Télécharge les photos de tools/photos.txt (Unsplash) dans assets/photos/<slug>.jpg, 1600 px de large.
# Lancé par GitHub Actions (.github/workflows/photos.yml) : le bac à sable de Claude n'a pas accès à Unsplash.
import os, io, urllib.request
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
        req = urllib.request.Request(f'https://unsplash.com/photos/{pid}/download?force=true&w=1600', headers={'User-Agent': 'Mozilla/5.0'})
        data = urllib.request.urlopen(req, timeout=60).read()
        im = Image.open(io.BytesIO(data)).convert('RGB')
        if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
        im.save(dest, 'JPEG', quality=82, optimize=True, progressive=True)
        open(marque, 'w').write(pid)
        rapport.append(f'ok {slug} {pid} {im.width}x{im.height}')
    except Exception as e:
        rapport.append(f'ECHEC {slug} {pid} {e}')
open(os.path.join(OUT, 'rapport.txt'), 'w').write('\n'.join(rapport) + '\n')
print('\n'.join(rapport))
