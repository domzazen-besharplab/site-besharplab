// ----------------------------------------------------------------------------- ALERTES DE VEILLE (scans serveur, en continu 1x/h)
async function alertesCharge(){S.alertes.loading=true;
 const auj=new Date().toLocaleDateString("sv");const hier=new Date(Date.now()-864e5).toLocaleDateString("sv");
 try{const r=await fetch("/api/alertes",{cache:"no-store"}).then(function(x){return x.json();});
  if(r&&r.ok){S.alertes.list=(r.alertes||[]).filter(function(a){const j=String((a&&a.at)||(a&&a.date)||"").slice(0,10);return !j||j>=auj;});S.alertes.scans=(r.scans||[]);}}catch(_e){}
 S.alertes.loading=false;
 const vu=store.get("alertesVu",[]);
 S.alertes.nouvelles=alerteRecentes().filter(function(a){return a&&a.cle&&vu.indexOf(a.cle)<0;}).slice(0,6);
 const vus2=alerteRecentes().map(function(a){return a&&a.cle;}).filter(Boolean);
 if(vus2.length)store.set("alertesVu",vus2.slice(-300));
 render();}
function alerteDateFr(a){const s=String((a&&a.date_pub)||((a&&a.date)||""));const m=s.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);return m?(m[3]+"/"+m[2]+"/"+m[1]+(m[4]?" "+m[4]+"h"+m[5]:"")):s.slice(0,16);}
function alerteVeilleBlob(a){return [a.titre,a.extrait,a.origine,a.source].join(" ").toLowerCase();}
function alerteVeilleMots(s){return String(s||"").toLowerCase().split(/[^\wÀ-ÿ'-]+/).filter(function(w){return w.length>=3;});}
function alerteVeilleMission(a,m){
 if(!m)return true;const t=String(a.type||"").toLowerCase();
 if(m==="achat")return t.indexOf("achat")>=0||t.indexOf("offre")>=0;
 if(m==="veille")return t.indexOf("abonnement rss")>=0;
 return true;}
function alerteRecentes(){const f=S.veiF||{};const terr=alerteVeilleMots(f.territoire),dom=alerteVeilleMots(f.domaine);
 return (S.alertes.list||[]).filter(function(a){const b=alerteVeilleBlob(a);
  if(!alerteVeilleMission(a,f.mission))return false;
  if(terr.length&&!terr.some(function(m){return b.indexOf(m)>=0;}))return false;
  if(dom.length&&!dom.some(function(m){return b.indexOf(m)>=0;}))return false;
  return true;});}
