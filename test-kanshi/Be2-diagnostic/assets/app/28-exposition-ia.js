/* ===== P18 (déc. 2026) : pastille « exposition à l IA » sur les fiches résultats =====
   Source : étude Microsoft Research « L IA remplace-t-elle déjà l un de ces 785
   métiers ? », décembre 2026 (affiche « L IA & les métiers », déc. 2026 :
   785 métiers classés de 0 à 100, 100 = le plus exposé ; rouge >= 80 tres
   expose, orange 41-79 moyen, vert <= 40 peu expose). Score 0-100 = part
   estimée des tâches du métier déjà automatisables par l IA, à date.
   Rapprochement : métiers de l étude <-> fiches ROME 4.0 de Be#5, par code ROME.
   Règle (choix de Dominique) : sans score ou sans rapprochement fiable,
   AUCUNE pastille n est affichée (on n invente rien). Données : fichier CSV
   « exposition_ia_103_metiers_volta_2026_rome.csv » (103 métiers, codes ROME).
   En cas de métiers multiples sur une même fiche ROME : score MAX retenu. */
/* Clé : code ROME. Valeur : score d exposition 0-100. */
const EXPO_IA_SRC = 'Microsoft Research, décembre 2026';
const EXPO_IA = {
  /* Bureau, finance & droit */
  'E1108': 100, /* Traducteur / interprète */
  'D1408': 99, /* Conseiller service client, Télévendeur */
  'E1106': 99, /* Journaliste */
  'H1207': 98, /* Rédacteur technique */
  'E1105': 98, /* Correcteur */
  'C1206': 98, /* Conseiller financier */
  'M1402': 97, /* Consultant en gestion */
  'M1606': 91, /* Opérateur de saisie */
  'M1607': 82, /* Assistant(e) administratif(ve) */
  'G1703': 78, /* Réceptionniste */
  'E1205': 75, /* Graphiste */
  'M1502': 69, /* Spécialiste RH (chasseur de têtes) */
  'M1203': 68, /* Comptable / auditeur */
  'K1903': 64, /* Avocat */
  'K1902': 15, /* Assistant juridique */
  /* Numérique & data */
  'M1403': 98, /* Data scientist, Statisticien */
  'M1805': 97, /* Développeur web, Programmeur, Développeur logiciel */
  'I1401': 95, /* Support informatique */
  'M1801': 81, /* Admin systèmes & réseaux */
  'M1802': 74, /* Analyste cybersécurité */
  'M1803': 53, /* Directeur des SI */
  /* Achats, logistique & gestion */
  'H1403': 82, /* Planificateur de production */
  'H1203': 81, /* Chiffreur (coûts), Dessinateur mécanique */
  'N1301': 70, /* Resp. transport & logistique */
  'M1101': 70, /* Acheteur */
  'M1205': 52, /* Responsable financier */
  'N4101': 48, /* Chauffeur poids lourd */
  'M1503': 47, /* Responsable RH */
  'M1102': 35, /* Responsable achats */
  'N1101': 3, /* Cariste */
  /* Ingénierie & bureau d'études */
  'H1209': 89, /* Dessinateur élec. / électronique */
  'H1206': 84, /* Ingénieur électronicien, Ingénieur mécanicien, Ingénieur nucléaire, Ingénieur pétrole & gaz, Ingénieur aéronautique, Ingénieur procédés chimiques, Ingénieur électricien */
  'H1506': 83, /* Technicien métrologie, Contrôleur qualité */
  'H1402': 81, /* Ingénieur industriel */
  'H1302': 77, /* Ingénieur santé-sécurité */
  'H1210': 75, /* Technicien génie mécanique */
  'K2306': 71, /* Ingénieur environnement */
  'F1106': 71, /* Ingénieur génie civil */
  'H1504': 53, /* Technicien nucléaire */
  'H1303': 52, /* Préventeur HSE */
  /* Production, usinage & process */
  'H2903': 99, /* Programmeur machines CN, Opérateur machines CN, Usineur */
  'H2504': 80, /* Chef d'équipe de production */
  'H2502': 41, /* Directeur de production */
  'H2909': 40, /* Monteur de machines, Mécanicien monteur */
  'H2605': 34, /* Assembleur électronique */
  'H2913': 22, /* Soudeur */
  'H3302': 3, /* Opérateur de conditionnement */
  /* Énergie & conduite d'installations */
  'H2701': 51, /* Dispacheur réseau électrique, Opérateur usine à gaz, Opérateur réacteur nucléaire, Opérateur centrale électrique, Opérateur raffinerie / pipeline */
  'F1605': 38, /* Monteur lignes électriques */
  'I1308': 32, /* Chaufferie / utilités */
  'K2301': 0, /* Opérateur station d'épuration */
  /* Maintenance, installation & chantier */
  'I1305': 71, /* Technicien électronique indus. */
  'I1309': 59, /* Technicien postes & sous-stations */
  'F1602': 56, /* Installateur photovoltaïque, Électricien */
  'I1304': 52, /* Technicien vannes & régulation, Technicien éolien, Mécanicien maintenance indus. */
  'F1201': 51, /* Conducteur de travaux */
  'F1103': 40, /* Contrôleur de bâtiment */
  'I1306': 40, /* Frigoriste / CVC */
  'I1203': 23, /* Agent de maintenance polyvalent */
  'F1603': 22, /* Plombier-tuyauteur */
  'N1102': 21, /* Grutier */
  'I1301': 16, /* Installateur d'ascenseurs */
  'F1503': 15, /* Charpentier */
  'H2902': 8, /* Chaudronnier */
  'F1610': 2, /* Couvreur */
  /* Santé, enseignement & services */
  'D1403': 100, /* Commercial en services */
  'K2108': 98, /* Enseignant du supérieur */
  'K2112': 93, /* Conseiller d'orientation */
  'D1407': 91, /* Commercial technique B2B, Ingénieur commercial */
  'J1202': 85, /* Pharmacien */
  'K2106': 66, /* Enseignant du primaire */
  'J1102': 58, /* Médecin généraliste */
  'G1601': 53, /* Chef cuisinier */
  'K1704': 50, /* Policier */
  'J1506': 41, /* Infirmier */
  'K1705': 20, /* Pompier */
  'D1202': 19, /* Coiffeur */
  'J1103': 10, /* Dentiste */
  'J1501': 5, /* Aide-soignant */
  'K2204': 2, /* Agent d'entretien */
};
/* Pastille d'exposition IA de la fiche ROME j.
   Renvoie '' (silencieux) si la fiche n'a pas de score. */
