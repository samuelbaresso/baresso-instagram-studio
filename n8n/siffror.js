// Analytikerns siffror, samma för Baresso och Tidlog. Koden räknar, agenten tolkar. Saknad siffra är "saknas", aldrig noll.
// Stories finns inte med: Instagram lämnar bara ut deras siffror i 24 timmar.
const MEDIA = 'fields=id,caption,media_type,media_product_type,timestamp,like_count,comments_count,insights.metric(reach,saved,shares,views)&limit=60';
const REELS = `const d=($input.first()?.json?.data||[]).filter(m=>m.media_product_type==='REELS').slice(0,25);return d.length?d.map(m=>({json:{id:m.id}})):[{json:{id:'0'}}];`;
const RAKNA = nod => `const media=$('${nod}').first().json.data||[],tid={};
$('Reels att mäta').all().forEach((x,i)=>{const r=$input.all()[i]?.json;for(const m of (Array.isArray(r?.data)?r.data:[])){(tid[x.json.id]??={})[m.name]=m.values?.[0]?.value??m.total_value?.value}});
const nu=Date.now(),tal=x=>typeof x==='number'&&isFinite(x)?x:null,med=a=>{a=a.filter(x=>x!==null).sort((x,y)=>x-y);if(!a.length)return null;const h=a.length>>1;return a.length%2?a[h]:(a[h-1]+a[h])/2},r1=x=>x===null?'saknas':String(Math.round(x*10)/10).replace('.',',');
const DAG=['söndag','måndag','tisdag','onsdag','torsdag','fredag','lördag'];
const alla=media.map(m=>{const v=n=>tal(m.insights?.data?.find(d=>d.name===n)?.values?.[0]?.value),n=v('reach'),per=x=>x===null||!n?null:1000*x/n,t=DateTime.fromISO(String(m.timestamp).replace('+0000','Z')).setZone('Europe/Stockholm');
 return {format:m.media_product_type==='REELS'?'Reel':m.media_type==='CAROUSEL_ALBUM'?'Bildserie':m.media_type==='VIDEO'?'Film':'En bild',rubrik:String(m.caption||'(utan text)').replace(/\\s+/g,' ').slice(0,90),alder:(nu-t.toMillis())/864e5,datum:t.toFormat('yyyy-MM-dd'),dag:DAG[t.weekday%7],tim:t.hour,n,delat:per(v('shares')),sparat:per(v('saved')),kom:per(tal(m.comments_count)),sek:tal(tid[m.id]?.ig_reels_avg_watch_time)===null?null:tid[m.id].ig_reels_avg_watch_time/1000,hopp:tal(tid[m.id]?.reels_skip_rate)}});
// Siffrorna släpar upp till två dygn. Äldre än ett år säger mer om hur kontot var då.
const mogna=alla.filter(x=>x.alder>=3&&x.alder<=365&&x.n),rad=x=>x.datum+' '+x.dag+' kl '+x.tim+' | räckvidd '+x.n+' | delat/1000 '+r1(x.delat)+' | sparat/1000 '+r1(x.sparat)+(x.format==='Reel'?' | tittartid '+r1(x.sek)+' s | hoppar över '+r1(x.hopp)+' %':'')+' | '+x.rubrik;
const ut=[];for(const f of ['Reel','Bildserie','En bild','Film']){const g=mogna.filter(x=>x.format===f);if(!g.length)continue;
 ut.push(f+': '+g.length+' inlägg'+(g.length<5?' (FÖR FÅ för att dra slutsatser)':'')+'. Median: räckvidd '+r1(med(g.map(x=>x.n)))+', delat/1000 '+r1(med(g.map(x=>x.delat)))+', sparat/1000 '+r1(med(g.map(x=>x.sparat)))+(f==='Reel'?', tittartid '+r1(med(g.map(x=>x.sek)))+' s, hoppar över '+r1(med(g.map(x=>x.hopp)))+' %':''));
 const s=[...g].sort((a,b)=>b.n-a.n),k=Math.min(3,Math.floor(g.length/2));if(k){ut.push(' Störst räckvidd:',...s.slice(0,k).map(x=>'  '+rad(x)),' Minst räckvidd:',...s.slice(-k).map(x=>'  '+rad(x)))}
 const v=[...g].filter(x=>x.sparat!==null&&x.delat!==null).sort((a,b)=>b.sparat+b.delat-a.sparat-a.delat)[0];if(v&&v.sparat+v.delat>0)ut.push(' Mest sparat och delat per 1000: '+rad(v))}
const siffror=mogna.length?'SIFFROR FRÅN INSTAGRAM, '+mogna.length+' inlägg det senaste året:\\n'+ut.join('\\n'):'SIFFROR FRÅN INSTAGRAM: inga inlägg med färdiga siffror än.';
return [{json:{siffror,antal:mogna.length,hamtade:media.length}}];`;
const ANALYTIKER = `Du är analytikern. Du läser siffrorna före varje omgång och säger till de andra vad de ska göra mer och mindre av. Regler:
- Använd bara siffrorna du får. Hitta aldrig på en siffra. Står det "saknas" är den okänd, inte noll.
- Jämför bara samma format med samma format.
- Färre än fem inlägg av samma slag är ingen slutsats, bara en gissning att testa. Skriv alltid hur många inlägg du bygger på.
- Räckvidd visar hur många som såg det. Delat visar om det sprids. Sparat visar om det är användbart. Tittartid och andelen som hoppar över visar om början av filmen fungerar.
- Ett inlägg kan ha gått bra av slump, tävling, känt märke eller annons. Säg det när det är troligt.
- Föreslå aldrig pris, rabatt, tävling eller något som bryter mot reglerna, även om det gått bra förut.
Svara kort på svenska med rubrikerna: LÄGET (två meningar), GÖR MER AV (högst tre, med siffra och antal), GÖR MINDRE AV (högst tre, med siffra och antal), ÖPPNINGAR SOM FUNGERAR (vad de bästa har gemensamt), VECKANS TEST (en enda sak att ändra och vad ni tror händer), OSÄKERT (vad siffrorna inte kan svara på).`;
// Poängen räknas ihop av koden, inte av agenten
const DELPOANG = ['oppning', 'tydlighet', 'nytta', 'sanning', 'variation'];
const POANG_TEXT = `Sätt 0, 1 eller 2 poäng på varje del. Var snål: 2 betyder att du inte kan peka på något att förbättra.
oppning: får första bilden eller de tre första sekunderna rätt person att stanna? 0 om den kunde stå över vilket inlägg som helst.
tydlighet: går budskapet att förstå på en sekund, och passar bilden ämnet?
nytta: lär man sig något, känner igen sig eller får hjälp? 0 om det är självklart för målgruppen.
sanning: har allt stöd i underlaget, utan att lova för mycket?
variation: skiljer det sig från de senaste inläggen i ämne, bild och upplägg, och från de andra i samma omgång?`;
const POANG = `const DELAR=${JSON.stringify(DELPOANG)};const poang=x=>{const v=DELAR.map(k=>Number(x?.poang?.[k]));return v.some(y=>![0,1,2].includes(y))?null:v.reduce((a,b)=>a+b,0)};const haller=x=>{const p=poang(x);return p!==null&&p>=8&&Number(x.poang.sanning)>0&&Number(x.poang.tydlighet)>0};
`;
// Skribenterna ska veta vad de bedöms på innan de skriver
const KRAV_TEXT = 'SÅ BEDÖMS VARJE INLÄGG EFTERÅT. Summan måste bli minst 8 av 10, annars stoppas det:\n' + POANG_TEXT.split('\n').slice(1).join('\n') + '\nVanligaste felen: fotot eller klippet visar något annat än det texten handlar om, samma bild har använts nyligen, och rådet är självklart för målgruppen.';
module.exports = { KRAV_TEXT, MEDIA, REELS, RAKNA, ANALYTIKER, POANG_TEXT, POANG, DELPOANG };
