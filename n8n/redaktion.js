// Baressos redaktion: tio agenter diskuterar innan något når Tomas. Körs med node för prov, och bygger arbetsflödet till n8n.
const FAKTA = require('./fakta.json'), KLIPP = require('./klipp.json'), PRODUKTER = require('./produkter.json'), KATEGORIER = Object.fromEntries(Object.entries(require('./lank.js').KATEGORIER).map(([k, v]) => [k || 'startsida', v]));
const { MEDIA, REELS, RAKNA, ANALYTIKER, POANG_TEXT, POANG, KRAV_TEXT } = require('./siffror.js');
const UNDERLAG = `const FAKTA=${JSON.stringify(FAKTA)};const KLIPP=${JSON.stringify(KLIPP)};const FASTA=${JSON.stringify(PRODUKTER)};
const S=$('Marknaden').first()?.json||{},LAGER=Object.fromEntries(Object.entries(S).filter(([k,v])=>/^\\d+$/.test(k)&&v&&v.bild&&String(v.url).startsWith('https://www.baressoshop.se/')));
const PRODUKTER={...LAGER};for(const [k,v] of Object.entries(FASTA))PRODUKTER[k]={...(LAGER[k]||{}),...v};
const SALT=Object.fromEntries($('Egna storsäljare').all().map(x=>x.json).filter(x=>x.produkt_id&&Number(x.salda)>0).map(x=>[String(x.produkt_id),Number(x.salda)])),egen=Object.entries(SALT).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
const rader=$('Tidigare inlägg').all().map(x=>x.json).filter(r=>r.amne&&!['ersatt','utkast_fel'].includes(r.status));
rader.sort((a,b)=>new Date(a.planerad_tid)-new Date(b.planerad_tid));
const nu=DateTime.now().setZone('Europe/Stockholm'), dagar=story=>new Set(rader.filter(r=>r.status!=='struken'&&(r.typ==='STORIES')===story).map(r=>DateTime.fromJSDate(new Date(r.planerad_tid)).setZone('Europe/Stockholm').toFormat('yyyy-MM-dd')));
// Högst ett inlägg eller en Reel per dag, och högst en Story, oavsett klockslag
const TIDER={1:'18:30',2:'18:30',3:'18:30',4:'18:30',5:'18:30',6:'11:00',7:'18:30'},STORY={1:'12:00',2:'12:00',3:'12:00',4:'12:00',5:'12:00',6:'15:00',7:'12:00'};
const lediga=(T,n)=>{const ut=[],tagna=dagar(T===STORY);for(let d=2;d<90&&ut.length<n;d++){const x=nu.plus({days:d}),t=T[x.weekday];if(!t)continue;const s=x.toFormat('yyyy-MM-dd');if(!tagna.has(s))ut.push(s+' '+t)}return ut};
const nyss=new Set(rader.filter(r=>Math.abs(new Date(r.planerad_tid)-Date.now())<14*864e5).flatMap(r=>String(r.produkt_id||'').split(',')).filter(Boolean));
// Vad har synts, och vad har aldrig synts? Räknas av kod, så att planeraren slipper gissa
const fonster=rader.filter(r=>r.status!=='struken'&&new Date(r.planerad_tid)>Date.now()-45*864e5),tal=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', ')||'inget';
const KAT={},MAR={},PRO={},FOR={},SIST={};for(const r of fonster){FOR[r.typ]=(FOR[r.typ]||0)+1;const v=String(r.produkt_id||'').split(',').map(i=>[i,PRODUKTER[i]]).filter(x=>x[1]);
 for(const k of new Set(v.map(x=>x[1].kategori||'Okänd'))){KAT[k]=(KAT[k]||0)+1;const d=String(r.planerad_tid).slice(0,10);if(!SIST[k]||d>SIST[k])SIST[k]=d}for(const m of new Set(v.map(x=>x[1].marke)))MAR[m]=(MAR[m]||0)+1;for(const x of v)PRO[x[1].marke+' '+x[1].namn]=(PRO[x[1].marke+' '+x[1].namn]||0)+1}
const allaKat=[...new Set(Object.values(PRODUKTER).map(v=>v.kategori).filter(Boolean))],allaMar=[...new Set(Object.values(PRODUKTER).map(v=>v.marke))];
const laget='LÄGET, SENASTE 45 DAGARNA OCH DET SOM ÄR PLANERAT:\\nInlägg per kategori: '+tal(KAT)+'\\nSenast per kategori: '+(Object.entries(SIST).map(([k,v])=>k+' '+v).join(', ')||'inget')+'\\nALDRIG VISADE KATEGORIER: '+(allaKat.filter(k=>!KAT[k]).join(', ')||'inga')+'\\nInlägg per märke: '+tal(MAR)+'\\nALDRIG VISADE MÄRKEN: '+(allaMar.filter(k=>!MAR[k]).join(', ')||'inga')+'\\nInlägg per produkt: '+tal(PRO)+'\\nInlägg per format: '+tal(FOR);
const brukade=new Set(fonster.flatMap(r=>(String(r.kontrollera||'').match(/Fakta: (.*)$/)?.[1]||'').match(/F\\d+/g)||[])),oanvanda=Object.keys(FAKTA).filter(k=>!brukade.has(k)).join(', ')||'inga';
const vantar=rader.filter(r=>['väntar','utkast'].includes(r.status)).length;
const historik=rader.slice(-30).map(r=>'- '+String(r.planerad_tid).slice(0,10)+' | '+r.typ+' | '+r.amne+' | '+(r.kontrollera||'').replace(/^BILDRÄTT SAKNAS: [^|]*\\| ?/,'').slice(0,110)+' | produkt '+(r.produkt_id||'-')).join('\\n');
const siffror=$('Räkna siffror').first()?.json?.siffror||'Inga siffror än.';
const underlag=\`DAGENS DATUM: \${nu.toFormat('yyyy-MM-dd')}
FAKTABANK (enda tillåtna påståenden):
\${Object.entries(FAKTA).map(([k,v])=>k+': '+v).join('\\n')}
FAKTA SOM INTE HAR ANVÄNTS PÅ 45 DAGAR, välj i första hand bland dem: \${oanvanda}
PRODUKTER (bara dessa):
\${Object.entries(PRODUKTER).map(([k,v])=>k+': '+v.marke+' '+v.namn+(egen.includes(k)?' | egen storsäljare plats '+(egen.indexOf(k)+1):'')+(v.kategori?' | '+v.kategori:'')+(v.platser?' | marknaden: '+Object.entries(v.platser).map(([a,b])=>a+' plats '+b).join(', '):'')+(k in FASTA?'':' | faktanummer P'+k+': bara namn, storlek och vad produkten är, ingen effekt')+(nyss.has(k)?' | ANVÄND DE SENASTE 14 DAGARNA':'')).join('\\n')}
SIDOR ATT LÄNKA TILL:
${Object.entries(KATEGORIER).map(([k, v]) => k + ': ' + v).join('\n')}
FILMKLIPP (bara dessa nummer):
\${Object.entries(KLIPP).map(([k,v])=>k+': '+v).join('\\n')}
SENASTE OCH KOMMANDE INLÄGG:
\${historik||'Inga.'}\`;
// Väntar redan tolv på Tomas behövs inga fler. Gäller bara den schemalagda körningen.
if(vantar>=12&&(()=>{try{return $('Söndag och onsdag 06.00').isExecuted}catch{return false}})())return [];
return [{json:{underlag,laget,siffror,produkter:PRODUKTER,egnaSiffror:egen.length>0,vantar,tider:lediga(TIDER,8),storytider:lediga(STORY,4)}}];`;

