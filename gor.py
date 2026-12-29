"""Manus (json) -> färdiga bilder eller Reel i Baressos design.
   python3 gor.py manus.json ut/namn
Manus: {"format":"inlagg|story|reel","bilder":[{"typ":"omslag|steg|produkt|myt|slut","ton":"rosa|svart|vit|cerise","rubrik":"Rad|*Rad*","text":"","produkter":["id"]}]}
Produktbilder hämtas i produktion bara från baressoshop.se (BILDER-läget 'natet'), i prov från mappen produkter/."""
import base64, io, json, os, re, subprocess, sys, urllib.request
import numpy as np
from PIL import Image

HAR = os.path.dirname(os.path.abspath(__file__))
FPS, SR = 30, 44100
TYPER = {'omslag', 'steg', 'produkt', 'myt', 'slut'}
TONER = {'rosa', 'svart', 'vit', 'cerise'}
# Spärrar ur planen: pris och rabatt kräver 30-dagarspris, medicinska påståenden är alltid stoppade
FORBJUDET = [
    (r'\d\s*(kr|kronor|sek)\b|\bkr\b|:-', 'pris'),
    (r'\d+\s*%|\brea\b|\brabatt|\berbjudande|\bkampanj|\bsänkt|\bfynda\b', 'rabatt'),
    (r'\bbota|\bläker|\bbehandlar\b|\bmot håravfall|\bstoppar håravfall|\bhårväxt|\beksem|\bpsoriasis|\bkliniskt', 'medicinskt påstående'),
    (r'\bbäst i sverige|\bsveriges bästa|\bgaranterat|\b100 procent', 'påstående utan bevis'),
    (r'\bblekning|\bväteperoxid|\boxidant', 'yrkesprodukt'),
]


def granska_text(*texter):
    fel = []
    for t in texter:
        for m, varfor in FORBJUDET:
            h = re.search(m, t or '', re.I)
            if h:
                fel.append(f'{varfor}: "{h[0]}"')
    return fel


def kolla(m):
    b = m.get('bilder') or []
    fel = []
    if m.get('format') not in ('inlagg', 'story', 'reel'):
        fel.append('okänt format')
    if not 1 <= len(b) <= 8:
        fel.append('fel antal bilder')
    for i, q in enumerate(b, 1):
        if q.get('typ') not in TYPER or q.get('ton', 'rosa') not in TONER:
            fel.append(f'bild {i}: okänd typ eller ton')
        if not 1 <= len(q['rubrik'].split('|')) <= 4 or any(len(r.strip('*')) > 20 for r in q['rubrik'].split('|')):
            fel.append(f'bild {i}: rubriken är för lång')
        if len(q.get('text', '')) > 130:
            fel.append(f'bild {i}: texten är för lång')
        if any(not re.fullmatch(r'\d{1,8}', str(p)) for p in q.get('produkter', [])):
            fel.append(f'bild {i}: ogiltigt produkt-id')
        fel += [f'bild {i}: {f}' for f in granska_text(q['rubrik'], q.get('text', ''))]
    return fel


def uri(b, typ):
    return f'data:{typ};base64,' + base64.b64encode(b).decode()


def produktbilder(m):
    from klipp import forbered
    ut = {}
    for i in {str(p) for q in m['bilder'] for p in q.get('produkter', [])}:
        if os.environ.get('BILDER') == 'natet':
            adress = {**json.load(open(f'{HAR}/bildadresser.json')), **(m.get('bildadresser') or {})}.get(i, '')
            assert re.fullmatch(r'https://www\.baressoshop\.se/img/p/[\d/]+\.(webp|jpg|png)', adress), 'Bilden måste komma från baressoshop.se'
            r = urllib.request.Request(adress, headers={'User-Agent': 'Baresso-studio'})
            im = forbered(Image.open(io.BytesIO(urllib.request.urlopen(r, timeout=30).read())))
        else:
            im = Image.open(f'{HAR}/produkter/{i}.png')
        b = io.BytesIO()
        im.save(b, 'PNG')
        ut[i] = uri(b.getvalue(), 'image/png')
    return ut


def sida():
    h = open(f'{HAR}/mall.html', encoding='utf8').read()
    css = ''
    for fam, vikter in (('antonio', (300, 600)), ('manrope', (700,))):
        for v in vikter:
            for del_, omf in (('latin', 'U+0-FF,U+131,U+2000-206F,U+20AC'), ('latin-ext', 'U+100-2AF')):
                f = open(f'{HAR}/typsnitt/{fam}-{del_}-{v}-normal.woff2', 'rb').read()
                css += f"@font-face{{font-family:{fam.capitalize()};font-weight:{v};src:url({uri(f, 'font/woff2')});unicode-range:{omf}}}"
    return h.replace('/*TYPSNITT*/', css).replace('/*LOGGA*/', uri(open(f'{HAR}/logga.png', 'rb').read(), 'image/png'))


