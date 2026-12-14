// ----------------------------------------------------------------------------- MISSION ACHAT (besoin -> sourcing inclusif -> dossier de mise en relation)
const MISS_CATS={
 nettoyage:{nom:"Nettoyage / propreté",terms:["nettoyage","propreté","cleaning"],compet:["nettoyage"]},
 logistique:{nom:"Logistique / conditionnement",terms:["logistique","conditionnement","entrepôt","emballage","manutention","stockage"],compet:["logistique"]},
 espaces:{nom:"Espaces verts / paysage",terms:["espaces verts","paysage","élagage","jardin","entretien extérieur"],compet:["espverts"]},
 resto:{nom:"Restauration / traiteur",terms:["restauration","traiteur","cantine","cuisine","café"],compet:["resto"]},
 repro:{nom:"Reprographie / impression / mailing",terms:["imprimerie","impression","reprographie","mailing","reliure","affranchissement"],compet:["repro","numerique"]},
 btp:{nom:"Bâtiment / second œuvre",terms:["bâtiment","construction","travaux","peinture","plâtrerie","rénovation"],compet:["bat","elec"]},
 industrie:{nom:"Industrie / production / sous-traitance",terms:["industriel","usinage","production","assemblage","mécanique","sous-traitance"],compet:["usinage","soudure","montage","elec","logistique"]},
 numerique:{nom:"Numérique / saisie / support",terms:["numérique","informatique","saisie","support","téléphonique","numérisation"],compet:["numerique","admin"]},
 admin:{nom:"Administration / accueil / archivage",terms:["accueil","admin","secrétariat","archivage","courrier"],compet:["admin","numerique"]},
 textile:{nom:"Textile / blanchisserie",terms:["blanchisserie","textile","laverie","retoucherie"],compet:["textile"]},
 circulaire:{nom:"Récupération / déchets / économie circulaire",terms:["déchet","récupération","démantèlement","recyclage","ferraille","ressources"],compet:["recup"]},
 autre:{nom:"Autre besoin",terms:[],compet:[]}};
function marchEditObj(base){const e=Object.assign({id:0,client:"",siret:"",cat:"logistique",lieu:"",rayon:100,besoin:"",notes:""},base||{});
 e.besoin=e.besoin||"";e.besoinIA=e.besoinIA||null;
 e.res=e.res||null;e.sel=e.sel||{};e.sloc=e.sloc||{loading:false,res:null,err:""};e.sloc.res=e.sloc.res||null;e.sloc.err=e.sloc.err||"";e.sloc.loading=!!e.sloc.loading;
 e.lsel=e.lsel||{};e.fsel=e.fsel||{};e.loading=!!e.loading;e.err=e.err||"";return e;}
function marchNouveau(){S.march.edit=marchEditObj(null);render();}
function marchDupliquer(id){const f=S.march.fiches.find(x=>x.id===id);if(!f)return;
 S.march.edit=marchEditObj({client:f.client,siret:(f.siret||""),cat:f.cat,lieu:f.lieu,rayon:f.rayon,besoin:f.besoin||f.notes||"",notes:f.notes||""});render();}
function marchLire(){const e=S.march.edit;e.client=read("marchClient")||e.client;e.lieu=read("marchLieu")||e.lieu;e.besoin=read("marchBesoin");e.notes=read("marchNotes")||e.notes;}
function marchTglSel(i){const e=S.march.edit;e.sel[i]=!e.sel[i];render();}
function marchTglF(id){const e=S.march.edit;e.fsel[id]=!e.fsel[id];render();}
const MARCH_STOP=new Set(["besoin","besoins","achat","achats","achatthe","client","clients","fournisseur","fournisseurs","entreprise","entreprises","service","services","sociale","mission","mettre","relation","estime","estimation","pourrait","doit","être","avoir","dans","avec","pour","d'une","d'un"]);
function marchBesoinTerms(e){const cat=MISS_CATS[e.cat]||MISS_CATS.autre;const t=new Set(cat.terms||[]);
 String(e.besoin||"").toLowerCase().split(/[^a-zà-öø-ÿ0-9]+/).forEach(function(w){if(w.length>=5&&!MARCH_STOP.has(w))t.add(w);});
 if(e.besoinIA&&Array.isArray(e.besoinIA.mots))e.besoinIA.mots.forEach(function(w){if(w)t.add(String(w).toLowerCase());});
 return [...t];}
