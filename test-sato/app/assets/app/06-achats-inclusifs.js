// ----------------------------------------------------------------------------- ACHATS INCLUSIFS (Marché de l'inclusion)
const INCL_NOMS={EI:"Entreprise d'insertion",AI:"Association intermédiaire",ACI:"Atelier chantier d'insertion",ETTI:"ETT d'insertion",EA:"Entreprise adaptée",EATT:"EA de travail temporaire",ESAT:"ESAT"};

// ----------------------------------------------------------------------------- DIAGNOSTIC FOURNISSEUR
const COMPET=[["usinage","Usinage / mécanique générale",["mecanique","industrie"]],["soudure","Soudure / chaudronnerie",["mecanique","industrie"]],["montage","Montage / assemblage",["industrie","logistique"]],["elec","Électricité / câblage",["industrie","btp"]],["bat","Bâtiment / second œuvre",["btp"]],["espverts","Espaces verts / paysage",["btp","services"]],["nettoyage","Nettoyage industriel",["services"]],["logistique","Logistique / conditionnement / manutention",["logistique","industrie"]],["repro","Reprographie / impression / mailing",["services"]],["resto","Restauration / traiteur",["services"]],["numerique","Numérique / saisie / support",["services"]],["textile","Textile / blanchisserie",["services","industrie"]],["recup","Récupération / démantèlement / déchets",["industrie","circulaire"]],["admin","Administration / accueil",["services"]]];
const FAM_NOMS={mecanique:"Mécanique",industrie:"Industrie",btp:"Bâtiment / travaux",logistique:"Logistique",services:"Services",circulaire:"Économie circulaire"};
const FAM_TERMS={mecanique:"usinage|mécanique|métal|fonderie|chaudron",industrie:"industriel|usine|production|industrie",btp:"construction|bâtiment|travaux|génie civil",logistique:"logistique|entrepôt|conditionnement|stockage",services:"nettoyage|restauration|propreté|espaces verts|paysage|services",circulaire:"déchet|récupération|démantèlement|recyclage|ferrail"};
function fourSug(e){const rd=(S.src&&S.src.result&&S.src.result!=="inconnu")?S.src.result:null;
 let blob=String(e.nom||"");
 if(rd&&(String(rd.siren||"")===String(e.siret||"").replace(/\s/g,"").slice(0,9)||String(rd.siret||"")===String(e.siret||"").replace(/\s/g,"")))blob+=" "+(rd.nom||"")+" "+(rd.ape||"");
 blob=blob.toLowerCase();const out=[];const APE_TERMS={usinage:["usinage","mécanique"],soudure:["soudure","chaudron","fonderie","forge","métal"],montage:["assemblage","montage"],elec:["électro","électricité"],bat:["bâtiment","construction","travaux","peinture","plâtr"],espverts:["paysage","espaces verts","élagage","jardin"],nettoyage:["nettoyage","propreté"],logistique:["logistique","entrepôt","conditionnement","manutention","stockage","transport"],repro:["imprimerie","impression","reprograph","mailing"],resto:["restauration","traiteur","cantine","cuisine"],numerique:["numérique","informatique","développement","saisie"],textile:["textile","blanchisserie","laverie"],recup:["déchet","récupération","recyclage","démantèlement","ferrail"],admin:["accueil","secrétariat","archivage","courrier"]};
 Object.keys(APE_TERMS).forEach(k=>APE_TERMS[k].forEach(t=>{if(blob.includes(t)&&!out.includes(k))out.push(k);}));
 return out;}
