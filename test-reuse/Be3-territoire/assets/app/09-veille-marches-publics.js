// ----------------------------------------------------------------------------- VEILLE PASSATION DE MARCHÉS PUBLICS (BODACC interrogé depuis le navigateur)
const AL_PERIODES=[7,14,30];
const AL_VOLETS=[["marches","Passation de marchés publics"],["entreprises","Créations & modifications d'entreprises"],["difficultes","Procédures collectives — flux des dossiers ouverts"],["tous","Tous les avis (achats, entreprises, difficultés)"]];
function alFamClass(f){const t=String(f||"").toLowerCase();
 if(t.indexOf("procédure")>=0||t.indexOf("collective")>=0)return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
 if(t.indexOf("modification")>=0)return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
 if(t.indexOf("création")>=0||t.indexOf("creation")>=0)return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
 return "bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300";}
function alPers(x){try{const lp=x.listepersonnes;const o=(typeof lp==="string")?JSON.parse(lp):lp;
 const p=(o&&o.personne)||o||{};const im=p.numeroImmatriculation||{};const ad=p.adresseSiegeSocial||{};
 const npp=((p.nom||p.prenom)?String(p.nom||"")+(p.prenom?" "+p.prenom:""):"");
 return {nom:String(p.denomination||npp||"").trim(),siren:String(im.numeroIdentification||"").replace(/\D/g,""),ville:String(ad.ville||"").trim()};}catch(_){return {nom:"",siren:"",ville:""};}}
function alNom(x){const c=x.commercant;const p=alPers(x);
 if(typeof c==="string"&&c.trim())return c.trim();
 const o=(c&&typeof c==="object")?c:{};
 return String(o.denomination||o.nom||x.denomination||p.nom||"").trim()||"Entreprise non nommée dans l'annonce";}
function alSiren(x){const c=x.commercant;const o=(c&&typeof c==="object")?c:{};
 const reg=String(x.registre||"").split(",")[0].replace(/\D/g,"");
 const s=String(o.siren||o.siret||x.siren||x.siret||"").replace(/\D/g,"")||reg||alPers(x).siren;
 return (s.length>=9)?s:"";}
function alDate(x){const s=String(x.parution||x.publication_date||"");const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?(m[3]+"/"+m[2]+"/"+m[1]):s.slice(0,10);}
function alDateTs(x){const m=String(x.parution||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]).getTime():NaN;}
function alCle(x){return alSiren(x)+"|"+alDate(x)+"|"+alNom(x);}
function alBlob(x){try{return JSON.stringify(x).toLowerCase();}catch(_){return "";}}
function alRelevant(x){const fam=String(x.familleavis_lib||"").toLowerCase();const b=alBlob(x);
 if(fam.indexOf("immatriculation")>=0||fam.indexOf("création")>=0||fam.indexOf("creation")>=0)return true;
 return b.indexOf("capital")>=0||b.indexOf("objet social")>=0||b.indexOf("siège")>=0||b.indexOf("dénomination")>=0;}
const AL_SECTIONS={A:"Agriculture, sylviculture, pêche",B:"Industries extractives",C:"Industrie manufacturière",D:"Énergie",E:"Eau & gestion des déchets",F:"Construction (BTP)",G:"Commerce",H:"Transport & entreposage",I:"Hébergement & restauration",J:"Information & communication",K:"Activités financières",L:"Activités immobilières",M:"Conseil & activités scientifiques",N:"Services de soutien",O:"Administration publique",P:"Enseignement",Q:"Santé & action sociale",R:"Arts, spectacles & loisirs",S:"Autres services",T:"Activités des ménages",U:"Extra-territorial"};
function alJugement(x){const j=x.jugement;
 if(j&&typeof j==="object")return j;
 if(typeof j==="string"){try{const o=JSON.parse(j);return (o&&typeof o==="object")?o:{};}catch(_){return {};}}
 return {};}
