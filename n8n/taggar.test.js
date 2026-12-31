const A = require('assert'), T = require('./taggar.js');
const kor = (c, s) => new Function(...Object.keys(s), c)(...Object.values(s));
const nod = o => n => ({ first: () => ({ json: [].concat(o[n])[0] }), all: () => [].concat(o[n]).map(json => ({ json })) });
const svar = ids => ids.map((id, i) => ({ json: { statusCode: 200, body: { data: [{ product_id: 900 + i, retailer_id: id, review_status: 'approved' }, { product_id: 1, retailer_id: '999999', review_status: 'approved' }] } } }));
const dela = (rad, delar, s) => kor(T.DELA, { $: nod({ 'Nästa godkända': rad, 'Kontrollera innehåll': { delar } }), $input: { all: () => s } }).map(x => x.json.body);
const lista = rad => kor(T.LISTA, { $: nod({ 'Nästa godkända': rad }) }).map(x => x.json.id);
const b = n => Array.from({ length: n }, (_, i) => ({ image_url: 'b' + i, is_carousel_item: true }));
// Listan
A.deepEqual(lista({ typ: 'REELS', produkt_id: '405518, 401330,405518' }), ['405518', '401330']);
for (const r of [{ typ: 'STORIES', produkt_id: '1' }, { typ: 'REELS', produkt_id: '' }, { typ: 'REELS', produkt_id: '1', kontrollera: 'x | UTAN TAGGAR' }]) A.deepEqual(lista(r), ['0']);
// Reel: bara id, inga lägen, och omslaget finns kvar
let d = dela({ typ: 'REELS', produkt_id: '405518,401330' }, [{ media_type: 'REELS', video_url: 'v', caption: 'c' }], svar(['405518', '401330']));
A.deepEqual(d, [{ media_type: 'REELS', video_url: 'v', caption: 'c', thumb_offset: 2500, product_tags: [{ product_id: '900' }, { product_id: '901' }] }]);
// Äldre serie: rätt produkt på rätt bild
d = dela({ typ: 'CAROUSEL', bildide: 'v2-ditt-har', produkt_id: '410232,404791,382938,405518' }, b(5), svar(['410232', '404791', '382938', '405518']));
A.deepEqual(d.map(x => x.product_tags?.map(t => t.product_id).join() || '-'), ['-', '900', '901', '902', '903']);
// Ny serie: läses ur manuset
const manus = JSON.stringify({ bilder: [{ produkter: [['379991', 'KM', 'x']] }, {}, { produkter: ['379991'] }] });
d = dela({ typ: 'CAROUSEL', bildide: 'r1', manus, produkt_id: '379991' }, b(3), svar(['379991'])); A.deepEqual(d.map(x => !!x.product_tags), [true, false, true]);
for (const t of d.flatMap(x => x.product_tags || [])) A(t.x > 0 && t.x < 1 && t.y > 0 && t.y < 1);
// Okänd, ej godkänd, trasigt svar, avstängd och Story: går ut utan tagg i stället för med fel tagg
const utan = (r, s, de = b(3)) => A(dela({ typ: 'CAROUSEL', bildide: 'r1', manus, produkt_id: '379991', ...r }, de, s).every(x => !x.product_tags));
utan({}, svar(['111111'])); utan({}, [{ json: { statusCode: 200, body: { data: [{ product_id: 5, retailer_id: '379991', review_status: 'rejected' }] } } }]);
utan({}, [{ json: { error: 'timeout' } }]); utan({}, []); utan({ kontrollera: 'UTAN TAGGAR' }, svar(['379991'])); utan({ typ: 'STORIES' }, svar(['379991']), [{ media_type: 'STORIES', image_url: 'b' }]); utan({ manus: 'trasigt' }, svar(['379991']));
// En halv serie får aldrig gå vidare
const samla = (n, fatt) => kor(T.SAMLA, { $: nod({ 'Dela upp': Array(n).fill({}) }), $input: { all: () => fatt.map(id => ({ json: { id } })) } });
A.deepEqual(samla(2, ['a', 'b']), [{ json: { ids: ['a', 'b'] } }]); A.deepEqual(samla(3, ['a', 'b']), []);
// Felvägen
const fel = (fore, json, taggar) => kor('return ' + T.TAGGFEL.slice(3, -2), { $: nod({ 'Dela upp': { body: taggar ? { product_tags: [1] } : {} } }), $prevNode: { name: fore }, $json: json });
A.equal(fel('Skapa container', { error: 'x' }, true), true); A.equal(fel('Skapa container', { error: 'x' }, false), false);
A.equal(fel('Publicera', { error: { error_subcode: 2207037 } }, true), true); A.equal(fel('Publicera', { error: 'timeout' }, true), false, 'oklart fel får aldrig köras om');
console.log('taggar ok');
