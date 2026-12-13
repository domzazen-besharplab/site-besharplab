/* ================== Be#flair — le marché caché rendu visible ==================
   « Voyez les recrutements avant qu'ils ne s'écrivent : signaux publics,
   affiches de vitrine, marché caché rendu visible sur une carte vivante. »

   Chaîne du signal :
   1. Capture citoyenne : photo de l'affichette + texte + métier détecté
   2. Lecture locale : détection du métier et du code ROME, hors ligne
   3. Carte vivante : chaque signal est géolocalisé et daté (SVG 100 % local)
   4. Fraîcheur garantie : péremption automatique + déduplication —
      « la carte ne raconte jamais de vieilles affiches »
   5. Boucle employeur : l'affichette QR transforme l'affiche physique en
      signal durable (60 j), sans intermédiaire ni commission

   Stockage : localStorage « be2-signaux », puis partage avec le serveur
   Be#apps du territoire (fusion par identifiant, la plus récente l'emporte) :
   un signalement fait sur un téléphone illumine la carte des autres
   appareils. Hors serveur, tout continue de fonctionner en local.
   Prénom et email du signalant : facultatifs, jamais affichés sur la
   carte, transmis au référent emploi (et à l'employeur concerné) seul.
   Photo comprimée sur l'appareil avant tout partage. */

/* ---------- Adresse du Mac mini sur le VPN ----------
   Les QR imprimés (signalement citoyen, affichette employeur) doivent
   fonctionner depuis n'importe quel appareil du territoire : ils pointent
   toujours vers cette adresse, même si l'affiche est imprimée depuis une
   autre machine. HTTP sec : https://www.besharplab.fr/test-flair si HTTPS indisponible. */
var SG_BASE_LAN = "https://www.besharplab.fr/test-flair/Be2-recrutement";

