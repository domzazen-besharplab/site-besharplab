const CRM_SESS=Math.random().toString(36).slice(2,10);
function crmVerrou(){try{return JSON.parse(localStorage.getItem("be3-crmVerrou"))||null;}catch(_){return null;}}
function crmVerrouSet(f){try{localStorage.setItem("be3-crmVerrou",JSON.stringify({sess:CRM_SESS,id:f&&f.id,nom:f&&f.nom,ts:Date.now(),dev:store.get("devNom","")}));}catch(_){}}
function crmVerrouClear(){try{const v=crmVerrou();if(v&&v.sess===CRM_SESS)localStorage.removeItem("be3-crmVerrou");}catch(_){}}
function crmFermer(){crmVerrouClear();S.crm.edit=null;render();}
async function crmInclusionVerif(){const e=S.crm.edit;if(!e)return;const v=String(e.siret||"").replace(/\D/g,"");
 if(v.length!==14&&v.length!==9){alert("La réconciliation data·inclusion démarre par un SIRET (14 chiffres) ou SIREN (9 chiffres).");return;}
 e.incl={loading:true,res:null,err:""};render();
 try{const r=await fetch("/api/inclusion-referentiel?siret="+v,{cache:"no-store"});const j=await r.json();
  e.incl=j.ok?{loading:false,res:j,err:""}:{loading:false,res:null,err:(j.erreur||"référentiel indisponible")};
 }catch(err){e.incl={loading:false,res:null,err:"Serveur Be-apps requis (le référentiel data·inclusion est servi par le Mac mini)."};}
 render();}
async function crmActualiser(){const e=S.crm.edit;if(!e)return;
 if(e.loading||e.analyseLoading||e.stratLoading||(e.icpex&&e.icpex.loading)||e.bodaccLoading||(e.fdiag&&e.fdiag.finLoading))return;
 crmChampsCapture();
 try{await crmFicheSite(e);}catch(_){} // site déclaré vérifié en ligne, sinon recherche web
 try{await crmBodacc();}catch(_){}
 try{await crmIcpe();}catch(_){}
 crmFdNorm(e);
 if(!e.fdiag.fin)try{await crmFdFin();}catch(_){}
 e.maj=new Date().toISOString();
 if(typeof jrn==="function")jrn("collecte","actualisation "+(e.nom||e.siret));render();}
async function crmSiteChercher(){const e=S.crm.edit;if(!e)return;crmChampsCapture();
 const nom=(e.nom||"").trim(),com=(e.commune||"").trim();
 if(!nom){alert("Renseignez d'abord le nom de l'entreprise.");return;}
 e.siteLoading=true;render();
 try{
  const det=await fetch("/api/site-detect?nom="+encodeURIComponent(nom)+"&commune="+encodeURIComponent(com)+"&declare="+encodeURIComponent((e.site||"").trim()),{cache:"no-store"}).then(x=>x.json());
  if(det&&det.ok&&det.sites&&det.sites.length&&String(det.sites[0].url||"").indexOf("http")===0){
   e.site=det.sites[0].url;if(e.id)store.set("crmFiches",S.crm.fiches);
  }else{alert((det&&det.erreur)?String(det.erreur).slice(0,200):("Aucun site officiel trouvé pour « "+nom+" » : vous pouvez le saisir manuellement si l'entreprise en a un."));}
 }catch(_){alert("La recherche de site n'a pas abouti. Vérifiez que le serveur Be-apps est lancé sur le Mac mini, puis réessayez.");}
 e.siteLoading=false;render();}
async function crmFicheSite(f){if(f.siteVerifie)return; // site deja confirme : on ne relance pas
 try{const det=await fetch("/api/site-detect?nom="+encodeURIComponent(f.nom||"")+"&commune="+encodeURIComponent(f.commune||"")+"&declare="+encodeURIComponent(String(f.site||"").trim()),{cache:"no-store"}).then(x=>x.json()).catch(()=>null);
  if(det&&det.ok&&det.sites&&det.sites.length&&String(det.sites[0].url||"").indexOf("http")===0){
   if(det.sites[0].source==="declare"){f.siteVerifie=true;}
   else{f.site=det.sites[0].url;if(!f.siteTrouve){f.siteTrouve=true;}}
  }
 }catch(_){}}
