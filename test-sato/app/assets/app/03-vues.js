// ----------------------------------------------------------------------------- VUES
function crmStatsCarte(){const fiches=S.crm.fiches||[];const total=fiches.length;const compter=k=>fiches.filter(f=>(f.statut||"a_qualifier")===k).length;const stats=CRM_STATUTS.map(x=>{const n=compter(x[0]);return `<div class="flex items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 dark:border-stone-700"><span class="text-sm text-stone-600 dark:text-stone-300">${x[1]}</span>${badge(String(n),n?"font-semibold "+(x[0]==="sans_suite"?"bg-stone-100 text-stone-500 dark:bg-stone-700":(CRM_STATUT_CLASS[x[0]]||"")):"bg-stone-50 text-stone-400 dark:bg-stone-800 dark:text-stone-500")}</div>`}).join("");return card(`<span class="text-lg font-semibold">File de prospection CRM</span>`+(total?` <span class="text-sm font-normal text-stone-500">(${total} fiche${total>1?"s":""})</span>`:""),"Où en est la prospection : entreprises suivies, par étape.",
 total?`<div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0.5rem">${stats}</div><div class="mt-3">${btn("Ouvrir le CRM","go('crm')")}</div>`
 :`<p class="text-sm text-stone-500">Aucune fiche CRM pour l'instant. Créez-en une depuis un SIRET/SIREN ou le nom de l'entreprise, dans l'onglet CRM.</p><div class="mt-3">${btn("Ouvrir le CRM","go('crm')")}</div>`);}
function veilleBodaccEtat(){if(!S.bodacc)S.bodacc={epci:store.get("veilleBodaccEpci",""),com:store.get("veilleBodaccCom",""),jours:store.get("veilleBodaccJours","30"),type:store.get("veilleBodaccType",""),annonces:null,loading:false,err:""};return S.bodacc;}
function veilleBodaccEpciSel(v){const b=veilleBodaccEtat();b.epci=v;b.com="";store.set("veilleBodaccEpci",v);store.set("veilleBodaccCom","");render();}
function veilleBodaccComSel(v){const b=veilleBodaccEtat();b.com=v;store.set("veilleBodaccCom",v);render();}
function veilleBodaccJoursSel(v){const b=veilleBodaccEtat();b.jours=v;store.set("veilleBodaccJours",v);render();}
function veilleBodaccTypeSel(v){const b=veilleBodaccEtat();b.type=v;store.set("veilleBodaccType",v);render();}
function veilleBodaccComs(){const b=veilleBodaccEtat();const g=(S.socle&&S.socle.geo)||null;const cs=(g&&g.communes)||[];return(b.epci&&g)?cs.filter(function(c){return String(c.epci)===String(b.epci);}):cs;}
function veilleBodaccFiche(i){const a=((S.bodacc&&S.bodacc._listeAffichee)||[])[i];if(!a)return;
 const dg=String(a.registre||"").replace(/\D/g,"");
 const q=(dg.length>=9?dg.slice(0,9):String(a.nom||"").trim());
 if(!q){alert("Cette annonce ne contient ni SIREN ni nom d'entreprise exploitable.");return;}
 go("crm");
 setTimeout(function(){const el=document.getElementById("crmSiret");if(el)el.value=q;crmRechercher();},0);}
async function veilleBodaccCharger(){const b=veilleBodaccEtat();b.loading=true;b.err="";render();
 try{
  let coms="";
  if(b.com)coms=b.com;
  else if(b.epci)coms=veilleBodaccComs().map(function(c){return c.nom;}).join("|");
  const j=await fetch("/api/bodacc-veille?jours="+encodeURIComponent(b.jours||"30")+(coms?("&com="+encodeURIComponent(coms)):""),{cache:"no-store"}).then(r=>r.json()).catch(()=>null);
  if(!j||!j.ok){b.annonces=null;b.err=(j&&j.erreur)?String(j.erreur).slice(0,140):"Impossible de charger les annonces pour l'instant. Vérifiez que le serveur Be-apps est lancé sur le Mac mini, puis cliquez sur « Actualiser la veille ».";}
  else b.annonces=j.annonces||[];
 }catch(err){b.annonces=null;b.err="BODACC indisponible : "+String(err&&err.message||err).slice(0,120);}
 b.loading=false;render();}
function veilleBodaccCouleur(t){const f=String(t||"").toLowerCase().replace(/[^a-z]/g,"");
 if(f.indexOf("collectiv")>=0)return "bg-red-100 text-red-800 border border-red-300 dark:bg-red-900 dark:text-red-200 dark:border-red-800";
 if(f==="crations"||f.indexOf("creation")>=0)return "bg-green-100 text-green-800 border border-green-300 dark:bg-green-900 dark:text-green-200 dark:border-green-800";
 if(f.indexOf("radiation")>=0)return "bg-orange-100 text-orange-800 border border-orange-300 dark:bg-orange-900 dark:text-orange-200 dark:border-orange-800";
 return "border border-stone-300 dark:border-stone-600";}
