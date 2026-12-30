"""Vilka av marknadens storsäljare säljs hos Baresso? Lagret kollas inte här (Tomas 2026-12-30). Underlag till agenten Produktchefen.
python3 sortiment.py ut.json   Marknaden: NordicFeels öppna listor per kategori, i deras ordning. Sortiment och bild: Baressos egna sidor.
Egna försäljningssiffror hör aldrig hemma här, filen är öppen. De ligger i n8n."""
import html, json, re, sys, time, unicodedata, urllib.parse
from produktfil import hamta, produkt

NF = 'https://www.nordicfeel.com/se/'
KATEGORIER = {
    'Hårolja': ('harvard/treatment/harolja', 15), 'Inpackning': ('harvard/treatment/harinpackning', 15), 'Leave-in': ('harvard/treatment/leave-in-conditioner', 12),
    'Hårserum': ('harvard/treatment/harserum', 10), 'Värmeskydd': ('harvard/styling/varmeskydd', 12), 'Hårspray': ('harvard/styling/harspray', 10),
    'Volym': ('harvard/styling/volym', 10), 'Mousse': ('harvard/styling/mousse', 8), 'Vax': ('harvard/styling/harvax', 8), 'Saltvattenspray': ('harvard/styling/saltvattenspray', 8),
    'Schampo': ('harvard/schampo-balsam/shampoo', 15), 'Balsam': ('harvard/schampo-balsam/conditioner', 12), 'Silverschampo': ('harvard/schampo-balsam/silverschampo', 8), 'Torrschampo': ('harvard/schampo-balsam/torrschampo', 10),
    'Plattång': ('harvard/stylingverktyg/plattang', 10), 'Locktång': ('harvard/stylingverktyg/locktang', 10), 'Hårfön': ('harvard/stylingverktyg/harfon', 10), 'Värmeborste': ('harvard/stylingverktyg/varmeborste', 8), 'Hårborste': ('harvard/harborste-tillbehor/harborstar', 8),
    'Parfym dam': ('parfym/damparfym', 15), 'Parfym herr': ('parfym/herrparfym', 15), 'Parfym unisex': ('parfym/unisexparfym', 8)}
SHOP = 'https://www.baressoshop.se/'
TOMMA = set('ml st pcs set kit duo the and for of professionnel professionals professional stockholm hair spray shampoo conditioner schampo balsam 1 2 eau de parfum toilette edp edt styler straightener black white her him woman man pour homme femme'.split())
platt = lambda s: unicodedata.normalize('NFKD', s.replace('ß', 'ss')).encode('ascii', 'ignore').decode().lower()
ord_ = lambda s: set(re.findall(r'[a-z0-9]+', platt(html.unescape(s)).replace("'", '')))

EGNA = {'Plattång': 'elverktyg-klippmaskiner/elverktyg/plattang', 'Locktång': 'elverktyg-klippmaskiner/elverktyg/locktang', 'Hårfön': 'elverktyg-klippmaskiner/elverktyg/foen',
        'Värmeborste': 'elverktyg-klippmaskiner/elverktyg/vaermeborste', 'Hårborste': 'frisorshop/borstarkammar/borstar', 'Parfym dam': 'parfym/koep-damparfym/parfym', 'Parfym herr': 'parfym/koep-herrparfym/parfym'}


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


def fraga(marke, namn):
    n = re.sub(r"eau de (parfum|toilette)|\b(edp|edt|styler|straightener|parfum)\b|\d+\s*(ml|g|pcs)\b.*|[+()]", ' ', namn, flags=re.I)
    return re.sub(r'\s+', ' ', f'{marke} {n}').strip()


def ur_butiken(vag, antal):
    """När marknadens lista ger för få träffar: butikens egen kategori, i butikens ordning."""
    s = hamta(SHOP + vag).decode('utf8', 'replace'); return [k for k in artiklar(s) if not PAKET.search(k[2][:110])][:antal]


def artiklar(s):
    ut = []
    for b in re.split(r'(?=<article)', s)[1:]:
        i = re.search(r'data-id-product="(\d+)"', b)
        l = re.search(r'href="(https://www\.baressoshop\.se/[^"#?]+)"', b)
        t = ' '.join(x for x in re.findall(r'(?:alt|title)="([^"]+)"', b)[:4] if x != 'Product card')
        if i and l and i[1] not in [x[0] for x in ut]: ut.append((i[1], l[1], re.sub(r'\(\d\)', '', html.unescape(t or re.sub(r'<[^>]+>', ' ', b)[:300]))))
    return ut