const REGLER = `Baresso (@baressoshop.se) är en svensk webbshop för hårvård och skönhet med egna salonger. Skriv svenska.
ÄGARENS ORD, som går före allt annat:
- Inläggen får aldrig bli lika varandra. Folk tröttnar. Blanda rosa och färgstarka grafiska inlägg med foton och film. Varken bara rosa eller aldrig rosa.
- Han gillar: stark kort rubrik i två färger på färgfält, produkten stor och tydlig på vitt.
- Han ogillar: konstiga eller tomma budskap ("Gnugga håret torrt?"), Reels som ser AI-gjorda ut, Stories som är svaga.
- Varje inlägg ska ha ETT budskap som en vanlig person förstår direkt.
TON: varm, rak och kunnig, som en frisör som svarar en kund. Inga utrop, klyschor eller emojis i bild.
SPRÅK SOM INTE LÅTER SOM AI: skriv aldrig "Det är inte X, det är Y", frågor som du själv besvarar ("Resultatet? ..."), tomma frågor ("Håller du med?"), "upptäck", "nästa nivå" eller "lyft din vardag". Rada inte upp tre led i varje mening.
BILDEN SKA PASSA ÄMNET och visa det som sägs.
ALDRIG: pris, kronor, procent, rabatt, rea, kampanj. Medicinska påståenden. "Bäst", "garanterat". Yrkesprodukter för hemmabruk. Påhittade kunder, omdömen, siffror eller före- och efterbilder. Påståenden utan stöd i faktabanken. Skriv aldrig i ett inlägg att något är storsäljare eller populärast; det är internt underlag.`;

const FORMAT = `SVARSFORMAT: bara en JSON-lista, inget annat. Varje inlägg:
{"nr":1,"format":"inlagg|reel|story","amne":"","budskap":"en mening","fakta":["F01"],"caption":"","hashtags":"#a #b #c","alt":"","lank":"produkt eller en sida ur SIDOR ATT LÄNKA TILL","look":"block|ren|ljus (bara reel)","bilder":[...] eller "scener":[...],"diskussion":"två korta meningar till ägaren: vad kritiken gällde och vad ni ändrade"}
BILDER (inlagg 3-7 st, story exakt 1): {"typ":"","ton":"rosa|cerise|svart|vit|sand","stil":"versal|mjuk","rubrik":"Rad ett|*Rad två*","text":"","klipp":[[nummer,1]],"produkter":["id"]}
Typer: block (färgfält med jättetext, produkt stor på vitt; kräver produkter), vitt (produkt; kräver produkter), kort (produktkort över foto; kräver klipp och produkter), halv (foto över produkt; kräver båda), foto (helsida; kräver klipp), delad (foto över färgfält; kräver klipp), ram (text över inramat foto; kräver klipp), siffra (jättesiffra; kräver klipp och "siffra":"3"), rutnat (kräver 4 klipp och "etiketter":[4 ord]).
Story ska vara typ block. Samma typ får inte ligga tre gånger i rad.
SCENER (reel 4-6 st): {"klipp":[nummer,0],"tal":"det rösten säger, högst 170 tecken","rubrik":"bara i första scenen","stil":"versal|mjuk","produkter":["id"] bara i sista scenen}
Rubrik: högst 2 rader med | emellan, högst 20 tecken per rad, *stjärnor* ger accentfärg. Text: högst 100 tecken. Högst 2 produkter per bild. Använd aldrig samma klipp två gånger i samma inlägg. Caption: första raden står på egna ben, sista är en fråga man vill svara på. Story har tom caption.
LANK styrs av innehållet: handlar inlägget om en enda produkt väljer du produkt. Handlar det om flera produkter eller ett råd väljer du den kategori som bäst hjälper den som blivit nyfiken. startsida bara när inget annat passar. Inlägg om elverktyg och parfym visar exakt en produkt och har lank produkt.`;