function marchSc(adq,dist,rayon){const b=(adq>=2)?60:((adq===1)?40:10);const r=Math.max(0,(+rayon||100)-(+dist||0))/(+rayon||100);return Math.min(100,Math.round(b+40*r));}
function marchScBadge(sc){return badge(sc+"/100",(sc>=70)?"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":(sc>=40)?"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200":"bg-stone-100 text-stone-500 dark:bg-stone-700");}
function marchAdq(terms,s){const txt=[].concat(s.secteurs||[],s.prestations||[],(s.offres||[]).map(o=>(o.titre||"")+" "+(o.type||""))).join(" ").toLowerCase();
 return (terms||[]).filter(t=>txt.includes(t)).length;}
async function marchSourcing(){const e=S.march.edit;marchLire();e.loading=true;e.err="";e.res=null;e.sel={};render();
 try{const q=new URLSearchParams({adresse:e.lieu,rayon:""+e.rayon,kind:"EA,EATT,ESAT,EI,AI,ACI,ETTI"});
  const r=await fetch("/api/inclusion?"+q.toString(),{cache:"no-store"});const j=await r.json();
  if(!j.ok){e.err=j.erreur==="TOKEN_MANQUANT"?("Activation requise : token du Marché de l'inclusion absent de marche-cle.json sur le Mac mini. La demande se fait via le formulaire de contact de lemarche.inclusion.gouv.fr, le jeton apparaît ensuite dans votre espace utilisateur."):(j.erreur+" : "+(j.message||""));}
  else{const terms=marchBesoinTerms(e);j.structures.forEach(s=>{s.adq=marchAdq(terms,s);s.score=marchSc(s.adq,s.dist,e.rayon);});j.structures.sort((a,b)=>(b.score-a.score)||((+a.dist||0)-(+b.dist||0)));e.res=j;}
 }catch(err){e.err="Requête impossible : le serveur du Mac mini est-il lancé ?";}
 e.loading=false;render();}
function marchFiches(e){return (S.fourn.fiches||[]).filter(f=>e.fsel[f.id]);}
function marchScore(e){const cat=MISS_CATS[e.cat]||MISS_CATS.autre;
 const sel=e.res&&e.res.ok?(e.res.structures||[]).filter((s,i)=>e.sel[i]):[];
 const fich=marchFiches(e);
 const dists=sel.map(s=>+s.dist||0).filter(d=>d>=0);
 const local=dists.filter(d=>d<=50).length;
 const types={};sel.forEach(s=>{types[s.type]=(types[s.type]||0)+1;});
 const comps=[];(cat.compet||[]).forEach(c=>{if(fich.some(f=>(f.compet||[]).includes(c)))comps.push(c);});
 const presta=new Set();sel.forEach(s=>(s.prestations||[]).forEach(p=>presta.add(p)));
 const loc=(e.sloc&&e.sloc.res&&e.sloc.res.ok)?(e.sloc.res.entreprises||[]).filter((x,i)=>e.lsel&&e.lsel[i]):[];
 const dmoy=dists.length?Math.round(dists.reduce((a,b)=>a+b,0)/dists.length):0;
 const partLocale=sel.length?Math.round(100*local/sel.length):0;
 const prox=dists.length?Math.round(100*Math.max(0,(2*e.rayon-dmoy))/(2*e.rayon)):0;
 const partInc=(sel.length+loc.length+fich.length)?Math.min(100,Math.round(100*sel.length/Math.max(1,sel.length+loc.length))):0;
 const indice=Math.round(0.4*partLocale+0.3*prox+0.3*partInc);
 const clause=sel.length?(local===sel.length?"Clause sociale pleinement actionnable : 100 % du sourcing inclusif est local (< 50 km).":local>0?"Clause sociale actionnable, à consolider par des relances de proximité.":"Périmètre inclusif identifié, mais au-delà de 50 km : arbitrage transport / impact à trancher avec l'acheteur."):"";
 const txt=missTexte(e,sel,fich,cat,dmoy,local);
 return {sel,fich,loc,local,dmoy,partLocale,prox,partInc,indice,types,comps,presta:[...presta],clause,txt};}
