# Miroir de test Be#flair (test-flair/)

Version d'essai de Be#flair pour la vague de testeurs, indépendante du pilote réel.

## Contenu de ce dossier

- `index.html` : page d'accueil du miroir (testeurs)
- `Be2-recrutement/` : l'application (à téléverser, voir ci-dessous)
- `Be2-diagnostic/`, `assets/`, `socle-esc.js`, `socle-pictos.js`, `icon.svg` : socles partagés (à téléverser)
- `api/` (à la racine du site, pas ici) : relais PHP qui imite le serveur Be#apps pour la carte vivante partagée et les campagnes

## Mise en route (une seule fois)

1. **Téléverser l'application** : sur github.com → dépôt site-besharplab → naviguer dans `test-flair/` → bouton « Add file » → « Upload files » → glisser depuis l'ordinateur (dossier ~/Documents/Be-apps) :
   - le dossier `Be2-recrutement`
   - le dossier `Be2-diagnostic`
   - le dossier `assets`
   Puis recommencer pour les 3 fichiers à la racine de Be-apps : `socle-esc.js`, `socle-pictos.js`, `icon.svg`. Committer.
2. **Déployer** : cPanel → Git Version Control → Update from Remote → Exécuter le déploiement.
3. **Protéger** : cPanel → Confidentialité des répertoires (Directory Privacy) → choisir `test-flair` → activer, définir le mot de passe de la vague de test. Le communiquer aux testeurs hors de ce dépôt.
4. **Vérifier** : ouvrir https://www.besharplab.fr/test-flair/ — la carte vivante doit se synchroniser entre deux appareils (le relais PHP écrit `api/be2-signaux.json` à la première synchronisation).

## Isolation et limites

- Le miroir ne touche JAMAIS le pilote réel : ni le Mac mini, ni ses données.
- Débranchés sur le miroir (messages prévus dans l'app) : rédaction IA des lettres, lecture auto des photos (OCR), répertoire SIRENE, score de tension.
- L'Espace Opérateur du miroir demande le même code FreeOTP que le pilote.
- Après les téléversements, demander à Vibe d'ajuster les adresses des QR imprimés (SG_BASE_LAN) vers le miroir.
