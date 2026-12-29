"""Bygger det som redaktionen i n8n har godkänt. Indata: JSON-lista [{"id":"...","manus":{...}}]. Ett trasigt inlägg stoppar inte de andra."""
import json, re, sys, studio2
ok = 0
for x in json.load(open(sys.argv[1], encoding='utf8')):
    try:
        assert re.fullmatch(r'[a-z0-9-]{3,60}', x['id']), 'ogiltigt id'
        studio2.rendera(x['manus'], 'ut2/' + x['id']); ok += 1; print('klar', x['id'], flush=True)
    except (Exception, SystemExit) as e:
        print('FEL', x.get('id'), repr(e)[:400], flush=True)
sys.exit(0 if ok else 1)
