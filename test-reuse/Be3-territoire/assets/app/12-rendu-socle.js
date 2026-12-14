// ----------------------------------------------------------------------------- RENDU
// ------------------------------------------------------------------ SOCLE SIRENE 03 : annuaire exhaustif des entreprises du departement
const SOCLE_API="/api/recherche-entreprises";
const SOCLE_EFF={NN:"non employeur (micro / auto-entrepreneur le plus souvent)","00":"0 salarié","01":"1 à 2 salariés","02":"3 à 5 salariés","03":"6 à 9 salariés","11":"10 à 19 salariés","12":"20 à 49 salariés","21":"50 à 99 salariés","22":"100 à 199 salariés","31":"200 à 249 salariés","32":"250 à 499 salariés","41":"500 à 999 salariés","42":"1000 à 1999 salariés","51":"2000 à 4999 salariés","52":"5000 à 9999 salariés","53":"10000 salariés et plus"};
const SOCLE_EFF_FILTRES={petites:{c:["01","02","03"],l:"1 à 9 salariés"},pmes:{c:["11","12"],l:"10 à 49 salariés"},etis:{c:["21","22","31"],l:"50 à 249 salariés"},grandes:{c:["32","41","42","51","52","53"],l:"250 salariés et plus"}};
const SOCLE_EMP="01,02,03,11,12,21,22,31,32,41,42,51,52,53";
const AL_SECTIONS={A:"Agriculture, sylviculture, pêche",B:"Industries extractives",C:"Industrie manufacturière",D:"Énergie",E:"Eau & gestion des déchets",F:"Construction (BTP)",G:"Commerce",H:"Transport & entreposage",I:"Hébergement & restauration",J:"Information & communication",K:"Activités financières",L:"Activités immobilières",M:"Conseil & activités scientifiques",N:"Services de soutien",O:"Administration publique",P:"Enseignement",Q:"Santé & action sociale",R:"Arts, spectacles & loisirs",S:"Autres services",T:"Activités des ménages",U:"Extra-territorial"};
function socleAct(r){return (r.ape||"")+(r.apeLib?(" — "+r.apeLib):"")+(r.sect?(" · "+(AL_SECTIONS[r.sect]||r.sect)):"");}
function socleDateFr(v){const p=String(v||"").slice(0,10).split("-");return (p.length===3)?(p[2]+"/"+p[1]+"/"+p[0]):"";}
function socleNorm(v){return String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");}
async function socleGeo(){const s=S.socle;
 /* Renvoie le geo en memoire seulement s'il est complet (avec coordonnees,
    ajoutees en vague 3 pour la cartographie). Un geo ancien sans centre
    est complete par une nouvelle collecte, sans boucler. */
 if(s.geo&&(!s.geo.communes||!s.geo.communes[0]||s.geo.communes[0].centre))return s.geo;
 const cache=store.get("socleGeo",null);
 if(cache&&cache.communes&&cache.epcis&&cache.date&&cache.communes[0]&&cache.communes[0].centre&&((Date.now()-new Date(cache.date).getTime())<7776000000)){s.geo=cache;return cache;}
 try{
  const cs=await fetch("https://geo.api.gouv.fr/communes?codeDepartement=03&fields=nom,code,codeEpci,centre&format=json",{cache:"no-store"}).then(r=>r.ok?r.json():null);
  const communes=(cs||[]).map(function(c){return{nom:String(c.nom||""),code:String(c.code||""),epci:String(c.codeEpci||""),centre:(c.centre&&c.centre.coordinates&&c.centre.coordinates.length===2)?c.centre.coordinates:null};}).filter(function(c){return c.nom;});
  const codes=[];communes.forEach(function(c){if(c.epci&&codes.indexOf(c.epci)<0)codes.push(c.epci);});
  const epcis={};
  for(let i=0;i<codes.length;i++){const code=codes[i];let nom="";
   try{const j=await fetch("https://geo.api.gouv.fr/epcis?code="+code,{cache:"no-store"}).then(r=>r.ok?r.json():null);nom=(j&&j[0]&&j[0].nom)||"";}catch(_){}
   if(!nom){try{const j2=await fetch("https://geo.api.gouv.fr/epcis/"+code,{cache:"no-store"}).then(r=>r.ok?r.json():null);nom=(j2&&j2.nom)||"";}catch(_){}}
   epcis[code]=nom||("EPCI "+code);}
  const geo={date:new Date().toISOString(),communes,epcis};
  s.geo=geo;try{store.set("socleGeo",geo);}catch(_e){}
  return geo;
 }catch(err){s.geoErr="Liste des communes / EPCI indisponible (API géographique de l'État).";return null;}
}
function socleEpciSel(v){const s=S.socle;s.epci=v;s.com="";store.set("socleEpci",v);store.set("socleCom","");socleCharger(1);}
function socleComSel(v){const s=S.socle;s.com=v;store.set("socleCom",v);socleCharger(1);}
function socleFiltres(){
 const s=S.socle;
 const q=s.q.toLowerCase();const qd=q.replace(/[^0-9]/g,"");
 const cibleCom=socleNorm(s.com);
 const epciComs=(s.epci&&s.geo)?((s.geo.communes||[]).filter(function(c){return String(c.epci)===String(s.epci);}).map(function(c){return socleNorm(c.nom);})):null;
 return s.base.filter(function(r){
  return(!s.sect||r.sect===s.sect)&&(!s.eff||((SOCLE_EFF_FILTRES[s.eff]||{c:[]}).c.indexOf(r.tranche)>=0))&&(!q||(r.blob.indexOf(q)>=0||(qd&&(String(r.siren||"")+" "+String(r.siret||"")).indexOf(qd)>=0)))
  &&(!cibleCom||socleNorm(r.commune)===cibleCom)&&(!epciComs||!epciComs.length||epciComs.indexOf(socleNorm(r.commune))>=0);});}
/* Espace développement retiré de Be#reuse (demande Dominique, 2026-12-09) :
   les carnets de bord, la mise à jour de l'annuaire et le back-office
   vivent maintenant dans l'Atelier de développement de la suite
   (atelier.html), branché sur les mêmes endpoints serveur. */
function socleCharger(page){
 const s=S.socle;
 if(s.base){ // socle local socle-03.json : filtrage et pagination côté client
  let l=socleFiltres();
  s.total=l.length;
  const nb=Math.max(1,Math.ceil(l.length/25));
  s.page=Math.min(Math.max(1,page||1),nb);
  s.list=l.slice((s.page-1)*25,s.page*25).map(function(r){
   return{nom:r.nom,siren:r.siren,siret:r.siret||r.siren,commune:r.commune,cp:r.cp,ape:r.ape,apeLib:r.apeLib||"",creation:socleDateFr(r.creation),sect:r.sect,eff:r.effectif||SOCLE_EFF[r.tranche]||"",emp:true};});
  render();
  if(s._focus){const el=document.getElementById("socleQ");if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}s._focus=false;}
  return;
 }
 socleApi(page);} // repli : requêtes directes au répertoire SIRENE
