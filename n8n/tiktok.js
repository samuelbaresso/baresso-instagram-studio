// TikTok via Buffer. Körs efter att en Reel har publicerats på Instagram. Ett fel här påverkar aldrig Instagram eller Facebook.
const KANAL = { tidlog: '6b380300ff36e1dda277b446', baresso: '6b380765ff36e1dda27818cb' };
// Spärren skrivs innan filmen skickas. Blir svaret oklart skickas den alltså aldrig en gång till.
// Reels går ut som film, karuseller och Stories som bildinlägg (TikTok har ingen väg för automatiska Stories). Högst 10 bilder.
const FORBERED = `const r=$('Hämta inlägget').first().json;
if($json.id||!r.id||r.status!=='publicerad') return [];
const urls=String(r.media_url||'').split(',').map(s=>s.trim()).filter(u=>/^https:\\/\\/\\S+$/i.test(u));
const filmer=urls.filter(u=>/\\.(mp4|mov)$/i.test(u)), bilder=urls.filter(u=>/\\.(jpe?g|webp|png)$/i.test(u)).slice(0,10), film=!bilder.length&&filmer.length>0;
if(!film&&!bilder.length) return [];
const taggar=String(r.hashtags||'').trim(), text=String(r.caption||'').trim()||'AVSLUT', plats=2200-(taggar?taggar.length+2:0);
const hel=[text.length>plats?text.slice(0,plats-1).trim()+'…':text,taggar].filter(Boolean).join('\\n\\n');
const rubrik=String(r.amne||'').trim(), tiktok={isBrandOrganic:true,isAiGenerated:film};
if(!film&&rubrik) tiktok.title=rubrik.length>90?rubrik.slice(0,89).trim()+'…':rubrik;
const assets=film?[{video:{url:filmer[0],metadata:{thumbnailOffset:2500}}}]:bilder.map(url=>({image:{url}}));
return [{json:{id:r.id,body:{query:'mutation($i:CreatePostInput!){createPost(input:$i){__typename ... on PostActionSuccess{post{id status}} ... on MutationError{message}}}',variables:{i:{channelId:'KANALID',text:hel,schedulingType:'automatic',mode:'shareNow',assets,metadata:{tiktok}}}}}}];`;
const AVSLUT = { tidlog: 'Läs mer på tidlog.se', baresso: 'Hitta mer på www.baressoshop.se' };
// En Story-serie skickas en enda gång, när sista delen är ute på Instagram
const TILL = `const k=$('Kontrollera innehåll').first().json;
return k.sista===false?[]:[{json:{id:k.id}}];`;
const TOLKA = `const id=$('Förbered').first().json.id, b=($json.body||{}), p=b.data&&b.data.createPost, post=p&&p.post;
if(post&&post.id) return [{json:{id,ok:true,post:post.id,body:{query:'query($i:PostInput!){post(input:$i){id status externalLink error{message}}}',variables:{i:{id:post.id}}}}}];
const varfor=(p&&p.message)||(b.errors&&b.errors[0]&&b.errors[0].message)||($json.error&&($json.error.message||$json.error))||('svar '+($json.statusCode||'saknas'));
return [{json:{id,ok:false,meddelande:('TikTok: inlägg '+id+' gick inte att skicka: '+varfor).slice(0,400)}}];`;
const RESULTAT = `const id=$('Förbered').first().json.id, p=(($json.body||{}).data||{}).post||{};
if(p.status==='sent') return [{json:{id,ok:true,meddelande:'TikTok: inlägg '+id+' publicerades.'+(p.externalLink?' '+p.externalLink:'')}}];
if(p.status==='error') return [{json:{id,ok:false,meddelande:('TikTok: inlägg '+id+' stoppades: '+((p.error&&p.error.message)||'okänt fel')).slice(0,400)}}];
return [{json:{id,ok:true,meddelande:'TikTok: inlägg '+id+' är skickat men inte bekräftat ('+(p.status||'inget svar')+'). Titta i Buffer.'}}];`;