async function crmFicheBodacc(f){const v=String(f.siret||"").replace(/\D/g,"");if(v.length!==9&&v.length!==14)return;
 f.bodaccLoading=true;render();
 try{const b=await fetch("/api/bodacc?siret="+encodeURIComponent(v),{cache:"no-store"}).then(r=>r.json()).catch(()=>null);
  const avis=(b&&b.ok)?(b.annonces||[]):[];
  const ev=avis.map(a=>{const j=(a&&a.jugement)?(()=>{try{const o=JSON.parse(a.jugement);return(o.nature||o.famille||"")+(o.date?" — décision du "+srcFRDate(o.date):"")}catch(_){return a.typeavis_lib||""}})():a.typeavis_lib;
   return [srcFRDate(a.dateparution),a.familleavis_lib||"—",j||a.typeavis_lib||"—"];});
  f.data=Object.assign({},f.data||{},{evenements:ev.length?ev:[["—","—","Aucune annonce BODACC trouvée pour ce numéro"]]});
 }catch(_){}
 f.bodaccLoading=false;}
async function crmFicheInclusion(f){const v=String(f.siret||"").replace(/\D/g,"");if(v.length!==9&&v.length!==14)return;
 f.incl={loading:true,res:null,err:""};render();
 try{const j=await fetch("/api/inclusion-referentiel?siret="+v,{cache:"no-store"}).then(r=>r.json()).catch(()=>null);
  f.incl=(j&&j.ok)?{loading:false,res:j,err:""}:{loading:false,res:null,err:((j&&j.erreur)||"référentiel indisponible")};
 }catch(_){f.incl={loading:false,res:null,err:"Serveur Be-apps requis (le référentiel data·inclusion est servi par le Mac mini)."};}}
function crmEnrichTexte(){const e=S.crm._enrich;if(!e)return "";
 const fait=Math.max(e.n||0,0),reste=Math.max((e.total||0)-fait,0);
 let eta="";
 if(fait>0&&reste>0){const mn=Math.round((((Date.now()-(e.ts||Date.now()))/fait)*reste)/60000);
  eta=mn>=1?(" — environ "+mn+" min restantes"):" — presque terminé";}
 return "Complétion automatique : "+fait+"/"+e.total+" fiche(s) traitée(s) (site web + BODACC + data·inclusion)"+eta;}
function crmFichesEnrichir(fiches){if(!fiches||!fiches.length)return;
 S.crm._enrich={n:0,total:fiches.length,ts:Date.now()};
 (async function(){for(const f of fiches){try{await crmFicheSite(f);}catch(_){} try{await crmFicheBodacc(f);}catch(_){} try{await crmFicheInclusion(f);}catch(_){} S.crm._enrich.n++;store.set("crmFiches",S.crm.fiches);render();}
  S.crm._enrich=null;store.set("crmFiches",S.crm.fiches);render();})();}
function crmSitesManquants(){const fiches=(S.crm.fiches||[]).filter(f=>String(f.site||"").trim().indexOf("http")!==0);
 if(!fiches.length){alert("Toutes les fiches ont déjà un site web renseigné.");return;}
 if(!confirm("Chercher le site web officiel des "+fiches.length+" fiche(s) sans site ? Cette recherche passe en revue les entreprises une par une (comptez environ 2 à 3 secondes par fiche)."))return;
 S.crm._enrich={n:0,total:fiches.length,ts:Date.now()};
 (async function(){for(const f of fiches){try{await crmFicheSite(f);}catch(_){} S.crm._enrich.n++;store.set("crmFiches",S.crm.fiches);render();}
  S.crm._enrich=null;store.set("crmFiches",S.crm.fiches);render();})();}
function crmSitesTest5(){const fiches=(S.crm.fiches||[]).filter(f=>String(f.site||"").trim().indexOf("http")!==0).slice(0,5);
 if(!fiches.length){alert("Toutes les fiches ont déjà un site web renseigné.");return;}
 S.crm._enrich={n:0,total:fiches.length,ts:Date.now()};
 (async function(){const res=[];
  for(const f of fiches){const avant=String(f.site||"").trim();try{await crmFicheSite(f);}catch(_){}
   res.push(((f.siteVerifie||(String(f.site||"").trim()!==avant&&String(f.site||"").trim().indexOf("http")===0))?"✅ "+String(f.site||"").trim()+(f.siteVerifie?" (déclaré, vérifié en ligne)":""):"— aucun site trouvé")+"  |  "+f.nom+(f.commune?" ("+f.commune+")":""));
   S.crm._enrich.n++;store.set("crmFiches",S.crm.fiches);render();}
  S.crm._enrich=null;store.set("crmFiches",S.crm.fiches);render();
  alert("Test sur "+fiches.length+" fiche(s) :\n\n"+res.join("\n")+"\n\nLes sites trouvés sont enregistrés. Relancez « Chercher les sites web manquants » pour traiter tout le CRM.");})();}