function fourAll(e){const t=e.competTech||[];const r=(e.competTrans||[]).filter(x=>!t.includes(x));return t.concat(r);}
function fourTgl(k,s){const e=S.fourn.edit;const t=s==="t";const arr=t?(e.competTech||[]):(e.competTrans||[]);const v=arr.includes(k)?arr.filter(x=>x!==k):arr.concat([k]);if(t)e.competTech=v;else e.competTrans=v;render();}
function fourLire(){const e=S.fourn.edit;e.nom=read("fourNom")||e.nom;e.siret=read("fourSiret")||e.siret;e.eff=read("fourEff");e.capa=read("fourCapa");e.cert=read("fourCert");e.equip=read("fourEquip");e.act=read("fourAct");e.offre=read("fourOffre");
 e.site=read("fourSite")||e.site;
 if(e.rse){const n=read("fourRseNote");if(n!=null)e.rse.note=n;}
 if(!e.fin&&read("fourFinCa")){const caK=+String(read("fourFinCa")).replace(/[^0-9.]/g,"")||0;const resK=+String(read("fourFinRes")||"0").replace(/[^0-9.\-]/g,"")||0;
  e.fin={annee:read("fourFinAnnee")||String(new Date().getFullYear()-1),caK,resK,src:"manuel"};
  if(caK&&resK)e.fin.marge=Math.round(resK/caK*1000)/10;}
 // capacité : garde la valeur saisie meme si le champ est vide (0 par defaut)
 if(e.capa==="")e.capa=0;else e.capa=+String(e.capa).replace(/[^0-9.]/g,"")||0;
 if(!e.competTech)e.competTech=[];if(!e.competTrans)e.competTrans=[];
 if(e.siret&&!(e.competTech.length+e.competTrans.length))e.competTech=fourSug(e);}
function fourEvaluer(){const e=S.fourn.edit;
 const etp=parseInt(String(e.eff||"").replace(/\D/g,""))||0;
 const eq=(e.equip||"").split(",").map(x=>x.trim()).filter(Boolean).length;
 const capa=Math.min(5,(etp>=10?2:etp>=3?1:0)+((+e.capa||0)/100)*1.5+Math.min(1.5,eq*0.5));
 const tot=+capa.toFixed(1);
 return {capa:tot,tot,
  verdict:tot<2?"à structurer":tot<3.5?"prêt à ouvrir":"à lancer d'urgence"};}
function fourSauver(){fourLire();const sc=fourEvaluer();const e=S.fourn.edit;
 const rec={id:Date.now(),nom:e.nom,siret:e.siret,lieu:e.lieu,eff:e.eff,capa:e.capa,compet:fourAll(e).slice(),cert:e.cert,equip:e.equip,act:e.act||"",pistes:(e.pistes||[]).slice(),score:sc,timestamp:new Date().toISOString(),
  site:e.site||"",metiers:(e.metiers||[]).slice(),metiersSupport:(e.metiersSupport||[]).slice(),offre:e.offre||"",clientele:e.clientele||"",marques:e.marques||"",
  fin:e.fin||null,rse:e.rse||null};
 const v=String(e.siret||"").replace(/\D/g,"");const i=v?S.fourn.fiches.findIndex(function(x){return String(x.siret||"").replace(/\D/g,"")===v;}):-1;
 if(i>=0){rec.id=S.fourn.fiches[i].id;S.fourn.fiches[i]=rec;}else S.fourn.fiches.push(rec);
 store.set("fournFiches",S.fourn.fiches);S.fourn.edit=null;render();}
function fourNouveau(){const e={nom:"",siret:"",lieu:"",eff:"",capa:0,cert:"",equip:"",act:"",site:"",metiers:[],metiersSupport:[],offre:"",clientele:"",marques:"",fin:null,finLoading:false,rse:{certEnv:false,circulaire:false,ges:false,achats:false,note:""}};
 e.competTech=[];e.competTrans=[];S.fourn.edit=e;render();}
