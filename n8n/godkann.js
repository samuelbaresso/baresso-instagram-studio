// Godkänn med ett tryck (Tomas 2026-12-29). Gäller både Baresso och Tidlog.
// k är radens senaste ändringstid. En gammal eller påhittad länk kan därför aldrig godkänna något.
const GEM = `const kod=r=>new Date(r.updatedAt).getTime().toString(36);
const enTryck=(html,rader,visa)=>html.replace(/<a\\b[^>]*>\\s*Godkänn\\s*<\\/a>/g,a=>{const id=(a.match(/[?&;]id=(\\d+)/)||[])[1],r=rader.find(x=>String(x.id)===id);if(!r||r.status!=='väntar')return a;return a.replace(/href=("[^"]*"|[^\\s>]+)/,'target="_top" href="https://tidlog.app.n8n.cloud/webhook/scheman?visa='+visa+'&amp;godkann='+id+'&amp;k='+kod(r)+'"')});
`;
const KONTROLL = GEM + `const q=$('Portal').first().json.query||{},rader=$input.all().map(i=>i.json),tyst={filterid:-1,fran:'-',status:'-',besked:'',fel:false};
const vill=q.godkann?'godkann':q.angra?'angra':'';if(!vill)return [{json:tyst}];
const r=rader.find(x=>String(x.id)===String(q[vill])),nej=besked=>[{json:{...tyst,besked,fel:true}}];
if(!r)return nej('Inlägget hittades inte.');
const [fran,till]=vill==='godkann'?['väntar','godkänd']:['godkänd','väntar'];
if(r.status===till)return [{json:{...tyst,radid:r.id,klar:till,besked:''}}];
if(r.status!==fran)return nej('”'+r.amne+'” har redan gått vidare, så inget ändrades.');
if(String(q.k||'')!==kod(r))return nej('”'+r.amne+'” har ändrats sedan sidan öppnades. Titta igen och tryck en gång till.');
if(vill==='godkann'&&!String(r.media_url||'').trim())return nej('”'+r.amne+'” har ingen bild eller film än.');
if(vill==='godkann'&&Date.now()-new Date(r.planerad_tid).getTime()>12*36e5)return nej('Tiden för ”'+r.amne+'” har passerat. Tryck Ändra och välj en ny.');
return [{json:{...tyst,filterid:r.id,fran,status:till,radid:r.id,klar:till}}];`;
// Beskedet bygger på vad som faktiskt står i tabellen efteråt, inte på att knappen trycktes
const BESKED = `const visaBesked=(html,g,rader,visa)=>{let t=g.besked,fel=g.fel,extra='';if(g.radid){const r=rader.find(x=>x.id===g.radid),ok=r&&(r.status===g.klar||(g.klar==='godkänd'&&['publicerar','publicerad'].includes(r.status)));fel=!ok;if(!ok)t='Det gick inte att spara. Försök igen.';else if(g.klar==='godkänd'){t='Godkänt: '+r.amne;if(r.status==='godkänd')extra=' <a target="_top" style="color:inherit;margin-left:14px;text-decoration:underline" href="https://tidlog.app.n8n.cloud/webhook/scheman?visa='+visa+'&amp;angra='+r.id+'&amp;k='+kod(r)+'">Ångra</a>'}else t='Ångrat: '+r.amne+' väntar på dig igen'}
if(!t)return html;const s=String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));return html.replace('</main>','</main><div role="status" style="position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:40;width:max-content;max-width:calc(100% - 32px);padding:14px 22px;border-radius:14px;font-size:16px;font-weight:700;line-height:1.4;box-shadow:0 12px 40px rgba(0,0,0,.5);'+(fel?'background:#ffd9d2;color:#5a1208':'background:#c9f7dc;color:#063d1f')+'">'+s+extra+'</div>')};
`;
module.exports = { GEM, KONTROLL, BESKED };
