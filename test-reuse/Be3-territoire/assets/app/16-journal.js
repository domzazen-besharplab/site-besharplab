"use strict";
// ----------------------------------------------------------------------------- 16 — AGENT, PÉRIMÈTRE EFFECTIF, JOURNAL D'USAGE, RESTITUTION PILOTE, RÉ-QUALIFICATION, PREMIERS PAS
/* Spécifications P1-1, P1-2, P2-3, P2-4, P3-5, P3-6 (canvas be3-adaptation-basile-diane).
   Règles : rien d'inventé, validation humaine, persistance immédiate, tolérant aux modules voisins
   (chargement interrompu) : chaque fonction appelée depuis un autre module est protégée par typeof côté appelant. */

/* ---------- P1-2 : identité de l'agent ---------- */
function agentNom(){return String((S.agent)||"").trim();}
function agentSet(v){S.agent=String(v||"").trim().slice(0,40);store.set("agentNom",S.agent);render();}

/* ---------- P1-1 : périmètre effectif ---------- */
function perimConf(){const p=S.perim||{};return {min:(p.min!=null?p.min:3),max:(p.max!=null?p.max:250),fraicheur:(p.fraicheur!=null?p.fraicheur:6)};}
function perimSet(k,v){const p=perimConf();const n=parseInt(String(v).replace(/\D/g,"")||"0",10);
 if(k==="min"){p.min=Math.max(0,Math.min(500,n));p.max=Math.max(p.min,p.max);}
 if(k==="max"){p.max=Math.max(1,Math.min(5000,n));p.min=Math.min(p.min,p.max);}
 if(k==="fraicheur"){p.fraicheur=Math.max(1,Math.min(36,n));}
 S.perim=p;store.set("perimConf",p);render();}
/* Médiane d'effectif : e.effectif du CRM est un CODE DE TRANCHE INSEE (00, 01, 02, 03, 11, 12, 21, 22…),
   pas un nombre. Cartographie officielle des tranches → valeur médiane. */
function perimEffMedian(eff){
 const m=String(eff||"").trim();
 const code=(m.match(/\b\d{2}\b/)||[])[0]||"";
 const MAP={"00":0,"01":2,"02":4,"03":8,"11":15,"12":35,"21":75,"22":150,"31":225,"32":375,"41":750,"42":1500,"51":3000,"52":7500,"53":10000};
 if(MAP[code]!=null)return MAP[code];
 const nums=(m.match(/\d+/g)||[]).map(Number);
 if(!nums.length)return 0;
 if(nums.length===1)return nums[0];
 return Math.round((nums[0]+nums[nums.length-1])/2);}
function perimAuto(f){const p=perimConf();const eff=perimEffMedian(f&&f.effectif);
 if(eff>0&&eff<p.min)return {temoin:false,motif:"effectif estimé "+eff+" < seuil "+p.min};
 if(eff>=p.max)return {temoin:false,motif:"effectif estimé "+eff+" ≥ borne de prospection "+p.max};
 if(eff===0)return {temoin:false,motif:"effectif inconnu ou non employeur — à trancher à la main"};
 return {temoin:true,motif:"effectif estimé "+eff+" salariés, dans le périmètre "+p.min+"-"+p.max};}
/* Statut final : f.pForce (true/false) = forçage humain explicite (EA, ESAT, IAE, artisan ciblé…) ;
   absent → calcul automatique. */
function fichePerim(f){if(f&&f.pForce===true)return true;if(f&&f.pForce===false)return false;return perimAuto(f).temoin;}
function crmPerimTgl(id){const f=(S.crm.fiches||[]).find(x=>x.id===id);if(!f)return;
 const auto=perimAuto(f).temoin;
 if(f.pForce==null){f.pForce=!auto;f.pMotif="forçage manuel ("+(f.pForce?"dans":"hors")+" périmètre)";}
 else{f.pForce=null;f.pMotif="";}
 store.set("crmFiches",S.crm.fiches);render();}
function crmPerimFiltre(v){S.crm.perimF=v||"tous";render();}
/* Rafraîchit le statut automatique des fiches non forcées (sans toucher aux forçages). */
function perimRecalcul(){let n=0;(S.crm.fiches||[]).forEach(function(f){if(f.pForce==null){const a=perimAuto(f);if(a.temoin!==f.pTemoin){f.pTemoin=a.temoin;f.pMotif=a.motif;n++;}}else{f.pTemoin=f.pForce;}});if(n)store.set("crmFiches",S.crm.fiches);}