function fourAnnuler(){S.fourn.edit=null;render();}
function fourSup(id){S.fourn.fiches=S.fourn.fiches.filter(f=>f.id!==id);store.set("fournFiches",S.fourn.fiches);render();}
function vFourn(){const st=S.fourn,e=st.edit,sc=e?fourEvaluer():null;
 return `<div class="space-y-6">
  <div><h1 class="text-2xl font-bold">Diagnostic fournisseur</h1>
   <p class="mt-1 max-w-3xl text-sm text-stone-600 dark:text-stone-300">Évaluer la capacité d'un fournisseur inclusif (IAE / EA / ESAT) ou d'une entreprise du territoire à s'ouvrir à d'autres marchés, compte tenu de ses moyens de production et de ses compétences transférables. Règles transparentes : le verdict aide la décision, il ne la remplace pas (validation humaine).</p></div>
  ${!e?`<div>
    <div>${btn("Nouveau diagnostic","fourNouveau()")}</div>
    ${(st.fiches||[]).length?`<div class="mt-4 overflow-hidden rounded-xl border border-stone-200 dark:border-stone-700"><table class="w-full text-sm"><thead class="bg-stone-100 text-left text-xs uppercase tracking-wide text-stone-500 dark:bg-stone-700"><tr><th class="px-3 py-2">Structure</th><th class="px-3 py-2">Verdict</th><th class="px-3 py-2 w-20">Score</th><th class="px-3 py-2 w-16"></th></tr></thead><tbody>${st.fiches.map(f=>`<tr><td class="px-3 py-2"><button onclick="crmFourOuvrir(${f.id})" class="text-left font-medium underline decoration-stone-300 hover:decoration-stone-900 dark:decoration-stone-600 dark:hover:decoration-stone-200">${esc(f.nom)}</button><span class="block text-xs text-stone-500">${esc(f.lieu||"")} · ${(f.metiers||[]).length+(f.metiersSupport||[]).length} métier(s) déduit(s) · ${esc((f.timestamp||"").slice(0,10))}</span></td><td class="px-3 py-2">${badge(f.score.verdict,f.score.verdict==="à lancer d'urgence"?"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":"border border-stone-300 dark:border-stone-600")}</td><td class="px-3 py-2">${f.score.capa!=null?f.score.capa+"/5":f.score.tot+"/15"}</td><td class="px-3 py-2"><button onclick="fourSup(${f.id})" class="text-xs underline">suppr.</button></td></tr>`).join("")}</tbody></table></div>`:`<p class="mt-3 text-xs text-stone-500">Aucun diagnostic enregistré. Un diagnostic se crée vierge ici et reste conservé sur cet appareil.</p>`}
   </div>`
  :card("Diagnostic : "+(e.nom||"structure sans nom"),null,`
   <div class="grid gap-3 sm:grid-cols-2">
    ${field("fourNom","Nom de la structure",e.nom,"")}
    ${field("fourSiret","SIRET (facultatif)",e.siret,"14 chiffres")}
    ${field("fourEff","Effectif (ETP)",e.eff,"Ex : 12")}
    ${field("fourCapa","Capacité de production disponible (%)",""+e.capa,"Ex : 30")}
    ${field("fourCert","Certifications",e.cert||"","séparées par des virgules")}
    ${field("fourSite","Site web",e.site||"","https://…")}
    <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Équipements (séparés par des virgules)</span><input id="fourEquip" value="${esc(e.equip||"")}" placeholder="presses, camion, atelier…" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>
   </div>
   ${((e.pistes||[]).length)?`<div class="mt-4">
    <div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Pistes issues de l'analyse stratégique CRM (${(e.pistes||[]).filter(p=>p.confirme).length}/${e.pistes.length} confirmée(s))</div>
    <p class="mt-1 text-xs text-stone-500">Pistes détectées dans l'analyse stratégique du site de l'entreprise, susceptibles d'en faire un fournisseur potentiel. Confirmez chaque piste après vérification, et commentez si besoin (réserve, contact, vérification terrain).</p>
    <div class="mt-2 space-y-2">${e.pistes.map((p,i)=>`<div class="rounded-xl border border-stone-200 p-3 dark:border-stone-700 ${p.confirme?"bg-green-50 dark:bg-green-950":""}">
      <label class="flex items-start gap-3 text-xs"><input type="checkbox" ${p.confirme?"checked":""} onchange="fourPisteConf(${i})" class="mt-0.5"><span><span class="font-medium">${p.confirme?"✅ ":""}${esc(p.txt)}</span></span></label>
      <textarea id="fourPisteCom${i}" rows="2" oninput="S.fourn.edit.pistes[${i}].commentaire=this.value" placeholder="Commentaire (facultatif) : vérification, contact, réserve…" class="mt-2 w-full rounded-xl border border-stone-300 bg-white p-2 text-xs dark:border-stone-600 dark:bg-stone-800">${esc(p.commentaire||"")}</textarea>
    </div>`).join("")}</div>
   </div>`:""}
   <div class="mt-4">
    <div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Activité principale</div>
    <div class="mt-2">${field("fourAct","Code APE & libellé de l'activité principale",e.act||"","Ex : 25.11Z — Fabrication de structures métalliques")}</div>
   </div>
   ${((e.metiers||[]).length||(e.metiersSupport||[]).length||e.offre||e.clientele||e.marques)?`<div class="mt-4 rounded-xl border border-stone-200 p-4 dark:border-stone-700">
    <div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Métiers &amp; offre déduits (analyse stratégique)</div>
    <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">Pré-rempli depuis l'étape 1 de la fiche CRM (site web de l'entreprise). À confronter au terrain.</p>
    ${(e.metiers||[]).length?`<div class="mt-2 flex flex-wrap gap-1">${e.metiers.map(m=>badge(esc(m),"bg-stone-100 text-stone-700 dark:bg-stone-700 dark:text-stone-200")).join("")}</div>`:""}
    ${(e.metiersSupport||[]).length?`<div class="mt-2 text-xs text-stone-500">Métiers support : ${e.metiersSupport.map(esc).join(", ")}</div>`:""}
    ${e.clientele?`<div class="mt-1 text-xs text-stone-500">Clientèle : ${esc(e.clientele)}</div>`:""}
    ${e.marques?`<div class="mt-1 text-xs text-stone-500">Marques : ${esc(e.marques)}</div>`:""}
    <label class="mt-3 block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Offre de sous-traitance pressentie</span><textarea id="fourOffre" rows="3" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">${esc(e.offre||"")}</textarea></label>
   </div>`:`<label class="mt-4 block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Offre de sous-traitance pressentie</span><textarea id="fourOffre" rows="3" placeholder="Ce que la structure peut fournir, en volume et qualité" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">${esc(e.offre||"")}</textarea></label>`}
   <div class="mt-4 rounded-xl border border-stone-200 p-4 dark:border-stone-700">
    <div class="flex flex-wrap items-center justify-between gap-2"><div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Indicateurs financiers (comptes publiés)</div>
     ${(e.fin&&e.fin.src==="api")?`<button onclick="fourFinanceCharger()" class="text-xs underline">Actualiser</button>`:""}</div>
    ${e.finLoading?`<p class="mt-2 text-sm text-stone-500">Chargement des comptes publiés…</p>`
     :e.fin?`<div class="mt-3 grid gap-3 sm:grid-cols-3">
       <div class="rounded-lg bg-stone-50 p-3 text-center dark:bg-stone-800"><div class="text-[10px] uppercase tracking-wide text-stone-500">Chiffre d'affaires ${esc(e.fin.annee||"")}</div><div class="mt-1 text-xl font-bold">${e.fin.caK>=1000?((e.fin.caK/1000).toFixed(2).replace(".",",")+" M€"):(e.fin.caK+" k€")}</div>${e.fin.dyn!=null?`<div class="text-[10px] ${e.fin.dyn>=0?"text-green-600":"text-red-600"}">${e.fin.dyn>=0?"+":""}${String(e.fin.dyn).replace(".",",")} % vs ${esc(e.fin.annee2||"n-1")}</div>`:""}</div>
       <div class="rounded-lg bg-stone-50 p-3 text-center dark:bg-stone-800"><div class="text-[10px] uppercase tracking-wide text-stone-500">Résultat net ${esc(e.fin.annee||"")}</div><div class="mt-1 text-xl font-bold">${(e.fin.resK!=null?e.fin.resK+" k€":"n.p.")}</div>${e.fin.marge!=null?`<div class="text-[10px] text-stone-500">marge nette ${String(e.fin.marge).replace(".",",")} %</div>`:""}</div>
       <div class="rounded-lg bg-stone-50 p-3 text-center dark:bg-stone-800"><div class="text-[10px] uppercase tracking-wide text-stone-500">CA par salarié (estimé)</div><div class="mt-1 text-xl font-bold">${(fourEffMedian(e.eff)>0&&e.fin.caK)?Math.round(e.fin.caK/fourEffMedian(e.eff))+" k€":"n.d."}</div><div class="text-[10px] text-stone-500">base : effectif médian de la tranche</div></div>
      </div>
      <p class="mt-2 text-[10px] text-stone-500">Source : comptes annuels publiés (${e.fin.src==="api"?"recherche-entreprises / Pappers":"saisie manuelle"}). Fiabilité limitée : exercices décalés, PME sous les seuils de publication. Une PME non soumise au dépôt présente des comptes absents : estimation terrain requise (digest, entretien dirigeant).</p>`
     :`<div class="mt-2 flex flex-wrap items-end gap-3">
       ${btn("Charger les comptes publiés","fourFinanceCharger()")}
       <div class="text-xs text-stone-500">ou saisie manuelle de secours (k€) :</div>
       <input id="fourFinCa" placeholder="CA k€" class="w-24 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">
       <input id="fourFinAnnee" placeholder="Année" class="w-24 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">
       <input id="fourFinRes" placeholder="Rés. net k€" class="w-28 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">
      </div>
      <p class="mt-2 text-[10px] text-stone-500">Les comptes ne sont publiés qu'au-delà des seuils : si l'entreprise est sous les seuils, aucune donnée n'apparaîtra. La saisie manuelle reste possible (digest, entretien dirigeant).</p>`}
   </div>
   <div class="mt-4 rounded-xl border border-stone-200 p-4 dark:border-stone-700">
    <div class="flex flex-wrap items-center justify-between gap-2"><div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Lecture RSE ${(csrdStatut(e.eff)==="soumise")?"/ CSRD":""}</div>
     ${(()=>{const n=["certEnv","circulaire","ges","achats"].filter(k=>e.rse&&e.rse[k]).length;return badge("Score RSE "+n+"/4",n>=3?"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":n>=1?"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200":"bg-stone-100 text-stone-500 dark:bg-stone-700");})()} ${csrdBadge(e.eff)}</div>
    <div class="mt-2 grid gap-2 md:grid-cols-2">
     <label class="flex items-start gap-3 rounded-xl border border-stone-200 p-2 text-sm dark:border-stone-600 ${e.rse&&e.rse.certEnv?"bg-green-50 dark:bg-green-950":""}"><input type="checkbox" ${e.rse&&e.rse.certEnv?"checked":""} onchange="fourRseTgl('certEnv')" class="mt-0.5"><span>Certification / démarche environnementale (ISO 14001 ou 50001, label, BIO, Imprim'vert…)</span></label>
     <label class="flex items-start gap-3 rounded-xl border border-stone-200 p-2 text-sm dark:border-stone-600 ${e.rse&&e.rse.circulaire?"bg-green-50 dark:bg-green-950":""}"><input type="checkbox" ${e.rse&&e.rse.circulaire?"checked":""} onchange="fourRseTgl('circulaire')" class="mt-0.5"><span>Démarche circulaire avérée (réemploi, réutilisation, valorisation)</span></label>
     <label class="flex items-start gap-3 rounded-xl border border-stone-200 p-2 text-sm dark:border-stone-600 ${e.rse&&e.rse.ges?"bg-green-50 dark:bg-green-950":""}"><input type="checkbox" ${e.rse&&e.rse.ges?"checked":""} onchange="fourRseTgl('ges')" class="mt-0.5"><span>Démarche GES / transition écologique (bilan carbone, décarbonation)</span></label>
     <label class="flex items-start gap-3 rounded-xl border border-stone-200 p-2 text-sm dark:border-stone-600 ${e.rse&&e.rse.achats?"bg-green-50 dark:bg-green-950":""}"><input type="checkbox" ${e.rse&&e.rse.achats?"checked":""} onchange="fourRseTgl('achats')" class="mt-0.5"><span>Circuits courts / achats responsables (ancrage territorial)</span></label>
    </div>
    ${(csrdStatut(e.eff)==="soumise")?`<div class="mt-3 flex items-center justify-between gap-2"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Argumentaire CSRD (modifiable)</span><button onclick="fourRseGen()" class="text-xs underline">Régénérer</button></div>
    <textarea id="fourRseNote" rows="5" class="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">${esc((e.rse&&e.rse.note)||"")}</textarea>
    <p class="mt-1 text-[10px] text-stone-500">Argumentaire auto-rédigé à partir des signaux détectés dans l'analyse stratégique, en appui de l'ESRS E5 (ressources en réemploi) du client donneur d'ordres. À valider par un humain : les signaux détectés ne valent pas preuve.</p>`
    :`<p class="mt-3 text-xs text-amber-700 dark:text-amber-400">Hors périmètre CSRD : effectif sous les seuils légaux (moins de 250 salariés), pas d'obligation de reporting CSRD propre à l'entreprise — pas d'argumentaire généré. Les signaux RSE cochés restent valorisables pour le reporting CSRD de vos clients donneurs d'ordre.</p>`}
   </div>
   <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <div class="rounded-xl border border-stone-200 p-4 dark:border-stone-700"><div class="text-xs font-semibold uppercase text-stone-500">Capacité de production</div><div class="mt-1 text-2xl font-bold">${sc.capa}/5</div><p class="mt-1 text-xs text-stone-500">ETP + capacité disponible + polyvalence équipements.</p></div>
    <div class="rounded-xl border border-stone-200 p-4 dark:border-stone-700"><div class="text-xs font-semibold uppercase text-stone-500">Lecture RSE ${(csrdStatut(e.eff)==="soumise")?"/ CSRD":""}</div><div class="mt-1 text-2xl font-bold">${(e.rse?["certEnv","circulaire","ges","achats"].filter(k=>e.rse[k]).length:0)}/4</div><p class="mt-1 text-xs text-stone-500">Signaux RSE cochés${(csrdStatut(e.eff)==="soumise")?", en appui de l'ESRS E5 du client":" (CSRD : hors périmètre légal)"}}.</p></div>
    <div class="rounded-xl border border-stone-200 p-4 dark:border-stone-700"><div class="text-xs font-semibold uppercase text-stone-500">Comptes publiés</div><div class="mt-1 text-2xl font-bold">${e.fin&&e.fin.caM!=null?esc(e.fin.caM)+" M€":"non publiés"}</div><p class="mt-1 text-xs text-stone-500">${e.fin&&e.fin.annee?"Exercice "+esc(e.fin.annee)+(e.fin.resNetK!=null?" · résultat net "+esc(e.fin.resNetK)+" k€":""):"PME sous seuils : estimation terrain requise."}</p></div>
    <div class="rounded-xl border border-stone-200 p-4 dark:border-stone-700"><div class="text-xs font-semibold uppercase text-stone-500">Métiers déduits</div><div class="mt-1 text-2xl font-bold">${(e.metiers||[]).length+(e.metiersSupport||[]).length}</div><p class="mt-1 text-xs text-stone-500">${(e.metiers||[]).length} cœur de métier · ${(e.metiersSupport||[]).length} support(s), issus de l'analyse stratégique.</p></div>
   </div>
   <div class="mt-2 rounded-xl border border-stone-200 p-4 text-sm dark:border-stone-700">
    <div class="font-semibold">Capacité : ${sc.tot}/5 — ${sc.verdict}</div>
    <p class="mt-1 text-xs text-stone-500 dark:text-stone-400">Seuils : moins de 2 à structurer · 2 à 3,4 prêt à ouvrir · 3,5 et plus à lancer d'urgence. À confronter au terrain (visite, annuaire, entretien dirigeant).</p>
   </div>
   <div class="mt-3 flex flex-wrap gap-2">${btn("Enregistrer le diagnostic","fourSauver()")}${btn("Annuler","fourAnnuler()","!bg-transparent !text-stone-700 !border !border-stone-300 dark:!text-stone-200")}</div>`)}
 </div>`;}

