const A = require('assert'), { TEXTER: T, tiktok, kopplaIn } = require('./tiktok.js');
const kor = (c, s) => new Function(...Object.keys(s), c)(...Object.values(s)), nod = o => n => ({ first: () => ({ json: o[n] }) });
const r = { id: 7, status: 'publicerad', typ: 'REELS', media_url: 'https://x.se/a.mp4', caption: 'Hej\n"citat"', hashtags: '#a #b' };
const f = (rad, redan = {}) => kor(T.FORBERED, { $: nod({ 'Hämta inlägget': rad }), $json: redan });
let u = f(r)[0].json; A.equal(u.body.variables.i.text, 'Hej\n"citat"\n\n#a #b'); A.equal(u.body.variables.i.mode, 'shareNow'); A(u.body.variables.i.metadata.tiktok.isAiGenerated);
A.deepEqual(f(r, { id: 3 }), [], 'redan skickad'); for (const x of [{ status: 'godkänd' }, { typ: 'CAROUSEL' }, { typ: 'STORIES' }, { media_url: 'https://x.se/a.jpg' }, { id: undefined }]) A.deepEqual(f({ ...r, ...x }), []);
u = f({ ...r, caption: 'x'.repeat(3000) })[0].json.body.variables.i.text; A(u.length <= 2200 && u.endsWith('#a #b'));
const t = json => kor(T.TOLKA, { $: nod({ 'Förbered': { id: 7 } }), $json: json })[0].json;
A(t({ body: { data: { createPost: { post: { id: 'p' } } } } }).ok); A(/fullt/.test(t({ body: { data: { createPost: { message: 'fullt' } } } }).meddelande)); A(/nej/.test(t({ body: { errors: [{ message: 'nej' }] } }).meddelande)); A(/tog slut/.test(t({ error: { message: 'tog slut' } }).meddelande)); A(!t({ statusCode: 500 }).ok);
const s = p => kor(T.RESULTAT, { $: nod({ 'Förbered': { id: 7 } }), $json: { body: { data: { post: p } } } })[0].json;
A.equal(s({ status: 'sent', externalLink: 'L' }).meddelande, 'TikTok: inlägg 7 publicerades. L'); A(!s({ status: 'error', error: { message: 'x' } }).ok); A(/inte bekräftat/.test(s({ status: 'sending' }).meddelande)); A(/inte bekräftat/.test(s(null).meddelande));
const fb = { nodes: ['Anropad av publiceringen', 'Hämta inlägget', 'Redan på Facebook', 'Logga Facebook', 'Gick det fel', 'Visa felet i schemat'].map(name => ({ name, type: 't', position: [0, 0], parameters: { filters: { conditions: [{}] }, columns: { value: {} }, conditions: {} } })) };
const w = tiktok(fb, T, 'baresso'); A.equal(w.nodes.length, 16); A(JSON.stringify(w).includes(T.KANAL.baresso) && !JSON.stringify(w).includes(T.KANAL.tidlog));
const namn = new Set(w.nodes.map(n => n.name)); for (const [k, v] of Object.entries(w.connections)) { A(namn.has(k)); v.main.flat().forEach(x => A(namn.has(x.node))) }
A.deepEqual(w.connections['Togs den emot'].main.map(a => a[0].node), ['Vänta på TikTok', 'Logga TikTok']);
const pub = { nodes: [{ name: 'Lägg ut på Facebook också', position: [0, 0], parameters: {} }], connections: { 'Till Facebook': { main: [[{ node: 'Lägg ut på Facebook också' }]] } } };
A.equal(kopplaIn(pub, 'X').connections['Till Facebook'].main[0].length, 2); A.throws(() => kopplaIn(kopplaIn(pub, 'X'), 'X'));
console.log('tiktok ok');