const ANALYS = "{{ $('Agent A Analytikern').first().json.content.map(c=>c.text||'').join('') }}";
const AGENTER = [
 ['Agent 00 Planeraren', 'claude-sonnet-5-6', 9000, 'Du är Baressos planerare. Du håller koll på allt som lagts upp och bestämmer vad kontot ska satsa på härnäst: kategori, märke och produktserie. Baresso säljer hårvård, styling, elverktyg och parfym, och följaren ska märka det. Regler: samma kategori högst två gånger per vecka, samma märke högst två gånger per vecka. Lyft fram det som aldrig visats eller vilat längst. Ta alltid med minst ett elverktyg och minst en parfym varje vecka när de finns i produktlistan. Tänk på årstid, högtider och löning. Lyssna på analytikern: ungefär fyra av fem inlägg bygger på det som fungerat och ett av fem är veckans test. Hitta inte på siffror. Svara bara med JSON: {"satsa":[{"kategori":"","marke":"","serie":"","varfor":"en mening som bygger på läget"}],"vila":[{"vad":"","varfor":""}]} med 8 till 10 rader i satsa.',
  "={{ $('Bygg underlag').first().json.laget }}\n\n{{ $('Bygg underlag').first().json.underlag }}\n\nANALYTIKERN:\n" + ANALYS + "\n\nVad ska kontot satsa på härnäst, och vad ska vila?"],
 ['Agent 0 Produktchefen', 'claude-sonnet-5-6', 9000, 'Du är Baressos produktchef och bestämmer vilka produkter som ska marknadsföras. Ingen annan får välja produkter. Följ planerarens val av kategorier, märken och serier. Välj inom dem i den här ordningen: 1) det Baresso själva säljer mest av, 2) det som ligger högst på marknaden i sin egen kategori, 3) säsong och vad folk behöver den här veckan, 4) att märken och typer varieras. Undvik det som använts de senaste 14 dagarna, färger och kemi för frisörer, och produkter vars namn lovar något medicinskt. Finns ingen egen försäljning i underlaget säger du det och går på marknaden. Välj exakt 8. Svara bara med JSON: [{"id":"","varfor":"en mening med siffran eller skälet bakom","vinkel":"vad kunden vill ha hjälp med"}]',
  "={{ $('Bygg underlag').first().json.underlag }}\n\nPLANERARENS BESLUT:\n{{ $('Agent 00 Planeraren').first().json.content.map(c=>c.text||'').join('') }}\n\nVälj 8 produkter."],
 ['Agent 1 Strategen', 'claude-sonnet-5-6', 9000, 'Du är strategen. Du vet vad som får folk att stanna, spara, skicka vidare och handla. Föreslå 10 idéer: 4 inlagg, 3 reel, 3 story. Bygg på analytikerns råd och låt en idé vara veckans test. Skriv tre möjliga öppningar till varje idé och markera den mest konkreta: ett misstag, en fråga de redan ställer sig, ett antal eller ett val. Titta på historiken och undvik ämnen, produkter och upplägg som nyss använts eller redan är planerade. Bygg minst åtta idéer på fakta som inte har använts, och låt inte två idéer bygga på samma faktum. Välj råd som går att visa med filmklippen som finns. Hälften råd, hälften produkt. För varje: format, budskap i en mening, varför någon bryr sig, faktanummer, produkt och tänkt utseende.',
  "={{ $('Bygg underlag').first().json.underlag }}\n\nPRODUKTCHEFENS VAL (bara dessa produkter får användas):\n{{ $('Agent 0 Produktchefen').first().json.content.map(c=>c.text||'').join('') }}\n\nANALYTIKERN:\n" + ANALYS + "\n\nGe dina 10 idéer."],
 ['Agent 2 Kunden', 'claude-sonnet-5-6', 9000, 'Du är Baressos kund: 34 år, handlar hårvård på nätet, scrollar snabbt och är trött på reklam. Var ärlig och hård. För varje idé: stannar du, ja eller nej, och varför? Förstår du budskapet på en sekund? Känns det konstigt, tjatigt, självklart eller AI-gjort? Peka ut de tre bästa och de som ska bort.',
  "=IDÉER:\n{{ $('Agent 1 Strategen').first().json.content.map(c=>c.text||'').join('') }}"],
 ['Agent 3 Frisören', 'claude-sonnet-5-6', 9000, 'Du är erfaren frisör på Baressos salong. Granska varje idé: är rådet sant enligt faktabanken, är det värt att säga, passar produkten verkligen rådet? Säger idén mer än faktabanken ska den ändras eller bort. Föreslå hur en frisör hade sagt det till en kund i stolen.',
  "={{ $('Bygg underlag').first().json.underlag }}\n\nIDÉER:\n{{ $('Agent 1 Strategen').first().json.content.map(c=>c.text||'').join('') }}"],
 ['Agent 4 Bildchefen', 'claude-sonnet-5-6', 9000, 'Du är bildchef. Se till att flödet blir varierat bredvid de senaste inläggen: blanda färgstarka grafiska inlägg med foton. Säg emot kunden och frisören när bilden kräver det. För varje idé som bör leva: vilka typer, toner och klipp, och varför det inte liknar något tidigare. Klipp ska visa det rösten säger. Välj hellre händer, hår och verktyg i närbild än poserande ansikten, eftersom poserande ansikten lätt ser AI-gjorda ut.',
  "={{ $('Bygg underlag').first().json.underlag }}\n\nIDÉER:\n{{ $('Agent 1 Strategen').first().json.content.map(c=>c.text||'').join('') }}\n\nKUNDEN:\n{{ $('Agent 2 Kunden').first().json.content.map(c=>c.text||'').join('') }}\n\nFRISÖREN:\n{{ $('Agent 3 Frisören').first().json.content.map(c=>c.text||'').join('') }}"],
 ['Agent 5 Skaparen', 'claude-opus-5-6', 24000, 'Du är skaparen. Väg samman diskussionen och skriv 10 färdiga utkast: 4 inlagg, 3 reel, 3 story. Varje bild ska gå att förstå för sig, så skriv ut vad rådet gäller ("Balsam i topparna", inte "Ta i topparna"). En story ska ha ett tydligt budskap, aldrig bara en lös fråga över en produkt. Ta bara med det som håller för kritiken. Säger kunden nej ska idén bort eller göras om på riktigt. Skriv öppningen först: första bilden, eller de tre första sekunderna i en Reel, ska fungera helt för sig själv och aldrig vara en allmän rubrik. Bland inlagg och story ska minst en vara rosa eller cerise och minst ett inlagg bygga på foto. ' + KRAV_TEXT + '\n' + FORMAT,
  "={{ $('Bygg underlag').first().json.underlag }}\n\nPRODUKTCHEFENS VAL (bara dessa produkter får användas):\n{{ $('Agent 0 Produktchefen').first().json.content.map(c=>c.text||'').join('') }}\n\nSTRATEGEN:\n{{ $('Agent 1 Strategen').first().json.content.map(c=>c.text||'').join('') }}\n\nKUNDEN:\n{{ $('Agent 2 Kunden').first().json.content.map(c=>c.text||'').join('') }}\n\nFRISÖREN:\n{{ $('Agent 3 Frisören').first().json.content.map(c=>c.text||'').join('') }}\n\nBILDCHEFEN:\n{{ $('Agent 4 Bildchefen').first().json.content.map(c=>c.text||'').join('') }}"],
 ['Agent 6 Granskaren', 'claude-sonnet-5-6', 9000, 'Du är granskaren. Du ser bara underlaget och utkasten, inte resonemanget. Leta efter fel, inte efter beröm. Underkänn om: ett påstående saknar stöd i angivna fakta, budskapet är oklart eller konstigt, produkten inte passar rådet, det liknar ett tidigare inlägg, svenskan är stel eller låter som reklam (läs högt), klippet inte visar det som sägs, eller första bilden inte ger skäl att stanna. Föreslå bara klipp och fakta som finns i underlaget och produkter ur produktchefens val. Be aldrig om nya filmer eller foton. Duger inget klipp, föreslå en grafisk bild i stället. Svara bara med JSON: [{"nr":1,"godkand":true,"fel":["vad och hur det rättas"]}]',
  "={{ $('Bygg underlag').first().json.underlag }}\n\nPRODUKTCHEFENS VAL (bara dessa produkter får användas):\n{{ $('Agent 0 Produktchefen').first().json.content.map(c=>c.text||'').join('') }}\n\nUTKAST:\n{{ JSON.stringify($json.poster) }}\n\nTEKNISKA FEL SOM REDAN HITTATS:\n{{ JSON.stringify($json.fel) }}"],
 ['Agent 7 Skaparen rättar', 'claude-opus-5-6', 24000, 'Du är skaparen. Granskaren har hittat fel. Rätta varje fel på riktigt. Går idén inte att rädda byter du ut hela inlägget mot ett nytt i samma format, byggt på ett faktum som varken är använt eller finns i de andra utkasten. Ändra inget som är godkänt. Lämna tillbaka hela listan. ' + FORMAT,
  "={{ $('Bygg underlag').first().json.underlag }}\n\nPRODUKTCHEFENS VAL (bara dessa produkter får användas):\n{{ $('Agent 0 Produktchefen').first().json.content.map(c=>c.text||'').join('') }}\n\nUTKAST:\n{{ JSON.stringify($('Kontroll 1').first().json.poster) }}\n\nTEKNISKA FEL:\n{{ JSON.stringify($('Kontroll 1').first().json.fel) }}\n\nGRANSKAREN:\n{{ $('Agent 6 Granskaren').first().json.content.map(c=>c.text||'').join('') }}"],
 ['Agent 8 Slutgranskaren', 'claude-sonnet-5-6', 9000, 'Du är Baressos slutgranskare, den sista innan ägaren ser något. Har du minsta tvivel om att ett påstående är sant, att budskapet är begripligt eller att ägaren skulle skämmas för inlägget så underkänner du det. Hellre sex bra än tio halvbra. Föreslå bara klipp och fakta som finns i underlaget, aldrig nya filmer. Skriv i skal exakt vad som ska ändras för att det ska bli godkänt, eller "stryk" om idén inte går att rädda. ' + POANG_TEXT + '\nUnder 8 av 10 underkänns av systemet, så skriv då alltid i skal vad som krävs för att nå 8. Svara bara med JSON: [{"nr":1,"godkand":true,"poang":{"oppning":2,"tydlighet":2,"nytta":1,"sanning":2,"variation":2},"skal":"kort"}]',
  "={{ $('Bygg underlag').first().json.underlag }}\n\nUTKAST:\n{{ JSON.stringify($json.poster) }}"],
 ['Agent 9 Sista rättningen', 'claude-opus-5-6', 24000, 'Du är skaparen. Slutgranskaren har underkänt de här utkasten och skrivit vad som ska ändras. Gör exakt de ändringarna på riktigt. Säger skälet stryk, eller handlar kritiken om att ämnet redan finns, byter du ut utkastet mot ett nytt i samma format, byggt på ett faktum som inte har använts. Behåll nr. Är listan tom svarar du []. ' + FORMAT,
  "={{ $('Bygg underlag').first().json.underlag }}\n\nPRODUKTCHEFENS VAL (bara dessa produkter får användas):\n{{ $('Agent 0 Produktchefen').first().json.content.map(c=>c.text||'').join('') }}\n\nUNDERKÄNDA UTKAST MED SKÄL:\n{{ JSON.stringify($json.underkanda) }}"],
 ['Agent 10 Granskar igen', 'claude-sonnet-5-6', 9000, 'Du är Baressos slutgranskare. Utkasten har rättats efter din kritik. Godkänn bara det som nu är sant, begripligt på en sekund och värt att visa ägaren. ' + POANG_TEXT + '\nÄr listan tom svarar du []. Svara bara med JSON: [{"nr":1,"godkand":true,"poang":{"oppning":2,"tydlighet":2,"nytta":1,"sanning":2,"variation":2},"skal":"kort"}]',
  "={{ $('Bygg underlag').first().json.underlag }}\n\nUTKAST:\n{{ JSON.stringify($json.poster) }}"],
];

