# Miroir réservé Be#reuse (test-reuse/)

Espace de travail pour la préparation du test sur la CC Entre Bresbre et Allier, et pour la présentation aux élus et à leurs services.

## Contenu

- `index.html` : page d'accueil réservée
- `Be3-territoire/` : l'application (à téléverser)
- `assets/`, `socle-esc.js`, `socle-pictos.js`, `icon.svg` : socles partagés (à téléverser)

## Mise en route

1. **Téléverser** : github.com → dépôt site-besharplab → naviguer dans `test-reuse/` → Add file → Upload files → glisser depuis ~/Documents/Be-apps : le dossier `Be3-territoire`, le dossier `assets`, puis recommencer avec `socle-esc.js`, `socle-pictos.js`, `icon.svg`. Committer.
2. **Déployer** : cPanel → Git → Update from Remote → Run Deployment.
3. **Protéger** : cPanel → Confidentialité des répertoires → protéger `test-reuse` **et `donnees`** (créé au premier enregistrement). Utiliser le MÊME nom d'utilisateur/mot de passe pour les deux : le navigateur ne redemandera rien en cours d'utilisation. Définir un mot de passe spécifique aux élus, distinct de celui de la vague Be#flair.
4. **Vérifier** : ouvrir https://www.besharplab.fr/test-reuse/ — créer une fiche test, attendre 5 minutes (sauvegarde auto), puis vérifier dans cPanel → File Manager que `donnees/be4-<appareil>.json` existe.

## Travail recommandé pour la présentation aux élus

- Dans Be#reuse → Réglages : nommer l'appareil (ex. `be-lab`), identique sur tous vos appareils de travail.
- Créer les fiches CRM des entreprises sélectionnées pour le test CC Entre Bresbre et Allier (SIRET + analyse), consigner les actions, ouvrir un diagnostic fournisseur par cible prioritaire.
- Pour la présentation : même appareil ou appareil avec le même nom — les fiches se rechargent seules.

## Isolation

- Aucun lien public ne pointe ici : l'adresse et le mot de passe se transmettent par invitation.
- Le pilote réel sur le Mac mini n'est pas touché.
- Flux débranchés sur le miroir : SIRENE (recherche automatisée), presse, IA. Les saisies manuelles fonctionnent pleinement.
