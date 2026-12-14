// ----------------------------------------------------------------------------- CRM (fiche entreprise -> prospection -> missions)
const CRM_STATUTS=[["importe","Importé"],["a_qualifier","À qualifier"],["a_contacter","À contacter"],["en_cours","En cours"],["mission","Mission ouverte"],["sans_suite","Sans suite"]];
const CRM_STATUT_CLASS={importe:"italic border border-stone-300 bg-stone-50 text-stone-400",a_qualifier:"border border-stone-300 dark:border-stone-600",a_contacter:"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",en_cours:"bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",mission:"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",sans_suite:"bg-stone-100 text-stone-500 dark:bg-stone-700"};
const CRM_TOUCHES=["appel","courriel","courrier","rencontre","salon","terrain","veille","relance","autre"];
const CRM_MISSIONS={bmo:"Mission BMO (besoin de main d'œuvre)"}; /* « Mission Achat » retirée le 12/12/2026 */
function crmNom(id){return (S.crm.fiches||[]).find(function(x){return x.id===id;})||null;}
async function crmRechercher(){
 const v=(read("crmSiret")||"").trim();
 if(!v){alert("Saisissez un SIRET, un SIREN ou un nom d'entreprise, puis cliquez sur « Rechercher ».");return;}
 const digits=v.replace(/\D/g,"");
 const q=(digits.length===9||digits.length===14)?digits:v;
 S.crm.res={loading:true,err:"",q:v,list:null};render();
 try{
  const j=await fetch("/api/recherche-entreprises?q="+encodeURIComponent(q)+"&per_page=8",{cache:"no-store"}).then(r=>r.json());
  S.crm.res={loading:false,err:"",q:v,list:(j.results||[]).map(function(e){
   const sg=(e.siege||{});
   return{nom:(e.nom_complet||e.nom_raison_sociale||"").trim(),siren:e.siren||"",siret:sg.siret||e.siren||"",commune:sg.libelle_commune||"",cp:sg.code_postal||"",actif:(e.etat_administratif!=="F")}})};
 }catch(err){S.crm.res={loading:false,err:"Répertoire SIRENE indisponible : "+String(err).slice(0,100),q:v,list:null};}
 render();}
function crmExiste(r){
 const num=String((r&&(r.siret||r.siren))||"").replace(/\D/g,"");
 if(!num)return null;
 return (S.crm.fiches||[]).find(function(x){const xs=String(x.siret||"").replace(/\D/g,"");
  return xs&&(xs===num||(num.length===9&&xs.slice(0,9)===num)||(xs.length===9&&num.slice(0,9)===xs));})||null;}
function crmLocaux(q){
 const t=String(q||"").trim().toLowerCase();if(!t)return [];
 const td=t.replace(/\D/g,"");
 return (S.crm.fiches||[]).filter(function(f){const nom=String(f.nom||"").toLowerCase();
  return nom.indexOf(t)>=0||String(f.commune||"").toLowerCase()===t||(td.length>=3&&String(f.siret||"").replace(/\D/g,"").indexOf(td)>=0);}).slice(0,6);}
function crmChoisir(i){
 const r=(S.crm.res&&S.crm.res.list||[])[i];if(!r)return;
 const existante=crmExiste(r);
 if(existante){crmOpen(existante.id);return;}
 const el=document.getElementById("crmSiret");if(el)el.value=r.siret||r.siren;
 crmNouveau();}
function crmNouveau(){const siret=read("crmSiret").replace(/\D/g,"");
 if(siret.length!==9&&siret.length!==14){alert("La fiche CRM démarre toujours par un numéro SIRET (14 chiffres) ou SIREN (9 chiffres).");return;}
 S.crm.edit={id:null,nom:"",siret:siret,commune:"",cp:"",ape:"",apeLib:"",tel:"",portable:"",cert:"",forme:"",effectif:"",creation:"",site:"",contact:"",notes:"",statut:"a_qualifier",qualification:{besoin:"",decideur:"",echeance:"",budget:""},touches:[],missions:[],data:null,err:"",presse:null,etabs:null,etabsTotal:0,sect:null,lbbx:null,icpex:null,loading:false,timestamp:""};
 crmLancer();}
function crmOpen(id){const f=(S.crm.fiches||[]).find(x=>x.id===id);if(!f)return;
 /* Verrou multi-utilisateurs (vague 3 / C9) : une fiche ouverte ailleurs (autre
    onglet ou autre appareil synchronise) est signalee avant ouverture. */
 const v=crmVerrou();
 if(v&&v.sess!==CRM_SESS&&v.id===f.id&&Date.now()-(v.ts||0)<15*60000){
  if(!confirm("Cette fiche (« "+(f.nom||"?")+" ») semble déjà ouverte dans une autre fenêtre ou sur un autre appareil (session "+(v.dev||"inconnue")+"). Deux saisies en parallèle risquent de s'écraser mutuellement. Ouvrir quand même ?"))return;}
 crmVerrouSet(f);
 f.qualification=f.qualification||{besoin:"",decideur:"",echeance:"",budget:""};f.touches=f.touches||[];f.missions=f.missions||[];f.presse=f.presse||null;f.analyse=f.analyse||null;f.analyseMarche=f.analyseMarche||null;f.sitePages=f.sitePages||null;f.etabs=f.etabs||null;f.etabsTotal=f.etabsTotal||0;f.sect=f.sect||null;f.lbbx=f.lbbx||null;f.icpex=f.icpex||null;f.apeLib=f.apeLib||"";f.tel=f.tel||"";f.portable=f.portable||"";f.cert=f.cert||"";f.stratMsg=f.stratMsg||"";f.rh=f.rh||null;
 S.crm.edit=f;render();}