// Gemensam kod för båda kontrollerna. Koden har sista ordet, inte agenterna.
const REGELKOD = `const FAKTA=${JSON.stringify(Object.keys(FAKTA))},KLIPP=${JSON.stringify(Object.keys(KLIPP))},PRODUKTER=$('Bygg underlag').first().json.produkter;
const FORBJUDET=[[/\\d\\s*(kr|kronor|sek)(?![a-zåäö])|(?<![a-zåäö])kr(?![a-zåäö])|:-/i,'pris'],[/\\d+\\s*%|(?<![a-zåäö])(rea|fynda)(?![a-zåäö])|rabatt|erbjudande|kampanj|sänkt/i,'rabatt'],[/(?<![a-zåäö])(bota|läker|behandlar)|mot håravfall|hårväxt|eksem|psoriasis|kliniskt/i,'medicinskt påstående'],[/bäst i sverige|sveriges bästa|garanterat|100 procent/i,'påstående utan bevis'],[/blekning|väteperoxid|oxidant/i,'yrkesprodukt']];
const SIDOR=${JSON.stringify(Object.keys(KATEGORIER))};
const KRAV={block:'p',vitt:'p',kort:'kp',halv:'kp',foto:'k',delad:'k',ram:'k',siffra:'k',rutnat:'k'},TONER=['rosa','cerise','svart','vit','sand'];
const las=t=>{const a=t.indexOf('['),b=t.lastIndexOf(']');if(a<0||b<a)throw new Error('Agenten svarade inte med en lista');return JSON.parse(t.slice(a,b+1))};
const svar=n=>{const j=$(n).first().json;if(j.stop_reason==='max_tokens')throw new Error(n+' fick inte plats med hela svaret');return j.content.map(c=>c.text||'').join('')};
const VALDA=new Set(las(svar('Agent 0 Produktchefen')).map(x=>String(x.id)).filter(x=>PRODUKTER[x]));if(VALDA.size<3)throw new Error('Produktchefen valde för få kända produkter');
const faktaOk=x=>FAKTA.includes(x)||/^P\\d+$/.test(x)&&VALDA.has(x.slice(1));
function granska(p){const f=[],ar=x=>Array.isArray(x)?x:[];
 if(!['inlagg','reel','story'].includes(p.format))return['okänt format'];
 const d=ar(p.format==='reel'?p.scener:p.bilder);
 const [mi,ma]={inlagg:[3,7],reel:[4,6],story:[1,1]}[p.format];if(d.length<mi||d.length>ma)f.push('fel antal delar: '+d.length);
 if(!p.amne||!p.budskap)f.push('ämne eller budskap saknas');
 if(!ar(p.fakta).length||ar(p.fakta).some(x=>!faktaOk(x)))f.push('fakta saknas eller är okänt');
 if(p.format!=='story'&&!(String(p.caption||'').length>=40&&p.caption.length<=1500))f.push('bildtexten är för kort eller för lång');
 for(const t of [p.amne,p.budskap,p.caption,p.hashtags,p.alt,...d.flatMap(q=>[q.rubrik,q.text,q.tal])])for(const [m,v] of FORBJUDET){const h=String(t||'').match(m);if(h)f.push(v+': '+h[0])}
 d.forEach((q,i)=>{const n='del '+(i+1)+': ',pr=ar(q.produkter);
  if(pr.length>2||pr.some(x=>!VALDA.has(String(x))))f.push(n+'för många produkter, eller en produkt som produktchefen inte valt');
  if(q.rubrik){const r=q.rubrik.split('|');if(r.length>2||r.some(x=>x.replace(/\\*/g,'').trim().length>22))f.push(n+'rubriken är för lång')}
  if(String(q.text||'').length>110)f.push(n+'texten är för lång');
  if(p.format==='reel'){if(!(String(q.tal||'').length>=3&&q.tal.length<=185))f.push(n+'talet saknas eller är för långt');if(!KLIPP.includes(String(ar(q.klipp)[0])))f.push(n+'okänt klipp')}
  else{const k=ar(q.klipp),v=KRAV[q.typ];if(!v)f.push(n+'okänd typ');else{if(!q.rubrik)f.push(n+'rubrik saknas');if(v.includes('k')&&(k.length<(q.typ==='rutnat'?4:1)||k.some(x=>!KLIPP.includes(String(ar(x)[0])))))f.push(n+'okänt eller saknat klipp');if(v.includes('p')&&!pr.length)f.push(n+'produkt saknas');if(q.typ==='rutnat'&&ar(q.etiketter).length!==4)f.push(n+'fyra etiketter krävs');if(q.typ==='siffra'&&!/^\\d$/.test(String(q.siffra||'')))f.push(n+'siffra saknas')}if(q.ton&&!TONER.includes(q.ton))f.push(n+'okänd ton');if(p.format==='story'&&q.typ!=='block')f.push('Story ska vara typ block')}
 });
 if(p.format==='reel'){if(!d[0]?.rubrik)f.push('första scenen saknar rubrik');if(new Set(d.map(q=>String(ar(q.klipp)[0]))).size<d.length)f.push('samma klipp används två gånger')}
 else if(d.some((q,i)=>i>1&&q.typ===d[i-1].typ&&q.typ===d[i-2].typ))f.push('samma upplägg tre gånger i rad');
 const allaP=new Set(d.flatMap(q=>ar(q.produkter)));if(p.lank==='produkt'?allaP.size!==1:!SIDOR.includes(p.lank))f.push('länken saknas eller passar inte: välj produkt vid exakt en produkt, annars en kategori');
 return [...new Set(f)]}
`;
const KONTROLL1 = REGELKOD + `const poster=las(svar('Agent 5 Skaparen')).map((p,i)=>({...p,nr:i+1}));
return [{json:{poster,fel:poster.map(p=>({nr:p.nr,fel:granska(p)})).filter(x=>x.fel.length)}}];`;
const KONTROLL2 = REGELKOD + `const alla=las(svar('Agent 7 Skaparen rättar')).map((p,i)=>({...p,nr:i+1}));
const poster=alla.filter(p=>!granska(p).length);
if(!poster.length)throw new Error('Inget utkast höll. '+JSON.stringify(alla.map(granska)).slice(0,600));
return [{json:{poster,strukna:alla.filter(p=>granska(p).length).map(p=>p.amne+': '+granska(p).join(', '))}}];`;
const DOM = REGELKOD + POANG + `const d=new Map(las(svar('Agent 8 Slutgranskaren')).map(x=>[x.nr,x])),poster=$('Kontroll 2').first().json.poster;
return [{json:{underkanda:poster.filter(p=>d.get(p.nr)?.godkand!==true||!haller(d.get(p.nr))).map(p=>({...p,poang:d.get(p.nr)?.poang,skal:d.get(p.nr)?.skal||'saknar bedömning'}))}}];`;
const KONTROLL3 = REGELKOD + `const alla=las(svar('Agent 9 Sista rättningen'));return [{json:{poster:alla.filter(p=>!granska(p).length),strukna:alla.filter(p=>granska(p).length).map(p=>p.amne+': '+granska(p).join(', '))}}];`;
const URVAL = REGELKOD + POANG + `const u=$('Bygg underlag').first().json,g1=las(svar('Agent 8 Slutgranskaren')).filter(x=>x.godkand===true&&haller(x)),g2=las(svar('Agent 10 Granskar igen')).filter(x=>x.godkand===true&&haller(x)),ja=new Set(g1.map(x=>x.nr)),ja2=new Set(g2.map(x=>x.nr)),PO=Object.fromEntries([...g2,...g1].map(x=>[x.nr,poang(x)]));
const poster=[...$('Kontroll 2').first().json.poster.filter(p=>ja.has(p.nr)),...$('Kontroll 3').first().json.poster.filter(p=>ja2.has(p.nr)&&!ja.has(p.nr))].filter((p,i,a)=>a.findIndex(q=>q.nr===p.nr)===i);const T=[...u.tider],S=[...u.storytider],stamp=DateTime.now().toFormat('yyMMdd-HHmm');
// Blanda formaten så att två Reels eller två likadana inte hamnar efter varandra
const inl=poster.filter(p=>p.format==='inlagg'),re=poster.filter(p=>p.format==='reel'),ord=[];while(inl.length||re.length){if(re.length)ord.push(re.shift());if(inl.length)ord.push(inl.shift())}
return [...ord,...poster.filter(p=>p.format==='story')].map(p=>{const story=p.format==='story',tid=(story?S:T).shift();if(!tid)return null;
 const d=p.format==='reel'?p.scener:p.bilder,ids=[...new Set(d.flatMap(q=>q.produkter||[]))];
 const del=d.map(q=>({...q,...(q.produkter?.length?{produkter:q.produkter.map(x=>[x,PRODUKTER[x].marke,PRODUKTER[x].namn])}:{produkter:undefined})}));
 const id='r'+stamp+'-'+p.nr,B='https://samuelbaresso.github.io/baresso-instagram-studio/media/',mark=[...new Set(ids.map(x=>PRODUKTER[x].marke))];
 const manus={format:p.format,look:['block','ren','ljus'].includes(p.look)?p.look:'block',produktinlagg:ids.length>0,bildadresser:Object.fromEntries(ids.filter(x=>PRODUKTER[x].bild).map(x=>[x,PRODUKTER[x].bild])),[p.format==='reel'?'scener':'bilder']:del};
 return {json:{status:'utkast',planerad_tid:DateTime.fromFormat(tid,'yyyy-MM-dd HH:mm',{zone:'Europe/Stockholm'}).toUTC().toISO(),typ:{inlagg:'CAROUSEL',reel:'REELS',story:'STORIES'}[p.format],amne:p.amne,caption:story?'':p.caption,hashtags:story?'':(p.hashtags||''),bildide:id,
  kontrollera:p.budskap+' | Poäng: '+PO[p.nr]+' av 10 | Varför produkten: '+(las(svar('Agent 0 Produktchefen')).filter(x=>ids.includes(String(x.id))).map(x=>x.varfor).join(' ')||'råd utan produkt')+' | Redaktionen: '+String(p.diskussion||'').slice(0,300)+' | Fakta: '+p.fakta.join(', '),produkt_id:ids.join(','),produkt_url:[...ids.map(x=>PRODUKTER[x].url),...(p.lank==='produkt'?[]:['https://www.baressoshop.se/'+(p.lank==='startsida'?'':p.lank)])].join(','),
  manus:JSON.stringify(manus),filer:p.format==='reel'?[B+id+'.mp4']:d.map((_,i)=>B+id+'-'+(i+1)+'.jpg')}}}).filter(Boolean);`;