function missTexte(e,sel,fich,cat,dmoy,local){
 const locN=(e.sloc&&e.sloc.res&&e.sloc.res.ok)?(e.sloc.res.entreprises||[]).filter((x,i)=>e.lsel&&e.lsel[i]).length:0;
 if(!sel.length&&!fich.length&&locN===0)return "";
 const tn={};sel.forEach(s=>{const k=INCL_NOMS[s.type]||s.type||"structure inclusive";tn[k]=(tn[k]||0)+1;});
 const tpart=Object.entries(tn).map(x=>x[1]+" "+x[0]).join(", ");
 const parts=[];
 parts.push("Pour son besoin « "+cat.nom+" »"+(e.lieu?", au "+e.lieu:"")+(e.besoin?" ("+String(e.besoin).trim().slice(0,140)+")":"")+", "+(e.client||"l’entreprise commanditaire")+" mobilise "+sel.length+" structure(s) de l’achat inclusif ("+tpart+"), à une distance moyenne de "+dmoy+" km, dont "+local+" à moins de 50 km.");
 if(fich.length){const v=fich.filter(f=>(cat.compet||[]).some(c=>(f.compet||[]).includes(c))).map(f=>f.nom);
 parts.push("Sont également associés "+fich.length+" fournisseur(s) du territoire"+(v.length?", dont "+v.join(", ")+", présentant des compétences directement en lien avec le besoin.":" diagnostiqués sur le terrain."));}
 if(locN>0){parts.push("Le sourcing local (répertoire SIRENE) a par ailleurs identifié "+locN+" entreprise(s) active(s) du territoire correspondant à la catégorie de besoin, mobilisables en sous-traitance ou co-traitance.");}
 parts.push("Cette mise en relation constitue une preuve d’achat responsable valorisable en reporting RSE (CSRD) et en clause sociale d’exécution.");
 parts.push("Méthode de valorisation : chaque résultat est scoré besoin/résultat sur 100 (60 pts d’adéquation entre l’expression du besoin et l’activité déclarée, 40 pts de proximité relative au rayon de sourcing) ; l’indice d’impact local du tableau agrège 40 % part locale < 50 km, 30 % proximité, 30 % part inclusive.");
 return parts.join(" ");}
