const B={httpBearerAuth:{id:'9XOBWY0mrxoWeDVI',name:'Instagram Baresso'}};
const j=JSON.parse(localStorage.getItem('ba_kopia_2').replace(/ig_(installningar|inlagg|kommentarer|logg)/g,'ba_$1'));
delete j.meta;delete j.pinData;const N=n=>j.nodes.find(x=>x.name===n);
for(const n of j.nodes){n.id=crypto.randomUUID();if(n.webhookId)n.webhookId=crypto.randomUUID();if(n.credentials){n.credentials=B;n.parameters.genericAuthType='httpBearerAuth'}}
N('Kontrollera innehåll').parameters.jsCode=K.KONTROLL;
const p=N('Testläge').position,ny=(name,type,typeVersion,parameters,dx,extra={})=>j.nodes.push({id:crypto.randomUUID(),name,type:'n8n-nodes-base.'+type,typeVersion,parameters,position:[p[0]+dx,p[1]-190],...extra});
ny('Produkter att kontrollera','code',2,{jsCode:K.PRODUKTER},-40);
ny('Hämta produktsidor','httpRequest',4.2,{url:"={{ $json.url || 'https://www.baressoshop.se/robots.txt' }}",options:{timeout:30000,response:{response:{fullResponse:true,neverError:true,responseFormat:'text'}}}},170,{onError:'continueRegularOutput'});
ny('Produktregler','code',2,{jsCode:K.REGLER},380);
const vill=JSON.parse(JSON.stringify(N('Innehållet är giltigt')));ny('Produkten håller','if',vill.typeVersion,vill.parameters,590);
const c=j.connections,l=(...n)=>n.map(x=>({node:x,type:'main',index:0}));
c['Innehållet är giltigt'].main[0]=l('Produkter att kontrollera');c['Produkter att kontrollera']={main:[l('Hämta produktsidor')]};c['Hämta produktsidor']={main:[l('Produktregler')]};c['Produktregler']={main:[l('Produkten håller')]};c['Produkten håller']={main:[l('Testläge'),l('Markera fel')]};
const v=N('Markera publicerad').parameters.columns.value;v.status="={{ $('Kontrollera innehåll').first().json.sista ? 'publicerad' : 'godkänd' }}";v.media_id="={{ [$('Kontrollera innehåll').first().json.tidigare, $json.id].filter(Boolean).join(',') }}";
N('Till Facebook').parameters.jsCode="// Story-serier går bara till Instagram i första versionen\nconst k=$('Kontrollera innehåll').first().json;\nreturn k.typ==='STORIES'?[]:[{json:{id:k.id}}];";
N('Lägg ut på Facebook också').parameters.workflowId={__rl:true,mode:'id',value:localStorage.getItem('ba_id_fb')};
const q=N('Logga publicerad').position;
j.nodes.push({id:crypto.randomUUID(),name:'Finns nästa del',type:'n8n-nodes-base.code',typeVersion:2,parameters:{jsCode:"// En Story-serie går ut del för del. Varje del får en egen körning, så att inget kan skickas två gånger.\nreturn $('Kontrollera innehåll').first().json.sista?[]:[{json:{fortsatt:true}}];"},position:[q[0]+200,q[1]+330]},
{id:crypto.randomUUID(),name:'Publicera nästa del',type:'n8n-nodes-base.executeWorkflow',typeVersion:N('Lägg ut på Facebook också').typeVersion,parameters:{workflowId:{__rl:true,mode:'id',value:'={{ $workflow.id }}'},options:{waitForSubWorkflow:false}},position:[q[0]+410,q[1]+330]},
{id:crypto.randomUUID(),name:'Anropad för nästa del',type:'n8n-nodes-base.executeWorkflowTrigger',typeVersion:1.1,parameters:{inputSource:'passthrough'},position:[N('Kör nu').position[0],N('Kör nu').position[1]+190]});
c['Logga publicerad'].main[0].push(...l('Finns nästa del'));c['Finns nästa del']={main:[l('Publicera nästa del')]};c['Anropad för nästa del']={main:[l('Inställningar')]};
(0,eval)(localStorage.getItem('ba_klistra'))(j);
const t=JSON.stringify(j);return JSON.stringify({noder:j.nodes.length,tidlog:(t.match(/ig_inlagg|ig_logg|tiS2Jcj|Header Auth account|J1stal/g)||[]).length,fb:!!localStorage.getItem('ba_id_fb')});