function veilleBodaccCarte(){const b=veilleBodaccEtat();const g=S.socle&&S.socle.geo;
 if(b.annonces===null&&!b.loading&&!b.err&&!b._init){b._init=true;veilleBodaccCharger();}
 if(!g&&S.socle&&!S.socle.geoErr){socleGeo().then(function(x){if(x)render();});} const epcis=g?Object.keys(g.epcis).sort(function(a,c){return String(g.epcis[a]).localeCompare(String(g.epcis[c]),"fr");}):[];
 const coms=veilleBodaccComs().map(function(c){return c.nom;}).sort(function(a,c){return String(a).localeCompare(String(c),"fr");}).filter(function(n,i,arr){return arr.indexOf(n)===i;});
 const sel=(opts,val,chg)=>`<select onchange="${chg}" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">${opts}</select>`;
 const optEpci='<option value="">Tous les EPCI (département 03)</option>'+epcis.map(function(k){return '<option value="'+k+'"'+(String(b.epci)===k?" selected":"")+'>'+esc(g.epcis[k])+'</option>';}).join("");
 const optCom='<option value="">Toutes les communes'+(b.epci?" de l\'EPCI":"")+'</option>'+coms.map(function(n){return '<option value="'+esc(n)+'"'+(b.com===n?" selected":"")+'>'+esc(n)+'</option>';}).join("");
 const optJ=[["7","7 derniers jours"],["30","30 derniers jours"],["90","90 derniers jours"]].map(function(x){return '<option value="'+x[0]+'"'+(String(b.jours)===x[0]?" selected":"")+'>'+x[1]+'</option>';}).join("");
 const lTous=b.annonces||[];
 const fams=lTous.map(function(a){return String(a.familleavis_lib||a.typeavis_lib||"").trim();}).filter(function(t,i,arr){return t&&arr.indexOf(t)===i;}).sort(function(a,c){return a.localeCompare(c,"fr");});
 if(b.type&&fams.indexOf(b.type)<0)b.type="";
 const l=b.type?lTous.filter(function(a){return String(a.familleavis_lib||a.typeavis_lib||"").trim()===b.type;}):lTous;
 const optT='<option value="">Tous les types</option>'+fams.map(function(t){return '<option value="'+esc(t)+'"'+(b.type===t?" selected":"")+'>'+esc(t)+'</option>';}).join("");
 S.bodacc._listeAffichee=l.slice(0,50);
 return card(`<span class="text-lg font-semibold">Veille BODACC</span>`+(lTous.length?` <span class="text-sm font-normal text-stone-500">(${l.length} annonce${l.length>1?"s":""}${b.type?" sur "+lTous.length:""})</span>`:""),"Annonces légales récentes du territoire : créations, modifications, procédures collectives, ventes et cessions.",
 `<div class="flex flex-wrap items-end gap-3">
   ${g?('<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">EPCI</span>'+sel(optEpci,"b.epci","veilleBodaccEpciSel(this.value)")+'</label><label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Commune</span>'+sel(optCom,"b.com","veilleBodaccComSel(this.value)")+'</label>'):'<span class="pb-2 text-xs text-stone-500 dark:text-stone-400">Filtres EPCI / commune : chargement de la liste des communes…</span>'}
   <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Période</span>${sel(optJ,"b.jours","veilleBodaccJoursSel(this.value)")}</label>
   ${fams.length?('<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Type</span>'+sel(optT,"b.type","veilleBodaccTypeSel(this.value)")+'</label>'):""}
   ${btn(b.loading?"Veille en cours…":"Actualiser la veille","veilleBodaccCharger()","",!!b.loading)}
   <span class="pb-2 text-xs text-stone-500">${b.epci?(esc((g&&g.epcis[b.epci])||"EPCI sélectionné")+(b.com?(" · "+esc(b.com)):" · toutes les communes de l'EPCI")):(b.com?esc(b.com):"Tout le département 03")}</span>
  </div>
  ${b.err?('<p class="mt-3 text-sm text-red-600">⚠ '+esc(b.err)+'</p>'):""}
  ${(b.annonces===null)?"":(l.length?`<div class="mt-3 overflow-x-auto"><table class="w-full text-left"><thead><tr class="text-xs uppercase tracking-wide text-stone-500"><th class="p-2">Parution</th><th class="p-2">Entreprise</th><th class="p-2">Commune</th><th class="p-2">Annonce</th></tr></thead><tbody>
   ${l.slice(0,50).map(function(a,idx){return '<tr class="border-t border-stone-200 dark:border-stone-700"><td class="p-2 text-sm whitespace-nowrap">'+esc(srcFRDate(a.dateparution)||"—")+'</td><td class="p-2 text-sm"><span class="font-medium">'+esc(a.nom||"—")+'</span>'+(a.registre?'<div class="text-xs text-stone-500">'+esc(String(a.registre).slice(0,40))+'</div>':"")+'</td><td class="p-2 text-sm">'+esc(a.commune||"—")+'</td><td class="p-2 text-sm">'+badge(String(a.familleavis_lib||a.typeavis_lib||"—"),veilleBodaccCouleur(a.familleavis_lib||a.typeavis_lib))+(a.nature?'<div class="mt-1 text-xs text-stone-500">'+esc(String(a.nature).slice(0,120))+'</div>':"")+(String(a.familleavis_lib||a.typeavis_lib||"").toLowerCase().replace(/[^a-z]/g,"")==="crations"?' <button onclick="veilleBodaccFiche('+idx+')" class="rounded-xl px-2 py-1 text-xs font-medium bg-stone-900 text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white">Fiche CRM</button>':"")+(String(a.familleavis_lib||a.typeavis_lib||"").toLowerCase().replace(/[^a-z]/g,"").indexOf("collectiv")>=0?' <button onclick="veilleBodaccFiche('+idx+')" class="rounded-xl px-2 py-1 text-xs font-medium bg-red-900 text-white hover:bg-red-700 dark:bg-red-100 dark:text-red-900 dark:hover:bg-white">Fiche CRM</button>':"")+(String(a.familleavis_lib||a.typeavis_lib||"").toLowerCase().replace(/[^a-z]/g,"").indexOf("radiation")>=0?' <button onclick="veilleBodaccFiche('+idx+')" class="rounded-xl px-2 py-1 text-xs font-medium bg-orange-700 text-white hover:bg-orange-500 dark:bg-orange-100 dark:text-orange-900 dark:hover:bg-white">Fiche CRM</button>':"")+'</td></tr>';}).join("")}
   </tbody></table></div>${(l.length>50)?'<p class="mt-2 text-xs text-stone-500">50 premières annonces affichées sur '+l.length+'.</p>':""}`:'<p class="mt-3 text-sm text-stone-500">'+(lTous.length?"Aucune annonce du type sélectionné sur la période.":"Aucune annonce BODACC sur la période pour "+(b.com?"cette commune.":"ce territoire."))+'</p>')}
  `);}
function rapproBodaccNorm(t){return String(t||"").toLowerCase().replace(/[^a-z0-9]/g,"");}
function rapproBodaccFiche(i){const a=((S.bodacc&&S.bodacc.annonces)||[])[i];if(!a)return;
 const dg=String(a.registre||"").replace(/\D/g,"");
 const q=(dg.length>=9?dg.slice(0,9):String(a.nom||"").trim());
 if(!q){alert("Cette annonce ne contient ni SIREN ni nom d'entreprise exploitable.");return;}
 go("crm");
 setTimeout(function(){const el=document.getElementById("crmSiret");if(el)el.value=q;crmRechercher();},0);}
