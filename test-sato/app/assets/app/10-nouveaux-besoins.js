// ----------------------------------------------------------------------------- NOUVEAUX BESOINS D'ACHAT DÉTECTÉS (ciblage entreprise ou secteur)
/* Besoins d'achat détectés par la veille : signal informatif vers les fiches CRM.
   Mission Achat retirée de Be#reuse le 12/12/2026 (décision Dominique) :
   l'identification et le sourcing du fournisseur responsable relèvent de l'acheteur. */
const NEED_TERMS=["investit","investissement","extension","agrandit","nouveau site","nouvelle usine","appel d'offres","marché public","chantier","lancement","déménagement","croissance","commande","ouvre une","ouverture d","réemploi","recyclage","valorisation","soumissionnaire","avis d'appel","consultation","externalis","sous-traitance","prestataire","prestation","se dote","s'équipe","s'équipe","équipement","parc machines","outillage","service achats","directeur des achats","recrute un acheteur","recrute une acheteuse","fournisseur","relocalisation","diversification","rachat","cession d'activité","nouveau marché","développe","en croissance","chiffre d'affaires"];
const BESOIN_SECTEURS=[["fonderie & métallurgie",["fonderie","moulerie","métallurgie","usinage","forge","chaudronnerie","acier","découpe","soudage"]],
 ["agroalimentaire",["agroalimentaire","conserverie","laiterie","fromagerie","abattoir","meunerie","biscuiterie"]],
 ["BTP & construction",["btp","construction","bâtiment","travaux publics","second œuvre","gros œuvre"]],
 ["logistique & transport",["logistique","entrepôt","entreposage","transporteur","messagerie","plateforme de distribution"]]];
function besoinEntreprise(txt){const t=String(txt||"").toLowerCase();
 return ((S.crm.fiches||[]).find(function(f){const n=String(f.nom||"").toLowerCase();return n.length>2&&t.indexOf(n)>=0;})||null);}
function besoinSecteur(txt){const t=String(txt||"").toLowerCase();
 return BESOIN_SECTEURS.filter(function(s){return s[1].some(function(m){return t.indexOf(m)>=0;});}).map(function(s){return s[0];});}
function besoinsSignaux(){
 return (S.alertes.list||[]).map(function(a){
  const txt=[a.titre,a.extrait,a.origine,a.source].join(" ").toLowerCase();
  const mis=NEED_TERMS.some(function(t){return txt.indexOf(t)>=0;});
  if(!mis)return null;
  const ent=besoinEntreprise(txt);
  const sect=besoinSecteur(txt);
  if(!ent&&!sect.length)return null;
  return {a:a,ent:ent,sect:sect};
 }).filter(Boolean).slice(-12).reverse();}
function besoinSectFiches(sect){const mots=(BESOIN_SECTEURS.find(function(s){return s[0]===sect;})||[null,[]])[1];
 if(!mots||!mots.length)return [];
 return (S.crm.fiches||[]).filter(function(f){const b=(String(f.nom||"")+" "+String(f.ape||"")+" "+String(f.notes||"")).toLowerCase();
  return mots.some(function(m){return b.indexOf(m)>=0;});});}
function besoinsCarte(){
 const sigs=besoinsSignaux();
 if(!sigs.length)return "";
 const lis=sigs.map(function(s,i){const a=s.a;
  let cible="";
  if(s.ent){cible='<span class="mt-1 block">'+badge("cible entreprise : "+s.ent.nom,"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200")+' <button onclick="crmOpen('+s.ent.id+')" class="font-semibold underline">ouvrir la fiche CRM</button></span>';}
  else{const fs=besoinSectFiches(s.sect[0]);
   cible='<span class="mt-1 block">'+badge("secteur : "+s.sect.join(", "),"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200")+'</span>'
    +(fs.length?'<span class="mt-1 block text-stone-700 dark:text-stone-200">Entreprises du CRM qui peuvent être concernées : '+fs.slice(0,5).map(function(f){return '<button onclick="crmOpen('+f.id+')" class="underline">'+esc(f.nom)+'</button>';}).join(", ")+(fs.length>5?"…":"")+'</span>'
    :'<span class="mt-1 block text-stone-600 dark:text-stone-300">Aucune fiche CRM de ce secteur : créez-en une depuis un SIRET (onglet CRM) pour cibler ce besoin.</span>');}
  return '<li class="rounded-xl border border-amber-200 bg-white p-3 text-xs dark:border-amber-800 dark:bg-stone-900">'
   +(a.lien?'<a href="'+esc(a.lien)+'" target="_blank" rel="noopener" class="font-semibold underline">'+esc(String(a.titre||"").slice(0,160))+'</a>':'<span class="font-semibold">'+esc(String(a.titre||"").slice(0,160))+'</span>')
   +" "+badge(a.origine||a.source||"veille","bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200")
   +(a.date_pub||a.date?" "+badge(alerteDateFr(a),"bg-stone-100 dark:bg-stone-700"):"")
   +'<span class="mt-1 block">'+badge("besoin d'achat détecté","bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200")+'</span>'
   +cible
   +'</li>';}).join("");
 return '<div class="mt-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950"><div class="font-semibold text-amber-900 dark:text-amber-200">Nouveaux besoins d\'achat détectés ('+sigs.length+' signal(s))</div>'
  +'<p class="mt-1 text-xs leading-relaxed text-amber-800 dark:text-amber-300">La veille fait remonter des besoins d\'achat actifs du territoire : investissement, extension, appel d\'offres, commande. Chaque signal est ciblé : une entreprise identifiée du CRM, ou un secteur d\'activité avec les fiches CRM qui peuvent être concernées. La validation reste humaine avant toute approche.</p>'
  +'<ul class="mt-2 space-y-2">'+lis+'</ul></div>';}
function abosCharge(silent){return fetch("/api/abonnements").then(function(r){return r.json();}).then(function(j){S.abos=(j&&j.items)||[];if(!silent)render();}).catch(function(){});}
function abosClear(){["aboNom","aboQ","aboGeo","aboUrl"].forEach(function(i){const e=document.getElementById(i);if(e)e.value="";});}
function abosAjouter(){const t=S.aboType||"presse";const nom=read("aboNom").trim();if(!nom){alert("Donnez un nom à l'abonnement.");return;}
 if(t==="rss"){const u=read("aboUrl").trim();if(!/^https?:\/\//.test(u)){alert("L'adresse du flux RSS doit commencer par http:// ou https://");return;}
  S.abos.push({id:Date.now(),type:"rss",nom:nom,url:u});}
 else{const q=read("aboQ").trim();if(!q){alert("Indiquez une requête presse (ex : métallurgie OR usinage).");return;}
  S.abos.push({id:Date.now(),type:"presse",nom:nom,q:q,geo:read("aboGeo").trim()});}
 abosClear();abosSauver();}
function abosSup(id){S.abos=(S.abos||[]).filter(function(a){return a.id!==id;});abosSauver();}
function abosSauver(){fetch("/api/abonnements",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:S.abos||[]})}).then(function(){abosCharge();}).catch(function(){alert("Enregistrement impossible : le serveur Be#reuse répond mal.");});}
