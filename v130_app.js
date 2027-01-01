(function(){
'use strict';

const S='roadToP1PartnersV100';
const R0='roadToP1PartnersResearchV100';
const R='roadToP1PartnersResearchV101';
const ST=['À étudier','À contacter','Contacté','À relancer','Rendez-vous','Proposition envoyée','Négociation','Signé','Abandonné'];
const T={
  dashboard:['Tableau de bord','Piloter la prospection, les relances, les propositions et les partenariats depuis un seul endroit.'],
  research:['Recherche','Identifier des partenaires potentiels, préparer l’approche et passer directement au contact.'],
  prospects:['Prospects','Qualifier les entreprises, les contacts et les opportunités de partenariat.'],
  pipeline:['Pipeline','Suivre chaque prospect depuis la recherche jusqu’à la signature.'],
  followups:['Relances','Voir immédiatement qui doit être recontacté et quand.'],
  partners:['Partenaires','Suivre les partenariats signés, les montants et les renouvellements.'],
  reports:['Rapports','Mesurer le potentiel, la conversion et la qualité du portefeuille.']
};

const CANDIDATES=[
  {id:'michelin',name:'Michelin',sector:'Mobilité / pneumatiques',zone:'France / international',size:'Grand groupe',summary:'Acteur majeur de la mobilité et du pneumatique, avec une forte proximité naturelle avec l’univers automobile, la sécurité et l’innovation.',tags:'mobilité automobile sécurité innovation sport performance',website:'https://www.michelin.com/',contactPage:'https://www.michelin.com/en/contact-us/',targets:['Partenariats / sponsoring','Communication de marque','RSE / engagement territorial'],angle:'Associer ROAD TO P1 à la performance, à la sécurité, à la mobilité et à l’accompagnement de jeunes talents.',range:'5 000 à 20 000 €'},
  {id:'macif',name:'Macif',sector:'Assurance',zone:'France',size:'Grand groupe / mutuelle',summary:'Groupe d’assurance grand public dont les sujets de prévention, mobilité, jeunesse et engagement sociétal peuvent rejoindre le projet.',tags:'assurance prévention sécurité mobilité jeunesse rse sport',website:'https://www.macif.fr/',contactPage:'https://www.macif.fr/assurance/particuliers/nous-contacter',targets:['Communication / marque','Partenariats','RSE / prévention'],angle:'Construire un partenariat autour de la prévention, de la mobilité responsable et de l’égalité des chances dans le sport automobile.',range:'3 000 à 15 000 €'},
  {id:'creditmutuel',name:'Crédit Mutuel',sector:'Banque / assurance',zone:'France / réseau régional',size:'Grand groupe coopératif',summary:'Réseau bancaire fortement implanté dans les territoires, pertinent pour un angle local, jeunesse, association et accompagnement de projets.',tags:'banque assurance local territoire jeunesse association sport partenariat',website:'https://www.creditmutuel.fr/',contactPage:'https://www.creditmutuel.fr/fr/contact.html',targets:['Direction locale / caisse régionale','Communication','Partenariats / mécénat'],angle:'Mettre en avant l’ancrage territorial de ROAD TO P1, la progression des jeunes pilotes et la visibilité locale du partenaire.',range:'2 000 à 10 000 €'},
  {id:'feuvert',name:'Feu Vert',sector:'Automobile / entretien',zone:'France',size:'ETI / réseau national',summary:'Réseau directement lié à l’automobile et à l’entretien, avec un potentiel d’activation locale et nationale autour de la passion auto.',tags:'automobile entretien mobilité réseau local sport jeunesse',website:'https://www.feuvert.fr/',contactPage:'https://www.feuvert.fr/contact.html',targets:['Marketing','Communication','Direction réseau / franchises'],angle:'Créer un lien très concret entre passion automobile, entretien, visibilité paddock et activation dans le réseau.',range:'2 000 à 10 000 €'},
  {id:'loreal',name:'L’Oréal Groupe',sector:'Beauté / industrie',zone:'France / international',size:'Grand groupe',summary:'Grand groupe disposant d’enjeux de marque, diversité, jeunesse et engagement, intéressant pour l’axe mixité et égalité des chances.',tags:'industrie diversité mixité jeunesse rse égalité innovation marque',website:'https://www.loreal.com/',contactPage:'https://www.loreal.com/en/contact-us/',targets:['RSE / diversité & inclusion','Communication corporate','Partenariats de marque'],angle:'Positionner ROAD TO P1 comme un projet visible d’égalité des chances filles-garçons dans un univers encore très masculin.',range:'5 000 à 25 000 €'},
  {id:'renault',name:'Renault Group',sector:'Automobile / mobilité',zone:'France / international',size:'Grand groupe',summary:'Constructeur automobile et acteur de la mobilité, naturellement cohérent avec la détection, la formation et la progression de jeunes pilotes.',tags:'automobile mobilité innovation jeunesse sport compétition formation',website:'https://www.renaultgroup.com/',contactPage:'https://www.renaultgroup.com/contact/',targets:['Communication / marque','Partenariats sportifs','RSE / mobilité'],angle:'Relier ROAD TO P1 à la filière automobile française, aux jeunes talents, à l’innovation et à la mobilité.',range:'5 000 à 25 000 €'},
  {id:'alpine',name:'Alpine',sector:'Automobile / sport automobile',zone:'France / international',size:'Marque / constructeur',summary:'Marque sportive française engagée en compétition, avec une affinité directe avec la performance, les jeunes pilotes et le sport automobile.',tags:'automobile sport compétition performance france jeunesse pilote',website:'https://www.alpinecars.com/',contactPage:'https://www.alpinecars.com/fr/contact.html',targets:['Marketing / communication','Partenariats sportifs','Expérience de marque'],angle:'Présenter ROAD TO P1 comme une passerelle de détection et de progression de jeunes pilotes vers le haut niveau.',range:'5 000 à 25 000 €'},
  {id:'decathlon',name:'Decathlon',sector:'Sport / distribution',zone:'France / international',size:'Grand groupe',summary:'Acteur majeur du sport, pertinent pour les thèmes jeunesse, pratique sportive, accessibilité et accompagnement de la performance.',tags:'sport jeunesse performance accessibilité égalité local rse',website:'https://www.decathlon.fr/',contactPage:'https://www.decathlon.fr/help/app/home',targets:['Partenariats sportifs','Communication locale / nationale','RSE / sport pour tous'],angle:'Mettre en avant l’accès au sport, la progression des jeunes et la préparation physique autour du karting de compétition.',range:'2 000 à 12 000 €'},
  {id:'orange',name:'Orange',sector:'Télécom / numérique',zone:'France / international',size:'Grand groupe',summary:'Acteur technologique avec des axes innovation, inclusion numérique et territoires, utilisable pour la donnée, la télémétrie et la jeunesse.',tags:'technologie numérique innovation data jeunesse inclusion territoire sport',website:'https://www.orange.com/',contactPage:'https://www.orange.com/fr/contact',targets:['Communication / sponsoring','Innovation','RSE / inclusion'],angle:'Associer le partenaire à la télémétrie, à la donnée de performance et à l’accompagnement numérique des jeunes pilotes.',range:'3 000 à 15 000 €'},
  {id:'veolia',name:'Veolia',sector:'Environnement / services',zone:'France / international',size:'Grand groupe',summary:'Groupe de services environnementaux pouvant être approché sous l’angle territoire, responsabilité, jeunesse et transition.',tags:'environnement rse territoire jeunesse transition industrie local',website:'https://www.veolia.com/',contactPage:'https://www.veolia.com/fr/groupe/contact',targets:['Communication régionale','RSE','Relations territoriales'],angle:'Construire une activation territoriale et éducative autour de jeunes sportifs, de responsabilité et d’engagement local.',range:'2 000 à 12 000 €'},
  {id:'systemeu',name:'Coopérative U',sector:'Distribution',zone:'France / réseau local',size:'Grand réseau coopératif',summary:'Réseau de magasins très implanté localement, adapté à des partenariats territoriaux, animations et visibilité de proximité.',tags:'distribution local territoire jeunesse association événement sport',website:'https://www.magasins-u.com/',contactPage:'https://www.magasins-u.com/contact',targets:['Direction magasin / région','Communication locale','Partenariats locaux'],angle:'Proposer une activation locale visible : présence du kart, opérations magasin, réseaux sociaux et soutien à des jeunes du territoire.',range:'1 500 à 8 000 €'},
  {id:'neubauer',name:'Groupe Neubauer',sector:'Distribution automobile',zone:'France / Île-de-France',size:'Groupe automobile',summary:'Groupe de distribution automobile cohérent avec un projet karting et la valorisation de jeunes pilotes dans l’écosystème automobile.',tags:'automobile concession distribution sport karting jeunesse local',website:'https://www.neubauer.fr/',contactPage:'https://www.neubauer.fr/contact',targets:['Direction groupe','Marketing / communication','Direction de concession'],angle:'Créer un partenariat automobile concret autour des jeunes pilotes, des événements réseau et de contenus de marque.',range:'2 000 à 10 000 €'}
];

let D={items:[]}, RS={searches:[],activeId:null,activeCompany:null}, edit=null;
const $=id=>document.getElementById(id);
const n=v=>+v||0;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n(v));
const PV=window.RTP_PROSPECT_VIEW;
const today=()=>PV?.today()||new Date().toISOString().slice(0,10);
const assessed=x=>PV?.view(x)||x;
const labelSector=x=>PV?.sector(x)||x||'Activité non renseignée';
const fd=v=>v?v.split('-').reverse().join('/'):'—';
const prio=s=>s>=75?'A':s>=50?'B':'C';
const sc=s=>s>=75?'high':s>=50?'mid':'low';
const uid=(p='p')=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const norm=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');

function toast(x){let e=$('toast');if(!e)return;e.textContent=x;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),1800)}
function load(){try{let x=JSON.parse(localStorage.getItem(S)||'null');if(x&&Array.isArray(x.items))D=x}catch(e){}}
function save(){localStorage.setItem(S,JSON.stringify(D))}
function item(id){return D.items.find(x=>x.id===id)}
window.RTP_UPDATE_PROSPECT_SITE=(id,url)=>{const x=item(id);if(!x||x.website===url)return;x.website=url;if(x.coordinateSources)delete x.coordinateSources.website;x.updatedAt=new Date().toISOString();save();};
function saveRS(){localStorage.setItem(R,JSON.stringify(RS))}
function loadRS(){try{let x=JSON.parse(localStorage.getItem(R)||'null');if(x&&Array.isArray(x.searches))RS=x}catch(e){}if(!RS.searches.length){try{const old=JSON.parse(localStorage.getItem(R0)||'null');if(old&&(old.geo||old.sectors||old.affinity||old.budget)){const q={id:uid('r'),created:new Date().toISOString(),name:'Brief V1.0.0 importé',geo:old.geo||'',sectors:old.sectors||'',size:old.size||'',affinity:old.affinity||'',budget:old.budget||'',notes:old.notes||''};q.results=rankCandidates(q);RS.searches=[q];RS.activeId=q.id;saveRS()}}catch(e){}}}

