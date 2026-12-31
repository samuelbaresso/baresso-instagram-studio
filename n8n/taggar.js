// Produkttaggar i Baressos publicering (B4). Taggen sitter på den bild där produkten syns.
// Går något fel med taggen läggs raden tillbaka och går ut utan tagg vid nästa tid. Inget kan publiceras två gånger.
const RAD = `const r=$('Nästa godkända').first().json,av=/UTAN TAGGAR/.test(r.kontrollera||''),ids=[...new Set(String(r.produkt_id||'').split(',').map(s=>s.trim()).filter(s=>/^\\d+$/.test(s)))];`;
const LISTA = RAD + `
return (r.typ==='STORIES'||av||!ids.length)?[{json:{id:'0'}}]:ids.slice(0,5).map(id=>({json:{id}}));`;
const DELA = RAD + `
// Omslagsbilden tas 2,5 sekunder in, när rubriken syns (första rutan är tom)
const delar=$('Kontrollera innehåll').first().json.delar.map(d=>d.media_type==='REELS'?{...d,thumb_offset:2500}:{...d});
let svar=[];try{svar=$input.all().map(x=>x.json)}catch(e){}
const PID={};for(const s of svar)for(const p of (s.body&&s.body.data)||[])if(p.review_status==='approved'&&ids.includes(String(p.retailer_id)))PID[String(p.retailer_id)]=String(p.product_id);
// Serier som gjordes innan manuset sparades: vilken bild visar vilken produkt
const FAST={'p3-plattang':{0:['405518','401330'],3:['405518','401330']},'p5-torrschampo':{0:['395424','416765'],4:['395424','416765']},'v2-ditt-har':{1:['410232'],2:['404791'],3:['382938'],4:['405518']},'v2-fem-minuter':{3:['410232']}};
let bilder=FAST[r.bildide];if(!bilder){bilder={};try{JSON.parse(r.manus).bilder.forEach((q,i)=>{const p=(q.produkter||[]).map(x=>String([].concat(x)[0]));if(p.length)bilder[i]=p})}catch(e){}}
if(r.typ==='IMAGE'&&!bilder[0])bilder={0:ids};
if(r.typ!=='STORIES'&&!av)delar.forEach((d,i)=>{
 if(r.typ==='REELS'){const t=ids.filter(x=>PID[x]).map(x=>({product_id:PID[x]}));if(t.length)d.product_tags=t;return}
 const p=(bilder[i]||[]).slice(0,2),t=p.map((x,n)=>PID[x]&&{product_id:PID[x],x:p.length>1?[0.28,0.7][n]:0.5,y:p.length>1?0.75:0.7}).filter(Boolean);if(t.length)d.product_tags=t});
return delar.map(body=>({json:{body}}));`;
// Saknas en del i en serie ska resten inte gå ut
const SAMLA = `const a=$input.all().map(i=>i.json.id).filter(Boolean);return a.length===$('Dela upp').all().length?[{json:{ids:a}}]:[];`;
const TAGGFEL = "={{ $('Dela upp').all().some(x=>x.json.body.product_tags) && ($prevNode.name==='Skapa container' || /22070(35|36|37)|product[ _]?tag/i.test(JSON.stringify($json))) }}";
const TILLBAKA = "={{ ($('Nästa godkända').first().json.kontrollera||'') + ' | UTAN TAGGAR (Meta sa nej till taggen)' }}";

function lappa(gammalt, T) {
  const w = JSON.parse(JSON.stringify(gammalt)), N = n => { const x = w.nodes.find(q => q.name === n); if (!x) throw new Error('Saknar ' + n); return x };
  if (w.nodes.some(n => n.name === 'Taggfel')) throw new Error('Redan lappad');
  const l = n => [{ node: n, type: 'main', index: 0 }], c = w.connections, id = i => '7a99a000-0000-4000-8000-00000000000' + i;
  const p = N('Dela upp').position, mf = N('Markera fel');
  const ny = (i, name, type, typeVersion, parameters, position, e = {}) => w.nodes.push({ id: id(i), name, type: 'n8n-nodes-base.' + type, typeVersion, parameters, position, ...e });
  ny(1, 'Produkter att tagga', 'code', 2, { jsCode: T.LISTA }, [p[0] - 120, p[1] + 200]);
  ny(2, 'Hitta i katalogen', 'httpRequest', 4.2, { url: '=https://graph.facebook.com/v27.0/17841401889321228/catalog_product_search?catalog_id=1876012695803216&q={{ $json.id }}', authentication: 'genericCredentialType', genericAuthType: 'httpBearerAuth', options: { timeout: 30000, response: { response: { neverError: true, fullResponse: true, responseFormat: 'json' } } } }, [p[0] + 60, p[1] + 200], { credentials: { httpBearerAuth: T.NYCKEL }, onError: 'continueRegularOutput', alwaysOutputData: true });
  N('Dela upp').parameters.jsCode = T.DELA; N('Samla containrar').parameters.jsCode = T.SAMLA;
  for (const n of ['Skapa container', 'Skapa karusell', 'Läs status', 'Publicera']) N(n).credentials = { httpBearerAuth: T.NYCKEL };
  c['Testläge'].main[1] = l('Produkter att tagga'); c['Produkter att tagga'] = { main: [l('Hitta i katalogen')] }; c['Hitta i katalogen'] = { main: [l('Dela upp')] };
  ny(3, 'Taggfel', 'if', 2.2, { conditions: { options: { caseSensitive: true, leftValue: '', typeValidation: 'loose', version: 2 }, conditions: [{ id: 'taggfel', leftValue: T.TAGGFEL, rightValue: true, operator: { type: 'boolean', operation: 'true', singleValue: true } }], combinator: 'and' }, options: {} }, [mf.position[0] - 420, mf.position[1] + 260]);
  const tb = JSON.parse(JSON.stringify(mf)); Object.assign(tb, { id: id(4), name: 'Lägg tillbaka utan taggar', position: [mf.position[0], mf.position[1] + 260] });
  tb.parameters.columns.value = { status: 'godkänd', kontrollera: T.TILLBAKA }; w.nodes.push(tb);
  c['Taggfel'] = { main: [l('Lägg tillbaka utan taggar'), l('Markera fel')] };
  for (const n of ['Skapa container', 'Skapa karusell', 'Publicera']) { if (c[n].main[1][0].node !== 'Markera fel') throw new Error('Oväntad felväg ' + n); c[n].main[1] = l('Taggfel') }
  return w;
}
const TEXTER = { LISTA, DELA, SAMLA, TAGGFEL, TILLBAKA, NYCKEL: { id: 'VCemgRhVdnQGTcYs', name: 'Instagram Baresso taggar' } };
module.exports = { ...TEXTER, TEXTER, lappa };
if (require.main === module) require('fs').writeFileSync(__dirname + '/taggar.json', JSON.stringify({ TEXTER, LAPPA: lappa.toString() }));
