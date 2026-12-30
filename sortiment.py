"""Vilka av marknadens storsäljare finns hos Baresso, i lager, just nu? Underlag till agenten Produktchefen.
python3 sortiment.py ut.json   Marknaden: NordicFeels öppna topp 100 hårvård. Sortiment, lager och bild: Baressos egna sidor.
Egna försäljningssiffror hör aldrig hemma här, filen är öppen. De ligger i n8n."""
import html, json, re, sys, time, unicodedata, urllib.parse
from produktfil import hamta, produkt

LISTA = 'https://www.nordicfeel.com/se/bastsaljare/topp-100-harvard'
SHOP = 'https://www.baressoshop.se/'
TOMMA = set('ml st pcs set kit duo the and for of professionnel professionals professional stockholm hair spray shampoo conditioner schampo balsam 1 2'.split())
platt = lambda s: unicodedata.normalize('NFKD', s.replace('ß', 'ss')).encode('ascii', 'ignore').decode().lower()
ord_ = lambda s: set(re.findall(r'[a-z0-9]+', platt(html.unescape(s)).replace("'", '')))


def topplista(sida):
    """[(plats, märke, namn)] ur sidans produktlänkar, i ordning."""
    ut, sett = [], set()
    for lank, inne in re.findall(r'<a[^>]+href="[^"]*/se/product/([^"?#]+)"[^>]*>(.*?)</a>', sida, re.S):
        d = [x.strip() for x in re.split(r'<[^>]+>', html.unescape(inne)) if x.strip() and not re.fullmatch(r'[\d\s.,()-]+(kr)?|.*%', x.strip())]
        if len(d) >= 2 and lank not in sett: sett.add(lank); ut.append((len(ut) + 1, d[0], ' '.join(d[1:3])))
    return ut


def traff(marke, namn, titel):
    t, m, n = ord_(titel), ord_(marke) - TOMMA, ord_(re.split(r'\d+\s*(?:ml|g)\b|Rek\.|Värde', namn)[0]) - TOMMA
    return bool(n) and m <= t and len(n & t) / len(n) >= .75


def sok(q):
    s = hamta(f'{SHOP}sok?controller=search&s={urllib.parse.quote(q)}').decode('utf8', 'replace')
    ut = []
    for b in re.split(r'(?=<article)', s)[1:]:
        i = re.search(r'data-id-product="(\d+)"', b)
        l = re.search(r'href="(https://www\.baressoshop\.se/[^"#?]+)"', b)
        if i and l and i[1] not in [x[0] for x in ut]: ut.append((i[1], l[1], html.unescape(' '.join(re.findall(r'(?:alt|title)="([^"]+)"', b)[:3]) + ' ' + re.sub(r'<[^>]+>', ' ', b)[:600])))
    return ut[:8]


def bildnr(u):
    """Bildens nummer, både ur /73550-large_default/x.jpg och /img/p/7/3/5/5/0/73550-home_default.webp"""
    return max(re.findall(r'/(\d+)(?=[-/.])', str(u or '')), key=len, default=None)


PAKET = re.compile(r'duo|\bx ?\d|\d ?x\b|\d-pack|\bkit\b|\bset\b|paket|\(\d\)|presentask|mini\b', re.I)


def bild(p):
    b = p.get('image'); b = b[0] if isinstance(b, list) else b; b = b.get('url') if isinstance(b, dict) else b
    n = bildnr(b)
    if not n: return
    for ext in ('webp', 'jpg'):
        u = f"{SHOP}img/p/{'/'.join(n)}/{n}.{ext}"
        try:
            if len(hamta(u)) > 5000: return u
        except Exception: pass


if __name__ == '__main__':
    topp = topplista(hamta(LISTA).decode('utf8', 'replace'))
    print('topplistan:', len(topp), topp[:3]); assert len(topp) >= 40, 'topplistan gick inte att läsa'
    ut, saknas = {}, []
    for plats, marke, namn in topp:
        try:
            kand = [k for k in sok(re.sub(r'\d+\s*(ml|g|pcs)\b.*', '', f'{marke} {namn}')) if traff(marke, namn, k[2])]
            kand.sort(key=lambda k: bool(PAKET.search(k[2][:120])))
            time.sleep(.7)
            tog, varfor = False, 'finns inte'
            for i, url, _ in kand[:4]:
                if i in ut: tog = True; break
                p = produkt(hamta(url).decode('utf8', 'replace')); time.sleep(.7)
                e = (p or {}).get('offers') or {}; e = e[0] if isinstance(e, list) else e
                if not p or not re.search('InStock$', str(e.get('availability'))): varfor = 'slut'; continue
                b = bild(p)
                if not b: varfor = 'bild saknas'; continue
                titel = re.sub(r'\s+', ' ', html.unescape(p['name'])).strip()
                n = re.sub(r'^' + re.escape(marke) + r'\s*', '', titel, flags=re.I)
                ut[i] = dict(marke=marke, namn=re.split(r'\s[|–-]\s', n)[0][:60], url=url, bild=b, marknad=plats); tog = True; break
            if not tog: saknas.append(f'{varfor}: {plats} {marke} {namn[:50]}')
        except Exception as x: print('fel', plats, marke, repr(x)[:150])
    print(len(ut), 'av marknadens topp finns i lager'); [print(' ', v['marknad'], v['marke'], v['namn'], k) for k, v in ut.items()]
    print('saknas eller slut:', *saknas, sep='\n  ')
    assert len(ut) >= 8, 'för få träffar, gamla filen behålls'
    json.dump(ut, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
