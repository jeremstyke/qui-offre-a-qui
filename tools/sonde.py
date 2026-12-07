import urllib.request, json
H={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36'}
out=[]
for u in ['https://unsplash.com/photos/Op-JsgdPNfE','https://www.pexels.com/search/christmas%20gift/','https://api.openverse.org/v1/images/?q=christmas%20gifts&license=cc0,pdm&page_size=5','https://images.pexels.com/photos/1303081/pexels-photo-1303081.jpeg?w=800']:
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=30); d=r.read()
        out.append(f'{r.status} {len(d)} {u} :: {d[:300]!r}')
    except Exception as e: out.append(f'ERR {u} {e}')
open('assets/photos/sonde.txt','w').write('\n'.join(out))