async function socleApi(page){
 const s=S.socle;s.loading=true;s.err="";s.page=page||1;render();
 try{
  const p=new URLSearchParams({departement:"03",per_page:"25",page:String(s.page)});
  if(s.q)p.set("q",s.q);
  if(s.sect)p.set("section_activite_principale",s.sect);
  if(s.emp)p.set("tranche_effectif_salarie",SOCLE_EMP);
  const j=await fetch(SOCLE_API+"?"+p.toString(),{cache:"no-store"}).then(r=>r.json());
  if(!Array.isArray(j.results)){s.err="Réponse inattendue du répertoire SIRENE.";s.list=null;}
  else{
   s.total=j.total_results||0;
   let l=j.results.map(function(e){
    const sg=(e.siege||{});
    return{nom:(e.nom_complet||e.nom_raison_sociale||"").trim(),siren:e.siren||"",siret:sg.siret||"",commune:sg.libelle_commune||"",cp:sg.code_postal||"",
     ape:(e.activite_principale||sg.activite_principale||""),apeLib:((S.socle.naf||{})[e.activite_principale||sg.activite_principale||""]||""),creation:socleDateFr(e.date_creation),sect:(e.section_activite_principale||""),
     eff:(SOCLE_EFF[e.tranche_effectif_salarie]||e.tranche_effectif_salarie||""),tranche:(e.tranche_effectif_salarie||""),
     emp:(["NN","00","",null].indexOf(e.tranche_effectif_salarie)<0)||sg.caractere_employeur==="O"};
   });
   if(s.eff&&SOCLE_EFF_FILTRES[s.eff])l=l.filter(function(r){return SOCLE_EFF_FILTRES[s.eff].c.indexOf(r.tranche)>=0;});
   const cibleCom=socleNorm(s.com);
   const epciComs=(s.epci&&s.geo)?((s.geo.communes||[]).filter(function(c){return String(c.epci)===String(s.epci);}).map(function(c){return socleNorm(c.nom);})):null;
   if(cibleCom)l=l.filter(function(r){return socleNorm(r.commune)===cibleCom;});
   if(epciComs&&epciComs.length)l=l.filter(function(r){return epciComs.indexOf(socleNorm(r.commune))>=0;});
   if(cibleCom||(epciComs&&epciComs.length))s.total=l.length;
   s.list=l;
  }
  s.loading=false;render();
 }catch(err){s.err="Répertoire SIRENE indisponible : "+String(err).slice(0,120);s.loading=false;s.list=null;render();}}
