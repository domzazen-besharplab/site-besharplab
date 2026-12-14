function srcIaCleSave(){const k=String(read("srcIaCle")||"").trim();S.iaCle=k;store.set("iaCle",S.iaCle);render();}
function srcIaCleAuto(v){const k=String(v||"").trim();if(k!==S.iaCle){S.iaCle=k;store.set("iaCle",S.iaCle);}}
function srcIaCleDel(){S.iaCle="";store.set("iaCle","");render();}
async function srcLancer(){const v=read("siret").replace(/\D/g,"");
 if(v.length!==9&&v.length!==14){alert("Numéro SIRET (14 chiffres) ou SIREN (9 chiffres) requis.");return;}
 S.src.siren=v;S.src.loading=false;
 S.src.result=null;S.src.loading=true;render();
 try{const e=await fetch("/api/entreprise?siret="+encodeURIComponent(v),{cache:"no-store"}).then(r=>r.json()).catch(()=>null);
  S.src.result=srcNorm(e,null,null,null,null,v);
 }catch(_){S.src.result="inconnu";}
 S.src.loading=false;render();}
function crmDepuisSrc(siret){siret=String(siret||"").replace(/\D/g,"");if(!siret)return;
 go("crm");
 const el=document.getElementById("crmSiret");if(el)el.value=siret;
 alert("SIRET pré-rempli dans l'onglet CRM : appuyez sur « Créer et pré-remplir » pour lancer la fiche.");}
const CNT_ETATS={ok:["opérationnel","bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"],alerte:["dégradé","bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"],ko:["indisponible","bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"]};
async function cntCharger(force){S.cnt=S.cnt||{loading:false,items:null,ts:0};
 if(S.cnt.loading)return;
 if(S.cnt.items&&S.cnt.ts&&!force&&Date.now()-S.cnt.ts<300000)return;
 S.cnt.loading=true;render();
 try{const r=await fetch("/api/connecteurs",{cache:"no-store"}).then(r=>r.json());
  if(r&&r.ok){S.cnt.items=(r.connecteurs||[]).filter(function(c){return c&&c.id!=="lbb"&&c.id!=="pappers";});S.cnt.ts=Date.now();}
 }catch(_e){}
 S.cnt.loading=false;render();}
