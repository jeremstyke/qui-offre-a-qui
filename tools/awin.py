# Catalogues Awin des marchands partenaires (18 déc 2026, Jeremy).
# Règle : uniquement les marchands où Jeremy est accepté (statut "active") et en français.
# Les liens passent toujours par le suivi Awin (awin1.com), jamais en direct vers la boutique.
# Lancé chaque nuit par .github/workflows/awin.yml ; la clé vient du secret AWIN_FEED_KEY.
import csv, gzip, io, json, os, re, sys, urllib.parse, urllib.request

PUB = "3158017"
_k = os.environ.get("AWIN_FEED_KEY", "")
_m = re.findall(r"[0-9a-f]{32}", _k.lower())
if not _m:
    sys.exit(f"Secret AWIN_FEED_KEY vide ou sans clé de 32 caractères (longueur reçue : {len(_k.strip())})")
KEY = _m[-1]
BASE = f"https://ui.awin.com/productdata-darwin-download/publisher/{PUB}/{KEY}/1"
csv.field_size_limit(10**8)


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "qoaq-awin"})
    with urllib.request.urlopen(req, timeout=180) as r:
        data = r.read()
    if data[:2] == b"\x1f\x8b":
        data = gzip.decompress(data)
    return data.decode("utf-8", "replace")


def prix(v):
    m = re.search(r"(\d+(?:[.,]\d+)?)", v or "")
    return round(float(m.group(1).replace(",", ".")), 2) if m else None


def suivi(adv, url):
    if not url:
        return ""
    if "awin1.com" in url:
        return url
    return f"https://www.awin1.com/cread.php?awinmid={adv}&awinaffid={PUB}&ued=" + urllib.parse.quote(url, safe="")


liste = list(csv.DictReader(io.StringIO(get(BASE + "/feedList"))))
feeds = {}
for f in liste:
    if f.get("Membership Status", "").strip().lower() != "active":
        continue
    if f.get("Language", "").strip() != "French":
        continue
    adv = f["Advertiser ID"].strip()
    n = int(f.get("No of products") or 0)
    if adv not in feeds or n > feeds[adv][1]:
        feeds[adv] = (f, n)

produits, resume = [], []
for adv, (f, _) in feeds.items():
    nom = f["Advertiser Name"].strip()
    try:
        rows = list(csv.DictReader(io.StringIO(get(f["URL"].strip()))))
    except Exception as e:
        print("ERREUR", nom, e, file=sys.stderr)
        continue
    if rows:
        print(nom, "colonnes :", list(rows[0].keys())[:40], file=sys.stderr)
    garde = 0
    rejets = {}
    for r in rows:
        t = (r.get("product_name") or r.get("title") or "").strip()
        p = prix(r.get("search_price") or r.get("sale_price") or r.get("price"))
        img = (r.get("merchant_image_url") or r.get("aw_image_url") or r.get("image_link") or "").strip()
        lien = (r.get("aw_deep_link") or "").strip() or suivi(adv, (r.get("merchant_deep_link") or r.get("link") or "").strip())
        stock = (r.get("in_stock") or r.get("availability") or r.get("stock_status") or "").lower()
        why = "titre" if not t else "prix" if not p else "image" if not img else "lien" if (not lien or "awin1.com" not in lien) else "stock" if stock in ("0", "out of stock", "out_of_stock", "rupture") else ""
        if why:
            rejets[why] = rejets.get(why, 0) + 1
            if rejets[why] <= 2:
                print(nom, "rejet", why, {k: (r.get(k) or "")[:60] for k in ("title", "price", "sale_price", "search_price", "availability", "image_link", "in_stock")}, file=sys.stderr)
            continue
        cat = (r.get("merchant_category") or r.get("product_type") or r.get("google_product_category") or r.get("category_name") or "").strip()
        produits.append({"m": nom, "t": t[:140], "p": p, "i": img, "u": lien, "c": cat[:80]})
        garde += 1
    resume.append((nom, len(rows), garde))
    print(nom, "rejets", rejets, file=sys.stderr)

for nom, n, g in resume:
    print(f"{nom} : {g} produits gardés sur {n}", file=sys.stderr)
if not produits:
    sys.exit("Aucun produit : fichier non modifié")
os.makedirs("assets", exist_ok=True)
with open("assets/awin.json", "w", encoding="utf-8") as fh:
    json.dump({"maj": __import__("datetime").date.today().isoformat(), "produits": produits}, fh, ensure_ascii=False, separators=(",", ":"))
print(len(produits), "produits écrits", file=sys.stderr)
