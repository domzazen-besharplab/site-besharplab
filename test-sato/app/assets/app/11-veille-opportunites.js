// ----------------------------------------------------------------------------- VEILLE « OPPORTUNITÉS D'ACHAT » (presets Google News RSS, scannés par le serveur 1x/h)
const ACHAT_ABOS=[
 ["AO — appels d'offres & marchés publics (Allier)","\"appel d'offres\" OR \"marché public\" OR \"avis d'appel\" (Allier OR Montluçon OR Moulins OR Vichy)"],
 ["AO — investissements & extensions (Allier)","(investit OR investissement OR extension OR agrandissement OR \"nouveau site\" OR \"nouvelle usine\") entreprise (Allier OR Montluçon OR Moulins OR Vichy)"],
 ["AO — équipement & sous-traitance (Allier)","(\"se dote\" OR \"s'équipe\" OR équipement OR \"sous-traitance\" OR \"prestataire\") (Allier OR Montluçon OR Moulins OR Vichy)"],
 ["AO — achats & fournisseurs (Allier)","(\"service achats\" OR \"directeur des achats\" OR acheteur OR fournisseur OR \"appel à candidatures\") (Allier OR Montluçon OR Moulins OR Vichy)"],
 ["AO — économie circulaire (Allier)","(réemploi OR recyclage OR valorisation OR \"économie circulaire\" OR relocalisation) (Allier OR Montluçon OR Moulins OR Vichy)"],
 ["AO — croissance & commandes (Allier)","(commande OR croissance OR \"chiffre d'affaires\" OR \"nouveau marché\") (Allier OR Montluçon OR Moulins OR Vichy)"]];
function abosAchatPresets(){const existants=(S.abos||[]).map(function(a){return String(a.url||a.q||"");});let n=0;
 ACHAT_ABOS.forEach(function(p,i){const url="https://news.google.com/rss/search?q="+encodeURIComponent(p[1])+"&hl=fr&gl=FR&ceid=FR:fr";
  if(existants.indexOf(url)>=0)return;
  (S.abos=S.abos||[]).push({id:Date.now()+i,type:"rss",nom:p[0],q:"",geo:"",url:url});n++;});
 if(!n){alert("Les abonnements « opportunités d'achat » existent déjà dans votre veille.");return;}
 abosSauver();alert(n+" abonnement(s) « opportunités d'achat » ajoutés : le serveur les scanne toutes les heures pour alimenter les alertes de l'accueil.");}
function veiCharge(silent){return fetch("/api/veille-filtres",{cache:"no-store"}).then(function(r){return r.json();}).then(function(j){if(j){S.veiF={territoire:j.territoire||"",domaine:j.domaine||"",mission:store.get("veiMission","")};if(!silent)render();}}).catch(function(){});}
function veiSauver(){const t=read("veiTerritoire").trim(),dm=read("veiDomaine").trim(),ms=read("veiMission").trim();
 store.set("veiMission",ms);
 fetch("/api/veille-filtres",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({territoire:t,domaine:dm})}).then(function(){S.veiF={territoire:t,domaine:dm,mission:ms};veiCharge();}).catch(function(){alert("Enregistrement impossible : le serveur Be#reuse répond mal.");});}
function hubCrmIndex(){const L=[];
 (S.crm.fiches||[]).forEach(function(f){
  const st=(f.analyse&&f.analyse.struct)||{};const p=[];
  p.push("- "+(f.nom||"?")+(f.commune?(" ("+f.commune+")"):"")+(f.siret?(" SIRET "+f.siret):""));
  if(f.ape)p.push("APE "+f.ape+(f.apeLib?(" "+f.apeLib):""));
  if(f.effectif)p.push("effectif "+f.effectif);
  if(f.site)p.push("site "+f.site);
  if((st.metiers||[]).length)p.push("métiers cœur : "+st.metiers.join(", "));
  if((st.metiersSupport||[]).length)p.push("supports : "+st.metiersSupport.join(", "));
  if(f.rh&&(f.rh.cibles||[]).length)p.push("métiers RH : "+f.rh.cibles.map(function(c){return c.nom||"";}).filter(Boolean).join(", "));
  if(st.offreSousTraitance)p.push("offre sous-traitance : "+String(st.offreSousTraitance).slice(0,120));
  if(st.sousTraitance)p.push("besoin sous-traitance : "+String(st.sousTraitance).slice(0,120));
  L.push(p.join(" · "));});
 return L.join("\n");}