async function crmBodacc(){const e=S.crm.edit;if(!e)return;crmChampsCapture();
 const v=(read("crmSiret")||e.siret||"").replace(/\D/g,"");
 if(v.length!==9&&v.length!==14){alert("Numéro SIRET (14 chiffres) ou SIREN (9 chiffres) requis.");return;}
 e.siret=v;e.bodaccLoading=true;e.err="";render();
 try{
  const b=await fetch("/api/bodacc?siret="+encodeURIComponent(v),{cache:"no-store"}).then(r=>r.json()).catch(()=>null);
  const avis=(b&&b.ok)?(b.annonces||[]):[];
  const ev=avis.map(a=>{const j=(a&&a.jugement)?(()=>{try{const o=JSON.parse(a.jugement);return(o.nature||o.famille||"")+(o.date?" — décision du "+srcFRDate(o.date):"")}catch(_){return a.typeavis_lib||""}})():a.typeavis_lib;
   return [srcFRDate(a.dateparution),a.familleavis_lib||"—",j||a.typeavis_lib||"—"];});
  e.data=Object.assign({},e.data||{},{evenements:ev.length?ev:[["—","—","Aucune annonce BODACC trouvée pour ce numéro"]]});
  if(b&&b.erreur)e.err="BODACC : "+String(b.erreur).slice(0,100);
 }catch(err){e.err="BODACC indisponible : "+String(err&&err.message||err).slice(0,100);}
 e.bodaccLoading=false;if(e.id)store.set("crmFiches",S.crm.fiches);render();}
async function crmTout(){const e=S.crm.edit;if(!e)return;
 if(e.loading||e.analyseLoading||(e.icpex&&e.icpex.loading)||e.bodaccLoading)return;
 try{await crmBodacc();}catch(_){}
 try{await crmIcpe();}catch(_){}}
async function crmLancer(){const e=S.crm.edit;if(!e)return;e.loading=true;e.err="";render();
 const v=(read("crmSiret")||e.siret||"").replace(/\D/g,"");
 if(v.length!==9&&v.length!==14){e.loading=false;alert("Numéro SIRET (14 chiffres) ou SIREN (9 chiffres) requis.");render();return;}
 e.siret=v;
 try{const [ent,bod,boa]=await Promise.all([fetch("/api/entreprise?siret="+encodeURIComponent(v),{cache:"no-store"}).then(r=>r.json()).catch(()=>null),fetch("/api/bodacc?siret="+encodeURIComponent(v),{cache:"no-store"}).then(r=>r.json()).catch(()=>null),fetch("/api/boamp?siret="+encodeURIComponent(v),{cache:"no-store"}).then(r=>r.json()).catch(()=>null)]);
  const diag=[ent&&ent.erreur?"entreprise : "+String(ent.erreur).slice(0,80):"",bod&&bod.erreur?"BODACC : "+String(bod.erreur).slice(0,80):"",boa&&boa.erreur?"BOAMP : "+String(boa.erreur).slice(0,80):""].filter(Boolean).join(" ; ");
  const data=srcNorm(ent,bod,boa,null,null,v);
  if(data&&data!=="inconnu"){e.data=data;
   if(!e.nom)e.nom=String(data.nom||"").replace(/^DÉMO.*$/,"")||"";
   e.forme=(String(data.forme||"")==="—")?"":data.forme;
   const com=String(data.commune||"");if(com&&com!=="—"){e.cp=(com.split(" ")[0]||"").trim();e.commune=com.split(" ").slice(1).join(" ").split(" (")[0].trim();}
   const mape=String(data.ape||"").match(/Code NAF ([\d.]+[A-Z])/);e.ape=mape?mape[1]:"";
   const apEnt=(ent&&ent.activite_principale)||null;if(!e.apeLib&&apEnt){const lb=(typeof apEnt==="object")?String(apEnt.libelle||apEnt.libelle_niveau5||""):"";if(lb)e.apeLib=lb;}
   const meff=String(data.effectif||"").match(/Tranche (\d+)/);e.effectif=meff?meff[1]:"";
   const mcr=String(data.creee||"").match(/(\d{2}\/\d{2}\/(\d{4}))/);e.creation=mcr?mcr[0]:"";
   e.presse=null;
   try{const pr=await fetch("/api/presse-crm?nom="+encodeURIComponent(String(data.nom||e.nom||"").slice(0,90))+"&geo="+encodeURIComponent(e.commune||""),{cache:"no-store"}).then(r=>r.json()).catch(()=>null);
    e.presse=(pr&&pr.ok&&Array.isArray(pr.articles))?pr.articles.slice(0,20):[];
   }catch(_p){e.presse=[];}
   e.etabs=null;e.etabsTotal=0;
   try{const etb=await fetch("/api/etablissements?siren="+encodeURIComponent(v.slice(0,9)),{cache:"no-store"}).then(r=>r.json()).catch(()=>null);
    if(etb&&etb.ok){e.etabs=(etb.total>1)?(etb.etablissements||[]):[];e.etabsTotal=etb.total||1;}
   }catch(_e2){e.etabs=null;}
  }else{e.data=null;e.err=diag||"inconnu";}
 }catch(err){e.data=null;e.err="collecte interrompue : "+String(err&&err.message||err).slice(0,120);}
 if(!e.data){e.err=e.err==="inconnu"?"Numéro inconnu des sources publiques (vérifiez le SIRET/SIREN) — vérifiez aussi que le serveur Be-apps est lancé.":(e.err?e.err+" — vérifiez que le serveur Be-apps est lancé puis relancez la collecte.":"aucune donnée reçue du serveur — vérifiez que le serveur Be-apps est lancé puis relancez la collecte.");}
 e.loading=false;e.maj=new Date().toISOString();render();
 if(typeof jrn==="function")jrn("collecte",e.nom||e.siret);}
