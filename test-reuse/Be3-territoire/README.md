# Be#3 — Webapp autonome (front)

Webapp single-file du projet « Économie circulaire : mise en lien clients-fournisseurs BtoB sur la fonction achat ».

Be#3 identifie localement des fournisseurs pour répondre aux besoins d'achat des entreprises du territoire, et valorise chaque mise en relation comme une preuve d'achat responsable (RSE / CSRD).

## Contenu

- `index.html` : application complète, aucun build requis.

## Vues

1. **Accueil** — mission de la plateforme et bloc « Nouveaux besoins d'achat détectés » ciblant chaque signal de veille sur une entreprise du CRM ou un secteur d'activité, carte de sauvegarde des données (export/import/fusion Mac mini).
2. **CRM** — fiche entreprise (client ou fournisseur) créée à partir d'un SIRET/SIREN obligatoire, pré-remplie par les sources publiques (recherche-entreprises, BODACC, BOAMP, Pappers selon crédits) et par toute la presse parue sur l'entreprise, sans limite de temps ; analyse stratégique du site web (détection automatique du site, lecture de l'accueil, des actualités et de l'offre de services, synthèse IA via ia-cle.json) ; **installations classées Géorisques/ICPE** consultables depuis l'état civil ; fenêtre **Sourcing local** avec bouton « Ouvrir un diagnostic fournisseur » pré-rempli depuis la fiche ; volet prospection (statut, type d'action, qualification), ouverture en mission Achat sans ressaisie, documents rattachés. Fusion inter-appareils des fiches.
3. **Mission Achat** (le cœur du produit) — cahier des charges d'achat (client, SIRET, catégorie, volume, échéance, lieu de livraison, rayon réglable), sourcing inclusif (Marché de l'inclusion : IAE, EA, ESAT…), sourcing local (répertoire SIRENE, entreprises actives employeuses du secteur), fournisseurs diagnostiqués du territoire, sélection manuelle, puis **scoreboard d'impact RSE / CSRD** (part locale < 50 km, distance moyenne, clause sociale, synthèse d'achat responsable copiable).
4. **Diagnostic fournisseur** — fiche d'évaluation de la capacité d'un fournisseur (inclusif ou classique) à répondre aux besoins du territoire : compétences, certifications, capacité disponible, score de sous-traitance, adéquation aux besoins.
5. ~~Sources connectées~~ (onglet supprimé) — abonnements de veille, sources documentaires, état des connecteurs et gestion de la sauvegarde regroupés sur la page de développement `dev.html` (racine). Les collectes riches se font dans la fiche CRM.
6. **Hub IA** — 3 assistants (analyser, rédiger, coacher) alignés sur la mission d'économie circulaire BtoB. Choix du fournisseur (Mistral / OpenAI / URL compatible OpenAI), modèle, clé API de session. Sans clé : moteur de règles local, rien ne quitte le navigateur.

La Mission Achat ne figure pas dans le menu du haut : elle s'ouvre depuis une fiche CRM (bouton de l'étape 3), depuis les alertes de veille ou depuis la home. Le menu du haut liste : Accueil, Socle SIRENE, CRM, Mission Achat, Traçabilité AGEC, Assistant IA. (Onglet « Veille BODACC » supprimé : la veille presse/BODACC du serveur alimente toujours le bloc « Nouveaux besoins d'achat détectés » de l'accueil, géré sur la page de développement.)

## Données

Les fiches enregistrées et le thème (clair/sombre) sont conservés dans le `localStorage` du navigateur (préfixe `be3-`). Aucun envoi réseau, sauf appel explicite du Hub IA vers le fournisseur choisi.

## Installation

Aucune : ouvrir `index.html` dans un navigateur moderne.

## Déploiement

- **GitHub Pages** : pousser le dossier dans le dépôt, Settings → Pages, branche principale, dossier racine.
- **Nextcloud** : déposer le dossier dans un partage, ou le servir via l'app de fichiers.
- **Serveur perso** : copier le dossier dans la racine d'un serveur web statique (nginx, Apache, `python3 -m http.server`).

## Brancher le backend Be#3

La version front est autonome mais débranchée. Phase suivante : déployer le backend FastAPI (dépôt `braise-backend`, connecteurs BODACC/Sirene/INPI/Géorisques, Marché de l'inclusion) et :

1. remplacer la collecte simulée de « Sources connectées » par les appels REST du backend ;
2. faire passer les appels du Hub IA par le backend (clé API stockée côté serveur, plus de problème CORS) ;
3. adapter le prompt serveur de `/api/ia-analyse` à la nouvelle mission (pistes de mission Achat uniquement).

## Limites connues

- Tailwind est chargé par CDN : convenable pour un poste de travail ; pour une exposition élargie, compiler le CSS (CLI Tailwind) et servir un `styles.css` local.
- La police Marianne est chargée depuis unpkg : prévoir une police de repli en cas d'absence de réseau.
- Le Hub IA depuis le navigateur peut être bloqué par CORS selon le fournisseur ; en production, faire porter l'appel par le backend.
- Fichiers de travail conservés : `index.html.avant-recadrage-circulaire` et `README.md.avant-recadrage-circulaire` (version précédente, avant le recentrage économie circulaire).
