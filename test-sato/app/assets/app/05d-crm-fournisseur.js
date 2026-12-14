function crmDiagFourn(e){const v=String((e&&e.siret)||"").replace(/\D/g,"");if(!v)return null; return ((S.fourn&&S.fourn.fiches)||[]).find(function(f){return String(f.siret||"").replace(/\D/g,"")===v;})||null;}
function crmFourOuvrir(id){const f=((S.fourn&&S.fourn.fiches)||[]).find(function(x){return x.id===id;});if(!f)return;
 S.fourn.edit=fourNorm(JSON.parse(JSON.stringify(f)));go("four");}
function crmVersFourn(){const e=S.crm.edit;if(!e)return;
 const st=(e.analyse&&e.analyse.struct)||{};
 const synth=String((e.analyse&&e.analyse.synthese)||"");
 const det=String((e.cert||"")+" "+synth);
 const f={nom:e.nom||"",siret:e.siret||"",lieu:[e.commune,e.cp].filter(Boolean).join(" "),eff:e.effectif||"",capa:0,cert:e.cert||"",equip:"",act:(e.ape||"")+(e.apeLib?(" — "+e.apeLib):""),
  site:e.site||"",metiers:(st.metiers||[]).slice(0,8),metiersSupport:(st.metiersSupport||[]).slice(0,6),
  offre:String(st.offreSousTraitance||"").slice(0,400),clientele:String(st.clientele||"").slice(0,200),marques:String(st.marques||"").slice(0,200),
  fin:null,finLoading:false,
  rse:{certEnv:/iso\s*14|iso\s*50|label|bio|imprim.vert|pefc|fsc/i.test(det),
   circulaire:/réemploi|réutilis|valoris|recycl|mati[eè]re premi[eè]re secondaire/i.test(synth),
   ges:/ges|carbone|transition écologique|décarbon/i.test(synth),
   achats:/circuits? courts?|locaux?|achats responsables|ancrage territorial/i.test(synth),
   note:""}};
 f.rse.note=fourRseText(f);
 f.competTech=[];f.competTrans=[];
 f.pistes=(crmPistesFourn(e)||[]).map(t=>({txt:t,confirme:false,commentaire:""}));
 S.fourn.edit=f;go("four");
 fourFinanceCharger();}
function fourPisteConf(i){const e=S.fourn.edit;if(!e||!(e.pistes||[])[i])return;
 e.pistes[i].confirme=!e.pistes[i].confirme;render();}
const FD_VERIF=[["sante","Santé juridique et financière",[["bdf","Bilan BDF / comportement de paiement analysé (Pappers, Societe.Ninja, Infogreffe)"],["budget","Budget de la mission validé et provisionné en interne"]]],["reputation","Réputation et marché",[["avis","Avis salariés en ligne analysés, homonymes écartés"],["refs","Références à rebours collectées (ex-salariés, ex-clients)"],["turnover","Turnover des 24 derniers mois obtenu en question directe"]]],["offre","Cohérence de l'offre",[["offreEcrit","Offre et capacité confirmées par écrit"],["cc","Convention collective / grille de prix cohérente"],["engagements","Engagements (délais, qualité) décrits précisément"]]],["rse","Engagement responsable",[["rseVerif","Affirmations RSE du site contre-contrôlées (sources, chiffres)"]]],["process","Process et signaux",[["delais","Délais respectés après accord de principe"],["reponses","Réponses aux questions du protocole reçues par écrit"]]]];
const FD_QUEST=["Sincérité financière : « Le dernier exercice publié est de [résultat] : quel est le plan de correction, et le budget de la mission est-il déjà validé et provisionné ? »",
"Dettes sociales : « Avez-vous bénéficié d'un plan de règlement URSSAF ou fiscal ? »",
"Achats inclusifs : « Quel pourcentage de vos achats passe par des fournisseurs inclusifs (EA, ESAT, ESS) ou des partenaires du territoire ? »",
"Ancrage territorial : « Quels sont vos trois principaux partenaires économiques sur le bassin d'emploi local, et depuis combien de temps ? »",
"Turnover : « Sur les 24 derniers mois, combien de départs volontaires sur les postes concernés, et pour quelles raisons principales ? »",
"Question spécifique au dossier : « [à adapter] »"].join("\n");
function crmFdNorm(e){if(!e)return e;const d=e.fdiag=e.fdiag||{};
 d.offre=String(d.offre||"");d.capa=+d.capa||0;d.fin=d.fin||null;d.finLoading=false;
 d.sante=String(d.sante||"");d.avis=String(d.avis||"");d.turnover=String(d.turnover||"");d.rseVerif=String(d.rseVerif||"");d.questions=String(d.questions||"");
 d.verif=d.verif||{};FD_VERIF.forEach(function(g){g[2].forEach(function(v){if(typeof d.verif[v[0]]!=="boolean")d.verif[v[0]]=false;});});
 d.synt=Object.assign({rassurants:"",vigilances:"",reco:""},d.synt||{});
 d.rse=Object.assign({certEnv:false,circulaire:false,ges:false,achats:false,note:""},d.rse||{});return e;}
