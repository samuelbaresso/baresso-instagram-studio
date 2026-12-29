"""Produktfil till Metas katalog: priset, lagret och bilden hämtas från webbshopens egna produktsidor varje natt.
python3 produktfil.py <mapp>   Bara produkter ur n8n/produkter.json. En produkt som inte går att läsa hoppas över, aldrig gissas."""
import csv, html, io, json, os, re, sys, time, urllib.request
from PIL import Image

HAR = os.path.dirname(os.path.abspath(__file__))
SIDA = 'https://samuelbaresso.github.io/baresso-instagram-studio/katalog/'
FALT = ['id', 'title', 'description', 'availability', 'condition', 'price', 'link', 'image_link', 'brand']


def hamta(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Baresso produktfil)', 'Accept': 'text/html,image/*'}), timeout=40).read()


def produkt(sida):
    """Produktens JSON-LD, det som även Google läser."""
    def sok(o):
        if isinstance(o, list): return next((x for x in map(sok, o) if x), None)
        if isinstance(o, dict): return o if 'Product' in str(o.get('@type')) and o.get('offers') else sok(list(o.values()))
    for m in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', sida, re.S):
        try: p = sok(json.loads(m, strict=False))
        except ValueError: continue
        if p: return p


def rad(i, x, p, bild):
    e = p['offers'][0] if isinstance(p['offers'], list) else p['offers']
    pris, val = e.get('price') or e.get('lowPrice'), e.get('priceCurrency')
    assert val == 'SEK' and float(pris) > 0, f'pris {pris} {val}'
    t = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', html.unescape(str(p.get('description') or '')))).strip()
    return dict(id=i, title=f"{x['marke']} {x['namn']}"[:150], description=(t or f"{x['marke']} {x['namn']}")[:4900],
                availability='in stock' if re.search('InStock$', str(e.get('availability'))) else 'out of stock',
                condition='new', price=f'{float(pris):.2f} SEK', link=x['url'], image_link=bild, brand=x['marke'])


if __name__ == '__main__':
    ut = sys.argv[1]; os.makedirs(ut, exist_ok=True)
    P, B = json.load(open(f'{HAR}/n8n/produkter.json')), json.load(open(f'{HAR}/bildadresser.json'))
    rader = []
    for i, x in P.items():
        try:
            p = produkt(hamta(x['url']).decode('utf8', 'replace'))
            assert p, 'ingen produktdata på sidan'
            im = Image.open(io.BytesIO(hamta(B[i]))).convert('RGBA')
            v = Image.new('RGB', im.size, 'white'); v.paste(im, mask=im.getchannel('A'))
            if min(v.size) < 600: v = v.resize([round(s * 600 / min(v.size)) for s in v.size], Image.LANCZOS)
            r = rad(i, x, p, f'{SIDA}{i}.jpg'); v.save(f'{ut}/{i}.jpg', quality=92); rader.append(r)
            print(i, r['title'], r['price'], r['availability'], v.size, len(r['description']))
        except Exception as e: print('HOPPAS ÖVER', i, x['namn'], repr(e)[:200])
        time.sleep(1)
    assert len(rader) >= len(P) * .6, 'för många fel, gamla filen behålls'
    with open(f'{ut}/produkter.csv', 'w', newline='', encoding='utf8') as f:
        w = csv.DictWriter(f, FALT); w.writeheader(); w.writerows(rader)