function hubTerritoireIndex(){const L=[];
 const s=(typeof S!=="undefined"&&S.socle)||{};const base=s.base||null;
 L.push("## Annuaire SIRENE (socle local)");
 if(base&&base.length){L.push("Entreprises actives employeuses de l'Allier : "+base.length.toLocaleString("fr-FR")+" (collecte du "+(s.collecte?new Date(s.collecte).toLocaleDateString("fr-FR"):"date inconnue")+")");
  const sec={};base.forEach(function(r){const k=r.sect||"?";sec[k]=(sec[k]||0)+1;});
  const topS=Object.entries(sec).sort(function(a,b){return b[1]-a[1];}).slice(0,8);
  L.push("Sections d'activité dominantes : "+topS.map(function(x){return ((typeof AL_SECTIONS!=="undefined"&&AL_SECTIONS[x[0]])||x[0])+" ("+x[1]+")";}).join(", "));
  const eff={};base.forEach(function(r){const t=r.tranche||"?";const grp=(["01","02","03"].indexOf(t)>=0)?"1 à 9 salariés":((["11","12"].indexOf(t)>=0)?"10 à 49 salariés":((["21","22","31"].indexOf(t)>=0)?"50 à 249 salariés":((["32","41","42","51","52","53"].indexOf(t)>=0)?"250 salariés et plus":"non renseigné")));eff[grp]=(eff[grp]||0)+1;});
  L.push("Tailles : "+Object.entries(eff).map(function(x){return x[0]+" : "+x[1];}).join(", "));
  const com={};base.forEach(function(r){const k=r.commune||"?";com[k]=(com[k]||0)+1;});
  const topC=Object.entries(com).sort(function(a,b){return b[1]-a[1];}).slice(0,10);
  L.push("Communes les plus représentées : "+topC.map(function(x){return x[0]+" ("+x[1]+")";}).join(", "));
 }else L.push("(socle SIRENE non chargé sur cet appareil : ouvrez une fois la page Annuaire des entreprises)");
 const fiches=(S.crm&&S.crm.fiches)||[];
 L.push("");L.push("## Suivi de prospection (CRM)");
 L.push("Fiches suivies : "+fiches.length);
 if(fiches.length){const st={};fiches.forEach(function(f){const k=f.statut||"a_qualifier";st[k]=(st[k]||0)+1;});
  L.push("Statuts : "+Object.entries(st).map(function(x){return x[0]+" : "+x[1];}).join(", "));}
 const rhF=fiches.filter(function(f){return f.rh&&(f.rh.cibles||[]).length;});
 if(rhF.length){const m={};rhF.forEach(function(f){(f.rh.cibles||[]).forEach(function(c){const k=String(c.nom||"").trim();if(k)m[k]=(m[k]||0)+(Number(c.nb)||0);});});
  L.push("Gisement RH (diagnostics) : "+Object.entries(m).sort(function(a,b){return b[1]-a[1];}).slice(0,10).map(function(x){return x[0]+" ("+x[1]+" emplois potentiels)";}).join(", "));}
 const dp=fiches.filter(function(f){return f.dpae&&f.dpae.emb;});
 if(dp.length)L.push("Embauches documentées : "+dp.length+" (dont "+dp.filter(function(f){return !f.dpae.depot;}).length+" sans DPAE déposée)");
 try{const b=(typeof veilleBodaccEtat==="function")?veilleBodaccEtat():null;
  if(b&&b.annonces&&b.annonces.length){const fam={};b.annonces.forEach(function(a){const k=String(a.familleavis_lib||a.typeavis_lib||"Autres");fam[k]=(fam[k]||0)+1;});
   L.push("");L.push("## Veille BODACC");
   L.push("Annonces sur la période de la veille : "+Object.entries(fam).map(function(x){return x[0]+" : "+x[1];}).join(", "));}
 }catch(_){}
 return L.join("\n");}