def sok(q):
    s = hamta(f'{SHOP}sok?controller=search&s={urllib.parse.quote(q)}').decode('utf8', 'replace')
    return artiklar(s)[:8]


def bildnr(u):
    """Bildens nummer, både ur /73550-large_default/x.jpg och /img/p/7/3/5/5/0/73550-home_default.webp"""
    return max(re.findall(r'/(\d+)(?=[-/.])', str(u or '')), key=len, default=None)


PAKET = re.compile(r'duo|\bx ?\d|\d ?x\b|\d-pack|\bkit\b|\bset\b|paket|gift|present|glove|tester|refill|holiday|\+|presentask|mini\b', re.I)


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
    ut, saknas, prov = {}, [], 0
    listor = {}
    for kat, (vag, antal) in KATEGORIER.items():
        try: listor[kat] = topplista(hamta(NF + vag).decode('utf8', 'replace'))[:antal]
        except Exception as x: listor[kat] = []; print('fel', kat, repr(x)[:120])
        time.sleep(1)
    tomma = [k for k, v in listor.items() if len(v) < 4]; print('kategorier utan lista:', tomma or 'inga')
    assert len(tomma) < len(listor) / 3, 'för många listor gick inte att läsa'
    kant = {}
    for kat, lista in listor.items():
        for plats, marke, namn in lista:
            nyckel = f'{marke} {namn}'
            try:
                if nyckel in kant:
                    if kant[nyckel]: ut[kant[nyckel]]['platser'].setdefault(kat, plats)
                    continue
                kant[nyckel] = None
                kand = [k for k in sok(fraga(marke, namn)) if traff(marke, namn, k[2])]
                kand.sort(key=lambda k: bool(PAKET.search(k[2][:120])))
                time.sleep(.4)
                for i, url, _ in kand[:3]:
                    if i in ut: ut[i]['platser'].setdefault(kat, plats); kant[nyckel] = i; break
                    p = produkt(hamta(url).decode('utf8', 'replace')); time.sleep(.4)
                    b = p and bild(p)
                    if not b: continue
                    titel = re.sub(r'\s+', ' ', html.unescape(p['name'])).strip()
                    n = re.sub(r'^' + re.escape(marke) + r'\s*', '', titel, flags=re.I)
                    ut[i] = dict(marke=marke, namn=re.split(r'\s[|–-]\s', n)[0][:60], url=url, bild=b, kategori=kat, platser={kat: plats}); kant[nyckel] = i; break
                if not kant[nyckel]: saknas.append(f'{kat} {plats} {marke} {namn[:45]}')
            except Exception as x: print('fel', kat, plats, marke, repr(x)[:120])
        traffar = sum(kat in v['platser'] for v in ut.values())
        if kat in EGNA and traffar < 6:
            try:
                for i, url, _ in ur_butiken(EGNA[kat], 9):
                    if i in ut: continue
                    p = produkt(hamta(url).decode('utf8', 'replace')); time.sleep(.4); b = p and bild(p)
                    if not b or sum(v['kategori'] == kat for v in ut.values()) >= 8: continue
                    m = p.get('brand'); m = (m.get('name') if isinstance(m, dict) else m) or ''
                    titel = re.sub(r'\s+', ' ', html.unescape(p['name'])).strip(); n = re.sub(r'^' + re.escape(m) + r'\s*', '', titel, flags=re.I)
                    ut[i] = dict(marke=m or titel.split()[0], namn=re.split(r'\s[|–-]\s', n)[0][:60], url=url, bild=b, kategori=kat, platser={})
            except Exception as x: print('fel butik', kat, repr(x)[:120])
        print(f"{kat}: {sum(v['kategori'] == kat for v in ut.values())} valbara, {sum(kat in v['platser'] for v in ut.values())} av {len(lista)}", next((f"främst {v['marke']} {v['namn']}" for v in sorted(ut.values(), key=lambda v: v['platser'].get(kat, 99)) if kat in v['platser']), ''), flush=True)
    print(len(ut), 'produkter i sortimentet'); print('hittades inte:', *saknas, sep='\n  ')
    assert len(ut) >= 40, 'för få träffar, gamla filen behålls'
    json.dump(ut, open(sys.argv[1], 'w'), ensure_ascii=False, indent=1)
