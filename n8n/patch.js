// Samlar ändringarna som ska in i n8n i en fil
const L = require('./lank.js'), K = require('./koder.js'), P = require('./produkter.json'), fs = require('fs'), B = 'https://www.baressoshop.se/har', u = (...x) => x.map(i => P[i].url);
const V = B + '/styling/vaermeskydd', T = B + '/schampo/torrschampo';
const rader = { 'v2-plattang': [...u('405518', '401330'), V], 'v3-s-skydd': [...u('401330', '405518'), V], 'p3-plattang': [...u('405518', '401330'), V], 'p5-torrschampo': [...u('395424', '416765'), T], 'v2-torrschampo': [...u('416765', '395424'), T], 'v2-ditt-har': [...u('410232', '404791', '382938', '405518'), B], 'v2-sluta': [B], 'v3-s-lockar': u('404791'), 'v3-s-inpackning': u('410232'), 'v2-fem-minuter': u('410232'), 'v2-gult': u('382938') };
const delar = L.medSida('@@KOD@@', '@@NOD@@').split('@@KOD@@');
fs.writeFileSync(__dirname + '/patch.json', JSON.stringify({ sidaFore: delar[0], sidaEfter: delar[1], facebook: L.FACEBOOK, regler: L.medRegler(K.REGLER), regler_gammal: K.REGLER, redaktion: JSON.parse(fs.readFileSync(__dirname + '/redaktion.json')), rader: Object.entries(rader).map(([bildide, l]) => ({ bildide, produkt_url: l.join(',') })) }));
