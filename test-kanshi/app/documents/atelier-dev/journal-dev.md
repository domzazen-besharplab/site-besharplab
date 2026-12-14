
### 2026-12-10 · Be#2 reconversion-candidat.js v32 -> v33 (fourchette salaire dans la fiche metier)
- Demande Dominique : inscrire une fourchette de salaire dans les fiches metiers.
- La fiche metier affichee (fenetre de detail ouverte en cliquant un point du fractal, ouvrirDetail) affiche desormais une ligne « Salaire » : fourchette net mensuel temps plein (min a max, en gras), valeur souvent observee a la mediane, et mention d'estimation par domaine ROME hors agglomeration parisienne (convention collective, entreprise et experience rappellees).
- Donnees reprises de SAL_DOM via salF(j), deja presentes dans le fichier (aucune nouvelle donnee).
- Verifications : awk acc:0 par:0 ; grep -c '\U' = 0 ; aucun double antislash ; grep -c 'reconversion-candidat.js?v=33' = 1 dans les 4 pages (index, candidat, employeur, reconversion).
- Aucune donnee touchee.

### 2026-12-10 · Be#2 reconversion-candidat.js v33 -> v34 (fractal plein ecran)
- Demande Dominique : prevoir un affichage pleine page du fractal.
- Nouveau bouton « Plein ecran » dans la rangée de commandes du fractal (apres Pause). Il ouvre une surcouche fixe sombre (z-index 90) avec un canvas agrandi : largeur = fenetre - 48 px (plafonnee a 1400, minimum 680), hauteur proportionnelle plafonnee a fenetre - 150 px (minimum 380).
- La surcouche reprend tout : boutons de vues (savoir-faire / savoir-etre / fusion) avec couleur active synchronisee sur vueFrac, bouton Pause/Reprendre partage (fracPause), bouton Quitter, fermeture par clic sur le fond et par touche Echap.
- Interactions identiques au panneau : survol d'un point = fenetre coup d'oeil (titre + delai de mobilite, tooltip rcFracTipP avec retournement aux bords, seuil 26 px sur le grand canvas), clic = fiche detail ouvrirDetail (avec la fourchette salaire ajoutee en v33).
- Boucles : l'animation du panneau est coupee a l'ouverture (animFrac) et relancee a la fermeture si pas en pause ; la boucle pleine page a son propre identifiant animFracP ; fracPts (partage) est mis a jour par dessinerFractal sur le canvas actif, donc le survol reste juste dans les deux modes.
- Verifications : awk acc:0 par:0 ; grep -c '\U' = 0 ; aucun double antislash ; structure des handlers verifiee (branchement du bouton plein ecran en dehors du handler Pause) ; grep -c 'reconversion-candidat.js?v=34' = 1 dans les 4 pages (index, candidat, employeur, reconversion).
- Aucune donnee touchee.