function hubTerritoireLocal(question){return "# Portrait du territoire (chiffres locaux, sans IA distante)\n\n"+hubTerritoireIndex()+"\n\n---\nPour une synthèse rédigée par le modèle, renseignez une clé API dans l'Assistant IA (l'appel part du navigateur : un blocage CORS du fournisseur est possible, en production l'appel passe par le backend Be#reuse).";}
function hubCrmLocale(question){const idx=hubCrmIndex();
 if(!idx)return "Aucune fiche dans le CRM : créez-en une depuis le Socle SIRENE.";
 const mots=String(question||"").toLowerCase().split(/[^a-zàâçéèêëîïôûùü'-]+/).filter(w=>w.length>3);
 const lignes=idx.split("\n").map(function(l){let s=0;mots.forEach(function(m){if(l.toLowerCase().indexOf(m)>=0)s++;});return [s,l];})
  .filter(x=>x[0]>0).sort(function(a,b){return b[0]-a[0];});
 if(!lignes.length)return "Aucune fiche CRM ne correspond aux mots de votre question (moteur local). Reformulez ou élargissez via le Socle SIRENE.";
 return "Fiches CRM correspondantes (moteur local, mot-clé) :\n\n"+lignes.slice(0,10).map(x=>x[1]).join("\n");}
function hubKeySave(v){S.hub.key=String(v||"");store.set("hubKey",S.hub.key);}
function hubKeyDel(){S.hub.key="";store.set("hubKey","");render();}
async function hubRun(){const h=S.hub;h.provider=read("hubProv")||h.provider;h.model=read("hubModel")||read("hubModelCustom")||h.model;h.url=read("hubUrl");h.key=read("hubKey")||h.key;h.cleMaison=false;h.input=read("hubInput");h.consigne=read("hubConsigne");
 h.err="";const contenu=h.input.trim();
 const local=()=>{h.sortie=h.mode==="analyser"?analyseLocale(h.input):h.mode==="rediger"?redigeLocale(h.consigne||"courrier d'approche dirigeant",h.input):h.mode==="crm"?hubCrmLocale(h.input):(h.mode==="territoire"?hubTerritoireLocal(h.input):coacheLocale(h.consigne+" "+h.input));};
 if(!contenu&&h.mode!=="territoire"){local();render();return;}
 if(h.mode==="territoire"&&!h.key){local();render();return;}
 if(h.mode==="crm"&&!(S.crm.fiches||[]).length){h.sortie="Aucune fiche dans le CRM : créez-en une depuis le Socle SIRENE ou par SIRET, avec l'analyse stratégique (métiers déduits), puis reformulez votre question.";render();return;}
 if(!h.key){local();render();return;}
 const prov=PROVIDERS.find(p=>p[0]===h.provider);const endpoint=prov[0]==="custom"?h.url:prov[2];
 if(!endpoint){h.err="URL de l'API manquante.";local();render();return;}
 h.loading=true;render();
 fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+h.key},
  body:JSON.stringify({model:h.model,messages:[{role:"system",content:SYSTEM_PROMPTS[h.mode]},{role:"user",content:(h.mode==="rediger"?"Livrable demandé : "+(h.consigne||"courrier d'approche dirigeant")+"\n\n":"")+(h.mode==="crm"?("Fiches CRM :\n"+hubCrmIndex()+"\n\nQuestion : "+contenu):(h.mode==="territoire"?("Portrait du territoire :\n"+hubTerritoireIndex()+"\n\nQuestion : "+(contenu||"Décris les éléments socio-économiques du territoire et les perspectives d'action économique locale.")):("Contexte / contenu :\n"+contenu)))}],temperature:h.mode==="rediger"?0.5:0.2})})
 .then(r=>{if(!r.ok)throw new Error("HTTP "+r.status);return r.json();})
 .then(d=>{h.sortie=(d.choices&&d.choices[0]&&d.choices[0].message&&d.choices[0].message.content)||JSON.stringify(d).slice(0,500);h.loading=false;render();})
 .catch(e=>{h.err="L'appel au modèle a échoué ("+String(e.message).slice(0,100)+"). Causes fréquentes : clé invalide ou blocage CORS depuis le navigateur (en production, faire appel via le backend Be#reuse). Passage en moteur local.";local();h.loading=false;render();});}


function storeTaille(){let t=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(LS)===0)t+=(localStorage.getItem(k)||"").length;}}catch(e){}return t;}
function storeViderCache(){const k=LS+"alDossiers";const n=(localStorage.getItem(k)||"").length;try{localStorage.removeItem(k);}catch(e){}if(S.alertes)S.alertes.dossiers=null;alert(n?("Cache BODACC vidé ("+(n/1048576).toFixed(1)+" Mo libérés). Il se rechargera depuis la source à la prochaine consultation."):"Aucun cache BODACC présent.");render();}
function stockEpurer(){
 try{
  let ch=false;
  (S.crm.fiches||[]).forEach(function(f){if(Array.isArray(f.presse)&&f.presse.length>20){f.presse=f.presse.slice(0,20);ch=true;}});
  if(ch)store.set("crmFiches",S.crm.fiches);
  const purge=Date.now()-30*864e5;
  const dd=store.get("alDossiers",[]);
  if(Array.isArray(dd)&&dd.length){
   const ok=dd.filter(function(d){const t=Number(d.jts)||0;const pv=String(d.date||"").match(/^(\d{2})\/(\d{2})\/(\d{4})/);const dt=pv?new Date(+pv[3],+pv[2]-1,+pv[1]).getTime():0;return (!t||t>=purge)&&(!dt||dt>=purge);});
   if(ok.length<dd.length){store.set("alDossiers",ok);if(S.alertes&&S.alertes.dossiers)S.alertes.dossiers=null;console.info("Purge BODACC : "+(dd.length-ok.length)+" dossier(s) de plus de 30 jours retiré(s) du cache local.");}}
 }catch(_){}}