function srcFRDate(iso){if(!iso||!/^\d{4}-\d{2}-\d{2}/.test(iso))return iso||"";const p=iso.split("-");return p[2]+"/"+p[1]+"/"+p[0];}
const SRC_NATURES={"5499":"SARL","5710":"SAS / SASU","5385":"SASU","5505":"SA","1000":"Entrepreneur individuel","5765":"EIRL / auto-entrepreneur","5202":"Société en commandite simple"};
function srcNorm(e,b,m,l,ic,siren){
 const lbbC=(l&&l.ok&&Array.isArray(l.companies))?l.companies:[];
 const icpeC=(ic&&ic.ok&&Array.isArray(ic.installations))?ic.installations:[];
 const ent=(e&&e.ok)?e.entreprise:null;
 const avis=(b&&b.ok)?(b.annonces||[]):[];
 const boamp=(m&&m.ok&&Array.isArray(m.avis))?m.avis.map(a=>{const c=a.champs||{};return {idweb:a.idweb,acheteur:c["Nom de l'organisme acheteur"]||"",objet:(c["Objet du marché"]||"").slice(0,180),date:c["Date limite de réception des offres"]||c["Date et heure limites de remise des plis"]||""};}):[];
 if(!ent&&!avis.length&&!boamp.length&&!lbbC.length&&!icpeC.length)return "inconnu";
 const ev=avis.map(a=>{const j=(a&&a.jugement)?(()=>{try{const o=JSON.parse(a.jugement);return(o.nature||o.famille||"")+(o.date?" — décision du "+srcFRDate(o.date):"")}catch(_){return a.typeavis_lib||""}})():a.typeavis_lib;
  return [srcFRDate(a.dateparution),a.familleavis_lib||"—",j||a.typeavis_lib||"—"];});
 const fin=ent&&ent.finances?Object.keys(ent.finances).sort().pop():null;
 const fres=fin?(ent.finances[fin]||{ }):{};
 const sg=ent?(ent.siege||{ }):{};
 return {siren:ent?ent.siren:siren,
  ident:siren,
  siret:(siren.length===14?siren:""),
  nom:(ent&&ent.nom_complet)?ent.nom_complet:((avis[0]&&avis[0].commercant)||("Entreprise "+siren)),
  forme:ent?(SRC_NATURES[ent.nature_juridique]||("nature juridique "+ent.nature_juridique)):"—",
  commune:sg.libelle_commune?((sg.code_postal||"")+" "+sg.libelle_commune+" ("+(sg.region||"")+")"):"—",
  creee:ent?srcFRDate(ent.date_creation):"—",
  ape:sg.activite_principale?("Code NAF "+sg.activite_principale+" — section "+(ent.section_activite_principale||"?")):"—",
  effectif:ent&&ent.tranche_effectif_salarie?("Tranche "+ent.tranche_effectif_salarie+(ent.annee_tranche_effectif_salarie?" ("+ent.annee_tranche_effectif_salarie+")":"")):"—",
  ca:(fres&&fres.ca)?((Math.round(fres.ca/10000)/100).toLocaleString("fr-FR")+" M€ ("+fin+") — résultat net "+(((fres.resultat_net||0)/1000).toLocaleString("fr-FR")+" k€")):"— (dernier exercice publié : "+(fin||"aucune")+")",
  icpe:icpeC.length?((icpeC.filter(i=>i.cible).map(i=>i.regime).join(" / ")||"—")+" — "+icpeC.reduce((a,i)=>a+i.rubriques.length,0)+" rubrique(s)"+((icpeC[0].seveso&&icpeC[0].seveso!=="Non Seveso")?" — "+icpeC[0].seveso:"")):"aucune installation classée (base Géorisques)",
  evenements:ev.length?ev:[["—","—","Aucune annonce BODACC trouvée pour ce numéro"]],boamp:boamp,lbb:{companies:lbbC,cible:!!(l&&l.ok&&l.cible_trouvee)},icpe:{installations:icpeC,total:(ic&&ic.ok)?ic.total:0}};}
function geoSet(k,v){S.geo[k]=v;if(k==="echelle"||k==="nom"){S.geo.nom="";S.geo.code="";S.geo.cps=[];S.geoResultats=null;S.presse={loading:false,articles:null,req:"",moteur:""};}store.set("geo",S.geo);render();}
async function geoChercher(){const nom=(read("geoNom")||"").trim();S.geo.rech=nom;if(!nom)return;render();
 const e=S.geo.echelle;let url;
 if(e==="region")url="https://geo.api.gouv.fr/regions?nom="+encodeURIComponent(nom)+"&fields=nom,code";
 else if(e==="departement")url="https://geo.api.gouv.fr/departements?nom="+encodeURIComponent(nom)+"&fields=nom,code";
 else if(e==="epci")url="https://geo.api.gouv.fr/epcis?nom="+encodeURIComponent(nom)+"&fields=nom,code,codesDepartements";
 else url="https://geo.api.gouv.fr/communes?nom="+encodeURIComponent(nom)+"&fields=nom,codesPostaux,code&limit=5";
 try{const r=await fetch(url,{cache:"no-store"});const d=await r.json();S.geoResultats=Array.isArray(d)?d:[];}catch(_){S.geoResultats=[];}
 render();}
function geoChoisir(i){const g=(S.geoResultats||[])[i];if(!g)return;S.geo.nom=g.nom;S.geo.code=g.code;S.geo.cps=g.codesPostaux||[];S.geoResultats=null;store.set("geo",S.geo);render();}
function srcReset(){S.src={siren:"",result:null};render();}

