/* ===== adapte-poste.js — « J'adapte mon poste » (Be#flair) =====
   Module pour le salarié qui veut rester dans son entreprise et évoluer :
   son poste évolue ou disparaît, ou son responsable cherche un profil
   sans le trouver. Le module suggère la fiche ROME (autocomplétion sur
   les 1 923 métiers du référentiel), pré-remplit « ce que je maîtrise »
   avec les compétences de la fiche — l'utilisateur coche celles qu'il
   maîtrise réellement, complète en notes libres — puis construit des
   propositions de modification de poste (candidature interne, montée
   en compétence ciblée sur l'écart ROME, aménagement), avec arguments
   chiffrés, formations, financements sourcés, et une feuille d'une
   page imprimable. Lien avec « Je me reconvertis » (Be#switch).
   Montants indicatifs 2026 — à vérifier auprès de l'OPCO et France Travail. */
(function () {
  "use strict";
  var CLE = "be2-adapte";
  var zone = document.getElementById("adapteZone");
  if (!zone) return;

  var etat = {
    metierActuel: "", anciennte: "", maitrise: "",
    situation: "recherche",
    posteVise: "", contraintes: "", heures: "35h", delai: "3 mois",
    domaine: "",              /* domaine d'activité ROME (lettre) : contexte d'évolution du métier */
    situations: [],            /* situations particulières cochées : RQTH, senior, jeune… */
    ficheActuel: null,        /* index ROME du poste actuel (suggéré) */
    ficheVise: null,          /* index ROME du poste visé (suggéré) */
    comps: [],                /* compétences maîtrisées (indices LABELS) */
    notes: ""                 /* champ de note libre */
  };
  try {
    var d = JSON.parse(localStorage.getItem(CLE) || "null");
    if (d && typeof d === "object") {
      Object.keys(etat).forEach(function (k) { if (d[k] !== undefined) etat[k] = d[k]; });
    }
  } catch (x) {}
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (x) {} }

  var ROMEDispo = (typeof TITLES !== "undefined") && (typeof F_S !== "undefined") && (typeof CODES !== "undefined");
  var CoeurDispo = ROMEDispo && (typeof F_P !== "undefined");
  var DomainesDispo = (typeof DOMAINES !== "undefined");

  /* une compétence est-elle au cœur du métier de la fiche j ? */
  function estCoeur(j, i) {
    if (!CoeurDispo || j == null || !F_P[j]) return false;
    var k = (F_S[j] || []).indexOf(i);
    return k >= 0 && F_P[j].charAt(k) === "1";
  }
  /* domaine d'activité ROME (lettre) d'une fiche */
  function domaineDeFiche(j) {
    return (ROMEDispo && j != null && CODES[j]) ? String(CODES[j]).charAt(0).toUpperCase() : "";
  }

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  /* ---------- suggestion de fiche ROME (autocomplétion sur les titres) ---------- */
  function chercherFiches(q, max) {
    var nq = norm(q).trim();
    if (!nq || nq.length < 3 || !ROMEDispo) return [];
    var mots = nq.split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 3; });
    var out = [];
    for (var j = 0; j < TITLES.length && out.length < (max || 8); j++) {
      var t = norm(TITLES[j]);
      var ok = mots.length > 0;
      for (var m = 0; m < mots.length; m++) { if (t.indexOf(mots[m]) < 0) { ok = false; break; } }
      if (ok) out.push(j);
    }
    return out;
  }

  /* compétences d'une fiche (indices LABELS), bornées pour l'affichage */
  function compsFiche(j) {
    if (!ROMEDispo || j == null || !F_S[j]) return [];
    return F_S[j].slice(0, 30);
  }

  function badgeRome(j) {
    if (!ROMEDispo || j == null) return "";
    return ' <span style="display:inline-block;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:var(--accent-soft,rgba(214,28,32,.09));border:1px solid #d61c20;color:#d61c20">ROME ' + esc(String(CODES[j])) + '</span>' +
      ' <a href="https://candidat.francetravail.fr/metierscope/fiche-metier/' + esc(String(CODES[j])) + '" target="_blank" rel="noopener" style="font-size:0.72rem" title="Ouvrir la fiche ROME sur MétierScope (France Travail)">🔗 fiche métier</a>';
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ---------- référentiel : arguments chiffrés (fourchettes, sourcés) ---------- */
  var ARG_RECRUT_EXTERNE = [
    { lib: "Coût direct d'un recrutement externe (annonce, sélection, intérim d'essai)", four: "3 000 à 15 000 €", src: "estimations cabinet / coût d'embauche, à raisonner sur votre fiche de poste" },
    { lib: "Période d'improductivité d'un nouvel externe (montée en compétence)", four: "3 à 6 mois de salaire", src: "délai d'efficacité observé en entreprise" },
    { lib: "Risque d'erreur de recrutement (coût total si échec)", four: "2 à 3 fois le salaire annuel du poste", src: "estimation largement citée en gestion RH (HBR) : 3× le salaire de première année" },
    { lib: "Mon avantage : je connais les clients, les process et l'équipe", four: "délai d'efficacité quasi nul", src: "votre ancienneté : " + (etat.anciennte || "à préciser") },
    { lib: "Délai moyen d'un recrutement ouvert externe", four: "2 à 6 mois", src: "délai usuel d'un recrutement en PME/ETI" }
  ];

  var FORMATIONS = [
    { lib: "Certification métier RNCP (titre professionnel, titre à finalité professionnelle)", four: "1 500 à 8 000 €", dur: "3 à 12 mois, souvent en parcours bloqué" },
    { lib: "CQP / qualification de branche (OPCO)", four: "1 500 à 5 000 €", dur: "2 à 6 mois" },
    { lib: "Bilan de compétences (recentrage du projet)", four: "1 600 à 2 500 €", dur: "16 à 24 h étalées" },
    { lib: "VAE (valider l'expérience : certification sans formation)", four: "200 à 2 500 € selon certificateur", dur: "3 à 12 mois de dossier" },
    { lib: "CléA (socle des savoirs professionnels)", four: "≈ 700 à 900 €", dur: "variable selon écart" },
    { lib: "Permis B (souvent condition d'évolution)", four: "900 € (plafond CPF) à 1 800 €", dur: "2 à 6 mois" }
  ];

  var FINANCEMENTS = [
    { nom: "Mon Compte Formation (CPF)", mont: "500 € par an, cumul plafonné à 5 000 € (8 000 € salariés peu qualifiés). Forfait participation salarié : 150 €. Plafonds par formation depuis 26/02/2026 : 1 500 € (certifications RS), 1 600 € (bilan), 900 € (permis).", src: "réglementation CPF 2026 — Mon Compte Formation" },
    { nom: "Transition collective (remplace la Pro-A, loi du 24/10/2025)", mont: "frais pédagogiques pris en charge par l'OPCO de la branche ; CPF mobilisable en complément avec votre accord ; formation possible sur temps de travail avec maintien de salaire selon accord.", src: "loi n° 2025-989 du 24/10/2025" },
    { nom: "Projet de Transition Professionnelle (PTP, ex-CPF transition)", mont: "formation financée + rémunération maintenue : 100 % jusqu'à 2 SMIC (≈ 3 800 € bruts/mois), 90 % puis 60 % au-delà. Condition usuelle : 8 ans d'activité dont 1 an dans l'entreprise.", src: "Transitions Pro — France Travail (à vérifier selon votre branche)" },
    { nom: "Plan de développement des compétences (employeur)", mont: "financement employeur sur temps de travail, co-financement OPCO possible ; c'est l'argument clé pour un poste qui évolue.", src: "code du travail, L.6311-1 et suivants" },
    { nom: "VAE", mont: "livret de recevabilité ≈ 85 € ; jury selon certificateur (200 à 2 500 €), mobilisable via CPF.", src: "certificateur / ministère" },
    { nom: "Aide à la mobilité (France Travail, si formation à distance)", mont: "500 € par trajet (> 60 km), plafond selon parcours.", src: "France Travail" },
    { nom: "Prêt formation / microcrédit (complément si reste à charge)", mont: "1 000 à 10 000 € selon banque et projet.", src: "banques, adie.fr" }
  ];

  /* situations particulières : cases cochées par l'utilisateur ; selon la
     situation, des aides dédiées peuvent s'ouvrir — le référent emploi
     vérifie les droits réels. Aucune situation ne « garantit » un montant. */
  var SITUATIONS = [
    { id: "rqth", lib: "RQTH (reconnaissance de la qualité de travailleur handicapé)",
      aide: "Aménagement du nouveau poste financé jusqu'à 100 % par l'AGEFIPH (dossier employeur), aide à l'embauche pouvant aller jusqu'à ≈ 5 000 € selon le dossier, appui gratuit Cap emploi / Sameth pendant et après la prise de poste (AGEFIPH — montants selon dossier)" },
    { id: "senior", lib: "Senior (50 ans et plus)",
      aide: "Pas d'aide au seul titre de l'âge ; en revanche le CDD senior et le cumul emploi-retraite facilitent la période d'essai ; si senior + RQTH, les aides AGEFIPH se cumulent (jusqu'à ≈ 5 000 € selon dossier)" },
    { id: "jeune", lib: "Jeune (moins de 26 ans)",
      aide: "Si le nouveau poste passe par un contrat d'apprentissage ou de professionnalisation : aide à l'embauche jusqu'à 6 000 €/an (moins de 30 ans, décret n° 2026-168) et frais pédagogiques pris en charge par l'OPCO ; sinon pas d'aide dédiée" },
    { id: "insertion", lib: "Parcours d'insertion (CUI, SIAE, mission locale)",
      aide: "Si vous êtes encore accompagné·e (SIAE, mission locale) : tutorat et référent gratuits pendant l'essai, convention CUI-IEP possible avec l'employeur ; sinon pas d'aide dédiée" }
  ];

  var AMENAGEMENTS = [
    "adapter le rythme : formation le matin, poste l'après-midi (tutorat interne)",
    "mission transitoire : occuper une partie du nouveau poste avant la fin de la formation",
    "binôme / tutorat avec le titulaire actuel ou un prestataire, transfert de compétences organisé",
    "aménagement matériel du poste : outillage, poste de travail, licences, véhicules",
    "temps partiel adapté sur la durée de la montée en compétience (CDD/CDI aménagé selon branche)"
  ];

  /* ---------- compétences maîtrisées + écart avec la cible ---------- */
  function compsChoisies() {
    if (!ROMEDispo) return [];
    return (etat.comps || []).filter(function (i) { return LABELS[i]; })
      .map(function (i) { return LABELS[i]; });
  }
  /* hiérarchisation : le cœur du métier d'abord */
  function compsOrdonnees() {
    var out = (etat.comps || []).filter(function (i) { return LABELS[i]; })
      .map(function (i) { return { lib: LABELS[i], coeur: estCoeur(etat.ficheActuel, i) }; });
    out.sort(function (a, b) { return (b.coeur ? 1 : 0) - (a.coeur ? 1 : 0); });
    return out;
  }
  function libDomaine() {
    if (!DomainesDispo) return etat.domaine || "—";
    var d = DOMAINES.filter(function (x) { return x.id === etat.domaine; })[0];
    return d ? d.id + " · " + d.nom : (etat.domaine || "—");
  }
  function ecartCible() {
    if (!ROMEDispo || etat.ficheVise == null) return [];
    var set = {};
    (etat.comps || []).forEach(function (i) { set[i] = 1; });
    return compsFiche(etat.ficheVise).filter(function (i) { return !set[i]; })
      .map(function (i) { return LABELS[i]; });
  }

  /* ---------- import depuis « Je me reconvertis » (Be#switch) ---------- */
  function importReconversion() {
    try {
      var r = JSON.parse(localStorage.getItem("be2-reconversion") || "null");
      var notes = [];
      if (r && typeof r === "object") {
        if (r.metierActuel !== null && r.metierActuel !== undefined && TITLES[r.metierActuel]) {
          etat.metierActuel = TITLES[r.metierActuel]; etat.ficheActuel = r.metierActuel;
          notes.push("poste actuel : " + TITLES[r.metierActuel] + " (ROME " + CODES[r.metierActuel] + ")");
        } else if (typeof r.metierActuel === "string" && r.metierActuel) {
          etat.metierActuel = r.metierActuel; notes.push("métier actuel importé");
        }
        if (Array.isArray(r.retenus) && r.retenus.length) {
          var j = r.retenus[0];
          if (TITLES[j]) { etat.posteVise = TITLES[j]; etat.ficheVise = j; notes.push("cible : " + TITLES[j] + " (ROME " + CODES[j] + ")"); }
        }
      }
      if (!notes.length) return { ok: false, msg: "Aucun diagnostic trouvé : remplissez d'abord « Je me reconvertis »." };
      sauver(); rendu();
      return { ok: true, msg: "Diagnostic importé (" + notes.join(" · ") + ")." };
    } catch (x) { return { ok: false, msg: "Diagnostic illisible." }; }
  }

  /* ---------- génération des propositions (affinée selon la situation) ---------- */
  function lectureSituation() {
    if (etat.situation === "evolution") {
      return { titre: "Lecture de votre situation", texte:
        "Votre poste évolue ou risque de disparaître. La bonne réponse n'est pas d'attendre la décision, mais de proposer de devenir le profil dont l'entreprise va avoir besoin : la transition collective (loi du 24/10/2025) est précisément le dispositif pensé pour un poste en mutation, et votre connaissance de l'entreprise réduit le coût et le risque du changement. L'ordre des propositions privilégie donc la montée en compétence avant tout." };
    }
    if (etat.situation === "envie") {
      return { titre: "Lecture de votre situation", texte:
        "Vous voulez évoluer sans contrainte immédiate : l'argument décisif pour votre responsable sera un projet chiffré et réversible, pas une demande de faveur. La feuille privilégie donc un projet à jalons (3, 6, 12 mois) et la mobilité interne, moins chère qu'un recrutement externe." };
    }
    return { titre: "Lecture de votre situation", texte:
      "Votre responsable cherche ce profil et ne le trouve pas : c'est une opportunité rare, car le coût et le délai d'un recrutement externe jouent pour vous. La feuille privilégie donc d'abord votre candidature interne, avec les chiffres du recrutement à l'appui, puis la montée en compétence pour combler l'écart restant." };
  }
  function propositions() {
    var cible = etat.posteVise || (ROMEDispo && etat.ficheVise != null && TITLES[etat.ficheVise]) || "le poste recherché par votre responsable";
    var actuel = etat.metierActuel || "votre poste actuel";
    var ecart = ecartCible();
    var blocCandidature = {
      titre: "Me positionner sur " + cible + " (candidature interne)",
      pourquoi: "Mon responsable cherche ce profil et ne le trouve pas : je me porte candidat·e de l'intérieur.",
      arguments: ARG_RECRUT_EXTERNE.concat([
        { lib: "Ma disponibilité contre le délai du marché externe", four: "immédiate contre 2 à 6 mois", src: "votre situation actuelle dans l'entreprise" }
      ]),
      actions: [
        "rencontrer le responsable avec une fiche d'une page (cette feuille) plutôt qu'une demande floue",
        "proposer une période d'essai inversée : 2 à 4 semaines sur le nouveau poste, retour possible",
        "nommer un tuteur interne ou externe pour sécuriser la prise de poste"
      ]
    };
    var blocCompetence = {
      titre: "Monter en compétence de " + actuel + " vers " + cible,
      pourquoi: etat.situation === "evolution"
        ? "Mon poste évolue : je propose de former l'interne plutôt que de subir le changement."
        : "Le marché ne fournit pas le profil : je le deviens, en partie sur mon temps de travail.",
      formations: FORMATIONS.slice(0, 4),
      arguments: [
        { lib: "Coût de formation vs coût de recrutement externe", four: "1 500 à 8 000 € (formation) contre 3 000 à 15 000 € (recrutement)", src: "fourchettes ci-dessus" },
        { lib: "Financement mobilisable sans avance de trésorerie pour l'employeur", four: "CPF + OPCO : 0 à 3 000 € de reste à charge", src: "Mon Compte Formation, transition collective" }
      ],
      actions: [
        "faire valider le référentiel de compétences du poste visé (ROME " + (ROMEDispo && etat.ficheVise != null ? CODES[etat.ficheVise] : "à identifier") + ")",
        "choisir une formation certifiante (Qualiopi) compatible temps de travail",
        "chiffrer le plan : CPF mobilisé + abondement employeur/OPCO"
      ]
    };
    if (etat.situation === "evolution") {
      blocCompetence.arguments.push({ lib: "Coût de votre départ (turnover) contre coût de votre formation", four: "6 à 9 mois de salaire perdu contre 1 500 à 8 000 € de formation", src: "estimations coût de remplacement en entreprise" });
      blocCompetence.arguments.push({ lib: "Transition collective : le dispositif dédié aux postes en mutation", four: "frais pédagogiques OPCO, CPF cumulable, formation possible sur temps de travail", src: "loi n° 2025-989 du 24/10/2025" });
    }
    if (ecart.length) {
      blocCompetence.ecart = ecart.slice(0, 6);
    }
    var blocAmenagement = {
      titre: "Aménager le poste et l'organisation pendant la transition",
      pourquoi: "L'entreprise garde ma connaissance du terrain pendant que j'acquiers la nouvelle compétence.",
      amenagements: AMENAGEMENTS,
      arguments: [
        { lib: "Maintien de rémunération pendant la formation (PTP)", four: "100 % jusqu'à 2 SMIC, 90 % puis 60 %", src: "Transitions Pro" },
        { lib: "Coût d'organisation (tutorat, remplacement partiel)", four: "500 à 3 000 € selon branche", src: "estimation à ajuster avec l'OPCO" }
      ]
    };
    var blocProjet = {
      titre: "Proposer un projet d'évolution formalisé",
      pourquoi: "Je ne subis pas : je propose un projet à 12 mois, chiffré, avec jalons vérifiables.",
      actions: [
        "jalon à 3 mois : référentiel validé et formation démarrée",
        "jalon à 6 mois : premières missions du nouveau poste assumées à temps partiel",
        "jalon à 12 mois : poste aménagé officiellement, éventuellement avenant au contrat"
      ],
      arguments: [
        { lib: "Mobilité interne : coût de recrutement économisé à chaque étape", four: "3 000 à 15 000 € évités", src: "fourchettes de coût d'embauche" }
      ]
    };
    /* ordre affiné selon la situation */
    var p = [];
    if (etat.situation === "evolution") {
      p.push(blocCompetence, blocAmenagement, blocCandidature, blocProjet);
    } else if (etat.situation === "envie") {
      p.push(blocProjet, blocCandidature, blocCompetence, blocAmenagement);
    } else {
      p.push(blocCandidature, blocCompetence, blocAmenagement);
    }
    p.forEach(function (b, i) { b.titre = (i + 1) + " · " + b.titre; });
    return p;
  }

  /* ---------- feuille imprimable (une page, sourcée, chiffrée) ---------- */
  function feuilleHTML() {
    var p = propositions();
    var h = [];
    h.push("<h3 style='margin:0 0 2px'>Feuille de propositions — j'adapte mon poste</h3>");
    h.push("<p style='font-size:.75rem;color:#57534e;margin:0 0 10px'>Be#flair · document de travail pour l'entretien avec le responsable · montants indicatifs 2026 à vérifier (OPCO, France Travail, Mon Compte Formation)</p>");
    h.push("<table style='width:100%;font-size:.8rem;border-collapse:collapse'>");
    h.push("<tr><td style='padding:2px 6px 2px 0;color:#78716c;width:30%'>Moi</td><td style='padding:2px 0'><b>" + esc(etat.metierActuel || "—") + "</b>" + (ROMEDispo && etat.ficheActuel != null ? " (ROME " + esc(String(CODES[etat.ficheActuel])) + ")" : "") + (etat.anciennte ? " · ancienneté : " + esc(etat.anciennte) : "") + "</td></tr>");
    h.push("<tr><td style='padding:2px 6px 2px 0;color:#78716c'>Domaine d'activité</td><td style='padding:2px 0'>" + esc(libDomaine()) + (etat.domaine && etat.situation === "evolution" ? " — domaine en mutation : l'évolution du métier s'apprécie d'abord à cette échelle (IA, automatisation, normes, relation client)" : "") + "</td></tr>");
    if ((etat.situations || []).length) {
      h.push("<tr><td style='padding:2px 6px 2px 0;color:#78716c'>Situations particulières</td><td style='padding:2px 0'>" + SITUATIONS.filter(function (s) { return etat.situations.indexOf(s.id) >= 0; }).map(function (s) { return "<b>" + esc(s.lib) + "</b>"; }).join(" · ") + "</td></tr>");
    }
    h.push("<tr><td style='padding:2px 6px 2px 0;color:#78716c'>Je maîtrise</td><td style='padding:2px 0'>" + (compsChoisies().length ? compsOrdonnees().map(function (c) { return c.coeur ? "<b>★ " + esc(c.lib) + "</b>" : esc(c.lib); }).join(" · ") : esc(etat.maitrise) || "—") + " <span style='color:#a8a29e'>(★ cœur du métier)</span>" + (etat.notes ? "<br><i>" + esc(etat.notes) + "</i>" : "") + "</td></tr>");
    h.push("<tr><td style='padding:2px 6px 2px 0;color:#78716c'>Situation</td><td style='padding:2px 0'>" + ({ evolution: "mon poste évolue ou disparaît", recherche: "mon responsable cherche ce profil sans le trouver", envie: "je veux évoluer dans l'entreprise" }[etat.situation] || "—") + "</td></tr>");
    h.push("<tr><td style='padding:2px 6px 2px 0;color:#78716c'>Cible</td><td style='padding:2px 0'><b>" + esc(etat.posteVise || "—") + "</b>" + (ROMEDispo && etat.ficheVise != null ? " (ROME " + esc(String(CODES[etat.ficheVise])) + ")" : "") + "</td></tr>");
    h.push("<tr><td style='padding:2px 6px 2px 0;color:#78716c'>Contraintes</td><td style='padding:2px 0'>" + esc(etat.contraintes || "—") + " · délai souhaité : " + esc(etat.delai) + "</td></tr>");
    h.push("</table><hr style='border:0;border-top:1px solid #d6d3d1;margin:8px 0'>");
    var lec = lectureSituation();
    h.push("<p style='font-size:.78rem;margin:0 0 8px'><b>" + lec.titre + " :</b> " + lec.texte + "</p>");
    p.forEach(function (bloc) {
      h.push("<h4 style='font-size:.85rem;margin:8px 0 4px'>" + bloc.titre + "</h4>");
      h.push("<p style='font-size:.78rem;margin:0 0 4px'>" + bloc.pourquoi + "</p>");
      if (bloc.ecart && bloc.ecart.length) {
        h.push("<p style='font-size:.76rem;margin:0 0 4px'><b>Écart ciblé — compétences du poste visé que je n'ai pas encore cochées :</b> " +
          bloc.ecart.map(esc).join(" · ") + "</p>");
      }
      if (bloc.actions) h.push("<ul style='font-size:.76rem;margin:2px 0 4px 16px;padding:0'>" + bloc.actions.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul>");
      if (bloc.amenagements) h.push("<ul style='font-size:.76rem;margin:2px 0 4px 16px;padding:0'>" + bloc.amenagements.map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul>");
      if (bloc.formations) h.push("<table style='width:100%;font-size:.75rem;border-collapse:collapse'>" +
        "<tr style='color:#78716c'><td style='padding:2px 0'>Formation</td><td style='padding:2px 0;width:130px'>Coût (fourchette)</td><td style='padding:2px 0;width:170px'>Durée</td></tr>" +
        bloc.formations.map(function (f) {
          return "<tr><td style='padding:2px 6px 2px 0'>" + f.lib + "</td><td style='padding:2px 6px'><b>" + f.four + "</b></td><td style='padding:2px 0'>" + f.dur + "</td></tr>";
        }).join("") + "</table>");
      if (bloc.arguments && bloc.arguments.length) h.push("<ul style='font-size:.74rem;margin:2px 0 4px 16px;padding:0'>" +
        bloc.arguments.map(function (a) { return "<li>" + a.lib + " : <b>" + a.four + "</b> <span style='color:#a8a29e'>(" + a.src + ")</span></li>"; }).join("") + "</ul>");
    });
    h.push("<hr style='border:0;border-top:1px solid #d6d3d1;margin:8px 0'><h4 style='font-size:.85rem;margin:8px 0 4px'>Financements mobilisables (montants indicatifs, sources entre parenthèses)</h4>");
    h.push("<ul style='font-size:.74rem;margin:2px 0 4px 16px;padding:0'>" + FINANCEMENTS.map(function (f) {
      return "<li><b>" + f.nom + "</b> : " + f.mont + " <span style='color:#a8a29e'>(" + f.src + ")</span></li>";
    }).join("") + "</ul>");
    var sitCoch = SITUATIONS.filter(function (s) { return (etat.situations || []).indexOf(s.id) >= 0; });
    if (sitCoch.length) {
      h.push("<h4 style='font-size:.8rem;margin:8px 0 4px'>Aides possibles selon vos situations particulières (à vérifier avec le référent emploi)</h4>");
      h.push("<ul style='font-size:.74rem;margin:2px 0 4px 16px;padding:0'>" + sitCoch.map(function (s) {
        return "<li><b>" + esc(s.lib) + "</b> : " + s.aide + "</li>";
      }).join("") + "</ul>");
    }
    h.push("<p style='font-size:.7rem;color:#a8a29e;margin-top:8px'>Chaque proposition est engagée à l'essai : valider une étape avant d'engager la suivante. Document généré par Be#flair, à relire par le référent emploi avant remise.</p>");
    return h.join("");
  }

  /* ---------- impression de la feuille seule ---------- */
  function imprimer() {
    var voile = document.getElementById("as-print-voile");
    if (!voile) {
      voile = document.createElement("div");
      voile.id = "as-print-voile";
      voile.style.display = "none";
      var st = document.createElement("style");
      st.textContent = "@media print { body * { display: none !important; } " +
        "#as-print-voile, #as-print-voile * { display: revert !important; } " +
        "#as-print-voile { display: block !important; position: absolute; top: 0; left: 0; width: 100%; background: #fff; color: #1c1917; padding: 16px; } }";
      document.head.appendChild(st);
      document.body.appendChild(voile);
    }
    voile.innerHTML = feuilleHTML();
    window.print();
  }

  /* ---------- rendu du module ---------- */
  function rendu() {
    var h = ["<div class='card' style='margin-top:12px'>",
      "<h3>J'adapte mon poste <small>je souhaite rester dans l'entreprise : je propose, je me forme, j'évolue</small></h3>",
      "<p class='muted' style='margin-top:6px'>Votre poste évolue ou disparaît ? Votre responsable cherche un profil sans le trouver ? Les fiches ROME vous sont suggérées au fil de la saisie ; « ce que je maîtrise » se pré-remplit avec les compétences de votre fiche — vous cochez celles que vous maîtrisez réellement et complétez librement. Puis remettez une feuille d'une page, sourcée et chiffrée.</p>",
      "<div style='display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap'>",
      "<button class='btn ghost' onclick=\"window.be2AdapteImport()\">Importer mon diagnostic « Je me reconvertis »</button>",
      "<span id='adapteImportMsg' class='muted' style='font-size:.75rem'></span></div>"];
    h.push("<div class='grid g2' style='margin-top:12px'>");
    h.push("<div>");
    h.push("<label class='fl'>Mon poste actuel <span class='muted' style='font-weight:400'>(fiche ROME suggérée)</span></label>");
    h.push("<div style='position:relative'><input id='apMetier' style='width:100%' autocomplete='off' value='" + esc(etat.metierActuel) + "' placeholder='Ex. : cariste, aide à domicile…'>");
    h.push("<div id='apMetierListe' style='display:none;position:absolute;left:0;right:0;top:100%;margin-top:2px;z-index:40;background:#fff;border:1px solid #d6d3d1;border-radius:8px;box-shadow:0 6px 16px rgba(0,0,0,.14);max-height:210px;overflow:auto'></div></div>");
    h.push("<div id='apMetierBadge' style='font-size:.78rem;margin-top:2px'>" + (ROMEDispo && etat.ficheActuel != null ? esc(TITLES[etat.ficheActuel]) + badgeRome(etat.ficheActuel) : "<span class='muted' style='font-size:.75rem'>Tapez 3 lettres : les fiches ROME correspondantes sont proposées.</span>") + "</div>");
    h.push("<label class='fl'>Mon ancienneté</label><input id='apAnc' style='width:100%' value='" + esc(etat.anciennte) + "' placeholder='Ex. : 6 ans'>");
    h.push("<label class='fl'>Domaine d'activité <span class='muted' style='font-weight:400'>(contexte d'évolution du métier : IA, automatisation, normes…)</span></label><select id='apDomaine' style='width:100%'><option value=''>— choisir un domaine —</option>" + (DomainesDispo ? DOMAINES.map(function (d) {
      return "<option value='" + d.id + "'" + (etat.domaine === d.id ? " selected" : "") + ">" + d.id + " · " + esc(d.nom) + "</option>";
    }).join("") : "") + "</select>");
    h.push("<label class='fl'>Situations particulières <span class='muted' style='font-weight:400'>(facultatif : selon votre situation, des aides dédiées peuvent s'ouvrir — le référent emploi vérifiera vos droits)</span></label>");
    h.push("<div style='display:flex;flex-wrap:wrap;gap:6px;margin-top:4px'>" + SITUATIONS.map(function (s) {
      var co = (etat.situations || []).indexOf(s.id) >= 0;
      return "<label style='display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;font-size:.75rem;cursor:pointer;border:1px solid " + (co ? "#d61c20" : "#d6d3d1") + ";background:" + (co ? "rgba(214,28,32,.09)" : "var(--chip,#f5f5f4)") + ";color:" + (co ? "#d61c20" : "var(--muted,#78716c)") + "'>" +
        "<input type='checkbox' class='ap-sit' data-s='" + s.id + "'" + (co ? " checked" : "") + " style='margin:0'>" + esc(s.lib) + "</label>";
    }).join("") + "</div>");
    h.push("</div><div>");
    h.push("<label class='fl'>Ma situation</label><select id='apSituation' style='width:100%'>",
      "<option value='recherche'" + (etat.situation === "recherche" ? " selected" : "") + ">Mon responsable cherche ce profil sans le trouver</option>",
      "<option value='evolution'" + (etat.situation === "evolution" ? " selected" : "") + ">Mon poste évolue ou risque de disparaître</option>",
      "<option value='envie'" + (etat.situation === "envie" ? " selected" : "") + ">Je veux évoluer dans mon entreprise</option>",
      "</select>");
    h.push("<label class='fl'>Le poste recherché / visé <span class='muted' style='font-weight:400'>(fiche ROME suggérée)</span></label>");
    h.push("<div style='position:relative'><input id='apVise' style='width:100%' autocomplete='off' value='" + esc(etat.posteVise) + "' placeholder='Ex. : cariste CACES 3, comptable…'>");
    h.push("<div id='apViseListe' style='display:none;position:absolute;left:0;right:0;top:100%;margin-top:2px;z-index:40;background:#fff;border:1px solid #d6d3d1;border-radius:8px;box-shadow:0 6px 16px rgba(0,0,0,.14);max-height:210px;overflow:auto'></div></div>");
    h.push("<div id='apViseBadge' style='font-size:.78rem;margin-top:2px'>" + (ROMEDispo && etat.ficheVise != null ? esc(TITLES[etat.ficheVise]) + badgeRome(etat.ficheVise) : "") + "</div>");
    h.push("<label class='fl'>Mes contraintes (temps, distance, budget)</label><input id='apContraintes' style='width:100%' value='" + esc(etat.contraintes) + "' placeholder='Ex. : impossible de perdre 2 jours/semaine'>");
    h.push("<div style='display:flex;gap:10px'>");
    h.push("<div style='flex:1'><label class='fl'>Temps de travail</label><select id='apHeures' style='width:100%'>" + ["35h", "Temps partiel", "Forfait jours", "Horaires atypiques"].map(function (o) { return "<option" + (etat.heures === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></div>");
    h.push("<div style='flex:1'><label class='fl'>Délai souhaité</label><select id='apDelai' style='width:100%'>" + ["3 mois", "6 mois", "12 mois", "Le plus vite possible"].map(function (o) { return "<option" + (etat.delai === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></div>");
    h.push("</div></div></div>");

    /* — compétences : pré-remplies depuis la fiche ROME, choix par l'utilisateur — */
    h.push("<div style='margin-top:12px'>");
    h.push("<label class='fl'>Ce que je maîtrise <span class='muted' style='font-weight:400'>— cochez vos compétences réelles" + (ROMEDispo && etat.ficheActuel != null ? " (pré-remplies depuis la fiche ROME " + esc(String(CODES[etat.ficheActuel])) + ")" : " (choisissez d'abord votre fiche ROME ci-dessus)") + "</span></label>");
    h.push("<div id='apComps' style='display:flex;flex-wrap:wrap;gap:6px;margin-top:4px'></div>");
    h.push("<label class='fl' style='margin-top:8px'>Notes libres <span class='muted' style='font-weight:400'>(compétences hors fiche, habilitations, connaissance de l'entreprise…)</span></label>");
    h.push("<textarea id='apNotes' rows='2' style='width:100%' placeholder='Ex. : je connais les 3 sites de production, habilité port des charges, encaissement samedi…'>" + esc(etat.notes) + "</textarea>");
    h.push("</div>");

    h.push("<div style='display:flex;gap:10px;margin-top:12px;flex-wrap:wrap'>",
      "<button class='btn' onclick=\"window.be2AdapteGenerer()\">Générer mes propositions →</button>",
      "<button class='btn' style='background:var(--panel,#fff);color:var(--muted,#57534e);border-color:var(--border,#d6d3d1)' onclick=\"window.be2AdapteEffacer()\" title='Efface tous les champs, compétences et notes de ce module (aucun envoi)'>Tout effacer</button>",
      "<span class='muted' style='font-size:.75rem'>Tout reste sur votre appareil, comme le reste de Be#flair.</span></div>");
    h.push("</div>");
    h.push("<div id='apFeuille'></div>");
    zone.innerHTML = h.join("");
    majComps();
    brancher();
  }

  /* compétences cochables (pré-remplissage ROME) */
  function majComps() {
    var c = document.getElementById("apComps");
    if (!c) return;
    var liste = compsFiche(etat.ficheActuel);
    if (!liste.length) {
      c.innerHTML = "<span class='muted' style='font-size:.75rem'>Sélectionnez votre poste actuel ci-dessus : ses compétences apparaîtront ici à cocher.</span>";
      return;
    }
    /* hiérarchisation : cœur du métier d'abord, compétences complémentaires ensuite */
    var coeur = liste.filter(function (i) { return estCoeur(etat.ficheActuel, i); });
    var autres = liste.filter(function (i) { return !estCoeur(etat.ficheActuel, i); });
    /* case « toutes compétences » : alignée sur la ligne du dernier groupe */
    var toutes = (liste.length && (etat.comps || []).length >= liste.length);
    var puceToutes = "<label style='display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;font-size:.75rem;cursor:pointer;background:var(--accent-soft,rgba(214,28,32,.09));border:1px solid #d61c20;color:#d61c20'>" +
      "<input type='checkbox' id='apToutes'" + (toutes ? " checked" : "") + " style='margin:0'>Toutes compétences</label>";
    var ligneCoeur = coeur.length
      ? "<div style='width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px'><span style='font-size:.7rem;font-weight:700;color:#d61c20;letter-spacing:.04em'>CŒUR DU MÉTIER</span>" + (autres.length ? "" : puceToutes) + "</div>"
      : "";
    var ligneAutres = autres.length
      ? "<div style='width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px'><span style='font-size:.7rem;font-weight:700;color:var(--muted,#78716c);letter-spacing:.04em'>COMPÉTENCES COMPLÉMENTAIRES</span>" + puceToutes + "</div>"
      : (coeur.length ? "" : puceToutes);
    c.innerHTML = ligneCoeur + coeur.map(puce).join("") + ligneAutres + autres.map(puce).join("") +
      "<div id='apAlerteToutes' style='display:" + (toutes ? "block" : "none") + ";width:100%;margin-top:6px;padding:8px 12px;border-left:3px solid #d61c20;background:var(--accent-soft,rgba(214,28,32,.09));font-size:.78rem;color:#1c1917'>Plus vous êtes proche de la vérité, meilleur sera le diagnostic et donc adapté à votre situation. Tout cocher d'un bloc fausse l'écart avec le poste visé : prenez le temps de décocher ce que vous ne maîtrisez pas vraiment.</div>";
    function puce(i) {
      var co = (etat.comps || []).indexOf(i) >= 0;
      var coeurP = estCoeur(etat.ficheActuel, i);
      return "<label style='display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;font-size:.75rem;cursor:pointer;border:1px solid " + (co ? "#d61c20" : coeurP ? "#a8a29e" : "#d6d3d1") + ";background:" + (co ? "rgba(214,28,32,.09)" : "var(--chip,#f5f5f4)") + ";color:" + (co ? "#d61c20" : "var(--muted,#78716c)") + "'>" +
        "<input type='checkbox' class='ap-co' data-i='" + i + "'" + (co ? " checked" : "") + " style='margin:0'>" + (coeurP ? "★ " : "") + esc(LABELS[i]) + "</label>";
    }
    Array.prototype.forEach.call(c.querySelectorAll(".ap-co"), function (cb) {
      cb.addEventListener("change", function () {
        var i = parseInt(cb.getAttribute("data-i"), 10);
        etat.comps = etat.comps || [];
        var k = etat.comps.indexOf(i);
        if (cb.checked && k < 0) etat.comps.push(i);
        if (!cb.checked && k >= 0) etat.comps.splice(k, 1);
        sauver();
        majComps();
      });
    });
    var cbT = document.getElementById("apToutes");
    if (cbT) cbT.addEventListener("change", function () {
      if (cbT.checked) {
        etat.comps = liste.slice();
      } else if ((etat.comps || []).length >= liste.length) {
        etat.comps = [];
      }
      sauver();
      majComps();
    });
  }

  /* suggestion de fiche : autocomplétion pour un champ */
  function brancherSuggestion(idChamp, idListe, idBadge, ficheCle, titreCle) {
    var inp = document.getElementById(idChamp);
    var dd = document.getElementById(idListe);
    var badge = document.getElementById(idBadge);
    inp.addEventListener("input", function () {
      etat[titreCle] = inp.value;
      sauver();
      var res = chercherFiches(inp.value, 8);
      if (!res.length) { dd.style.display = "none"; dd.innerHTML = ""; return; }
      dd.innerHTML = res.map(function (j) {
        return "<div class='ap-fiche' data-j='" + j + "' style='padding:8px 10px;cursor:pointer;border-bottom:1px solid #f5f5f4;font-size:.8rem'><b>" + esc(TITLES[j]) + "</b> <span style='color:#a8a29e'>ROME " + esc(String(CODES[j])) + "</span></div>";
      }).join("");
      dd.style.display = "block";
      Array.prototype.forEach.call(dd.querySelectorAll(".ap-fiche"), function (el) {
        el.addEventListener("mousedown", function (ev) {
          ev.preventDefault();
          var j = parseInt(el.getAttribute("data-j"), 10);
          etat[ficheCle] = j;
          etat[titreCle] = TITLES[j];
          inp.value = TITLES[j];
          badge.innerHTML = esc(TITLES[j]) + badgeRome(j);
          /* domaine d'activité : suggéré depuis la fiche si non choisi */
          if (ficheCle === "ficheActuel" && !etat.domaine) {
            etat.domaine = domaineDeFiche(j);
            var selD = document.getElementById("apDomaine");
            if (selD) selD.value = etat.domaine;
          }
          dd.style.display = "none";
          sauver();
          majComps();
        });
      });
    });
    inp.addEventListener("blur", function () {
      setTimeout(function () { dd.style.display = "none"; }, 150);
    });
  }

  function brancher() {
    brancherSuggestion("apMetier", "apMetierListe", "apMetierBadge", "ficheActuel", "metierActuel");
    brancherSuggestion("apVise", "apViseListe", "apViseBadge", "ficheVise", "posteVise");
    var ids = [["apAnc", "anciennte"], ["apDomaine", "domaine"], ["apContraintes", "contraintes"], ["apHeures", "heures"], ["apDelai", "delai"]];
    ids.forEach(function (p) {
      var el = document.getElementById(p[0]);
      function maj() { etat[p[1]] = el.value; sauver(); }
      el.addEventListener("change", maj);
      el.addEventListener("input", maj);
    });
    var notes = document.getElementById("apNotes");
    notes.addEventListener("input", function () { etat.notes = notes.value; sauver(); });
    var sit = document.getElementById("apSituation");
    sit.addEventListener("change", function () { etat.situation = sit.value; sauver(); });
    Array.prototype.forEach.call(zone.querySelectorAll(".ap-sit"), function (cb) {
      cb.addEventListener("change", function () {
        var id = cb.getAttribute("data-s");
        etat.situations = etat.situations || [];
        var k = etat.situations.indexOf(id);
        if (cb.checked && k < 0) etat.situations.push(id);
        if (!cb.checked && k >= 0) etat.situations.splice(k, 1);
        sauver();
      });
    });
  }

  function generer() {
    var cible = document.getElementById("apFeuille");
    var h = ["<div class='card' style='margin-top:12px' id='feuilleCard'>",
      "<h3>Feuille de propositions <small>une page, sourcée, chiffrée — à relire puis remettre à votre responsable</small></h3>",
      "<div style='font-size:.82rem;line-height:1.5'>" + feuilleHTML() + "</div>",
      "<div style='display:flex;gap:10px;margin-top:12px;flex-wrap:wrap'>",
      "<button class='btn' onclick=\"window.be2AdapteImprimer()\">Imprimer / PDF (la feuille seule)</button>",
      "<span class='muted' style='font-size:.75rem;align-self:center'>Le référent emploi peut relire et ajuster avant impression.</span></div>",
      "</div>"];
    cible.innerHTML = h.join("");
    cible.scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- API de page ---------- */
  window.be2AdapteImport = function () {
    var r = importReconversion();
    var msg = document.getElementById("adapteImportMsg");
    if (msg) { msg.textContent = r.msg; msg.style.color = r.ok ? "var(--ok, #166534)" : "var(--accent, #d61c20)"; }
  };
  window.be2AdapteGenerer = generer;
  window.be2AdapteImprimer = imprimer;
  window.be2AdapteEffacer = function () {
    /* confirmation légère : le geste est destructeur pour le brouillon local */
    if (!window.confirm("Effacer tout le formulaire « J'adapte mon poste » (champs, compétences cochées, notes) de cet appareil ?")) return;
    try { localStorage.removeItem(CLE); } catch (x) {}
    etat = {
      metierActuel: "", anciennte: "", maitrise: "",
      situation: "recherche",
      posteVise: "", contraintes: "", heures: "35h", delai: "3 mois",
      domaine: "",
      ficheActuel: null, ficheVise: null,
      comps: [], notes: "", situations: []
    };
    rendu();
  };

  rendu();
})();