### 2026-12-10 · Be#2 reconversion-candidat.js v34 -> v35 (exposition IA dans la fiche metier)
- Demande Dominique : dans la fiche metier (ex. informatique), voir le risque fort de suppression de l'emploi au regard de l'IA.
- La fiche detail (ouvrirDetail, ouverte en cliquant un point du fractal ou du plein ecran) affiche desormais une ligne « Exposition a l'IA » sous l'en-tete ROME/delai : pastille pillIA(j) (vert < 41 %, orange 41-79 %, rouge >= 80 %) + libelle explicite selon le niveau : rouge = « risque fort de suppression de l'emploi : metier tres expose, il peut etre progressivement supprime par la montee en puissance de l'IA », orange = « metier expose : a peser dans votre projet de reconversion », vert = « metier peu expose a ce jour », avec le % de taches deja automatisables et la source (etude Microsoft Research, decembre 2026).
- Repli inchange : sans score EXPO_IA fiable pour le metier, message « aucune donnee fiable publiee : sans score, aucune pastille (on n'invente rien) ».
- Verifications : awk acc:0 par:0 ; grep -c '\U' = 0 ; aucun double antislash ; grep -c 'reconversion-candidat.js?v=35' = 1 dans les 4 pages (index, candidat, employeur, reconversion).
- Aucune donnee touchee.

### 2026-12-10 · Be#2 reconversion-candidat.js v35 -> v36 (zoom du fractal)
- Demande Dominique : prevoir le zoom pour l'affichage du fractal.
- Facteur de zoom partage fracZoom (0,5 a 3, pas de 0,15) memorise avec le temps de frame (fracT) : le dessin recadre les rayons des points, l'anneau des savoirs-etre et les satellites autour du centre ; les points gardent leur taille pour rester lisibles ; les coordonnees fracPts suivent le zoom donc le survol/clic restent justes a toutes les echelles.
- Panneau inline : boutons « − » / « + » avec indicateur % (rcFracZoomMi/rcFracZoomVi/rcFracZoomPi) apres le bouton Plein ecran ; molette sur le canvas zoom egalement (preventDefault).
- Plein ecran : boutons « − » / % / « + » / « Reinit. » (retour a 100 %) ; molette sur le grand canvas. Le facteur est conserve entre le panneau et le plein ecran.
- Pause : si le fractal est en pause, un zoom redessine une frame (dessinerFractal avec fracT memorise) ; sinon la boucle d'animation affiche le zoom des la frame suivante.
- Verifications : awk acc:0 par:0 ; grep -c '\U' = 0 ; aucun double antislash ; handlers zoom insere hors des handlers existants (Pause, plein ecran, survol) ; grep -c 'reconversion-candidat.js?v=36' = 1 dans les 4 pages (index, candidat, employeur, reconversion).
- Aucune donnee touchee.

### 2026-12-10 · Be#2 reconversion-candidat.js v36 -> v37 (bouton Actualiser pour l analyse IA)
- Demande Dominique : a cote des curseurs, un bouton « Actualiser » pour ajuster l analyse de l IA.
- Bouton « Actualiser » (id rcIAActu) place dans la rangée des curseurs competences/motivation, apres le curseur Motivation, avec infobulle explicative.
- Nouvelle fonction relancerIA() : si le dossier est deverrouille, desactive le bouton (« Analyse en cours... »), reconstruit le dossier resume (construireDosIA(analyse()), donc avec les curseurs, reponses et top 5 courants) et relance la route /api/be3-ia-analyse ; la synthese recue remplace etat.contact.ia puis re-rendu ; en cas d echec serveur, re-rendu sans casser l existant.
- Refactor au passage : la construction du dossier IA (bloc P26, dupliquee a l origine dans le flux « Afficher le resultat ») extraite en construireDosIA(res2), reutilisee par le flux initial et par relancerIA() : une seule source de verite.
- Le bouton est inactif sans deverrouillage (relancerIA retourne immediatement si coordonnees non transmises).
- Verifications : awk acc:0 par:0 ; grep -c '\U' = 0 ; aucun double antislash ; bloc fetch P26 verifie apres refactor (ligne fetch et }; orphelin corriges) ; grep -c 'reconversion-candidat.js?v=37' = 1 dans les 4 pages (index, candidat, employeur, reconversion).
- Aucune donnee touchee (relancerIA ne transmet que le dossier resume deja consenti).

### 2026-12-10 · Be#2 reconversion-candidat.js v37 -> v38 (curseurs + Actualiser deplaces dans le fractal)
- Demande Dominique (proposition acceptee) : placer les curseurs et l actualisation directement dans le panneau du fractal.
- Le bloc curseurs competences/motivation + bouton « Actualiser » est deplace de l en-tete du panneau resultats vers le panneau du fractal (fracHTML), entre la rangée de commandes (vues, pause, plein ecran, zoom) et le canvas : l effet des curseurs sur le dessin (epaisseur des branches, eloignement des points) est ainsi visible immediatement sous la main.
- Texte d aide adapte : « faites glisser : le fractal se recalcule en direct ... ; Actualiser relance l analyse IA avec ces reglages ».
- Liaisons inchangees : el.querySelectorAll("[data-rcpo]") porte sur tout le conteneur, le binding rcIAActu par getElementById fonctionne ou que soit le bouton ; verifie une seule occurrence des curseurs (data-rcpo="c" = 1).
- Les curseurs n apparaissent desormais que results deverrouilles (le fractal n est rendu qu alors), ce qui est coherent : ils n agissent que sur le classement interne affiche par le fractal.
- Verifications : awk acc:0 par:0 ; grep -c '\U' = 0 ; aucun double antislash ; grep -c 'reconversion-candidat.js?v=38' = 1 dans les 4 pages (index, candidat, employeur, reconversion).
- Aucune donnee touchee.