function crmFdScore(e){const d=(e&&e.fdiag)||{};const r=d.rse||{};const v=d.verif||{};
 let pts=0;
 const last=(d.fin&&Array.isArray(d.fin.annees)&&d.fin.annees.length)?d.fin.annees[0]:null;
 if(last&&last.resK<0)pts++;
 if([r.certEnv,r.circulaire,r.ges,r.achats].filter(Boolean).length<2)pts++;
 const tot=FD_VERIF.reduce(function(a,g){return a+g[2].length;},0);
 const ok=FD_VERIF.reduce(function(a,g){return a+g[2].filter(function(x){return v[x[0]];}).length;},0);
 if(ok<Math.ceil(tot/2))pts++;
 const niveau=pts===0?"faible":(pts<=2?"moyen":"eleve");
 return {niveau,ok,tot,
  verdict:niveau==="faible"?"risque faible, à confirmer sur le terrain":(niveau==="moyen"?"risque moyen, à documenter avant engagement":"risque élevé, conditionner tout engagement"),
  cls:niveau==="faible"?"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":(niveau==="moyen"?"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200":"bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300")};}
function crmFdInit(e){crmFdNorm(e);const d=e.fdiag;const st=(e.analyse&&e.analyse.struct)||{};
 if(!d.offreInit){d.offreInit=true;
  if(!d.offre&&st.offreSousTraitance)d.offre=String(st.offreSousTraitance).slice(0,400);}
 if(!d.questInit){d.questInit=true;if(!d.questions)d.questions=FD_QUEST;}
 if(!d.rseInit){d.rseInit=true;
  const synth=String((e.analyse&&e.analyse.synthese)||"");const det=String((e.cert||"")+" "+synth);
  d.rse.certEnv=/iso\s*14|iso\s*50|label|bio|imprim.vert|pefc|fsc/i.test(det);
  d.rse.circulaire=/réemploi|réutilis|valoris|recycl|mati[eè]re premi[eè]re secondaire/i.test(synth);
  d.rse.ges=/ges|carbone|transition écologique|décarbon/i.test(synth);
  d.rse.achats=/circuits? courts?|locaux?|achats responsables|ancrage territorial/i.test(synth);
  if([d.rse.certEnv,d.rse.circulaire,d.rse.ges,d.rse.achats].filter(Boolean).length&&!d.rse.note)d.rse.note=fourRseText({nom:e.nom,rse:d.rse});}
 return d;}
function crmFdOffreGen(){const e=S.crm.edit;if(!e)return;crmFdNorm(e);const st=(e.analyse&&e.analyse.struct)||{};
 e.fdiag.offre=String(st.offreSousTraitance||"").slice(0,400);render();}
function crmFdRseAuto(){const e=S.crm.edit;if(!e)return;crmFdNorm(e);crmFdInit(e);render();}
function crmFdRseTgl(k){const e=S.crm.edit;if(!e)return;crmFdNorm(e);e.fdiag.rse[k]=!e.fdiag.rse[k];render();}
function crmFdRseGen(){const e=S.crm.edit;if(!e)return;crmFdNorm(e);
 e.fdiag.rse.note=fourRseText({nom:e.nom,rse:e.fdiag.rse});render();}
