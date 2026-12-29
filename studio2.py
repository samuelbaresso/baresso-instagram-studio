"""Baressos studio, version 2 (Tomas 2026-12-29): foton och film i stället för bara rosa ytor, röst i alla Reels, ett budskap per inlägg.
python3 studio2.py manus.json ut/namn"""
import base64, json, os, re, subprocess, sys, urllib.error, urllib.request, time
import numpy as np
import soundfile as sf
import filmklipp, gor
from gor import SR, uri

HAR = os.path.dirname(os.path.abspath(__file__))
ARB = os.environ.get('ARBETSMAPP', f'{HAR}/arbete')
TYPER = {'foto', 'delad', 'ram', 'sida', 'kort', 'vitt', 'rutnat', 'halv', 'siffra', 'block'}
LOOK = {'block', 'ren', 'ljus'}
UTTAL = [(r'\bbaressoshop\.se\b', 'baresso shop punkt se'), (r'\bghd\b', 'g h d'), (r'\bKérastase\b', 'Kerastas'), (r'\bWella SP\b', 'Wella s p')]
LUGNA = {'curious', 'warmly', 'friendly'}


def kolla(m):
    fel = []
    q = m.get('bilder') or m.get('scener') or []
    if m['format'] == 'reel':
        if not 3 <= len(q) <= 8: fel.append('3-8 scener krävs')
        for i, s in enumerate(q, 1):
            if not 3 <= len(s.get('tal', '')) <= 190: fel.append(f'scen {i}: ingen röst')
            if str(s.get('klipp', ['27573266'])[0]) not in filmklipp.KLIPP: fel.append(f'scen {i}: okänt klipp')
        if not q[0].get('rubrik'): fel.append('första scenen saknar rubrik')
        if not any(s.get('produkter') for s in q) and m.get('produktinlagg', True): fel.append('ingen produkt visas')
    else:
        if not 1 <= len(q) <= 8: fel.append('fel antal bilder')
        for i, s in enumerate(q, 1):
            if s['typ'] not in TYPER: fel.append(f'bild {i}: okänd typ')
            if any(str(k[0]) not in filmklipp.KLIPP for k in s.get('klipp', [])): fel.append(f'bild {i}: okänt klipp')
        # Samma upplägg får inte ligga tre bilder i rad
        if any(q[i]['typ'] == q[i + 1]['typ'] == q[i + 2]['typ'] for i in range(len(q) - 2)): fel.append('samma upplägg tre gånger i rad')
    for i, s in enumerate(q, 1):
        fel += [f'del {i}: {f}' for f in gor.granska_text(s.get('rubrik', ''), s.get('text', ''), s.get('tal', ''))]
    return fel


def signatur(p):
    """Det en följare känner igen i flödet: första bildens upplägg, typsnitt och yta, eller filmens stil."""
    s = (p.get('bilder') or p['scener'])[0]
    return (p['format'], s.get('typ', p.get('look', 'block')), s.get('stil', 'versal'), s.get('ton', ''))


def variation(poster):
    """Folk tröttnar på inlägg som liknar varandra (Tomas 2026-12-29). Jämför varje inlägg med de tre närmast före i samma format,
    och kräver att samma klipp aldrig öppnar två inlägg."""
    fel, oppnar = [], {}
    P = sorted(poster, key=lambda p: p['datum'])
    for i, p in enumerate(P):
        fore = [x for x in P[:i] if (x['format'] == 'story') == (p['format'] == 'story')][-3:]
        fel += [f"{p['id']} liknar {x['id']}" for x in fore if signatur(x) == signatur(p)]
        k = (p.get('bilder') or p['scener'])[0].get('klipp') or []
        k = k[0][0] if k and isinstance(k[0], list) else (k[0] if k else None)
        if k is None: continue
        if k in oppnar: fel.append(f"{p['id']} öppnar med samma klipp som {oppnar[k]}")
        oppnar[k] = p['id']
    return fel


def produktbilder(m):
    ids = {x[0] for s in (m.get('bilder') or m['scener']) for x in s.get('produkter', [])}
    return gor.produktbilder({'bilder': [{'produkter': sorted(ids)}], 'bildadresser': m.get('bildadresser')}) if ids else {}


