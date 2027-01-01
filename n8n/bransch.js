// Tidlog: restaurang är huvudkunden, men ungefär vart fjärde inlägg av varje format handlar om en annan bransch.
const FOTO = {
  BUTIK: '8387128 två personer väljer kläder i butik, 8311898 säljare i klädbutik, 7679884 kund vid kassan, 17315932 hänger upp kläder',
  VERKSTAD: '8986105 mekaniker under bil på lyft, 8985915 mekaniker vid öppen motorhuv, 20872011 tom verkstad, 6870316 mekaniker rullar däck, 32152039 bil på lyft, 9626877 mekaniker lutad över motor, 8985916 mekaniker vid verktygsbänk',
  BYGG: '12314551 byggarbetare på ställning, 19250066 arbetslag i varselväst på gatan, 901941 två byggarbetare i hjälm, 8961260 två personer i hjälm på byggplats, 6082416 cementblandare, 41640872 byggställning',
  LIVSMEDEL: '8476592 butiksbiträde i förkläde vid kassan, 4199488 kassörska packar varor, 5380920 personal framför kyldisken, 8475165 handlare i butiksdörren',
  KONTOR: '8112126 advokat skriver vid skrivbord, 8730366 kvinna med skrivplatta på kontor, 7876191 advokat i möte, 7876045 genomgång av papper, 6077089 bokhylla på advokatbyrå',
  SALONG: '7823407 ljus tom salong, 3992850 frisörstolar, 3993308 frisörstol nära, 7750101 salongsplats med rund spegel, 3993137 salong med lampor',
  LAGER: '4480797 tre lagerarbetare uppifrån, 4480982 lagerpersonal bland hyllor, 4480983 arbetslag på lager, 4481324 personal i lagergång, 38136632 man med platta på lager',
};
const NAMN = { FLERA: 'flera branscher i samma inlägg (visa minst tre olika arbetsplatser och säg tydligt att Tidlog inte bara är för restauranger)', BUTIK: 'butiker', VERKSTAD: 'bilverkstäder', BYGG: 'byggföretag', LIVSMEDEL: 'livsmedelsbutiker', KONTOR: 'advokatbyråer och andra kontor', SALONG: 'frisörer och salonger', LAGER: 'lager' };
const FAKTA = `
BRANSCHER: Huvudkunden är restauranger, caféer och barer. Tidlog passar också andra personalintensiva företag: butiker, verkstäder, byggföretag, livsmedelsbutiker, kontor och advokatbyråer, salonger och lager. Funktionerna är desamma. Budskapen får vara desamma: schema, stämpling, frånvaro och lön på samma ställe. Påstå aldrig att Tidlog är specialbyggt för en viss bransch, har branschanpassade funktioner, räknar debiterbar tid, hanterar projekt eller följer ett visst kollektivavtal. Nämn aldrig antal kunder eller kundnamn.
PERSONALLIGGARE PER BRANSCH (Skatteverket): kravet gäller restaurang, bygg, fordonsservice, kropps- och skönhetsvård, tvätteri samt livsmedels- och tobaksgrossister. Det gäller INTE vanliga butiker, livsmedelsbutiker, kontor eller lager. Bygg har egna regler, så nämn aldrig personalliggare i inlägg om bygg.`;
// Läggs in i Bygg underlag
const UNDERLAG = `
// BRANSCHER: när de tre senaste inläggen av ett format alla handlat om restaurang beställs ett från en annan bransch
const BFOTO=${JSON.stringify(FOTO)}, BNAMN=${JSON.stringify(NAMN)}, bransch=r=>las(r).bransch||'RESTAURANG';
const branschfoton=Object.fromEntries(Object.entries(BFOTO).map(([k,v])=>[k,v.match(/\\d{5,9}/g)])); {const v=Object.values(branschfoton);branschfoton.FLERA=[0,1,2,3,4,5,6].flatMap(i=>v.map(x=>x[i]).filter(Boolean))}
const ganger=Object.fromEntries(Object.keys(BNAMN).map(k=>[k,raknas.filter(r=>bransch(r)===k).length])), ko=Object.keys(BNAMN).sort((a,b)=>ganger[a]-ganger[b]);
const dags=t=>{const s=raknas.filter(r=>r.typ===t).slice(0,3);return s.length===3&&s.every(r=>bransch(r)==='RESTAURANG')}, branschkrav={};
if(nr>0&&dags('REELS')) branschkrav.REELS=ko.shift(); if(lediga.length>nr){const b=ko[0]; for(const t of ['CAROUSEL','STORIES']) if(dags(t)) branschkrav[t]=b}
const kravtext=Object.entries(branschkrav).map(([t,b])=>'Exakt ett '+t+' ska handla om '+BNAMN[b]+' (bransch '+b+'). Välj foton bland: '+(b==='FLERA'?Object.entries(BFOTO).map(([k,v])=>k+': '+v).join('; '):BFOTO[b])+'.').join(' ');
const branschtext='BRANSCH: '+(kravtext||'Den här gången handlar alla inlägg om restaurang, café eller bar.')+(kravtext?' Använd bara de fotona i det inlägget, och skriv om den arbetsplatsens vardag, inte om kök eller servering. Alla övriga inlägg handlar om restaurang, café eller bar.':'')+'\\n';
`;
const LAGTILL = {
  'Agent 2 Restaurangägaren': ' När en idé gäller en annan bransch än restaurang läser du den i stället som chef i den branschen: känns vardagen äkta, eller är det ett restauranginlägg med bytt bild?',
  'Agent 5 Chefredaktören': ' BRANSCH: varje manus har fältet bransch, direkt efter pelare: RESTAURANG, FLERA, BUTIK, VERKSTAD, BYGG, LIVSMEDEL, KONTOR, SALONG eller LAGER. Följ raden BRANSCH i underlaget exakt. Allt som inte är beställt för en annan bransch är RESTAURANG. I inlägg om andra branscher används helst bara foton. De enda vyerna som får visas där är ansokan och lonekorning, eftersom de andra skärmbilderna visar kockar och servitörer.',
  'Agent 6 Tidlog-experten': ' BRANSCH: behåll fältet bransch i varje manus. Handlar inlägget om en annan bransch än restaurang: kontrollera att foton, ord och exempel hör till den branschen, att bara vyerna ansokan och lonekorning används, och att personalliggare bara nämns där faktabasen säger att kravet gäller.',
};
// Läggs in i Tolka och kontrollera
const KONTROLL = ` const bransch=String(p.manus?.bransch||'RESTAURANG').toUpperCase(), annan=bransch!=='RESTAURANG'; bnu=bransch;
 const ord=JSON.stringify([p.amne,p.caption,p.hashtags,p.manus]);
 if(annan&&branschkrav[p.typ]!==bransch) f='bransch '+bransch+' är inte beställd för '+p.typ; else if(annan&&branschklar.has(p.typ)) f='branschen är redan med';
 else if(annan&&(p.manus.scener||p.manus.bilder||[]).some(x=>SK.includes(x.typ)&&(p.manus.scener||['narbild','fotoskarm','3d'].includes(x.layout))&&!['ansokan','lonekorning'].includes(x.typ))) f='vy med restaurangroller i inlägg om '+bransch;
 else if(annan&&!['VERKSTAD','SALONG'].includes(bransch)&&/personalliggar|skatteverket/i.test(ord)) f='personalliggare i fel bransch';
 if(!f)`;

