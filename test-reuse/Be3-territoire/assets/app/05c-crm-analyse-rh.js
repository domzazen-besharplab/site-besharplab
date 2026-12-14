function crmTime(v){const d=new Date(v||"");return isNaN(d)?"":d.toLocaleDateString("fr-FR");}
function crmAnaInline(t){return esc(t).replace(/\*\*([^*]+)\*\*/g,'<span class="font-semibold">$1</span>');}
function crmAnaP(t){
 return String(t||"").split(/\n+/).map(l=>l.replace(/^\s*[-•]\s*/,"").trim()).filter(l=>l&&!/^MISSIONS_PROPOSEES/i.test(l)).map(l=>/^\*\*.+\*\*$/.test(l)?`<p class="mt-2 font-semibold text-stone-800 dark:text-stone-200">${crmAnaInline(l.replace(/\*\*/g,""))}</p>`:`<p class="mt-2 rounded-xl border-l-2 border-stone-300 pl-3 dark:border-stone-600">${crmAnaInline(l)}</p>`).join("");}
function crmAnaHtml(txt){
 return String(txt||"").split(/(?=##\s)/).map(s=>s.trim()).filter(Boolean).map(s=>{
  const m=s.match(/^##\s*(.+)\n?/);
  if(!m)return `<div class="text-sm leading-relaxed text-stone-700 dark:text-stone-300">${crmAnaP(s)}</div>`;
  const titre=m[1].trim();
  if(/missions?\s*propos/i.test(titre))return "";
  const corps=s.replace(/^##\s*.+\n?/,"").trim();
  return `<h4 class="mt-3 text-xs font-bold uppercase tracking-wider text-stone-500">${esc(titre)}</h4><div class="text-sm leading-relaxed text-stone-700 dark:text-stone-300">${crmAnaP(corps)||'<p class="mt-1 text-xs text-stone-500">Non renseigné par l\'analyse.</p>'}</div>`;
 }).join("");}
const RH_LIB={usinage:["usineur","tourneur","fraiseur","opérateur sur commande numérique"],soudure:["soudeur","chaudronnier","tôlier-traiteur de tôle"],montage:["monteur","assembleur","ajusteur"],elec:["électricien","câbleur","monteur-câbleur"],bat:["maçon","peintre","plâtrier","plombier"],espverts:["paysagiste","élagueur","jardinier"],"espaces verts":["paysagiste","élagueur","jardinier"],paysag:["paysagiste","élagueur","tondeur"],nettoyage:["agent / agente de propreté","chef(fe) d'équipe propreté"],logistique:["cariste","magasinier","préparateur de commandes"],repro:["reprographe","opérateur PAO"],resto:["cuisinier","chef de partie","serveur"],numerique:["développeur","technicien support","opérateur de saisie"],textile:["couturier","blanchisseur"],recup:["conducteur d'engin","opérateur de tri","conducteur de benne"],admin:["comptable","assistant(e) administratif(ve)","secrétaire"],comptab:["comptable","aide-comptable"],financ:["comptable","contrôleur de gestion"],commercial:["commercial","chargé(e) de clientèle"],vente:["vendeur / vendeuse","caissier(ère)"],quali:["contrôleur qualité","technicien qualité"],mainten:["technicien de maintenance","mécanicien d'entretien"],rh:["gestionnaire RH","assistant(e) RH"],achat:["acheteur","approvisionneur"],informat:["technicien informatique","administrateur réseau"],"bureau d'études":["dessinateur-projeteur","technicien méthodes"],produc:["opérateur de production","régleur","chef d'équipe"],fabric:["opérateur de fabrication","régleur"],consult:["consultant","chef(fe) de projet"],manag:["dirigeant(e)","responsable d'équipe"],support:["assistant(e)","technicien"]};
const RH_APE_METIERS={"43.21":["électricien(ne)","câbleur / monteur-câbleur","chargé d'affaires électricité / courant faible"],"43.22":["plombier","chauffagiste","installateur sanitaire"],"43.29":["installateur (climatisation, ascenseurs, réseaux…)","technicien de maintenance","câbleur"],"43.31":["peintre en bâtiment","poseur de revêtements muraux"],"43.32":["menuisier","poseur de menuiseries","agenceur"],"43.33":["poseur de revêtements sols et murs","finisseur"],"43.34":["plâtrier / plaquiste","enduiseur"],"43.39":["finisseur / spécialiste des finitions (à préciser)"],"43.91":["charpentier","couvreur","menuisier industriel"],"43.99":["chef de chantier spécialisé (à préciser)"],"43.13":["chauffagiste","technicien thermicien / frigoriste"],"43.12":["électricien courant faible / contrôles","chef de chantier installation"],"43.11":["électricien d'équipement / tableau","installateur électrique"],"41.20":["chef de chantier","maçon","conducteur de travaux"],"42.11":["conducteur d'engin","chef de chantier travaux publics","canalisateur"],"42.91":["chef de chantier TP","constructeur de routes"],"42.21":["foreur","sondeur"],"33.12":["charpentier métallique","soudeur-monteur","constructeur métallique"],"25.11":["chaudronnier","soudeur","tôlier-formeur"],"25.29":["usineur / fraiseur","ajusteur-monteur","fabricant de machines"],"25.99":["usineur","ajusteur-monteur","opérateur de fabrication"],"25.73":["menuisier / fabricant de menuiseries","opérateur de fabrication bois"],"24.10":["métallurgiste / opérateur sidérurgie","conducteur d'installation"],"22.21":["imprimeur","opérateur PAO / reprographe"],"23.61":["tailleur de pierre","sculpteur","poseur de pierre"],"23.51":["carreleur / mosaïste (matériau)","opérateur de fabrication céramique"],"23.62":["cimentier / bétonnier (fabrication)","conducteur d'installation"],"10.71":["boulanger / boulangère","pâtissier","commercial de vente"],"10.71Z":["boulanger / boulangère","pâtissier","commercial de vente"],"56.10":["cuisinier","serveur / serveuse","plongeur"],"56.21":["cuisinier traiteur","chef de partie"],"55.10":["réceptionniste","gouvernante","agent d'entretien"],"47.11":["vendeur / vendeuse","caissier(ère)","responsable de rayon"],"47.19":["vendeur / vendeuse","responsable de point de vente"],"45.11":["conseiller de vente automobile","mécanicien","préparateur de véhicules"],"45.20":["mécanicien entretien rapide","conseiller de vente pièces"],"45.32":["mécanicien / vendeur pièces détachées","conseiller de vente motos"],"33.14":["réparateur d'équipements électriques","technicien de maintenance","bobineur"],"33.13":["installateur électronique","technicien câblage","assembleur électronique"],"43.20":["électricien d'équipement / tableau","installateur électrique"],"95.22":["réparateur d'équipements électroménagers","technicien de maintenance"],"71.11":["architecte","dessinateur-projeteur","economiste de la construction"],"71.12":["ingénieur BE / structures","dessinateur-projeteur","chargé d'affaires travaux"],"43.1":["électricien(ne)","installateur électrique","chef de chantier installation"],"43":["électricien(ne)","installateur (électricité, plomberie, clim…)","chef de chantier"]};
function crmRhApeMetiers(ape){const c=String(ape||"").trim();if(!c)return null;
 const m=c.match(/^(\d\d)\.?(\d)?(\d)?/);if(!m)return null;
 const k5=m[1]+"."+(m[2]||"")+(m[3]||"");
 const k4=m[1]+"."+(m[2]||"");
 const k2=m[1];
 if(RH_APE_METIERS[k5])return RH_APE_METIERS[k5];
 if(RH_APE_METIERS[k4])return RH_APE_METIERS[k4];
 return RH_APE_METIERS[k2]||null;}
const RH_SECT_METIERS={A:["production agricole","conducteur d'engin","technicien de culture / d'élevage"],B:["conducteur d'engin","opérateur de traitement","technicien géologique"],C:["opérateur de production","régleur","contrôleur qualité","technicien de maintenance"],D:["technicien de maintenance","opérateur de production","conducteur d'installation"],E:["conducteur d'engin","opérateur de tri","technicien de traitement (eau / déchets)"],F:["maçon","chef d'équipe chantier","couvreur","plombier"],G:["vendeur / vendeuse","responsable de rayon","cariste","caissier(ère)"],H:["chauffeur","cariste","agent d'exploitation logistique"],I:["cuisinier","serveur / serveuse","réceptionniste"],J:["développeur","technicien support","chef de projet numérique"],K:["conseiller clientèle","gestionnaire back-office","analyste financier"],L:["gestionnaire locatif","technicien d'entretien immobilier"],M:["consultant","ingénieur d'études","chef de projet"],N:["assistant(e) administratif(ve)","technicien de maintenance","agent d'entretien"],O:["agent administratif","chargé de mission"],P:["enseignant / formateur","coordinateur pédagogique"],Q:["soignant(e)","aide-soignant(e)","agent de service"],R:["technicien spectacle / culture","agent d'accueil"],S:["coiffeur","esthéticien(ne)","agent de réparation"],T:["cœur de métier (à préciser)"],U:["cœur de métier (à préciser)"]};
const RH_SECT_SUPPORTS=["comptabilité / gestion","commercial / relation client","administratif / secrétariat","direction"];
function crmRhLibs(nom){const t=String(nom||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");const out=[];
 Object.keys(RH_LIB).forEach(function(k){if(t.includes(k)||k.includes(t)&&t.length>3){RH_LIB[k].forEach(function(x){if(!out.includes(x))out.push(x);});}});
 return out.slice(0,3);}
function crmRhRep(list,n,cat){const out=[];const len=(list||[]).length;if(!len)return out;
 const base=Math.floor(n/len),rem=n%len;
 for(let i=0;i<len;i++){const nb=(n>=len)?(base+(i<rem?1:0)):((i<n)?1:0);out.push({nom:String(list[i]),cat:cat,nb:nb,libs:crmRhLibs(list[i])});}
 return out;}
function crmRhSect(ape){const d=parseInt(String(ape||""),10);if(!(d>0))return "";
 if(d<=3)return "A";if(d<=9)return "B";if(d<=33)return "C";if(d===35)return "D";if(d<=39)return "E";
 if(d<=43)return "F";if(d<=47)return "G";if(d<=53)return "H";if(d<=56)return "I";if(d<=63)return "J";
 if(d<=66)return "K";if(d===68)return "L";if(d<=75)return "M";if(d<=82)return "N";if(d===84)return "O";
 if(d===85)return "P";if(d<=88)return "Q";if(d<=93)return "R";if(d<=96)return "S";if(d<=98)return "T";return "U";}
function crmRhRatio(e){const st=(e.analyse&&e.analyse.struct)||{};
 if(st.poidsProduction!=null&&+st.poidsProduction>0){const p=Math.min(95,Math.max(30,Math.round(+st.poidsProduction)));return {pct:p,src:"poids de production estimé par l'analyse stratégique ("+p+" %)"};}
 const a=crmRhSect(e.ape||e.act||"");
 const M={A:60,B:65,C:65,D:65,E:65,F:70,G:65,H:60,I:70,J:70,K:70,L:70,M:75,N:70,O:70,P:70,Q:70,R:70,S:70,T:70,U:70};
 if(M[a]!=null)return {pct:M[a],src:"ratio sectoriel de la famille NAF "+a+" ("+(AL_SECTIONS[a]||"secteur")+")"};
 return {pct:70,src:"défaut 70 / 30"};}
function crmRhCore(e){
 const st=(e.analyse&&e.analyse.struct)||{};
 let tot=fourEffMedian(e.effectif);
 if(!tot){const n=parseInt(String(e.effectif||"").replace(/\D/g,""),10);tot=n||0;}
 if(!tot)return false;
 let cores=(st.metiers||[]).slice(0,10),sups=(st.metiersSupport||[]).slice(0,8);
 let mini=false;
 if(!cores.length&&!sups.length){
  const sect=crmRhSect(e.ape||e.act||"");
  cores=(crmRhApeMetiers(e.ape)||RH_SECT_METIERS[sect]||RH_SECT_METIERS.T).slice(0,8);
  sups=(tot>9?RH_SECT_SUPPORTS.slice(0,4):[]);
  mini=true;}
 const r=crmRhRatio(e);
 const grille=tot<=2?"Grille effectif INSEE : 1-2 salariés = dirigeant polyvalent, pas de spécialisation (estimation indicative)."
  :tot<=9?"Grille effectif INSEE : 3-9 salariés = cœur de métier + assistant(e) polyvalent(e), supports externalisés (supports comptés à 0)."
  :"";
 const noteGrille=(grille?grille:"")+(mini?(grille?" ":"")+"Diagnostic minimal : métiers génériques déduits de l'activité principale ("+(e.apeLib||e.ape||"APE non renseignée")+") et de l'effectif"+(e.apeLib||e.ape?" — famille "+(AL_SECTIONS[crmRhSect(e.ape||e.act||"")]||""):"")+". L'analyse stratégique (Étape 1) précisera les métiers réels du site.":"");
 const coreN=tot<=9?tot:Math.max(1,Math.round(tot*r.pct/100));
 const supN=tot<=9?0:Math.max(0,tot-coreN);
 e.rh={date:new Date().toISOString(),eff:tot,pct:r.pct,srcRatio:r.src,noteGrille:noteGrille,mini:mini,coreN:coreN,supN:supN,
  cibles:crmRhRep(cores,coreN,"coeur").concat(crmRhRep(sups,supN,"support"))};
 return true;}
function crmRhGen(){const e=S.crm.edit;if(!e)return;
 if(!crmRhCore(e)){alert("Renseignez la tranche d'effectif INSEE sur la fiche (ex. « 20 à 49 ») : l'estimation RH repose sur sa valeur médiane.");return;}
 if(e.id)store.set("crmFiches",S.crm.fiches);
 render();}
function crmRhAuto(f){if(!f||f.rh)return false;const g=S.crm.edit;S.crm.edit=f;const ok=crmRhCore(f);S.crm.edit=g;if(ok&&f.id)store.set("crmFiches",S.crm.fiches);return ok;}
function crmRhSet(i,v){const e=S.crm.edit;const c=(e.rh&&e.rh.cibles)||[];if(!c[i])return;
 c[i].nb=Math.max(0,parseInt(String(v).replace(/\D/g,""),10)||0);
 if(e.id)store.set("crmFiches",S.crm.fiches);}
function crmRhAdd(cat){const e=S.crm.edit;const n=String(read("crmRhNew")||"").trim();if(!n)return;
 e.rh=e.rh||{cibles:[]};e.rh.cibles.push({nom:n,cat:cat,nb:0,libs:crmRhLibs(n)});if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmRhSup(i){const e=S.crm.edit;if(!e.rh)return;e.rh.cibles.splice(i,1);if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmDpaeSet(k,v){const e=S.crm.edit;e.dpae=e.dpae||{};e.dpae[k]=String(v||"").trim();if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmDpaeOn(v){const e=S.crm.edit;if(!e)return;e.dpae=e.dpae||{};if(!v&&(e.dpae.emb||e.dpae.depot||e.dpae.ref)){if(!confirm("Effacer le suivi DPAE de cette fiche (embauche prévue, date de dépôt, référence) ?")){render();return;}e.dpae.emb="";e.dpae.depot="";e.dpae.ref="";}e.dpae.on=!!v;if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmDpaeFr(v){const p=String(v||"").slice(0,10).split("-");return (p.length===3)?(p[2]+"/"+p[1]+"/"+p[0]):"";}
function crmDpaeEtatHtml(e){const d=e.dpae||{};
 if(!d.emb)return '<p class="mt-3 text-sm text-stone-500">Aucune embauche prévue saisie pour l\'instant. Renseignez une date d\'embauche prévue pour activer le suivi DPAE.</p>';
 if(!d.depot)return '<p class="mt-3 text-sm text-red-600 dark:text-red-400"><b>DPAE à déposer</b> : embauche prévue le '+crmDpaeFr(d.emb)+'. La déclaration relève de l\'employeur et doit précéder l\'embauche (téléservice Urssaf, DSN, ou méthode smartphone).</p>';
 return '<p class="mt-3 text-sm text-green-700 dark:text-green-300"><b>DPAE documentée</b> : déposée le '+crmDpaeFr(d.depot)+', embauche prévue le '+crmDpaeFr(d.emb)+'.'+(d.ref?(' Référence : '+esc(d.ref)+'.'):'')+'</p>';}

const CRM_LIQ_STATS=[["a_qualifier","À qualifier"],["accompagne","En accompagnement"],["solde","Soldé (reclassement organisé)"]];
function crmLiqOn(v){const e=S.crm.edit;if(!e)return;
 if(v){e.liq={on:true,date:(e.liq&&e.liq.date)||"",stat:(e.liq&&e.liq.stat)||"a_qualifier",metiers:(e.liq&&e.liq.metiers)||[]};}
 else{const l=e.liq||{};if((l.metiers||[]).length&&(!confirm("Retirer le suivi de liquidation et effacer les métiers concernés ?"))){render();return;}e.liq={on:false,metiers:[]};}
 if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmLiqSet(k,v){const e=S.crm.edit;if(!e||!e.liq||!e.liq.on)return;e.liq[k]=String(v||"").trim();if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmLiqAdd(){const e=S.crm.edit;if(!e||!e.liq||!e.liq.on)return;const n=String(read("crmLiqNew")||"").trim();if(!n)return;const nb=Math.max(0,parseInt(String(read("crmLiqNb")||"").replace(/\D/g,""),10)||0);e.liq.metiers=e.liq.metiers||[];e.liq.metiers.push({nom:n,nb:nb});if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmLiqNb(i,v){const e=S.crm.edit;if(!e||!e.liq)return;const m=(e.liq.metiers||[])[i];if(!m)return;m.nb=Math.max(0,parseInt(String(v).replace(/\D/g,""),10)||0);if(e.id)store.set("crmFiches",S.crm.fiches);}
function crmLiqDel(i){const e=S.crm.edit;if(!e||!e.liq)return;e.liq.metiers.splice(i,1);if(e.id)store.set("crmFiches",S.crm.fiches);render();}
function crmLiqCarte(e){const l=((e.liq||{}).on)?e.liq:null;
 return card("Liquidation judiciaire — emplois concernés","Saisie manuelle : les emplois saisis ici sortent du gisement RH et alimentent la tuile « Emplois à qualifier » du tableau de bord.",
  '<div class="mb-2"><label class="flex items-center gap-2 text-sm"><input type="checkbox" '+((e.liq||{}).on?"checked":"")+' onchange="crmLiqOn(this.checked)"> Entreprise en liquidation judiciaire</label></div>'
  +(l?(''
   +'<div class="flex flex-wrap items-end gap-2">'
   +'<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Date du jugement</span><input type="date" value="'+esc(l.date||"")+'" onchange="crmLiqSet(\'date\',this.value)" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800"></label>'
   +'<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">État du suivi</span><select onchange="crmLiqSet(\'stat\',this.value)" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">'+CRM_LIQ_STATS.map(function(s){return '<option value="'+s[0]+'"'+(((l.stat||"a_qualifier")===s[0])?" selected":"")+'>'+s[1]+'</option>';}).join("")+'</select></label>'
   +'</div>'
   +'<div class="mt-3 flex flex-wrap items-end gap-2">'
   +'<label class="block"><span class="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">Métier concerné (intitulé)</span><input id="crmLiqNew" class="rounded-xl border border-stone-300 bg-white px-2 py-1 text-sm dark:border-stone-600 dark:bg-stone-800"></label>'
   +'<label class="block"><span class="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">Salariés</span><input id="crmLiqNb" class="w-16 rounded-xl border border-stone-300 bg-white px-2 py-1 text-sm dark:border-stone-600 dark:bg-stone-800" placeholder="0"></label>'
   +btn("Ajouter","crmLiqAdd()","px-2 py-1 text-xs !bg-transparent !text-stone-700 !border !border-stone-300 dark:!text-stone-200")
   +'</div>'
   +(((l.metiers||[]).length)?('<div class="mt-2 overflow-x-auto rounded-xl border border-stone-200 dark:border-stone-700"><table class="w-full text-sm"><tbody>'
    +l.metiers.map(function(m,i){return '<tr class="border-t border-stone-200 dark:border-stone-700"><td class="px-3 py-1.5">'+esc(m.nom)+'</td><td class="px-3 py-1.5 text-right"><input value="'+(m.nb||0)+'" onchange="crmLiqNb('+i+',this.value)" class="w-16 rounded-lg border border-stone-300 bg-white px-2 py-0.5 text-right text-sm dark:border-stone-600 dark:bg-stone-800"></td><td class="px-3 py-1.5 text-right"><button onclick="crmLiqDel('+i+')" class="text-xs underline">Retirer</button></td></tr>';}).join("")
    +'</tbody></table></div>'):'<p class="mt-2 text-xs text-stone-500">Aucun métier saisi pour l\'instant.</p>')
   +'<p class="mt-2 text-[10px] text-stone-500">Effectifs par métier à confirmer auprès du mandataire judiciaire. Le diagnostic RH de la fiche donne la base de départ.</p>'
  ):""));}
const RH_ACTION=[[/élect|elec|câbl/i,"Électricité : titre professionnel « Électricien(ne) installations », habilitation NF C 18-510.","OPCO Mobilités (transport/automobile) ou OPCO ECMO selon branche"],
 [/soud|chaudron|tôl/i,"Soudure : titre professionnel « Soudeur » (141, 135, TIG), coding/qualif en CND.","OPCO ECMO (métallurgie, chaudronnerie)"],
 [/usin|frais|tourn|méca/i,"Usinage : titres professionnels « Usineur sur commandes numériques », régleur presse-injection.","OPCO ECMO"],
 [/maçon|peint|plâtr|plom|couvreur|menuis|charpent/i,"Bâtiment : CQP et titres professionnels de branche (Ferramenta, Constructys).","OPCO Constructys"],
 [/nettoyag|propret/i,"Propreté : CQP agent de propreté, hygiène, remise en état.","OPCO EP (entreprises de proximité)"],
 [/cuisin|resto|serveur|traiteur/i,"Hôtellerie-restauration : CQP cuisine, service en salle, HACCP.","OPCO Hospitality"],
 [/carist|magasin|logist|prépar/i,"Logistique : CACES, titre « Préparateur de commandes », gestionnaire de transport.","OPCO AFI24"],
 [/compt|admin|secrét|assistant/i,"Tertiaire : titres professionnels administratifs (gestionnaire paie, comptable).","OPCO EP / Uniformation"],
 [/vendeur|commercial|caiss/i,"Commerce : titres professionnels vente et CQP branche.","OPCO Commerce"],
 [/inform|numér|dévelop|support/i,"Numérique : titres professionnels du numérique (développeur, infrastructures).","OPCO 2i (numérique et ingénierie)"],
 [/conduct.*engin|travaux publics|route/i,"Travaux publics : CACES engins, titres BTP spécialisés TP.","OPCO Constructys"]];
function crmRhActionTxt(nom){const t=String(nom||"");for(const a of RH_ACTION){if(a[0].test(t))return{f:a[1],o:a[2]};}
 return{f:"Formation : voir les titres professionnels et CQP correspondant au métier (France Travail, CARIF-OREF Auvergne).",o:"OPCO selon la branche de l'entreprise (consulter la fiche de branche sur France Travail)."};}
function crmRhActionHtml(c){
 const a=crmRhActionTxt(c.nom);
 return `<li class="rounded-xl border border-stone-200 px-3 py-2 dark:border-stone-700"><div class="text-sm font-medium">${esc(c.nom)} <span class="text-xs text-stone-500">(${(c.nb||0)} poste(s) potentiel(s))</span></div>
  <div class="mt-1 text-xs text-stone-600 dark:text-stone-300"><span class="font-semibold">Se former :</span> ${esc(a.f)}</div>
  <div class="mt-0.5 text-xs text-stone-600 dark:text-stone-300"><span class="font-semibold">Financer :</span> ${esc(a.o)}</div></li>`;}