function alJugementDateTs(x){const d=String((alJugement(x)||{}).date||x.dateparution||x.parution||"");const m=d.match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]).getTime():NaN;}
function alDepuis(x){const t=alJugementDateTs(x);return isNaN(t)?null:Math.max(0,Math.floor((Date.now()-t)/864e5));}
function alJugementNature(x){const j=alJugement(x)||{};return String(j.nature||j.type||"").trim();}
function alSource(x){const u=String(x.url_complete||"");if(/^https?:\/\//.test(u))return u;
 const s=alSiren(x);return "https://www.bodacc-datadila.opendatasoft.com/explore/dataset/annonces-commerciales/?q="+encodeURIComponent(s||alNom(x));}
function alCommune(x){const c=x.commercant;const o=(c&&typeof c==="object")?c:{};
 const ad=(o.adresse&&typeof o.adresse==="object")?o.adresse:{};
 return String(o.commune||ad.commune||ad.ville||ad.localite||x.ville||alPers(x).ville||"").trim();}
function alProcedure(x){const b=alBlob(x);
 if(b.indexOf("sauvegarde")>=0)return "procédure de sauvegarde";
 if(b.indexOf("redressement")>=0)return "redressement judiciaire";
 if(b.indexOf("liquidation")>=0)return "liquidation judiciaire";
 return String(x.avis_type_lib||x.familleavis_lib||"procédure collective").trim();}
function alProcClass(p){if(p.indexOf("sauvegarde")>=0)return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
 if(p.indexOf("redressement")>=0)return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
 if(p.indexOf("liquidation")>=0)return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
 return "bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300";}
function alVersFourn(i){const e=S.al;const dif=(e.volet==="difficultes");
 const x=dif?((e.dossiers||[])[i]):((e.annonces||[])[i]);if(!x)return;
 const siren=String(dif?x.siren:alSiren(x)).replace(/\D/g,"");
 const nom=(dif?String(x.nom||""):alNom(x));
 const proc=(dif?String(x.proc||"procédure collective"):alProcedure(x));
 const dep=dif?alDossierDepuis(x):alDepuis(x);
 const date=(dif?String(x.date||""):alDate(x));
 const f={nom:(nom==="Entreprise non nommée dans l'annonce"?"":nom),siret:siren,lieu:(dif?String(x.commune||""):alCommune(x))||"",eff:"",capa:0,cert:"",equip:"",act:""};
 f.competTech=[];f.competTrans=[];
 f.pistes=[{txt:"Procédure collective en cours ("+proc+") — dossier ouvert depuis "+((dep!=null)?dep:"?")+" jour(s), jugement/parution du "+date+". Entreprise issue du flux de veille BODACC (département "+(S.al.dept||"")+"). À qualifier comme fournisseur : vérifier la continuité d'exploitation, l'autorisation de poursuivre et l'accord du mandataire judiciaire avant tout engagement.",confirme:false,commentaire:""}];
 S.fourn.edit=f;go("four");}
function alDossierDepuis(d){const t=Number(d.jts)||0;if(!t)return null;return Math.max(0,Math.floor((Date.now()-t)/864e5));}
function alSourceDossier(d){return "https://www.bodacc-datadila.opendatasoft.com/explore/dataset/annonces-commerciales/?q="+encodeURIComponent(d.siren||d.nom||"");}
function alDossierItem(d){const e=S.al;const gi=(d.gi!=null)?d.gi:0;const dep=alDossierDepuis(d);const proc=String(d.proc||"procédure collective");
 return '<li class="rounded-xl border border-stone-200 p-3 text-xs dark:border-stone-700">'
  +badge(String(d.date||""),"bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300")+" "+badge(proc,alProcClass(proc))
  +(dep!=null?badge("depuis "+dep+" jour(s)","bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"):"")
  +(d.nv?badge("nouvelle","bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200"):"")
  +'<div class="mt-1 font-semibold">'+esc(d.nom||"")+(d.siren?' <span class="font-normal text-stone-500">SIREN '+esc(d.siren)+'</span>':"")+(d.commune?' <span class="font-normal text-stone-500">· '+esc(d.commune)+'</span>':"")+'</div>'
  +'</li>';}
function alSecteursCharger(){const e=S.al;e.sect=e.sect||{};
 const src=(e.volet==="difficultes")?(e.dossiers||[]):(e.annonces||[]);
 const rest=src.map(function(x){return String((e.volet==="difficultes")?x.siren:alSiren(x)).replace(/\D/g,"");}).filter(function(s){return s.length>=9;}).filter(function(v,i,a){return a.indexOf(v)===i;}).filter(function(s){return !e.sect[s];});
 if(!rest.length){e.sectTotal=0;render();return;}
 e.sectLoading=0;e.sectTotal=rest.length;render();
 (async function(){
  const par=5;
  for(let i=0;i<rest.length;i+=par){
   await Promise.all(rest.slice(i,i+par).map(async function(s){
    try{const r=await fetch("/api/entreprise?siret="+encodeURIComponent(s),{cache:"no-store"}).then(function(x){return x.json();});
     const ent=(r&&r.entreprise)||null;
     const ape=String((ent&&(ent.activitePrincipaleUniteLegale||ent.activitePrincipale))||"");
     const sec=String((ent&&ent.sectionActivitePrincipale)||"").toUpperCase()||ape.slice(0,1).toUpperCase();
     e.sect[s]=sec?(AL_SECTIONS[sec]||("Secteur "+sec)):"Secteur inconnu";
    }catch(_){e.sect[s]="Secteur inconnu";}
    e.sectLoading=(e.sectLoading||0)+1;store.set("alSecteurs",e.sect);render();
   }));
  }
  e.sectTotal=0;render();
 })();}
function alVoletGarde(x){const e=S.al;const code=String(x.familleavis||"").toLowerCase();const lib=String(x.familleavis_lib||"").toLowerCase();
 if((e.volet||"marches")==="tous")return true;
 if((e.volet||"marches")==="marches")return code.indexOf("passation")>=0||lib.indexOf("passation")>=0;
 if(e.volet==="entreprises")return code==="creation"||code==="immatriculation"||lib.indexOf("immatriculation")>=0||lib.indexOf("création")>=0||((code==="modification"||lib.indexOf("modification")>=0)&&alRelevant(x));
 if(e.volet==="difficultes")return code==="collective"||code==="conciliation"||code.indexOf("retablissement")>=0||lib.indexOf("collective")>=0||lib.indexOf("conciliation")>=0||lib.indexOf("rétablissement")>=0;
 return true;}
async function alCharger(){const e=S.al;e.loading=true;e.err="";render();
 const dep=((read("alDept")||e.dept||"").replace(/\D/g,"")).padStart(2,"0");
 if(!dep){e.loading=false;e.err="Indiquez un numéro de département (ex : 03).";render();return;}
 try{
  const base="https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales/records";
  const lim=(e.volet==="difficultes"||e.volet==="tous")?"100":"50";
  const famLib=(e.volet==="tous")?"":(e.volet==="entreprises")?"(familleavis_lib LIKE \"%immatriculation%\" OR familleavis_lib LIKE \"%modification%\")":(e.volet==="difficultes")?"familleavis_lib LIKE \"%collective%\"":"familleavis_lib LIKE \"%passation%\"";
  const famCode=(e.volet==="tous")?"":(e.volet==="entreprises")?"creation":(e.volet==="difficultes")?"collective":"passation";
  const cands=[
   base+"?"+new URLSearchParams({where:'numerodepartement="'+dep+'"'+(famLib?(" AND "+famLib):""),order_by:"parution DESC",limit:lim}).toString(),
   base+"?"+new URLSearchParams({where:'numerodepartement="'+dep+'"',order_by:"parution DESC",limit:lim}).toString(),
   base+"?"+new URLSearchParams({limit:lim,order_by:"parution DESC","refine.numerodepartement":dep,...(famCode?{"refine.familleavis":famCode}:{})}).toString(),
   base+"?"+new URLSearchParams({limit:lim,order_by:"parution DESC","refine.numerodepartement":dep}).toString()];
  let j=null;let strat=0;let lastErr="";
  for(let i=0;i<cands.length;i++){
   const r=await fetch(cands[i],{cache:"no-store"});
   const txt=await r.text();
   if(!r.ok){lastErr="HTTP "+r.status+" : "+txt.slice(0,140);continue;}
   let jj=null;try{jj=JSON.parse(txt);}catch(_){}
   if(!jj||!Array.isArray(jj.results)){lastErr="réponse inattendue : "+txt.slice(0,140);continue;}
   j=jj;strat=i+1;lastErr="";
   if((jj.results||[]).length)break;
  }
  if(!j){e.err="BODACC a refusé toutes les requêtes ("+lastErr+")";}
  else{
   const cut=Date.now()-((e.volet==="difficultes")?183:(Number(e.jours)||7))*864e5;
   e.annonces=j.results.filter(function(x){const t=alDateTs(x);if(!isNaN(t)&&t<cut)return false;return alVoletGarde(x);});
   e.total=(j.total_count!=null)?j.total_count:j.results.length;
   e.strat=strat;
    const vu=store.get("alVu",[]);
    e.annonces.forEach(function(x){x.nv=vu.indexOf(alCle(x))<0;});
    store.set("alVu",e.annonces.map(alCle).slice(0,300));
    if(e.volet==="difficultes"){
     const purge=Date.now()-30*864e5;
     const dd=store.get("alDossiers",[]);const ok=[];const vus={};
     dd.forEach(function(d){const t=Number(d.jts)||0;const pv=String(d.date||"").match(/^(\d{2})\/(\d{2})\/(\d{4})/);
      const dt=pv?new Date(+pv[3],+pv[2]-1,+pv[1]).getTime():0;
      if(t&&t<purge)return;if(dt&&dt<purge)return;
      if(d.nom==="Entreprise non nommée dans l'annonce")return;
      if(vus[d.cle])return;vus[d.cle]=1;d.nv=false;ok.push(d);});
     e.annonces.forEach(function(x){const cle=alCle(x);if(vus[cle])return;vus[cle]=1;
      const jts=alJugementDateTs(x);
      ok.push({cle:cle,nom:alNom(x),siren:alSiren(x),commune:alCommune(x),proc:alProcedure(x),date:alDate(x),jts:isNaN(jts)?0:jts,nv:true});});
     ok.sort(function(a,b){return (b.jts||0)-(a.jts||0);});
     e.dossiers=ok;store.set("alDossiers",ok);
    }
    e.err="";}
 }catch(err){e.err="BODACC indisponible : "+String(err).slice(0,140);}
 e.dept=dep;e.loading=false;store.set("alDept",dep);store.set("alVolet",e.volet||"tous");store.set("alJours",Number(e.jours)||7);render();
 if(e.volet==="difficultes"&&e.annonces&&e.annonces.length)alSecteursCharger();}
function alItem(x,i){const volet=S.al.volet||"marches";const gi=(x.gi!=null)?x.gi:i;
  const nom=alNom(x);const siren=alSiren(x);const fam=String(x.familleavis_lib||x.avis_type_lib||"annonce");const dep=alDepuis(x);
  const nat=alJugementNature(x);const proc=(volet==="difficultes")?alProcedure(x):"";
  return '<li class="rounded-xl border border-stone-200 p-3 text-xs dark:border-stone-700">'
   +badge(alDate(x),"bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300")+" "+badge(fam,alFamClass(fam))
   +(proc?badge(proc,alProcClass(proc)):"")
   +(dep!=null?badge("depuis "+dep+" jour(s)","bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"):"")
   +(x.nv?badge("nouvelle","bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200"):"")
   +'<div class="mt-1 font-semibold">'+esc(nom)+(siren?' <span class="font-normal text-stone-500">SIREN '+esc(siren)+'</span>':"")+'</div>'
   +((nat||x.avis_type_lib)?'<p class="mt-1 text-stone-600 dark:text-stone-300">'+esc(String((x.avis_type_lib||"")+(nat?" — "+nat:"")).slice(0,220))+'</p>':"")
   +'</li>';}
function alCarte(){const e=S.al;
 const items=((e.volet==="difficultes")?(e.dossiers||[]):(e.annonces||[])).slice(0,50);
 let liste="";
 if(e.volet==="difficultes"){
  items.forEach(function(d,gi){d.gi=gi;});
  const groups={};
  items.forEach(function(d){const g=e.sect[d.siren]||(e.sectTotal>0?"Secteur en cours d'identification…":"Secteur inconnu");(groups[g]=groups[g]||[]).push(d);});
  liste=Object.entries(groups).sort(function(a,b){return b[1].length-a[1].length;}).map(function(g){return '<div class="mt-3"><div class="text-xs font-semibold uppercase tracking-wide text-stone-500">'+esc(g[0])+' — '+g[1].length+' dossier(s)</div><ul class="mt-1 space-y-2">'+g[1].map(alDossierItem).join("")+'</ul></div>';}).join("");
 }else{liste='<ul class="mt-3 space-y-2">'+items.map(alItem).join("")+'</ul>';}
 const voletInfo=AL_VOLETS.filter(function(v){return v[0]===(e.volet||"marches");})[0]||AL_VOLETS[0];
 return card('<span class="text-lg font-semibold">Veille BODACC — '+voletInfo[1]+'</span>'+((items.length)?' <span class="text-sm font-normal text-stone-500">('+items.length+(e.volet==="difficultes"?" dossier(s) ouverts":" avis")+(e.volet==="difficultes"?"":" — "+((Number(e.jours)||7))+" derniers jours")+')</span>':''),
 (e.volet==="tous")
 ?"Toutes les annonces légales du département sans distinction : passations de marchés publics, immatriculations et modifications d'entreprises, dépôts de comptes, procédures collectives. Vue d'ensemble du signal économique local : un même flux pour repérer les opportunités d'achat, les entreprises qui bougent et les difficultés."
 :(e.volet==="entreprises")
 ?"Annonces légales des entreprises du département, entreprises identifiées nommément : immatriculations (créations) et modifications clés — capital, objet social, transfert de siège, dénomination — publiées par les JAL de la presse locale, via le BODACC. Autant de signaux d'achat : une création s'équipe, une augmentation de capital investit, un transfert de siège déménage."
 :(e.volet==="difficultes")
 ?"Flux de données des dossiers ouverts du BODACC de moins de 6 mois, toutes procédures confondues (sauvegarde, redressement, liquidation judiciaire) : chaque chargement collecte toutes les procédures du département parues dans les 6 derniers mois et les fusionne dans le flux, avec décompte en jours depuis le jugement ; les dossiers de plus de 6 mois sont automatiquement supprimés. Sauvegardes et redressements sont intégrables en un clic comme diagnostic fournisseur (une entreprise en cours de redressement reste un fournisseur potentiel, sous conditions à vérifier : continuité d'exploitation, mandataire judiciaire). Regroupement par secteur via le connecteur recherche-entreprises ; filtre par département uniquement."
 :"Veille ciblée sur les procédures de passation de marchés et d'accords-cadres publiées dans les annonces légales de la presse locale habilitée (JAL du département), remontées via le BODACC.",
 `<p class="text-xs text-stone-500 dark:text-stone-400">Rechargée à chaque ouverture de l'accueil ; les avis jamais consultés sont marqués « nouvelle ».</p>
  <div class="mt-3 flex flex-wrap items-end gap-2">
   <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Volet</span><select onchange="S.al.volet=this.value;render();alCharger()" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">${AL_VOLETS.map(function(v){return '<option value="'+v[0]+'" '+((e.volet||"marches")===v[0]?"selected":"")+'>'+v[1]+'</option>';}).join("")}</select></label>
   ${field("alDept","Département",e.dept||"","Ex : 03")}
   ${(e.volet!=="difficultes")?('<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Période</span><select onchange="S.al.jours=Number(this.value);alCharger()" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">'+AL_PERIODES.map(function(j){return '<option value="'+j+'" '+(((Number(e.jours)||7)===j)?"selected":"")+'>'+j+' derniers jours</option>';}).join("")+'</select></label>'):""}
   ${btn(e.loading?"Collecte en cours…":"Recharger","alCharger()","",!!e.loading)}
  </div>
  ${e.err?'<p class="mt-2 text-xs text-red-600 dark:text-red-400">'+esc(e.err)+'</p>':""}
  ${(e.strat)?'<p class="mt-1 text-[10px] text-stone-400">requête BODACC n°'+e.strat+'/4'+((e.total!=null)?' — '+e.total+' annonce(s) correspondante(s) sur la période':'')+'</p>':""}
  ${(e.sectTotal>0)?('<p class="mt-2 text-xs text-amber-700 dark:text-amber-400">Identification des secteurs en cours ('+(e.sectLoading||0)+'/'+e.sectTotal+') via le connecteur recherche-entreprises…</p>'):""}
  ${(e.annonces||e.dossiers)&&items.length?liste:(((e.annonces||e.dossiers)&&(e.annonces||e.dossiers).length===0)?'<p class="mt-2 text-xs text-stone-500">'+(e.volet==="difficultes"?"Aucun dossier ouvert enregistré pour ce département : le flux se remplira au fil des annonces de procédures collectives parues.":"Aucune annonce sur les "+((Number(e.jours)||7))+" derniers jours pour ce département et ce volet.")+'</p>':(e.loading?"":'<p class="mt-2 text-xs text-stone-500">Veille non encore chargée : cliquez sur « Recharger ».</p>'))}`);}