function crmPurgeSansLibelle(){
 try{
  if(store.get("purgeApeLib",false))return;
  store.set("purgeApeLib",true);
  const av=S.crm.fiches||[];const ok=av.filter(function(f){return String((f&&f.apeLib)||"").trim();});
  if(ok.length<av.length){console.info("Purge fiches CRM sans libellé d'activité : "+(av.length-ok.length)+" fiche(s) supprimée(s).");crmDelMark(av.filter(function(f){return ok.indexOf(f)<0;}).map(function(f){return f.id;}));S.crm.fiches=ok;store.set("crmFiches",ok);if(S.crm.edit&&!S.crm.edit.id)S.crm.edit=null;}
 }catch(_){}}
function devSafe(){return (S.devNom||"appareil").trim().replace(/[^A-Za-z0-9_-]/g,"");}
function fourFiltre(arr){if(!Array.isArray(arr))return arr;const xs=store.get("fournExclus",[])||[];if(!xs.length)return arr;
 const xset={};xs.forEach(function(s){xset[s]=1;});
 return arr.filter(function(f){return !xset[String(f.siret||"").replace(/\D/g,"")];});}
function syncPayload(){return {app:"be4",version:3,date:new Date().toISOString(),theme:S.theme,docs:S.docs,geo:S.geo,march:S.march.fiches,fourn:(S.fourn&&S.fourn.fiches)||[],crm:(S.crm&&S.crm.fiches)||[],del:(S.crm&&S.crm.del)||[],journal:(S.journal||[]),agentNom:S.agent||"",perim:S.perim||null};}
function be3Export(){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(syncPayload(),null,2)],{type:"application/json"}));
 a.download="be4-donnees-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(a.href);}
function docsDel(id){S.docs=S.docs.filter(x=>x.id!==id);store.set("docs",S.docs);render();}
function be3Apply(d){if(Array.isArray(d.docs)){S.docs=d.docs;store.set("docs",S.docs);}
 if(d.geo&&d.geo.nom){S.geo=d.geo;store.set("geo",S.geo);}
 if(Array.isArray(d.march)){S.march.fiches=d.march;store.set("missionFiches",S.march.fiches);}
 if(Array.isArray(d.fourn)){S.fourn.fiches=fourFiltre(d.fourn);store.set("fournFiches",S.fourn.fiches);}
 if(Array.isArray(d.crm)){S.crm.fiches=d.crm;crmDelFiltrer();store.set("crmFiches",S.crm.fiches);}
 }
async function be3Pousser(){const dev=devSafe();if(!dev){alert("Donnez un nom d'appareil.");return;}
 try{const r=await fetch("/save?app=be4&dev="+dev,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(syncPayload())});
  const d=await r.json();if(!d.ok)throw 0;
  var st=document.getElementById("syncStat");if(st)st.textContent="Sauvegardé à "+new Date().toLocaleTimeString()+" : donnees/"+d.file;
 }catch(e){var st=document.getElementById("syncStat");if(st)st.textContent="Échec : le serveur du Mac mini est-il lancé ? (nécessite http://<mac>.local:8080)";}}
async function be3Restaurer(){const dev=devSafe();
 try{const r=await fetch("/donnees/be4-"+dev+".json");if(!r.ok)throw 0;const d=await r.json();be3Apply(d);render();
  var st=document.getElementById("syncStat");if(st)st.textContent="Restauré depuis donnees/be4-"+dev+".json ("+(S.march.fiches||[]).length+" mission(s) achat, "+S.docs.length+" pièce(s)).";
 }catch(e){var st=document.getElementById("syncStat");if(st)st.textContent="Aucune sauvegarde réseau trouvée pour « "+dev+" ».";}}