// GitHub hämtar jobben själv, så ingen GitHub-nyckel behövs i n8n. Ett utkast når Tomas först när sista filen verkligen finns på nätet.
const DELAR = `const B='https://samuelbaresso.github.io/baresso-instagram-studio/media/',ut=[];
for(const r of $input.all().map(x=>x.json)){if(r.status!=='utkast'||!r.manus)continue;let m;try{m=JSON.parse(r.manus)}catch{continue}
 const filer=m.format==='reel'?[B+r.bildide+'.mp4']:m.bilder.map((_,i)=>B+r.bildide+'-'+(i+1)+'.jpg');ut.push({json:{bildide:r.bildide,manus:m,media_url:filer.join(','),sista:filer.at(-1)}})}
return ut.length?ut.slice(0,12):[{json:{bildide:'-',sista:'https://www.baressoshop.se/robots.txt'}}];`;
const SORTERA = `const d=$('Delar').all().map(x=>x.json);return $input.all().map((x,i)=>{const klar=d[i].bildide!=='-'&&x.json.statusCode===200;return {json:{...d[i],klar,filter:klar?d[i].bildide:'-'}}});`;
const SVAR = `const d=$('Sortera').all().map(x=>x.json);return [{json:{bygg:d.filter(x=>x.bildide!=='-'&&!x.klar).map(x=>({id:x.bildide,manus:x.manus,sista:x.sista})),klara:d.filter(x=>x.klar).length}}];`;