function socleLireEtCharger(){const s=S.socle;s.q=read("socleQ").trim();
 const sel=document.getElementById("socleSect");s.sect=(sel&&sel.value)||"";
 const selE=document.getElementById("socleEff");s.eff=(selE&&selE.value)||"";
 socleCharger(1);}
function socleDebounce(){clearTimeout(S.socle._t);S.socle._focus=true;S.socle._t=setTimeout(socleLireEtCharger,200);}
function socleReset(){const s=S.socle;s.q="";s.sect="";s.eff="";s.emp=true;s.epci="";s.com="";store.set("socleEpci","");store.set("socleCom","");socleCharger(1);}
function socleAller(){const n=parseInt(read("soclePageAller"),10);if(n>0)socleCharger(n);}
function socleCrm(i){const r=(S.socle.list||[])[i];if(!r)return;
 if((S.crm.fiches||[]).some(f=>String(f.siret||"").replace(/\D/g,"")===r.siret)){alert("Une fiche CRM existe déjà pour cette entreprise (SIRET identique).");return;}
 S.crm.edit={id:null,nom:r.nom,siret:r.siret||r.siren,commune:r.commune,cp:r.cp,ape:r.ape,apeLib:r.apeLib||"",forme:"",effectif:r.eff,creation:r.creation||"",site:((S.socle.sites[r.siren]||"").indexOf("http")===0)?S.socle.sites[r.siren]:"",contact:"",notes:"",statut:"a_qualifier",qualification:{besoin:"",decideur:"",echeance:"",budget:""},touches:[],missions:[],data:null,err:"",presse:null,etabs:null,etabsTotal:0,sect:null,lbbx:null,icpex:null,loading:false,timestamp:""};
 go("crm");crmRhAuto(S.crm.edit);crmFichesEnrichir([S.crm.edit]);}
function socleFour(i){const r=(S.socle.list||[])[i];if(!r)return;
 const e={nom:r.nom,siret:r.siret||r.siren,lieu:[r.commune,r.cp].filter(Boolean).join(" "),eff:r.eff,capa:0,cert:"",equip:"",act:socleAct(r)};
 e.competTech=fourSug(e);e.competTrans=[];
 S.fourn.edit=e;go("four");}
async function socleSite(i){const r=(S.socle.list||[])[i];if(!r)return;
 const s=S.socle;s.sites[r.siren]="…";render();
 try{
  const det=await fetch("/api/site-detect?nom="+encodeURIComponent(r.nom)+"&commune="+encodeURIComponent(r.commune),{cache:"no-store"}).then(x=>x.json());
  s.sites[r.siren]=(det&&det.ok&&det.sites&&det.sites.length)?det.sites[0].url:"(aucun site trouvé)";
 }catch(_){s.sites[r.siren]="(recherche indisponible)";}
 render();}
async function soclePageSites(){const s=S.socle;const rows=(s.list||[]);if(!rows.length)return;
 s.busy=true;render();
 for(const r of rows){
  if(s.sites[r.siren]&&s.sites[r.siren]!=="…")continue;
  try{
   const det=await fetch("/api/site-detect?nom="+encodeURIComponent(r.nom)+"&commune="+encodeURIComponent(r.commune),{cache:"no-store"}).then(x=>x.json());
   s.sites[r.siren]=(det&&det.ok&&det.sites&&det.sites.length)?det.sites[0].url:"(aucun site trouvé)";
  }catch(_){s.sites[r.siren]="(recherche indisponible)";}
  render();
 }
 s.busy=false;render();}
