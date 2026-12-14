/* ===== P19 (déc. 2026) : indicateur « exposition IA » du diagnostic RH (Be#reuse CRM) =====
   Données : referentiel_exhaustif_rome_110_domaines_ia_france_2026.csv (Dominique) :
   110 domaines ROME, typologie Peu touché / Augmenté / Fragilisé, indice 0-100,
   recommandation. Le score de l'entreprise = moyenne des indices de ses métiers,
   pondérée par les effectifs potentiels saisis dans le diagnostic RH (Étape 2).
   Règle (choix de Dominique) : métier non rattaché à un domaine = exclu du score,
   rien n'est inventé. Validation humaine : c'est une indication, pas un verdict. */
const RH_REF_IA = {
  'A11': { t: 'Peu touché', x: 28, rec: 'Automatisation guidée GPS/capteurs ; conduite et maintenance terrain indispensables' },
  'A12': { t: 'Peu touché', x: 22, rec: 'Métier de terrain et du vivant très protégé ; forte demande en transition écologique' },
  'A13': { t: 'Augmenté', x: 64, rec: 'IA copilote sur l\'agronomie de précision et la data ; conseil terrain maintenu' },
  'A14': { t: 'Peu touché', x: 29, rec: 'Gestion de troupeaux/cultures assistée ; geste et présence physique irremplaçables' },
  'B11': { t: 'Augmenté', x: 58, rec: 'IA générative créative comme outil exploratoire ; signature artistique humaine' },
  'B12': { t: 'Peu touché', x: 15, rec: 'Savoir-faire manuel d\'atelier très protégé ; valeur ajoutée sur le sur-mesure' },
  'B13': { t: 'Peu touché', x: 24, rec: 'Esquisses assistées par IA, mais réalisation physique sur site incontournable' },
  'B14': { t: 'Peu touché', x: 16, rec: 'Artisanat d\'art manuel à très faible substitution technologique' },
  'B15': { t: 'Peu touché', x: 14, rec: 'Geste artisanal de haute précision protégé (luxe, sellerie, maroquinerie)' },
  'B16': { t: 'Peu touché', x: 18, rec: 'Micromécanique et façonnage manuel très résilients' },
  'B17': { t: 'Peu touché', x: 10, rec: 'Pratique artisanale spécialisée quasi insensible à l\'IA' },
  'B18': { t: 'Peu touché', x: 16, rec: 'Patronage assisté par logiciel, mais confection et retouche manuelles' },
  'C11': { t: 'Augmenté', x: 75, rec: 'Souscription et gestion sinistres fortement assistées ; montée en gamme vers le conseil complexe' },
  'C12': { t: 'Augmenté', x: 76, rec: 'Automatisation du back-office ; le chargé d\'affaires devient un conseiller augmenté' },
  'C13': { t: 'Augmenté', x: 84, rec: 'Analyse quantitative automatisée ; arbitrage et gestion du risque humains' },
  'C14': { t: 'Fragilisé', x: 80, rec: 'Forte automatisation du traitement documentaire et de la conformité standard' },
  'C15': { t: 'Augmenté', x: 68, rec: 'Estimation, annonces et visites virtuelles assistées ; négociation et terrain clés' },
  'D11': { t: 'Peu touché', x: 18, rec: 'Savoir-faire artisanal et vente de proximité très protégés' },
  'D12': { t: 'Peu touché', x: 16, rec: 'Soins corporels et contact physique direct non substituables' },
  'D13': { t: 'Augmenté', x: 62, rec: 'Gestion des stocks et plannings assistée ; animation d\'équipe terrain' },
  'D14': { t: 'Augmenté', x: 66, rec: 'Prospection et CRM augmentés par l\'IA (sauf télévente sortante standardisée, fragilisée)' },
  'D15': { t: 'Peu touché', x: 36, rec: 'Mise en rayon physique maintenue ; encaissement déjà automatisé' },
  'E11': { t: 'Fragilisé', x: 82, rec: 'Traduction, rédaction standard et correction fortement automatisées ; stratégie éditoriale requise' },
  'E12': { t: 'Augmenté', x: 68, rec: 'Retouche, montage et génération assistés ; direction artistique humaine' },
  'E13': { t: 'Peu touché', x: 42, rec: 'Prépresse assisté par logiciel ; conduite de presses physiques maintenue' },
  'E14': { t: 'Augmenté', x: 78, rec: 'Création de campagnes et ciblage assistés ; conseil client stratégique' },
  'F11': { t: 'Augmenté', x: 66, rec: 'BIM, métrés et calculs de structure assistés ; responsabilité décennale humaine' },
  'F12': { t: 'Augmenté', x: 56, rec: 'Suivi administratif et planning assistés ; coordination physique sur chantier' },
  'F13': { t: 'Peu touché', x: 17, rec: 'Pilotage d\'engins sur terrains complexes très protégé' },
  'F14': { t: 'Peu touché', x: 16, rec: 'Exploitation de carrières et terrassement très faiblement impactés' },
  'F15': { t: 'Peu touché', x: 15, rec: 'Charpente et structures métalliques : geste terrain et sécurité non automatisables' },
  'F16': { t: 'Peu touché', x: 17, rec: 'Électricité, plomberie, CVC, couverture : fort déficit de main-d\'œuvre et protection totale' },
  'F17': { t: 'Peu touché', x: 15, rec: 'Maçonnerie, génie civil et VRD : métier physique refuge par excellence' },
  'G11': { t: 'Augmenté', x: 60, rec: 'Billetterie et information standard automatisées ; accueil physique et valorisation territoriale' },
  'G12': { t: 'Peu touché', x: 22, rec: 'Encadrement humain et sécurité des publics au cœur du métier' },
  'G13': { t: 'Augmenté', x: 68, rec: 'Création d\'itinéraires assistée ; spécialisation sur le sur-mesure à haute valeur ajoutée' },
  'G14': { t: 'Augmenté', x: 48, rec: 'Yield management et gestion assistés ; management d\'équipe en présentiel' },
  'G15': { t: 'Peu touché', x: 12, rec: 'Prestation physique en chambre totalement protégée' },
  'G16': { t: 'Peu touché', x: 18, rec: 'Création de menus assistée, mais exécution culinaire 100 % physique' },
  'G17': { t: 'Peu touché', x: 28, rec: 'Check-in digitalisé, mais accueil hospitalier et gestion d\'imprévus humains' },
  'G18': { t: 'Peu touché', x: 19, rec: 'Service en salle et relation client directe très résilients' },
  'G19': { t: 'Augmenté', x: 62, rec: 'Gestion des aléas de transport assistée ; accompagnement voyageurs' },
  'H11': { t: 'Augmenté', x: 67, rec: 'Rédaction d\'offres techniques assistée ; expertise client maintenue' },
  'H12': { t: 'Augmenté', x: 72, rec: 'Simulation, CAO et R&D accélérées par l\'IA ; validation et innovation humaines' },
  'H13': { t: 'Augmenté', x: 52, rec: 'Veille réglementaire assistée ; audits et prévention physique sur site industriel' },
  'H14': { t: 'Augmenté', x: 66, rec: 'Planification et ordonnancement assistés ; pilotage terrain des flux' },
  'H15': { t: 'Augmenté', x: 60, rec: 'Vision par ordinateur et contrôle statistique assistés ; métrologie terrain' },
  'H21': { t: 'Peu touché', x: 20, rec: 'Conduite de lignes agroalimentaires et hygiène physique très protégées' },
  'H22': { t: 'Peu touché', x: 21, rec: 'Usinage et assemblage bois en atelier peu exposés' },
  'H23': { t: 'Peu touché', x: 34, rec: 'Pilotage de procédés sous haute contrainte réglementaire et sécurité' },
  'H24': { t: 'Peu touché', x: 18, rec: 'Confection et façonnage industriel à faible automatisation cognitive' },
  'H25': { t: 'Augmenté', x: 58, rec: 'Tableaux de bord prédictifs ; management humain des équipes d\'atelier' },
  'H26': { t: 'Peu touché', x: 35, rec: 'Câblage et assemblage de précision en forte demande (réindustrialisation)' },
  'H27': { t: 'Peu touché', x: 38, rec: 'Conduite d\'installations énergétiques critiques : présence humaine obligatoire' },
  'H28': { t: 'Peu touché', x: 19, rec: 'Production lourde sur site très peu exposée' },
  'H29': { t: 'Peu touché', x: 36, rec: 'Programmation CN assistée, mais réglage machine, soudure et usinage protégés' },
  'H31': { t: 'Peu touché', x: 30, rec: 'Conduite d\'équipements papetiers sur site' },
  'H32': { t: 'Peu touché', x: 24, rec: 'Plasturgie et injection : réglages physiques et contrôle sur presse' },
  'H33': { t: 'Peu touché', x: 28, rec: 'Opérations manuelles sur ligne de conditionnement' },
  'H34': { t: 'Peu touché', x: 22, rec: 'Savoir-faire technique d\'atelier très résilient' },
  'I11': { t: 'Augmenté', x: 48, rec: 'GMAO prédictive assistée par IA ; coordination des équipes d\'intervention' },
  'I12': { t: 'Peu touché', x: 18, rec: 'Maintenance polyvalente des bâtiments et équipements sur site' },
  'I13': { t: 'Peu touché', x: 32, rec: 'Diagnostic assisté, mais dépannage mécanique/électrique 100 % terrain (forte tension recrutement)' },
  'I14': { t: 'Fragilisé', x: 82, rec: 'Support niveau 1 automatisé (20 % forte automatisation) ; basculer vers l\'intervention physique réseau/terrain' },
  'I15': { t: 'Peu touché', x: 12, rec: 'Cordistes et travaux en hauteur/milieu périlleux : aucune substitution IA' },
  'I16': { t: 'Peu touché', x: 26, rec: 'Diagnostic électronique assisté, mais réparation mécanique et électrique physique' },
  'J11': { t: 'Augmenté', x: 64, rec: 'IA copilote au diagnostic et à l\'imagerie ; examen clinique et décision médicale humains' },
  'J12': { t: 'Augmenté', x: 62, rec: 'Pharmacie et biologie médicale assistées ; délivrance et conseil patient maintenus' },
  'J13': { t: 'Augmenté', x: 56, rec: 'Manipulateurs radio et techniciens labo : analyse d\'images assistée, réalisation sur patient' },
  'J14': { t: 'Peu touché', x: 38, rec: 'Kinésithérapie, ergothérapie : acte thérapeutique physique et relationnel' },
  'J15': { t: 'Peu touché', x: 34, rec: 'Aides-soignants et infirmiers : cœur de métier humain et physique très protégé' },
  'K11': { t: 'Augmenté', x: 46, rec: 'Outils IA utiles en orientation/insertion ; accompagnement humain indispensable' },
  'K12': { t: 'Peu touché', x: 38, rec: 'Travail social de terrain et relation d\'aide non automatisables' },
  'K13': { t: 'Peu touché', x: 14, rec: 'Secteur en très forte croissance démographique, 100 % humain et présentiel' },
  'K14': { t: 'Augmenté', x: 72, rec: 'Analyse de données territoriales assistée ; concertation et pilotage politique humains' },
  'K15': { t: 'Augmenté', x: 68, rec: 'Ciblage des contrôles assisté par algorithme ; inspection et assermentation humaines' },
  'K16': { t: 'Augmenté', x: 74, rec: 'Indexation et recherche documentaire transformées par l\'IA ; médiation culturelle' },
  'K17': { t: 'Peu touché', x: 30, rec: 'Police, gendarmerie, pompiers : intervention physique d\'urgence protégée' },
  'K18': { t: 'Augmenté', x: 52, rec: 'Diagnostics territoriaux accélérés ; animation des partenariats locaux humaine' },
  'K19': { t: 'Augmenté', x: 78, rec: '74 % des employeurs attendent un gain de temps ; assistants juridiques plus fragilisés que les avocats' },
  'K21': { t: 'Augmenté', x: 76, rec: '55 % à 70 % de gains de temps attendus sur la préparation ; pédagogie en présence' },
  'K22': { t: 'Peu touché', x: 12, rec: 'Prestation physique sur site très peu impactée par l\'IA' },
  'K23': { t: 'Peu touché', x: 16, rec: 'Gestion des déchets et assainissement : métiers techniques essentiels de terrain' },
  'K24': { t: 'Augmenté', x: 76, rec: 'Revue de littérature et modélisation accélérées ; expérimentation et découverte' },
  'K25': { t: 'Peu touché', x: 32, rec: 'Vidéosurveillance assistée, mais ronde et intervention physique indispensables' },
  'K26': { t: 'Peu touché', x: 24, rec: 'Accompagnement humain des familles et prestations techniques sur site' },
  'L11': { t: 'Peu touché', x: 42, rec: 'Performance scénique en direct non substituable' },
  'L12': { t: 'Augmenté', x: 54, rec: 'Exposition des voix/images de synthèse, mais spectacle vivant protégé' },
  'L13': { t: 'Augmenté', x: 64, rec: 'Scénographie et production assistées ; direction artistique humaine' },
  'L14': { t: 'Peu touché', x: 22, rec: 'Analyse vidéo/data assistée ; performance physique humaine' },
  'L15': { t: 'Peu touché', x: 36, rec: 'Régie son/lumière assistée, montage et exploitation sur scène' },
  'M11': { t: 'Augmenté', x: 74, rec: 'Analyse des appels d\'offres automatisée ; négociation fournisseurs stratégique' },
  'M12': { t: 'Fragilisé', x: 84, rec: 'Saisie et rapprochements automatisés (19 % forte automatisation) ; évolution vers le contrôle et le conseil' },
  'M13': { t: 'Augmenté', x: 72, rec: 'Aide à la décision stratégique et synthèse ; leadership et responsabilité' },
  'M14': { t: 'Augmenté', x: 80, rec: 'Conseil, études socio-économiques et data : fort gain de productivité avec l\'IA' },
  'M15': { t: 'Augmenté', x: 76, rec: 'Tri de CV et gestion administrative assistés ; recrutement final et dialogue social humains' },
  'M16': { t: 'Fragilisé', x: 86, rec: 'Famille la plus fragilisée sur les tâches écrites ; reconversion vers la coordination et l\'office management' },
  'M17': { t: 'Augmenté', x: 80, rec: 'Contenus marketing et ciblage générés par IA ; pilotage de marque humain' },
  'M18': { t: 'Augmenté', x: 94, rec: '94 % d\'impact employeurs : copilote généralisé pour coder, concevoir et développer l\'IA' },
  'N11': { t: 'Peu touché', x: 26, rec: 'Caristes et préparateurs : gestes physiques en entrepôt très protégés à 5 ans' },
  'N12': { t: 'Augmenté', x: 68, rec: 'Affrètement et routage optimisés par IA ; gestion des litiges et flux' },
  'N13': { t: 'Augmenté', x: 62, rec: 'Pilotage d\'entrepôt assisté ; management des équipes logistiques' },
  'N21': { t: 'Peu touché', x: 38, rec: 'Systèmes de bord assistés ; sécurité des vols et accueil passagers humains' },
  'N22': { t: 'Augmenté', x: 64, rec: 'Contrôle aérien et escale : outils prédictifs avancés, décision critique humaine' },
  'N31': { t: 'Peu touché', x: 24, rec: 'Navigation et manœuvres maritimes en milieu contraint' },
  'N32': { t: 'Augmenté', x: 60, rec: 'Logistique portuaire et douanes assistées par IA' },
  'N41': { t: 'Peu touché', x: 20, rec: 'Chauffeurs PL/VUL/voyageurs : pénurie structurelle et conduite humaine maintenue' },
  'N42': { t: 'Augmenté', x: 60, rec: 'Planification des tournées optimisée par IA ; gestion des conducteurs' },
  'N43': { t: 'Peu touché', x: 22, rec: 'Conduite ferroviaire et transports urbains guidés' },
  'N44': { t: 'Augmenté', x: 58, rec: 'Régulation du trafic assistée ; sécurité ferroviaire humaine' },
};
/* Grands domaines ROME : moyenne des indices + avis employeurs du domaine (repli quand
   le métier n'est pas rattaché précisément). */