function flode() {
  const T = v => ({ __rl: true, mode: 'name', value: v }), uid = () => require('crypto').randomUUID();
  const s = id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: id === 'planerad_tid' ? 'dateTime' : 'string', canBeUsedToMatch: true, removed: false });
  const nodes = [], con = {}; let x = 0, y = 0;
  const ny = (name, type, typeVersion, parameters, extra = {}) => { nodes.push({ id: uid(), name, type: type.includes('/') ? type : 'n8n-nodes-base.' + type, typeVersion, parameters, position: [x, y], ...extra }); x += 230; if (x > 1500) { x = 0; y += 230 } return name };
  const led = (...n) => n.slice(1).forEach((b, i) => { (con[n[i]] ??= { main: [[]] }).main[0].push({ node: b, type: 'main', index: 0 }) });
  const agent = a => ny(a[0], '@n8n/n8n-nodes-langchain.anthropic', 1, { modelId: { __rl: true, mode: 'id', value: a[1] }, messages: { values: [{ content: a[3 + 1] }] }, options: { system: REGLER + '\n\nDIN ROLL: ' + a[3], maxTokens: a[2] } }, { retryOnFail: true, maxTries: 3, waitBetweenTries: 5000 });
  const kod = (n, jsCode) => ny(n, 'code', 2, { jsCode });
  const ig = (n, url, e = {}) => ny(n, 'httpRequest', 4.2, { url, authentication: 'genericCredentialType', genericAuthType: 'httpBearerAuth', options: { timeout: 60000, response: { response: { neverError: true } } } }, { credentials: { httpBearerAuth: { id: '9XOBWY0mrxoWeDVI', name: 'Instagram Baresso' } }, onError: 'continueRegularOutput', alwaysOutputData: true, ...e });
  const siffernoder = () => [ig('Instagrams siffror', 'https://graph.facebook.com/v23.0/17841401889321228/media?' + MEDIA, { executeOnce: true }), kod('Reels att mäta', REELS),
    ig('Reels tittartid', '=https://graph.facebook.com/v23.0/{{ $json.id }}/insights?metric=ig_reels_avg_watch_time,reels_skip_rate'), kod('Räkna siffror', RAKNA('Instagrams siffror'))];
  const F = ['status', 'planerad_tid', 'typ', 'amne', 'caption', 'hashtags', 'bildide', 'kontrollera', 'produkt_url', 'produkt_id', 'manus'];
  led(ny('Kör nu', 'manualTrigger', 1, {}), ny('Söndag och onsdag 06.00', 'scheduleTrigger', 1.2, { rule: { interval: [{ field: 'weeks', triggerAtDay: [0, 3], triggerAtHour: 6 }] } }));
  con['Kör nu'].main[0] = [{ node: 'Tidigare inlägg', type: 'main', index: 0 }];
  led('Söndag och onsdag 06.00', ny('Tidigare inlägg', 'dataTable', 1.1, { operation: 'get', dataTableId: T('ba_inlagg'), returnAll: true }, { alwaysOutputData: true }),
    ny('Marknaden', 'httpRequest', 4.2, { url: 'https://samuelbaresso.github.io/baresso-instagram-studio/katalog/sortiment.json', options: { response: { response: { responseFormat: 'json' } } } }, { executeOnce: true, onError: 'continueRegularOutput' }),
    ny('Egna storsäljare', 'dataTable', 1.1, { operation: 'get', dataTableId: T('ba_saljare'), returnAll: true }, { executeOnce: true, alwaysOutputData: true, onError: 'continueRegularOutput' }), ...siffernoder(),
    kod('Bygg underlag', UNDERLAG), agent(['Agent A Analytikern', 'claude-sonnet-5-6', 4000, ANALYTIKER, "={{ $('Bygg underlag').first().json.siffror }}\n\nDET SOM NYSS LAGTS UPP OCH ÄR PLANERAT:\n{{ $('Bygg underlag').first().json.laget }}"]),
    ...AGENTER.slice(0, 7).map(agent), kod('Kontroll 1', KONTROLL1), agent(AGENTER[7]), agent(AGENTER[8]), kod('Kontroll 2', KONTROLL2), agent(AGENTER[9]), kod('Underkända', DOM), agent(AGENTER[10]), kod('Kontroll 3', KONTROLL3), agent(AGENTER[11]), kod('Välj ut och tidsätt', URVAL),
    ny('Spara utkast', 'dataTable', 1.1, { resource: 'row', operation: 'insert', dataTableId: T('ba_inlagg'), columns: { mappingMode: 'defineBelow', value: Object.fromEntries(F.map(f => [f, `={{ $json.${f} }}`])), matchingColumns: [], schema: F.map(s), attemptToConvertTypes: false, convertFieldsToString: false }, options: {} }));
  return { nodes, connections: con };
}
// Eget litet flöde: GitHub frågar efter jobb, och samma fråga flyttar färdiga utkast till Tomas
function bygget() {
  const uid = () => require('crypto').randomUUID(), T = { __rl: true, mode: 'name', value: 'ba_inlagg' }, s = id => ({ id, displayName: id, required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true, removed: false });
  const n = (name, type, typeVersion, parameters, i, extra = {}) => ({ id: uid(), name, type: 'n8n-nodes-base.' + type, typeVersion, parameters, position: [i * 220, 0], ...extra });
  const nodes = [n('Finns det jobb', 'webhook', 2, { path: 'baresso-bygg', responseMode: 'responseNode', options: {} }, 0, { webhookId: uid() }),
    n('Alla rader', 'dataTable', 1.1, { operation: 'get', dataTableId: T, returnAll: true }, 1, { alwaysOutputData: true }), n('Delar', 'code', 2, { jsCode: DELAR }, 2),
    n('Finns filen', 'httpRequest', 4.2, { method: 'HEAD', url: '={{ $json.sista }}', options: { response: { response: { fullResponse: true, neverError: true } } } }, 3, { onError: 'continueRegularOutput' }),
    n('Sortera', 'code', 2, { jsCode: SORTERA }, 4),
    n('Lägg hos Tomas', 'dataTable', 1.1, { resource: 'row', operation: 'update', dataTableId: T, matchType: 'allConditions', filters: { conditions: [{ keyName: 'bildide', condition: 'eq', keyValue: '={{ $json.filter }}' }, { keyName: 'status', condition: 'eq', keyValue: 'utkast' }] }, columns: { mappingMode: 'defineBelow', value: { media_url: '={{ $json.media_url }}', status: 'väntar' }, matchingColumns: [], schema: [s('media_url'), s('status')], attemptToConvertTypes: false, convertFieldsToString: false }, options: {} }, 5, { alwaysOutputData: true }),
    n('Svar', 'code', 2, { jsCode: SVAR }, 6, { executeOnce: true }), n('Svara', 'respondToWebhook', 1.4, { respondWith: 'json', responseBody: '={{ JSON.stringify($json) }}', options: {} }, 7)];
  return { nodes, connections: Object.fromEntries(nodes.slice(0, -1).map((x, i) => [x.name, { main: [[{ node: nodes[i + 1].name, type: 'main', index: 0 }]] }])) };
}
module.exports = { AGENTER, UNDERLAG, KONTROLL1, KONTROLL2, DOM, KONTROLL3, URVAL, DELAR, SORTERA, SVAR, flode, bygget };
if (require.main === module) require('fs').writeFileSync(__dirname + '/redaktion.json', JSON.stringify(flode())), require('fs').writeFileSync(__dirname + '/bygget.json', JSON.stringify(bygget()));