function socleFicheCrm(r,i){
 if((S.crm.fiches||[]).some(f=>String(f.siret||"").replace(/\D/g,"")===r.siret))return 0;
 S.crm.fiches.push({id:Date.now()+i,nom:r.nom,siret:r.siret||r.siren,commune:r.commune,cp:r.cp,ape:r.ape,apeLib:r.apeLib||"",forme:"",effectif:r.eff,creation:r.creation||"",site:((S.socle.sites[r.siren]||"").indexOf("http")===0)?S.socle.sites[r.siren]:"",contact:"",notes:"",statut:"a_qualifier",qualification:{besoin:"",decideur:"",echeance:"",budget:""},touches:[],missions:[],data:null,err:"",presse:null,etabs:null,etabsTotal:0,sect:null,lbbx:null,icpex:null,loading:false,timestamp:new Date().toISOString()});
 (S.crm._nouvelles=S.crm._nouvelles||[]).push(S.crm.fiches[S.crm.fiches.length-1]);
 crmRhAuto(S.crm.fiches[S.crm.fiches.length-1]);
 return 1;}
function socleFicheFour(r,i){
 if((S.fourn.fiches||[]).some(f=>String(f.siret||"").replace(/\D/g,"")===r.siret))return 0;
 const e={nom:r.nom,siret:r.siret||r.siren,lieu:[r.commune,r.cp].filter(Boolean).join(" "),eff:r.eff,capa:0,cert:"",equip:"",act:socleAct(r)};
 e.competTech=fourSug(e);e.competTrans=[];
 const garde=S.fourn.edit;S.fourn.edit=e;const sc=fourEvaluer();S.fourn.edit=garde;
 S.fourn.fiches.push({id:Date.now()+1000+i,nom:e.nom,siret:e.siret,lieu:e.lieu,eff:e.eff,capa:e.capa,compet:fourAll(e).slice(),cert:e.cert,equip:e.equip,act:e.act,pistes:[],score:sc,timestamp:new Date().toISOString()});
 return 1;}
function soclePageFiches(){const s=S.socle;const rows=(s.list||[]);if(!rows.length)return;
 let nC=0,nD=0;
 rows.forEach(function(r,i){
  const had=(S.crm.fiches||[]).some(f=>String(f.siret||"").replace(/\D/g,"")===r.siret);
  if(had){nD++;return;}
  nC+=socleFicheCrm(r,i);});
 store.set("crmFiches",S.crm.fiches);
 const nouvelles=S.crm._nouvelles||[];S.crm._nouvelles=[];
 if(nouvelles.length)crmFichesEnrichir(nouvelles);
 alert((nC?(nC+" fiche(s) CRM créée(s) pour cette page.\nPré-rempli : nom, SIRET, commune, code APE et libellé d'activité, effectif, date de création, statut « À qualifier » : la fiche est directement active et reconnue.\nLe diagnostic RH (métiers, effectifs potentiels) est généré automatiquement. La recherche de site web, la veille BODACC et la recherche data·inclusion sont lancées en arrière-plan."):"Aucune fiche créée : toutes les entreprises de cette page sont déjà présentes dans le CRM.")+(nD?("\n"+nD+" doublon(s) SIRET ignoré(s)."):""));
 render();}