const RH_GD_IA = {
  'A': { m: 36, a: 5, c: 24, p: 71 },
  'B': { m: 21, a: 8, c: 35, p: 57 },
  'C': { m: 77, a: 13, c: 62, p: 25 },
  'D': { m: 40, a: 7, c: 36, p: 57 },
  'E': { m: 68, a: 14, c: 58, p: 28 },
  'F': { m: 29, a: 3, c: 18, p: 79 },
  'G': { m: 37, a: 3, c: 19, p: 78 },
  'H': { m: 39, a: 7, c: 34, p: 59 },
  'I': { m: 36, a: 4, c: 24, p: 72 },
  'J': { m: 51, a: 5, c: 31, p: 64 },
  'K': { m: 47, a: 6, c: 31, p: 63 },
  'L': { m: 44, a: 9, c: 44, p: 47 },
  'M': { m: 81, a: 17, c: 64, p: 19 },
  'N': { m: 46, a: 5, c: 26, p: 69 },
};
/* Correspondance intitulé du diagnostic RH -> domaine ROME (clés normalisées,
   sans accents, comparées par inclusion ; la clé la plus longue l'emporte).
   Métier non rattaché : exclu du score, rien n'est inventé. */
const RH_IA_METIERS = {
  /* agriculture, espaces verts */
  'production agricole':'A14','elevage':'A14','technicien de culture':'A13','technicien d\'elevage':'A13','agronomie':'A13',
  'paysagiste':'A12','elagueur':'A12','jardinier':'A12','tondeur':'A12','marichier':'A12','viticulteur':'A12',
  /* BTP */
  'conducteur d\'engin':'F13','engin de chantier':'F13','macon':'F17','couvreur':'F16','plombier':'F16','chauffagiste':'F16','installateur sanitaire':'F16','electricien':'F16','installateur electrique':'F16','peintre':'F16','menuisier':'F16','platrier':'F16','plaquiste':'F16','charpentier':'F16','poseur de':'F16','second oeuvre':'F16','chef de chantier':'F12','chef d\'equipe chantier':'F12','conducteur de travaux':'F12','foreur':'F14','sondeur':'F14','extraction':'F14','canalisateur':'F17','gros oeuvre':'F17','thermicien':'I13',
  /* industrie, mécanique, matériaux */
  'soudeur':'H29','chaudronnier':'H29','tolier':'H29','usineur':'H29','tourneur':'H29','fraiseur':'H29','ajusteur':'H29','monteur':'H29','assembleur':'H29','commande numerique':'H29','regleur':'H29','metal':'H29','fabrication de machines':'H29','operateur de production':'H33','operateur de fabrication':'H33','operateur de tri':'H33','conditionnement':'H33','operateur de traitement':'H23','chimie':'H23','pharmacie':'H23','geologique':'F14','bobineur':'H26','cablage':'H26','cableur':'H26','electronique':'H26','imprimeur':'E13','pao':'E13','reprographe':'E13','carreleur':'H28','tailleur de pierre':'B12','bois':'H22','plastique':'H32','sidurgie':'H24','agro-alimentaire':'H21',
  /* maintenance, véhicules */
  'maintenance':'I13','mecanicien':'I16','reparation automobile':'I16','preparateur de vehicules':'I16','vehicules':'I16','electromenager':'I13','frigoriste':'I13',
  /* commerce, vente */
  'vendeur':'D14','commercial':'D14','conseiller de vente':'D14','charge de clientele':'D14','conseiller clientele':'D14','caissier':'D15','libre service':'D15','responsable de rayon':'D13','responsable de point de vente':'D13','boulanger':'D11','patissier':'D11','boucher':'D11','charcutier':'D11',
  /* hôtellerie, restauration */
  'cuisinier':'G16','chef de partie':'G16','traiteur':'G16','serveur':'G18','plongeur':'G18','receptionniste':'G17','gouvernante':'G15','etage':'G15','restauration':'G16','hotel':'G17',
  /* bureaux, finance, gestion */
  'comptable':'M12','comptabilite':'M12','controleur de gestion':'M12','agent administratif':'M16','assistant administratif':'M16','secretariat':'M16','secretaire':'M16','saisie':'M16','back-office':'M16','gestionnaire rh':'M15','assistant rh':'M15','ressources humaines':'M15','acheteur':'M11','approvisionneur':'M11','achats':'M11','consultant':'M14','chef de projet':'M14','dirigeant':'M13','direction':'M13','responsable d\'equipe':'M13','analyste financier':'C13','gestionnaire locatif':'C15','immobilier':'C15','marketing':'M17','supervision':'M17','charge de mission':'K18',
  /* numérique */
  'developpeur':'M18','informatique':'I14','technicien support':'I14','administrateur reseau':'I14','numerique':'M18',
  /* transport, logistique */
  'cariste':'N11','magasinier':'N11','preparateur de commandes':'N11','manutention':'N11','deménagement':'N11','chauffeur':'N41','conducteur de vehicules':'N41','transport routier':'N41','benne':'N41','exploitation logistique':'N12','logistique':'N13',
  /* services, santé, enseignement, culture */
  'agent d\'entretien':'I12','aides a domicile':'K13','soignants':'J15','aides-soignants':'J15','agents de service':'K13','vendeurs':'D14','commercials':'D14','comptables':'M12','magasiniers':'N11','caristes':'N11','cuisiniers':'G16','serveurs':'G18','soudeurs':'H29','electriciens':'F16','plombiers':'F16','macons':'F17','menuisiers':'F16','peintres':'F16','techniciens de maintenance':'I13','mecaniciens':'I16','developpeurs':'M18','proprete':'K22','nettoyage':'K22','agent de service':'K13','aide a domicile':'K13','soignant':'J15','aide-soignant':'J15','infirmier':'J15','medecin':'J11','dentiste':'J11','veterinaire':'J11','pharmacien':'J12','coiffeur':'D12','estheticien':'D12','formateur':'K21','enseignant':'K21','pedagogique':'K21','accueil':'G17','spectacle':'L15','securite':'K25','gardiennage':'K25','action sociale':'K12','architecte':'F11','dessinateur-projeteur':'F11','ingenieur':'H12','bureau d\'etudes':'H12','recherche':'K24','couturier':'H24','textile':'H24','blanchisseur':'H24'
};
function rhIaNorm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/['\u2019]/g," ");}
function rhIaDomaine(c){
  const t=rhIaNorm([c.nom||""].concat(c.libs||[]).join(" "));
  if(!t.trim())return null;
  let best=null,bl=0;
  for(const k in RH_IA_METIERS){const kn=rhIaNorm(k);if(t.includes(kn)&&kn.length>bl){bl=kn.length;best=RH_IA_METIERS[k];}}
  return best?(RH_REF_IA[best]||null):null;
}
/* Score d'exposition IA de l'entreprise : moyenne des indices des métiers
   rattachés, pondérée par les effectifs potentiels saisis (poids 1 si 0). */
function rhIaAnalyse(e){
  const cibles=((e&&e.rh&&e.rh.cibles)||[]);
  let sw=0,w=0,n=0,frag=0,aug=0,peu=0;const det=[];
  cibles.forEach(function(c){
    const d=rhIaDomaine(c);if(!d)return;
    const p=(c.nb||0)||1;sw+=d.x*p;w+=p;n++;
    if(d.t==='Fragilisé')frag++;else if(d.t==='Augmenté')aug++;else peu++;
    det.push({nom:c.nom,cat:c.cat,nb:c.nb||0,t:d.t,x:d.x});
  });
  if(!n)return null;
  return {score:Math.round(sw/Math.max(1,w)),n:n,frag:frag,aug:aug,peu:peu,det:det,unmatched:cibles.length-n};
}
function rhIaClasse(s){
  return s>=60?{cls:"bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",niv:"forte",ico:"⚠️"}
       :(s>=40?{cls:"bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",niv:"moyenne",ico:"🤝"}
              :{cls:"bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",niv:"faible",ico:"🛡️"});
}
/* Pastille par métier (tableau RH). */
function rhIaPillHtml(c){
  const d=rhIaDomaine(c);if(!d)return '<span class="text-stone-400">—</span>';
  const k=rhIaClasse(d.x);
  return badge(d.t+" "+d.x+"/100",k.cls);
}
/* Indicateur de la fiche de présentation. */
function crmRhIaBadgeHtml(e){
  const a=rhIaAnalyse(e);
  if(!a)return '<p class="mt-2 text-xs text-stone-500">🤖 <span class="font-semibold">Exposition IA des métiers :</span> générez le diagnostic RH (Étape 2) pour estimer le risque d\'exposition à l\'IA des métiers de l\'entreprise.</p>';
  const k=rhIaClasse(a.score);
  const titre=a.det.map(d=>esc(d.nom)+" : "+d.t+" ("+d.x+"/100)").join(" · ");
  return '<p class="mt-2 text-sm text-stone-700 dark:text-stone-200"><span class="mr-1 font-semibold">🤖 Exposition IA des métiers :</span>'+badge(a.score+"/100 · risque "+k.niv,k.cls)+' '
   +badge(a.n+" métier(s) analysé(s) · "+a.aug+" augmenté(s) · "+a.frag+" fragilisé(s) · "+a.peu+" peu touché(s)","border border-stone-300 dark:border-stone-600")
   +(a.unmatched?badge(a.unmatched+" non rattaché(s) (hors score)","border border-stone-300 dark:border-stone-600"):"")
   +'<span class="ml-1 text-xs text-stone-500" title="'+esc(titre)+'">moyenne pondérée par les effectifs du diagnostic RH — survolez pour le détail par métier, indicateur complet dans l\'Étape 2</span></p>';
}
/* Détail du diagnostic RH (Étape 2) : score, lecture et liste par métier. */
function crmRhIaDetailHtml(e){
  const a=rhIaAnalyse(e);if(!a)return "";
  const k=rhIaClasse(a.score);
  const lecture=a.score>=60
    ?"risque fort : une part importante des métiers du cœur et des supports est transformée par l'IA (automatisation forte ou copilote généralisé) — anticiper montées en compétences et rôles réinventés"
    :(a.score>=40
      ?"risque moyen : l'IA gagne du terrain en copilote sur plusieurs métiers de l'entreprise — sécuriser les usages et former"
      :"risque faible à ce jour : métiers de terrain, du geste ou de la relation, peu automatisables — vigilance sur les supports");
  return '<div class="mt-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs dark:border-stone-700 dark:bg-stone-900">'
   +'<p><span class="font-semibold">🤖 Exposition IA de l\'entreprise : '+badge(a.score+"/100 · risque "+k.niv,k.cls)+'</span> '
   +"— "+esc(lecture)+(a.unmatched?" "+a.unmatched+" métier(s) non rattaché(s) au référentiel : hors score, rien n'est inventé.":"")+'</p>'
   +'<ul class="mt-2 space-y-1">'+a.det.map(function(d){
      const kk=rhIaClasse(d.x);
      const dd=rhIaDomaine({nom:d.nom});
      return '<li>'+badge(d.t+" "+d.x+"/100",kk.cls)+' <span class="font-semibold">'+esc(d.nom)+'</span>'
        +(d.nb?' <span class="text-stone-500">· '+d.nb+' poste(s)</span>':'')
        +(dd&&dd.rec?' <span class="text-stone-500">— '+esc(dd.rec)+'</span>':'')+'</li>';
    }).join("")+'</ul>'
   +'<p class="mt-2 text-[10px] text-stone-500">Référentiel IA 110 domaines ROME (France 2026) — moyenne des indices de transformation, pondérée par les effectifs potentiels. Indication à confronter au terrain, pas un verdict.</p></div>';
}

/* ===== P49 (déc. 2026) : vue filière agrégée pour les clubs (VSNE) =====
   Restitution en réunion de club de filière : scores RH-IA MOYENS par
   filière (section APE, 1re lettre), seuil d'anonymat ≥ 3 entreprises
   avec diagnostic. Interdits (spec chantiers-financeurs § 4) : aucun tri
   nominatif, aucune recommandation d'entreprise, aucun affichage
   d'effectifs individuels. Le EPCI reste maître d'ouvrage de la
   restitution ; la charte de confidentialité associée vit dans
   documents/commercial/charte-club-filiere.md. */
const RH_CLUB_SEUIL = 3;
function rhIaFiliereCle(e) {
  const a = String((e && e.ape) || "").trim().toUpperCase();
  return (/^[A-U]/.test(a)) ? a[0] : "?";
}
/* Agrégation PURE : [{ filiere, n, publie, score }] — score = moyenne
   arrondie des scores RH-IA des entreprises diagnostiquées de la filière ;
   null tant que n < RH_CLUB_SEUIL (confidentiel, on n affiche rien). */
function rhIaParFiliere(fiches) {
  const par = {};
  (fiches || []).forEach(function (e) {
    const a = rhIaAnalyse(e);
    if (!a) return;
    const c = rhIaFiliereCle(e);
    (par[c] = par[c] || { filiere: c, n: 0, sum: 0 }).n++;
    par[c].sum += a.score;
  });
  const out = [];
  Object.keys(par).forEach(function (c) {
    const g = par[c];
    out.push({ filiere: c, n: g.n, publie: g.n >= RH_CLUB_SEUIL,
      score: (g.n >= RH_CLUB_SEUIL) ? Math.round(g.sum / g.n) : null });
  });
  out.sort(function (a, b) { return b.n - a.n; });
  return out;
}
/* Rendu « club de filière » : agrégats uniquement, jamais de noms. */
function rhIaClubFiliereHtml(fiches) {
  const l = rhIaParFiliere(fiches);
  const ligne = function (x) {
    const k = (x.score != null && typeof rhIaClasse === "function") ? rhIaClasse(x.score) : { cls: "", niv: "" };
    return '<tr class="border-t border-stone-100 dark:border-stone-700">' +
      '<td class="p-2 text-sm"><span class="font-semibold">' + esc((typeof AL_SECTIONS !== "undefined" && x.filiere !== "?") ? (AL_SECTIONS[x.filiere] || x.filiere) : "Filière non classée (APE absent)") + '</span> <span class="text-xs text-stone-400">(' + esc(x.filiere) + ")</span></td>" +
      '<td class="p-2 text-sm text-right">' + x.n + '</td>' +
      '<td class="p-2 text-sm">' + (x.score != null ? badge(x.score + "/100 · risque " + k.niv, k.cls) : '<span class="text-stone-400">confidentiel (&lt; ' + RH_CLUB_SEUIL + " diagnostics)</span>") + "</td></tr>";
  };
  return card("🤝 Vue club de filière — exposition IA moyenne par filière",
    "Restitution pour les clubs animés par le EPCI · agrégats uniquement (jamais de nom d'entreprise, jamais d'effectif individuel)",
    (l.length
      ? '<div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="text-[11px] uppercase tracking-wide text-stone-500"><th class="p-2">Filière (section APE)</th><th class="p-2 text-right">Entreprises diagnostiquées</th><th class="p-2">Score RH-IA moyen</th></tr></thead><tbody>' + l.map(ligne).join("") + "</tbody></table></div>"
      : '<p class="text-sm text-stone-500 dark:text-stone-400">Aucun diagnostic RH-IA enregistré pour l\'instant : la vue de club s\'alimente des diagnostics réalisés dans les fiches CRM (Étape 2).</p>') +
    '<p class="mt-3 text-[11px] text-stone-500 dark:text-stone-400">Un score de filière n\'est restitué qu\'à partir de ' + RH_CLUB_SEUIL + " entreprises diagnostiquées (anonymat préservé). Usage : débat collectif en club de filière — jamais de classement ni de recommandation nominative. Charte : documents/commercial/charte-club-filiere.md.</p>");
}