/* ---------- P2-3 : journal d'usage (preuve de pilote) ---------- */
function jrn(action,cible){
 try{
  const j=S.journal||(S.journal=[]);
  j.push({t:Date.now(),date:new Date().toISOString().slice(0,10),agent:agentNom()||"non renseigné",action:String(action||"").slice(0,40),cible:String(cible||"").slice(0,80)});
  /* Rotation : 6 mois et plafond 3000 entrées */
  const limite=Date.now()-182*86400000;
  while(j.length&&j[0].t<limite)j.shift();
  if(j.length>3000)j.splice(0,j.length-3000);
  store.set("journal",j);
 }catch(_){}}
function jrnBlocage(){const v=read("jrnBlocage").trim();if(!v){alert("Décrivez le blocage ou la demande (une ligne suffit) : c'est la matière de la restitution pilote.");return;}
 jrn("blocage/demande",v);
 const el=document.getElementById("jrnBlocage");if(el)el.value="";
 alert("Noté dans le journal d'usage. Merci : chaque blocage corrigé sera rappelé à la structure (« vous l'avez demandé, c'est fait »).");render();}
function jrnSemaine(t){const d=new Date(t);const j=new Date(d.getFullYear(),0,1);return d.getFullYear()+"-S"+String(Math.ceil(((d-j)/86400000+j.getDay()+1)/7)).padStart(2,"0");}
function vJournal(){const j=S.journal||[];const conf=perimConf();
 const parAction={};j.forEach(function(e){parAction[e.action]=(parAction[e.action]||0)+1;});
 const parAgent={};j.forEach(function(e){parAgent[e.agent]=(parAgent[e.agent]||0)+1;});
 const derniers=j.slice(-50).reverse();
 const box=(l,v)=>`<div class="flex items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 dark:border-stone-700"><span class="text-sm text-stone-600 dark:text-stone-300">${l}</span>${badge(String(v),"font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200")}</div>`;
 return `<div class="space-y-6">
  <div><h1 class="text-2xl font-bold">Journal d'usage</h1><p class="mt-2 max-w-3xl text-sm text-stone-600 dark:text-stone-300">Preuve de pilote : chaque geste est tracé automatiquement (fiches, collectes, analyses, diagnostics, exports), avec l'agent qui l'a fait. Les blocages et demandes se notent ici à la main. Rien ne sort de l'outil sans export explicite.</p></div>
  <div>${card("Qui a fait quoi","Compteurs depuis 6 mois (rotation automatique au-delà).",
   `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0.5rem">${box("Gestes journalisés",j.length)}${box("Agents identifiés",Object.keys(parAgent).length)}${box("Fiches créées",parAction["fiche"]||0)}${box("Collectes publiques",parAction["collecte"]||0)}${box("Analyses stratégiques",parAction["analyse"]||0)}${box("Diagnostics fournisseur",parAction["diagnostic fournisseur"]||0)}${box("Actions de prospection",parAction["action prospection"]||0)}${box("Exports",parAction["export"]||0)}</div>`)}</div>
  <div>${card("Noter un blocage ou une demande","Ce que la structure teste demande ou attends — la matière de la correction rapide et de la restitution.",
   `<div class="space-y-2">${field("jrnBlocage","Blocage / demande (une ligne)","")}
   <div>${btn("Consigner","jrnBlocage()")}</div>
   <ul class="mt-2 space-y-1 text-xs text-stone-600 dark:text-stone-300">${j.slice(-12).reverse().filter(e=>e.action==="blocage/demande").map(e=>`<li>▪ ${esc(e.date)} : ${esc(e.cible)}</li>`).join("")||"<li class='text-stone-400'>Aucun blocage noté pour l'instant.</li>"}</ul>`)}</div>
  <div>${card("Derniers gestes (50 max)","Traçabilité brute, par agent.",
   `<div class="max-h-96 overflow-auto rounded-xl border border-stone-200 dark:border-stone-700"><table class="w-full text-xs"><thead class="bg-stone-100 text-left uppercase tracking-wide text-stone-500 dark:bg-stone-700"><tr><th class="px-3 py-2">Date</th><th class="px-3 py-2">Agent</th><th class="px-3 py-2">Geste</th><th class="px-3 py-2">Cible</th></tr></thead><tbody>${derniers.map(e=>`<tr class="border-t border-stone-100 dark:border-stone-700"><td class="px-3 py-1.5">${esc(e.date)}</td><td class="px-3 py-1.5">${esc(e.agent)}</td><td class="px-3 py-1.5">${esc(e.action)}</td><td class="px-3 py-1.5">${esc(e.cible)}</td></tr>`).join("")}</tbody></table></div>`)}</div>
  <div>${card("Restitution du pilote (P2-4)","Rapport d'usage en un clic : chiffres, baromètre, cas d'usage choisis à la main. Rien n'est rempli automatiquement.",
   `<p class="text-xs text-stone-500 dark:text-stone-400">Sélectionnez d'abord 1 à 3 fiches CRM exemplaires (champ ci-dessous, numéros internes ou noms séparés par « ; ») : elles figureront comme cas d'usage, relus et validés par vous avant impression.</p>
   <div class="mt-2">${field("piloteCas","Fiches exemplaires (noms séparés par ; )","")}</div>
   <div class="mt-3">${btn("Générer le rapport de pilote","piloteExport()")}</div>`)}</div>
 </div>`;}

/* ---------- P2-4 : export rapport de pilote ---------- */
function piloteExport(){
 const j=S.journal||[];const conf=perimConf();
 const fiches=S.crm.fiches||[];
 const n=k=>j.filter(e=>e.action===k).length;
 const cas=read("piloteCas").split(";").map(s=>s.trim()).filter(Boolean).slice(0,3)
  .map(nom=>fiches.find(f=>String(f.nom||"").toLowerCase().indexOf(nom.toLowerCase())>=0)||null)
  .filter(Boolean);
 const repSt=k=>fiches.filter(f=>(f.statut||"a_qualifier")===k).length;
 const li=(t,v)=>`<li><b>${t}</b> : ${v}</li>`;
 const html="<!DOCTYPE html><html lang='fr'><head><meta charset='utf-8'><title>Rapport de pilote — be-apps</title><style>"+
  "body{font-family:Georgia,'Times New Roman',serif;max-width:780px;margin:24px auto;padding:0 16px;color:#1c1917;line-height:1.55}"+
  "h1{font-size:22px;margin:0 0 4px}h4{margin:18px 0 6px;text-transform:uppercase;letter-spacing:.05em;font-size:11px;color:#78716c}"+
  "ul{margin:6px 0;padding-left:20px}li{margin:2px 0}table{width:100%;border-collapse:collapse;font-size:13px}td,th{border:1px solid #e7e5e4;padding:4px 8px;text-align:left}"+
  "footer{margin-top:28px;font-size:10px;color:#a8a29e;border-top:1px solid #e7e5e4;padding-top:8px}"+
  "</style></head><body>"+
  "<h1>Rapport de pilote — outil Be#reuse (territoire)</h1>"+
  "<p class='meta' style='font-size:12px;color:#78716c'>Généré le "+new Date().toLocaleDateString("fr-FR")+" — période couverte par le journal : 6 mois glissants. Les chiffres proviennent de l'outil ; chaque cas d'usage a été relu et validé par l'équipe avant restitution.</p>"+
  "<h4>Usage de l'outil</h4><ul>"+
  li("Gestes journalisés",j.length)+
  li("Fiches entreprises créées",n("fiche"))+
  li("Collectes publiques lancées",n("collecte"))+
  li("Analyses stratégiques de sites",n("analyse"))+
  li("Diagnostics fournisseurs",n("diagnostic fournisseur"))+
  li("Actions de prospection consignées",n("action prospection"))+
  li("Exports produits",n("export"))+
  "</ul>"+
  "<h4>File de prospection ("+fiches.length+" fiche(s))</h4><ul>"+
  [["Importé",repSt("importe")],["À qualifier",repSt("a_qualifier")],["À contacter",repSt("a_contacter")],["En cours",repSt("en_cours")],["Mission ouverte",repSt("mission")],["Sans suite",repSt("sans_suite")]].map(x=>li(x[0],x[1])).join("")+
  "</ul>"+
  (cas.length?"<h4>Cas d'usage (extraits validés par l'équipe)</h4><ul>"+cas.map(f=>li(esc(f.nom||"?")+(f.commune?" ("+esc(f.commune)+")":""),(f.statut?("étape : "+esc((CRM_STATUTS.find(x=>x[0]===f.statut)||[0,f.statut])[1])+"; "):"")+((f.touches||[]).length+" action(s) consignée(s)"))).join("")+"</ul>":"<h4>Cas d'usage</h4><p>Aucun cas d'usage sélectionné : à compléter avant restitution.</p>")+
  "<h4>Blocages et demandes de la structure</h4><ul>"+
  (j.filter(e=>e.action==="blocage/demande").slice(-10).map(e=>"<li>"+esc(e.date)+" : "+esc(e.cible)+"</li>").join("")||"<li>Aucun blocage noté pendant la période.</li>")+
  "</ul>"+
  "<footer>Be#reuse — rapport de pilote. Chiffres issus du journal d'usage local ; aucune donnée nominative de tierce personne ne figure dans ce document sans validation humaine. La confrontation terrain reste la règle.</footer>"+
  "</body></html>";
 if(typeof jrn==="function")jrn("export","rapport de pilote");
 const w=window.open("","_blank");
 if(!w){alert("Autorisez les fenêtres surgissantes pour imprimer le rapport.");return;}
 w.document.open();w.document.write(html);w.document.close();
 setTimeout(function(){try{w.focus();w.print();}catch(_){}},400);}

/* ---------- P3-5 : ré-qualification planifiée ---------- */
function ficheMajSet(f){f.maj=new Date().toISOString();}
function ficheFraicheMois(f){const ref=f&&f.maj?Date.parse(f.maj):(f&&f.timestamp?Date.parse(f.timestamp):NaN);
 if(isNaN(ref))return 999;
 return Math.floor((Date.now()-ref)/(30.44*86400000));}
function crmARequalifier(){const conf=perimConf();return (S.crm.fiches||[]).filter(function(f){return ficheFraicheMois(f)>=conf.fraicheur;}).sort(function(a,b){return ficheFraicheMois(b)-ficheFraicheMois(a);});}
function crmRequal(id){const f=(S.crm.fiches||[]).find(x=>x.id===id);if(!f)return;
 S.crm.edit=f;f.err="";
 jrn("collecte","ré-qualification "+(f.nom||f.siret));
 if(typeof crmActualiser==="function"){crmActualiser();}
 else{alert("Ouvrez la fiche puis « Tout actualiser » pour relancer la collecte publique.");}}

/* ---------- P3-6 : premiers pas + réglages du territoire ---------- */
function premPasCarte(){const etapes=[
 ["1","Se déclarer agent","« Réglages du territoire » : votre nom (chaque geste est tracé à votre nom dans le journal), périmètre d'effectifs cible et fraîcheur des fiches.","home"],
 ["2","Créer une fiche","Onglet CRM : collez un SIRET (14 chiffres) puis « Rechercher » et « Créer et pré-remplir ». Les sources publiques consolident la fiche.","crm"],
 ["3","Lancer l'analyse stratégique","Sur la fiche, « Analyse du site » : métiers déduits, lecture structurée. Validation humaine à chaque lecture.","crm"],
 ["4","Consigner les actions","Chaque appel, courriel, rencontre se trace dans la fiche : c'est la mémoire du dossier et la preuve du pilote.","crm"],
 ["5","Instruire le fournisseur","Depuis la fiche CRM, « Ouvrir un diagnostic fournisseur » : protocole de sincérité (santé, réputation, offre, RSE contre-contrôlée).","crm"],
 ["6","Noter les blocages, générer la restitution","Onglet Journal : chaque blocage ou demande se consigne à la main ; en fin de pilote, « Générer le rapport de pilote » produit la restitution en un clic.","journal"]];
 return card("Premiers pas","Six gestes suffisent pour être autonome — disparaît après « Je maîtrise ».",
  `<ol class="space-y-1 text-sm text-stone-700 dark:text-stone-200">${etapes.map(e=>`<li><b>${e[0]}.</b> ${e[1]} — <span class="text-xs text-stone-500 dark:text-stone-400">${e[2]}</span> <button onclick="go('${e[3]}')" class="text-xs underline">aller</button></li>`).join("")}</ol>
  <div class="mt-3">${btn("Je maîtrise — ne plus afficher","premPasMasquer()")}</div>`);}
function premPasMasquer(){S.premPas=true;store.set("premPas",true);render();}
function reglagesCarte(){const conf=perimConf();
 return card("Réglages du territoire","Agent, périmètre d'effectif et fraîcheur des fiches (critères de l'offre pilote).",
  `<div class="grid gap-3 sm:grid-cols-2">
   <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Votre nom d'agent (traçabilité des gestes)</span>
   <input id="agentNomInput" value="${esc(agentNom())}" placeholder="Prénom Nom" onchange="agentSet(this.value)" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>
   <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Périmètre : effectif minimum (salariés)</span>
   <input type="number" min="0" value="${conf.min}" onchange="perimSet('min',this.value)" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>
   <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Périmètre : borne haute de prospection (salariés)</span>
   <input type="number" min="1" value="${conf.max}" onchange="perimSet('max',this.value)" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>
   <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Fraîcheur des fiches (mois avant « à ré-qualifier »)</span>
   <input type="number" min="1" value="${conf.fraicheur}" onchange="perimSet('fraicheur',this.value)" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>
  </div>
  <p class="mt-2 text-xs text-stone-500 dark:text-stone-400">Sous le seuil minimum : fiches hors périmètre par défaut (le forçage manuel reste possible sur chaque fiche — structures inclusives, artisans ciblés). La répartition des tranches INSEE suit la cartographie officielle.</p>`);}

/* Recalcul au chargement (bornes changées = statuts recalculés, forçages préservés) */
perimRecalcul();
jrn("session","ouverture de l'application");
