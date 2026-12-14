function crmAnalyseExport(){const e=S.crm.edit;const a=e&&e.analyse;
 if(!a||!a.synthese){alert("Lancez d'abord l'analyse stratégique de cette fiche.");return;}
 const st=a.struct||{};
 const conf=String(st.niveauConfiance||"")==="eleve"?"élevée":(String(st.niveauConfiance||"")==="faible"?"faible":"moyenne");
 const li=function(t,arr){return arr&&arr.length?("<li><b>"+t+"</b> : "+arr.map(esc).join(" · ")+"</li>"):"";};
 const corps="";
 const html="<!DOCTYPE html><html lang='fr'><head><meta charset='utf-8'><title>Analyse stratégique — "+esc(e.nom||"Entreprise")+"</title><style>"+
  "body{font-family:Georgia,'Times New Roman',serif;max-width:780px;margin:24px auto;padding:0 16px;color:#1c1917;line-height:1.55}"+
  "h1{font-size:22px;margin:0 0 4px}h4{margin:18px 0 6px;text-transform:uppercase;letter-spacing:.05em;font-size:11px;color:#78716c}"+
  ".meta{font-size:12px;color:#78716c;margin:0 0 18px}p{margin:6px 0}ul{margin:6px 0;padding-left:20px}li{margin:2px 0}"+
  ".syn{border:1px solid #d6d3d1;border-radius:8px;padding:12px 16px;margin-top:10px;background:#fafaf9;font-size:14px;white-space:pre-wrap}"+
  "footer{margin-top:28px;font-size:10px;color:#a8a29e;border-top:1px solid #e7e5e4;padding-top:8px}"+
  "</style></head><body>"+
  "<h1>"+esc(e.nom||"Entreprise")+"</h1>"+
  "<p class='meta'>"+[e.siret?("SIRET "+esc(e.siret)):"",(e.ape?("Code APE "+esc(e.ape)+(e.apeLib?" — "+esc(e.apeLib):"")):""),(e.effectif?("Effectif : "+esc(e.effectif)):""),(e.commune?esc(e.commune):""),(e.site?("Site : "+esc(e.site)):"")].filter(Boolean).join(" · ")+"</p>"+
  "<p class='meta'>Analyse stratégique du "+crmTime(a.date)+" — moteur "+esc(a.moteur||"IA")+"</p>"+
  "<h4>Lecture structurée</h4><ul>"+
  li("Confiance",["niveau "+conf+(st.poidsProduction?(" · production ≈ "+st.poidsProduction+" % de l'effectif"):"")+(st.supportMutualise?" · support mutualisé (holding / groupe)":"")])+
  li("Métiers cœur",st.metiers||[])+
  li("Métiers support attendus",st.metiersSupport||[])+
  li("Segments commerciaux",[st.segmentCommercial].filter(Boolean))+
  li("Clientèle",[st.clientele].filter(Boolean))+
  li("Marques citées",[st.marques].filter(Boolean))+
  li("Éléments capitalistiques",[st.capitalistique].filter(Boolean))+
  li("Besoin de sous-traitance",[st.sousTraitance].filter(Boolean))+
  li("Capacité de sous-traitance offerte",[st.offreSousTraitance].filter(Boolean))+
  "</ul>"+
  (st.siteContreditNaf?("<p><b>⚠ Le site recadre le code NAF</b>"+(st.nafReel?(" : "+esc(st.nafReel)):"")+"</p>"):"")+
  "<h4>Synthèse de l'analyse</h4><div class='syn'>"+crmAnaTxt(a.synthese)+"</div>"+
  "<footer>Be#reuse — analyse stratégique (méthode d'inférence des métiers : qualifier l'entité, NAF à confirmer par le site, grille effectif INSEE, ratios sectoriels, signaux du site). La validation reste humaine.</footer>"+
  "</body></html>";
 const w=window.open("","_blank");
 if(!w){alert("Autorisez les fenêtres surgissantes pour imprimer ou exporter l'analyse.");return;}
 w.document.open();w.document.write(html);w.document.close();
 setTimeout(function(){try{w.focus();w.print();}catch(_){}},400);}