function rapproBodaccCarte(){
 const b=veilleBodaccEtat();const fiches=S.crm.fiches||[];
 const titre=`<span class="text-lg font-semibold">Rapprochement BODACC / CRM</span>`;
 if(b.annonces===null)return card(titre,"Croisement du CRM avec les annonces BODACC de créations et radiations","<p class='text-sm text-stone-500'>En attente : la veille BODACC se charge (tuile ci-dessus).</p>");
 const g0=(S.socle&&S.socle.geo)||null;
 const perim="Périmètre : "+(b.epci?(esc((g0&&g0.epcis[b.epci])||"EPCI sélectionné")+(b.com?(" · commune "+esc(b.com)):" · toutes ses communes")):(b.com?("commune "+esc(b.com)):"tout le département 03"))+" · "+(b.jours||"30")+" derniers jours";
 const parSiren={},parNom={};
 fiches.forEach(function(f){const s9=String(f.siret||"").replace(/\D/g,"").slice(0,9);if(s9)parSiren[s9]=f;const n=rapproBodaccNorm(f.nom);if(n)parNom[n]=f;});
 const vues={};const hors=[],radiees=[];let creTot=0,creOk=0,radTot=0;
 (b.annonces||[]).forEach(function(a,i){
  const k=String(a.familleavis_lib||a.typeavis_lib||"").toLowerCase().replace(/[^a-z]/g,"");
  const dg=String(a.registre||"").replace(/\D/g,"");
  const s9=dg.length>=9?dg.slice(0,9):"";
  const f=s9?(parSiren[s9]||null):null;
  const nf=f||parNom[rapproBodaccNorm(a.nom)]||null;
  const cle=s9||rapproBodaccNorm(a.nom)||("i"+i);
  if(k==="crations"){creTot++;
   if(nf)creOk++;
   else if(!vues[cle]){vues[cle]=1;hors.push({a:a,i:i});}}
  else if(k==="radiations"){radTot++;
   if(nf&&!vues[cle]){vues[cle]=1;radiees.push({a:a,i:i,f:nf});}}});
 const synth=perim+" — "+(fiches.length?("Le CRM compte "+fiches.length+" fiche(s) : "):"CRM vide : ")+(creTot||radTot?(creTot+" création(s) BODACC dont "+creOk+" déjà suivie(s) et "+hors.length+" à intégrer · "+radTot+" radiation(s) dont "+radiees.length+" touchant une fiche suivie."):"aucune création ni radiation BODACC sur la période.");
 let corps="";
 if(radiees.length){corps+='<div class="text-xs font-semibold uppercase tracking-wide text-stone-500" style="margin-top:8px">Divergences : entreprises suivies au CRM mais radiées au BODACC ('+radiees.length+')</div>';
  radiees.slice(0,10).forEach(function(r){corps+='<div style="background:rgba(220,38,38,.08);box-shadow:inset 3px 0 0 #dc2626;padding:6px 8px;border-radius:8px;margin-top:4px" class="flex flex-wrap items-center gap-2"><span class="text-sm font-medium">'+esc(r.a.nom||"?")+'</span><span class="text-xs text-stone-500">'+esc(r.a.commune||"")+' · radiation publiée le '+esc(srcFRDate(r.a.dateparution)||"—")+'</span>'+badge("fiche suivie au CRM","bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200")+'</div>';});}
 if(hors.length){corps+='<div class="text-xs font-semibold uppercase tracking-wide text-stone-500" style="margin-top:8px">Divergences : créations BODACC absentes du CRM ('+hors.length+')</div>';
  hors.slice(0,10).forEach(function(r){corps+='<div style="background:rgba(245,158,11,.10);box-shadow:inset 3px 0 0 #f59e0b;padding:6px 8px;border-radius:8px;margin-top:4px" class="flex flex-wrap items-center gap-2"><span class="text-sm font-medium">'+esc(r.a.nom||"?")+'</span><span class="text-xs text-stone-500">'+esc(r.a.commune||"")+' · création publiée le '+esc(srcFRDate(r.a.dateparution)||"—")+'</span>'+'<button onclick="rapproBodaccFiche('+r.i+')" class="rounded-xl px-2 py-1 text-xs font-medium bg-stone-900 text-white hover:bg-stone-700 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white">Fiche CRM</button></div>';});}
 if(!corps){corps='<p class="text-sm" style="color:#15803d"><b>Aucune divergence.</b> '+(fiches.length?"Toutes les créations BODACC de la période sont déjà suivies au CRM, aucune fiche n'est concernée par une radiation.":"Créez vos premières fiches pour croiser le CRM avec la veille.")+'</p>';}
 if(hors.length>10)corps+='<p class="text-xs text-stone-500" style="margin-top:4px">'+(hors.length-10)+' autre(s) création(s) non affichée(s).</p>';
 return card(titre,synth,corps);}
function crmPremiereVisite(){
 return card(`<span class="text-lg font-semibold">Première visite ? Trois étapes pour démarrer</span>`,"Vous n'avez encore aucune fiche entreprise : suivez ce guide, il disparaîtra ensuite.",`
  <ol class="space-y-3 text-sm text-stone-700 dark:text-stone-300">
   <li><span class="font-semibold">1. Chargez votre territoire.</span> Ouvrez l'annuaire des entreprises (back-office de l'Atelier de développement), puis « Chercher » : toutes les entreprises actives employeuses de l'Allier arrivent d'un coup, sans saisie.<div class="mt-1">${btn("Ouvrir l'annuaire des entreprises","go('socle')")}</div></li>
   <li><span class="font-semibold">2. Sélectionnez vos premières cibles.</span> Filtrez par activité, effectif ou commune, cliquez « Tout sélectionner (n résultats) », puis « Créer les fiches CRM (n) » : les fiches se créent pré-remplies et se complètent automatiquement (site web, BODACC, inclusion).</li>
   <li><span class="font-semibold">3. Préparez un premier rendez-vous.</span> Ouvrez une fiche dans le CRM, notez une prochaine échéance dans le journal de suivi, et consignez chaque action de prospection.<div class="mt-1">${btn("Ouvrir le CRM","go('crm')")}</div></li>
  </ol>`);}
function crmTdbEcheances(jours){const fin=Date.now()+(jours||30)*86400000;
 return (S.crm.fiches||[]).filter(f=>{const q=f.qualification||{};const d=Date.parse(q.echeance||"");return !isNaN(d)&&d<=fin;})
  .sort((a,b)=>Date.parse(a.qualification.echeance)-Date.parse(b.qualification.echeance));}
function crmTableauBord(){
 const fiches=S.crm.fiches||[];

 const statut=k=>fiches.filter(f=>(f.statut||"a_qualifier")===k).length;
 const contactees=fiches.length-statut("importe")-statut("a_qualifier");
 const sites=fiches.filter(f=>String(f.site||"").trim().indexOf("http")===0).length;
 const actions=fiches.reduce((n,f)=>n+((f.touches||[]).length),0);
 const ech=crmTdbEcheances(30);


 const box=(l,v)=>`<div class="flex items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 dark:border-stone-700"><span class="text-sm text-stone-600 dark:text-stone-300">${l}</span>${badge(String(v),"font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200")}</div>`;
 return card(`<span class="text-lg font-semibold">Rendu au territoire</span>`+(fiches.length?` <span class="text-sm font-normal text-stone-500">(chiffres présentables au bureau communautaire)</span>`:""),"Le bilan de votre action : prospection, mises en relation, échéances.",
 fiches.length?`<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0.5rem">${box("Entreprises suivies",fiches.length)}${box("Déjà contactées",contactees)}${box("Sites web trouvés",sites)}${box("Actions consignées",actions)}${box("Échéances à relancer (30 j)",ech.length)}</div>
  ${ech.length?`<div class="mt-3"><div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Échéances à venir ou en retard</div><ul class="mt-1 space-y-1 text-sm">${ech.slice(0,5).map(f=>`${Date.parse(f.qualification.echeance)<Date.now()?'<span class="font-semibold text-red-600 dark:text-red-400">en retard : </span>':""}${srcFRDate(f.qualification.echeance)} — ${esc(f.nom)}${f.commune?" ("+esc(f.commune)+")":""}</li>`).join("")}</ul></div>`:""}
  <div class="mt-3">${btn("Exporter pour les élus (impression / PDF)","crmTdbExporter()")}</div>`
 :`<p class="text-sm text-stone-500">Le tableau de bord se remplit dès que vos premières fiches entreprises existent.</p>`);}