function marchCopierTxt(id){const m=S.march.fiches.find(x=>x.id===id);if(m&&m.score&&m.score.txt&&navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(m.score.txt).catch(function(){});}
function marchSauver(){const e=S.march.edit;marchLire();const sc=marchScore(e);const nl=(sc.loc||[]);
 const m={id:Date.now(),client:e.client,siret:e.siret,cat:e.cat,lieu:e.lieu,rayon:e.rayon,besoin:e.besoin,notes:e.notes,besoinIA:e.besoinIA||null,
  structures:sc.sel.map(s=>({nom:s.nom,slug:s.slug,siret:s.siret,type:s.type,ville:s.ville,cp:s.cp,dist:s.dist,adq:s.adq,score:s.score,prestations:s.prestations||[],secteurs:s.secteurs||[],site:s.site})),
  locaux:nl.map(x=>({nom:x.nom,siret:x.siret,siren:x.siren,ape:x.ape,commune:x.commune,cp:x.cp,dist:x.dist,effectif:x.effectif,adq:x.adq,score:x.score})),
  fiches:sc.fich.map(f=>({id:f.id,nom:f.nom,lieu:f.lieu,score:f.score})),
  score:{n:sc.sel.length,nl:nl.length,nf:sc.fich.length,local:sc.local,dmoy:sc.dmoy,partLocale:sc.partLocale,prox:sc.prox,partInc:sc.partInc,indice:sc.indice,types:sc.types,comps:sc.comps,presta:sc.presta,clause:sc.clause,txt:sc.txt},
  exercise:new Date().getFullYear(),timestamp:new Date().toISOString()};
 if(e.crm!=null)m.crm=e.crm;
 S.march.fiches.push(crmLienMission("march",m));store.set("missionFiches",S.march.fiches);S.march.edit=null;render();}
function marchAnnuler(){S.march.edit=null;render();}
function marchSup(id){S.march.fiches=S.march.fiches.filter(m=>m.id!==id);store.set("missionFiches",S.march.fiches);render();}
function marchTglL(i){const e=S.march.edit;e.lsel[i]=!e.lsel[i];render();}
async function marchSourcer(){const e=S.march.edit;marchLire();e.sloc.loading=true;e.sloc.err="";e.sloc.res=null;e.lsel={};render();
 try{const q=new URLSearchParams({adresse:e.lieu,rayon:""+e.rayon,cat:e.cat});
  const r=await fetch("/api/sirenes?"+q.toString(),{cache:"no-store"});const j=await r.json();
  if(!j.ok){e.sloc.err=(j.erreur+" : "+(j.message||"")).trim();}
  else{const terms=marchBesoinTerms(e);(j.entreprises||[]).forEach(x=>{x.adq=(terms||[]).filter(t=>(String(x.nom||"")+" "+String(x.ape||"")).toLowerCase().includes(t)).length;x.score=marchSc(x.adq,x.dist,e.rayon);});(j.entreprises||[]).sort((a,b)=>(b.score-a.score)||((+a.dist||0)-(+b.dist||0)));e.sloc.res=j;}
 }catch(err){e.sloc.err="Requête impossible : le serveur du Mac mini est-il lancé ?";}
 e.sloc.loading=false;render();}
async function marchMatching(){const e=S.march.edit;if(!e)return;
 if(e.loading||e.sloc.loading)return;
 try{await marchSourcing();}catch(_){}
 try{await marchSourcer();}catch(_){}}
async function marchBesoinIA(){const e=S.march.edit;if(!e)return;marchLire();const t=String(e.besoin||"").trim();
 if(!t){alert("Décrivez d'abord le besoin en expression libre, puis relancez l'analyse.");return;}
 e.besoinIA={loading:true,err:"",resume:"",mots:[],cat:""};render();
 let cfg=null;try{cfg=await iaConfigFetch();}catch(_){}
 if(!(cfg&&cfg.key)){
  const cat=marchCatDepuis(t);const mots=[...new Set(t.toLowerCase().split(/[^a-zà-öø-ÿ0-9]+/).filter(w=>w.length>=5&&!MARCH_STOP.has(w)))].slice(0,10);
  e.besoinIA={loading:false,err:"",resume:"Analyse locale (sans IA) : catégorie détectée « "+((MISS_CATS[cat]||{}).nom||"aucune")+" », "+mots.length+" mot(s)-clé extrait(s) de l'expression libre.",mots:mots,cat:cat};
  if(cat)e.cat=cat;render();return;}
 try{const prov=(cfg.provider==="custom"&&cfg.endpoint)?cfg.endpoint:"https://api.mistral.ai/v1/chat/completions";
  const r=await fetch(prov,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+cfg.key},
   body:JSON.stringify({model:cfg.model||"mistral-medium-latest",temperature:0.2,messages:[
    {role:"system",content:"Tu es acheteur dans une plateforme d'économie circulaire. Analyse le besoin d'achat exprimé librement. Réponds STRICTEMENT en JSON, sans texte autour : {\"resume\":\"une phrase de synthèse du besoin\",\"categorie\":\"une de ces catégories : "+Object.keys(MISS_CATS).join(", ")+"\",\"mots\":[\"mots-clés de recherche de fournisseurs, en minuscules\"]}."},
    {role:"user",content:t}]})});
  const j=await r.json();let txt=String((j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)||"");
  const m=txt.match(/\{[\s\S]*\}/);if(!m)throw new Error("réponse illisible");
  const a=JSON.parse(m[0]);const catProp=String(a.categorie||a["catégorie"]||a.cat||"");
  const catKey=Object.keys(MISS_CATS).find(function(k){return k===catProp.toLowerCase()||MISS_CATS[k].nom.toLowerCase()===catProp.toLowerCase();})||"";
  e.besoinIA={loading:false,err:"",resume:String(a.resume||"").slice(0,400),mots:(a.mots||[]).map(function(w){return String(w).toLowerCase();}).slice(0,12),cat:catKey};
  if(catKey)e.cat=catKey;
 }catch(err){e.besoinIA={loading:false,err:"IA indisponible : "+String(err).slice(0,120),resume:"",mots:[],cat:""};}
 render();}