function socleLigne(r,i){const s=S.socle;const site=s.sites[r.siren];
 const sr=String(r.siret||r.siren).replace(/\D/g,"").slice(0,9);
 const fCrm=sr?((S.crm.fiches)||[]).find(function(f){return String((f&&f.siret)||"").replace(/\D/g,"").slice(0,9)===sr;}):null;
 const inCrm=!!fCrm;
 const siteOk=inCrm&&((((fCrm&&fCrm.site)||"").indexOf("http")===0)||((s.sites[r.siren]||"").indexOf("http")===0));
 const inFour=!!sr&&((S.fourn&&S.fourn.fiches)||[]).some(function(f){return String((f&&f.siret)||"").replace(/\D/g,"").slice(0,9)===sr;});
 return `<tr class="border-t border-stone-200 dark:border-stone-700${inCrm&&siteOk?" bg-green-50 dark:bg-green-950":""}">
  <td class="p-2 text-center"><input type="checkbox" aria-label="Sélectionner ${esc(r.nom)}" ${s.sel[r.siren]?"checked":""} onchange="socleSel('${r.siren}',this.checked)"></td>
  <td class="p-2"><div class="font-medium">${esc(r.nom)}${inCrm?' <span class="ml-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-800 dark:bg-green-900 dark:text-green-200">déjà en CRM</span>':""}${inFour?' <span class="ml-1 rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-800 dark:bg-blue-900 dark:text-blue-200">diag fourn.</span>':""}</div><div class="text-xs text-stone-500">${esc(r.siret||r.siren)}</div></td>
  <td class="p-2 text-sm">${esc(r.commune)}</td>
  <td class="p-2 text-sm">${esc(socleAct(r)||"—")}</td>
  <td class="p-2 text-sm whitespace-nowrap">${esc(r.eff)}</td>
  <td class="p-2 text-sm whitespace-nowrap">${inCrm?badge((CRM_STATUTS.find(function(x){return x[0]===(fCrm&&fCrm.statut);})||[0,"?"])[1],(CRM_STATUT_CLASS[(fCrm&&fCrm.statut)||""]||""))+(siteOk?"":' <span class="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:bg-amber-900 dark:text-amber-200">site web manquant</span>'):"—"}</td>
 </tr>`;}
function socleOuvrir(i){const r=(S.socle.list||[])[i];if(!r)return;
 const sr=String(r.siret||r.siren).replace(/\D/g,"").slice(0,9);if(!sr)return;
 const f=((S.crm.fiches)||[]).find(function(f){return String((f&&f.siret)||"").replace(/\D/g,"").slice(0,9)===sr;});
 if(f){S.crm.edit=f;go("crm");}}
function socleSel(siren,checked){const s=S.socle;if(checked)s.sel[siren]=true;else delete s.sel[siren];render();}
function socleSelPage(checked){const s=S.socle;(s.list||[]).forEach(function(r){if(checked)s.sel[r.siren]=true;else delete s.sel[r.siren];});render();}
function socleSelTout(checked){const s=S.socle;const l=(s.base?socleFiltres():(s.list||[]));l.forEach(function(r){if(checked)s.sel[r.siren]=true;else delete s.sel[r.siren];});render();}
function socleSelNbre(){const s=S.socle;let n=0;for(const k in s.sel)if(s.sel[k])n++;return n;}
function socleSelFiches(){const s=S.socle;const sel=Object.keys(s.sel).filter(function(k){return s.sel[k];});
 if(!sel.length){alert("Cochez d'abord les entreprises à intégrer au CRM (colonne de gauche).");return;}
 let nC=0,nD=0,nA=0;
 sel.forEach(function(siren,i){
  let r=(s.list||[]).find(function(x){return String(x.siren)===String(siren);});
  if(!r&&s.base){const b=socleFiltres().find(function(x){return String(x.siren)===String(siren);});if(b)r={nom:b.nom,siren:b.siren,siret:b.siret||b.siren,commune:b.commune,cp:b.cp,ape:b.ape,apeLib:b.apeLib||"",creation:socleDateFr(b.creation),sect:b.sect,eff:b.effectif||SOCLE_EFF[b.tranche]||""};}
  if(!r&&s.base){const b=s.base.find(function(x){return String(x.siren||"")===String(siren);});if(b)r={nom:b.nom,siren:b.siren,siret:b.siret||b.siren,commune:b.commune,cp:b.cp,ape:b.ape,apeLib:b.apeLib||"",creation:socleDateFr(b.creation),sect:b.sect,eff:b.effectif||SOCLE_EFF[b.tranche]||""};}
  if(!r){nA++;return;}
  const sr=String(r.siret||r.siren).replace(/\D/g,"");
  const had=(S.crm.fiches||[]).some(function(f){return String(f.siret||"").replace(/\D/g,"")===sr;});
  if(had){nD++;return;}
  nC+=socleFicheCrm(r,i);});
 store.set("crmFiches",S.crm.fiches);
 const nouvelles=S.crm._nouvelles||[];S.crm._nouvelles=[];
 if(nouvelles.length)crmFichesEnrichir(nouvelles);
 alert((nC?(nC+" fiche(s) CRM créée(s).\nPré-rempli : nom, SIRET, commune, code APE et libellé d'activité, effectif, date de création, statut « À qualifier » : la fiche est directement active et reconnue.\nLe diagnostic RH (métiers, effectifs potentiels) est généré automatiquement. La recherche de site web, la veille BODACC et la recherche data·inclusion sont lancées en arrière-plan sur les "+nC+" fiche(s)."):"Aucune fiche créée.")+(nD?("\n"+nD+" déjà en CRM (ignorée(s))."):"")+(nA?("\n"+nA+" introuvable(s) dans le socle courant."):""));
 render();}
