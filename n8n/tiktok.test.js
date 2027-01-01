const A = require('assert'), { TEXTER: T, tiktok, kopplaIn } = require('./tiktok.js');
const kor = (c, s) => new Function(...Object.keys(s), c)(...Object.values(s)), nod = o => n => ({ first: () => ({ json: o[n] }) });
const r = { id: 7, status: 'publicerad', typ: 'REELS', media_url: 'https://x.se/a.mp4', caption: 'Hej\n"citat"', hashtags: '#a #b' };
const f = (rad, redan = {}) => kor(T.FORBERED, { $: nod({ 'Hämta inlägget': rad }), $json: redan });
let u = f(r)[0].json; A.equal(u.body.variables.i.text, 'Hej\n"citat"\n\n#a #b'); A.equal(u.body.variables.i.mode, 'shareNow'); A(u.body.variables.i.metadata.tiktok.isAiGenerated);
A.deepEqual(f(r, { id: 3 }), [], 'redan skickad'); for (const x of [{ status: 'godkänd' }, { media_url: '' }, { media_url: 'http://x.se/a.jpg' }, { media_url: null }, { id: undefined }]) A.deepEqual(f({ ...r, ...x }), []);
u = f({ ...r, caption: 'x'.repeat(3000) })[0].json.body.variables.i.text; A(u.length <= 2200 && u.endsWith('#a #b'));
const bild = x => f({ ...r, ...x })[0].json.body.variables.i;
u = bild({ typ: 'CAROUSEL', amne: 'Ämne', media_url: 'https://x.se/1.jpg, https://x.se/2.jpg' }); A.deepEqual(u.assets, [{ image: { url: 'https://x.se/1.jpg' } }, { image: { url: 'https://x.se/2.jpg' } }]); A.equal(u.metadata.tiktok.title, 'Ämne'); A.equal(u.metadata.tiktok.isAiGenerated, false);
u = bild({ typ: 'STORIES', amne: 'x'.repeat(120), caption: '', hashtags: '', media_url: 'https://x.se/1.jpg' }); A.equal(u.text, 'AVSLUT'); A(u.metadata.tiktok.title.length <= 90);
A.equal(bild({ media_url: Array(12).fill('https://x.se/1.jpg').join() }).assets.length, 10); A.equal(bild({ typ: 'STORIES', media_url: 'https://x.se/1.mp4' }).assets.length, 1);
const till = k => kor(T.TILL, { $: nod({ 'Kontrollera innehåll': k }) }); A.equal(till({ id: 1 })[0].json.id, 1); A.equal(till({ id: 1, sista: true }).length, 1); A.equal(till({ id: 1, sista: false }).length, 0);
const t = json => kor(T.TOLKA, { $: nod({ 'Förbered': { id: 7 } }), $json: json })[0].json;
A(t({ body: { data: { createPost: { post: { id: 'p' } } } } }).ok); A(/fullt/.test(t({ body: { data: { createPost: { message: 'fullt' } } } }).meddelande)); A(/nej/.test(t({ body: { errors: [{ message: 'nej' }] } }).meddelande)); A(/tog slut/.test(t({ error: { message: 'tog slut' } }).meddelande)); A(!t({ statusCode: 500 }).ok);
const s = p => kor(T.RESULTAT, { $: nod({ 'Förbered': { id: 7 } }), $json: { body: { data: { post: p } } } })[0].json;
A.equal(s({ status: 'sent', externalLink: 'L' }).meddelande, 'TikTok: inlägg 7 publicerades. L'); A(!s({ status: 'error', error: { message: 'x' } }).ok); A(/inte bekräftat/.test(s({ status: 'sending' }).meddelande)); A(/inte bekräftat/.test(s(null).meddelande));
const fb = { nodes: ['Anropad av publiceringen', 'Hämta inlägget', 'Redan på Facebook', 'Logga Facebook', 'Gick det fel', 'Visa felet i schemat'].map(name => ({ name, type: 't', position: [0, 0], parameters: { filters: { conditions: [{}] }, columns: { value: {} }, conditions: {} } })) };
const w = tiktok(fb, T, 'baresso'); A.equal(w.nodes.length, 16); A(JSON.stringify(w).includes(T.KANAL.baresso) && !JSON.stringify(w).includes(T.KANAL.tidlog));
const namn = new Set(w.nodes.map(n => n.name)); for (const [k, v] of Object.entries(w.connections)) { A(namn.has(k)); v.main.flat().forEach(x => A(namn.has(x.node))) }
A.deepEqual(w.connections['Togs den emot'].main.map(a => a[0].node), ['Vänta på TikTok', 'Logga TikTok']);
const L = x => ({ main: [[{ node: x }]] }), pub = { nodes: ['Logga publicerad', 'Till Facebook', 'Lägg ut på Facebook också'].map(name => ({ name, position: [0, 0], parameters: {} })), connections: { 'Logga publicerad': L('Till Facebook'), 'Till Facebook': L('Lägg ut på Facebook också') } };
const en = kopplaIn(pub, 'X', T), tva = kopplaIn(en, 'X', T); for (const q of [en, tva]) { A.equal(q.nodes.length, 5); A.deepEqual(q.connections['Logga publicerad'].main[0].map(x => x.node), ['Till Facebook', 'Till TikTok']); A.equal(q.connections['Till Facebook'].main[0].length, 1); A.equal(q.connections['Till TikTok'].main[0][0].node, 'Lägg ut på TikTok också') }
A(JSON.stringify(w).includes('www.baressoshop.se') && !JSON.stringify(w).includes('AVSLUT'));
console.log('tiktok ok');
