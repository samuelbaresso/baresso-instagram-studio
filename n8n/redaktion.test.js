// Prov av redaktionens kod med påhittade agentsvar
const assert = require('assert'), R = require('./redaktion.js'), { DateTime } = require(process.env.LUXON || 'luxon');
const data = {};
const kor = (kod, inn = []) => new Function('$', '$input', 'DateTime', kod)(n => { if (!data[n]) throw new Error('saknar ' + n); return { first: () => data[n][0], all: () => data[n] } }, { all: () => inn }, DateTime);
const ag = (n, x) => data[n] = [{ json: { content: [{ text: 'Här:\n' + JSON.stringify(x) }] } }];
data['Tidigare inlägg'] = [{ json: { amne: 'Gammalt', status: 'väntar', typ: 'REELS', planerad_tid: DateTime.now().setZone('Europe/Stockholm').plus({ days: 3 }).toISO(), kontrollera: 'BILDRÄTT SAKNAS: ghd | Skydda håret' } }, { json: { amne: 'Bort', status: 'ersatt', planerad_tid: '2027-01-01' } }];
data['Bygg underlag'] = kor(R.UNDERLAG); const u = data['Bygg underlag'][0].json;
assert(u.underlag.includes('F01') && u.underlag.includes('Gammalt') && !u.underlag.includes('Bort') && !u.underlag.includes('BILDRÄTT') && u.tider.length === 6 && u.storytider.length === 5);
const c = 'Vänta lite innan du borstar ut det, så hinner det göra jobbet. Hur gör du?';
const inl = { format: 'inlagg', amne: 'Bra', budskap: 'Ta lite', fakta: ['F14'], lank: 'har/schampo/torrschampo', caption: c, hashtags: '#a', alt: 'x', diskussion: 'Kunden tyckte rubriken var oklar. Vi skrev om den.', bilder: [{ typ: 'block', ton: 'rosa', rubrik: 'Ta lite,|*vänta sen*', produkter: ['416765'] }, { typ: 'delad', ton: 'svart', rubrik: 'Vänta', text: 'En stund', klipp: [[9474122, 1]] }, { typ: 'vitt', rubrik: 'Klart', produkter: ['395424'] }] };
const reel = { ...inl, format: 'reel', amne: 'Film', look: 'ren', lank: 'produkt', bilder: undefined, scener: [[27573266, 'ett'], [27523010, 'två'], [4218338, 'tre'], [6144277, 'fyr']].map(([k, t], i) => ({ klipp: [k, 0], tal: t, ...(i ? {} : { rubrik: 'Hej' }), ...(i === 3 ? { produkter: ['405518'] } : {}) })) };
const story = { ...inl, format: 'story', amne: 'Story', caption: '', bilder: [inl.bilder[0]] };
const kopia = (p, f) => { const q = JSON.parse(JSON.stringify(p)); f(q); return q };
const daliga = { pris: kopia(inl, p => p.caption = c + ' Nu 199 kr'), rabatt: kopia(inl, p => p.bilder[1].text = 'Spara 20 %'), medicin: kopia(reel, p => p.scener[1].tal = 'Den botar eksem'), produkt: kopia(inl, p => p.bilder[0].produkter = ['999']), klipp: kopia(reel, p => p.scener[0].klipp = [1, 0]), dubbel: kopia(reel, p => p.scener[1].klipp = [27573266, 0]), rost: kopia(reel, p => delete p.scener[2].tal), fakta: kopia(inl, p => p.fakta = ['F99']), rubrik: kopia(inl, p => p.bilder[0].rubrik = 'En alldeles för lång rubrik här'), rad: kopia(inl, p => p.bilder = [p.bilder[0], p.bilder[0], p.bilder[0]]), story: kopia(story, p => p.bilder[0].typ = 'vitt'), format: { format: 'x' }, tomt: { format: 'inlagg' }, lank: kopia(inl, p => p.lank = 'har/finnsej'), lank2: kopia(inl, p => p.lank = 'produkt') };
ag('Agent 5 Skaparen', [inl, reel, story, ...Object.values(daliga)]);
const k1 = kor(R.KONTROLL1)[0].json; data['Kontroll 1'] = [{ json: k1 }];
assert.deepStrictEqual(k1.fel.map(x => x.nr), Object.keys(daliga).map((_, i) => i + 4), 'alla dåliga ska fångas och inga bra: ' + JSON.stringify(k1.fel));
ag('Agent 7 Skaparen rättar', [inl, reel, story, kopia(reel, p => p.amne = 'Film 2'), daliga.pris]);
data['Kontroll 2'] = kor(R.KONTROLL2); assert.strictEqual(data['Kontroll 2'][0].json.poster.length, 4);
ag('Agent 8 Slutgranskaren', [{ nr: 1, godkand: true }, { nr: 2, godkand: true }, { nr: 3, godkand: true }, { nr: 4, godkand: false }]);
const v = data['Välj ut och tidsätt'] = kor(R.URVAL); assert.deepStrictEqual(v.map(x => x.json.amne), ['Film', 'Bra', 'Story']);
assert(v.every(x => x.json.status === 'utkast' && !x.json.media_url && x.json.kontrollera.startsWith('BILDRÄTT SAKNAS') && x.json.kontrollera.includes('Redaktionen: Kunden')));
assert.strictEqual(new Set(v.map(x => x.json.planerad_tid)).size, 3); assert(v[2].json.caption === ''); assert(v[1].json.produkt_url.endsWith(',https://www.baressoshop.se/har/schampo/torrschampo') && v[0].json.produkt_url === require('./produkter.json')['405518'].url);
const best = kor(R.BESTALL)[0].json.body; const m = JSON.parse(best.inputs.manus); assert.strictEqual(m.length, 3); require('fs').writeFileSync('/tmp/redmanus.json', best.inputs.manus);
data['Filer att vänta på'] = kor(R.LISTA); const kl = kor(R.KLARA, [200, 404, 200].map(statusCode => ({ json: { statusCode } }))); assert.strictEqual(kl.length, 2);
ag('Agent 5 Skaparen', []); data['Agent 5 Skaparen'][0].json.content[0].text = 'nej'; assert.throws(() => kor(R.KONTROLL1));
const f = R.flode(); const namn = new Set(f.nodes.map(n => n.name)); assert.strictEqual(namn.size, f.nodes.length); for (const [a, b] of Object.entries(f.connections)) { assert(namn.has(a)); b.main[0].forEach(x => assert(namn.has(x.node))) }
assert(!f.nodes.some(n => n.credentials)); console.log('Alla prov gick igenom.', f.nodes.length, 'noder,', Object.keys(daliga).length, 'felaktiga utkast stoppade');
