(()=>{'use strict';
const $=id=>document.getElementById(id);
const fields={website:['fWebsite','Site internet'],contact:['fContact','Nom du contact'],role:['fRole','Fonction'],email:['fEmail','E-mail'],phone:['fPhone','Téléphone']};
const btn=$('inlineCoordSearch'), status=$('inlineCoordStatus'), webButton=$('inlineCoordWeb'), modal=$('prospectModal');
const trims=(str,n=200)=>typeof str==='string'?str.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n):'';
const normalize=s=>trims(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
const cityName=s=>trims(s).split(/[,;|\/]/,1)[0].replace(/^\d{5}\s+|\s+\d{5}$/g,'').trim();
const companyName=s=>trims(s).replace(/\s*\(([^()]*)\)\s*$/, (full,alias,idx,v)=>normalize(alias)===normalize(v.slice(0,idx))?'':full)
 .replace(/^(?:SASU|SAS|SARL|EURL|SA|SNC)\s+/i,'');
const read=k=>$(fields[k][0]).value.trim();
function identity(){
 const loc=$('fLocation').value.trim(), zip=loc.match(/\b\d{5}\b/)?.[0]||'';
 return {name:companyName($('fCompany').value),city:cityName(loc),zip,siren:$('fSiren').value.trim()};
}
function url(value){
 const s=trims(value,1000);if(!s||/\s/.test(s)||!/^https?:\/\//i.test(s))return '';
 try{const u=new URL(s);return u.hostname.includes('.')&&!u.username&&!u.password?u.href:''}catch{return ''}
}
function mail(v){const s=trims(v,254).replace(/^mailto:/i,'');return /^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/.test(s)?s:''}
function tel(v){const s=trims(v,60);const n=s.replace(/\D/g,'').length;return /^(?:\+|00)?[\d ().-]+$/.test(s)&&n>=9&&n<=15?s:''}
function contactName(v){const s=trims(v,90);return /^[\p{L}\p{M}][\p{L}\p{M} '.’-]+$/u.test(s)&&s.includes(' ')?s:''}
const osmType={N:'node',W:'way',R:'relation'};
const nodes={}, last=new Map();
let suggestions={}, accepted={}, active=null, generation=0, cooldown=0;
function reset(){
 ++generation;active?.abort();active=null;suggestions={};accepted={};clearView();
}
function clearView(){
 btn.disabled=false;btn.textContent='Trouver les coordonnées';status.textContent='';webButton.hidden=true;
 for(const n of Object.values(nodes)){n.replaceChildren();n.hidden=true}
}
function validSiren(s){return /^\d{9}$/.test(s||'')}
function sameCity(probe, id){
 const name=normalize(id.city);if(!name)return false;
 return [probe.city,probe.municipality,probe.town,probe.village].some(v=>normalize(v)===name)&&(!id.zip||id.zip===probe.postcode);
}
function stored(id){
 if(!validSiren(id.siren)||!id.city)return null;
 try{
  const a=JSON.parse(localStorage.getItem('roadToP1PartnersDiscoveryV109')||'{}');
  const x=(a.items||[]).find(x=>x.id===id.siren&&normalize(x.city)===normalize(id.city));
  const website=url(x?.website);
  return website ? {website:{value:website,href:website,source:'Site déjà trouvé dans Recherche entreprise'}} : null;
 }catch{return null}
}
async function json(href,signal){
 const r=await fetch(href,{signal,credentials:'omit',referrerPolicy:'origin',headers:{Accept:'application/json'}});
 if(!r.ok)throw Error('Source indisponible');
 return r.json();
}
function addressBased(places,p){
 const number=trims(p.housenumber);
 const street=normalize(p.street).replace(/^(?:rue|avenue|place|ras|impasse|route|boulevard|bd|chemin) /,'');
 return !!number&&!!street&&places.some(e=>String(e.numero_voie||'')===number&&normalize(e.libelle_voie)===street&&(!p.postcode||p.postcode===e.code_postal));
}
async function lookup(id,signal){
 // The two providers receive only company identity and location, never the CRM notes.
 let names=[id.name], addresses=[];
 if(validSiren(id.siren)){
  const q=new URLSearchParams({q:id.siren,per_page:'1'});
  const data=await json('https://recherche-entreprises.api.gouv.fr/search?'+q,signal).catch(()=>null);
  const rec=data?.results?.find(x=>x.siren===id.siren);
  if(rec?.statut_diffusion==='P')return {found:{},message:'Coordonnées non proposées : fiche officielle à diffusion partielle.'};
  const visible=[rec?.siege,...(rec?.matching_etablissements||[])].filter(x=>x?.etat_administratif==='A'&&x.statut_diffusion_etablissement!=='P'&&normalize(x.libelle_commune)===normalize(id.city));
  addresses=visible;
  names=[...new Set([id.name,...visible.flatMap(x=>[...(x.liste_enseignes||[]),x.nom_commercial]),rec?.nom_raison_sociale].filter(Boolean).map(companyName))];
 }
 const canonical=names.find(x=>normalize(x)!==normalize(id.name))||id.name;
 const p=new URLSearchParams({q:canonical+' '+id.city,limit:'7',lang:'fr',countrycode:'FR'});
 const hit=await json('https://photon.komoot.io/api/?'+p,signal);
 if(!Array.isArray(hit.features))throw Error('Source indisponible');
 const items=new Map();
 const allowed=new Set(names.map(normalize));
 for(const hitItem of hit.features){
  const f=hitItem?.properties||{},type=osmType[f.osm_type];
  if(!Object.hasOwn(osmType,f.osm_type)||!Number.isSafeInteger(f.osm_id)||f.osm_id<1||f.countrycode!=='FR'||!sameCity(f,id))continue;
  if(!allowed.has(normalize(companyName(f.name)))&&!addressBased(addresses,f))continue;
  // Do not match street, city or postcode results as businesses.
  if(!f.osm_key||['place','highway','boundary','railway'].includes(f.osm_key))continue;
  const addr=addressBased(addresses,f);
  const k=type+'/'+f.osm_id;
  if(!items.has(k)||addr)items.set(k,{f,type,addr});
 }
 const picked=[...items.values()];
 if(!picked.length)return {found:{},message:'Aucune coordonnée trouvée pour cette entreprise dans cet annuaire.'};
 const hits=await Promise.allSettled(picked.map(async row=>{
  const {f,type}=row,key=type+'/'+f.osm_id;
  const res=await json('https://api.openstreetmap.org/api/0.6/'+key+'.json',signal);
  const t=res.elements?.find(a=>a.type===type&&a.id===f.osm_id)?.tags;
  if(!t||t.disused||t.abandoned||t['disused:shop']||t['disused:office']||t['abandoned:shop'])return null;
  const tagged=t['ref:FR:SIRET']||t['ref:FR:SIREN']||'';
  const reg=String(tagged).split(';').map(s=>s.replace(/\s+/g,'')).filter(s=>/^\d{9}(?:\d{5})?$/.test(s));
  if(validSiren(id.siren)&&reg.length&&!reg.some(s=>s.slice(0,9)===id.siren))return null;
  const precise=validSiren(id.siren)&&reg.some(s=>s.slice(0,9)===id.siren);
  if(!precise&&!allowed.has(normalize(companyName(t.name||t.brand))))return null;
  return {t,key,precise,addr:row.addr};
 }));
 const valid=hits.filter(a=>a.status==='fulfilled'&&a.value).map(a=>a.value);
 const strong=valid.filter(x=>x.precise), exact=valid.filter(x=>x.addr);
 const pool=strong.length?strong:exact.length?exact:valid;
 if(pool.length>1||(hits.some(a=>a.status==='rejected')&&!strong.length&&!exact.length))return {found:{},message:'Impossible d’isoler un établissement sans ambiguïté. Rien n’est proposé.'};
 if(!pool.length)return {found:{},message:'Aucune coordonnée exploitable pour cet établissement.'};
 const {t,key}=pool[0];
 const v={website:url(t['contact:website']||t.website),phone:tel(t['contact:phone']||t.phone),
  email:mail(t['contact:email']||t.email),contact:contactName(t['contact:person']),role:trims(t['contact:department'],90)};
 return {found:Object.fromEntries(Object.entries(v).filter(([,value])=>value).map(([k,value])=>[k,{value,href:'https://www.openstreetmap.org/'+key,source:'OpenStreetMap, à vérifier'}]))};
}
function elem(tag,lab){const e=document.createElement(tag);if(lab)e.textContent=lab;return e}
function draw(){
 for(const [k,n] of Object.entries(nodes)){
  n.replaceChildren();const a=suggestions[k];n.hidden=true;
  if(!a||read(k))continue;
  const row=elem('div');row.className='coord-choice';
  const value=elem('span',a.value);value.className='coord-value';
  const source=elem('a',a.source+' ↗');source.className='inline-safe-link';source.href=a.href;source.target='_blank';source.rel='noopener noreferrer';
  const use=elem('button','Utiliser');use.className='btn';use.type='button';use.setAttribute('aria-label','Utiliser : '+fields[k][1]);
  use.onclick=()=>{
   if(!modal.classList.contains('open')||read(k)||suggestions[k]!==a)return;
   $(fields[k][0]).value=a.value;accepted[k]=a;draw();
   status.textContent='Coordonnée ajoutée à la fiche. Enregistre pour la conserver.';
  };
  row.append(value,use,source);n.append(row);n.hidden=false;
 }
}
function result(id,out,cached){
 suggestions={...out.found,...cached};draw();
 const missing=Object.keys(suggestions).filter(k=>!read(k)), n=missing.length;
 status.textContent=n?n+' '+(n>1?'coordonnées proposées':'coordonnée proposée')+' sous '+(n>1?'les champs concernés.':'le champ concerné.'):
  out.message||'Pas de nouvelle coordonnée pour les champs vides.';
 webButton.href='https://www.google.com/search?q='+encodeURIComponent(id.name+' '+id.city+' site officiel contact téléphone');
 webButton.hidden=!!n;
}
async function search(){
 const id=identity();
 if(!id.name||!id.city){status.textContent='Renseigne le nom et la ville pour éviter les homonymes.';(!id.name?$('fCompany'):$('fLocation')).focus();return}
 const token=++generation,key=JSON.stringify(id),cache=stored(id)||{};
 if(last.has(key)){result(id,last.get(key),cache);return}
 if(Date.now()<cooldown){status.textContent='Attends quelques secondes avant une nouvelle recherche.';return}
 cooldown=Date.now()+2500;active?.abort();active=new AbortController();const task=active;
 const timer=setTimeout(()=>task.abort(),10500);
 btn.disabled=true;btn.textContent='Recherche…';status.textContent='';webButton.hidden=true;
 suggestions=cache;draw();
 try{
  const out=await lookup(id,task.signal);
  if(token!==generation||!modal.classList.contains('open')||key!==JSON.stringify(identity()))return;
  if(last.size>=20)last.delete(last.keys().next().value);
  last.set(key,out);
  result(id,out,cache);
 }catch{
  if(token===generation&&modal.classList.contains('open'))result(id,{found:{},message:'Recherche publique indisponible pour le moment. Réessaie ou ouvre la recherche Web.'},cache);
 }finally{
  clearTimeout(timer);
  if(token===generation){active=null;btn.disabled=false;btn.textContent='Trouver les coordonnées'}
 }
}
function saveSources(x,old){
 const keep={};for(const k of Object.keys(fields)){
  const a=accepted[k];
  if(a?.value&&x[k]===a.value)keep[k]=a.href;
  else if(x[k]&&x[k]===old[k]&&url(old.coordinateSources?.[k]))keep[k]=old.coordinateSources[k];
 }
 if(Object.keys(keep).length||Object.hasOwn(old,'coordinateSources'))x.coordinateSources=keep;
}
for(const [k,[id]] of Object.entries(fields)){
 const input=$(id), target=elem('div');target.hidden=true;input.after(target);nodes[k]=target;
 input.addEventListener('input',draw);
}
btn.onclick=search;
for(const field of ['fCompany','fLocation'])$(field).addEventListener('input',()=>{++generation;active?.abort();active=null;suggestions={};clearView()});
window.RTP_INLINE={reset,saveSources};
})();