function be3Import(input){const f=input.files&&input.files[0];if(!f)return;const r=new FileReader();
 r.onload=()=>{try{const d=JSON.parse(r.result);if(d.app!=="be3"&&d.app!=="be4")throw new Error("format");be3Apply(d);
  alert("Import réussi : "+(S.march.fiches||[]).length+" mission(s) achat, "+((S.fourn&&S.fourn.fiches)||[]).length+" diagnostic(s) fournisseur, "+S.docs.length+" pièce(s).");render();
 }catch(e){alert("Fichier invalide : un export Be#reuse est attendu.");}};r.readAsText(f);}
/* ---------- fusion-core — code commun, testable ---------- */
function fusionIds(loc, dist, champDate) {
  var m = {}, n = 0;
  (loc || []).forEach(function (x) { if (x && x.id !== undefined && m[x.id] === undefined) m[x.id] = x; });
  (dist || []).forEach(function (x) {
    if (!x || x.id === undefined) return;
    var l = m[x.id];
    if (l === undefined) { m[x.id] = x; n++; return; }
    if (champDate) {
      var dl = l[champDate] || l.timestamp || "", dx = x[champDate] || x.timestamp || "";
      if (dx && (!dl || String(dx) > String(dl))) { m[x.id] = x; n++; }
    }
  });
  var out = Object.keys(m).map(function (k) { return m[k]; });
  if (champDate !== null && (loc || []).length && (dist || []).length) {
    out.sort(function (a, b) { return (Number(a.id) || 0) - (Number(b.id) || 0); });
  }
  return { items: out, n: n };
}
/* ---------- fin fusion-core ---------- */
/* ---------- Be3 : fusion intelligente ---------- */
function be3FusionColl(loc,dist,champ){return fusionIds(loc,dist,champ);}
function be3FusionAppliquer(d){let n=0;const co=function(loc,dist,champ){const r=fusionIds(loc,dist,champ);n+=r.n;return r.items;};
 if(Array.isArray(d.docs)){S.docs=co(S.docs,d.docs,null);store.set("docs",S.docs);}
 if(Array.isArray(d.march)){S.march.fiches=co(S.march.fiches,d.march,"timestamp");store.set("missionFiches",S.march.fiches);}
 if(Array.isArray(d.fourn)){S.fourn.fiches=fourFiltre(co(S.fourn.fiches,d.fourn,"timestamp"));store.set("fournFiches",S.fourn.fiches);}
 if(Array.isArray(d.crm)){S.crm.fiches=co(S.crm.fiches,d.crm,"timestamp");if(Array.isArray(d.del))crmDelMark(d.del);crmDelFiltrer();store.set("crmFiches",S.crm.fiches);}
 if(Array.isArray(d.journal)){const vu={};const j=(S.journal||[]);j.concat(d.journal).forEach(function(e){vu[e.t+"|"+e.action+"|"+e.cible]=e;});S.journal=Object.values(vu).sort(function(a,b){return a.t-b.t;}).slice(-3000);store.set("journal",S.journal);}
 if(d.geo&&d.geo.nom&&(!S.geo||!S.geo.nom)){S.geo=d.geo;store.set("geo",S.geo);}
 return n;}
async function be3Fusion(silencieux){
 if(!/^https?:$/.test(location.protocol)){if(!silencieux)alert("La fusion nécessite l'adresse http du Mac mini.");return;}
 const dev=devSafe();if(!dev){if(!silencieux){alert("Donnez un nom d'appareil (identique sur le Mac mini et l'iPad) puis relancez la fusion.");}return;}
 try{
  const r=await fetch("/donnees/be4-"+dev+".json");if(!r.ok)throw 0;
  const d=await r.json();if(!d||(d.app!=="be3"&&d.app!=="be4"))throw 0;
  const n=be3FusionAppliquer(d);render();
  fetch("/save?app=be4&dev="+dev,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(syncPayload())}).catch(function(){});
  if(!silencieux){const st=document.getElementById("syncStat");if(st)st.textContent="Fusion réussie : "+n+" élément(s) récupéré(s) du Mac mini, rien n'a été écrasé.";}
 }catch(e){if(!silencieux){const st=document.getElementById("syncStat");if(st)st.textContent="Aucune sauvegarde réseau à fusionner pour « "+dev+" » (faites d'abord une sauvegarde depuis l'autre appareil).";}}}
/* ---------- fin Be3 ---------- */
/* Sauvegarde automatique (régulière + à la fermeture) : gérée par le module
   partagé assets/autosave.js, initialisé dans index.html (app "be4"). */