def musik(T, langder, fil):
    """Egen genererad musik, inga rättigheter att köpa. Lugn puls i 100 slag per minut."""
    import soundfile as sf
    n = int(T * SR)
    m = np.zeros(n + SR * 4)
    R = np.random.default_rng(7)
    f = lambda k: 196 * 2 ** (k / 12)
    slag = 60 / 100
    ack = [[-12, 3, 7, 10, 14], [-17, -2, 2, 5, 9], [-9, 3, 7, 10, 14], [-14, 0, 5, 8, 12]]

    def lagg(t, v):
        a = int(t * SR)
        if a < n:
            m[a:a + len(v)] += v[:len(m) - a]
    for i in range(int(T / (4 * slag)) + 1):
        t0, k = i * 4 * slag, ack[i % 4]
        L = int(4.4 * slag * SR)
        u = np.arange(L) / SR
        e = np.minimum(1, u / .4) * np.minimum(1, (L / SR - u) / .6)
        lagg(t0, sum(np.sin(2 * np.pi * f(x) * u + .5 * np.sin(2 * np.pi * f(x) * 1.004 * u)) for x in k[1:]) * e * .03)
        for j, takt in enumerate((0, 1.5, 2.5, 3.25)):
            u = np.arange(int(.5 * SR)) / SR
            lagg(t0 + takt * slag, np.sin(2 * np.pi * f(k[0]) / 2 * u) * np.exp(-u * 5) * .22)
        for j in range(8):
            u = np.arange(int(.5 * SR)) / SR
            x = k[1:][[0, 2, 1, 3, 2, 0, 3, 1][j]] + 12
            lagg(t0 + j * slag / 2, (np.sin(2 * np.pi * f(x) * u) + .25 * np.sin(6 * np.pi * f(x) * u)) * np.exp(-u * 8) * .05)
            h = np.diff(R.normal(0, 1, int(.05 * SR) + 1)) * np.exp(-np.arange(int(.05 * SR)) / SR * 90) * .03
            lagg(t0 + (j + .5) * slag / 2, h)
        for j in range(4):
            u = np.arange(int(.3 * SR)) / SR
            lagg(t0 + j * slag, np.sin(2 * np.pi * (48 * u + 20 * (1 - np.exp(-u * 30)) / 8)) * np.exp(-u * 12) * .3)
    t = 0
    for d in langder[:-1]:
        t += d
        L = int(.5 * SR)
        w = np.diff(R.normal(0, 1, L + 1)) * np.sin(np.pi * np.linspace(0, 1, L)) ** 2 * .035
        lagg(t - .1, w)
    m = m[:n]
    x = np.arange(n) / SR
    m *= np.minimum(1, x / .15) * np.minimum(1, (T - x) / .9)
    d = int(.013 * SR)
    X = np.stack([m, np.concatenate([np.zeros(d), m[:-d]])], 1)
    sf.write(fil, np.tanh(X * 1.4) * .85, SR)


def rendera(m, ut):
    from playwright.sync_api import sync_playwright
    fel = kolla(m)
    assert not fel, 'Stoppat: ' + '; '.join(fel)
    os.makedirs(os.path.dirname(ut) or '.', exist_ok=True)
    H = 1350 if m['format'] == 'inlagg' else 1920
    filer = []
    with sync_playwright() as p:
        w = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        g = w.new_page(viewport={'width': 1080, 'height': H})
        g.set_content(sida())
        T = g.evaluate('([a,b])=>starta(a,b)', [m, produktbilder(m)])
        for i in range(len(m['bilder'])):
            g.evaluate('i=>still(i)', i)
            f = g.evaluate('i=>kolla(i)', i)
            assert not f, f'Bild {i + 1}: ' + ', '.join(f)
            if m['format'] != 'reel':
                filer.append(f'{ut}-{i + 1}.jpg')
                g.screenshot(path=filer[-1], type='jpeg', quality=93)
        if m['format'] == 'reel':
            langder = [q.get('langd', 3) for q in m['bilder']]
            musik(T, langder, ut + '.wav')
            fil = ut + '.del.mp4'
            f = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', str(FPS), '-i', '-', '-i', ut + '.wav',
                                  '-vf', 'scale=in_range=pc:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                                  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-af', 'loudnorm=I=-16:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', fil], stdin=subprocess.PIPE)
            for i in range(int(T * FPS)):
                g.evaluate('t=>ruta(t)', i / FPS)
                f.stdin.write(g.screenshot(type='jpeg', quality=92))
            f.stdin.close()
            assert f.wait() == 0
            os.replace(fil, ut + '.mp4')
            os.remove(ut + '.wav')
            filer.append(ut + '.mp4')
        w.close()
    return filer


if __name__ == '__main__':
    print('\n'.join(rendera(json.load(open(sys.argv[1], encoding='utf8')), sys.argv[2])))
