// Underlaget till länksidan (länken i Instagramprofilen). Bara publicerade inlägg lämnas ut, aldrig utkast eller sådant som väntar.
const { GEMENSAM } = require('./lank.js');
const MEDIA = 'https://samuelbaresso.github.io/baresso-instagram-studio/media/';
const KOD = GEMENSAM + `const MEDIA='${MEDIA}',rader=$input.all().map(x=>x.json).filter(r=>r.id),tid=r=>new Date(r.planerad_tid).getTime(),nu=Date.now();
const inlagg=rader.filter(r=>r.status==='publicerad'&&r.bildide&&lankar(r).length).sort((a,b)=>tid(b)-tid(a)).slice(0,40).map(r=>{const l=lankar(r),m=mal(r)||l[0];return {id:r.bildide,typ:r.typ,amne:r.amne,bild:MEDIA+r.bildide+(r.typ==='REELS'?'.mp4':'-1.jpg'),mal:{url:m.u,namn:m.namn},produkter:l.filter(x=>x.slag==='Produkt'&&x.u!==m.u).map(x=>({url:x.u,namn:x.namn}))}});
// Nästa godkända tid, så att GitHub vet när det är lönt att fråga igen. Inget om vad inlägget innehåller.
const nasta=rader.filter(r=>r.status==='godkänd').map(tid).filter(t=>t>nu-2*36e5).sort((a,b)=>a-b)[0];
return [{json:{inlagg,nasta:nasta?new Date(nasta).toISOString():null}}];`;
const flode = () => {
  const id = () => require('crypto').randomUUID(), n = (name, type, typeVersion, parameters, i, extra = {}) => ({ id: id(), name, type: 'n8n-nodes-base.' + type, typeVersion, parameters, position: [i * 230, 0], ...extra });
  const nodes = [
    n('Länksidan frågar', 'webhook', 2, { path: 'baresso-lankar', responseMode: 'responseNode', options: {} }, 0, { webhookId: id() }),
    n('Alla inlägg', 'dataTable', 1.1, { operation: 'get', dataTableId: { __rl: true, mode: 'name', value: 'ba_inlagg' }, returnAll: true }, 1, { alwaysOutputData: true }),
    n('Bara publicerade', 'code', 2, { jsCode: KOD }, 2),
    n('Svara', 'respondToWebhook', 1.4, { respondWith: 'json', responseBody: '={{ JSON.stringify($json) }}', options: {} }, 3)];
  const connections = Object.fromEntries(nodes.slice(0, -1).map((x, i) => [x.name, { main: [[{ node: nodes[i + 1].name, type: 'main', index: 0 }]] }]));
  return { nodes, connections };
};
module.exports = { KOD };
if (require.main === module) require('fs').writeFileSync(__dirname + '/lanksida.json', JSON.stringify(flode()));