function crmChampsCapture(){const e=S.crm.edit;if(!e)return;
 e.nom=read("crmNom")||e.nom;e.siret=read("crmSiret")||e.siret;e.commune=read("crmCommune");e.cp=read("crmCp");
 const ape=read("crmApe").trim();e.ape=ape||e.ape;e.effectif=read("crmEffectif");e.creation=read("crmCreation");
 e.site=read("crmSite");e.contact=read("crmContact");
 e.apeLib=read("crmApeLib");e.tel=read("crmTel");e.portable=read("crmPort");e.cert=read("crmCert");
 e.qualification=(function(q){const ex=q||{};return{besoin:document.getElementById("crmBesoin")?read("crmBesoin"):ex.besoin||"",decideur:document.getElementById("crmDecideur")?read("crmDecideur"):ex.decideur||"",echeance:document.getElementById("crmEcheance")?read("crmEcheance"):ex.echeance||"",budget:document.getElementById("crmBudget")?read("crmBudget"):ex.budget||""};})(e.qualification);
 if(e.id)store.set("crmFiches",S.crm.fiches);}
function crmEcheMaj(v){const e=S.crm.edit;if(!e)return;
 e.qualification=Object.assign({},e.qualification||{},{echeance:v||""});
 if(e.id)store.set("crmFiches",S.crm.fiches);}
function crmSauver(){const e=S.crm.edit;if(!e)return;
 crmChampsCapture();
 if(!e.nom){alert("Donnez un nom à la fiche.");return;}
 if(!e.id){e.id=Date.now();e.timestamp=new Date().toISOString();S.crm.fiches.push(e);}
 crmRhAuto(e);
 if(!e.maj)e.maj=new Date().toISOString();
 store.set("crmFiches",S.crm.fiches);crmVerrouSet(e);alert("Fiche enregistrée.");render();
 if(typeof jrn==="function")jrn("fiche",e.nom);}
function crmDelMark(ids){if(!ids||!ids.length)return;S.crm.del=Array.isArray(S.crm.del)?S.crm.del:[];const s=new Set(S.crm.del);ids.forEach(function(i){s.add(i);});S.crm.del=Array.from(s).slice(-3000);store.set("crmDel",S.crm.del);}
function crmDelFiltrer(){if(!S.crm.del||!S.crm.del.length)return;const s=new Set(S.crm.del);const l=(S.crm.fiches||[]).filter(f=>!s.has(f.id));if(l.length!==S.crm.fiches.length){S.crm.fiches=l;store.set("crmFiches",S.crm.fiches);}}
function crmSup(id){if(!confirm("Supprimer définitivement cette fiche CRM ?"))return;
 S.crm.fiches=(S.crm.fiches||[]).filter(f=>f.id!==id);crmDelMark([id]);store.set("crmFiches",S.crm.fiches);if(S.crm.edit&&S.crm.edit.id===id)S.crm.edit=null;render();}
