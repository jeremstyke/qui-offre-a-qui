# Photos des guides (règle de Jeremy du 7 déc 2026)

Chaque guide a une vraie photo : en haut de l'article (/img/<slug>.webp, 1200x675, alt rempli) et dans son image de partage (og/<slug>.jpg : photo + titre + marque). Les photos sont dans le sitemap (image:image) et dans le schéma Article, pour Google Images.

Pour un NOUVEAU guide :
1. Ajoute une ligne dans tools/photos.txt : `slug | recherche en anglais | 0` (photos CC0 de rawpixel via Openverse), ou `slug | =autre-slug | 0` pour reprendre la photo d'un guide proche.
2. Commit et push : GitHub Actions (workflow Photos) télécharge la photo dans assets/photos/<slug>.jpg en 1 à 2 minutes. Le bac à sable n'a pas accès à ces sites, c'est pour ça qu'on passe par GitHub.
3. git pull, regarde la photo (elle doit coller au sujet, sans marque visible ni personnalité connue). Sinon change la recherche ou le rang (1, 2...) et recommence.
4. `python3 tools/og.py` (image de partage + /img/<slug>.webp), puis `python3 src/build.py`, commit, push.
