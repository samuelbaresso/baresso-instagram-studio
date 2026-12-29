"""Länksidan som Instagramprofilen pekar på. Körs av GitHub var tionde minut, men frågar n8n bara när något kan ha publicerats.
python3 lanksida.py <mapp med gh-pages>   (PROVDATA=fil.json läser från fil)"""
import datetime as D, html, json, os, sys, urllib.request
import studio2

KALLA = 'https://tidlog.app.n8n.cloud/webhook/baresso-lankar'
SHOP = 'https://www.baressoshop.se/'
MEDIA = 'https://samuelbaresso.github.io/baresso-instagram-studio/media/'
nu = D.datetime.now(D.timezone.utc)


def dags(lage):
    """Fråga om sidan saknas, om ett godkänt inlägg borde ha gått ut, eller var åttonde timme."""
    if not lage: return True
    if nu - D.datetime.fromisoformat(lage['hamtad']) > D.timedelta(hours=8): return True
    n = lage.get('nasta')
    return bool(n) and D.timedelta(0) <= nu - D.datetime.fromisoformat(n.replace('Z', '+00:00')) < D.timedelta(hours=2)


def kolla(d):
    assert isinstance(d.get('inlagg'), list), 'oväntat svar'
    for p in d['inlagg']:
        assert p['bild'].startswith(MEDIA) and all(x['url'].startswith(SHOP) for x in [p['mal'], *p['produkter']]), p['id']


def bygg(d):
    q = html.escape
    u = lambda x, p: q(f"{x}?utm_source=instagram&utm_medium=lanksida&utm_campaign={p['id']}")
    kort = ''
    for p in d['inlagg']:
        m = f'<video src="{q(p["bild"])}#t=1.5" muted playsinline preload="metadata"></video>' if p['bild'].endswith('.mp4') else f'<img src="{q(p["bild"])}" alt="" loading="lazy">'
        kort += (f'<li><a class="b" href="{u(p["mal"]["url"], p)}" aria-label="{q(p["amne"])}: {q(p["mal"]["namn"])}">{m}</a>'
                 f'<a class="n" href="{u(p["mal"]["url"], p)}">{q(p["mal"]["namn"])}</a>'
                 + ''.join(f'<a class="s" href="{u(x["url"], p)}">{q(x["namn"])}</a>' for x in p['produkter']) + '</li>')
    ra = studio2.sida()
    css = ra[ra.index('@font-face'):ra.index('*{box-sizing')]
    logga = ra[ra.index('-webkit-mask:url(') + 17:ra.index(') left/contain')]
    return f'''<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Baresso, länkar från Instagram</title><meta name="robots" content="noindex"><meta name="theme-color" content="#f1d4e5"><style>{css}
*{{box-sizing:border-box;margin:0;padding:0}}body{{background:#fff;color:#0b0b0b;font:500 16px/1.4 Manrope,sans-serif}}a{{color:inherit;text-decoration:none}}a:focus-visible{{outline:3px solid #c21f5f;outline-offset:3px}}
header{{background:#f1d4e5;padding:26px 18px 28px}}header>div,ul,footer{{max-width:720px;margin-inline:auto}}
.lg{{width:112px;height:33px;background:#0b0b0b;-webkit-mask:url({logga}) left/contain no-repeat;mask:url({logga}) left/contain no-repeat}}
h1{{font:600 clamp(44px,13vw,76px)/1.24 Antonio,sans-serif;text-transform:uppercase;letter-spacing:-.012em;margin-top:18px}}h1 em{{font-style:normal;color:#c21f5f}}
.k{{display:block;width:fit-content;margin:18px 0 0;padding:13px 20px;background:#0b0b0b;color:#fff;font-weight:700}}
ul{{list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 12px;padding:22px 14px}}@media(min-width:640px){{ul{{grid-template-columns:repeat(3,minmax(0,1fr))}}}}
li:only-child{{grid-column:1/-1;max-width:420px}}.b{{display:block;aspect-ratio:4/5;overflow:hidden;background:#ece3d8}}.b img,.b video{{width:100%;height:100%;object-fit:cover;object-position:50% 17%;display:block;pointer-events:none}}
.n{{display:block;padding:11px 0 7px;font-weight:700;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#c21f5f}}.s{{display:block;padding:7px 0;font-size:14.5px;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#d9b6c8}}
footer{{padding:8px 14px 44px}}</style>
<header><div><div class="lg" role="img" aria-label="Baresso"></div><h1>Tryck på bilden<br><em>du såg.</em></h1></div></header>
<main><ul>{kort}</ul></main><footer><a class="k" href="{SHOP}?utm_source=instagram&amp;utm_medium=lanksida">Till hela webbshopen</a></footer></html>'''


if __name__ == '__main__':
    mapp = sys.argv[1]
    f = f'{mapp}/lage.json'
    lage = json.load(open(f)) if os.path.exists(f) and os.path.exists(f'{mapp}/index.html') else None
    if not dags(lage) and os.environ.get('TVINGA') != 'true': sys.exit(print('Inget nytt väntas'))
    d = json.load(open(os.environ['PROVDATA'])) if os.environ.get('PROVDATA') else json.load(urllib.request.urlopen(urllib.request.Request(KALLA, headers={'User-Agent': 'lanksida'}), timeout=60))
    kolla(d)
    ny = bygg(d)
    open(f'{mapp}/index.html', 'w', encoding='utf8').write(ny)
    json.dump({'hamtad': nu.isoformat(), 'nasta': d.get('nasta')}, open(f, 'w'))
    print(len(d['inlagg']), 'inlägg på sidan')
