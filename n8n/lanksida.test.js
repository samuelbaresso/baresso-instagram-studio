const a = require('assert'), { KOD } = require('./lanksida.js');
const kor = r => new Function('$input', KOD)({ all: () => r.map(json => ({ json })) })[0].json;
const B = 'https://www.baressoshop.se/', K = B + 'har/styling/vaermeskydd', P = B + 'har/x/produkt-ett', h = n => new Date(Date.now() + n * 36e5).toISOString();
const r = (id, status, t, url = P, typ = 'IMAGE') => ({ id: 1, bildide: id, status, planerad_tid: h(t), produkt_url: url, typ, amne: 'x' });
let s = kor([r('a', 'publicerad', -50), r('b', 'publicerad', -2, P + ',' + K, 'STORIES'), r('hemlig', 'väntar', -1), r('hemlig2', 'godkänd', 5), r('hemlig3', 'utkast', 1), r('film', 'publicerad', -9, P, 'REELS'), r('utan', 'publicerad', -1, '')]);
a.deepEqual(s.inlagg.map(x => x.id), ['b', 'film', 'a']); a(!JSON.stringify(s).includes('hemlig')); a.equal(s.inlagg[0].mal.url, K); a.equal(s.inlagg[0].produkter.length, 1); a(s.inlagg[1].bild.endsWith('film.mp4')); a.equal(s.inlagg[2].produkter.length, 0);
a(Math.abs(new Date(s.nasta) - Date.now() - 5 * 36e5) < 5000); a.equal(kor([r('x', 'godkänd', -3)]).nasta, null); a.equal(kor([{}]).inlagg.length, 0);
console.log('lanksida ok');
