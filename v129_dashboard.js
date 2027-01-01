(()=>{
'use strict';
const $=id=>document.getElementById(id);
const text=(el,value)=>{const v=String(value);if(el.textContent!==v)el.textContent=v};
const norm=v=>String(v||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
const demo=x=>/^entreprise\s+d[eé]mo\b/i.test(x.company||'')||/d[eé]monstration/i.test(x.notes||'');
const money=v=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(v);
const count=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
const end=new Set(['refusal','abandoned','abandoned_after_reply']);
const replies=new Set(['reply','refusal','abandoned_after_reply']);
const engaged=new Set(['Contacté','À relancer','Rendez-vous','Proposition envoyée','Négociation','Signé']);
const active=x=>!['Signé','Abandonné'].includes(x.status);
const stages=['À étudier','À contacter','Contacté','À relancer','Rendez-vous','Proposition envoyée','Négociation','Signé','Abandonné'];
let selected='',metrics=new Map(),callback={},stageSignature='';
function countHint(n,label){return n+' '+label+(n===1?'':'s')}
function render(items,assessed){
 const legacy=window.RTP_TRACKING?.snapshot?.()||new Map();
 const real=items.filter(x=>!demo(x)).map(x=>{
  const v=assessed(x),l=legacy.get(norm(x.company));
  const historical=l?.outcome||'none';
  const outcome=x.contactOutcome||(x.status==='Abandonné'&&!end.has(historical)?(replies.has(historical)?'abandoned_after_reply':'abandoned'):historical);
  return {...v,company:x.company,id:x.id,siren:x.siren,
   calls:Math.max(count(x.phoneCallCount),Number(!!x.lastPhoneDate)),
   sent:Math.max(count(x.sentMailCount),l?.sent||0),
   outcome, stopped:end.has(outcome)||v.status==='Abandonné',
   replied:replies.has(outcome),
   known:engaged.has(v.status)||!!(x.firstContactDate||x.lastContact||x.lastMailDate||x.lastPhoneDate)||!!x.performedFollowups?.length||replies.has(outcome)};
 });
 const names=new Set(real.map(x=>norm(x.company)));
 const historic=[];
 const legacyNames=new Map((window.RTP_TRACKING?.history?.()||[]).map(x=>[norm(x.company),x.company]));
 for(const [key,l] of legacy){
  if(names.has(key)||(!l.sent&&l.outcome==='none'&&!l.followDate&&!l.studied))continue;
  const stopped=end.has(l.outcome);
  historic.push({company:legacyNames.get(key)||key,historic:true,status:stopped?'Abandonné':l.sent||replies.has(l.outcome)?'Contacté':'À étudier',
   nextDate:!stopped&&l.outcome==='none'&&l.sent?l.followDate:'',calls:0,sent:l.sent||0,known:replies.has(l.outcome),stopped,replied:replies.has(l.outcome)});
 }
 const all=[...real,...historic];
 const sirensByName=new Map();
 for(const x of real)if(/^\d{9}$/.test(x.siren||'')){const k=norm(x.company);if(!sirensByName.has(k))sirensByName.set(k,new Set());sirensByName.get(k).add(x.siren)}
 const key=x=>/^\d{9}$/.test(x.siren||'')?x.siren:sirensByName.get(norm(x.company))?.size===1?[...sirensByName.get(norm(x.company))][0]:norm(x.company)||x.id;
 function companyRows(entries,field){
  const m=new Map();
  for(const x of entries){const k=key(x),old=m.get(k);if(!old||(field&&x[field]>old[field]))m.set(k,x)}
  return [...m.values()];
 }
 const opened=all.filter(active), waiting=opened.filter(x=>x.nextDate&&x.nextDate<=window.RTP_PROSPECT_VIEW.today());
 const potential=opened.filter(x=>Number(x.potential)>0);
 const proposed=real.filter(x=>['Proposition envoyée','Négociation'].includes(x.status));
 const signed=real.filter(x=>x.status==='Signé');
 const contacted=companyRows(all.filter(x=>x.sent||x.calls||x.known));
 const email=companyRows(all.filter(x=>x.sent>0),'sent'),phone=companyRows(real.filter(x=>x.calls>0),'calls');
 const sum=(rows,field)=>rows.reduce((total,x)=>total+(Number(x[field])||0),0);
 const totalMail=sum(email,'sent'),totalCalls=sum(phone,'calls');
 const defs=[
  ['kpiProspects','Prospects actifs',companyRows(opened),'entreprises suivies hors dossiers clos'],
  ['kpiA','Priorité A',opened.filter(x=>x.priority==='A'),'prospects actifs à traiter en premier'],
  ['kpiFollowups','À relancer',waiting,'relances échues ou prévues aujourd’hui'],
  ['kpiProposals','Propositions',proposed,'propositions envoyées ou en négociation'],
  ['kpiPotential','Potentiel',potential,'opportunités ouvertes avec un montant',money(sum(potential,'potential'))],
  ['kpiSigned','Signé',signed,'partenariats conclus',money(sum(signed,'signed'))],
  ['kpiContacted','Entreprises contactées',contacted,'entreprises distinctes, tous canaux'],
  ['r106Mails','Mails envoyés',email,countHint(email.length,'entreprise')+' par e-mail',totalMail],
  ['kpiCalls','Appels effectués',phone,countHint(phone.length,'entreprise')+' par téléphone',totalCalls],
  ['r106Replies','Réponses reçues',companyRows(all.filter(x=>x.replied)),'entreprises ayant répondu'],
  ['r106Stopped','Refus / abandons',companyRows(all.filter(x=>x.stopped)),'dossiers sortis de la prospection']
 ];
 const grid=document.querySelector('#view-dashboard .kpis');
 const next=new Map();
 for(const [id,title,rows,hint,value=rows.length] of defs){
  next.set(id,{title,rows,ids:new Set(rows.filter(x=>!x.historic).map(x=>String(x.id))),historic:rows.filter(x=>x.historic)});
  let slot=$(id),btn=slot?.parentElement;
  if(btn?.tagName!=='BUTTON'){
   const button=document.createElement('button');button.type='button';button.className='kpi';button.dataset.dashKey=id;
   for(const cls of ['label','value','hint']){const el=document.createElement('span');el.className=cls;el.style.display='block';if(cls==='value')el.id=id;button.append(el)}
   if(btn)btn.replaceWith(button);else grid.append(button);
   btn=button;slot=$(id);
  }
  text(btn.querySelector('.label'),title);text(slot,value);text(btn.querySelector('.hint'),hint);
  btn.setAttribute('aria-label',title+' : '+value+'. Voir les entreprises');
 }
 const labels=stages.map(st=>[st,real.filter(x=>x.status===st)]);
 const sig=JSON.stringify(labels.map(([st,rows])=>[st,rows.length]));
 if(sig!==stageSignature||!$('pipelineMini').children.length){
  stageSignature=sig;
  const buttons=labels.map(([st,rows],i)=>{
   const b=document.createElement('button');b.type='button';b.className='stage-mini';b.dataset.dashKey='stage'+i;
   b.setAttribute('aria-label','Étape '+st+' : '+rows.length+'. Voir les entreprises');
   for(const [className,value] of [['n',rows.length],['t',st]]){const el=document.createElement('span');el.className=className;el.style.display='block';el.textContent=value;b.append(el)}return b;
  });$('pipelineMini').replaceChildren(...buttons);
 }
 labels.forEach(([st,rows],i)=>next.set('stage'+i,{title:'Étape : '+st,rows,ids:new Set(rows.map(x=>String(x.id))),historic:[]}));
 metrics=next;
}
function showSelection(metric,visibleCount){
 const info=$('dashFilterNote'),history=$('dashLegacy');
 info.hidden=!metric;history.hidden=!metric?.historic.length;
 if(!metric)return;
 text($('dashFilterLabel'),metric.title+' · '+countHint(visibleCount+metric.historic.length,'entreprise'));
 if(!metric.historic.length){history.replaceChildren();return}
 const heading=document.createElement('strong');heading.textContent='Historique des recherches, sans fiche prospect';
 const rows=document.createElement('ul');
 for(const x of metric.historic){
  const li=document.createElement('li');li.textContent=x.company+' · '+x.status+(x.sent?' · '+countHint(x.sent,'mail'):'');rows.append(li);
 }
 history.replaceChildren(heading,rows);
}
function init(handlers){
 callback=handlers;
 $('view-dashboard').addEventListener('click',e=>{const btn=e.target.closest('button[data-dash-key]');if(!btn||!metrics.has(btn.dataset.dashKey))return;selected=btn.dataset.dashKey;callback.openProspects()});
 $('dashFilterClear').onclick=()=>{selected='';callback.refreshProspects()};
}
window.RTP_DASHBOARD={render,init,showSelection,selection:()=>metrics.get(selected),clear:()=>{selected=''}};
})();
