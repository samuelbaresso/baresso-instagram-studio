// Tillägg till Tidlogs flöde "1 Innehållsplan": analytiker först och poängkrav sist. De sex agenternas egna instruktioner rörs inte.
const { REELS, RAKNA, ANALYTIKER, POANG_TEXT, POANG, KRAV_TEXT } = require('./siffror.js');
const TEXTER = {
  REELS, RAKNA: RAKNA('Hämta Instagram-historik'),
  ANALYTIKER: 'Du ingår i redaktionen för Tidlogs Instagram. Tidlog är ett svenskt system för schema, tidrapportering, personalliggare och lön, riktat till ägare och chefer i personalintensiva företag, främst restauranger och caféer. ' + ANALYTIKER,
  POANGSATTARE: `Du är poängsättaren, den sista som läser innan inläggen når ägaren av Tidlog. Du läser som en upptagen restaurangägare som scrollar snabbt. Gäller inlägget en annan bransch (fältet bransch) läser du som chef i den branschen och räknar inte av för att det inte handlar om restaurang. Du skriver inte om något, du bedömer bara.
${POANG_TEXT}
Räkna av på tydlighet om fotot inte passar ämnet, till exempel alkohol som hälls upp i ett inlägg om personalsamtal. Räkna av på nytta om en van chef redan vet det. Räkna av på variation om fotona visar samma sak som i de senaste inläggen.
nr är inläggets plats i listan, det första är 1. Bedöm alla. Svara bara med JSON: [{"nr":1,"poang":{"oppning":2,"tydlighet":2,"nytta":1,"sanning":2,"variation":2},"skal":"kort"}]`,
  BEDOMNING: KRAV_TEXT.replace(/[{}]/g, ''),
  KRAV: '\n' + POANG + `{const pt=$('Agent 7 Poängsättaren').first().json.content.map(c=>c.text||'').join(''),a=pt.indexOf('['),b=pt.lastIndexOf(']');if(a<0||b<a)throw new Error('Poängsättaren svarade inte med en lista');
const m=new Map(JSON.parse(pt.slice(a,b+1)).map(x=>[Number(x.nr),x])),kvar=lista.filter((p,i)=>haller(m.get(i+1))),bort=lista.map((p,i)=>[p,m.get(i+1)]).filter(([,x])=>!haller(x)).map(([p,x])=>p.amne+' ('+poang(x)+' av 10): '+(x?.skal||'saknar bedömning'));
if(bort.length)console.log('Under poängkravet: '+bort.join('; '));if(!kvar.length)throw new Error('Inget inlägg nådde 8 av 10: '+bort.join('; '));lista.splice(0,lista.length,...kvar)}`,
};
function lappa(gammalt, T = TEXTER) {
  const j = JSON.parse(JSON.stringify(gammalt)), N = n => { const x = j.nodes.find(x => x.name === n); if (!x) throw new Error('saknar ' + n); return x }, k = (a, b) => { j.connections[a] = { main: [[{ node: b, type: 'main', index: 0 }]] } };
  const byt = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('ser annorlunda ut: ' + a.slice(0, 50)); return s.replace(a, () => b) };
  if (j.nodes.some(n => n.name === 'Agent A Analytikern')) throw new Error('redan lappat');
  const ny = (mall, name, dx, dy, f) => { const n = JSON.parse(JSON.stringify(N(mall))); n.id = crypto.randomUUID(); n.name = name; n.position = [n.position[0] + dx, n.position[1] + dy]; f(n); j.nodes.push(n) };
  const hist = N('Hämta Instagram-historik'); hist.parameters.url = byt(hist.parameters.url, 'media_type,timestamp', 'media_type,media_product_type,timestamp');
  const kod = (name, dx, jsCode) => ny('Bygg underlag', name, 0, 0, n => { n.parameters = { jsCode }; n.position = [hist.position[0] + dx, hist.position[1] - 220]; delete n.executeOnce });
  kod('Reels att mäta', 0, T.REELS); kod('Räkna siffror', 440, T.RAKNA);
  ny('Hämta Instagram-historik', 'Reels tittartid', 220, -220, n => { n.parameters.url = "={{ $('Inställningar').first().json.meta_bas }}/{{ $json.id }}/insights?metric=ig_reels_avg_watch_time,reels_skip_rate"; n.parameters.options = { timeout: 60000, response: { response: { neverError: true } } }; n.onError = 'continueRegularOutput'; n.alwaysOutputData = true; delete n.executeOnce });
  const agent = (mall, name, dx, dy, system, content, maxTokens) => ny(mall, name, dx, dy, n => { n.parameters.options = { ...n.parameters.options, system, maxTokens }; n.parameters.messages = { values: [{ content }] } });
  agent('Agent 1 Idégivare', 'Agent A Analytikern', 0, 220, T.ANALYTIKER, "={{ $('Räkna siffror').first().json.siffror }}\n\nDE SENASTE INLÄGGENS STIL:\n{{ JSON.stringify($('Bygg underlag').first().json.senast) }}", 4000);
  agent('Agent 6 Tidlog-experten', 'Agent 7 Poängsättaren', 0, 220, T.POANGSATTARE, "={{ $('Bygg underlag').first().json.underlag }}\n\nINLÄGGEN ATT POÄNGSÄTTA:\n{{ $json.content.map(c=>c.text||'').join('') }}", 4000);
  for (const n of ['Agent 1 Idégivare', 'Agent 3 Tillväxtstrategen', 'Agent 5 Chefredaktören']) { const v = N(n).parameters.messages.values[0]; v.content += "\n\nANALYTIKERN (läs siffrorna, bygg på det som fungerat och ta med veckans test):\n{{ $('Agent A Analytikern').first().json.content.map(c=>c.text||'').join('') }}" }
  N('Agent 5 Chefredaktören').parameters.messages.values[0].content += '\n\n' + T.BEDOMNING;
  const t = N('Tolka och kontrollera').parameters; t.jsCode = byt(byt(t.jsCode, '($json.content||[])', "($('Agent 6 Tidlog-experten').first().json.content||[])"), "throw new Error('Tom innehållsplan');", "throw new Error('Tom innehållsplan');" + T.KRAV);
  k('Hämta Instagram-historik', 'Reels att mäta'); k('Reels att mäta', 'Reels tittartid'); k('Reels tittartid', 'Räkna siffror'); k('Räkna siffror', 'Tidigare inlägg');
  k('Bygg underlag', 'Agent A Analytikern'); k('Agent A Analytikern', 'Agent 1 Idégivare'); k('Agent 6 Tidlog-experten', 'Agent 7 Poängsättaren'); k('Agent 7 Poängsättaren', 'Tolka och kontrollera');
  return j;
}
module.exports = { TEXTER, lappa };
