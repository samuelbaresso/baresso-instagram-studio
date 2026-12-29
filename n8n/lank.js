// Länkar per inlägg (Tomas 2026-12-29): ibland produkten, ibland kategorin, ibland startsidan. Beror på vad inlägget handlar om.
// Fältet produkt_url: produkterna som ska taggas, och sist en kategori om knappen ska gå dit. En ensam produkt är själv knappens mål.
const KATEGORIER = { 'har': 'Hårvård', 'har/schampo': 'Schampo', 'har/schampo/torrschampo': 'Torrschampo', 'har/schampo/blont-silver': 'Schampo för blont hår', 'har/balsam': 'Balsam', 'har/harinpackning': 'Inpackningar', 'har/behandling/torrt-har': 'Behandlingar för torrt hår', 'har/styling/vaermeskydd': 'Värmeskydd', 'har/styling/lockfraemjande': 'Styling för lockar', 'har/ovriga/harolja-silkesdroppar': 'Håroljor', '': 'Startsidan' };
const PRODUKTER = require('./produkter.json');
const NAMN = Object.fromEntries(Object.values(PRODUKTER).map(p => [p.url, p.marke + ' ' + p.namn]));
const GEMENSAM = `const KAT=${JSON.stringify(KATEGORIER)},NAMN=${JSON.stringify(NAMN)},BAS='https://www.baressoshop.se/';
const lankar=r=>String(r.produkt_url||'').split(',').map(s=>s.trim()).filter(u=>u.startsWith(BAS)).map(u=>{const k=u.slice(BAS.length).replace(/\\/$/,'');return k in KAT?{u,namn:KAT[k],slag:k?'Kategori':'Startsida'}:{u,namn:NAMN[u]||k.split('/').pop().replace(/-/g,' '),slag:'Produkt'}});
const mal=r=>{const l=lankar(r);return l.find(x=>x.slag!=='Produkt')||(l.length===1?l[0]:null)};
`;
const FACEBOOK = GEMENSAM + `const medLank=(f,r)=>{const m=f.typ==='STORIES'?null:mal(r);if(!m)return f;const u=m.u+'?utm_source=facebook&utm_medium=social&utm_campaign='+encodeURIComponent(r.bildide||r.id);return {...f,text:[f.text,(m.slag==='Produkt'?'Du hittar den här: ':'Se urvalet här: ')+u].filter(Boolean).join('\\n\\n')}};
`;
const medFacebook = kod => { const a = "const r=$('Förbered').first().json,"; if (kod.split(a).length !== 2) throw new Error('Facebook-koden ser annorlunda ut'); return FACEBOOK + kod.replace(a, "const r=medLank($('Förbered').first().json,$('Hämta inlägget').first().json),") };
// Schemasidan: den gamla koden körs orörd, sedan läggs länkraden in på varje kort
const SIDA_EFTER = `const rensa=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const STIL='<style>.lk{margin:0 0 18px;padding:15px 17px;border-radius:15px;background:rgba(255,255,255,.05);border:1px solid rgba(241,212,229,.16);overflow:hidden}.lk b{display:block;font-size:15px;color:#fff}.lk a{color:#f7a8c6;font-weight:700}.lk p{margin:7px 0 0;max-width:none;font-size:14.5px;line-height:1.5;color:#e4d6dd}.lk i{font-style:normal;font-weight:700;color:#ffd08a}.dk{position:absolute;z-index:3;left:50%;bottom:19%;transform:translateX(-50%);white-space:nowrap;padding:9px 15px;border-radius:11px;background:#fff;color:#0b0b0b;font-size:14px;font-weight:800;box-shadow:0 4px 16px rgba(0,0,0,.28)}</style>';
const lista=RADER.map(r=>r.json);
const kort=h=>{const r=lista.find(r=>r.bildide&&(h.includes('/media/'+r.bildide+'-')||h.includes('/media/'+r.bildide+'.')));if(!r)return h;
 const l=lankar(r),p=l.filter(x=>x.slag==='Produkt'),m=mal(r),a=x=>'<a href="'+rensa(x.u)+'" target="_blank" rel="noopener">'+rensa(x.namn)+'</a>',st=r.typ==='STORIES';let t='<div class="lk"><b>Länkar</b>';
 if(!l.length)t+='<p><i>Ingen länk vald.</i></p>';
 else if(st)t+='<p>Länkdekal: '+(m?a(m)+' ('+m.slag.toLowerCase()+')':'<i>saknas</i>')+'<br><i>Inte inlagd än.</i> Läggs in i Meta Business Suite.</p>';
 else t+=(p.length?'<p>Produkttaggar på Instagram: '+p.map(a).join(', ')+'<br><i>Inte klart än.</i> Kräver Metas produktkatalog.</p>':'')+(m?'<p>Knapplänk: '+a(m)+' ('+m.slag.toLowerCase()+')<br>Följer med i texten på Facebook. På Instagram går bara produkter att tagga.</p>':'');
 t+='</div>';const k=h.search(/<div class="?kn/);if(k>=0)h=h.slice(0,k)+t+h.slice(k);
 if(st&&m){const s=h.search(/<div class="ram sto/),e=s<0?-1:h.indexOf('<img',s);if(e>=0)h=h.slice(0,e)+'<span class="dk">&#128279; '+rensa(m.namn)+' (förslag)</span>'+h.slice(e)}
 return h};
const ny=v=>typeof v==='string'&&v.includes('<details')?STIL+v.split(/(?=<details)/).map((d,i)=>i?kort(d):d).join(''):v&&typeof v==='object'?(Array.isArray(v)?v.map(ny):Object.fromEntries(Object.entries(v).map(([k,x])=>[k,ny(x)]))):v;
return svar.map(x=>({...x,json:ny(x.json)}));`;
const medSida = (kod, nod) => GEMENSAM + `const svar=await (async()=>{\n${kod}\n})();const RADER=$('${nod}').all();\n` + SIDA_EFTER;
// Publiceringens spärr: kategori och startsida ska svara 200, produkter ska dessutom finnas i lager
const medRegler = kod => { const a = ' let prod=null;'; if (kod.split(a).length !== 2) throw new Error('Reglerna ser annorlunda ut'); return `const KATSIDOR=${JSON.stringify(Object.keys(KATEGORIER))};\n` + kod.replace(a, " if(KATSIDOR.includes(url.slice('https://www.baressoshop.se/'.length).replace(/\\/$/,''))) return;\n" + a) };
module.exports = { KATEGORIER, GEMENSAM, medFacebook, medSida, medRegler, FACEBOOK, SIDA_EFTER };