function injectV101Styles(){const st=document.createElement('style');st.textContent=`
.research-layout{grid-template-columns:1fr!important}
.research-results-layout{display:grid;grid-template-columns:minmax(220px,.82fr) minmax(320px,1.18fr);gap:12px;align-items:start;min-width:0}
.research-results-layout>.panel{min-width:0}
.research-results-layout #researchWorkspace{min-width:0;position:sticky;top:12px}
.research-results-layout .research-workspace{margin-top:0}
.research-results-layout .research-results{max-height:68vh;overflow-y:auto;scrollbar-width:thin}
.research-results-layout .company-row{width:100%;display:flex;justify-content:space-between;gap:10px;text-align:left;color:inherit;cursor:pointer}
.research-results-layout .company-row.selected,.research-results-layout .company-row[aria-pressed=true]{background:#29191b;border-color:#ef4046;box-shadow:inset 3px 0 #ef4046}
.research-results-layout .company-row:focus-visible{outline:2px solid #ff6e73;outline-offset:2px}
.research-results-layout .company-row .match{flex:0 0 65px;font-size:14px}
.research-results-layout .workspace-grid{grid-template-columns:1fr}
.research-results-layout .mail-card{grid-column:auto}
.research-results-layout .company-description{font-size:12px;line-height:1.55;color:#d7dfe4;margin:12px 0}
.research-results-layout .company-site{background:#273c30;border-color:#418359;color:#e0f9e9}
@media(max-width:900px){.research-results-layout{grid-template-columns:minmax(190px,.8fr) minmax(260px,1.2fr)}.research-results-layout .workspace-head{flex-wrap:wrap}}
@media(max-width:620px){.research-results-layout{grid-template-columns:1fr}.research-results-layout #researchWorkspace{position:static}.research-results-layout .research-results{max-height:42vh}}

.pipeline-mini{grid-template-columns:repeat(7,minmax(0,1fr))!important;gap:5px!important;overflow:visible!important;padding-bottom:0!important}
.stage-mini{min-width:0!important;padding:7px 8px!important;border-radius:9px!important}.stage-mini .n{font-size:18px!important}.stage-mini .t{font-size:9px!important;line-height:1.1!important;overflow-wrap:anywhere}#view-dashboard .grid2 .panel-body{padding:11px 13px}
.research-layout{display:grid;grid-template-columns:minmax(300px,.78fr) minmax(0,1.55fr);gap:14px;align-items:start}.research-form{display:grid;gap:9px}.research-form textarea{min-height:70px}.research-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.research-note{font-size:10px;color:#7f8b94;line-height:1.45}.research-history{display:flex;gap:7px;flex-wrap:wrap;margin:0 0 12px}.research-chip{border:1px solid #35424b;background:#11191f;color:#cfd6db;border-radius:999px;padding:7px 10px;font-size:10px;font-weight:800;cursor:pointer}.research-chip.active{border-color:#a5383e;background:#291316;color:#fff}.research-results{display:grid;gap:8px}.company-row{display:grid;grid-template-columns:minmax(150px,.8fr) minmax(240px,1.7fr) 92px auto;gap:10px;align-items:center;padding:10px 11px;border:1px solid #2f3b44;border-radius:11px;background:#10181e}.company-row:hover{border-color:#4d5c66}.company-name{font-weight:900;font-size:12px}.company-sub{font-size:10px;color:#82909a;margin-top:3px}.company-summary{font-size:11px;color:#bbc4ca;line-height:1.42}.match{font-size:17px;font-weight:900;text-align:center}.match small{display:block;font-size:8px;color:#7f8b94;text-transform:uppercase;letter-spacing:.08em;margin-top:2px}.research-empty{padding:22px;border:1px dashed #33414b;border-radius:12px;color:#82909a;text-align:center;font-size:12px}.research-workspace{margin-top:14px;border:1px solid #35424b;border-radius:14px;background:linear-gradient(180deg,#131c22,#0d1419);overflow:hidden}.workspace-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:14px 15px;border-bottom:1px solid rgba(255,255,255,.07)}.workspace-head h3{margin:0;font-size:17px}.workspace-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px}.work-card{border:1px solid #2d3942;border-radius:11px;background:#10181e;padding:12px}.work-card h4{margin:0 0 8px;font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:#ff777c}.work-card p{font-size:11px;line-height:1.55;color:#c0c8cd;margin:6px 0}.contact-target{display:flex;align-items:center;gap:7px;font-size:11px;padding:5px 0;color:#d6dde1}.contact-target:before{content:'•';color:#ff555b;font-size:16px}.link-row{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px}.link-btn{display:inline-flex;border:1px solid #3a464e;background:#172028;border-radius:8px;padding:7px 9px;font-size:10px;font-weight:800}.mail-card{grid-column:1/-1}.mail-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mail-grid .span2{grid-column:1/-1}.mail-body{min-height:190px!important;font-size:11px;line-height:1.45}.mail-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:9px}.mode-badge{display:inline-flex;padding:4px 7px;border:1px solid #57462b;background:#231c0f;color:#f2c56f;border-radius:999px;font-size:9px;font-weight:800}@media(max-width:1050px){.research-layout{grid-template-columns:1fr}.company-row{grid-template-columns:1fr 1.5fr 80px auto}}@media(max-width:760px){.company-row{grid-template-columns:1fr}.match{text-align:left}.workspace-grid{grid-template-columns:1fr}.mail-card{grid-column:auto}.mail-grid{grid-template-columns:1fr}.mail-grid .span2{grid-column:auto}.pipeline-mini{grid-template-columns:repeat(7,minmax(50px,1fr))!important}}`;document.head.appendChild(st)}