function crmFdLire(){const e=S.crm.edit;if(!e)return;crmFdNorm(e);
 try{const o=document.getElementById("crmFdOffre");if(o)e.fdiag.offre=o.value;}catch(_){}
 try{const c=document.getElementById("crmFdCapa");if(c)e.fdiag.capa=+String(c.value).replace(/[^0-9.]/g,"")||0;}catch(_){}
 try{const t=document.getElementById("crmFdRseNote");if(t)e.fdiag.rse.note=t.value;}catch(_){}
 try{const s=document.getElementById("crmFdSante");if(s)e.fdiag.sante=s.value;}catch(_){}
 try{const a=document.getElementById("crmFdAvis");if(a)e.fdiag.avis=a.value;}catch(_){}
 try{const u=document.getElementById("crmFdTurnover");if(u)e.fdiag.turnover=u.value;}catch(_){}
 try{const w=document.getElementById("crmFdRseVerif");if(w)e.fdiag.rseVerif=w.value;}catch(_){}
 try{const q=document.getElementById("crmFdQuest");if(q)e.fdiag.questions=q.value;}catch(_){}
 try{const y=document.getElementById("crmFdRassur");if(y)e.fdiag.synt.rassurants=y.value;}catch(_){}
 try{const z=document.getElementById("crmFdVigil");if(z)e.fdiag.synt.vigilances=z.value;}catch(_){}
 try{const c=document.getElementById("crmFdReco");if(c)e.fdiag.synt.reco=c.value;}catch(_){}
 if(e.id)store.set("crmFiches",S.crm.fiches);}