function pillIA(j) {
  const s = EXPO_IA[CODES[j]];
  if (s === undefined) return '';
  const cls = s >= 80 ? 'bad' : (s >= 41 ? 'warn' : 'ok');
  return `<span class="pill ${cls}" title="Exposition à l'IA à date : ${s} % des tâches de ce métier seraient déjà automatisables (étude ${EXPO_IA_SRC}). Vert = peu exposé, orange = exposé, rouge = très exposé : à peser dans un projet de reconversion.">🤖 IA : ${s} %</span>`;
}
/* ===== P19 (déc. 2026) : référentiel IA « 110 domaines ROME » (France 2026) =====
   Données : référentiel_exhaustif_rome_110_domaines_ia_france_2026.csv fourni par Dominique :
   110 domaines ROME (clé = 3 premiers caractères d'un code ROME, ex. M1805 -> M18),
   typologie de reconversion (Peu touché / Augmenté / Fragilisé), groupe d'impact France
   Travail 2026, indice de transformation 0-100 et avis des employeurs du domaine.
   Règle (choix de Dominique) : sans domaine référencé, aucune pastille (on n'invente rien). */
const REF_IA_SRC = 'Référentiel IA 110 domaines ROME, France, 2026';
const REF_IA = {
  'A11': { d: 'Engins agricoles et forestiers', g: 'A', fap: 'Agriculteurs, éleveurs, sylviculteurs, bûcherons', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 28, e: [3, 25, 72], rec: 'Automatisation guidée GPS/capteurs ; conduite et maintenance terrain indispensables' },
  'A12': { d: 'Espaces naturels et espaces verts', g: 'A', fap: 'Maraîchers, jardiniers, viticulteurs', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 22, e: [2, 20, 78], rec: 'Métier de terrain et du vivant très protégé ; forte demande en transition écologique' },
  'A13': { d: 'Études et assistance technique en agriculture', g: 'A', fap: 'Techniciens et cadres de l\'agriculture', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 64, e: [9, 55, 36], rec: 'IA copilote sur l\'agronomie de précision et la data ; conseil terrain maintenu' },
  'A14': { d: 'Production agricole, élevage et pêche', g: 'A', fap: 'Agriculteurs, éleveurs, sylviculteurs, bûcherons', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 29, e: [4, 25, 71], rec: 'Gestion de troupeaux/cultures assistée ; geste et présence physique irremplaçables' },
  'B11': { d: 'Arts plastiques', g: 'B', fap: 'Professionnels des arts et des spectacles', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 58, e: [10, 48, 42], rec: 'IA générative créative comme outil exploratoire ; signature artistique humaine' },
  'B12': { d: 'Céramique, verre et pierre', g: 'B', fap: 'Artisans et ouvriers artisanaux', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 15, e: [2, 13, 85], rec: 'Savoir-faire manuel d\'atelier très protégé ; valeur ajoutée sur le sur-mesure' },
  'B13': { d: 'Décoration', g: 'B', fap: 'Artisans et ouvriers artisanaux', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 24, e: [4, 20, 76], rec: 'Esquisses assistées par IA, mais réalisation physique sur site incontournable' },
  'B14': { d: 'Fibres, papier et carton (métiers d\'art)', g: 'B', fap: 'Artisans et ouvriers artisanaux', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 16, e: [2, 14, 84], rec: 'Artisanat d\'art manuel à très faible substitution technologique' },
  'B15': { d: 'Cuir et textile (métiers d\'art)', g: 'B', fap: 'Ouvriers, techniciens et agents de maîtrise du textile et du cuir', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 14, e: [2, 12, 86], rec: 'Geste artisanal de haute précision protégé (luxe, sellerie, maroquinerie)' },
  'B16': { d: 'Métal, horlogerie et bijouterie', g: 'B', fap: 'Artisans et ouvriers artisanaux', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 18, e: [2, 16, 82], rec: 'Micromécanique et façonnage manuel très résilients' },
  'B17': { d: 'Taxidermie', g: 'B', fap: 'Artisans et ouvriers artisanaux', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 10, e: [1, 9, 90], rec: 'Pratique artisanale spécialisée quasi insensible à l\'IA' },
  'B18': { d: 'Tissu et vêtement (métiers d\'art)', g: 'B', fap: 'Ouvriers, techniciens et agents de maîtrise du textile et du cuir', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 16, e: [2, 14, 84], rec: 'Patronage assisté par logiciel, mais confection et retouche manuelles' },
  'C11': { d: 'Assurance', g: 'C', fap: 'Métiers de la banque et des assurances', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 75, e: [14, 61, 25], rec: 'Souscription et gestion sinistres fortement assistées ; montée en gamme vers le conseil complexe' },
  'C12': { d: 'Banque', g: 'C', fap: 'Métiers de la banque et des assurances', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 76, e: [15, 61, 24], rec: 'Automatisation du back-office ; le chargé d\'affaires devient un conseiller augmenté' },
  'C13': { d: 'Finance de marché', g: 'C', fap: 'Cadres des services administratifs, comptables et financiers', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 84, e: [18, 66, 16], rec: 'Analyse quantitative automatisée ; arbitrage et gestion du risque humains' },
  'C14': { d: 'Gestion administrative Banque et Assurance', g: 'C', fap: 'Employés administratifs d\'entreprise et d\'administration publique', grp: 'Métiers les plus impactés', typ: 'Fragilisé', idx: 80, e: [22, 58, 20], rec: 'Forte automatisation du traitement documentaire et de la conformité standard' },
  'C15': { d: 'Immobilier', g: 'C', fap: 'Employés et professions intermédiaires de l\'immobilier', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 68, e: [10, 58, 32], rec: 'Estimation, annonces et visites virtuelles assistées ; négociation et terrain clés' },
  'D11': { d: 'Commerce alimentaire et métiers de bouche', g: 'D', fap: 'Bouchers, charcutiers, boulangers', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 18, e: [2, 16, 82], rec: 'Savoir-faire artisanal et vente de proximité très protégés' },
  'D12': { d: 'Commerce non alimentaire et prestations de confort', g: 'D', fap: 'Coiffeurs, esthéticiens', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 16, e: [2, 14, 84], rec: 'Soins corporels et contact physique direct non substituables' },
  'D13': { d: 'Encadrement de magasin et de rayon', g: 'D', fap: 'Maîtrise des magasins et intermédiaires du commerce', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 62, e: [8, 54, 38], rec: 'Gestion des stocks et plannings assistée ; animation d\'équipe terrain' },
  'D14': { d: 'Force de vente', g: 'D', fap: 'Cadres commerciaux et technico-commerciaux', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 66, e: [9, 57, 34], rec: 'Prospection et CRM augmentés par l\'IA (sauf télévente sortante standardisée, fragilisée)' },
  'D15': { d: 'Grande distribution', g: 'D', fap: 'Caissiers, employés de libre service', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 36, e: [7, 29, 64], rec: 'Mise en rayon physique maintenue ; encaissement déjà automatisé' },
  'E11': { d: 'Édition et communication', g: 'E', fap: 'Professionnels de la communication et de l\'information', grp: 'Métiers les plus impactés', typ: 'Fragilisé', idx: 82, e: [21, 61, 18], rec: 'Traduction, rédaction standard et correction fortement automatisées ; stratégie éditoriale requise' },
  'E12': { d: 'Images et sons', g: 'E', fap: 'Professionnels des arts et des spectacles', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 68, e: [12, 56, 32], rec: 'Retouche, montage et génération assistés ; direction artistique humaine' },
  'E13': { d: 'Industries graphiques', g: 'E', fap: 'Techniciens, AM électricité, électronique, mécanique, process, imprimerie', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 42, e: [7, 35, 58], rec: 'Prépresse assisté par logiciel ; conduite de presses physiques maintenue' },
  'E14': { d: 'Publicité', g: 'E', fap: 'Professionnels de la communication et de l\'information', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 78, e: [16, 62, 22], rec: 'Création de campagnes et ciblage assistés ; conseil client stratégique' },
  'F11': { d: 'Conception et études du BTP', g: 'F', fap: 'Ingénieurs, cadres BTP et industrie', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 66, e: [8, 58, 34], rec: 'BIM, métrés et calculs de structure assistés ; responsabilité décennale humaine' },
  'F12': { d: 'Conduite et encadrement de chantier - travaux', g: 'F', fap: 'Techniciens, agents de maîtrise et assimilés du BTP', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 56, e: [6, 50, 44], rec: 'Suivi administratif et planning assistés ; coordination physique sur chantier' },
  'F13': { d: 'Engins de chantier', g: 'F', fap: 'Conducteurs d\'engins du bâtiment et des travaux publics', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 17, e: [2, 15, 83], rec: 'Pilotage d\'engins sur terrains complexes très protégé' },
  'F14': { d: 'Extraction', g: 'F', fap: 'Ouvriers des travaux publics, du béton et de l\'extraction', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 16, e: [2, 14, 84], rec: 'Exploitation de carrières et terrassement très faiblement impactés' },
  'F15': { d: 'Montage de structures', g: 'F', fap: 'Ouvriers du gros œuvre du bâtiment', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 15, e: [1, 14, 85], rec: 'Charpente et structures métalliques : geste terrain et sécurité non automatisables' },
  'F16': { d: 'Second œuvre', g: 'F', fap: 'Ouvriers du second œuvre du bâtiment', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 17, e: [2, 15, 83], rec: 'Électricité, plomberie, CVC, couverture : fort déficit de main-d\'œuvre et protection totale' },
  'F17': { d: 'Travaux et gros œuvre', g: 'F', fap: 'Ouvriers du gros œuvre du bâtiment', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 15, e: [1, 14, 85], rec: 'Maçonnerie, génie civil et VRD : métier physique refuge par excellence' },
  'G11': { d: 'Accueil et promotion touristique', g: 'G', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 60, e: [11, 49, 40], rec: 'Billetterie et information standard automatisées ; accueil physique et valorisation territoriale' },
  'G12': { d: 'Animation d\'activités de loisirs', g: 'G', fap: 'Professionnels de l\'action culturelle, sportive et surveillants', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 22, e: [2, 20, 78], rec: 'Encadrement humain et sécurité des publics au cœur du métier' },
  'G13': { d: 'Conception et commercialisation de produits touristiques', g: 'G', fap: 'Employés commerciaux des transports et du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 68, e: [14, 54, 32], rec: 'Création d\'itinéraires assistée ; spécialisation sur le sur-mesure à haute valeur ajoutée' },
  'G14': { d: 'Gestion et direction', g: 'G', fap: 'Patrons et cadres de l\'hôtellerie et de la restauration', grp: 'Métiers en situation intermédiaire', typ: 'Augmenté', idx: 48, e: [5, 43, 52], rec: 'Yield management et gestion assistés ; management d\'équipe en présentiel' },
  'G15': { d: 'Personnel d\'étage en hôtellerie', g: 'G', fap: 'Agents d\'entretien', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 12, e: [1, 11, 88], rec: 'Prestation physique en chambre totalement protégée' },
  'G16': { d: 'Production culinaire', g: 'G', fap: 'Cuisiniers', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 18, e: [2, 16, 82], rec: 'Création de menus assistée, mais exécution culinaire 100 % physique' },
  'G17': { d: 'Réception et conduite d\'établissement hôtelier', g: 'G', fap: 'Employés et agents de maîtrise de l\'hôtellerie et de la restauration', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 28, e: [5, 23, 72], rec: 'Check-in digitalisé, mais accueil hospitalier et gestion d\'imprévus humains' },
  'G18': { d: 'Service', g: 'G', fap: 'Employés et agents de maîtrise de l\'hôtellerie et de la restauration', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 19, e: [2, 17, 81], rec: 'Service en salle et relation client directe très résilients' },
  'G19': { d: 'Voyages et transports (services)', g: 'G', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 62, e: [12, 50, 38], rec: 'Gestion des aléas de transport assistée ; accompagnement voyageurs' },
  'H11': { d: 'Affaires et support technique client', g: 'H', fap: 'Cadres commerciaux et technico-commerciaux', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 67, e: [9, 58, 33], rec: 'Rédaction d\'offres techniques assistée ; expertise client maintenue' },
  'H12': { d: 'Conception, recherche, études et développement', g: 'H', fap: 'Techniciens et cadres études et recherche', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 72, e: [11, 61, 28], rec: 'Simulation, CAO et R&D accélérées par l\'IA ; validation et innovation humaines' },
  'H13': { d: 'Hygiène Sécurité Environnement -HSE- industriels', g: 'H', fap: 'Techniciens, AM électricité, électronique, mécanique, process, imprimerie', grp: 'Métiers en situation intermédiaire', typ: 'Augmenté', idx: 52, e: [6, 46, 48], rec: 'Veille réglementaire assistée ; audits et prévention physique sur site industriel' },
  'H14': { d: 'Méthodes et gestion industrielles', g: 'H', fap: 'Ingénieurs, cadres BTP et industrie', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 66, e: [9, 57, 34], rec: 'Planification et ordonnancement assistés ; pilotage terrain des flux' },
  'H15': { d: 'Qualité et analyses industrielles', g: 'H', fap: 'Techniciens et ouvriers du contrôle qualité et du dessin industriel', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 60, e: [10, 50, 40], rec: 'Vision par ordinateur et contrôle statistique assistés ; métrologie terrain' },
  'H21': { d: 'Alimentaire', g: 'H', fap: 'Ouvriers des industries agro-alimentaires', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 20, e: [3, 17, 80], rec: 'Conduite de lignes agroalimentaires et hygiène physique très protégées' },
  'H22': { d: 'Bois', g: 'H', fap: 'Ouvriers et techniciens du travail du bois et de l\'ameublement', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 21, e: [2, 19, 79], rec: 'Usinage et assemblage bois en atelier peu exposés' },
  'H23': { d: 'Chimie et pharmacie', g: 'H', fap: 'Ouvriers de l\'électricité-électronique, process, imprimerie', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 34, e: [4, 30, 66], rec: 'Pilotage de procédés sous haute contrainte réglementaire et sécurité' },
  'H24': { d: 'Cuir et textile (industrie)', g: 'H', fap: 'Ouvriers, techniciens et agents de maîtrise du textile et du cuir', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 18, e: [2, 16, 82], rec: 'Confection et façonnage industriel à faible automatisation cognitive' },
  'H25': { d: 'Direction, encadrement et pilotage de fabrication', g: 'H', fap: 'Ingénieurs, cadres BTP et industrie', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 58, e: [6, 52, 42], rec: 'Tableaux de bord prédictifs ; management humain des équipes d\'atelier' },
  'H26': { d: 'Électronique et électricité', g: 'H', fap: 'Ouvriers de l\'électricité-électronique, process, imprimerie', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 35, e: [5, 30, 65], rec: 'Câblage et assemblage de précision en forte demande (réindustrialisation)' },
  'H27': { d: 'Énergie', g: 'H', fap: 'Techniciens, AM électricité, électronique, mécanique, process, imprimerie', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 38, e: [4, 34, 62], rec: 'Conduite d\'installations énergétiques critiques : présence humaine obligatoire' },
  'H28': { d: 'Matériaux de construction, céramique et verre', g: 'H', fap: 'Ouvriers des travaux publics, du béton et de l\'extraction', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 19, e: [2, 17, 81], rec: 'Production lourde sur site très peu exposée' },
  'H29': { d: 'Mécanique, travail des métaux et outillage', g: 'H', fap: 'Ouvriers travaillant par enlèvement de métal', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 36, e: [5, 31, 64], rec: 'Programmation CN assistée, mais réglage machine, soudure et usinage protégés' },
  'H31': { d: 'Papier et carton', g: 'H', fap: 'Ouvriers de l\'électricité-électronique, process, imprimerie', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 30, e: [4, 26, 70], rec: 'Conduite d\'équipements papetiers sur site' },
  'H32': { d: 'Plastique, caoutchouc', g: 'H', fap: 'Ouvriers de la mécanique et du traitement de surface', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 24, e: [3, 21, 76], rec: 'Plasturgie et injection : réglages physiques et contrôle sur presse' },
  'H33': { d: 'Préparation et conditionnement', g: 'H', fap: 'Ouvriers de la manutention', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 28, e: [4, 24, 72], rec: 'Opérations manuelles sur ligne de conditionnement' },
  'H34': { d: 'Traitements thermiques et traitements de surfaces', g: 'H', fap: 'Ouvriers de la mécanique et du traitement de surface', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 22, e: [2, 20, 78], rec: 'Savoir-faire technique d\'atelier très résilient' },
  'I11': { d: 'Encadrement', g: 'I', fap: 'Techniciens et agents de maîtrise de la maintenance', grp: 'Métiers en situation intermédiaire', typ: 'Augmenté', idx: 48, e: [5, 43, 52], rec: 'GMAO prédictive assistée par IA ; coordination des équipes d\'intervention' },
  'I12': { d: 'Entretien technique', g: 'I', fap: 'Agents d\'entretien', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 18, e: [2, 16, 82], rec: 'Maintenance polyvalente des bâtiments et équipements sur site' },
  'I13': { d: 'Équipements de production, équipements collectifs', g: 'I', fap: 'Ouvriers qualifiés de la maintenance', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 32, e: [4, 28, 68], rec: 'Diagnostic assisté, mais dépannage mécanique/électrique 100 % terrain (forte tension recrutement)' },
  'I14': { d: 'Équipements informatiques et de télécommunication', g: 'I', fap: 'Techniciens de l\'informatique', grp: 'Métiers les plus impactés', typ: 'Fragilisé', idx: 82, e: [20, 62, 18], rec: 'Support niveau 1 automatisé (20 % forte automatisation) ; basculer vers l\'intervention physique réseau/terrain' },
  'I15': { d: 'Travaux d\'accès difficile', g: 'I', fap: 'Ouvriers du gros œuvre du bâtiment', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 12, e: [1, 11, 88], rec: 'Cordistes et travaux en hauteur/milieu périlleux : aucune substitution IA' },
  'I16': { d: 'Véhicules, engins, aéronefs', g: 'I', fap: 'Ouvriers de la réparation automobile', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 26, e: [3, 23, 74], rec: 'Diagnostic électronique assisté, mais réparation mécanique et électrique physique' },
  'J11': { d: 'Praticiens médicaux', g: 'J', fap: 'Médecins, dentistes, vétérinaires et pharmaciens', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 64, e: [7, 57, 36], rec: 'IA copilote au diagnostic et à l\'imagerie ; examen clinique et décision médicale humains' },
  'J12': { d: 'Praticiens médico-techniques', g: 'J', fap: 'Médecins, dentistes, vétérinaires et pharmaciens', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 62, e: [8, 54, 38], rec: 'Pharmacie et biologie médicale assistées ; délivrance et conseil patient maintenus' },
  'J13': { d: 'Professionnels médico-techniques', g: 'J', fap: 'Professions para-médicales', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 56, e: [7, 49, 44], rec: 'Manipulateurs radio et techniciens labo : analyse d\'images assistée, réalisation sur patient' },
  'J14': { d: 'Rééducation et appareillage', g: 'J', fap: 'Professions para-médicales', grp: 'Métiers les plus impactés', typ: 'Peu touché', idx: 38, e: [4, 34, 62], rec: 'Kinésithérapie, ergothérapie : acte thérapeutique physique et relationnel' },
  'J15': { d: 'Soins paramédicaux', g: 'J', fap: 'Infirmiers, sages-femmes', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 34, e: [3, 31, 66], rec: 'Aides-soignants et infirmiers : cœur de métier humain et physique très protégé' },
  'K11': { d: 'Accompagnement de la personne', g: 'K', fap: 'Professionnels de l\'action sociale et de l\'orientation', grp: 'Métiers en situation intermédiaire', typ: 'Augmenté', idx: 46, e: [6, 40, 54], rec: 'Outils IA utiles en orientation/insertion ; accompagnement humain indispensable' },
  'K12': { d: 'Action sociale, socio-éducative et socio-culturelle', g: 'K', fap: 'Professionnels de l\'action sociale et de l\'orientation', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 38, e: [4, 34, 62], rec: 'Travail social de terrain et relation d\'aide non automatisables' },
  'K13': { d: 'Aide à la vie quotidienne', g: 'K', fap: 'Aides à domicile et auxiliaires de vie', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 14, e: [1, 13, 86], rec: 'Secteur en très forte croissance démographique, 100 % humain et présentiel' },
  'K14': { d: 'Conception et mise en œuvre des politiques publiques', g: 'K', fap: 'Cadres des services administratifs, comptables et financiers', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 72, e: [12, 60, 28], rec: 'Analyse de données territoriales assistée ; concertation et pilotage politique humains' },
  'K15': { d: 'Contrôle public', g: 'K', fap: 'Employés administratifs d\'entreprise et d\'administration publique', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 68, e: [13, 55, 32], rec: 'Ciblage des contrôles assisté par algorithme ; inspection et assermentation humaines' },
  'K16': { d: 'Culture et gestion documentaire', g: 'K', fap: 'Professionnels de la communication et de l\'information', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 74, e: [15, 59, 26], rec: 'Indexation et recherche documentaire transformées par l\'IA ; médiation culturelle' },
  'K17': { d: 'Défense, sécurité publique et secours', g: 'K', fap: 'Agents de gardiennage et de sécurité', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 30, e: [3, 27, 70], rec: 'Police, gendarmerie, pompiers : intervention physique d\'urgence protégée' },
  'K18': { d: 'Développement territorial et emploi', g: 'K', fap: 'Professionnels de l\'action sociale et de l\'orientation', grp: 'Métiers en situation intermédiaire', typ: 'Augmenté', idx: 52, e: [6, 46, 48], rec: 'Diagnostics territoriaux accélérés ; animation des partenariats locaux humaine' },
  'K19': { d: 'Droit', g: 'K', fap: 'Professionnels du droit (hors juristes en entreprise)', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 78, e: [11, 67, 22], rec: '74 % des employeurs attendent un gain de temps ; assistants juridiques plus fragilisés que les avocats' },
  'K21': { d: 'Formation initiale et continue', g: 'K', fap: 'Enseignants', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 76, e: [10, 66, 24], rec: '55 % à 70 % de gains de temps attendus sur la préparation ; pédagogie en présence' },
  'K22': { d: 'Nettoyage et propreté industriels', g: 'K', fap: 'Agents d\'entretien', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 12, e: [1, 11, 88], rec: 'Prestation physique sur site très peu impactée par l\'IA' },
  'K23': { d: 'Propreté et environnement urbain', g: 'K', fap: 'Agents d\'entretien', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 16, e: [2, 14, 84], rec: 'Gestion des déchets et assainissement : métiers techniques essentiels de terrain' },
  'K24': { d: 'Recherche', g: 'K', fap: 'Techniciens et cadres études et recherche', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 76, e: [11, 65, 24], rec: 'Revue de littérature et modélisation accélérées ; expérimentation et découverte' },
  'K25': { d: 'Sécurité privée', g: 'K', fap: 'Agents de gardiennage et de sécurité', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 32, e: [4, 28, 68], rec: 'Vidéosurveillance assistée, mais ronde et intervention physique indispensables' },
  'K26': { d: 'Services funéraires', g: 'K', fap: 'Employés des services divers', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 24, e: [3, 21, 76], rec: 'Accompagnement humain des familles et prestations techniques sur site' },
  'L11': { d: 'Animation de spectacle', g: 'L', fap: 'Professionnels des arts et des spectacles', grp: 'Métiers les plus impactés', typ: 'Peu touché', idx: 42, e: [5, 37, 58], rec: 'Performance scénique en direct non substituable' },
  'L12': { d: 'Artistes - interprètes du spectacle', g: 'L', fap: 'Professionnels des arts et des spectacles', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 54, e: [9, 45, 46], rec: 'Exposition des voix/images de synthèse, mais spectacle vivant protégé' },
  'L13': { d: 'Conception et production de spectacles', g: 'L', fap: 'Professionnels des arts et des spectacles', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 64, e: [10, 54, 36], rec: 'Scénographie et production assistées ; direction artistique humaine' },
  'L14': { d: 'Sport professionnel', g: 'L', fap: 'Professionnels de l\'action culturelle, sportive et surveillants', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 22, e: [2, 20, 78], rec: 'Analyse vidéo/data assistée ; performance physique humaine' },
  'L15': { d: 'Techniciens du spectacle', g: 'L', fap: 'Techniciens, AM électricité, électronique, mécanique, process, imprimerie', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 36, e: [4, 32, 64], rec: 'Régie son/lumière assistée, montage et exploitation sur scène' },
  'M11': { d: 'Achats', g: 'M', fap: 'Cadres des services administratifs, comptables et financiers', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 74, e: [13, 61, 26], rec: 'Analyse des appels d\'offres automatisée ; négociation fournisseurs stratégique' },
  'M12': { d: 'Comptabilité et gestion', g: 'M', fap: 'Employés de la comptabilité', grp: 'Métiers les plus impactés', typ: 'Fragilisé', idx: 84, e: [19, 65, 16], rec: 'Saisie et rapprochements automatisés (19 % forte automatisation) ; évolution vers le contrôle et le conseil' },
  'M13': { d: 'Direction d\'entreprise', g: 'M', fap: 'Dirigeants d\'entreprises', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 72, e: [9, 63, 28], rec: 'Aide à la décision stratégique et synthèse ; leadership et responsabilité' },
  'M14': { d: 'Organisation et études', g: 'M', fap: 'Techniciens et cadres études et recherche', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 80, e: [15, 65, 20], rec: 'Conseil, études socio-économiques et data : fort gain de productivité avec l\'IA' },
  'M15': { d: 'Ressources humaines', g: 'M', fap: 'Cadres des services administratifs, comptables et financiers', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 76, e: [14, 62, 24], rec: 'Tri de CV et gestion administrative assistés ; recrutement final et dialogue social humains' },
  'M16': { d: 'Secrétariat et assistance', g: 'M', fap: 'Secrétaires', grp: 'Métiers les plus impactés', typ: 'Fragilisé', idx: 86, e: [24, 62, 14], rec: 'Famille la plus fragilisée sur les tâches écrites ; reconversion vers la coordination et l\'office management' },
  'M17': { d: 'Stratégie commerciale, marketing et supervision des ventes', g: 'M', fap: 'Professions intermédiaires du marketing et des services commerciaux', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 80, e: [16, 64, 20], rec: 'Contenus marketing et ciblage générés par IA ; pilotage de marque humain' },
  'M18': { d: 'Systèmes d\'information et de télécommunication', g: 'M', fap: 'Ingénieurs de l\'informatique', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 94, e: [19, 75, 6], rec: '94 % d\'impact employeurs : copilote généralisé pour coder, concevoir et développer l\'IA' },
  'N11': { d: 'Magasinage, manutention des charges et déménagement', g: 'N', fap: 'Ouvriers de la manutention', grp: 'Métiers en situation intermédiaire', typ: 'Peu touché', idx: 26, e: [3, 23, 74], rec: 'Caristes et préparateurs : gestes physiques en entrepôt très protégés à 5 ans' },
  'N12': { d: 'Organisation de la circulation des marchandises', g: 'N', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 68, e: [12, 56, 32], rec: 'Affrètement et routage optimisés par IA ; gestion des litiges et flux' },
  'N13': { d: 'Personnel d\'encadrement de la logistique', g: 'N', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 62, e: [9, 53, 38], rec: 'Pilotage d\'entrepôt assisté ; management des équipes logistiques' },
  'N21': { d: 'Personnel navigant du transport aérien', g: 'N', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Peu touché', idx: 38, e: [4, 34, 62], rec: 'Systèmes de bord assistés ; sécurité des vols et accueil passagers humains' },
  'N22': { d: 'Personnel sédentaire du transport aérien', g: 'N', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 64, e: [13, 51, 36], rec: 'Contrôle aérien et escale : outils prédictifs avancés, décision critique humaine' },
  'N31': { d: 'Personnel navigant du transport maritime et fluvial', g: 'N', fap: 'Conducteurs de véhicules', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 24, e: [2, 22, 76], rec: 'Navigation et manœuvres maritimes en milieu contraint' },
  'N32': { d: 'Personnel sédentaire du transport maritime et fluvial', g: 'N', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 60, e: [11, 49, 40], rec: 'Logistique portuaire et douanes assistées par IA' },
  'N41': { d: 'Personnel de conduite du transport routier', g: 'N', fap: 'Conducteurs de véhicules', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 20, e: [2, 18, 80], rec: 'Chauffeurs PL/VUL/voyageurs : pénurie structurelle et conduite humaine maintenue' },
  'N42': { d: 'Personnel d\'encadrement du transport routier', g: 'N', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 60, e: [10, 50, 40], rec: 'Planification des tournées optimisée par IA ; gestion des conducteurs' },
  'N43': { d: 'Personnel navigant du transport terrestre', g: 'N', fap: 'Conducteurs de véhicules', grp: 'Métiers peu impactés', typ: 'Peu touché', idx: 22, e: [2, 20, 78], rec: 'Conduite ferroviaire et transports urbains guidés' },
  'N44': { d: 'Personnel sédentaire du transport ferroviaire et réseau guidé', g: 'N', fap: 'Agents d\'exploitation des transports et maîtrise du tourisme', grp: 'Métiers les plus impactés', typ: 'Augmenté', idx: 58, e: [9, 49, 42], rec: 'Régulation du trafic assistée ; sécurité ferroviaire humaine' },
};
/* Domaine IA d'un code ROME : les 3 premiers caractères (ex. M1805 -> M18).
   Retourne l'entrée du référentiel ou null. Rien n'est inventé hors référentiel. */
function refIADe(code) {
  if (typeof REF_IA === 'undefined' || !REF_IA) return null;
  var c = String(code || '').split(',')[0].trim().toUpperCase();
  if (c.length < 3) return null;
  return REF_IA[c.slice(0, 3)] || null;
}
/* Pastille « risque IA » du référentiel 110 domaines : à afficher dès qu'un
   métier est cherché ou proposé, à côté de la pastille métier (pillIA).
   Fragilisé = rouge, Augmenté = orange, Peu touché = vert. */
function pillRefIA(code) {
  var d = refIADe(code);
  if (!d) return '';
  var cls = d.typ === 'Fragilisé' ? 'bad' : (d.typ === 'Augmenté' ? 'warn' : 'ok');
  var ico = d.typ === 'Fragilisé' ? '⚠️' : (d.typ === 'Augmenté' ? '🤝' : '🛡️');
  return `<span class="pill ${cls}" title="Domaine ROME ${d.d} — ${d.typ} (indice de transformation ${d.idx}/100, ${d.grp}). Avis des employeurs du domaine : ${d.e[0]} % automatisation forte, ${d.e[1]} % gain de temps en copilote, ${d.e[2]} % peu ou pas d'effet. Recommandation : ${d.rec} (${REF_IA_SRC}).">${ico} ${d.typ} · ${d.idx}/100</span>`;
}