function installResearchUI(){const v=$('view-research');if(!v)return;v.innerHTML=`<div class="research-layout"><div class="panel"><div class="panel-head"><h2>Nouvelle recherche</h2><span class="meta">V1.0.12</span></div><div class="panel-body research-form"><div class="field"><label>Nom de la recherche</label><input class="input" id="rName" placeholder="Ex. Sponsors automobile Grand Est"></div><div class="field"><label>Zone géographique</label><input class="input" id="rGeo" placeholder="Ex. Marne, Grand Est, France"></div><div class="field"><label>Secteurs</label><input class="input" id="rSectors" placeholder="Automobile, assurance, industrie..."></div><div class="field"><label>Taille / cible</label><input class="input" id="rSize" placeholder="PME, ETI, grands groupes..."></div><div class="field"><label>Affinités recherchées</label><input class="input" id="rAffinity" placeholder="Jeunesse, sport, égalité, innovation, mobilité..."></div><div class="field"><label>Objectif financier</label><input class="input" id="rBudget" placeholder="Ex. 2 000 à 10 000 €"></div><div class="field"><label>Notes / exclusions</label><textarea id="rNotes" placeholder="Contraintes, entreprises à exclure, angles à privilégier..."></textarea></div><div class="research-actions"><button class="btn primary" id="launchResearchBtn">⌕ Lancer la recherche</button><button class="btn" id="clearResearchBtn">Effacer</button></div><div class="research-note"><span class="mode-badge">MODE TEST</span> La V1.0.12 classe une base de partenaires potentiels pour valider tout le parcours. Les boutons de recherche de contacts ouvrent ensuite le web. La recherche web automatisée sera branchée dans l’étape suivante.</div></div></div><div><div class="panel"><div class="panel-head"><h2>Recherches enregistrées</h2><span class="meta" id="researchCount">0 recherche</span></div><div class="panel-body"><div class="research-history" id="researchHistory"></div><div id="researchResultArea"></div></div></div><div id="researchWorkspace"></div></div></div>`;const resultsPanel=$('researchResultArea').closest('.panel');const workspace=$('researchWorkspace');const layout=document.createElement('div');layout.className='research-results-layout';resultsPanel.parentNode.insertBefore(layout,resultsPanel);layout.append(resultsPanel,workspace);$('launchResearchBtn').onclick=launchResearch;$('clearResearchBtn').onclick=()=>['rName','rGeo','rSectors','rSize','rAffinity','rBudget','rNotes'].forEach(id=>$(id).value='')}