function crmToutSupprimer(cb){
 const n=(S.crm.fiches||[]).length;
 if(!cb.checked||!n)return;
 if(!confirm("Supprimer définitivement les "+n+" fiche(s) CRM de cette page ?")){cb.checked=false;return;}
 crmDelMark((S.crm.fiches||[]).map(function(f){return f.id;}));
 S.crm.fiches=[];S.crm.edit=null;store.set("crmFiches",[]);render();}
function crmTouchAdd(){const e=S.crm.edit;if(!e)return;
 const t=read("crmTouchType"),n=read("crmTouchNote").trim();if(!t){alert("Choisissez le type d'action.");return;}
 e.touches.push({id:Date.now(),date:new Date().toISOString().slice(0,16).replace("T"," "),type:t,note:n,par:(typeof agentNom==="function"?agentNom():"")});
 store.set("crmFiches",S.crm.fiches);render();}
function crmTouchSup(tid){const e=S.crm.edit;if(!e)return;
 e.touches=e.touches.filter(t=>t.id!==tid);store.set("crmFiches",S.crm.fiches);render();}
function crmStatut(v){const e=S.crm.edit;if(!e)return;e.statut=v;if(v==="mission"&&(!e.missions||!e.missions.length)){alert("Ce statut signale qu'une mission (Emploi / BMO) a été ouverte pour cette fiche : utilisez le bouton « Mission Emploi » de l'étape 1 pour la tracer.");}
 store.set("crmFiches",S.crm.fiches);render();}
function crmDocAdd(){const e=S.crm.edit;if(!e)return;
 const t=read("crmDocTitre").trim();if(!t){alert("Donnez au moins un titre à la pièce.");return;}
 S.docs.push({id:Date.now(),titre:t,lien:read("crmDocLien").trim(),notes:read("crmDocNotes").trim(),crm:e.id||null});
 store.set("docs",S.docs);render();}
function crmDocLinker(){const e=S.crm.edit;if(!e)return;
 const sel=document.getElementById("crmDocLink");const id=sel&&+sel.value;if(!id)return;
 const d=S.docs.find(x=>x.id===id);if(!d)return;
 d.crm=e.id||null;store.set("docs",S.docs);render();}
function crmDocsFiche(e){return (S.docs||[]).filter(d=>d.crm&&d.crm===(e.id||null));}
function csrdStatut(eff){const t=String(eff||"").trim();if(!t)return "inconnu";
 if(t.toLowerCase().indexOf("non employeur")>=0)return "non";
 const m=t.match(/\d+/g);if(!m)return "inconnu";
 const nb=m.map(x=>parseInt(x,10));
 if(Math.max.apply(null,nb)>=250)return "soumise";
 return "non";}
function csrdBadge(eff){const s=csrdStatut(eff);
 return s==="soumise"?badge("CSRD : potentiellement soumise (effectif ≥ 250) — vérifier aussi les seuils financiers (CA > 50 M€)","border border-stone-300 dark:border-stone-600")
 :(s==="non"?badge("CSRD : hors périmètre légal (effectif < 250)","bg-stone-100 text-stone-500 dark:bg-stone-700")
 :badge("CSRD : effectif inconnu — à vérifier","bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"));}
function crmPresseImport(event){const e=S.crm.edit;if(!e)return;
 const f=(event.target.files||[])[0];event.target.value="";
 if(!f)return;
 if(f.size>200*1024*1024){alert("Fichier trop volumineux (200 Mo maximum).");return;}
 const defaut=f.name.replace(/\.[^.]+$/,"").replace(/[_-]+/g," ").trim();
 const titre=window.prompt("Titre de l'article / du document ?",defaut||f.name);
 if(titre===null)return;
 const rd=new FileReader();
 rd.onload=async function(){
  try{
   const rep=await fetch("/upload?app=be4&name="+encodeURIComponent(f.name),{method:"POST",body:new Uint8Array(rd.result)}).then(r=>r.json()).catch(()=>null);
   if(!rep||!rep.ok){alert("Envoi impossible : le serveur Be-apps est-il lancé ?");return;}
   e.presse=(e.presse||[]).concat([{titre:(titre||f.name),lien:rep.url,source:"document importé",date:new Date().toISOString().slice(0,10)}]);
   store.set("crmFiches",S.crm.fiches);render();
  }catch(_){alert("Envoi impossible : le serveur Be-apps est-il lancé ?");}};
 rd.readAsArrayBuffer(f);}