function vSocle(){const s=S.socle;
 if(!s.naf){fetch("naf.json?maj="+(new Date().toISOString().slice(0,10))).then(function(r){return r.ok?r.json():null;}).then(function(j){if(j)s.naf=j;}).catch(function(){});}
 if(!s.base&&!s._baseTry){s._baseTry=true;s.loading=true;
  fetch("socle-03.json?maj="+(s._majTs||(new Date().toISOString().slice(0,10)))).then(function(r){return r.ok?r.json():null;}).then(function(j){
   if(j&&Array.isArray(j.entreprises)){
    j.entreprises.forEach(function(r){r.blob=(String(r.nom||"")+" "+String(r.ape||"")+" "+String(r.commune||"")+" "+String(r.siren||"")+" "+String(r.siret||"")).toLowerCase();});
    s.base=j.entreprises;s.collecte=String(j.collecte||"");s.loading=false;socleCharger(1);}
   else{s.loading=false;socleApi(1);}
  }).catch(function(){s.loading=false;socleApi(1);});}
 if(!s.list&&!s.loading&&!s.err)socleCharger(1);
 if(!s.geo&&!s.geoErr){socleGeo().then(function(g){if(g)render();});}
 const sects=Object.keys(AL_SECTIONS).map(k=>'<option value="'+k+'"'+(s.sect===k?" selected":"")+'>'+k+' — '+esc(AL_SECTIONS[k])+'</option>').join("");
 const age=(s.collecte?Math.floor((Date.now()-new Date(s.collecte).getTime())/86400000):null);
 const frais=(age===null)?"":(age<=30?'<span class="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-800 dark:bg-green-900 dark:text-green-200">à jour</span>':(age<=60?'<span class="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800 dark:bg-amber-900 dark:text-amber-200">à rafraîchir bientôt</span>':'<span class="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-800 dark:bg-red-900 dark:text-red-200">à rafraîchir</span>'));
 const dateFr=s.collecte?new Date(s.collecte).toLocaleDateString("fr-FR"):"";
 const rows=(s.list||[]);
 return `<div class="space-y-6">
  <div><h1 class="text-2xl font-bold">Annuaire des entreprises (SIRENE)</h1>
   <p class="mt-1 max-w-3xl text-sm text-stone-600 dark:text-stone-300">Les entreprises actives employeuses de l'Allier (hors micro / auto-entrepreneurs), importées depuis le répertoire SIRENE et stockées sur le serveur : ${s.base?("<b>"+s.total.toLocaleString("fr-FR")+"</b> entreprises dans le socle local — collecte du ")+dateFr+"."+(frais?" "+frais:""):("socle en cours d'importation ou requêtes directes au répertoire SIRENE.")} Chaque entreprise devient en un clic une fiche CRM pré-remplie (nom, SIRET, commune, code APE, effectif, site web recherché sur internet).</p>
   <div class="mt-2 flex flex-wrap items-center gap-2"></div></div>
  ${card("Recherche",null,`
   <div class="flex flex-wrap items-end gap-3">
    <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Nom, activité ou SIRET/SIREN</span><input id="socleQ" value="${esc(s.q)}" placeholder="Ex : métallurgie, SARL Dupont, 25.11Z, 123456789 — recherche à la frappe" oninput="socleDebounce()" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>
    <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Section d'activité (APE)</span><select id="socleSect" onchange="socleLireEtCharger()" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"><option value="">Toutes</option>${sects}</select></label>
    <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Effectif</span><select id="socleEff" onchange="socleLireEtCharger()" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"><option value="">Tous</option>${Object.keys(SOCLE_EFF_FILTRES).map(k=>'<option value="'+k+'"'+(s.eff===k?" selected":"")+">"+SOCLE_EFF_FILTRES[k].l+"</option>").join("")}</select></label>
    ${s.geo?`<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">EPCI</span><select id="socleEpci" onchange="socleEpciSel(this.value)" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"><option value="">Tous les EPCI</option>${Object.keys(s.geo.epcis).sort(function(a,b){return String(s.geo.epcis[a]).localeCompare(String(s.geo.epcis[b]),"fr");}).map(function(k){return '<option value="'+k+'"'+(String(s.epci)===k?" selected":"")+'>'+esc(s.geo.epcis[k])+'</option>';}).join("")}</select></label>
    <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Commune</span><select id="socleCom" onchange="socleComSel(this.value)" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"><option value="">Toutes les communes</option>${s.geo.communes.filter(function(c){return !s.epci||String(c.epci)===String(s.epci);}).map(function(c){return c.nom;}).sort(function(a,b){return String(a).localeCompare(String(b),"fr");}).filter(function(n,i,arr){return arr.indexOf(n)===i;}).map(function(n){return '<option value="'+esc(n)+'"'+(socleNorm(s.com)===socleNorm(n)?" selected":"")+'>'+esc(n)+'</option>';}).join("")}</select></label>`:`<span class="pb-2 text-xs text-stone-500 dark:text-stone-400">Filtres EPCI / commune : chargement de la liste des communes…</span>`}
    <label class="flex items-center gap-2 pb-2 text-sm">${s.base?"<span class='text-[10px] uppercase tracking-wide text-green-700'>Socle importé le serveur — employeurs uniquement</span>":`<input type="checkbox" id="socleEmp"${s.emp?" checked":""} onchange="S.socle.emp=this.checked;socleCharger(1)"> Employeurs (hors micro / auto-entrepreneurs)`}</label>
    ${btn("Chercher","socleLireEtCharger()")}
    ${btn("Réinitialiser les filtres","socleReset()")}
   </div>`)}
  ${card("Entreprises de l'Allier (page "+s.page+")",null,`
   ${s.err?('<p class="text-sm text-red-600">⚠ '+esc(s.err)+'</p>'):""}
   ${s.loading?"<p class='text-sm text-stone-500'>Chargement du répertoire SIRENE…</p>":((!rows.length&&!s.err)?"<p class='text-sm text-stone-500'>Aucune entreprise pour ces critères.</p>":`
   <div class="mb-3 flex flex-wrap items-center gap-2">
    <label class="flex items-center gap-2 text-sm"><input type="checkbox" ${((s.list||[]).length&&(s.list||[]).every(function(r){return s.sel[r.siren];}))?"checked":""} onchange="socleSelPage(this.checked)"> Tout sélectionner (page)</label>
    ${s.base?btn("Tout sélectionner ("+s.total.toLocaleString("fr-FR")+" résultats)","socleSelTout(true)","",!s.total):""}
    ${s.base?btn("Tout désélectionner","socleSelTout(false)","",!socleSelNbre()):""}
    ${btn("Créer les fiches CRM ("+socleSelNbre()+")","socleSelFiches()","",!socleSelNbre())}
    <span class="text-xs text-stone-500">${rows.length} entreprise(s) sur cette page — ${s.total.toLocaleString("fr-FR")} au total${s.base?" (annuaire importé, hors micro / auto-entrepreneurs)":" (plafond API : 10 000)"}${(S.crm._enrich)?(' — '+badge(crmEnrichTexte(),"bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200")):""}</span>
   </div>
   <div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="text-xs uppercase tracking-wide text-stone-500"><th class="p-2 w-8"></th><th class="p-2">Entreprise</th><th class="p-2">Commune</th><th class="p-2">Activité principale (APE)</th><th class="p-2">Effectif</th><th class="p-2">CRM</th></tr></thead><tbody>${rows.map(socleLigne).join("")}</tbody></table></div>
   <div class="mt-3 flex items-center gap-2">${btn("◀","socleCharger("+(s.page-1)+")","",s.page<=1||s.loading)} <span class="text-sm">page ${s.page}${s.base?" / "+Math.ceil(s.total/25):""}</span> ${btn("▶","socleCharger("+(s.page+1)+")","",s.loading||(s.base?s.page>=Math.ceil(s.total/25):rows.length<25))}${s.base?'<span class="ml-2 flex items-center gap-1 text-sm"><input id="soclePageAller" type="number" min="1" value="'+s.page+'" onkeydown="if(event.key===\'Enter\')socleAller()" class="w-20 rounded-xl border border-stone-300 bg-white px-2 py-1 text-sm dark:border-stone-600 dark:bg-stone-800">'+btn("Aller","socleAller()","px-2 py-1 text-xs")+"</span>":""}</div>`)}
  `)}
 </div>`;}