function fill(){let o=ST.map(x=>`<option>${esc(x)}</option>`).join('');$('fStatus').innerHTML=o;$('pStatus').innerHTML='<option value="all">Toutes les étapes</option>'+o}
function stats(){let sg=D.items.filter(x=>x.status==='Signé'),op=D.items.filter(x=>!['Signé','Abandonné'].includes(x.status)),t=today();return{total:D.items.length,a:D.items.filter(x=>x.priority==='A').length,rel:D.items.map(assessed).filter(x=>x.nextDate&&x.nextDate<=t&&!['Signé','Abandonné'].includes(x.status)).length,prop:D.items.filter(x=>['Proposition envoyée','Négociation'].includes(x.status)).length,pot:op.reduce((a,x)=>a+n(x.potential),0),sig:sg.reduce((a,x)=>a+n(x.signed),0),p:sg.length,rf:D.items.filter(x=>x.nextDate).length,av:D.items.length?Math.round(D.items.reduce((a,x)=>a+n(x.score),0)/D.items.length):0}}
function bind(){document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>open(b.dataset.open));document.querySelectorAll('[data-plus7]').forEach(b=>b.onclick=()=>{let x=item(b.dataset.plus7);if(!x)return;const next=assessed(x).nextDate||today();x.nextDate=PV.plusDays(next,7);x.updatedAt=new Date().toISOString();save();render();toast('Relance reportée de 7 jours')})}
window.RTP_RENDER_ACTIVITY=()=>window.RTP_ACTIVITY?.chart(D.items);
function dashboard(){let s=stats();[['rConversion',s.total?Math.round(s.p/s.total*100)+'%':'0%'],['rAvgSigned',money(s.p?s.sig/s.p:0)],['rOpen',money(s.pot)],['rAvgScore',s.av],['rFollowups',s.rf],['rPartners',s.p]].forEach(a=>$(a[0]).textContent=a[1]);window.RTP_DASHBOARD?.render(D.items,assessed);window.RTP_RENDER_ACTIVITY?.();let urgent=D.items.map(assessed).filter(x=>x.nextDate&&x.nextDate<=today()&&!['Signé','Abandonné'].includes(x.status)).sort((a,b)=>a.nextDate.localeCompare(b.nextDate));$('followupMeta').textContent=urgent.length+' action'+(urgent.length>1?'s':'');$('dashboardFollowups').innerHTML=urgent.map(x=>`<tr><td><b>${esc(x.company)}</b></td><td>${esc(x.contact||'—')}</td><td><span class="status-pill">${esc(x.status)}</span></td><td>${fd(x.nextDate)}</td><td>${money(x.potential)}</td><td><button class="btn small" data-open="${x.id}">Ouvrir</button></td></tr>`).join('');$('dashboardFollowupsEmpty').classList.toggle('hidden',!!urgent.length)}
window.RTP_REFRESH_DASHBOARD_LINKS=()=>window.RTP_DASHBOARD?.render(D.items,assessed);
const sortModes=new Set(['score','recent','oldest','updatedRecent','updatedOldest']);
const sortKey='rtp-prospects-sort-v125';
const dateOrder=raw=>PV.day(raw)?Date.parse(raw):NaN;
function compareProspects(a,b){
 const mode=$('pSort').value;
 if(mode!=='score'&&sortModes.has(mode)){
  const byUpdate=mode==='updatedRecent'||mode==='updatedOldest';
  const date=x=>byUpdate&&PV.day(x.updatedAt)?x.updatedAt:x.createdAt;
  const l=dateOrder(date(a)),r=dateOrder(date(b)),lk=Number.isFinite(l),rk=Number.isFinite(r);
  if(lk!==rk)return lk?-1:1;
  if(lk&&l!==r)return mode==='recent'||mode==='updatedRecent'?r-l:l-r;
 }
 return n(b.score)-n(a.score);
}
function formatCreation(x){
 const d=PV.day(x.createdAt);return d?fd(d):'non renseignée';
}
function prospects(){
 const q=norm($('pSearch').value||''),st=$('pStatus').value,pr=$('pPriority').value,se=$('pSector').value;
 const all=D.items.map(assessed), secs=[...new Set(all.map(x=>labelSector(x.sector)))].sort((a,b)=>a.localeCompare(b,'fr'));
 $('pSector').innerHTML='<option value="all">Tous secteurs</option>'+secs.map(x=>`<option>${esc(x)}</option>`).join('');
 if(secs.includes(se))$('pSector').value=se;
 const dash=window.RTP_DASHBOARD?.selection();
 const L=all.filter(x=>(!dash||dash.ids.has(String(x.id)))&&(!q||norm([x.company,x.contact,labelSector(x.sector),x.sector,x.location,x.email,x.tags].join(' ')).includes(q))&&(st==='all'||x.status===st)&&(pr==='all'||x.priority===pr)&&(se==='all'||labelSector(x.sector)===se)).sort(compareProspects);
 $('prospectBody').innerHTML=L.map(x=>`<tr class="rtp-stage rtp-stage-${PV.tone(x.status)}">
 <td class="p-action"><button class="btn small" data-open="${esc(x.id)}" aria-label="Ouvrir la fiche de ${esc(x.company)}">Fiche</button></td>
 <td class="p-company"><span class="p-name">${esc(x.company)}</span><div style="font-size:11px;color:#aab7bf">${esc(x.location||'')}</div></td>
 <td class="p-activity" data-caption="Activité">${esc(labelSector(x.sector))}</td>
 <td data-caption="Mise à jour">${esc(PV?.updated(x)||'Non renseignée')}<div style="font-size:11px;color:#aab7bf;margin-top:3px">Création : ${esc(formatCreation(x))}</div></td>
 <td data-caption="Étape"><span class="status-pill">${esc(x.status)}</span></td>
 <td data-caption="Relance">${fd(x.nextDate)}${x.automaticFollowup?' <small>(auto)</small>':''}</td>
 <td class="p-extra"><span class="score ${sc(x.score)}"><span class="score-dot"></span>${n(x.score)}</span></td>
 <td class="p-extra"><span class="priority ${x.priority}">${x.priority}</span></td>
 <td class="p-extra">${esc(x.contact||'—')}</td><td class="p-extra">${money(x.potential)}</td></tr>`).join('');
 $('prospectEmpty').classList.toggle('hidden',!!L.length||!!dash?.historic.length);
 window.RTP_DASHBOARD?.showSelection(dash,L.length);
}
function pipeline(){$('kanban').innerHTML=ST.map(st=>{let L=D.items.map(assessed).filter(x=>x.status===st).sort((a,b)=>n(b.score)-n(a.score));return`<div class="kan-col"><div class="kan-head"><span>${esc(st)}</span><span class="kan-count">${L.length}</span></div><div class="kan-body">${L.length?L.map(x=>`<div class="kan-card" data-open="${x.id}"><div class="name">${esc(x.company)}</div><div class="sector">${esc(labelSector(x.sector))}</div><div class="row"><span class="priority ${x.priority}">${x.priority}</span><span class="score ${sc(x.score)}"><span class="score-dot"></span>${n(x.score)}</span></div><div class="row"><span style="font-size:10px;color:#8d99a1">Potentiel</span><span class="money">${money(st==='Signé'?x.signed:x.potential)}</span></div></div>`).join(''):'<div style="font-size:10px;color:#66737c;padding:8px">Aucun prospect</div>'}</div></div>`}).join('')}
function followups(){let L=D.items.map(assessed).filter(x=>x.nextDate&&x.status!=='Abandonné'&&x.status!=='Signé').sort((a,b)=>a.nextDate.localeCompare(b.nextDate));$('followupBody').innerHTML=L.map(x=>`<tr><td>${fd(x.nextDate)}</td><td><b>${esc(x.company)}</b></td><td>${esc(x.contact||'—')}</td><td>${esc(x.nextAction||'Relancer')}</td><td><span class="status-pill">${esc(x.status)}</span></td><td><span class="priority ${x.priority}">${x.priority}</span></td><td><button class="btn small" data-open="${x.id}">Ouvrir</button> <button class="btn small" data-plus7="${x.id}">+7 j</button></td></tr>`).join('');$('followupEmpty').classList.toggle('hidden',!!L.length)}
function partners(){let L=D.items.filter(x=>x.status==='Signé').sort((a,b)=>n(b.signed)-n(a.signed));$('partnersMeta').textContent=L.length+' partenaire'+(L.length>1?'s':'');$('partnersBody').innerHTML=L.map(x=>`<tr><td><b>${esc(x.company)}</b></td><td>${esc(x.contact||'—')}</td><td><b>${money(x.signed)}</b></td><td>${fd(x.startDate)}</td><td>${fd(x.renewal)}</td><td>${esc((x.notes||'').slice(0,90))}</td><td><button class="btn small" data-open="${x.id}">Ouvrir</button></td></tr>`).join('');$('partnersEmpty').classList.toggle('hidden',!!L.length)}
function reports(){let V=ST.map(st=>({st,v:D.items.filter(x=>x.status===st).reduce((a,x)=>a+n(st==='Signé'?x.signed:x.potential),0)})),mx=Math.max(1,...V.map(x=>x.v));$('reportStages').innerHTML=V.map(x=>`<div style="margin:9px 0"><div style="display:flex;justify-content:space-between;font-size:11px"><b>${esc(x.st)}</b><span>${money(x.v)}</span></div><div style="height:8px;background:#0b1115;border-radius:99px;margin-top:5px;overflow:hidden"><div style="height:100%;width:${Math.round(x.v/mx*100)}%;background:linear-gradient(90deg,#b91d27,#ef333a);border-radius:99px"></div></div></div>`).join('')}
function render(){dashboard();prospects();pipeline();followups();partners();reports();renderResearch();bind()}
function sw(v){document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.nav button').forEach(x=>x.classList.toggle('active',x.dataset.view===v));$('view-'+v).classList.add('active');$('pageTitle').textContent=T[v][0];$('pageSubtitle').textContent=T[v][1];if(v==='research')renderResearch();else render()}
let initialTracking={sent:0,calls:0,outcome:'none',lastMailDate:'',lastPhoneDate:''};
const endedOutcomes=new Set(['refusal','abandoned','abandoned_after_reply']);
const sentCount=value=>Math.max(0,Math.min(9999,Math.floor(Number(value)||0)));
function loadTracking(x){
 const legacy=x&&window.RTP_TRACKING?.legacy(x.company);
 const sent=Math.max(sentCount(x?.sentMailCount),legacy?.sent||0);
 const historical=legacy?.outcome||'none';
 const outcome=x?.contactOutcome??(x?.status==='Abandonné'&&!endedOutcomes.has(historical)?(historical==='reply'?'abandoned_after_reply':'abandoned'):historical);
 $('fSentCount').value=sent;$('fOutcome').value=outcome;
 const lastMailDate=PV?.day(x?.lastMailDate)||'';
 $('fLastMailDate').value=lastMailDate;
 const calls=sentCount(x?.phoneCallCount),lastPhoneDate=PV.day(x?.lastPhoneDate)||'';
 $('fPhoneCount').value=calls;$('fLastPhoneDate').value=lastPhoneDate;
 $('fUpdatedNote').textContent=x?'Dernière mise à jour : '+(PV?.updated(x)||'Non renseignée'):'';
 const projected=x&&assessed(x);
 $('fAutoFollowNote').textContent=projected?.automaticFollowup?'Relance automatique prévue le '+fd(projected.nextDate)+' si aucune réponse.':x&&sent&&!lastMailDate&&!x.lastContact&&!legacy?.lastMail?'Renseigne la date du dernier mail pour calculer J+15.':'Relance à J+15 sans réponse. Aucun envoi automatique.';
 initialTracking={sent,calls,outcome,lastMailDate,lastPhoneDate};
 $('fApproachFact').value=x?.approachFact||'';
 $('fApproachRequest').value=x?.approachRequest||'';
 window.RTP_ACTIVITY?.initFields(x);
}
function backfillSent(){
 const eligible=new Set(['Contacté','À relancer','Rendez-vous','Proposition envoyée','Négociation','Abandonné']);
 const rows=D.items.filter(x=>eligible.has(x.status)&&x.sentMailCount==null&&!(window.RTP_TRACKING?.legacy(x.company)?.sent));
 if(!rows.length)return toast('Aucun premier mail à renseigner.');
 const names=rows.map(x=>'• '+x.company).join('\n');
 if(!confirm('Uniquement si un mail a bien été envoyé à chacune de ces entreprises :\n\n'+names+'\n\nEnregistrer 1 mail par fiche (sans envoyer de mail ni modifier les étapes) ?'))return;
 const now=new Date().toISOString();for(const x of rows){x.sentMailCount=1;x.updatedAt=now;}
 save();render();document.dispatchEvent(new Event('rtp:prospects-changed'));
 toast(rows.length+' premiers mails renseignés.');
}
let sectorRaw='',sectorShown='';
const isSectorCode=v=>/^(?:APE\s*|NAF\s*)?\d{2}\.?\d{2}[A-Z]$/i.test(v);
function showSector(value){
 sectorRaw=String(value||'').trim();
 sectorShown=sectorRaw?labelSector(sectorRaw):'';
 $('fSector').value=sectorShown;
 $('fSector').title=sectorShown;
 $('fSectorHint').textContent=isSectorCode(sectorRaw)&&sectorShown==='Activité à préciser'
   ?'Libellé introuvable. Vous pouvez renseigner l’activité.':'';
}
function sectorForStorage(){
 const value=$('fSector').value.trim();
 return value===sectorShown?sectorRaw:value;
}
function reset(){window.RTP_COORDS?.reset();edit=null;loadTracking();showSector('');if($('fSiren'))$('fSiren').value='';$('modalTitle').textContent='Nouveau prospect';['fCompany','fSector','fLocation','fWebsite','fContact','fRole','fEmail','fPhone','fLinkedin','fPotential','fAsk','fSigned','fLastContact','fNextDate','fNextAction','fStartDate','fRenewal','fTags','fAngle','fNotes'].forEach(id=>$(id).value='');$('fStatus').value=ST[0];$('fPriority').value='B';[['sFit',10],['sBudget',10],['sContact',8],['sLocal',8],['sSport',8],['sRse',8]].forEach(a=>$(a[0]).value=a[1]);$('approachWrap').classList.add('hidden');$('deleteProspectBtn').classList.add('hidden');score()}
function open(id){let x=item(id);if(!x)return;reset();edit=id;$('modalTitle').textContent=x.company;['Company','Sector','Location','Website','Contact','Role','Email','Phone','Linkedin','Potential','Ask','Signed','LastContact','NextDate','NextAction','StartDate','Renewal','Tags','Angle','Notes'].forEach(k=>{let key=k[0].toLowerCase()+k.slice(1),el=$('f'+k);if(el)el.value=x[key]||''});const imported=PV.generatedNote(x.notes);if(imported)$('fNotes').value='';if($('fSiren'))$('fSiren').value=x.siren||imported?.siren||'';
 showSector(x.sector); loadTracking(x);$('fStatus').value=x.status||ST[0];$('fPriority').value=x.priority||'B';let z=x.scoring||{};[['sFit','fit'],['sBudget','budget'],['sContact','contact'],['sLocal','local'],['sSport','sport'],['sRse','rse']].forEach(a=>{if(z[a[1]]!=null)$(a[0]).value=z[a[1]]});score();$('fPriority').value=x.priority||prio(n($('scoreTotal').textContent));$('deleteProspectBtn').classList.remove('hidden');$('prospectModal').classList.add('open');window.RTP_COORDS?.showSaved(x)}
function score(){let A=[['sFit','svFit'],['sBudget','svBudget'],['sContact','svContact'],['sLocal','svLocal'],['sSport','svSport'],['sRse','svRse']],t=0;A.forEach(a=>{let v=n($(a[0]).value);$(a[1]).textContent=v;t+=v});$('scoreTotal').textContent=t;if(!edit)$('fPriority').value=prio(t)}
function collect(){let t=n($('scoreTotal').textContent);return{id:edit||uid(),company:$('fCompany').value.trim(),sector:sectorForStorage(),location:$('fLocation').value.trim(),website:$('fWebsite').value.trim(),status:$('fStatus').value,priority:$('fPriority').value,contact:$('fContact').value.trim(),role:$('fRole').value.trim(),email:$('fEmail').value.trim(),phone:$('fPhone').value.trim(),linkedin:$('fLinkedin').value.trim(),potential:n($('fPotential').value),ask:n($('fAsk').value),signed:n($('fSigned').value),lastContact:$('fLastContact').value,nextDate:$('fNextDate').value,nextAction:$('fNextAction').value.trim(),startDate:$('fStartDate').value,renewal:$('fRenewal').value,tags:$('fTags').value.trim(),angle:$('fAngle').value.trim(),notes:$('fNotes').value.trim(),score:t,scoring:{fit:n($('sFit').value),budget:n($('sBudget').value),contact:n($('sContact').value),local:n($('sLocal').value),sport:n($('sSport').value),rse:n($('sRse').value)}}}
function saveP(){let x=collect();if(!x.company)return toast('Le nom de l’entreprise est obligatoire.');let i=D.items.findIndex(a=>a.id===x.id);
 const old=i>=0?D.items[i]:{}, sent=sentCount($('fSentCount').value), outcome=$('fOutcome').value;
 x={...old,...x};
 window.RTP_COORDS?.saveSources(x,old);
 for(const [field,id] of [['approachFact','fApproachFact'],['approachRequest','fApproachRequest']]){
  const value=$(id).value.trim();
  if(value||Object.hasOwn(old,field))x[field]=value;
 }
 const imported=PV.generatedNote(old.notes), siren=$('fSiren')?.value||imported?.siren;
 if(/^\d{9}$/.test(siren||''))x.siren=siren;
 if(imported&&!x.importSourceNote)x.importSourceNote=imported.raw;
 const mailDate=$('fLastMailDate').value;
 if(mailDate!==initialTracking.lastMailDate)x.lastMailDate=mailDate;
 if(sent>initialTracking.sent&&!mailDate&&!initialTracking.lastMailDate)x.lastMailDate=today();
 if(x.lastMailDate&&x.lastMailDate>(x.lastContact||''))x.lastContact=x.lastMailDate;
 if(sent!==initialTracking.sent){
  x.sentMailCount=sent;
  if(sent>0&&['À étudier','À contacter'].includes(x.status))x.status='Contacté';
 }
 let rawPhoneDate=$('fLastPhoneDate').value;
 const enteredCalls=sentCount($('fPhoneCount').value);
 if(!enteredCalls&&initialTracking.calls&&rawPhoneDate===initialTracking.lastPhoneDate)rawPhoneDate='';
 const calls=enteredCalls||Number(!!rawPhoneDate);
 if(rawPhoneDate>today())return toast('La date du dernier appel ne peut pas être dans le futur.');
 if(calls!==initialTracking.calls||rawPhoneDate!==initialTracking.lastPhoneDate){
  const phoneDate=rawPhoneDate||(calls>initialTracking.calls?today():'');
  x.phoneCallCount=calls;x.lastPhoneDate=phoneDate;
  if(phoneDate&&phoneDate>(x.lastContact||''))x.lastContact=phoneDate;
  if(calls>0&&['À étudier','À contacter'].includes(x.status))x.status='Contacté';
  if(phoneDate&&calls===1&&!$('fFirstContactDate').value&&!Object.hasOwn(old,'firstContactDate')){
   $('fFirstContactDate').value=[phoneDate,PV.day(old.lastContact),PV.day(old.lastMailDate),PV.day(window.RTP_TRACKING?.legacy(x.company)?.lastMail)].filter(Boolean).sort()[0];
  }
 }
 if(outcome!==initialTracking.outcome){
  x.contactOutcome=outcome;
  if(endedOutcomes.has(outcome)){x.status='Abandonné';x.nextDate='';x.nextAction=''}
  else if(x.status==='Abandonné')x.status='Contacté';
 }
 if(x.status==='Abandonné'&&!endedOutcomes.has(x.contactOutcome))x.contactOutcome=outcome==='reply'?'abandoned_after_reply':'abandoned';
 if(x.status!=='Abandonné'&&endedOutcomes.has(x.contactOutcome))x.contactOutcome=x.contactOutcome==='abandoned'?'none':'reply';
 const activityError=window.RTP_ACTIVITY?.saveFields(x,old,{sent,outcome,initialSent:initialTracking.sent,initialOutcome:initialTracking.outcome});
 if(activityError)return toast(activityError);
 x.updatedAt=new Date().toISOString();if(i<0)x.createdAt=x.updatedAt;
 i>=0?D.items[i]=x:D.items.push(x);save();document.dispatchEvent(new Event('rtp:prospects-changed'));$('prospectModal').classList.remove('open');render();toast(i>=0?'Prospect mis à jour.':'Prospect ajouté.')}
function del(){if(!edit)return;let x=item(edit);if(x&&confirm('Supprimer '+x.company+' ?')){D.items=D.items.filter(a=>a.id!==edit);save();$('prospectModal').classList.remove('open');render();toast('Prospect supprimé.')}}
function approach(){
 const company=$('fCompany').value.trim();
 if(!company){toast('Renseigne le nom de l’entreprise pour préparer l’approche.');$('fCompany').focus();return}
 const raw=sectorForStorage(), sector=raw?labelSector(raw):'';
 window.RTP_APPROACH?.render({
  company,sector:sector==='Activité à préciser'?'':sector,city:$('fLocation').value.trim(),
  site:$('fWebsite').value.trim(),siren:$('fSiren')?.value,
  contact:$('fContact').value.trim(),role:$('fRole').value.trim(),ask:n($('fAsk').value),
  fact:$('fApproachFact').value,request:$('fApproachRequest').value
 });
}
function demo(){if(D.items.length&&!confirm('Ajouter les données de démonstration ?'))return;let y=new Date().getFullYear();D.items.push({id:uid(),company:'Entreprise Démo Alpha',sector:'Mobilité',location:'Grand Est',status:'À contacter',priority:'A',contact:'Camille Martin',role:'Communication',potential:8000,ask:6000,signed:0,nextDate:today(),nextAction:'Premier contact',tags:'mobilité, jeunesse, innovation',angle:'Innovation et jeunes pilotes',notes:'Démonstration',score:84,scoring:{fit:18,budget:16,contact:12,local:13,sport:13,rse:12}},{id:uid(),company:'Entreprise Démo Beta',sector:'Assurance',location:'France',status:'Proposition envoyée',priority:'A',contact:'Alex Durand',role:'Partenariats',potential:12000,ask:10000,signed:0,tags:'sport, sécurité, jeunesse',notes:'Démonstration',score:78,scoring:{fit:16,budget:18,contact:11,local:9,sport:13,rse:11}},{id:uid(),company:'Entreprise Démo Gamma',sector:'Industrie',location:'Marne',status:'Signé',priority:'B',contact:'Morgan Petit',role:'Direction',potential:5000,ask:5000,signed:5000,startDate:y+'-02-01',renewal:(y+1)+'-01-15',tags:'local, industrie, jeunesse',notes:'Démonstration',score:67,scoring:{fit:14,budget:12,contact:12,local:14,sport:7,rse:8}});save();render();toast('Données de démonstration ajoutées.')}

function tokens(q){return norm([q.geo,q.sectors,q.size,q.affinity,q.notes].join(' ')).split(/[^a-z0-9]+/).filter(x=>x.length>2)}
function rankCandidates(q){const tk=tokens(q);return CANDIDATES.map(c=>{const hay=norm([c.name,c.sector,c.zone,c.size,c.summary,c.tags].join(' '));let hits=tk.filter(t=>hay.includes(t)).length;let score=48+Math.min(40,hits*8);if(norm(q.geo).includes('france')&&norm(c.zone).includes('france'))score+=4;if(/marne|grand est|reims/.test(norm(q.geo))&&/local|territoire|france/.test(hay))score+=4;score=Math.min(96,score);return Object.assign({},c,{match:score,contactEmail:'',contactName:''})}).sort((a,b)=>b.match-a.match).slice(0,8)}
function launchResearch(){const q={id:uid('r'),created:new Date().toISOString(),name:$('rName').value.trim(),geo:$('rGeo').value.trim(),sectors:$('rSectors').value.trim(),size:$('rSize').value.trim(),affinity:$('rAffinity').value.trim(),budget:$('rBudget').value.trim(),notes:$('rNotes').value.trim()};if(!q.geo&&!q.sectors&&!q.affinity&&!q.notes)return toast('Ajoutez au moins une zone, un secteur ou une affinité.');q.name=q.name||[q.geo,q.sectors||q.affinity].filter(Boolean).join(' • ')||'Recherche partenaires';q.results=rankCandidates(q);RS.searches.unshift(q);RS.activeId=q.id;RS.activeCompany=null;saveRS();renderResearch();toast('Recherche créée : '+q.results.length+' pistes proposées.')}
function activeSearch(){return RS.searches.find(x=>x.id===RS.activeId)||RS.searches[0]||null}
function renderResearch(){if(!$('researchHistory'))return;$('researchCount').textContent=RS.searches.length+' recherche'+(RS.searches.length>1?'s':'');if(!RS.activeId&&RS.searches.length)RS.activeId=RS.searches[0].id;$('researchHistory').innerHTML=RS.searches.length?RS.searches.map(s=>`<button class="research-chip ${s.id===RS.activeId?'active':''}" data-search="${s.id}">${esc(s.name)}</button>`).join(''):'<div class="research-note">Aucune recherche enregistrée pour le moment.</div>';document.querySelectorAll('[data-search]').forEach(b=>b.onclick=()=>{RS.activeId=b.dataset.search;RS.activeCompany=null;saveRS();renderResearch()});const s=activeSearch();if(!s){$('researchResultArea').innerHTML='<div class="research-empty">Définissez vos critères puis cliquez sur <b>Lancer la recherche</b>.</div>';$('researchWorkspace').innerHTML='';return}const summary=[s.geo&&'Zone : '+s.geo,s.sectors&&'Secteurs : '+s.sectors,s.affinity&&'Affinités : '+s.affinity,s.budget&&'Objectif : '+s.budget].filter(Boolean).join(' • ');$('researchResultArea').innerHTML=`<div style="display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:9px"><div><b>${esc(s.name)}</b><div class="company-sub">${esc(summary)}</div></div><button class="btn small danger" id="deleteResearchBtn">Supprimer</button></div><div class="research-results" role="list" aria-label="Entreprises identifiées">${s.results.map(c=>`<button type="button" class="company-row ${c.id===RS.activeCompany?'selected':''}" role="listitem" aria-pressed="${c.id===RS.activeCompany}" data-company="${esc(c.id)}"><span><span class="company-name">${esc(c.name)}</span><span class="company-sub">${esc(c.sector)} • ${esc(c.size)}</span></span><span class="match">${c.match}%<small>adéquation</small></span></button>`).join('')}</div>`;$('deleteResearchBtn').onclick=()=>{RS.searches=RS.searches.filter(x=>x.id!==s.id);RS.activeId=RS.searches[0]?.id||null;RS.activeCompany=null;saveRS();renderResearch();toast('Recherche supprimée.')};document.querySelectorAll('[data-company]').forEach(b=>b.onclick=()=>{const list=$('researchResultArea').querySelector('.research-results');const previousScroll=list?.scrollTop||0;RS.activeCompany=b.dataset.company;saveRS();renderResearch();const updated=$('researchResultArea').querySelector('.research-results');if(updated)updated.scrollTop=previousScroll});renderResearchWorkspace(s)}
function getCandidate(s,id){return s?.results?.find(x=>x.id===id)}
function proposalFor(c,s){const objective=s.budget||c.range;return `Proposer à ${c.name} un partenariat ROAD TO P1 construit autour de l’angle suivant : ${c.angle} Objectif indicatif : ${objective}. Contreparties à mettre en avant : visibilité sur les karts et équipements, contenus photo/vidéo, présence paddock et événements, communication digitale, activation locale et bilan de partenariat.`}
function mailFor(c,s){const subject=`Partenariat ROAD TO P1 x ${c.name} – jeunes talents du sport automobile`;const body=`Bonjour,\n\nJe vous contacte au nom de ROAD TO P1, une association qui accompagne de jeunes pilotes vers le haut niveau en sport automobile avec un objectif fort d’égalité des chances entre filles et garçons.\n\nNous avons identifié ${c.name} comme un partenaire particulièrement cohérent avec notre projet, notamment autour de ${c.angle.toLowerCase()}\n\nNous souhaiterions vous présenter une proposition de partenariat adaptée à vos objectifs de visibilité et d’engagement. ${s.budget?`Notre recherche porte actuellement sur un soutien de l’ordre de ${s.budget}.`:''}\n\nSeriez-vous disponible pour un échange court afin de vous présenter le projet, nos résultats et les activations possibles ?\n\nBien cordialement,\nBruno FÉLIX\nPrésident – ROAD TO P1`;return{subject,body}}
function renderResearchWorkspace(s){const box=$('researchWorkspace'),c=getCandidate(s,RS.activeCompany);if(!c){box.innerHTML='<div class="research-empty">Sélectionnez une entreprise dans la liste pour afficher ici son activité et son site internet.</div>';return}const m=mailFor(c,s),g='https://www.google.com/search?q='+encodeURIComponent(c.name+' responsable sponsoring partenariat communication RSE'),li='https://www.linkedin.com/search/results/people/?keywords='+encodeURIComponent(c.name+' partenariat communication RSE');box.innerHTML=`<div class="research-workspace"><div class="workspace-head"><div><h3>${esc(c.name)}</h3><div class="company-sub">${esc(c.sector)} • ${esc(c.zone)} • adéquation ${c.match}%</div><p class="company-description">${esc(c.summary||'Description de l’activité non disponible.')}</p>${/^https?:\/\//i.test(c.website||'')?`<a class="link-btn company-site" href="${esc(c.website)}" target="_blank" rel="noopener noreferrer">Ouvrir le site internet ↗</a>`:'<span class="research-note">Site internet non renseigné</span>'}</div><button class="btn" id="addCandidateBtn">+ Ajouter aux prospects</button></div><div class="workspace-grid"><div class="work-card"><h4>1. Synthèse</h4><p>${esc(c.summary)}</p><p><strong>Potentiel indicatif :</strong> ${esc(c.range)}</p><p><strong>Critères de la recherche :</strong> ${esc([s.geo,s.sectors,s.affinity].filter(Boolean).join(' • ')||'généraux')}</p></div><div class="work-card"><h4>2. Points de contact</h4>${c.targets.map(x=>`<div class="contact-target">${esc(x)}</div>`).join('')}<div class="link-row"><a class="link-btn" href="${esc(c.website)}" target="_blank" rel="noopener">Site entreprise ↗</a><a class="link-btn" href="${esc(c.contactPage)}" target="_blank" rel="noopener">Page contact ↗</a><a class="link-btn" href="${esc(g)}" target="_blank" rel="noopener">Rechercher décideur ↗</a><a class="link-btn" href="${esc(li)}" target="_blank" rel="noopener">LinkedIn ↗</a></div></div><div class="work-card"><h4>3. Approche recommandée</h4><p>${esc(c.angle)}</p><p><strong>Premier objectif :</strong> obtenir le bon interlocuteur puis un échange de 15 à 20 minutes avant d’envoyer un dossier complet.</p></div><div class="work-card"><h4>4. Proposition</h4><p>${esc(proposalFor(c,s))}</p></div><div class="work-card mail-card"><h4>5. Mail d’approche</h4><div class="mail-grid"><div class="field"><label>Nom du contact</label><input class="input" id="researchContactName" value="${esc(c.contactName||'')}" placeholder="À compléter après recherche"></div><div class="field"><label>Email destinataire</label><input class="input" id="researchContactEmail" type="email" value="${esc(c.contactEmail||'')}" placeholder="prenom.nom@entreprise.fr"></div><div class="field span2"><label>Objet</label><input class="input" id="researchMailSubject" value="${esc(m.subject)}"></div><div class="field span2"><label>Message</label><textarea class="mail-body" id="researchMailBody">${esc(m.body)}</textarea></div></div><div class="mail-actions"><button class="btn" id="saveContactBtn">Enregistrer le contact</button><button class="btn" id="copyMailBtn">Copier le mail</button><button class="btn primary" id="sendMailBtn">Envoyer le mail</button></div><div class="research-note" style="text-align:right;margin-top:7px">Le bouton d’envoi ouvre la messagerie de l’appareil avec destinataire, objet et message préremplis.</div></div></div></div>`;$('addCandidateBtn').onclick=()=>addCandidateToProspects(c,s);$('saveContactBtn').onclick=()=>saveResearchContact(c,s);$('copyMailBtn').onclick=copyResearchMail;$('sendMailBtn').onclick=sendResearchMail}
function saveResearchContact(c,s){c.contactName=$('researchContactName').value.trim();c.contactEmail=$('researchContactEmail').value.trim();saveRS();toast('Contact enregistré dans cette recherche.')}
function copyResearchMail(){const txt=$('researchMailSubject').value+'\n\n'+$('researchMailBody').value;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt).then(()=>toast('Mail copié.')).catch(()=>toast('Copie impossible sur cet appareil.'));else toast('Copie non disponible sur cet appareil.')}
function sendResearchMail(){const to=$('researchContactEmail').value.trim(),subject=$('researchMailSubject').value,body=$('researchMailBody').value;if(!to)return toast('Ajoutez d’abord l’adresse e-mail du contact.');location.href=`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`}
function addCandidateToProspects(c,s){if(D.items.some(x=>norm(x.company)===norm(c.name)))return toast(c.name+' est déjà dans les prospects.');const score=Math.max(45,Math.min(92,c.match));D.items.push({id:uid(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),company:c.name,sector:c.sector,location:c.zone,website:c.website,status:'À contacter',priority:prio(score),contact:c.contactName||'',role:c.targets[0]||'Partenariats / communication',email:c.contactEmail||'',phone:'',linkedin:'',potential:parseBudget(s.budget)||5000,ask:parseBudget(s.budget)||5000,signed:0,lastContact:'',nextDate:today(),nextAction:'Identifier / contacter le décideur',startDate:'',renewal:'',tags:c.tags,angle:c.angle,notes:'',score,scoring:{fit:Math.min(20,Math.round(score*.20)),budget:Math.min(20,Math.round(score*.18)),contact:10,local:12,sport:13,rse:12}});save();render();toast(c.name+' ajouté aux prospects.')}
function parseBudget(v){const nums=String(v||'').replace(/\s/g,'').match(/\d+/g);if(!nums?.length)return 0;const vals=nums.map(Number);return vals.length>1?Math.round((vals[0]+vals[1])/2):vals[0]}