def sida():
    ra = open(f'{HAR}/mall2.html', encoding='utf8').read()
    css = ''
    for fam, v in (('antonio', 600), ('manrope', 700)):
        for d, omf in (('latin', 'U+0-FF,U+131,U+2000-206F,U+20AC'), ('latin-ext', 'U+100-2AF')):
            css += f"@font-face{{font-family:{fam.capitalize()};font-weight:{v};src:url({uri(open(f'{HAR}/typsnitt/{fam}-{d}-{v}-normal.woff2', 'rb').read(), 'font/woff2')});unicode-range:{omf}}}"
    return ra.replace('/*TYPSNITT*/', css).replace('/*LOGGA*/', uri(open(f'{HAR}/logga.png', 'rb').read(), 'image/png'))


def saga(x):
    """Tomas röst hos ElevenLabs. Nyckeln läses bara från GitHubs hemliga lagring och skrivs aldrig ut."""
    url = 'https://api.elevenlabs.io/v1/text-to-speech/' + os.environ.get('ELEVEN_ROST', 'tPrL2xYfkQnwJhHMMdRM') + '?output_format=mp3_44100_128'
    d = json.dumps({'text': x, 'model_id': os.environ.get('ELEVEN_MODELL', 'eleven_v4'), 'language_code': 'sv'}).encode()
    for i in range(3):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, d, {'xi-api-key': os.environ['ELEVENLABS_API_KEY'], 'Content-Type': 'application/json'}), timeout=90).read()
            break
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or i == 2: sys.exit(f'ElevenLabs svarade {e.code}: ' + e.read().decode(errors='replace')[:300])
            time.sleep(4 * (i + 1))
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=r, capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).astype(float)


def rost(x):
    if os.environ.get('PROVROST') == 'true':
        n = int(SR * max(1.4, len(x) / 15))
        return np.sin(np.arange(n) * 2 * np.pi * 220 / SR) * .05
    if not os.environ.get('ELEVENLABS_API_KEY'): sys.exit('ELEVENLABS_API_KEY saknas. Ingen Reel görs utan röst.')
    x = re.sub(r'\[([^\]]*)\]', lambda m: m[0] if m[1].strip().lower() in LUGNA else '', x).replace('!', '.')
    for a, b in UTTAL: x = re.sub(a, b, x, flags=re.I)
    s = saga(x)
    z = np.where(abs(s) > .012)[0]
    assert len(z), 'Tyst ljud'
    return s[max(0, z[0] - int(.03 * SR)):z[-1] + int(.1 * SR)]


def delar(t):
    """Undertext i korta bitar som följer rösten. Bryter hellre vid skiljetecken."""
    ut, nu = [], ''
    for o in t.split():
        if nu and len(nu) + len(o) + 1 > 30: ut.append(nu); nu = o
        else: nu = (nu + ' ' + o).strip()
        if nu[-1] in '.?:,' and len(nu) > 9: ut.append(nu); nu = ''
    if nu:
        if ut and len(nu) < 9 and len(ut[-1]) + len(nu) < 38 and ut[-1][-1] not in '.?': ut[-1] += ' ' + nu
        else: ut.append(nu)
    return ut


