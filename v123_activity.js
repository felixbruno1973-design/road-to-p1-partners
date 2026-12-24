(()=>{
'use strict';
const PV=window.RTP_PROSPECT_VIEW;
const F=new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:2});
const I=new Intl.NumberFormat('fr-FR');
const nkey=s=>String(s||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ');
const demo=x=>/^entreprise\s+d[eé]mo\b/i.test(String(x?.company||''))||/d[eé]monstration/i.test(String(x?.notes||''));
const fmt=(d,year=false)=>d?d.slice(8,10)+'/'+d.slice(5,7)+(year?'/'+d.slice(0,4):''):'';
const day=(d,end)=>{d=PV.day(d);return d&&d<=end?d:''};
const cents=v=>{const s=String(v??'').trim().replace(',','.');const n=Math.round(Number(s)*100);return /^\d+(?:\.\d{1,2})?$/.test(s)&&Number.isSafeInteger(n)&&n>0&&n<=1000000000?n:0};
const validCents=n=>Number.isSafeInteger(n)&&n>0&&n<=1000000000;
const arr=v=>Array.isArray(v)?v:[];
const series=[
 {key:'first',label:'Premiers contacts',colour:'#74c8ff'},
 {key:'refusal',label:'Refus reçus',colour:'#ff8e9b'},
 {key:'follow',label:'Relances effectuées',colour:'#ffd269'},
 {key:'aid',label:'Aides encaissées',colour:'#77e1b5',currency:true}
];
const format=(row,k)=>k==='aid'?F.format(row[k]/100):I.format(row[k]);
function collectDays(items,history,end=PV.today()){
 const rows=Array.from({length:28},(_,i)=>({date:PV.plusDays(end,i-27),first:0,refusal:0,follow:0,aid:0}));
 const byDay=new Map(rows.map(r=>[r.date,r])),byFirm=new Map();
 const get=k=>{if(!byFirm.has(k))byFirm.set(k,{first:[],refusal:[],overrideFirst:false,overrideRefusal:false,ownFollow:[],pastFollow:new Map(),receipts:[]});return byFirm.get(k)};
 const add=(date,k,n=1)=>{const r=byDay.get(date);if(r)r[k]+=n};
 const real=items.filter(x=>!demo(x));
 for(const x of real){
  const k=nkey(x.company)||x.id;if(!k)continue;
  const g=get(k), first=Object.hasOwn(x,'firstContactDate')?day(x.firstContactDate,end):(Number(x.sentMailCount)===1?day(x.lastMailDate,end):'');
  if(Object.hasOwn(x,'firstContactDate'))g.overrideFirst=true;
  if(Object.hasOwn(x,'refusalDate'))g.overrideRefusal=true;
  if(first)g.first.push(first);
  const refused=day(x.refusalDate,end);if(refused)g.refusal.push(refused);
  for(const a of arr(x.performedFollowups)){const d=day(a?.date,end);if(d)g.ownFollow.push(d)}
  for(const a of arr(x.aidReceipts)){const d=day(a?.date,end);if(d&&validCents(a?.cents))g.receipts.push([d,a.cents])}
 }
 for(const r of history){
  const k=nkey(r.company);if(!k||demo(r))continue;
  const g=get(k), initial=[r.mailAt,...arr(r.mailEvents).filter(e=>e?.type==='initial').map(e=>e.at)]
    .map(d=>day(d,end)).filter(Boolean).sort()[0];
  if(initial&&!g.overrideFirst)g.first.push(initial);
  if(r.abandonType==='refusal'&&!g.overrideRefusal){const d=day(r.abandonedAt,end);if(d)g.refusal.push(d)}
  for(const at of [r.relanceAt,...arr(r.mailEvents).filter(e=>e?.type==='relance').map(e=>e.at)]){
    const d=day(at,end);if(d)g.pastFollow.set(String(at),d);
  }
 }
 for(const g of byFirm.values()){
  add(g.first.sort()[0],'first');add(g.refusal.sort()[0],'refusal');
  const manualDays=new Set(g.ownFollow);
  for(const d of g.ownFollow)add(d,'follow');
  for(const d of g.pastFollow.values())if(!manualDays.has(d))add(d,'follow');
  for(const [d,c] of g.receipts)add(d,'aid',c);
 }
 return rows;
}
function el(tag,attrs={},label=''){
 const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 if(label)e.textContent=label;return e;
}
const css=`
#activityTimeline{min-width:0}
#activityTimeline h2{margin-bottom:0}
#activityTimeline .panel-body{min-width:0}
.activity-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.activity-chart{border:1px solid #2a3841;border-radius:12px;padding:10px;min-width:0;background:#111b22;display:grid;gap:4px}
.activity-caption{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 10px}
.activity-caption b{font-size:13px}
.activity-caption strong{font-variant-numeric:tabular-nums;font-size:17px}
.activity-chart svg{display:block;width:100%;height:auto;touch-action:pan-y;cursor:crosshair}
.activity-scale{display:flex;justify-content:space-between;font-size:10px;color:#aab8c1}
.activity-focus{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 7px;font-size:12px;font-weight:700}
.activity-focus input{min-width:125px;max-width:310px;flex:1;accent-color:#74c8ff}
.activity-day-caption{font-size:12px;color:#d8e2e8;font-variant-numeric:tabular-nums}
.activity-note{font-size:11px;color:#aab8c1;margin-top:8px;line-height:1.45}
.activity-entry{display:grid;gap:7px;min-width:0}
.activity-entry-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.activity-entry-row input{min-width:100px;width:145px;flex:1}
.activity-entry-row input[type=number]{min-width:75px;width:95px}
.activity-entry-row .btn{min-height:38px}
@media(max-width:620px){.activity-charts{grid-template-columns:minmax(0,1fr)}}
`;
const style=el('style',{},css);document.head.append(style);
let picked='',rowEnd='',cache='',snapshot=null;
function chart(items) {
 const host=document.getElementById('activityChart');if(!host)return;
 const end=PV.today(),history=window.RTP_TRACKING?.history?.()||[],rows=collectDays(items,history,end);
 const fingerprint=JSON.stringify(rows);
 if(host.firstChild&&cache===fingerprint)return;
 cache=fingerprint;
 if(!picked||picked===rowEnd||!rows.some(r=>r.date===picked))picked=end;
 rowEnd=end;
 host.replaceChildren();
 const dateHint=document.getElementById('activityDateRange');if(dateHint)dateHint.textContent=fmt(rows[0].date)+' au '+fmt(end,true);
 const deck=el('div',{class:'activity-charts'});
 const cursor=el('input',{type:'range',min:'0',max:'27',step:'1',id:'activityDay'});
 const focus=el('div',{class:'activity-focus'});
 const detail=el('div',{class:'activity-day-caption','aria-live':'polite'});
 focus.append(el('label',{for:'activityDay'},'Jour à consulter'),cursor);
 const markers=[];
 for(const meta of series){
  const tile=el('div',{class:'activity-chart'});
  const cap=el('div',{class:'activity-caption'});
  const sum=rows.reduce((n,r)=>n+r[meta.key],0), peak=Math.max(0,...rows.map(r=>r[meta.key]));
  const total=el('strong',{},format({[meta.key]:sum},meta.key));total.style.color=meta.colour;
  cap.append(el('b',{},meta.label),total);tile.append(cap);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const W=336,H=70,bar=12,base=62;
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',meta.label+' par jour, total '+total.textContent);
  const g=new Array(28).fill('').map((_,i)=>'<path d="M'+(i*bar)+' 4v59" stroke="#293842" stroke-width="'+(i%7===0?1.4:.4)+'"/>').join('');
  svg.innerHTML=g+'<path d="M0 62h336" stroke="#44545f" stroke-width="1"/>'+rows.map((r,i)=>{
   const v=r[meta.key], h=v?Math.max(3,Math.round(v/(peak||1)*54)):0;
   return h?'<rect x="'+(i*bar+2)+'" y="'+(base-h)+'" width="8" height="'+h+'" rx="2" fill="'+meta.colour+'"><title>'+fmt(r.date,true)+' : '+format(r,meta.key)+'</title></rect>':'';
  }).join('')+'<rect data-marker="" x="0" y="3" width="12" height="62" fill="none" stroke="#d7e3ed" rx="2" pointer-events="none"/>';
  markers.push(svg.querySelector('[data-marker]'));
  svg.addEventListener('click',e=>{const b=svg.getBoundingClientRect();if(b.width)select(Math.min(27,Math.max(0,Math.floor((e.clientX-b.left)/b.width*28))))});
  tile.append(svg);
  const scale=el('div',{class:'activity-scale'});
  scale.append(el('span',{},fmt(rows[0].date)),el('span',{},peak?'Pic : '+format({[meta.key]:peak},meta.key):'Aucun événement daté'),el('span',{},fmt(end)));
  tile.append(scale);deck.append(tile)
 }
 function select(i){
  const r=rows[i];if(!r)return;
  picked=r.date;cursor.value=String(i);cursor.setAttribute('aria-valuetext',fmt(r.date,true));
  for(const m of markers)m.setAttribute('x',String(i*12));
  detail.textContent=fmt(r.date,true)+' : '+r.first+' premier(s) contact(s) · '+r.refusal+' refus · '+r.follow+' relance(s) · '+format(r,'aid')+' encaissé(s)';
 }
 cursor.addEventListener('input',()=>select(Number(cursor.value)));
 host.append(deck,focus,detail,el('div',{class:'activity-note'},'Seuls les événements datés sont comptés. Les relances prévues et les montants signés mais non encaissés sont exclus.'));
 select(rows.findIndex(r=>r.date===picked));
}
function initFields(x) {
 const end=PV.today();
 const first=document.getElementById('fFirstContactDate'), refusal=document.getElementById('fRefusalDate');
 if(!first||!refusal)return;
 const history=window.RTP_TRACKING?.history?.()||[];
 const old=history.filter(r=>nkey(r.company)===nkey(x?.company));
 const pastFirst=old.flatMap(r=>[r.mailAt,...arr(r.mailEvents).filter(e=>e?.type==='initial').map(e=>e.at)]).map(d=>day(d,end)).filter(Boolean).sort()[0]||'';
 const pastRefusal=old.filter(r=>r.abandonType==='refusal').map(r=>day(r.abandonedAt,end)).filter(Boolean).sort()[0]||'';
 first.max=end;refusal.max=end;
 first.value=x&&Object.hasOwn(x,'firstContactDate')?day(x.firstContactDate,end):
  [pastFirst,Number(x?.sentMailCount)===1?day(x?.lastMailDate,end):''].filter(Boolean).sort()[0]||'';
 refusal.value=x&&Object.hasOwn(x,'refusalDate')?day(x.refusalDate,end):pastRefusal;
 const field=document.getElementById('fOutcome');
 field.onchange=()=>{if(field.value==='refusal'&&!refusal.value)refusal.value=PV.today()};
 snapshot={first:first.value,refusal:refusal.value};
 for(const [k,id] of [['follow','fPerformedFollowups'],['aid','fAidReceipts']]){
  const list=document.getElementById(id);list.replaceChildren();
  for(const e of arr(k==='follow'?x?.performedFollowups:x?.aidReceipts))entry(list,k,e);
  const btn=document.getElementById(id+'Add');btn.onclick=()=>entry(list,k,{date:PV.today()},true);
 }
}
function entry(list,k,e,focus=false){
 const r=el('div',{class:'activity-entry-row'});
 const d=el('input',{type:'date',class:'input',max:PV.today(),'aria-label':k==='aid'?'Date d’encaissement':'Date de la relance'});
 d.value=PV.day(e?.date);r.append(d);
 let a=d;
 if(k==='aid'){
  a=el('input',{type:'number',class:'input',min:'0.01',max:'10000000',step:'0.01',inputmode:'decimal',placeholder:'Montant (€)','aria-label':'Montant encaissé en euros'});
  if(validCents(e?.cents))a.value=String(e.cents/100);r.append(a);
 }
 const remove=el('button',{type:'button',class:'btn small','aria-label':k==='aid'?'Retirer cet encaissement':'Retirer cette relance'},'Retirer');
 remove.onclick=()=>r.remove();r.append(remove);list.append(r);if(focus)a.focus();
}
function saveFields(x,old,info) {
 if(!snapshot)return '';
 const end=PV.today(), first=document.getElementById('fFirstContactDate').value, refused=document.getElementById('fRefusalDate').value;
 const changes={};
 if(first&&!day(first,end)||refused&&!day(refused,end))return 'Les dates de premier contact et de refus ne peuvent pas être dans le futur.';
 if(first!==snapshot.first)changes.firstContactDate=first;
 else if(!first&&!Object.hasOwn(old,'firstContactDate')&&info.sent===1&&day(x.lastMailDate,end))changes.firstContactDate=day(x.lastMailDate,end);
 if(refused!==snapshot.refusal)changes.refusalDate=refused;
 else if(!refused&&info.outcome==='refusal'&&info.initialOutcome!=='refusal')changes.refusalDate=end;
 for(const [k,id,field] of [['follow','fPerformedFollowups','performedFollowups'],['aid','fAidReceipts','aidReceipts']]){
  const values=[];
  for(const row of document.getElementById(id).children){
   const date=day(row.querySelector('[type=date]').value,end),value=k==='aid'?cents(row.querySelector('[type=number]').value):0;
   if(!date||k==='aid'&&!value)return k==='aid'?'Renseigne une date valide et un montant positif pour chaque aide encaissée.':'Renseigne une date de relance valide, au plus tard aujourd’hui.';
   values.push(k==='aid'?{date,cents:value}:{date});
  }
  if(values.length||Array.isArray(old[field]))changes[field]=values;
 }
 Object.assign(x,changes);return '';
}
const baseView=PV.view;
PV.view=(x,now=PV.today())=>{
 const lastFollow=arr(x.performedFollowups).map(e=>day(e?.date,now)).sort().pop();
 return baseView(lastFollow&&lastFollow>(PV.day(x.lastContact)||'')?{...x,lastContact:lastFollow}:x,now);
};
window.RTP_ACTIVITY={chart,initFields,saveFields,collectDays};
document.addEventListener('rtp:research-refresh',()=>window.RTP_RENDER_ACTIVITY?.());
})();