function crmTdbExporter(){
 const fiches=S.crm.fiches||[];
 const statut=k=>fiches.filter(f=>(f.statut||"a_qualifier")===k).length;
 const contactees=fiches.length-statut("importe")-statut("a_qualifier");
 const sites=fiches.filter(f=>String(f.site||"").trim().indexOf("http")===0).length;
 const actions=fiches.reduce((n,f)=>n+((f.touches||[]).length),0);
 const ech=crmTdbEcheances(30);

 const li=(l,v)=>`<li><strong>${v}</strong> ${l}</li>`;
 const w=window.open("","_blank");
 if(!w){alert("Impossible d'ouvrir la fenêtre d'export (autorisez les fenêtres surgissantes).");return;}
 if(typeof jrn==="function")jrn("export","rendu au territoire (élus)");
 w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Sato — Rendu au territoire</title>
 <style>body{font-family:Georgia,serif;max-width:700px;margin:40px auto;color:#1c1917;line-height:1.5}h1{font-size:22px;margin-bottom:4px}p.date{color:#78716c;margin-top:0}ul.bilan{list-style:none;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px 24px}ul.bilan li{border-left:3px solid #1c1917;padding-left:8px}table{border-collapse:collapse;width:100%;margin-top:12px}td,th{border:1px solid #d6d3d1;padding:6px 8px;font-size:14px;text-align:left}h2{font-size:16px;margin-top:28px}@media print{body{margin:1cm}}</style></head><body>
 <h1>Rendu au territoire — développement économique et économie circulaire</h1>
 <p class="date">Édité le ${new Date().toLocaleDateString("fr-FR")} avec Sato · données locales de l'appareil</p>
 <h2>Bilan</h2>
 <ul class="bilan">
  ${li("entreprise(s) suivies dans le CRM",fiches.length)}
  ${li("entreprise(s) déjà contactées",contactees)}
  ${li("fiche(s) avec site web identifié",sites)}
  ${li("action(s) de prospection consignées",actions)}
 </ul>
 <h2>Répartition par étape de prospection</h2>
 <table><tr><th>Étape</th><th>Entreprises</th></tr>
 ${[["Importé",statut("importe")],["À qualifier",statut("a_qualifier")],["À contacter",statut("a_contacter")],["En cours",statut("en_cours")],["Mission ouverte",statut("mission")],["Sans suite",statut("sans_suite")]].map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join("")}
 </table>
 ${ech.length?`<h2>Échéances à relancer (à venir ou dépassées)</h2><table><tr><th>Échéance</th><th>Entreprise</th><th>Commune</th></tr>${ech.map(f=>`<tr><td>${srcFRDate(f.qualification.echeance)}${Date.parse(f.qualification.echeance)<Date.now()?" (en retard)":""}</td><td>${esc(f.nom)}</td><td>${esc(f.commune||"")}</td></tr>`).join("")}</table>`:""}
 <p style="margin-top:28px;color:#78716c;font-size:12px">Document généré automatiquement, à joindre aux rapports d'activité. Données issues du répertoire SIRENE, de BODACC et du suivi de prospection ; aucune donnée nominative de personnes physiques.</p>
 <script>window.print();<\/script></body></html>`);
 w.document.close();}

function crmNormTxt(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/^(commune|communaute|cc|cdc)\s+(de|d'|du|des)?\s*/,"").replace(/[^a-z]/g,"");}
function crmCartoCarte(){
 const fiches=S.crm.fiches||[];
 const g=(S.socle&&S.socle.geo)||null;
 if(fiches.length&&g&&S.socle&&!S.socle.geoErr&&!S.socle._geoUp&&(g.communes||[])[0]&&!g.communes[0].centre){S.socle._geoUp=true;socleGeo().then(function(x){if(x)render();});}
 if(!fiches.length)return "";
 const parCom={};
 fiches.forEach(function(f){const k=crmNormTxt(f.commune);if(!k)return;parCom[k]=parCom[k]||{nom:f.commune||f.commune,n:0,actives:0};parCom[k].n++;if(["en_cours","mission","a_contacter"].indexOf(f.statut||"")>=0)parCom[k].actives++;});
 const bVeille=veilleBodaccEtat();const epciSel=String(bVeille.epci||"");
 const pts=[];
 (g&&g.communes||[]).forEach(function(c){if(epciSel&&String(c.epci||"")!==epciSel)return;const p=parCom[crmNormTxt(c.nom)];if(!p||!c.centre)return;p.x=c.centre[0];p.y=c.centre[1];p.affiche=c.nom;pts.push(p);});
 if(!pts.length&&epciSel){
  const nomE=(g&&g.epcis&&g.epcis[epciSel])||"cet EPCI";
  return card(`<span class="text-lg font-semibold">Cartographie des entreprises suivies</span>`,"La carte suit le filtre EPCI de la veille BODACC.",
   `<p class="text-sm text-stone-500">Aucune fiche CRM pour l'instant dans ${esc(nomE)} : les pastilles reviennent dès qu'une fiche y est rattachée (ou choisissez « Tous les EPCI » dans la veille BODACC).</p>`);}
 if(!pts.length){
  const sans=(g&&(g.communes||[])[0])?"la liste des communes n'a pas encore ses coordonnées (rechargez une fois connecté à internet)":"la liste des communes n'est pas encore chargée (rechargez une fois connecté à internet)";
  const top=Object.values(parCom).sort((a,b)=>b.n-a.n).slice(0,8);
  return card(`<span class="text-lg font-semibold">Cartographie des entreprises suivies</span>`,"Répartition des fiches CRM par commune, utile pour les tournées de prospection.",
   `<p class="mb-2 text-sm text-stone-500">La carte s'affichera dès que ${sans}. En attendant, le classement :</p>
    <div class="grid gap-1 sm:grid-cols-2">${top.map(p=>`<div class="flex items-center justify-between rounded-xl border border-stone-200 px-3 py-1.5 text-sm dark:border-stone-700"><span>${esc(p.nom)}</span>${badge(String(p.n)+" fiche"+(p.n>1?"s":""),"bg-stone-100 text-stone-600 dark:bg-stone-700 dark:text-stone-300")}</div>`).join("")}</div>`);}
 const rMax=Math.max.apply(null,pts.map(p=>p.n));
 const codes=[];
 if(epciSel){codes.push(epciSel);}
 else{(g&&g.communes||[]).forEach(function(c){const p=parCom[crmNormTxt(c.nom)];if(p&&c.epci&&codes.indexOf(String(c.epci))<0)codes.push(String(c.epci));});}
 S.crm._cartoData={pts:pts,rMax:rMax,codes:codes,epci:epciSel};
 setTimeout(crmCartoInit,0);
 return card(`<span class="text-lg font-semibold">Cartographie des entreprises suivies</span>`,"Répartition des fiches CRM par commune, utile pour les tournées de prospection.",
  `<div id="crmCartoMap" style="height:440px;width:100%;z-index:0" class="w-full overflow-hidden rounded-xl border border-stone-200 dark:border-stone-700"></div>
  <div class="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-500">
   <span><span class="mr-1 inline-block rounded-full align-middle" style="width:12px;height:12px;background:#15803d66;border:1px solid #15803d"></span>communes avec prospection active</span>
   <span><span class="mr-1 inline-block rounded-full align-middle" style="width:12px;height:12px;background:#a8a29e66;border:1px solid #a8a29e"></span>communes suivies, pas encore démarchées</span>
   <span>Fond de carte OpenStreetMap ; contour vert : EPCI. La carte suit le filtre EPCI de la veille BODACC. La taille de la pastille reflète le nombre de fiches ; survolez pour le détail.</span>
  </div>`);}
function crmCartoInit(){
 const el=document.getElementById("crmCartoMap");
 const d=S.crm&&S.crm._cartoData;
 if(!el||!d||!window.L)return;
 // la carte est PRESERVEE d'un rendu a l'autre (le conteneur est detache
 // puis reinsere par render()) : on ne la recree jamais, on rafraichit
 // seulement les marqueurs et contours.
 let map=S.crm._carto;
 if(!(map&&map.getContainer&&map.getContainer()===el)){
  try{
   map=L.map(el,{scrollWheelZoom:false}).setView([46.34,3.32],9);
   S.crm._carto=map;
   L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}"+(window.devicePixelRatio>1?"@2x":"")+".png",{maxZoom:20,subdomains:"abcd",attribution:"&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a> · &copy; <a href=\"https://carto.com/attributions\" target=\"_blank\" rel=\"noopener\">CARTO</a>"}).addTo(map);
  }catch(e){return;}
 }
 try{
  if(S.crm._cartoGrp){try{S.crm._cartoGrp.remove();}catch(e){}}
  const grp=L.featureGroup().addTo(map);
  d.pts.forEach(function(p){
   const col=p.actives?"#15803d":"#a8a29e";
   const m=L.circleMarker([p.y,p.x],{radius:5+Math.sqrt(p.n/(d.rMax||1))*12,color:col,weight:1.5,fillColor:col,fillOpacity:0.45});
   m.bindTooltip(esc(p.affiche)+" : "+p.n+" fiche"+(p.n>1?"s":"")+(p.actives?(", "+p.actives+" en prospection active"):""));
   m.addTo(grp);});
  S.crm._cartoGrp=grp;
  const dessine=function(j){try{if(S.crm._cartoGeo)S.crm._cartoGeo.remove();}catch(e){}
   const geo=L.featureGroup();
   Object.keys((j&&j.contours)||{}).forEach(function(code){const sh=j.contours[code];if(!sh)return;L.geoJSON(sh,{style:{color:"#15803d",weight:2,opacity:0.7,fill:false}}).addTo(geo);});
   S.crm._cartoGeo=geo;geo.addTo(map);
   if(d.epci){try{if(geo.getBounds().isValid())map.fitBounds(geo.getBounds().pad(0.05));}catch(e){}}};
  const cle=String(d.codes.join(","));
  if(S.crm._cartoContours&&S.crm._cartoCodes===cle){dessine(S.crm._cartoContours);}
  else if(d.codes.length){S.crm._cartoCodes=cle;fetch("/api/epci-contour?codes="+encodeURIComponent(d.codes.join(",")),{cache:"no-store"}).then(r=>r.json()).then(function(j){S.crm._cartoContours=j;dessine(j);}).catch(function(){});}
  try{if(d.epci&&S.crm._cartoGeo&&S.crm._cartoGeo.getBounds&&S.crm._cartoGeo.getBounds().isValid()){map.fitBounds(S.crm._cartoGeo.getBounds().pad(0.05));}else{map.fitBounds(grp.getBounds().pad(0.25));}}catch(e){}
 }catch(e){}}

function tdbBarre(val,max,couleur){const w=Math.max(2,Math.round((val||0)/Math.max(max||1,1)*100));return '<div style="height:10px;width:'+w+'%;background:'+(couleur||"#15803d")+';border-radius:9999px"></div>';}
function tdbDonut(parts,taille){
 const tot=parts.reduce(function(n,p){return n+(p.n||0);},0);
 if(!tot)return '<p class="text-sm text-stone-500">Pas encore de données.</p>';
 const R=40,C=2*Math.PI*R;let off=0;
 const segs=parts.map(function(p){const v=p.n||0;const len=v/tot*C;
  const s='<circle cx="60" cy="60" r="'+R+'" fill="none" stroke="'+(p.coul||"#a8a29e")+'" stroke-width="22" stroke-dasharray="'+len+' '+(C-len)+'" stroke-dashoffset="'+(-off)+'"></circle>';off+=len;return s;}).join("");
 const legend=parts.map(function(p){const pct=Math.round((p.n||0)/tot*100);
  return '<div class="flex items-center gap-2 text-sm"><span style="width:10px;height:10px;border-radius:9999px;background:'+(p.coul||"#a8a29e")+';display:inline-block"></span>'+esc(p.lib)+' <b>'+(p.n||0)+'</b> <span class="text-xs text-stone-500">('+pct+' %)</span></div>';}).join("");
 return '<div class="flex flex-wrap items-center gap-4"><svg viewBox="0 0 120 120" style="width:'+(taille||120)+'px;height:'+(taille||120)+'px" role="img"><circle cx="60" cy="60" r="'+R+'" fill="none" stroke="#e7e5e4" stroke-width="22"></circle>'+segs+'<text x="60" y="57" text-anchor="middle" font-size="16" font-weight="bold" fill="#57534e">'+tot+'</text><text x="60" y="72" text-anchor="middle" font-size="9" fill="#a8a29e">total</text></svg><div>'+legend+'</div></div>';}
function tdbLigne(lib,val,max,couleur){return '<div class="flex items-center gap-2" style="padding:2px 0"><span style="width:14rem;flex:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" class="text-sm" title="'+esc(lib)+'">'+esc(lib)+'</span><span style="width:2.5rem;flex:none;text-align:right" class="text-sm font-semibold">'+(val||0)+'</span><div style="flex:1 1 0%">'+tdbBarre(val,max,couleur)+'</div></div>';}

function vTdb(){
 const fiches=S.crm.fiches||[];
 const g=(S.socle&&S.socle.geo)||null;
 const four=(S.fourn&&S.fourn.fiches)||[];

 const stLbl={};CRM_STATUTS.forEach(function(x){stLbl[x[0]]=x[1];});
 if(!fiches.length)return `<div class="space-y-6"><div><h1 class="text-2xl font-bold">Tableau de bord</h1></div>${crmPremiereVisite()}</div>`;
 // Entonnoir de prospection
 const st={};fiches.forEach(function(f){const k=f.statut||"importe";st[k]=(st[k]||0)+1;});
 const contactees=fiches.filter(function(f){return (f.touches||[]).length>0;}).length;
 const avecMission=fiches.filter(function(f){return (f.missions||[]).some(function(m){return m.type!=="bmo"||m.valide;});}).length;
 // Couverture territoriale
 const parCom={};fiches.forEach(function(f){const k=crmNormTxt(f.commune);if(!k)return;parCom[k]=parCom[k]||{nom:f.commune,n:0};parCom[k].n++;});
 const nbComs=Object.keys(parCom).length;
 const nbComsTot=(g&&(g.communes||[]).length)||0;
 const epcisSuivis={};(g&&(g.communes)||[]).forEach(function(c){if(parCom[crmNormTxt(c.nom)]&&c.epci)epcisSuivis[c.epci]=1;});
 const nbEpci=Object.keys(epcisSuivis).length;
 const nbEpciTot=g?Object.keys(g.epcis||{}).length:0;
 const topComs=Object.values(parCom).sort(function(a,b){return b.n-a.n;}).slice(0,3);
 const sansTouch=fiches.filter(function(f){return (f.touches||[]).length===0;}).length;
 // Echeances
 const ech30=crmTdbEcheances(30);
 const retard=ech30.filter(function(f){return Date.parse(f.qualification.echeance)<Date.now();});
 // Ancrage numerique
 const avecSite=fiches.filter(function(f){return String(f.site||"").indexOf("http")===0;}).length;
 // Secteurs
 const secs={};fiches.forEach(function(f){const k=(f.apeLib||f.sect||"Autre")||"Autre";secs[k]=(secs[k]||0)+1;});
 const topSecs=Object.entries(secs).sort(function(a,b){return b[1]-a[1];}).slice(0,5);
 // BODACC
 const b=veilleBodaccEtat();
 if(b.annonces===null&&!b.loading&&!b.err&&!b._init){b._init=true;veilleBodaccCharger();}
 const famBod={};(b.annonces||[]).forEach(function(a){const k=String(a.familleavis_lib||a.typeavis_lib||"Autres");famBod[k]=(famBod[k]||0)+1;});
 const nbCre=famBod["Créations"]||0,nbRad=famBod["Radiations"]||0,nbPac=famBod["Procédures collectives"]||0;
 // Economie circulaire
 const fourCert=four.filter(function(f){return String(f.cert||"").trim();}).length;
 // Activite recente
 const j30=Date.now()-30*86400000;
 const act30=fiches.reduce(function(n,f){return n+(f.touches||[]).filter(function(t){const d=Date.parse(t.date||"");return !isNaN(d)&&d>=j30;}).length;},0);
 const actTot=fiches.reduce(function(n,f){return n+(f.touches||[]).length;},0);
 const pctSite=Math.round(avecSite/fiches.length*100);
 const solde=nbCre-nbRad;
 // Gisement RH (diagnostics) et suivi DPAE
 const rhF=fiches.filter(function(f){return f.rh&&(f.rh.cibles||[]).length&&!(f.liq&&f.liq.on);});
 const metRh={};rhF.forEach(function(f){(f.rh.cibles||[]).forEach(function(c){const k=String(c.nom||"").trim();if(!k)return;metRh[k]=metRh[k]||{n:0,ents:0};const nb=Number(c.nb)||0;metRh[k].n+=nb;metRh[k].ents++;});});
 const topMet=Object.entries(metRh).filter(function(x){return x[1].n>0;}).sort(function(a,b){return b[1].n-a[1].n;}).slice(0,8);
 const totMet=Object.values(metRh).reduce(function(n,m){return n+m.n;},0);
 const frIso=function(v){const p=String(v||"").slice(0,10).split("-");return (p.length===3)?(p[2]+"/"+p[1]+"/"+p[0]):"";};
 const dpaeAttente=fiches.filter(function(f){return f.dpae&&f.dpae.emb&&!f.dpae.depot;}).sort(function(a,b){return String(a.dpae.emb).localeCompare(String(b.dpae.emb));});
 const dpaeFaites=fiches.filter(function(f){return f.dpae&&f.dpae.depot;}).length;
 const liqF=fiches.filter(function(f){return f.liq&&f.liq.on;});
 const liqMF=liqF.filter(function(f){return (f.liq.metiers||[]).length;});
 const metLiq={};liqMF.forEach(function(f){(f.liq.metiers||[]).forEach(function(c){const k=String(c.nom||"").trim();if(!k)return;metLiq[k]=metLiq[k]||{n:0,ents:0};metLiq[k].n+=(Number(c.nb)||0);metLiq[k].ents++;});});
 const topLiq=Object.entries(metLiq).sort(function(a,b){return b[1].n-a[1].n;}).slice(0,8);
 const totLiq=Object.values(metLiq).reduce(function(n,m){return n+m.n;},0);
 const liqAq=liqF.filter(function(f){return (f.liq.stat||"a_qualifier")==="a_qualifier";}).length;
 const liqAc=liqF.filter(function(f){return f.liq.stat==="accompagne";}).length;
 const liqSo=liqF.filter(function(f){return f.liq.stat==="solde";}).length;
 return `<div class="space-y-6">
  <div><h1 class="text-2xl font-bold">Tableau de bord</h1>
   <p class="mt-1 max-w-3xl text-sm text-stone-600 dark:text-stone-300">Prospection, territoire, signaux BODACC et économie circulaire : tout est calculé à partir de vos fiches.</p>
   <div class="mt-3 flex flex-wrap gap-2">${btn("Exporter le bilan « pour les élus »","crmTdbExporter()")} ${btn("Ouvrir le CRM","go('crm')")} ${btn("Carte du territoire","go('home')")}</div></div>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
  ${card("Entonnoir de suivi",fiches.length+" entreprises suivies · "+contactees+" déjà contactées · "+avecMission+" avec mission",tdbDonut(Object.keys(st).map(function(k){return {lib:stLbl[k]||k,n:st[k],coul:(k==="mission"?"#15803d":(k==="en_cours"?"#2563eb":(k==="sans_suite"?"#a8a29e":(k==="a_contacter"?"#f59e0b":(k==="a_qualifier"?"#d97706":"#78716c")))))};}),90)+tdbLigne("Jamais contactées",sansTouch,fiches.length,"#f59e0b"))}
  ${card("Couverture du territoire",nbComs+(nbComsTot?" sur "+nbComsTot:"")+" communes suivies · "+nbEpci+(nbEpciTot?" sur "+nbEpciTot:"")+" EPCI touchés",
    tdbDonut([{lib:"Communes avec au moins une fiche",n:nbComs,coul:"#15803d"},{lib:"Autres communes",n:Math.max((nbComsTot||nbComs)-nbComs,0),coul:"#e7e5e4"}],90)
    +(nbEpciTot?tdbLigne("EPCI avec au moins une fiche",nbEpci,nbEpciTot,"#2563eb"):"")
    +'<div class="mt-2 text-xs text-stone-500">Communes les plus suivies :</div>'
    +topComs.map(function(c){return tdbLigne(c.nom,c.n,topComs[0].n,"#57534e");}).join(""))}
  </div>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
  ${card("Echéances et relances",retard.length+" en retard · "+(ech30.length-retard.length)+" à venir sous 30 jours",
    (retard.length?('<p class="mb-1 text-sm text-red-600"><b>'+retard.length+'</b> échéance(s) dépassée(s) : à relier aujourd\'hui.</p>'+retard.slice(0,3).map(function(f){return '<div class="text-sm">• '+esc(f.nom||"?")+' <span class="text-xs text-stone-500">'+esc(srcFRDate(f.qualification.echeance))+'</span></div>';}).join("")):'<p class="text-sm text-stone-500">Aucune échéance dépassée.</p>')
    +((ech30.length-retard.length)?'<p class="mt-2 text-sm text-stone-600">'+(ech30.length-retard.length)+' relance(s) prévue(s) dans les 30 prochains jours.</p>':''))}
  ${card("Dynamique BODACC ("+(b.epci?(esc((g&&g.epcis[b.epci])||"l'EPCI")+(b.com?(" · "+esc(b.com)):"")+(" · "+b.jours+" derniers jours")+(b.annonces?"":" · veille en cours")):(b.jours||"30")+" derniers jours · département 03")+")","Signaux à chaud : créations, défaillances, radiations",
    (b.annonces===null?'<p class="text-sm text-stone-500">Chargement de la veille BODACC…</p>':
     tdbDonut(Object.entries(famBod).sort(function(a,b){return b[1]-a[1];}).slice(0,6).map(function(e,i){return {lib:e[0],n:e[1],coul:(e[0]==="Créations"?"#15803d":(e[0]==="Radiations"?"#a8a29e":(e[0]==="Procédures collectives"?"#dc2626":["#d97706","#2563eb","#7c3aed","#0891b2"][i%4])))};}),90)
    +'<p class="mt-2 text-sm">'+(solde>0?('<b>+'+solde+'</b> : le tissu se renouvelle : plus de créations que de radiations.'):(solde<0?('<b>'+solde+'</b> : plus de radiations que de créations, signal d\'alerte pour le tissu local.'):'Créations et radiations s\'équilibrent.'))+(nbPac?' <b>'+nbPac+' procédure(s) collective(s)</b> : entreprises à contacter en priorité (maintien, reprise).':'')+'</p>'))}
  ${card("Ancrage numérique",pctSite+" % des entreprises suivies ont un site web",
    '<p class="mb-2 text-sm text-stone-600 dark:text-stone-300">Préalable de l\'analyse stratégique et de la prospection numérique.</p>'
    +tdbDonut([{lib:"Avec site web",n:avecSite,coul:"#15803d"},{lib:"Sans site web (priorité terrain)",n:fiches.length-avecSite,coul:"#f59e0b"}],90))}
  </div>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
  ${card("Économie circulaire","Sourcing local et impact des mises en relation",
    tdbLigne("Fournisseurs référencés",four.length,Math.max(four.length,1),"#15803d")
    +tdbLigne("Fournisseurs certifiés / labellisés",fourCert,Math.max(four.length,1),"#2563eb"))}
  ${card("Secteurs d'activité","Répartition des entreprises suivies (les gisements de l'économie circulaire)",
    topSecs.map(function(s){return tdbLigne(s[0],s[1],topSecs[0][1],"#57534e");}).join(""))}
  ${card("Activité de prospection",actTot+" action(s) consignée(s) · "+act30+" sur les 30 derniers jours",
    tdbLigne("Actions sur 30 jours",act30,Math.max(actTot,1),"#2563eb"))}
  ${card("Gisement RH",rhF.length+" diagnostic(s) RH · "+totMet+" emplois potentiels estimés",
    (rhF.length?(topMet.map(function(m){return tdbLigne(m[0]+" · "+m[1].ents+" entreprise(s)",m[1].n,topMet[0][1].n,"#7c3aed");}).join("")+'<p class="mt-1 text-xs text-stone-500">Emplois potentiels estimés par métier (somme des cibles des diagnostics RH), toutes fiches confondues.</p>'):'<p class="text-sm text-stone-500">Aucun diagnostic RH pour l\'instant : généré automatiquement à l\'import d\'une fiche CRM.</p>'))}
  ${card("Suivi DPAE",dpaeFaites+" DPAE documentée(s)"+(dpaeAttente.length?" · "+dpaeAttente.length+" à déposer":""),
    (dpaeAttente.length?(dpaeAttente.slice(0,4).map(function(f){return '<div class="text-sm">• '+esc(f.nom||"?")+' <span class="text-xs text-stone-500">embauche prévue le '+frIso(f.dpae.emb)+' : déclaration à déposer par l\'employeur</span></div>';}).join("")+(dpaeAttente.length>4?('<div class="text-xs text-stone-500">+'+(dpaeAttente.length-4)+' autre(s)</div>'):"")):'<p class="text-sm text-stone-500">Aucune embauche prévue en attente de DPAE.</p>'))}
  ${card("Emplois \u00e0 qualifier (liquidations)",totLiq+" emploi(s) concern\u00e9(s) \u00b7 "+liqF.length+" entreprise(s) en liquidation",
    (liqF.length?(tdbDonut([{lib:"\u00c0 qualifier",n:liqAq,coul:"#f59e0b"},{lib:"En accompagnement",n:liqAc,coul:"#2563eb"},{lib:"Sold\u00e9s",n:liqSo,coul:"#15803d"}],90)
    +topLiq.map(function(m){return tdbLigne(m[0]+" \u00b7 "+m[1].ents+" entreprise(s)",m[1].n,(topLiq[0]?topLiq[0][1].n:1),"#dc2626");}).join("")
    +'<p class="mt-1 text-xs text-stone-500">M\u00e9tiers saisis sur les fiches en liquidation judiciaire ; exclus du gisement RH.</p>'):'<p class="text-sm text-stone-500">Aucune entreprise suivie en liquidation judiciaire.</p>'))}
  </div>
 </div>`;}
function vHome(){return `
 <div class="space-y-6">
  <div>
    ${badge("Économie circulaire · Sourcing fournisseurs local","border border-stone-300 dark:border-stone-600")}
    <h1 class="mt-3 text-3xl font-bold leading-tight">Mettre en lien les clients et les fournisseurs du territoire sur la fonction achat, au service de l'économie circulaire et de la RSE.</h1>
    <p class="mt-3 text-justify text-sm leading-relaxed text-stone-600 dark:text-stone-300">Sato surveille les annonces légales du territoire (BODACC : créations, modifications, procédures collectives) et toute la presse parue sur les entreprises suivies, pour faire remonter chaque signal dès qu'il émerge.
    Chaque alerte peut devenir en un geste une fiche d'entreprise : la fiche CRM consolide les sources publiques, l'analyse stratégique et le diagnostic fournisseur (sincérité et engagement responsable), que l'acheteur (EPCI ou privé) instruit pour identifier son fournisseur responsable.
    Un diagnostic fournisseur et un assistant IA pour analyser, rédiger et se faire coacher complètent la chaîne, de la veille à la mise en relation.</p>
  </div>
  ${(typeof premPasCarte==="function"&&!S.premPas)?premPasCarte():""}
  ${((S.crm.fiches||[]).length)?"":crmPremiereVisite()}
  ${(typeof reglagesCarte==="function")?reglagesCarte():""}
  ${besoinsCarte()}
  ${veilleBodaccCarte()}
  ${rapproBodaccCarte()}
  ${crmTableauBord()}
  ${crmCartoCarte()}
  ${crmStatsCarte()}
  ${card('<span class="font-semibold">Principes de la plateforme</span>',null,`<p class="text-xs leading-relaxed text-stone-600 dark:text-stone-300">Un seul cap : connecter clients et fournisseurs du territoire autour de la fonction achat, au service de l'économie circulaire. Le double signal : un besoin n'est jamais qualifié sur un signal isolé, il doit se confirmer avant d'ouvrir une mission. Le vivier de fournisseurs est ancré localement, croisé entre le répertoire SIRENE, l'achat inclusif et les diagnostics de terrain ; l'acheteur garde la main sur chaque sourcing, à la main levée. Aucune donnée nominative : l'analyse travaille sur des organisations, jamais sur des personnes, et rien ne se conclut sans validation humaine.</p>`)}
 </div>`;}




function vHub(){const h=S.hub;const prov=PROVIDERS.find(p=>p[0]===h.provider);
 return `<div class="space-y-5">
  <div><h1 class="text-2xl font-bold">Assistant IA — analyser, rédiger, coacher</h1>
   <p class="mt-1 max-w-3xl text-sm text-stone-600 dark:text-stone-300">Trois assistants alignés sur la mission de la plateforme : mettre en relation clients et fournisseurs en économie circulaire. Clé API : saisie en session, rien d'autre à configurer. Sans clé : moteur de règles local, aucune donnée ne sort du navigateur.</p></div>
  <div class="mt-5">${card("Assistant",null,`
     <div class="mb-3 flex flex-wrap gap-1">${[["analyser","Analyser"],["rediger","Rédiger"],["coacher","Coacher"],["crm","Interroger le CRM"],["territoire","Territoire"]].map(m=>`<button onclick="S.hub.mode='${m[0]}';render()" class="rounded-xl px-4 py-2 text-sm ${h.mode===m[0]?"bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900":"border border-stone-300 dark:border-stone-600"}">${m[1]}</button>`).join("")}</div>
     ${h.mode==="rediger"?field("hubConsigne","Livrable demandé",h.consigne,"courrier d'approche acheteur ou fournisseur / fiche de mise en relation / synthèse achat responsable"):h.mode==="coacher"?field("hubConsigne","Situation à travailler",h.consigne,"approche d'un acheteur, négociation fournisseur, relance après refus…"):""}
     <div class="mt-3">
      <div class="mb-1 text-sm font-semibold text-stone-700 dark:text-stone-200">${h.mode==="crm"?"Votre question sur la base CRM":(h.mode==="territoire"?"Question ou angle souhaité (optionnel)":"Contenu / contexte")}</div>
      <textarea id="hubInput" rows="6" class="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm dark:border-stone-600 dark:bg-stone-800" placeholder="${h.mode==="crm"?"Ex : je cherche un bureau d'études pour la fabrication sur mesure d'une pelle":(h.mode==="territoire"?"Ex : analyse le territoire, quelles forces économiques, quels gisements d'emplois, quelles priorités d'action…":"Collez une annonce, un article, un extrait de comptes…")}">${esc(h.input)}</textarea>
     </div>
     ${h.mode==="crm"?`<p class="mt-2 text-xs text-stone-500 dark:text-stone-400">La question est envoyée avec l'index des ${((S.crm.fiches||[]).length)} fiche(s) CRM (nom, APE, métiers déduits, sous-traitance). La réponse ne cite que des entreprises présentes dans le CRM.</p>`:""}
     ${h.mode==="territoire"?`<p class="mt-2 text-xs text-stone-500 dark:text-stone-400">Le portrait chiffré du territoire est assemblé puis envoyé avec votre question : annuaire SIRENE (sections dominantes, tailles, communes), fiches CRM et statuts, gisement RH des diagnostics, veille BODACC. Sans clé API, les chiffres locaux s'affichent directement.</p>`:""}
     ${(h.key&&(h.mode==="crm"||h.mode==="territoire"))?`<p class="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900 dark:text-amber-200"><b>Cl&eacute; API active</b> : pour produire la r&eacute;ponse, vos donn&eacute;es (${h.mode==="crm"?"fiches CRM : nom, commune, SIRET, activit&eacute;, effectif, m&eacute;tiers, sous-traitance":"chiffres du territoire : annuaire SIRENE, fiches CRM, gisement RH, veille BODACC"}) seront transmises au fournisseur choisi, hors de votre machine. Aucune donn&eacute;e nominative ne sera envoy&eacute;e.</p>`:""}
     <div class="mt-3">${btn(h.loading?"Traitement…":(h.key?"Lancer l'assistant IA":"Lancer (moteur local)"),"hubRun()","",h.loading)}</div>
     ${h.err?`<p class="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">${esc(h.err)}</p>`:""}
     ${h.sortie?`<div class="mt-3 space-y-2"><div class="mb-1 flex items-center justify-between"><span class="text-sm font-semibold text-stone-700 dark:text-stone-200">Résultat</span><button onclick="navigator.clipboard&&navigator.clipboard.writeText(document.getElementById('hubOut').value)" class="text-xs underline">Copier</button></div><textarea id="hubOut" rows="14" readonly class="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 mono text-xs dark:border-stone-700 dark:bg-stone-900">${esc(h.sortie)}</textarea></div>`:""}`)}
  </div>
  <details class="mt-5 rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-700 dark:bg-stone-800"><summary class="cursor-pointer px-4 py-3 text-sm font-semibold text-stone-600 dark:text-stone-300">⚙️ Paramétrage — modèle &amp; clé API</summary>
   <div class="px-4 pb-4">${card("Modèle",null,`
     <label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Fournisseur</span>
      <select id="hubProv" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">${PROVIDERS.map(p=>`<option value="${p[0]}" ${p[0]===h.provider?"selected":""}>${p[1]}</option>`).join("")}</select></label>
     ${prov[3].length?`<label class="mt-3 block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Modèle</span><select id="hubModel" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">${prov[3].map(m=>`<option value="${m[0]}" ${m[0]===h.model?"selected":""}>${m[1]}</option>`).join("")}</select></label>`
     :`<div class="mt-3">${field("hubUrl","URL de l'API (compatible OpenAI)",h.url,"https://mon-serveur/v1/chat/completions")}</div><div class="mt-3">${field("hubModelCustom","Identifiant du modèle",h.model,"")}</div>`}
     <div class="mt-3"><label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Clé API (vide = moteur local)</span><input id="hubKey" type="password" value="${esc(h.key||"")}" placeholder="sk-…" oninput="hubKeySave(this.value)" class="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>${h.key?'<div class="mt-1 flex items-center gap-2">'+badge("clé enregistrée dans ce navigateur","bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200")+btn("Effacer la clé","hubKeyDel()","px-2 py-1 text-xs")+"</div>":""}</div>
     <p class="mt-2 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">Rappel : ne collez jamais de données de personnes physiques ; le contenu envoyé au fournisseur quitte votre session.</p>
     <div class="mt-3">${btn(h.loading?"Traitement…":(h.key?"Lancer l'assistant IA":"Lancer (moteur local)"),"hubRun()","",h.loading)} ${h.key?badge("Appel distant","bg-green-100 text-green-800"):badge("Moteur local","border border-stone-300 dark:border-stone-600")}</div>`)}
   </details>
 </div>`;}