function logo(){let i=$('officialLogo');fetch('https://raw.githubusercontent.com/felixbruno1973-design/road-to-p1-dynamics/main/index.html').then(r=>r.text()).then(t=>{let m=t.match(/<img class="official-logo" src="(data:image\/jpeg;base64,[^"]+)"/);if(m)i.src=m[1]}).catch(()=>{})}
function stampVersion(){document.title='ROAD TO P1 Partners — V1.0.12';const ver=document.querySelector('.version');if(ver)ver.innerHTML='ROAD TO P1 Partners<br>V1.0.12';const foot=document.querySelector('.footer');if(foot)foot.textContent='ROAD TO P1 Partners • V1.0.12 • Données enregistrées localement dans ce navigateur'}
function resetProspectFilters(){$('pSearch').value='';$('pStatus').value=$('pPriority').value=$('pSector').value='all'}
function init(){const refreshDue=()=>{dashboard();prospects();pipeline();followups();bind();document.dispatchEvent(new Event('rtp:prospects-changed'))};let daySeen=today();document.addEventListener('rtp:legacy-ready',refreshDue);function rollover(){if(daySeen!==today()){daySeen=today();refreshDue()}}document.addEventListener('visibilitychange',rollover);setInterval(rollover,60000);load();loadRS();injectV101Styles();installResearchUI();stampVersion();fill();
 try{const mode=sessionStorage.getItem(sortKey);if(sortModes.has(mode))$('pSort').value=mode}catch{}
 $('pSort').onchange=()=>{try{sessionStorage.setItem(sortKey,$('pSort').value)}catch{}prospects();bind()};
 $('fSector').onblur=()=>showSector(sectorForStorage());
 $('fSector').addEventListener('rtp:prefill-sector',e=>showSector(e.detail));
 render();document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{window.RTP_DASHBOARD?.clear();sw(b.dataset.view)});
 window.RTP_DASHBOARD?.init({openProspects:()=>{resetProspectFilters();sw('prospects');window.scrollTo(0,0)},refreshProspects:()=>{resetProspectFilters();prospects();bind()}});$('addProspectBtn').onclick=()=>{reset();$('prospectModal').classList.add('open')};$('closeModal').onclick=()=> $('prospectModal').classList.remove('open');$('saveProspectBtn').onclick=saveP;$('backfillSentBtn').onclick=backfillSent;$('fSentPlus').onclick=()=>{$('fSentCount').value=sentCount(sentCount($('fSentCount').value)+1);$('fLastMailDate').value=today()};$('fPhonePlus').onclick=()=>{$('fPhoneCount').value=sentCount(sentCount($('fPhoneCount').value)+1);$('fLastPhoneDate').value=today()};
 $('deleteProspectBtn').onclick=del;$('prepareApproachBtn').onclick=approach;$('demoBtn').onclick=demo;['sFit','sBudget','sContact','sLocal','sSport','sRse'].forEach(id=>$(id).oninput=score);['pSearch','pStatus','pPriority','pSector'].forEach(id=>$(id).oninput=()=>{prospects();bind()});$('resetFilters').onclick=()=>{window.RTP_DASHBOARD?.clear();resetProspectFilters();prospects();bind()};$('prospectModal').onclick=e=>{if(e.target===$('prospectModal'))$('prospectModal').classList.remove('open')};document.addEventListener('keydown',e=>{if(e.key==='Escape')$('prospectModal').classList.remove('open')});logo()}
init();
window.RTP_COORDS_BRIDGE={items:()=>D.items,open:id=>{window.RTP_DASHBOARD?.clear();resetProspectFilters();sw('prospects');open(id);},toast,siren:x=>x.siren||PV.generatedNote(x.notes)?.siren};
})();