def reel(m, ut):
    from playwright.sync_api import sync_playwright
    SC, tal, T = m['scener'], [], 0
    for i, s in enumerate(SC):
        v = rost(s['tal'])
        fore, efter = (.35 if i == 0 else .15), (1.2 if i == len(SC) - 1 else .22)
        s['langd'] = round((fore + len(v) / SR + efter) * 30) / 30
        tal.append((T + fore, v)); s['t0'], s['fore'], s['rl'] = T, fore, len(v) / SR; T += s['langd']
    assert T <= 60, f'Filmen blev {T:.0f} sekunder'
    prod = produktbilder(m)
    os.makedirs(ARB, exist_ok=True)
    namn = os.path.basename(ut)
    filer = []
    with sync_playwright() as p:
        w = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        g = w.new_page(viewport={'width': 1080, 'height': 1920})
        g.set_content(sida())

        def lager(q, fil):
            fel = g.evaluate('q=>lager(q)', q)
            assert not fel, f'{namn}: ' + ', '.join(fel)
            g.screenshot(path=fil, omit_background=True)
            return fil
        for i, s in enumerate(SC):
            L, bas = s['langd'], f'{ARB}/{namn}-{i}'
            k, tid = str(s['klipp'][0]), s['klipp'][1]
            film = filmklipp.hamta(k, f'{ARB}/klipp')
            langd = filmklipp.langd(film)
            tid = max(0, min(tid, langd - L))
            takt = min(1, langd / L)  # för korta klipp går långsammare i stället för att frysa
            inn = ['-ss', f'{tid:.2f}', '-i', film]
            f = [f'[0:v]setpts=(PTS-STARTPTS)/{takt:.4f},fps=30,trim=duration={L},scale=1134:2016,crop=1080:1920:27:48,tpad=stop_mode=clone:stop_duration=2,trim=duration={L}' + (',boxblur=18,eq=brightness=-0.12' if s.get('produkter') else '') + '[a]']
            nu, n = 'a', 1

            def pa(fil, villkor, x='0', y='0'):
                nonlocal nu, n
                inn.extend(['-loop', '1', '-framerate', '30', '-t', f'{L}', '-i', fil])
                f.append(f"[{nu}][{n}:v]overlay=x={x}:y='{y}':enable='{villkor}'[l{n}]")
                nu, n = f'l{n}', n + 1
            pa(lager({'logga': 1, 'look': m.get('look'), **({'rubrik': s['rubrik'], 'stil': s.get('stil')} if s.get('rubrik') else {})}, bas + '-h.png'), f'gte(t,{0 if i == 0 else .1})')
            if s.get('produkter'):
                pa(lager({'produkter': s['produkter'], 'bilder': prod}, bas + '-p.png'), 'gte(t,0)', y="1500*pow(1-min(t/0.55,1),4)")
            d = delar(re.sub(r'\[[^\]]*\]\s*', '', s['tal']))
            tot, t = sum(map(len, d)), s['fore']
            for j, c in enumerate(d):
                t2 = t + s['rl'] * len(c) / tot
                pa(lager({'cap': c, 'look': m.get('look')}, f'{bas}-c{j}.png'), f'between(t,{t:.3f},{(t2 if j < len(d) - 1 else L) - .001:.3f})')
                t = t2
            subprocess.run(['ffmpeg', '-y', '-v', 'error', *inn, '-filter_complex', ';'.join(f) + f';[{nu}]format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709[ut]', '-map', '[ut]', '-t', f'{L}', '-r', '30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', bas + '.mp4'], check=True)
            filer.append(os.path.abspath(bas + '.mp4'))
        w.close()
    # Ljud: rösten överst, egen musik lågt under
    gor.musik(T, [s['langd'] for s in SC], f'{ARB}/{namn}.wav')
    M, _ = sf.read(f'{ARB}/{namn}.wav')
    R = np.zeros(len(M))
    for a, v in tal:
        a = int(a * SR); v = (v / max(abs(v).max(), 1e-6) * .8)[:len(R) - a]; R[a:a + len(v)] += v
    env = np.convolve((abs(R) > .02).astype(float)[::441], np.ones(30) / 30, 'same')
    env = np.interp(np.arange(len(R)) / 441, np.arange(len(env)), np.minimum(1, env * 2.4))
    sf.write(f'{ARB}/{namn}.wav', np.clip(M * (.34 - .22 * env)[:, None] + R[:, None], -.98, .98), SR)
    open(f'{ARB}/{namn}.txt', 'w').write(''.join(f"file '{x}'\n" for x in filer))
    os.makedirs(os.path.dirname(ut) or '.', exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', f'{ARB}/{namn}.txt', '-i', f'{ARB}/{namn}.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', ut + '.tmp.mp4'], check=True)
    os.replace(ut + '.tmp.mp4', ut + '.mp4')
    return [ut + '.mp4']


def bilder(m, ut):
    from playwright.sync_api import sync_playwright
    prod, B, filer = produktbilder(m), {}, []
    for s in m['bilder']:
        for k, t in s.get('klipp', []):
            B[f'{k}@{t}'] = uri(filmklipp.bild(str(k), t, f'{ARB}/klipp'), 'image/jpeg')
    os.makedirs(os.path.dirname(ut) or '.', exist_ok=True)
    with sync_playwright() as p:
        w = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        g = w.new_page(viewport={'width': 1080, 'height': 1350 if m['format'] == 'inlagg' else 1920})
        g.set_content(sida())
        for i, s in enumerate(m['bilder'], 1):
            fel = g.evaluate('([q,f,p,b])=>rita(q,f,p,b)', [s, m['format'], prod, B])
            assert not fel, f'{os.path.basename(ut)} bild {i}: ' + ', '.join(fel)
            filer.append(f'{ut}-{i}.jpg')
            g.screenshot(path=filer[-1], type='jpeg', quality=93)
        w.close()
    return filer


def rendera(m, ut):
    fel = kolla(m)
    assert not fel, 'Stoppat: ' + '; '.join(fel)
    return (reel if m['format'] == 'reel' else bilder)(m, ut)


if __name__ == '__main__':
    print('\n'.join(rendera(json.load(open(sys.argv[1], encoding='utf8')), sys.argv[2])))