const NEED_TERMS=["investit","investissement","extension","agrandit","nouveau site","nouvelle usine","appel d'offres","marché public","chantier","lancement","déménagement","croissance","commande","ouvre une","ouverture d","réemploi","recyclage","valorisation","soumissionnaire","avis d'appel","consultation","externalis","sous-traitance","prestataire","prestation","se dote","s'équipe","s'équipe","équipement","parc machines","outillage","service achats","directeur des achats","recrute un acheteur","recrute une acheteuse","fournisseur","relocalisation","diversification","rachat","cession d'activité","nouveau marché","développe","en croissance","chiffre d'affaires"];
function marchCatDepuis(txt){let best="",bs=0;Object.entries(MISS_CATS).forEach(function(x){if(x[0]==="autre")return;const n=x[1].terms.filter(function(t){return txt.indexOf(t)>=0;}).length;if(n>bs){bs=n;best=x[0];}});return best;}
function marchPresseArts(){const p=(S.presse&&S.presse.articles)||[];
 if(Array.isArray(p)&&p.length)return p;
 const out=[];((S.alertes&&S.alertes.list)||[]).forEach(function(a){if(!a)return;
  out.push({titre:a.titre||"",lien:a.lien||"",source:a.origine||a.source||"",date:String(a.date||a.at||"").slice(0,10)});});
 return out;}
function marchSignaux(){const arts=marchPresseArts();const out=[];
 if(!Array.isArray(arts))return out;
 arts.forEach(function(a,i){const txt=(String(a.titre||"")+" "+String(a.source||"")).toLowerCase();
  const verbes=NEED_TERMS.filter(function(t){return txt.indexOf(t)>=0;});
  const cat=marchCatDepuis(txt);
  if(cat||verbes.length)out.push({i:i,titre:a.titre||"",source:a.source||"",date:a.date||"",lien:a.lien||"",cat:cat||"autre",verbes:verbes});});
 return out;}
function marchAlerte(){const sigs=marchSignaux();
 if(!sigs.length)return "";
 const lis=sigs.slice(0,6).map(function(g){const c=MISS_CATS[g.cat]||MISS_CATS.autre;
  return '<li class="text-xs"><span class="font-medium">'+esc(String(g.titre).slice(0,140))+"</span> — "+esc(g.source)+(g.date?" ("+esc(g.date)+")":"")+" "+badge(c.nom,"bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200")+(g.verbes.length?" "+badge(g.verbes.slice(0,2).join(", "),"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"):"")+' <button onclick="marchDepuisPresse('+g.i+')" class="font-semibold underline">proposer une mission d’achat</button></li>';}).join("");
 return '<div class="mt-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950"><div class="font-semibold text-amber-900 dark:text-amber-200">Nouveaux besoins d’achat détectés ('+sigs.length+' signal(s) presse) — à prospecter</div><p class="mt-1 text-xs text-amber-800 dark:text-amber-300">La veille presse fait remonter des signaux d’activité (investissement, extension, appel d’offres, commande). Chaque signal peut devenir une proposition de Mission Achat auprès du commanditaire.</p><ul class="mt-2 space-y-2">'+lis+"</ul></div>";}
function marchDepuisPresse(i){const sig=marchSignaux().filter(function(g){return g.i===i;})[0]||null;
 const arts=marchPresseArts();const a=arts[i]||null;
 S.march.edit=marchEditObj({cat:(sig&&sig.cat)||"autre",lieu:(S.geo&&S.geo.nom)||"",notes:("Signal presse : "+String((a&&a.titre)||"")+(a&&a.lien?" — "+a.lien:""))});
 go("march");}
