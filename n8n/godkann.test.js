const assert = require('assert'), G = require('./godkann.js');
const kor = (query, rader) => new Function('$', '$input', G.KONTROLL)(() => ({ first: () => ({ json: { query } }) }), { all: () => rader.map(json => ({ json })) })[0].json;
const kod = new Function(G.GEM + 'return kod')(), et = new Function(G.GEM + 'return enTryck')(), vb = new Function(G.GEM + G.BESKED + 'return visaBesked')();
const r = { id: 7, amne: 'A', status: 'väntar', media_url: 'x', updatedAt: '2026-12-29T11:00:00.000Z', planerad_tid: new Date(Date.now() + 9e7).toISOString() }, k = kod(r);
assert.strictEqual(kor({}, [r]).filterid, -1); const ok = kor({ godkann: '7', k }, [r]); assert(ok.filterid === 7 && ok.fran === 'väntar' && ok.status === 'godkänd');
for (const [q, x] of [[{ godkann: '7' }, r], [{ godkann: '7', k: 'fel' }, r], [{ godkann: '8', k }, r], [{ godkann: '7', k }, { ...r, media_url: '' }], [{ godkann: '7', k }, { ...r, status: 'publicerad' }], [{ godkann: '7', k }, { ...r, planerad_tid: '2026-12-01T10:00:00Z' }], [{ godkann: '7', k: kod(r) }, { ...r, updatedAt: '2026-12-29T11:00:05.000Z' }], [{ angra: '7', k }, { ...r, status: 'publicerar' }]]) { const s = kor(q, [x]); assert(s.filterid === -1 && s.fel, JSON.stringify(q)) }
assert(kor({ angra: '7', k }, [{ ...r, status: 'godkänd' }]).status === 'väntar'); const om = kor({ godkann: '7', k: 'gammal' }, [{ ...r, status: 'godkänd' }]); assert(om.filterid === -1 && !om.fel);
const h = '<main><a class="b g" href="/form/x?a=1&amp;id=7&amp;v=g">Godkänn</a><a class="b" href="/form/x?id=7">Ändra</a><a class="b g" href="/form/x?id=9">Godkänn</a></main>', u = et(h, [r], 'tidlog');
assert(u.includes('visa=tidlog&amp;godkann=7&amp;k=' + k) && u.includes('href="/form/x?id=7">Ändra') && u.includes('id=9">Godkänn'));
assert(vb(h, ok, [{ ...r, status: 'godkänd' }], 'tidlog').includes('Godkänt: A') && vb(h, ok, [r], 'tidlog').includes('gick inte att spara') && vb(h, kor({}, [r]), [r], 'x') === h);
console.log('Godkännandet håller');
