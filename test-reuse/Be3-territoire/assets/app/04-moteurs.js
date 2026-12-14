// ----------------------------------------------------------------------------- MOTEURS LOCAUX (HUB)
function analyseLocale(t){if(!t.trim())return "Collez un contenu à analyser.";
 const idents=(t.replace(/(\d)[ ](?=\d)/g,"$1").match(/\b\d{9}(\d{5})?\b/g))||[];
 const TERMS=[["besoin d'achat",/appel d.offres|marché public|devis|besoin|acheter|s.équiper|investi/i],["circulaire",/recycl|réemploi|réutilisa|valoris|déchet|matière première secondaire|surcapacité|capacité disponible/i],["fournisseur",/fournisseur|prestataire|sous-trait|production|fabrication|services/i],["client",/donneur d.ordres|acheteur|industriel|PME/i]];
 const trouves=TERMS.filter(x=>x[1].test(t));
 return "# Analyse locale (moteur de règles, sans IA distante)\n\n"+(idents.length?"**SIRET détecté(s)** : "+[...new Set(idents)].join(", ")+"\n\n":"")+
 "**Signaux détectés** :\n"+(trouves.length?trouves.map(x=>"- "+x[0]).join("\n"):"- aucun signal du référentiel reconnu.")+
 "\n\n**Règle du double signal** : un signal listé ne suffit jamais à qualifier une mise en relation (corroboration requise).\n\n**Questions pour le terrain** : quel besoin d'achat précis, quel volume et quelle échéance ? quels fournisseurs locaux pourraient répondre ? un second fait indépendant confirme-t-il le besoin ?";}
function redigeLocale(mode,c){
 if(/courrier|approche|mail|client/i.test(mode))return "# Courrier d'approche (gabarit local)\n\nBonjour,\n\nEn suivant l'actualité économique du bassin, j'ai relevé que vous "+(c|| "recherchez des solutions d'approvisionnement")+".\nNous identifions localement des fournisseurs (entreprises du territoire, acteurs de l'économie circulaire, structures de l'insertion) pour sécuriser les approvisionnements, réduire les coûts et valoriser la démarche en RSE / CSRD.\nAuriez-vous 15 minutes pour un échange sur ce point précis ?\n\n_Conformité : approche BtoB ; validation d'un référent humain avant envoi._";
 return "# Fiche de mise en relation (gabarit local) — "+(c||"dossier")+"\n\n**Besoin d'achat** : expression libre du besoin, lieu de livraison.\n**Fournisseurs identifiés** : entreprises locales (SIRENE), structures de l'achat inclusif, fournisseurs diagnostiqués ; distances et adéquations.\n**Valorisation RSE / CSRD** : part locale, clause sociale, économie circulaire.\n\n_À confronter au terrain avant toute décision._";}
function coacheLocale(c){const b=/approche|relance|refus/i.test(c);
 return "# Coaching (gabarit local)\n\n1. **Cadrer** : qui est le bon interlocuteur (acheteur ou fournisseur) et quel est son problème, pas le nôtre ?\n2. **Preuves** : deux sources hétérogènes au minimum (règle du double signal).\n3. **Argumentaire** : coût d'approvisionnement, sécurité locale, économie circulaire et valorisation RSE.\n4. **Validation humaine** avant toute mise en relation.\n"+(b?"\nSpécifique : en cas de refus, rester en relation, la veille peut faire remonter un nouveau besoin d'achat.":"");}

// ----------------------------------------------------------------------------- ACTIONS
function go(r){S.route=r;location.hash=r;render();}
