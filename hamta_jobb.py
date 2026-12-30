"""Hämtar redaktionens utkast från n8n. 'jobb' skriver manus.json, 'klart' väntar in filerna och meddelar n8n."""
import json, sys, time, urllib.request
U = 'https://tidlog.app.n8n.cloud/webhook/baresso-bygg'
hamta = lambda: json.load(urllib.request.urlopen(urllib.request.Request(U, headers={'User-Agent': 'bygget'}), timeout=90))
if sys.argv[1] == 'jobb':
    d = hamta(); json.dump(d['bygg'], open('manus.json', 'w'), ensure_ascii=False); print(len(d['bygg']), 'att bygga,', d['klara'], 'klara')
else:
    ut = [x['sista'] for x in json.load(open('manus.json'))]
    for _ in range(40):
        kvar = []
        for u in ut:
            try: urllib.request.urlopen(urllib.request.Request(u, method='HEAD'), timeout=20)
            except Exception: kvar.append(u)
        if not kvar: break
        time.sleep(20)
    print('saknas:', kvar); print(hamta()['klara'], 'utkast ligger nu hos Tomas')
