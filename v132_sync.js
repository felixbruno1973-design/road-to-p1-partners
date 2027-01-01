
'use strict';
(()=>{
const base='https://qrdaatfkfybhitllsjgf.supabase.co',key='sb_publishable_bqRMsy3yxNOhRgNqUWULrw_te3lu5Qb';
const rowId='partners_workspace_v1',route='/rest/v1/partners_data',filter='?id=eq.'+rowId;
const keys=new Set(['roadToP1PartnersV100','roadToP1PartnersResearchV100','roadToP1PartnersResearchV101','roadToP1PartnersResearchV102','roadToP1PartnersResearchPersistent','roadToP1PartnersV104Scores','roadToP1PartnersDiscoveryV109']);
const scripts=["v122_prospect_tools.js?v=122","v123_activity.js?v=123","v132_approach.js?v=132","v129_dashboard.js?v=129","v131_app.js?v=131","app107.js?v=107","v102_layout_patch.js?v=107","v102_knowledge_data1.js?v=107","v102_knowledge_data2.js?v=107","v102_knowledge_data3.js?v=107","v102_knowledge_core.js?v=107","v103_contacts_hierarchy.js?v=107","v104_scoring_mail.js?v=107","v105_sorting_polish.js?v=107","v129_counts.js?v=129","v121_followups.js?v=121","v108_backup_restore.js?v=108","v132_discovery.js?v=132","v131_inline.js?v=131"];
const $=id=>document.getElementById(id);
const session=window.sessionStorage, durable=window.localStorage;
let refreshToken=null,expiresAt=0,refreshing=null;
const tabId=session.getItem('rtp18-tab')||crypto.randomUUID();session.setItem('rtp18-tab',tabId);
let token=null,uid=null,revision=null,baseline={},map=new Map(),busy=false,started=false,conflict=false;
let draftKey=null, draftPrefix=null, storageFailed=false, retryTimer=null;
function schedule(){clearTimeout(retryTimer);if(started&&dirty()&&!conflict&&!storageFailed)retryTimer=setTimeout(()=>{if(busy){schedule();return}if(navigator.onLine)action(push)},2500)}
const panel=$('rtp17Gate'),bar=$('rtp17Bar'),app=document.querySelector('.app');
function say(s){$('rtp17Status').textContent=s;$('rtp17GateStatus').textContent=s}
function clean(x){
 if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Format de données invalide');
 const out={};
 for(const k of keys)if(Object.prototype.hasOwnProperty.call(x,k)){
  if(typeof x[k]!=='string')throw Error('Valeur invalide : '+k);
  JSON.parse(x[k]);out[k]=x[k];
 }
 return out;
}
function snapshot(){return Object.fromEntries([...map].filter(([k])=>keys.has(k)))}
function equal(a,b){return [...keys].every(k=>a[k]===b[k])}
function dirty(){return !equal(snapshot(),baseline)}
function remember(){
 if(!started||!draftKey)return;
 try{if(dirty())durable.setItem(draftKey,JSON.stringify({revision,baseline,storage:snapshot()}));else durable.removeItem(draftKey);storageFailed=false}
 catch(e){storageFailed=true;say('Attention : stockage local indisponible. Exportez le brouillon immédiatement.');}
}
function changed(){if(started){remember();if(!busy&&!conflict&&!storageFailed)say(dirty()?'Brouillon enregistré localement — synchronisation en attente.':'Données synchronisées — révision '+revision);schedule()}}
function setMap(x){map=new Map(Object.entries(x))}
function installStorage(){
 const storage={get length(){return map.size},key(i){return [...map.keys()][i]??null},getItem(k){return map.get(String(k))??null},setItem(k,v){map.set(String(k),String(v));changed()},removeItem(k){map.delete(String(k));changed()},clear(){map.clear();changed()}};
 Object.defineProperty(window,'localStorage',{value:storage,configurable:false,writable:false});
 if(window.localStorage!==storage)throw Error('Stockage isolé indisponible');
}
function setAuth(auth){if(!auth?.access_token||!auth?.refresh_token)throw Error('Session non reçue');token=auth.access_token;refreshToken=auth.refresh_token;expiresAt=Date.now()+1000*(auth.expires_in||3600)}
async function renew(force=false){if(!force&&token&&Date.now()<expiresAt-60000)return;if(refreshing)return refreshing;if(!refreshToken)throw Error('Session expirée : reconnectez-vous après export du brouillon.');refreshing=(async()=>{const res=await fetch(base+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:refreshToken})});if(!res.ok)throw Error('Renouvellement impossible : brouillon conservé. Reconnectez-vous.');setAuth(await res.json())})();try{await refreshing}finally{refreshing=null}}
async function api(path,method='GET',body,prefer,retried=false){
 if(!path.startsWith('/auth/'))await renew();
 const headers={apikey:key,'Content-Type':'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(prefer)headers.Prefer=prefer;
 const res=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
 const raw=await res.text();let data;try{data=raw?JSON.parse(raw):null}catch{}
 if(!res.ok&&!retried&&!path.startsWith('/auth/')&&(res.status===401||/JWT expired/i.test(data?.message||''))){await renew(true);return api(path,method,body,prefer,true)}
 if(!res.ok)throw Error(data?.msg||data?.message||('HTTP '+res.status));
 return data;
}
async function read(){
 const rows=await api(route+filter+'&select=id,data,revision');
 if(!Array.isArray(rows)||rows.length>1)throw Error('Réponse serveur inattendue');
 if(!rows.length)return null;
 const row=rows[0];
 if(!Number.isSafeInteger(row.revision)||row.revision<1||row.data?.format!=='RTP17')throw Error('Format distant inattendu');
 return {revision:row.revision,storage:clean(row.data.storage)};
}
async function insert(storage){
 const rows=await api(route,'POST',{id:rowId,data:{format:'RTP17',storage},revision:1,updated_at:new Date().toISOString()},'return=representation');
 if(!Array.isArray(rows)||rows.length!==1)throw Error('Initialisation non confirmée');
 return {revision:rows[0].revision,storage};
}
async function action(fn){if(busy)return;busy=true;for(const b of document.querySelectorAll('[data-rtp17-action]'))b.disabled=true;try{await fn()}catch(e){say('Erreur : '+e.message)}finally{busy=false;for(const b of document.querySelectorAll('[data-rtp17-action]'))b.disabled=false}}
async function start(remote,allowDraft=true){
 revision=remote.revision;baseline=remote.storage;setMap(baseline);
 if(allowDraft&&draftKey){
  let d=null;let source=draftKey;const legacy='rtp17-draft-'+uid;
 const candidates=Array.from({length:durable.length},(_,i)=>durable.key(i)).filter(k=>k&&k.startsWith(draftPrefix));
 if(!durable.getItem(source)&&candidates.length===1)source=candidates[0];
 if(!durable.getItem(source)&&candidates.length>1){for(const k of candidates){const saved=JSON.parse(durable.getItem(k));download(clean(saved.storage),'brouillon-recuperation')}throw Error('Plusieurs brouillons conservés : copies exportées. Fusion manuelle nécessaire.');}
 try{d=JSON.parse(durable.getItem(source)||session.getItem(legacy)||'null')}catch{throw Error('Brouillon illisible : aucune donnée écrasée')}
 if(d){durable.setItem(draftKey,JSON.stringify(d));}
  if(d){
   const saved=clean(d.storage);
   if(d.revision===revision&&equal(clean(d.baseline),baseline)){
    if(confirm('Un brouillon non synchronisé existe sur cet appareil. Le reprendre ?'))setMap(saved);
    else throw Error('Brouillon conservé. Reconnectez-vous pour le reprendre.');
   }else{
    download(saved,'brouillon-conflit');
    throw Error('La base distante a changé depuis votre brouillon. Une copie a été téléchargée. Utilisez un autre onglet pour consulter la base sans écraser ce brouillon.');
   }
  }
 }
 installStorage();started=true;app.style.display='';bar.hidden=false;
 for(const src of scripts){await new Promise((ok,fail)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>fail(Error('Module inaccessible : '+src));document.body.appendChild(s)})}
 panel.hidden=true;remember();say(dirty()?'Brouillon repris — synchronisez après vérification.':'Connecté — révision '+revision);
}
function download(storage,label){
 const blob=new Blob([JSON.stringify({format:'ROAD_TO_P1_PARTNERS_BACKUP',version:'1.0.18',exportedAt:new Date().toISOString(),storage},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='road-to-p1-partners-'+label+'-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
$('rtp17Form').onsubmit=e=>{e.preventDefault();action(async()=>{
 const auth=await api('/auth/v1/token?grant_type=password','POST',{email:$('rtp17Email').value.trim(),password:$('rtp17Password').value});
 $('rtp17Password').value='';
 if(!auth?.access_token||!auth?.user?.id)throw Error('Session non reçue');
 setAuth(auth);uid=auth.user.id;draftPrefix='rtp18-draft-'+uid+'-';draftKey=draftPrefix+tabId;
 const remote=await read();
 if(remote){await start(remote);return}
 $('rtp17Form').hidden=true;$('rtp17Init').hidden=false;say('Base commune non initialisée. Importez votre sauvegarde depuis la V1.0.16.');
})};
$('rtp17Import').onclick=()=>action(async()=>{
 const f=$('rtp17File').files[0];if(!f)throw Error('Choisissez votre sauvegarde JSON');
 const payload=JSON.parse(await f.text());
 if(payload.format!=='ROAD_TO_P1_PARTNERS_BACKUP')throw Error('Ce fichier ne correspond pas à une sauvegarde Partners');
 const storage=clean(payload.storage);
 if(!Object.keys(storage).length)throw Error('Aucune donnée Partners reconnue dans le fichier');
 if(!confirm('Initialiser la base commune avec cette sauvegarde ? Les deux comptes pourront la consulter.'))return;
 const remote=await insert(storage);await start(remote,false);
});
async function push(){
 remember();if(storageFailed)throw Error('Exportez le brouillon : stockage local indisponible.');
 if(conflict)throw Error('Conflit détecté. Téléchargez le brouillon avant de rouvrir la base.');
 if(!dirty()){say('Aucune modification à envoyer.');return}
 const sent=snapshot(),oldRev=revision;
 const rows=await api(route+filter+'&revision=eq.'+oldRev,'PATCH',{data:{format:'RTP17',storage:sent},revision:oldRev+1,updated_at:new Date().toISOString()},'return=representation');
 if(!Array.isArray(rows)||rows.length!==1){conflict=true;remember();throw Error('Conflit : une autre personne a enregistré des données. Votre brouillon est conservé. Téléchargez-le avant de rouvrir la base.')}
 revision=rows[0].revision;baseline=sent;remember();say(dirty()?'Enregistré — de nouvelles modifications restent à envoyer.':'Synchronisation confirmée — révision '+revision);
}
$('rtp17Push').onclick=()=>action(push);
window.addEventListener('online',()=>{if(started)schedule()});
setInterval(()=>{if(!started||busy||!navigator.onLine)return; if(dirty()&&!conflict&&!storageFailed)action(push);else if(token)renew().catch(e=>say(e.message))},60000);
$('rtp17Pull').onclick=()=>action(async()=>{
 if(dirty())throw Error('Synchronisez vos modifications avant de recharger, ou téléchargez le brouillon et ouvrez un nouvel onglet.');
 const remote=await read();
 if(!remote)throw Error('Base distante absente');
 if(remote.revision===revision){say('Vous avez déjà la dernière version.');return}
 if(!confirm('Des données plus récentes sont disponibles. Rouvrir Partners et vous reconnecter ?'))return;
 location.reload();
});
$('rtp17Draft').onclick=()=>download(snapshot(),'brouillon');
const recovery=document.createElement('button');recovery.textContent='Récupérer une sauvegarde';bar.appendChild(recovery);
const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;bar.appendChild(input);
recovery.onclick=()=>input.click();
input.onchange=()=>action(async()=>{
 const file=input.files[0];input.value='';if(!file)return;
 const payload=JSON.parse(await file.text());
 if(payload.format!=='ROAD_TO_P1_PARTNERS_BACKUP')throw Error('Sauvegarde Partners invalide');
 const saved=clean(payload.storage),current=snapshot(),merged={...current},issues=[];
 function eq(a,b){return JSON.stringify(a)===JSON.stringify(b)}
 function merge(a,b,path){
  if(eq(a,b))return a;
  // Discovery criteria are UI preferences, not prospect records. Restore saved preferences.
  if(path.startsWith('roadToP1PartnersDiscoveryV109/criteria/'))return b===undefined?a:b;
  if(a===undefined)return b;if(b===undefined)return a;
  if(Array.isArray(a)&&Array.isArray(b)){
   if(!a.length)return b;if(!b.length)return a;
   if([...a,...b].every(v=>v&&typeof v==='object'&&typeof v.id==='string')){
    const out=new Map(a.map(v=>[v.id,v]));for(const v of b)out.set(v.id,merge(out.get(v.id),v,path+'/'+v.id));return [...out.values()];
   }
   issues.push(path);return a;
  }
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){
   const out=Object.create(null);for(const k of new Set([...Object.keys(a),...Object.keys(b)]))out[k]=merge(Object.hasOwn(a,k)?a[k]:undefined,Object.hasOwn(b,k)?b[k]:undefined,path+'/'+k);return out;
  }
  issues.push(path);return a;
 }
 for(const k of Object.keys(saved)){
  if(!(k in current)){merged[k]=saved[k];continue}
  if(current[k]===saved[k])continue;
  merged[k]=JSON.stringify(merge(JSON.parse(current[k]),JSON.parse(saved[k]),k));
 }
 if(issues.length){download(saved,'sauvegarde-conflit');throw Error('Fusion interrompue : '+issues.length+' différences à vérifier ('+issues.slice(0,5).join(', ')+'). Aucune donnée remplacée.')}
 if(equal(current,merged)){say('Toutes les données de cette sauvegarde sont déjà présentes.');return}
 if(!confirm('Fusion sans écrasement détecté. Ajouter les données de cette sauvegarde au brouillon local ?'))return;
 download(current,'avant-recuperation');
 // Persist before reload; startup reloads the application modules from the merged map.
 durable.setItem(draftKey,JSON.stringify({revision,baseline,storage:merged}));
 location.reload();
});

$('rtp17Logout').onclick=()=>{if(dirty()&&!confirm('Des modifications non synchronisées restent dans cet onglet. Se déconnecter ?'))return;remember();token=null;location.reload()};
window.addEventListener('beforeunload',e=>{if(started&&dirty()){remember();e.preventDefault();e.returnValue=''}});
app.style.display='none';
})();
