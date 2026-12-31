const assert = require('assert'), { TEXTER, lappa } = require('./tidlog.js');
const ag = n => ({ name: n, type: 'x.anthropic', position: [0, 0], credentials: { anthropicApi: { id: 'a' } }, parameters: { modelId: { value: 'm' }, options: { system: 'S ' + n, maxTokens: 5 }, messages: { values: [{ content: '=C ' + n }] } } });
const A = ['Agent 1 Idégivare', 'Agent 2 Restaurangägaren', 'Agent 3 Tillväxtstrategen', 'Agent 4 Faktagranskaren', 'Agent 5 Chefredaktören', 'Agent 6 Tidlog-experten'];
const kedja = ['Inte pausad', 'Hämta Instagram-historik', 'Tidigare inlägg', 'Bygg underlag', ...A, 'Tolka och kontrollera', 'Spara utkast'];
const gam = { nodes: kedja.map(n => A.includes(n) ? ag(n) : { name: n, type: 'y', position: [0, 0], parameters: n[0] === 'H' ? { url: '=u/media?fields=id,media_type,timestamp', options: {} } : { jsCode: "const txt=($json.content||[]).map(c=>c.text).join('');const lista=JSON.parse(txt).inlagg; if(!lista.length) throw new Error('Tom innehållsplan');\nreturn lista;" } }), connections: Object.fromEntries(kedja.slice(0, -1).map((a, i) => [a, { main: [[{ node: kedja[i + 1], type: 'main', index: 0 }]] }])) };
const orig = JSON.stringify(gam), j = lappa(gam); assert.strictEqual(JSON.stringify(gam), orig); assert.throws(() => lappa(j), /redan/);
const v = ['Inte pausad']; while (j.connections[v.at(-1)]) v.push(j.connections[v.at(-1)].main[0][0].node);
assert.strictEqual(v.length, j.nodes.length); assert.strictEqual(v.at(-1), 'Spara utkast'); assert(v.indexOf('Agent A Analytikern') === v.indexOf('Agent 1 Idégivare') - 1 && v.indexOf('Agent 7 Poängsättaren') === v.indexOf('Tolka och kontrollera') - 1);
for (const a of A) { const n = j.nodes.find(n => n.name === a); assert.strictEqual(n.parameters.options.system, 'S ' + a, 'instruktionerna ska vara orörda'); assert(n.parameters.messages.values[0].content.startsWith('=C ' + a)) }
const kod = j.nodes.find(n => n.name === 'Tolka och kontrollera').parameters.jsCode, svar = x => ({ first: () => ({ json: { content: [{ text: x }] } }) });
const P = (...x) => Object.fromEntries(['oppning', 'tydlighet', 'nytta', 'sanning', 'variation'].map((k, i) => [k, x[i]]));
const kor = p => new Function('$', '$json', 'console', kod)(n => svar(n.startsWith('Agent 6') ? JSON.stringify({ inlagg: [{ amne: 'A' }, { amne: 'B' }, { amne: 'C' }] }) : 'Här: ' + JSON.stringify(p)), { content: [{ text: 'fel nod' }] }, { log() { } }).map(x => x.amne).join('');
assert.strictEqual(kor([{ nr: 1, poang: P(2, 2, 1, 2, 1) }, { nr: 2, poang: P(1, 1, 1, 2, 2) }, { nr: 3, poang: P(2, 2, 2, 0, 2) }]), 'A'); assert.throws(() => kor([]), /nådde 8/); assert.strictEqual(kor([{ nr: '2', poang: P(2, 2, 2, 2, 2) }]), 'B');
assert(j.nodes.find(n => n.name === 'Agent 5 Chefredaktören').parameters.messages.values[0].content.includes('minst 8 av 10'));
console.log('Tidlogs tillägg ok');