function brancha(gammalt, T) {
  const j = JSON.parse(JSON.stringify(gammalt)), N = n => { const x = j.nodes.find(x => x.name === n); if (!x) throw new Error('saknar ' + n); return x };
  const byt = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('ser annorlunda ut: ' + a.slice(0, 60)); return s.replace(a, () => b) };
  const u = N('Bygg underlag').parameters; if (u.jsCode.includes('branschkrav')) throw new Error('redan lappat');
  u.jsCode = byt(u.jsCode, 'const grupp={};', T.UNDERLAG + 'const grupp={};');
  u.jsCode = byt(u.jsCode, "pelare:m.pelare||'?',", "pelare:m.pelare||'?',bransch:m.bransch||'RESTAURANG',");
  u.jsCode = byt(u.jsCode, "= ett foto utan Tidlog.\";", "= ett foto utan Tidlog.\"+" + JSON.stringify(T.FAKTA) + ";");
  u.jsCode = byt(u.jsCode, "+uppdrag+mix+", "+uppdrag+branschtext+mix+");
  u.jsCode = byt(u.jsCode, "senast,underlag:", "senast,branschkrav,branschfoton,underlag:");
  const m6 = N('Agent 6 Tidlog-experten').parameters.messages.values[0];
  m6.content = byt(m6.content, "{{ $('Bygg underlag').first().json.fotolista.join(', ') }}", "{{ $('Bygg underlag').first().json.fotolista.join(', ') }}\nFOTON FÖR ANDRA BRANSCHER:\n{{ JSON.stringify($('Bygg underlag').first().json.branschfoton) }}");
  let antal = 0;
  for (const n of j.nodes.filter(n => n.name.startsWith('Agent'))) { const o = n.parameters.options;
    const fore = o.system; o.system = o.system.replace('riktat till ägare och chefer på restauranger och caféer.', 'riktat till ägare och chefer i personalintensiva företag. Huvudkunden är restauranger, caféer och barer, men Tidlog passar också butiker, verkstäder, byggföretag, livsmedelsbutiker, kontor, salonger och lager, och det ska följarna märka då och då.').replace('realistiska foton från restaurang, café och bar,', 'realistiska foton från verkliga arbetsplatser, oftast restaurang, café och bar,');
    if (o.system !== fore) antal++; o.system += T.LAGTILL[n.name] || '' }
  if (antal < 5) throw new Error('bara ' + antal + ' agenter ändrade');
  const e = N('Agent 5 Chefredaktören').parameters.options; e.system = e.system.split('"pelare":"IGENKÄNNING",').join('"pelare":"IGENKÄNNING","bransch":"RESTAURANG",').split('"pelare":"HJÄLP",').join('"pelare":"HJÄLP","bransch":"RESTAURANG",');
  const t = N('Tolka och kontrollera').parameters;
  t.jsCode = byt(t.jsCode, 'const {lediga,nr,fotolista,senast}=', 'let bnu="RESTAURANG"; const branschklar=new Set(); const {lediga,nr,fotolista,senast,branschkrav={},branschfoton={}}=');
  t.jsCode = byt(t.jsCode, 'const valjFoto=f=>{', "const valjFoto=f=>{ if(bnu!=='RESTAURANG'){ f=String(f||''); const L=branschfoton[bnu]; if(!L.includes(f)||anvanda.has(f)) f=L.find(x=>!anvanda.has(x))||(L.includes(f)?f:L[0]); anvanda.add(f); return Number(f)} ");
  t.jsCode = byt(t.jsCode, " if(MAX[p.typ]===undefined) f=", T.KONTROLL + " if(MAX[p.typ]===undefined) f=");
  t.jsCode = byt(t.jsCode, 'manus={pelare,scener:', 'manus={pelare,bransch,scener:'); t.jsCode = byt(t.jsCode, "manus={pelare,format:", "manus={pelare,bransch,format:");
  t.jsCode = byt(t.jsCode, " if(p.typ==='REELS') reelsdagar.add(dag);", " if(annan) branschklar.add(p.typ); if(p.typ==='REELS') reelsdagar.add(dag);");
  return j;
}
const TEXTER = { UNDERLAG, FAKTA, LAGTILL, KONTROLL };
module.exports = { TEXTER, brancha, FOTO };
if (require.main === module) require('fs').writeFileSync(__dirname + '/bransch.json', JSON.stringify({ TEXTER, BRANCHA: brancha.toString() }));
