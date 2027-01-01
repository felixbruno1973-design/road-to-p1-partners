(()=>{'use strict';
const $=id=>document.getElementById(id);
const bridge=window.RTP_COORDS_BRIDGE;
const fields={website:['fWebsite','Site internet'],contact:['fContact','Nom du contact'],role:['fRole','Fonction / point de contact'],email:['fEmail','E-mail'],phone:['fPhone','Téléphone']};
const names={site:'website','site internet':'website',website:'website',url:'website',contact:'contact','nom du contact':'contact',fonction:'role',role:'role','point de contact':'role',email:'email','e mail':'email',mail:'email',telephone:'phone',tel:'phone',phone:'phone',source:'source',entreprise:'company',company:'company',ville:'city',city:'city',siren:'siren'};
const trim=(v,n=240)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n):'';
const key=v=>trim(v).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const city=v=>key(trim(v).split(/[,;|\/]/,1)[0].replace(/^\d{5}\s+|\s+\d{5}$/g,''));
const company=v=>key(trim(v).replace(/\s*\(([^()]*)\)\s*$/, (full,alias,idx,s)=>key(alias)===key(s.slice(0,idx))?'':full));
function web(v){
 v=trim(v,1500);if(!v||/\s/.test(v))return '';
 if(!/^https?:\/\//i.test(v)&&/^(?:www\.)?[\p{L}\d-]+(?:\.[\p{L}\d-]+)+(?::\d+)?(?:[\/?#]|$)/u.test(v))v='https://'+v;
 try{const u=new URL(v);return /^(https?:)$/.test(u.protocol)&&!u.username&&!u.password&&u.hostname.includes('.')&&u.origin!==location.origin?u.href:''}catch{return ''}
}
function phone(v){
 const s=trim(v,60).replace(/^tel:/i,'').trim();
 if(!/^(?:\+|00)?[\d ().-]+$/.test(s)||s.replace(/\D/g,'').length<8||s.replace(/\D/g,'').length>15)return '';
 return s;
}
function mail(v){const s=trim(v,254).replace(/^mailto:/i,'');return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(s)?s:''}
const get=k=>$(fields[k][0]).value.trim();
const identity=()=>({siren:$('fSiren').value.trim(),company:$('fCompany').value.trim(),city:$('fLocation').value.trim()});
const inForm=()=> $('prospectModal').classList.contains('open');
function withIdentity(data,id){
 if(data.siren&&id.siren&&data.siren!==id.siren)return false;
 const sirenMatch=data.siren&&id.siren&&data.siren===id.siren;
 if(!sirenMatch&&(!data.company||company(data.company)!==company(id.company)))return false;
 if(data.city&&id.city&&city(id.city)!==city(data.city))return false;
 return !!(sirenMatch||(data.city&&id.city));
}
let proposed=null, applied={}, deferred=null, serial=0;
function node(tag,t){const n=document.createElement(tag);if(t)n.textContent=t;return n}
function sourceLink(url,label){const a=node('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function say(t){$('coordMsg').textContent=t}
function source(v){return web(v)}
function clean(o){
 const info={website:web(o.website),contact:trim(o.contact,100),role:trim(o.role,120),email:mail(o.email),phone:phone(o.phone)};
 return {info,source:source(o.source),siren:/^\d{9}$/.test(trim(o.siren).replace(/\s/g,''))?trim(o.siren).replace(/\s/g,''):'',company:trim(o.company,200),city:trim(o.city,100)};
}
function exampleLink(v){
 try{
   const u=new URL(v);
   const canonical=new URL('https://felixbruno1973-design.github.io/road-to-p1-partners/');
   if(u.origin!==canonical.origin||u.pathname.replace(/index\.html$/,'')!==canonical.pathname||!u.hash.startsWith('#coord?'))return null;
   const o=Object.fromEntries(new URLSearchParams(u.hash.slice(7)));
   return clean(o);
 }catch{return null}
}
function parse(raw){
 const value=raw.trim(); if(!value||value.length>8000)return null;
 const link=exampleLink(value);if(link)return {...link,strict:true};
 const entries=Object.create(null), ambiguous=new Set();
 for(const line of value.split(/\r?\n/)){
  const m=line.match(/^\s*[-•]?\s*([\p{L} -]+)\s*:\s*(.*?)\s*$/u);
  const k=m&&Object.hasOwn(names,key(m[1]))&&names[key(m[1])];
  if(!k)continue;
  if(Object.hasOwn(entries,k)&&entries[k]!==m[2])ambiguous.add(k);else entries[k]=m[2];
 }
 if(ambiguous.has('company')||ambiguous.has('city')||ambiguous.has('siren'))return null;
 for(const k of ambiguous)delete entries[k];
 if(!Object.keys(entries).length){
  if(mail(value))entries.email=value;
  else if(web(value))entries.website=value;
  else if(phone(value))entries.phone=value;
  else return null;
 }
 return clean(entries);
}
function storedDiscovery(){
 const id=identity();
 if(!/^\d{9}$/.test(id.siren))return null;
 try{
  const x=(JSON.parse(localStorage.getItem('roadToP1PartnersDiscoveryV109')||'{}').items||[]).find(x=>x.id===id.siren);
  if(!x||!web(x.website)||city(id.city)!==city(x.city))return null;
  return clean({website:x.website,siren:id.siren,city:x.city,company:x.name});
 }catch{return null}
}
function draw(){
 const target=$('coordResults');target.replaceChildren();$('coordSource').replaceChildren();$('coordFill').hidden=true;
 if(!proposed)return;
 if(proposed.source)$('coordSource').append('Source proposée : ',sourceLink(proposed.source,'ouvrir la page ↗'));
 const entries=Object.entries(proposed.info).filter(([,v])=>v);
 for(const [k,v] of entries){
  const current=get(k), row=node('div'), label=node('span',fields[k][1]+' : '+v);
  row.append(label);
  if(current===v)row.append(node('small','Déjà dans la fiche'));
  else{
   const b=node('button',current?'Remplacer…':'Utiliser');b.type='button';b.className='btn';
   b.setAttribute('aria-label',(current?'Remplacer : ':'Utiliser : ')+fields[k][1]);
   b.onclick=()=>{
    if(!eligible())return;
    if(get(k)&&get(k)!==v&&!confirm('Remplacer « '+get(k)+' » par « '+v+' » ?'))return;
    apply(k,v);draw();say('Champ rempli. Rien n’est enregistré tant que tu ne valides pas la fiche.');
   };row.append(b);
  }target.append(row);
 }
 $('coordFill').hidden=!entries.some(([k])=>!get(k));
}
function eligible(){
 if(!inForm()||!proposed)return false;
 const id=identity();
 if(proposed.strict&&!withIdentity(proposed,id)){say('Ce lien ne correspond pas à cette fiche. Vérifie le SIREN, le nom et la ville.');return false}
 if(proposed.siren&&id.siren&&id.siren!==proposed.siren){say('Ce SIREN ne correspond pas à la fiche.');return false}
 if(proposed.company&&id.company&&company(proposed.company)!==company(id.company)&&!(id.siren&&proposed.siren===id.siren)){say('Le bloc désigne une autre entreprise.');return false}
 if(proposed.city&&id.city&&city(proposed.city)!==city(id.city)){say('La ville ne correspond pas à celle de la fiche.');return false}
 return true;
}
function apply(k,v){const field=$(fields[k][0]);field.value=v;applied[k]={value:v,url:proposed.source};}
function updateWeb(){
 const id=identity();const btn=$('coordWeb');btn.href='https://www.google.com/search?q='+encodeURIComponent(['"'+id.company+'"',id.city,'site officiel contact téléphone'].join(' '));
 btn.hidden=!id.company;
}
function expand(){
 $('coordBody').hidden=false;$('coordToggle').setAttribute('aria-expanded','true');updateWeb();
}
function reset(){
 ++serial;proposed=null;applied={};
 $('coordInput').value='';$('coordBody').hidden=true;$('coordToggle').setAttribute('aria-expanded','false');
 $('coordSaved').replaceChildren();say('');draw();
}
function showSaved(x){
 const safe={};for(const k of Object.keys(fields)){const link=source(x.coordinateSources?.[k]);if(link)safe[k]=link}
 const sources=new Map();for(const [k,v] of Object.entries(safe)){const labels=sources.get(v)||[];labels.push(fields[k][1]);sources.set(v,labels)}
 for(const [url,labels] of sources){const p=node('p','Source enregistrée ('+labels.join(', ')+') : ');p.append(sourceLink(url,'ouvrir ↗'));$('coordSaved').append(p)}
}
function saveSources(x,old){
 const sources={};
 for(const k of Object.keys(fields)){
  const a=applied[k];
  if(a&&a.value===x[k]){if(a.url)sources[k]=a.url}
  else if(x[k]&&x[k]===old[k]&&source(old.coordinateSources?.[k]))sources[k]=source(old.coordinateSources[k]);
 }
 if(Object.keys(sources).length||Object.hasOwn(old,'coordinateSources'))x.coordinateSources=sources;
}
function renderImport(data,message){
 proposed=data;
 if(!proposed||!Object.values(proposed.info).some(Boolean)){proposed=null;draw();say('Aucune coordonnée reconnue. Essaie un lien seul ou des lignes Site, Téléphone, E-mail ou Point de contact.');return}
 if(!eligible()){proposed=null;draw();return;}
 draw();say(message||'Vérifie les valeurs puis choisis les champs à remplir.');
}
function fromLocation(){
 if(!location.hash.startsWith('#coord?'))return;
 const u=new URL(location.href);u.hash='';
 const dat=location.hash.length<=8000?clean(Object.fromEntries(new URLSearchParams(location.hash.slice(7)))):null;
 history.replaceState(history.state,'',u.href);
 if(!dat||!Object.values(dat.info).some(Boolean)||(!dat.siren&&!(dat.company&&dat.city))){bridge.toast('Lien de coordonnées incomplet. Aucun champ modifié.');return}
 dat.strict=true;
 if(inForm()){
  if(withIdentity(dat,identity())){expand();renderImport(dat)}
  else{deferred=dat;bridge.toast('Ouvre la fiche correspondant au lien pour afficher les coordonnées.')}
  return;
 }
 const matches=bridge.items().filter(x=>withIdentity(dat,{siren:bridge.siren(x),company:x.company,city:x.location}));
 if(matches.length!==1){deferred=dat;bridge.toast('Ouvre la bonne fiche pour vérifier les coordonnées (aucun prospect créé).');return}
 bridge.open(matches[0].id);expand();renderImport(dat);$('coordToggle').scrollIntoView({block:'nearest'});
}
$('coordToggle').onclick=()=>{
 if(!$('coordBody').hidden){$('coordBody').hidden=true;$('coordToggle').setAttribute('aria-expanded','false');return}
 expand();
 if(deferred&&withIdentity(deferred,identity())){const t=deferred;deferred=null;renderImport(t)}
 else if(!proposed){const found=storedDiscovery();if(found)renderImport(found,'Site déjà trouvé dans Recherche entreprise.');}
};
$('coordPreview').onclick=()=>renderImport(parse($('coordInput').value));
$('coordPaste').onclick=async()=>{
 const ticket=serial,id=JSON.stringify(identity());
 try{
  const value=await navigator.clipboard.readText();
  if(ticket!==serial||!inForm()||JSON.stringify(identity())!==id)return;
  $('coordInput').value=value;renderImport(parse(value));
 }catch{if(ticket===serial&&inForm()){say('Le navigateur ne permet pas la lecture directe. Colle le texte dans la zone puis valide.');$('coordInput').focus()}}
};
$('coordFill').onclick=()=>{
 if(!eligible())return;
 for(const [k,v] of Object.entries(proposed.info))if(v&&!get(k))apply(k,v);
 draw();say('Champs vides remplis. Les autres sont conservés. Enregistre la fiche pour garder les changements.');
};
$('coordAsk').onclick=async()=>{
 const id=identity();if(!id.company){say('Indique le nom de l’entreprise d’abord.');return}
 const ticket=serial;
 const msg='Trouve les coordonnées professionnelles publiques de '+id.company+(id.city?' à '+id.city:'')+(id.siren?' (SIREN '+id.siren+')':'')+'. Vérifie l’identité de l’établissement, donne le site officiel, l’e-mail, le téléphone et le point de contact confirmés, sans deviner le nom d’une personne. Ne contacte personne. Fournis un lien Markdown « Ouvrir dans Partenaires » au format https://felixbruno1973-design.github.io/road-to-p1-partners/?v=130#coord?'+new URLSearchParams({company:id.company,city:id.city,siren:id.siren}).toString()+' puis ajoute dans le fragment les clés website, contact (nom confirmé seulement), role, email, phone et source, chacune encodée avec URLSearchParams ; omets les valeurs non confirmées.';
 try{await navigator.clipboard.writeText(msg);if(ticket===serial)say('Demande copiée. Colle-la dans la conversation avec le Dot.')}
 catch{if(ticket===serial){$('coordInput').value=msg;$('coordInput').select();say('Copie le texte sélectionné et colle-le dans la conversation avec le Dot.')}}
};
for(const id of ['fCompany','fLocation'])$(id).addEventListener('input',()=>{proposed=null;draw();updateWeb()});
document.addEventListener('rtp:coordinate-identity',()=>{if(!$('coordBody').hidden)updateWeb()});
window.RTP_COORDS={reset,showSaved,saveSources};
window.addEventListener('hashchange',fromLocation);
fromLocation();
})();
