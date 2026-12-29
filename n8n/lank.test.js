const assert = require('assert'), fs = require('fs'), L = require('./lank.js'), K = require('./koder.js'), P = require('./produkter.json');
const A = Object.getPrototypeOf(async () => {}).constructor, g = P['405518'].url, b = P['401330'].url, kat = 'https://www.baressoshop.se/har/styling/vaermeskydd';
const fb = L.medFacebook(fs.readFileSync(process.env.SKICKA || '/home/claude/ig/fb/skicka.js', 'utf8'));
const skicka = async (typ, produkt_url) => { let text = null; const helpers = { httpRequest: async o => { if (o.body?.message !== undefined) text = o.body.message; if (o.body?.description !== undefined) text = o.body.description; return { id: '1', video_id: '2', success: true } } };
  const r = await new A('$', '$json', fb).call({ helpers }, n => ({ first: () => ({ json: n === 'Förbered' ? { id: 1, typ, urls: ['https://x/a.jpg'], text: 'Hej' } : { id: 1, bildide: 'v2-x', produkt_url } }) }), { access_token: 'x' }); assert(r[0].json.ok, r[0].json.meddelande); return text };
const rad = (bildide, typ, produkt_url) => ({ json: { bildide, typ, produkt_url } });
(async () => {
  assert.strictEqual(await skicka('CAROUSEL', g), 'Hej\n\nDu hittar den här: ' + g + '?utm_source=facebook&utm_medium=social&utm_campaign=v2-x');
  assert((await skicka('REELS', [g, b, kat].join())).includes('Se urvalet här: ' + kat + '?utm')); assert.strictEqual(await skicka('CAROUSEL', [g, b].join()), 'Hej'); assert.strictEqual(await skicka('CAROUSEL', ''), 'Hej'); assert.strictEqual(await skicka('CAROUSEL', 'https://elak.se/x'), 'Hej');
  const html = '<main>x' + ['aa-1.jpg', 'bb.mp4', 'cc-1.jpg', 'okand-1.jpg'].map((f, i) => `<details class="r" id="k${i}"><img src="https://s/media/${f}"><div class="vy"><div class="ram sto"><div class="topp">b</div><img src="x"></div></div><div class="kn"><a>Godkänn</a></div></details>`).join('') + '</main>';
  const kod = L.medSida('return [{json:{html:' + JSON.stringify(html) + ',titel:"T"}}];', 'Alla inlägg');
  const rader = [rad('aa', 'STORIES', [g, b, kat].join()), rad('bb', 'REELS', g), rad('cc', 'CAROUSEL', 'https://www.baressoshop.se/har')];
  const u = (await new A('$', '$now', kod)(() => ({ all: () => rader }), null))[0].json; const d = u.html.split('<details').slice(1); assert.strictEqual(u.titel, 'T');
  assert(d[0].includes('Länkdekal: <a href="' + kat) && d[0].includes('Värmeskydd (förslag)') && d[1].includes('Produkttaggar') && d[1].includes('ghd Bodyguard') && !d[1].includes('class="dk"') && d[2].includes('Hårvård') && !d[2].includes('Produkttaggar') && !d[3].includes('class="lk"'));
  const regler = L.medRegler(K.REGLER), prov = (urls, svar) => new Function('$', '$input', regler)(n => ({ first: () => ({ json: { id: 1 } }), all: () => urls.map(url => ({ json: { url } })) }), { all: () => svar.map(json => ({ json })) })[0].json.fel;
  const sida = s => ({ statusCode: 200, data: '<script type="application/ld+json">' + JSON.stringify({ '@type': 'Product', offers: { availability: 'https://schema.org/' + s } }) + '</script>' });
  assert.strictEqual(prov([g, kat], [sida('InStock'), { statusCode: 200, data: '' }]), ''); assert(/Slut/.test(prov([g, kat], [sida('OutOfStock'), { statusCode: 200 }]))); assert(/inte att läsa/.test(prov([kat], [{ statusCode: 404 }]))); assert(/inte i svenska/.test(prov(['https://elak.se/'], [{ statusCode: 200 }]))); assert(/hittades inte/.test(prov([kat + '/pahittad'], [{ statusCode: 200, data: '' }])));
  console.log('Länkproven gick igenom');
})().catch(e => { console.error(e); process.exit(1) });