function crmAnaTxt(t){
 return esc(String(t||"")).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>");}
function crmMissionEmploi(){const e=S.crm.edit;if(!e)return;
 if(!e.id){e.id=Date.now();e.timestamp=new Date().toISOString();if(S.crm.fiches.indexOf(e)<0)S.crm.fiches.push(e);crmRhAuto(e);store.set("crmFiches",S.crm.fiches);}
 e.missions=e.missions||[];e.missions.push({type:"bmo",valide:false,ref:"Mission Emploi — "+(e.nom||""),date:new Date().toISOString()});
 if(e.statut==="a_qualifier"||e.statut==="a_contacter")e.statut="mission";
 store.set("crmFiches",S.crm.fiches);render();
 window.open("/Be2-recrutement/employeur.html","_blank");}
function crmStructHtml(e){const st=(e.analyse&&e.analyse.struct)||null;if(!st)return "";
 const mm=e.analyseMarche||null;
 let h='<div class="text-xs">';
 h+='<div class="mt-2 flex flex-wrap gap-2">'
  +badge("confiance "+(st.niveauConfiance==="eleve"?"élevée":(st.niveauConfiance==="faible"?"faible":"moyenne")),(st.niveauConfiance==="eleve")?"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":(st.niveauConfiance==="faible")?"bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200":"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200")
  +(st.poidsProduction?badge("production ≈ "+st.poidsProduction+" % de l'effectif","border border-stone-300 dark:border-stone-600"):"")
  +(st.supportMutualise?badge("support mutualisé (holding / groupe)","bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"):"")
  +((st.metiersSupport||[]).length?badge((st.metiersSupport||[]).length+" métier(s) support attendu(s)","border border-stone-300 dark:border-stone-600"):"")
  +(st.dateInference?badge("inférence du "+crmTime(st.dateInference),"border border-stone-300 dark:border-stone-600"):"")
  +"</div>";
 if(st.siteContreditNaf)h+='<p class="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-2 text-amber-800 dark:border-amber-800 dark:bg-amber-950">⚠ Le site recadre le code NAF'+(st.nafReel?(" : "+esc(st.nafReel)):"")+" — qualification à corriger dans la fiche.</p>";
 if((st.metiers||[]).length){h+='<div class="mt-2"><span class="font-semibold">Métiers cœur :</span> '+st.metiers.map(function(m2,i2){return '<button onclick="crmMetierMarche('+i2+')" class="ml-1 mt-1 inline-flex items-center gap-1 rounded-full border border-stone-300 px-2 py-0.5 hover:bg-stone-100 dark:border-stone-600 dark:hover:bg-stone-700">'+esc(m2)+' → marché local</button>';}).join("")+"</div>";}
 if((st.metiersSupport||[]).length){h+='<div class="mt-2"><span class="font-semibold">Métiers support attendus :</span> '+st.metiersSupport.map(function(m3){return '<span class="ml-1 mt-1 inline-flex items-center rounded-full bg-stone-100 px-2 py-0.5 text-stone-600 dark:bg-stone-700 dark:text-stone-300">'+esc(m3)+"</span>";}).join("")+"</div>";}
 if(st.segmentCommercial)h+='<p class="mt-2"><span class="font-semibold">Segments commerciaux :</span> '+esc(st.segmentCommercial)+"</p>";
 if(st.clientele)h+='<p class="mt-2"><span class="font-semibold">Clientèle :</span> '+esc(st.clientele)+"</p>";
 if(st.marques)h+='<p class="mt-2"><span class="font-semibold">Marques citées :</span> '+esc(st.marques)+"</p>";
 if(st.capitalistique)h+='<p class="mt-2"><span class="font-semibold">Éléments capitalistiques :</span> '+esc(st.capitalistique)+"</p>";
 if(st.offreSousTraitance)h+='<p class="mt-2"><span class="font-semibold">Capacité de sous-traitance offerte :</span> '+esc(st.offreSousTraitance)+"</p>";
 if(st.sousTraitance)h+='<p class="mt-2"><span class="font-semibold">Besoin de sous-traitance :</span> '+esc(st.sousTraitance)+'</p>';
 h+="</div>";
 if(mm){h+='<div class="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs dark:border-blue-800 dark:bg-blue-950">';
  if(mm.loading){h+='<p class="text-sm">Marché du travail « '+esc(mm.metier)+' » : analyse en cours (moteur Be#2)…</p>';}
  else if(mm.err){h+='<p class="text-amber-700">Marché du travail « '+esc(mm.metier)+' » : '+esc(mm.err)+"</p>";}
  else{const a=(mm.res&&mm.res.analyse)||{};const mu=(mm.res&&mm.res.mesure)||{};
   h+='<div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Marché du travail « '+esc(mm.metier)+' » — '+esc(mu.lieu||"")+' (rayon '+(mu.rayon||30)+' km, moteur Be#2)</div>';
   h+='<div class="mt-2 flex flex-wrap gap-2">'+badge(a.en_tension?"métier en tension":"tension modérée",a.en_tension?"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200":"bg-stone-100 dark:bg-stone-700")+(a.indice!=null?badge("indice "+a.indice+"/100","border border-stone-300 dark:border-stone-600"):"")+(a.code_rome?badge("ROME "+esc(a.code_rome),"border border-stone-300 dark:border-stone-600"):"")+(mu.employeurs!=null?badge(mu.employeurs+" employeur(s) du secteur","bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"):"")+(mu.crees_depuis_2023!=null?badge(mu.crees_depuis_2023+" créé(s) depuis 2023","border border-stone-300 dark:border-stone-600"):"")+(mu.plus_de_6_salaries!=null?badge(mu.plus_de_6_salaries+" de plus de 6 salariés","border border-stone-300 dark:border-stone-600"):"")+"</div>";
   if(a.explication)h+='<p class="mt-2 rounded-xl border-l-2 border-blue-300 pl-3">'+esc(String(a.explication).slice(0,600))+"</p>";
   if((a.signaux||[]).length)h+='<p class="mt-1 text-stone-500">Signaux : '+esc((a.signaux||[]).slice(0,5).join(" · "))+"</p>";
   if((mu.exemples||[]).length)h+='<ul class="mt-2 space-y-1">'+mu.exemples.map(function(x){return '<li>• '+esc(x.nom)+" — "+esc(x.commune||"")+((x.effectif)?" ("+esc(x.effectif)+" salariés)":"")+((x.dist!=null)?" à "+x.dist+" km":"")+"</li>";}).join("")+"</ul>";
   h+='<div class="mt-2 flex flex-wrap items-center gap-2"><a href="/Be2-recrutement/" target="_blank" rel="noopener" class="underline">Approfondir dans Be#2</a></div>';}
  h+="</div>";}
 return h;}
function crmEtabChoisir(siret){const e=S.crm.edit;if(!e||!siret)return;
 if(String(siret)===String(e.siret))return;
 const et=((e.etabs||[]).find(x=>String(x.siret)===String(siret)))||null;
 e.siret=String(siret);
 if(et){if(et.commune)e.commune=et.commune;if(et.cp)e.cp=et.cp;if(et.ape)e.ape=et.ape;}
 const el=document.getElementById("crmSiret");if(el)el.value=String(siret);
 crmLancer();}
async function crmIcpe(){const e=S.crm.edit;if(!e||e.icpex&&e.icpex.loading)return;
 e.icpex={loading:true,err:"",res:null};render();
 try{const r=await fetch("/api/icpe?siret="+encodeURIComponent(e.siret),{cache:"no-store"}).then(r=>r.json());
  e.icpex=(r&&r.ok)?{loading:false,err:"",res:r}:{loading:false,err:(r&&r.erreur)||"indisponible",res:null};
 }catch(err){e.icpex={loading:false,err:"serveur injoignable",res:null};}
 if(e.id)store.set("crmFiches",S.crm.fiches);render();}
async function crmSiteAnalyse(){const e=S.crm.edit;if(!e)return;
 const siteLu=(read("crmSite")||"").trim();
 let site=siteLu||e.site||"";
 e.analyseErr="";e.analyseLoading=true;render();
 if(!site){
  try{const det=await fetch("/api/site-detect?nom="+encodeURIComponent(e.nom||"")+"&commune="+encodeURIComponent(e.commune||""),{cache:"no-store"}).then(r=>r.json());
   if(det&&det.ok&&det.sites&&det.sites.length){site=det.sites[0].url;e.site=site;}
  }catch(_d){}
 }
 if(!site){e.analyseLoading=false;alert("Site web introuvable : la détection automatique n'a rien donné. Saisissez l'adresse dans le champ « Site web » puis relancez l'analyse.");render();return;}
 e.site=site;render();
 try{
  const res=await fetch("/api/site-analyse?url="+encodeURIComponent(site),{cache:"no-store"}).then(r=>r.json());
  if(!res||!res.ok)throw new Error((res&&res.erreur)||"accueil du site inaccessible");
  e.sitePages=res.pages||{};
  const rep=await fetch("/api/ia-analyse",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nom:e.nom,siret:e.siret,commune:e.commune,ape:e.ape,effectif:e.effectif,site:site,premiere:(res.titre||""),description:(res.description||""),pages:e.sitePages,presse:(e.presse||[]).slice(0,3).map(a=>a.titre||""),chronologie:((e.data&&e.data.evenements)||[]).filter(x=>x&&x[1]!=="—").slice(-3)})}).then(r=>r.json());
  if(rep&&rep.ok&&rep.synthese){
   const brut=String(rep.synthese||"");const mpl=brut.match(/MISSIONS_PROPOSEES\s*:\s*([^\n]+)/i);
   const mtxt=(mpl?mpl[1]:"").toLowerCase();
   const mp=mtxt.indexOf("aucune")>=0?[]:["march"].filter(m=>mtxt.indexOf("achat")>=0);
   e.analyse={date:new Date().toISOString(),site:site,synthese:brut.replace(/\n?MISSIONS_PROPOSEES[^\n]*/i,"").trim(),missions:mp,moteur:"IA serveur"};
  }else{
   let ok=false;let cfg=null;try{cfg=await crmCfgIA();}catch(_){}
   if(cfg&&cfg.key){
    try{
     const pagesTxt=Object.entries(res.pages||{}).map(function(kv){const p=kv[1]||{};return String(p.titre||kv[0]||"")+" : "+String(p.texte||"").slice(0,1200);}).join("\n").slice(0,9000);
     const prov=(cfg.provider==="custom"&&cfg.endpoint)?cfg.endpoint:"https://api.mistral.ai/v1/chat/completions";
     const r2=await fetch(prov,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+cfg.key},
      body:JSON.stringify({model:cfg.model||"mistral-medium-latest",temperature:0.2,messages:[
       {role:"system",content:"Tu es analyste en intelligence économique pour un CRM BtoB. À partir des pages du site web fournies, rédige en français une analyse approfondie en Markdown avec les sections : ## Activité réelle, ## Offre et services, ## Clientèle et positionnement, ## Signaux de sous-traitance et de capacité, ## Actualités et signaux faibles. Termine impérativement par une dernière ligne « MISSIONS_PROPOSEES : achat » si des besoins d'achats ou de sous-traitance de la part de cette entreprise sont visibles, « MISSIONS_PROPOSEES : aucune » sinon. N'invente rien : uniquement ce que le site montre."},
       {role:"user",content:"Entreprise : "+(e.nom||"?")+(e.siret?" — SIRET "+e.siret:"")+(e.commune?" — "+e.commune:"")+(e.ape?" — code NAF "+e.ape:"")+"\n\nPages du site :\n"+pagesTxt}]})});
     const j2=await r2.json();const t2=String((j2.choices&&j2.choices[0]&&j2.choices[0].message&&j2.choices[0].message.content)||"");
     if(!t2)throw new Error("réponse vide");
     const mpl=t2.match(/MISSIONS_PROPOSEES\s*:\s*([^\n]+)/i);const mtxt=(mpl?mpl[1]:"").toLowerCase();
     const mp=mtxt.indexOf("aucune")>=0?[]:["march"].filter(m=>mtxt.indexOf("achat")>=0);
     e.analyse={date:new Date().toISOString(),site:site,synthese:t2.replace(/\n?MISSIONS_PROPOSEES[^\n]*/i,"").trim(),missions:mp,moteur:"IA (clé saisie)"};ok=true;
    }catch(iaErr){try{e.analyseErr="Appel IA (clé saisie) : "+String(iaErr&&iaErr.message||iaErr).slice(0,160);}catch(_){}}}
   if(!ok){e.analyse=crmAnalyseLocale(e,res);e.analyseErr=(((rep&&rep.erreur)||"synthèse IA indisponible : analyse locale.")+(e.analyseErr?" — "+e.analyseErr:""));}
  }
 }catch(err){e.analyse=crmAnalyseLocale(e,null);e.analyseErr=String(err&&err.message||err).slice(0,140);}
 if(e.sitePages){for(const k of Object.keys(e.sitePages)){const p=e.sitePages[k]||{};const _rec=/recrut|emploi|carri[eè]re|career|job|travailler chez|nos postes|rejoindre/i.test(String(k)+" "+String(p.titre||""));p.texte=String(p.texte||"").slice(0,_rec?8000:1200);}}
 try{await crmAnalyseStruct(e);}catch(_s){}
 e.analyseLoading=false;store.set("crmFiches",S.crm.fiches);render();}