/* vDev et socleDevToggle retirés : l'espace développement vit dans l'atelier.html de la suite. */
function render(){
 // Carte Leaflet (accueil Be#reuse) : le conteneur est sorti du DOM AVANT le
 // innerHTML, puis réinséré ensuite. La carte n'est jamais détruite ni
 // recréée : plus d'écouteurs orphelins ni de bug _leaflet_pos au toucher.
 let _carto=null;
 if(S.crm&&S.crm._carto){try{const c=S.crm._carto.getContainer();if(c&&c.parentNode){c.parentNode.removeChild(c);_carto=c;}}catch(e){}}
 const r=S.route;
 const VIEWS={};[["home","vHome"],["tdb","vTdb"],["crm","vCrm"],["hub","vHub"],["four","vFourn"],["socle","vSocle"],["baro","vBarometre"],["journal","vJournal"]].forEach(function(p){const f=window[p[1]];if(typeof f==="function")VIEWS[p[0]]=f;}); /* tolérant : un module absent (chargement interrompu) ne casse plus tout l'app ; module Mission Achat retiré le 12/12/2026 (décision Dominique, plus de vocation dans Be#reuse) ; module 16 : agent + journal (pilote EPCI) */
 const _vue=(VIEWS[r]||VIEWS.home);document.getElementById("app").innerHTML=(_vue?_vue():"<div class=\"p-6 text-stone-600\">Chargement incomplet de certains modules : rechargez la page (Cmd+R). Si le message persiste, verifiez que le serveur Be-apps est relance.</div>");
 if(_carto){const ph=document.getElementById("crmCartoMap");if(ph&&ph.parentNode){try{ph.parentNode.replaceChild(_carto,ph);}catch(e){}}}
 const items=[["home","Accueil"],["tdb","Tableau de bord"],["crm","CRM"+((S.crm.fiches||[]).length?" ("+S.crm.fiches.length+")":"")],["baro","Baromètre"],["journal","Journal"],["hub","Assistant IA"]]; /* (annuaire SIRENE retiré de la nav : back-office dans atelier.html, vue conservée via #socle ; Mission Achat retirée le 12/12/2026 : plus de vocation dans Be#reuse) */
 items.push(); /* (espace développement retiré : carnet et back-office dans atelier.html) */
 document.getElementById("nav").innerHTML=items.map(x=>`<button onclick="go('${x[0]}')" class="rounded-lg px-3 py-1.5 ${r===x[0]?"bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900":"hover:bg-stone-100 dark:hover:bg-stone-700"}">${x[1]}</button>`).join("")+(STOCK_ERR?'<span title="Stockage local plein : le dernier enregistrement (« '+STOCK_ERR+' ») a échoué. Exportez vos données depuis l&#39;Atelier de développement de la suite (atelier.html) puis allégez les fiches ou documents." class="ml-2 inline-block h-3 w-3 rounded-full bg-red-600 align-middle"></span>':"");
 const _cs=document.getElementById("crmSiret");if(_cs){_cs.setAttribute("onkeydown","if(event.key==='Enter'){event.preventDefault();crmRechercher();}");}
 document.documentElement.classList.remove("dark");
}
window.addEventListener("hashchange",()=>{S.route=location.hash.replace("#","")||"home";render();});
S.route=location.hash.replace("#","")||"home";
/* Purges de démarrage : gardées par typeof pour ne jamais crasher si un
   fichier voisin (11-veille-opportunites.js) est servi depuis un cache
   d'une autre génération par le service worker. */
if(typeof stockEpurer==="function")stockEpurer();
if(typeof crmPurgeSansLibelle==="function")crmPurgeSansLibelle();
if(typeof crmDelFiltrer==="function")crmDelFiltrer();
render();
alertesCharge();abosCharge(true);veiCharge(true);be3Fusion(true);
setTimeout(function(){try{navigator.sendBeacon("/save?app=be3ver&dev="+(devSafe()||"auto"),new Blob([JSON.stringify({version:"be3-v299",date:new Date().toISOString(),fourn:((S.fourn&&S.fourn.fiches)||[]).length,exclus:(store.get("fournExclus",[])||[]).length,stockErr:STOCK_ERR||"",agent:navigator.userAgent})],{type:"application/json"}));}catch(e){}},2000);
setInterval(alertesCharge,3600000);
if("serviceWorker" in navigator){window.addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});}
