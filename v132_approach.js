(()=>{
'use strict';
const fields=(id)=>document.getElementById(id);
const clean=(value)=>String(value??'').trim();
const key=(value)=>clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function idea(sector){
 const s=key(sector);
 if(/restaur|traiteur|boulanger|biscuit|aliment|epicerie|supermarche|hypermarch|cafe|chocolat|boisson|denree|fruits et legumes/.test(s))
  return {why:"Un professionnel de l’alimentation peut aider sur un besoin très concret : les repas de l’équipe étudiante lors d’une course.",ask:"Proposer une aide sur un seul week-end : repas, produits, bons d’achat ou participation aux frais, selon ce que l’établissement peut proposer.",target:"Direction de l’établissement ou responsable local des partenariats, à confirmer"};
 if(/automobil|moto\b|camion|poids lourd|carrosser|garag|motorsport|karting|pneumatiq/.test(s))
  return {why:"Ses métiers de l’automobile ou de l’atelier font écho à la préparation des karts et au travail des étudiants sur les réglages entre deux roulages.",ask:"Proposer un premier échange sur un soutien aux déplacements étudiants pour une course ou, si le lien métier est plus fort, sur un appui technique défini avec l’atelier.",target:"Direction du site ou responsable de l’atelier, puis marketing groupe si nécessaire"};
 if(/mecanique|ingenier|industr|electron|usinage|automatis|maintenance|equipement/.test(s))
  return {why:"Le travail technique de l’entreprise peut dialoguer avec ce que les étudiants apprennent en course : diagnostiquer, mesurer, tester un réglage et expliquer le résultat.",ask:"Proposer un premier échange sur une aide ciblée à un week-end étudiant ou sur la découverte d’un métier de l’entreprise, sans promettre de format.",target:"Direction de site ou responsable technique, à confirmer"};
 if(/hotel|heberg|gite|logement|camping/.test(s))
  return {why:"L’hébergement sur place aide les étudiants à suivre un week-end complet, de la préparation au débriefing.",ask:"Proposer un tarif équipe ou une participation à une nuit lors d’une épreuve proche de l’établissement.",target:"Direction de l’établissement ou service groupes, à confirmer"};
 if(/transport|logisti|messager|location de vehicul/.test(s))
  return {why:"Les déplacements des étudiants et le transport du matériel sont des besoins identifiables pour chacune de nos épreuves.",ask:"Proposer un premier échange sur une aide de déplacement ou de logistique pour une épreuve précise.",target:"Direction locale ou responsable des opérations, à confirmer"};
 return {why:"La fiche ne suffit pas pour affirmer un lien précis. Vérifier ce que fait l’établissement local et choisir un seul rapprochement concret avec un besoin de la saison.",ask:"Choisir une demande réaliste après vérification : repas, déplacements, hébergement ou appui technique pour un week-end. Ne pas tout demander dans le même mail.",target:"Direction de l’établissement ou service partenariats, à confirmer"};
}
function build(x){
 const company=clean(x.company),city=clean(x.city),sector=clean(x.sector),site=clean(x.site),siren=clean(x.siren),contact=clean(x.contact),role=clean(x.role);
 const fact=clean(x.fact),request=clean(x.request),m=Number(x.ask);
 const proposed=idea(sector);
 const ask=request||proposed.ask;
 const target=[contact,role].filter(Boolean).join(' · ')||proposed.target;
 const subject=company+(city?' à '+city:'');
 const identity=[sector&&'Activité dans la fiche : '+sector,site&&'Site dans la fiche : '+site,/^\d{9}$/.test(siren)&&'SIREN : '+siren].filter(Boolean);
 const lines=[
  'Rédige un premier mail de prospection en français, prêt à relire et à envoyer par Bruno FÉLIX, président de ROAD TO P1, à '+subject+'. Ne l’envoie pas.',
  ['Entreprise à identifier : '+subject+'.',...identity,'Interlocuteur : '+target+'.'].join('\n'),
  'ROAD TO P1 donne aux étudiants une première expérience de terrain dans le sport automobile. Avec ESTACA Motorsport (EMOS), ils préparent les karts, analysent les données et ajustent les réglages avec les pilotes en conditions de course. À Reims, des étudiants de WIN Sport School découvrent les métiers du sport en contribuant à la communication et au développement des partenariats. L’association accompagne Lara et Aaron en karting de compétition. Lara fait partie des rares filles engagées dans sa catégorie, la Nationale, au championnat d’Île-de-France, un championnat très relevé. ROAD TO P1 défend l’égalité des chances et la place des filles au volant comme à l’atelier, en donnant à chacun des responsabilités concrètes dans l’équipe.',
  'Angle du mail : commence par ce que les étudiants apprennent et réalisent concrètement. Cite ESTACA Motorsport et WIN Sport School Reims sans confondre leurs rôles. Fais le lien avec Lara et l’égalité des chances en une phrase naturelle, sans présenter la ligue comme officiellement classée première ni dire que Lara est la seule fille. Adapte l’exemple de terrain et la demande à l’activité réelle du prospect au lieu de recopier le paragraphe mot à mot.',
  'Intérêt à explorer : '+proposed.why,
  fact&&'Information fournie dans la fiche (à recouper si nécessaire) : '+fact,
  'Demande à formuler pour 2027 : '+ask,
  Number.isFinite(m)&&m>0?'Montant explicitement saisi dans la fiche : '+new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(m)+'. Si la demande est en nature et que ce montant ne s’y applique pas, laisse-le de côté.':'N’invente pas de montant.',
  'Avant de rédiger, vérifie l’identité, l’activité réelle et un détail de l’établissement sur son site officiel ou un registre public. En cas d’homonymie, de lien introuvable ou de doute, signale-le hors du mail et n’invente ni affinité, ni politique de partenariat, ni nom de décideur. N’affirme pas que l’entreprise est passionnée de sport ou soutient déjà la jeunesse sans source.',
  'Dans le mail : un objet, une introduction courte, une raison précise de contacter cette entreprise, une seule demande concrète et une invitation à un bref échange. Ton humain, simple et professionnel, sans point d’exclamation ni promesse de reçu fiscal. Termine par « Bruno FÉLIX — Président de ROAD TO P1 » et https://road-to-p1.com/. Donne le lien utilisé pour la vérification à part, sous le brouillon.'
 ].filter(Boolean);
 return {why:proposed.why,ask,target,prompt:lines.join('\n\n')};
}
function element(tag,value,attrs={}){
 const x=document.createElement(tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);
 if(value)x.textContent=value;return x;
}
function render(x){
 const clear=fields('approachContent'), wrap=fields('approachWrap');if(!clear||!wrap)return;
 const b=build(x);
 const text=element('textarea',b.prompt,{class:'input',readonly:'',rows:'8','aria-label':'Consigne à copier dans ChatGPT',style:'width:100%;margin-top:7px;resize:vertical;min-height:110px'});
 text.value=b.prompt;
 const copy=element('button','Copier la consigne',{type:'button',class:'btn primary',style:'min-height:44px'});
 const info=element('span','',{role:'status',style:'font-size:12px;color:#cadde8'});
 const toggle=element('div','',{style:'display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px'});toggle.append(copy,info);
 const append=(label,value)=>{const p=element('p');p.append(element('strong',label+' : '),document.createTextNode(value));return p};
 clear.replaceChildren(element('h3','Approche pour '+x.company),append('Pourquoi les contacter',b.why),append('Aide à proposer',b.ask),append('À qui s’adresser',b.target),
  element('p','Piste à confirmer avant l’envoi. Copie la consigne ci-dessous dans ChatGPT pour rédiger le mail à partir de la fiche.'),
  text,toggle);
 copy.onclick=async()=>{
  try{
   if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text.value);info.textContent='Consigne copiée.';return}
  }catch{}
  text.focus();text.select();
  try{if(document.execCommand?.('copy')){info.textContent='Consigne copiée.';return}}catch{}
  info.textContent='Le texte est sélectionné. Copie-le avec le menu de ta tablette.';
 };
 wrap.classList.remove('hidden');
 wrap.scrollIntoView?.({block:'nearest'});
}
window.RTP_APPROACH={build,render};
})();

