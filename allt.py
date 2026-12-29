import sys,json,os
from innehall import POSTER,FAKTA
import gor
val=sys.argv[1:] ; os.makedirs('manus',exist_ok=True)
for p in POSTER:
    if val and p['id'].split('-')[0] not in val: continue
    fel=gor.granska_text(p['text'],p['taggar'],p['alt'])+[f'okänt faktum {f}' for f in p['fakta'] if f not in FAKTA]
    assert not fel,(p['id'],fel)
    m={'format':p['format'],'bilder':p['bilder']}; json.dump(m,open(f"manus/{p['id']}.json",'w'),ensure_ascii=False,indent=1)
    try: print(p['id'],len(gor.rendera(m,'ut/'+p['id'])),flush=True)
    except AssertionError as e: print('FEL',p['id'],e,flush=True)