function crmFdVerifTgl(k){const e=S.crm.edit;if(!e)return;crmFdNorm(e);e.fdiag.verif[k]=!e.fdiag.verif[k];if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmFdQuestReset(){const e=S.crm.edit;if(!e)return;crmFdNorm(e);e.fdiag.questions=FD_QUEST;render();}
async function crmFdFin(){const e=S.crm.edit;if(!e||e.fdiag.finLoading)return;crmFdNorm(e);
 const v=String(e.siret||"").replace(/\D/g,"");
 if(v.length!==14&&v.length!==9){e.fdiag.fin=null;render();return;}
 e.fdiag.finLoading=true;render();
 try{const r=await fetch("/api/entreprise?siret="+encodeURIComponent(v),{cache:"no-store"});
  const j=await r.json();const fin=(j&&j.entreprise&&j.entreprise.finances)||{};
  const ks=Object.keys(fin).filter(k=>fin[k]&&fin[k].ca).sort();
  if(!ks.length){e.fdiag.fin=null;}
  else{e.fdiag.fin={src:"api",annees:ks.slice(-3).reverse().map(function(k){return {annee:k,caK:Math.round(fin[k].ca/1000),resK:Math.round((fin[k].resultat_net||0)/1000),marge:(fin[k].resultat_net!=null?Math.round(fin[k].resultat_net/fin[k].ca*1000)/10:null)};})};}
 }catch(err){e.fdiag.fin=null;}
 e.fdiag.finLoading=false;render();
 if(typeof jrn==="function")jrn("diagnostic fournisseur",e.nom||e.siret);}
function crmPistesFourn(e){const txt=String((e.analyse&&e.analyse.synthese)||"");
 if(!txt)return[];
 const re=/produc|fabric|sous-trait|prestation|service|maintenance|logistique|conditionnement|nettoyage|usinage|mécanique|montage|assemblage|recycl|réemploi|réutilisa|valoris|capacité|certifi|qualité|distribution|transport/i;
 return txt.split(/\n+/).map(l=>l.replace(/^[-•*]\s*/,"").replace(/\*\*/g,"").trim()).filter(l=>l.length>25&&l.length<400&&re.test(l)).slice(0,5);}
function fourEffMedian(eff){const m=String(eff||"").toLowerCase();
 if(/non employeur|0 salarié|0 a 2 salarié/.test(m))return 0;
 const nums=(String(eff||"").match(/\d+/g)||[]).map(Number);
 if(!nums.length)return 0;
 if(nums.length===1)return nums[0];
 return Math.round((nums[0]+nums[nums.length-1])/2);}
function fourRseText(e){const r=(e&&e.rse)||{};
 const sig=[];if(r.certEnv)sig.push("une certification ou démarche environnementale déclarée (ISO 14001/50001, label, BIO…)");
 if(r.circulaire)sig.push("une activité circulaire avérée (réemploi, réutilisation, valorisation de ressources)");
 if(r.ges)sig.push("une démarche de réduction d'émissions de GES / de transition écologique");
 if(r.achats)sig.push("des circuits courts et des achats responsables, gages d'ancrage territorial");
 if(!sig.length)return "Aucun signal RSE détecté dans l'analyse stratégique. À compléter après vérification directe auprès de la structure (bilan, certifications en cours, référentiel de sécurité, RGPD).";
 return "Éléments d'argumentaire CSRD (ESRS E5 — ressources en réemploi et réutilisation) : le rapprochement avec "+(e.nom||"cette structure")+" mobilise "+sig.slice(0,-1).join(", ")+(sig.length>1?" et ":"")+sig[sig.length-1]+". Ces ressources relèvent de l'économie circulaire au sens de l'ESRS E5 du client, avec double bénéfice : sécurisation de l'approvisionnement local et ancrage territorial. Points à vérifier avant contractualisation (validation humaine requise) : périmètre réel des certifications citées, preuve des flux (traçabilité), conformité RGPD et sous-traitance éventuelle.";}
function fourRseTgl(k){const e=S.fourn.edit;if(!e||!e.rse)return;e.rse[k]=!e.rse[k];render();}
function fourRseGen(){const e=S.fourn.edit;if(!e)return;e.rse=e.rse||{};e.rse.note=fourRseText(e);render();}
function fourNorm(f){if(!f)return f;f.competTech=f.competTech||[];f.competTrans=f.competTrans||[];f.pistes=f.pistes||[];
 f.metiers=f.metiers||[];f.metiersSupport=f.metiersSupport||[];f.offre=f.offre||"";f.clientele=f.clientele||"";f.marques=f.marques||"";f.site=f.site||"";
 f.fin=f.fin||null;f.finLoading=false;f.rse=Object.assign({certEnv:false,circulaire:false,ges:false,achats:false,note:""},f.rse||{});return f;}
async function fourFinanceCharger(){const e=S.fourn.edit;if(!e||e.finLoading)return;
 const v=String(e.siret||"").replace(/\D/g,"");
 if(v.length!==14&&v.length!==9){if(!e.fin)e.fin=null;return;}
 e.finLoading=true;render();
 try{const r=await fetch("/api/entreprise?siret="+encodeURIComponent(v),{cache:"no-store"});
  const j=await r.json();
  const fin=(j&&j.entreprise&&j.entreprise.finances)||{};
  const ks=Object.keys(fin).filter(k=>fin[k]&&fin[k].ca).sort();
  if(!ks.length){e.fin=null;}
  else{const a=ks[ks.length-1],p=ks.length>1?ks[ks.length-2]:null;
   const caK=Math.round(fin[a].ca/1000),resK=Math.round((fin[a].resultat_net||0)/1000);
   const o={annee:a,caK,resK,src:"api"};
   if(fin[a].resultat_net!=null)o.marge=Math.round(fin[a].resultat_net/fin[a].ca*1000)/10;
   if(p){o.annee2=p;o.ca2K=Math.round(fin[p].ca/1000);o.dyn=Math.round((fin[a].ca-fin[p].ca)/fin[p].ca*1000)/10;}
   e.fin=o;}
 }catch(err){e.fin=null;}
 e.finLoading=false;render();}
async function iaConfigFetch(){
 // Clé IA du serveur maison, éventuellement protégée par code (X-Be-Code).
 // Le code est demandé une fois puis retenu dans ce navigateur.
 let r=await fetch("/ia-config",{cache:"no-store"});
 if(r.status!==403)return r.ok?r.json():null;
 let codeMemo="";
 try{codeMemo=(localStorage.getItem("be3-iacode")||"").trim();}catch(_){}
 if(codeMemo){
  r=await fetch("/ia-config",{cache:"no-store",headers:{"X-Be-Code":codeMemo}});
  if(r.ok)return r.json();
 }
 for(let essai=0;essai<2&&!r.ok;essai++){
  const saisie=(prompt("Clé IA protégée — entrez le code d'accès du serveur Be-apps (demandé une seule fois par navigateur) :")||"").trim();
  if(!saisie)return null;
  r=await fetch("/ia-config",{cache:"no-store",headers:{"X-Be-Code":saisie}});
  if(r.ok){try{localStorage.setItem("be3-iacode",saisie);}catch(_){}}
  else if(r.status===403){alert("Code d'accès erroné.");}
 }
 return r.ok?r.json():null;}
async function crmCfgIA(){
 let cfg=null;try{cfg=await iaConfigFetch();}catch(_){}
 try{const k=read("iaCle");if(k){S.iaCle=k;store.set("iaCle",k);}}catch(_){}
 if(S.iaCle)return {key:S.iaCle,provider:(cfg&&cfg.provider)||"mistral",endpoint:(cfg&&cfg.endpoint)||"",model:(cfg&&cfg.model)||"mistral-medium-latest"};
 return cfg;}
async function crmAnalyseStruct(e){
 const txt=String((e.analyse&&e.analyse.synthese)||"").trim();
 if(!txt)return;
 if(!e.analyse.struct)e.analyse.struct=null;
 e.analyse.structErr="";
 let cfg=null;try{cfg=await crmCfgIA();}catch(_){}
 if(!(cfg&&cfg.key)){e.analyse.structErr="Lecture structurée (métiers, sous-traitance, clientèle, marques, éléments capitalistiques) : nécessite la clé IA (ia-cle.json du serveur).";return;}
 try{
  const prov=(cfg.provider==="custom"&&cfg.endpoint)?cfg.endpoint:"https://api.mistral.ai/v1/chat/completions";
  const ficheCtx="Entreprise : "+(e.nom||"?")+(e.siret?" — SIRET "+e.siret:"")+(e.ape?" — code NAF "+e.ape:"")+(e.apeLib?" ("+e.apeLib+")":"")+(e.effectif?" — effectif : tranche INSEE "+e.effectif+" (1=1-2, 2=3-5, 3=6-9, 4=10-19, 5=20-49, 6=50-99, 7=100-199, 8=200-249, 9=250 et plus)":"")+(e.commune?" — commune : "+e.commune:"")+((e.etabsTotal>1)?" — "+e.etabsTotal+" établissements actifs":"");
  const r=await fetch(prov,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+cfg.key},
   body:JSON.stringify({model:cfg.model||"mistral-medium-latest",temperature:0.2,messages:[
    {role:"system",content:"Tu appliques la méthode d'inférence des métiers d'une entreprise pour un CRM BtoB. Pipeline en 5 étapes :\n1. Qualifier l'entité : dirigeant personne morale ou filiale de groupe → support mutualisé chez la holding (supportMutualise=true), restreindre l'inférence aux métiers de production du site ; plusieurs établissements → encadrement de proximité et coordination logistique.\n2. Lire le NAF comme savoir-faire de base, mais s'en méfier : le site corrige le NAF (ex. 28.30Z « machines agricoles » = accessoires TP ; 01.47Z « élevage de volailles » = couvoir). Le site prime sur le NAF en cas de contradiction → siteContreditNaf=true et nafReel = activité réelle.\n3. Grille effectif → structure : 1-2 salariés = dirigeant polyvalent, pas de spécialisation ; 3-9 = cœur de métier + un(e) assistant(e) polyvalent(e), support externalisé ; 10-49 = séparation production/administration, environ 1 poste comptable et 1 commercial ; 50-249 = fonctions support structurées (RH, compta, achats, IT, qualité) ; 250+ = organisation matricielle, inspection du site indispensable.\n4. Ratios sectoriels (grande famille du NAF) : industrie manufacturière 60-70 % production, 15-20 % bureau d'études/méthodes, 15-20 % support ; BTP ~70 % chantier ; commerce/distribution 60-70 % vente/caisse ; services/cabinet 70-80 % consultants ; agriculture 50-70 % production. Convertir en poidsProduction (% estimé de l'effectif en production).\n5. Signaux du site : pages « nos métiers », « recrutement », « l'équipe » = intitulés directs ; diversité de l'offre (production + vente directe, conseil + formation) = populations distinctes ; certifications (ISO 9001 → qualité, soudage qualifié, BIO/Label Rouge → contrôles et audits) ; espace pro/réseau de distribution = équipe commerciale structurée ; fabrication sur mesure = bureau d'études, chargés d'affaires ; newsletter/vidéos = rôle commercial du dirigeant. Biais : le site montre ce que l'entreprise veut montrer ; croiser avec l'effectif (une PME de 12 affichant 15 services révèle des polyvalences, pas 15 métiers).\nConfiance (niveauConfiance parmi eleve, moyen, faible) : contradiction NAF/site = -1 niveau ; 1-9 salariés = élevé par défaut ; 10-49 = moyen-élevé ; 50+ = moyen sans inspection du site ; filiale de groupe = plafonner à moyen ; site absent ou obsolète ou NAF contesté = faible.\nRéponds STRICTEMENT en JSON, sans texte autour : {\"metiers\":[\"métiers cœur de métier déduits, libellés ROME ou intitulés du site, en minuscules, max 8\"],\"metiersSupport\":[\"fonctions support attendues, internes ou externalisées, en minuscules, max 8\"],\"poidsProduction\":<entier 0-100>,\"supportMutualise\":<true|false>,\"niveauConfiance\":\"<eleve|moyen|faible>\",\"segmentCommercial\":\"<segments clientèle identifiés sur le site>\",\"siteContreditNaf\":<true|false>,\"nafReel\":\"<activité réelle si le site recadre le NAF, sinon chaîne vide>\",\"sousTraitance\":\"besoins de sous-traitance repérés, sinon chaîne vide\",\"offreSousTraitance\":\"capacités de sous-traitance offertes, sinon chaîne vide\",\"clientele\":\"types de clients et secteurs servis\",\"marques\":\"marques déposées ou commerciales citées\",\"capitalistique\":\"groupe, actionnariat, filiales, participations, sinon chaîne vide\"}. Uniquement à partir des éléments fournis, rien d'inventé."},
    {role:"user",content:ficheCtx+"\n\nAnalyse stratégique du site :\n"+txt.slice(0,3500)}]})});
  const j=await r.json();const t=String((j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)||"");
  const m=t.match(/\{[\s\S]*\}/);if(!m)throw new Error("réponse illisible");
  const a=JSON.parse(m[0]);
  const conf=String(a.niveauConfiance||"").toLowerCase().trim();
  e.analyse.struct={metiers:(a.metiers||[]).map(x=>String(x).toLowerCase().trim()).filter(Boolean).slice(0,8),
   metiersSupport:(a.metiersSupport||[]).map(x=>String(x).toLowerCase().trim()).filter(Boolean).slice(0,8),
   poidsProduction:Math.max(0,Math.min(100,Math.round(Number(a.poidsProduction)||0))),
   supportMutualise:!!a.supportMutualise,
   niveauConfiance:(conf.indexOf("eleve")>=0)?"eleve":(conf.indexOf("faible")>=0)?"faible":"moyen",
   segmentCommercial:String(a.segmentCommercial||"").trim(),
   siteContreditNaf:!!a.siteContreditNaf,
   nafReel:String(a.nafReel||"").trim(),
   sousTraitance:String(a.sousTraitance||"").trim(),offreSousTraitance:String(a.offreSousTraitance||"").trim(),
   clientele:String(a.clientele||"").trim(),marques:String(a.marques||"").trim(),capitalistique:String(a.capitalistique||"").trim(),
   dateInference:new Date().toISOString()};
 }catch(err){e.analyse.structErr="Lecture structurée IA indisponible : "+String(err&&err.message||err).slice(0,120);}}