function crmAnalyseLocale(e,res){
 const pages=e.sitePages||{};
 const g=k=>{const p=pages[k];return p?String(p.texte||"").replace(/\s+/g," ").slice(0,400):"";};
 const l=[];
 l.push("## Site et positionnement");
 l.push((res&&res.titre)||e.nom||"Entreprise"+" — "+((res&&res.description)||("site analysé : "+(e.site||"?"))));
 l.push("## Activités et moyens (extraits de l'accueil)");
 l.push(g("Accueil")||"Contenu de l'accueil non disponible.");
 l.push("## Actualités et signaux (extraits)");
 l.push(g("Actualités")||"Aucune page actualités trouvée sur le site.");
 l.push("## Offre de services et compétences (extraits)");
 l.push(g("Recrutement")||"Aucune page services/recrutement trouvée sur le site.");
 l.push("## Lecture stratégique");
 l.push("Moteur local : les extraits ci-dessus sont bruts. Relancez avec une clé IA active (ia-cle.json du serveur) pour une lecture synthétique.");
 const all=JSON.stringify(pages);const mp=[];
 if(/appel d'offres|marché public|devis|sourcing|fournisseur|prestation|recyclage|réemploi/i.test(all))mp.push("achats");
 l.push("## Signaux d'achat à instruire");
 l.push(mp.length?"Signaux d'achat détectés par mots-clés (appel d'offres, devis, sourcing…) : le sourcing du fournisseur responsable relève de l'acheteur (EPCI ou privé), à instruire depuis la fiche CRM.":"Aucun signal d'achat automatique : lisez les extraits et instruisez depuis la fiche CRM.");
 return {date:new Date().toISOString(),site:e.site,synthese:l.join("\n"),signaux:mp,moteur:"local"};}