function tiktok(fb, T, konto) {
  const N = n => { const x = fb.nodes.find(x => x.name === n); if (!x) throw new Error('saknar ' + n); return JSON.parse(JSON.stringify(x)) };
  const nodes = [], con = {}, id = () => crypto.randomUUID();
  const ny = (n, name, x, y = 0) => { n.id = id(); n.name = name; n.position = [x * 220, y]; if (n.webhookId) n.webhookId = id(); nodes.push(n); return n };
  const kod = (name, jsCode, x, y) => ny({ parameters: { jsCode }, type: 'n8n-nodes-base.code', typeVersion: 2 }, name, x, y);
  const buffer = (name, x, y) => ny({ parameters: { method: 'POST', url: 'https://api.buffer.com', authentication: 'genericCredentialType', genericAuthType: 'httpBearerAuth', sendBody: true, specifyBody: 'json', jsonBody: '={{ JSON.stringify($json.body) }}', options: { timeout: 120000, response: { response: { neverError: true, fullResponse: true, responseFormat: 'json' } } } }, type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, credentials: { httpBearerAuth: { id: 'hrwBmEpzRa1qvoiY', name: 'Buffer TikTok' } }, onError: 'continueRegularOutput' }, name, x, y);
  const led = (a, b, ut = 0) => { const m = (con[a] ??= { main: [] }).main; while (m.length <= ut) m.push([]); m[ut].push({ node: b, type: 'main', index: 0 }) };
  ny(N('Anropad av publiceringen'), 'Anropad av publiceringen', 0);
  ny(N('Hämta inlägget'), 'Hämta inlägget', 1);
  const s = ny(N('Redan på Facebook'), 'Redan på TikTok', 2); s.parameters.filters.conditions[0].keyValue = '=TikTok: inlägg {{ $json.id }} påbörjat.'; s.alwaysOutputData = true;
  kod('Förbered', T.FORBERED.replace('KANALID', T.KANAL[konto]).replace('AVSLUT', T.AVSLUT[konto]), 3);
  const logg = (name, v, x, y) => { const l = ny(N('Logga Facebook'), name, x, y); l.parameters.columns.value = { flode: 'tiktok', ...v }; return l };
  logg('Spärra', { niva: 'ok', meddelande: "=TikTok: inlägg {{ $('Förbered').first().json.id }} påbörjat." }, 4);
  kod('Hämta tillbaka', "return $('Förbered').all();", 5);
  buffer('Skicka till Buffer', 6); kod('Tolka svaret', T.TOLKA, 7);
  const gick = ny(N('Gick det fel'), 'Togs den emot', 8); gick.parameters.conditions.conditions = [{ id: 'c1', leftValue: '={{ $json.ok }}', rightValue: '', operator: { type: 'boolean', operation: 'true', singleValue: true } }];
  ny({ parameters: { amount: 5, unit: 'minutes' }, type: 'n8n-nodes-base.wait', typeVersion: 1.1, webhookId: 'x' }, 'Vänta på TikTok', 9, -120);
  kod('Fråga om status', "return [{json:{body:$('Tolka svaret').first().json.body}}];", 10, -120); buffer('Läs status', 11, -120); kod('Resultat', T.RESULTAT, 12, -120);
  logg('Logga TikTok', { niva: "={{ $json.ok ? 'ok' : 'fel' }}", meddelande: '={{ $json.meddelande }}' }, 13);
  kod('Bara fel', "const n=$('Tolka svaret').first().json; let r=n; if(n.ok) r=$('Resultat').first().json; return r.ok?[]:[{json:{id:r.id,meddelande:r.meddelande}}];", 14);
  const v = ny(N('Visa felet i schemat'), 'Visa felet i schemat', 15); v.parameters.filters.conditions[0].keyValue = '={{ $json.id }}'; v.parameters.columns.value = { fel: '={{ $json.meddelande }}' };
  const rad = ['Anropad av publiceringen', 'Hämta inlägget', 'Redan på TikTok', 'Förbered', 'Spärra', 'Hämta tillbaka', 'Skicka till Buffer', 'Tolka svaret', 'Togs den emot', 'Vänta på TikTok', 'Fråga om status', 'Läs status', 'Resultat', 'Logga TikTok', 'Bara fel', 'Visa felet i schemat'];
  rad.slice(1).forEach((b, i) => led(rad[i], b)); led('Togs den emot', 'Logga TikTok', 1);
  return { nodes, connections: con };
}
// Kopplar in TikTok efter Logga publicerad, bredvid Facebook. Går att köra på ett flöde där det redan är inkopplat.
function kopplaIn(pub, flodesid, T) {
  const w = JSON.parse(JSON.stringify({ nodes: pub.nodes, connections: pub.connections })), egna = ['Lägg ut på TikTok också', 'Till TikTok'];
  w.nodes = w.nodes.filter(n => !egna.includes(n.name)); egna.forEach(n => delete w.connections[n]);
  for (const c of Object.values(w.connections)) c.main = c.main.map(u => (u || []).filter(x => !egna.includes(x.node)));
  const f = w.nodes.find(n => n.name === 'Lägg ut på Facebook också'), tf = w.nodes.find(n => n.name === 'Till Facebook');
  const t = JSON.parse(JSON.stringify(f)); t.id = crypto.randomUUID(); t.name = egna[0]; t.position = [f.position[0], f.position[1] + 360]; t.onError = 'continueRegularOutput';
  t.parameters.workflowId = { __rl: true, mode: 'id', value: flodesid }; t.parameters.options = { waitForSubWorkflow: false };
  w.nodes.push(t, { parameters: { jsCode: T.TILL }, id: crypto.randomUUID(), name: egna[1], type: 'n8n-nodes-base.code', typeVersion: 2, position: [tf.position[0], tf.position[1] + 360] });
  w.connections['Logga publicerad'].main[0].push({ node: egna[1], type: 'main', index: 0 }); w.connections[egna[1]] = { main: [[{ node: egna[0], type: 'main', index: 0 }]] }; return w;
}
const TEXTER = { KANAL, AVSLUT, TILL, FORBERED, TOLKA, RESULTAT };
module.exports = { TEXTER, tiktok, kopplaIn };
if (require.main === module) require('fs').writeFileSync(__dirname + '/tiktok.json', JSON.stringify({ TEXTER, TIKTOK: tiktok.toString(), KOPPLA: kopplaIn.toString() }));