async function crmAnalyseStrategique(){const e=S.crm.edit;if(!e||e.stratLoading)return;crmChampsCapture();
 e.stratLoading=true;e.stratMsg="";render();
 try{
  if(!(e.analyse&&e.analyse.synthese)||e.analyse.moteur==="local"){try{await crmSiteAnalyse();}catch(_a){}}
  if(!(e.analyse&&e.analyse.synthese)){e.stratMsg="Analyse du site impossible : vérifiez le champ « Site web » et la clé IA, puis relancez.";e.stratLoading=false;render();return;}
  if(!(e.analyse.struct)&&!e.analyse.structErr){try{await crmAnalyseStruct(e);}catch(_s){}}
  e.stratMsg="Analyse stratégique actualisée (site, synthèse, lecture structurée : métiers, sous-traitance, clientèle, marques, capitalisme).";
 }catch(err){e.stratMsg="Analyse stratégique : "+String(err&&err.message||err).slice(0,120)+".";}
 e.stratLoading=false;if(e.id)store.set("crmFiches",S.crm.fiches);render();}
async function crmFicheCompleter(){const e=S.crm.edit;if(!e||e.complLoading)return;crmChampsCapture();
 e.complLoading=true;e.stratMsg="";render();
 if(!(e.analyse&&e.analyse.synthese)){e.stratMsg="Complément de fiche : lancez d'abord « Analyse stratégique ».";e.complLoading=false;render();return;}
 let regTxt="";
  try{
   const v=String(e.siret||"").replace(/\D/g,"");
   const mr=["creation","effectif","commune","cp"].filter(function(k){return !String(e[k]||"").trim();});
   if(v.length>=9&&mr.length){
    const ent=await fetch("/api/entreprise?siret="+encodeURIComponent(v),{cache:"no-store"}).then(function(r){return r.json();}).catch(function(){return null;});
    const x=(ent&&ent.ok&&ent.entreprise)||null;
    if(x){
     const r2=[];
     if(mr.indexOf("creation")>=0&&x.date_creation){const dc=socleDateFr(x.date_creation);if(dc){e.creation=dc;r2.push("création");}}
     if(mr.indexOf("effectif")>=0&&x.tranche_effectif_salarie){const lb=SOCLE_EFF[x.tranche_effectif_salarie]||"";if(lb){e.effectif=lb;r2.push("effectif");}}
     if(mr.indexOf("commune")>=0&&x.siege&&x.siege.libelle_commune){e.commune=String(x.siege.libelle_commune).slice(0,80);r2.push("commune");}
     if(mr.indexOf("cp")>=0&&x.siege&&x.siege.code_postal){e.cp=String(x.siege.code_postal).slice(0,5);r2.push("code postal");}
     if(r2.length)regTxt="registre public ("+r2.join(", ")+")";
    }
   }
  }catch(_r){}
  const manquants=["tel","portable","contact","cert","apeLib"].filter(function(k){return !String(e[k]||"").trim();});
  let cfg=null;try{cfg=await crmCfgIA();}catch(_){}
  if(!manquants.length){e.stratMsg="Complément de fiche : tous les champs complémentaires sont déjà renseignés."+(regTxt?" Fiche complétée via "+regTxt+".":"");e.complLoading=false;render();return;}
  if(!(cfg&&cfg.key)){e.stratMsg="Complément des champs manquants (téléphone, contact, certifications) : nécessite la clé IA (ia-cle.json du serveur).";e.complLoading=false;render();return;}
 try{
  const pagesTxt=Object.entries(e.sitePages||{}).map(function(kv){const p=kv[1]||{};return String(p.titre||kv[0]||"")+" : "+String(p.texte||"").slice(0,1200);}).join("\n").slice(0,6000);
  const prov=(cfg.provider==="custom"&&cfg.endpoint)?cfg.endpoint:"https://api.mistral.ai/v1/chat/completions";
  const r=await fetch(prov,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+cfg.key},
   body:JSON.stringify({model:cfg.model||"mistral-medium-latest",temperature:0.2,messages:[
    {role:"system",content:"Tu complètes la fiche entreprise d'un CRM BtoB à partir du site web de l'entreprise et de son analyse stratégique (méthode d'inférence des métiers : le site prime sur le NAF, seuls les éléments explicitement affichés comptent). Réponds STRICTEMENT en JSON, sans texte autour : {\"tel\":\"numéro de téléphone fixe affiché (0X XX XX XX XX), sinon vide\",\"portable\":\"numéro mobile affiché, sinon vide\",\"contact\":\"nom et fonction d'un dirigeant ou contact affiché (ex. « Jean Dupont, gérant »), sinon vide\",\"cert\":\"certifications, qualifications, labels mentionnés (ISO 9001, soudage qualifié, BIO, Label Rouge, Qualifiance…), séparés par des virgules, sinon vide\",\"apeLib\":\"libellé de l'activité réelle de l'entreprise en une courte phrase, sinon vide\"}. Rien d'inventé : chaîne vide quand l'information n'apparaît pas dans les éléments fournis."},
    {role:"user",content:"Entreprise : "+(e.nom||"?")+(e.commune?" — "+e.commune:"")+"\n\nPages du site :\n"+pagesTxt+"\n\nAnalyse stratégique :\n"+String(e.analyse.synthese).slice(0,3000)}]})});
  const j=await r.json();const t=String((j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)||"");
  const m=t.match(/\{[\s\S]*\}/);if(!m)throw new Error("réponse illisible");
  const a=JSON.parse(m[0]);const rem=[];
  if(manquants.indexOf("tel")>=0&&!e.tel&&a.tel){e.tel=String(a.tel).trim().slice(0,25);rem.push("téléphone");}
  if(manquants.indexOf("portable")>=0&&!e.portable&&a.portable){e.portable=String(a.portable).trim().slice(0,25);rem.push("portable");}
  if(manquants.indexOf("contact")>=0&&!e.contact&&a.contact){e.contact=String(a.contact).trim().slice(0,120);rem.push("contact");}
  if(manquants.indexOf("cert")>=0&&!e.cert&&a.cert){e.cert=String(a.cert).trim().slice(0,250);rem.push("certifications");}
  if(manquants.indexOf("apeLib")>=0&&!e.apeLib&&a.apeLib){e.apeLib=String(a.apeLib).trim().slice(0,150);rem.push("libellé d'activité");}
  const remAll=rem.concat(regTxt?[regTxt]:[]);
  e.stratMsg=remAll.length?("Fiche complétée ("+remAll.join(", ")+") — vérifiez et validez les valeurs reportées."):("Aucun élément complémentaire trouvé sur le site pour les champs manquants ("+manquants.join(", ")+").");
 }catch(err){e.stratMsg="Complément de fiche indisponible ("+String(err&&err.message||err).slice(0,100)+").";}
 e.complLoading=false;if(e.id)store.set("crmFiches",S.crm.fiches);render();}
async function crmMetierMarche(i){const e=S.crm.edit;const st=(e.analyse&&e.analyse.struct)||{};const metier=(st.metiers||[])[i];
 if(!e||!metier)return;
 const lieu=([e.cp,e.commune].filter(Boolean).join(" "))||e.commune||"Allier";
 e.analyseMarche={loading:true,err:"",metier:metier,res:null};render();
 try{const r=await fetch("/api/be4-demande",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({metier:metier,lieu:lieu+", Allier",rayon:30})});
  const j=await r.json();if(!j||!j.ok)throw new Error((j&&j.erreur)||"analyse indisponible");
  e.analyseMarche={loading:false,err:"",metier:metier,res:j};
 }catch(err){e.analyseMarche={loading:false,err:String(err&&err.message||err).slice(0,140),metier:metier,res:null};}
 if(e.id)store.set("crmFiches",S.crm.fiches);render();}
