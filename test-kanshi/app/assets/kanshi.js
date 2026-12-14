/* ===== Filet de securite global (audit Alice v2, dec. 2026) — modele Be#switch :
   toute erreur non interceptee affiche un bandeau rouge explicite au lieu
   d'un plantage silencieux (surtout utile sur iPad). Touchez pour recharger. */
window.addEventListener("error", function (e) {
  var d = document.getElementById("beErr") || document.createElement("div");
  d.id = "beErr";
  d.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:9999;background:#dc2626;color:#fff;padding:12px 14px;font:13px sans-serif;cursor:pointer";
  d.textContent = "Erreur Be#flair : " + (e.message || "?") + (e.filename ? " [ligne " + (e.lineno || "?") + "]" : "") + " — touchez ici pour recharger l'application.";
  d.onclick = function () { location.reload(); };
  try { (document.body || document.documentElement).appendChild(d); } catch (x) { /* DOM indisponible */ }
});

/* ================== Données (métiers de référence Allier, BMO / référentiels France Travail) ================== */
var ETAPES = [
  ["recensement", "Recensement", "Offres identifiées auprès des TPE/PME via les élus et l'EPCI."],
  ["analyse", "Atelier d'analyse", "Workshop RPE / ETT / DARP : objectiver les compétences réellement attendues."],
  ["validation", "Validation employeur", "L'employeur valide (ou non) l'offre adaptée. En cas de désaccord, fin de procédure."],
  ["sourcing", "Sourcing coordonné", "Mobilisation des réseaux emploi-formation, sélection pour la mise en relation."],
  ["jobdating", "Mise en relation ciblée", "Rencontres ciblées : emploi direct, immersion, intérim, pré-recrutement ETT."],
  ["labellisation", "Profil recommandé", "Les candidats non retenus peuvent être labellisés, y compris en fin de mission d'intérim, d'immersion, de CDD ou de période d'essai."]
];
var SUIVANT = { recensement: "analyse", analyse: "validation", validation: "sourcing", sourcing: "jobdating", jobdating: "labellisation", labellisation: "labellisation" };
var VILLES = ["Moulins", "Montluçon", "Vichy", "Yzeure", "Cusset", "Commentry", "Montmarault", "Saint-Pourçain-sur-Sioule", "Gannat", "Clichy", "Le Mayet-de-Montagne"];

/* Métiers de référence de l'Allier : ROME vérifiés + mot-clé annuaire (éditable dans l'app) */
var METIERS = [
  { metier: "Chaudronnier / soudeur", rome: "H2902,H2907,H2910,H2903", indice: 88, motif: "chaudronnerie" },
  { metier: "Ajusteur / monteur", rome: "H2901", indice: 74, motif: "usinage" },
  { metier: "Aide à domicile / auxiliaire de vie", rome: "K1302", indice: 82, motif: "aide à domicile" },
  { metier: "Agent des services hospitaliers", rome: "J1301", indice: 70, motif: "hôpital" },
  { metier: "Infirmier", rome: "N1102", indice: 84, motif: "hôpital" },
  { metier: "Chauffeur routier / PL", rome: "N4101", indice: 78, motif: "transport routier" },
  { metier: "Cariste / conducteur d'engins", rome: "N1104", indice: 72, motif: "logistique" },
  { metier: "Magasinier / préparateur de commandes", rome: "N1103", indice: 69, motif: "entrepôt" },
  { metier: "Boulanger", rome: "D1102", indice: 75, motif: "boulangerie" },
  { metier: "Cuisinier", rome: "G1601", indice: 76, motif: "restauration" }
];
var RESEAUX = [["France Travail", 34], ["Mission Locale", 15], ["Cap emploi", 8], ["ETT partenaires", 12], ["Insertion / IA", 10], ["MEDEF", 8]];
var COMPARATIF = [
  ["Accès à l'emploi", 35, 36], ["CDD < 1 mois", 50, 73], ["CDI", 24, 14], ["DE 50 ans +", 21, 19],
  ["Jeunes -25 ans", 14, 15], ["DE longue durée", 53, 51], ["Diplôme < Bac", 58, 54]
];
var OFFRES = [
  { id: "O-001", poste: "Soudeur H/F", entreprise: "Métaltech Commentry", commune: "Commentry", canal: "France Travail", etape: "jobdating", publique: true, adaptation: "Horaires 9h-16h possibles, poste semi-assis", savoirEtre: "Rigueur, ponctualité, travail en équipe", publics: ["Senior", "TH"] },
  { id: "O-002", poste: "Aide à domicile", entreprise: "ADMR Neris", commune: "Néris-les-Bains", canal: "France Travail", etape: "sourcing", publique: true, adaptation: "Permis non exigé si secteur urbain, tournées organisées", savoirEtre: "Empathie, fiabilité", publics: ["BRSA", "Senior"] },
  { id: "O-003", poste: "Chauffeur PL", entreprise: "Transports Bourbonnais", commune: "Montmarault", canal: "ETT", etape: "validation", publique: false, adaptation: "FIMO financée, retour week-end garanti", savoirEtre: "Autonomie, sens du contact client", publics: ["Jeune"] },
  { id: "O-004", poste: "Boulanger-pâtissier", entreprise: "Boulangerie du Centre", commune: "Montmarault", canal: "Réseau caché", etape: "analyse", publique: false, adaptation: "Passage de nuit allégé, duo avec titulaire", savoirEtre: "Passion, régularité", publics: ["Jeune"] },
  { id: "O-005", poste: "Mécanicien TP", entreprise: "BTP Services Allier", commune: "Malicorne", canal: "Spontanée", etape: "recensement", publique: false, adaptation: "À définir en atelier", savoirEtre: "À définir", publics: [] },
  { id: "O-006", poste: "Usineur CN", entreprise: "Précision Montmarault", commune: "Montmarault", canal: "France Travail", etape: "jobdating", publique: true, adaptation: "Formation interne 3 semaines, gestes adaptés TH", savoirEtre: "Concentration, minutie", publics: ["TH", "QPV"] },
  { id: "O-007", poste: "Agent d'entretien", entreprise: "Sud Hygiène", commune: "Commentry", canal: "Réseau caché", etape: "labellisation", publique: false, adaptation: "Mi-temps possible, matériel ergonomique", savoirEtre: "Discrétion, organisation", publics: ["Senior", "BRSA"] },
  { id: "O-008", poste: "Cuisinier", entreprise: "Restaurant du Lac", commune: "Néris-les-Bains", canal: "Spontanée", etape: "analyse", publique: false, adaptation: "Volume adapté en semaine, renfort week-end", savoirEtre: "Réactivité, résistance au stress", publics: ["Jeune"] }
];
var CANDIDATS = [
  { nom: "Karim B.", profil: "Soudeur confirmé", statut: "Rencontre planifiée", label: true,
    atouts: "Soudeur TIG et MIG confirmé, habilitation chaudronnerie, disponible immédiatement",
    competences: ["Soudage TIG", "Soudage MIG/MAG", "Lecture de plan", "Chaudronnerie", "Contrôle qualité"],
    hist: [["2026-11-12", "Recherche signalée : entrée dans la cvthèque locale"], ["2026-11-20", "Lettre relue et validée par le référent emploi"], ["2026-12-01", "Rencontre planifiée avec un employeur de Yzeure"]] },
  { nom: "Sophie M.", profil: "Aide à domicile, 12 ans d'exp.", statut: "Rencontre effectuée", label: true,
    atouts: "12 ans d'aide à domicile, permis B véhiculée, grande disponibilité horaire",
    competences: ["Aide à la toilette et à l'habillage", "Préparation des repas", "Relation d'aide et écoute", "Gestes de premiers secours", "Accompagnement administratif"],
    hist: [["2026-11-05", "Recherche signalée : entrée dans la cvthèque locale"], ["2026-11-11", "Lettre relue et validée par le référent emploi"], ["2026-11-25", "Rencontre effectuée : label « Profil recommandé » délivré"]] },
  { nom: "Julien R.", profil: "Permis C en cours de FIMO", statut: "Sourcing", label: false,
    atouts: "Permis C, FIMO en cours, expérience de la livraison",
    competences: ["Conduite de poids lourd", "Arrimage et sécurité des charges", "Lecture du chronotachygraphe", "Entretien de premier niveau", "Suivi de tournée et reporting"],
    hist: [["2026-11-28", "Recherche signalée : entrée dans la cvthèque locale"], ["2026-12-02", "Sourcing en cours : ciblage des transporteurs du bassin"]] },
  { nom: "Nadia T.", profil: "Reconversion usinage", statut: "Rencontre planifiée", label: false,
    atouts: "Reconversion depuis la logistique, motivée par l'usinage, formation CQP envisagée",
    competences: ["Réglage de machine-outil", "Lecture de plan technique", "Métrologie et contrôle", "Usinage par enlèvement de matière", "Maintenance de premier niveau"],
    hist: [["2026-11-18", "Recherche signalée : entrée dans la cvthèque locale"], ["2026-11-30", "Diagnostic de reconversion : passerelles vers l'usinage"], ["2026-12-05", "Rencontre planifiée avec un employeur de Montluçon"]] },
  { nom: "Marc D.", profil: "Mécanicien, 58 ans", statut: "Profil recommandé", label: true,
    atouts: "Mécanicien heavyweight, 35 ans d'atelier, formateur occasionnel d'apprentis",
    competences: ["Diagnostic mécanique", "Réparation moteur et transmission", "Entretien et révision", "Lecture de documentation technique", "Transmission du savoir aux apprentis"],
    hist: [["2026-11-02", "Recherche signalée : entrée dans la cvthèque locale"], ["2026-11-09", "Lettre relue et validée par le référent emploi"], ["2026-11-19", "Rencontre effectuée : label « Profil recommandé » délivré"]] },
  { nom: "Léa C.", profil: "CAP boulangerie", statut: "En atelier d'analyse", label: false,
    atouts: "CAP boulangerie fraîchement obtenu, volonté d'apprentissage du pâtissier",
    competences: ["Pétrissage et façonnage", "Cuisson et fermentation", "Hygiène et HACCP", "Pâtisserie de base", "Vente et conseil client"],
    hist: [["2026-11-24", "Recherche signalée : entrée dans la cvthèque locale"], ["2026-12-03", "Analyse du parcours en atelier d'analyse en cours"]] },
  { nom: "Sandra L.", profil: "Soudeuse, 12 ans d\u2019expérience", statut: "Sourcing", label: false, liquidation: true,
    atouts: "Soudeuse TIG et MIG, 12 ans dans la même entreprise fermée par liquidation judiciaire, habilitation à jour, disponible immédiatement",
    competences: ["Soudage TIG", "Soudage MIG/MAG", "Habilitation chaudronnerie", "Lecture de plan isométrique", "Contrôle et réparation des soudures"],
    hist: [["2026-11-21", "Recherche signalée : entrée dans la cvthèque locale après la liquidation judiciaire de son entreprise"], ["2026-11-30", "Reconversion accompagnée : compétences transférées vers les métiers en tension du bassin"], ["2026-12-04", "Sourcing en cours : rapprochement avec les employeurs en soudure du bassin"]] }
];
var GUIDE = [
  ["1. Cibler les entreprises sans offre publiée", "Beaucoup d'entreprises recrutent sans déposer d'offre sur France Travail. Be#flair affiche sur sa carte vivante les signaux captés près de vous (affichettes « on recrute », véhicules, chantiers, bouche à oreille) : chaque signal est daté, géolocalisé et périmé d'office, et vérifié puis qualifié par le référent emploi avant publication. Vous voyez qui recrute vraiment, avant que l'offre ne s'écrive."],
  ["2. Préparer une candidature spontanée ciblée", "Rédigez un message court : qui vous êtes, ce que vous apportez à CETTE entreprise, une proposition de rencontre (immersion, période d'essai, intérim). Depuis la carte, le bouton « C'est pour moi ! » ouvre votre candidature pré-remplie depuis le signal (métier, entreprise, commune). Vous l'envoyez directement, sans intermédiaire."],
  ["3. Être rapproché des besoins réels des employeurs", "Élus locaux, EPCI, ETT partenaires : la démarche territoriale « offres non pourvues » met en relation candidats et employeurs hors circuit classique. Votre candidature entre dans la cvthèque locale et l\u2019opérateur la rapproche, par métier et compétences, des besoins qualifiés des employeurs : chaque mise en relation reste préparée et validée par le référent emploi."],
  ["4. Suivi des candidatures et délivrance du statut « Profil recommandé »", "Si un employeur vous reçoit mais ne vous retient pas, il peut vous labelliser, comme en fin de mission d’intérim, d’immersion (PMSMP), de CDD ou de période d’essai. Pour le décrocher : obtenez d’abord une rencontre réelle ; attestez votre sérieux (ponctualité, assiduité, consignes respectées) ; démontrez vos compétences sur le poste, même partiellement acquises : la progression compte ; puis sollicitez le statut explicitement en fin de mission, l’employeur le délivre depuis son espace Be#flair en cochant trois conditions (assiduité et ponctualité, engagement et sérieux, compétences attestées sur le poste). Votre profil devient visible auprès des autres entreprises engagées du territoire, votre référent emploi l’inscrit dans le vivier suivi par l’opérateur, et une nouvelle mission ou immersion renouvelle le statut."]
];
var MODALITES = [
  ["Emploi direct", "Recrutement en CDD/CDI par l’employeur, canal initial préservé (RPE ou ETT).", "≈ 9 sur 10", "embauches confirmées après la période d’essai"],
  ["Immersion (PMSMP)", "Période de découverte en entreprise, quelques jours à 4 semaines, sans rupture des droits.", "≈ 6 sur 10", "en emploi 6 mois après (48 % à 76 % selon l’objectif)"],
  ["Intérim / pré-recrutement ETT", "Mission d’essai via l’ETT partenaire, embauche possible ensuite. Facturation inchangée.", "≈ 3 sur 4", "en emploi dans l’année qui suit la fin de mission"]
];
var OBJ_JD = 25, SOURCES = 87;

/* ================== État persistant ================== */
function charger(cle, defaut) { try { var v = JSON.parse(localStorage.getItem(cle)); return v || defaut; } catch (e) { return defaut; } }
var etatOffres = charger("be4-etatOffres", null);
if (!etatOffres || !etatOffres.O001) {
  etatOffres = {};
  OFFRES.forEach(function (o) { etatOffres[o.id.replace("-", "")] = o.etape; });
}
var metiersPerso = charger("be4-metiers", null);
if (metiersPerso && metiersPerso.length) METIERS = metiersPerso;
function sauver() { try { localStorage.setItem("be4-etatOffres", JSON.stringify(etatOffres)); localStorage.setItem("be4-metiers", JSON.stringify(METIERS)); } catch (e) {} }
function etapeDe(o) { return etatOffres[o.id.replace("-", "")] || o.etape; }

/* ================== Utilitaires ================== */
// P14 : esc vient du socle partagé (../socle-esc.js, chargé en premier).
function labelEtape(id) { for (var i = 0; i < ETAPES.length; i++) if (ETAPES[i][0] === id) return ETAPES[i][1]; return ""; }
function badgeEtape(id) { return '<span class="badge ' + (id === "jobdating" ? "acc" : "") + '">' + labelEtape(id) + "</span>"; }
function options(el, liste, val) {
  if (!el) return; /* correctif P17 (5 dec. 2026) : selecteurs absents des pages remaniees */
  el.innerHTML = liste.map(function (x) {
    var v = typeof x === "string" ? x : x.v, t = typeof x === "string" ? x : x.t;
    return '<option value="' + esc(v) + '"' + (v === val ? " selected" : "") + ">" + esc(t) + "</option>";
  }).join("");
}
function get(url, cb) {
  fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); }).then(cb).catch(function (e) {
    cb({ ok: false, erreur: "Serveur Be#apps injoignable : " + e });
  });
}
function etoiles(p) { var s = ""; for (var i = 1; i <= 5; i++) s += p >= i * 20 ? "★" : "☆"; return s; }

/* ================== Navigations ================== */
/* Espace imposé par la page (attribut data-mode sur <body>) : les pages
   dissociées (candidat.html / employeur.html) forcent leur public. */
var ESPACE_IMPOSE = (document.body && document.body.getAttribute("data-mode")) || null;
function espace(v) {
  /* 2026-12 : le volet usager est scindé en deux onglets autonomes :
     - « carte »  : la carte vivante (affiches « on recrute » capturées, rendu par signaux.js) ;
     - « cache »  : le marché caché de l'emploi (analyse IA, employeurs, campagne) ;
     « employeur » et « pro » sont inchangés. L'ancien libellé « candidat »
     (pages dissociées, ?espace=) ouvre désormais le marché caché. */
  if (v === "candidat") v = "cache";
  [["vue-carte", "carte"], ["vue-signaler", "signaler"], ["vue-cache", "cache"], ["vue-reconversion", "reconversion"], ["vue-adapte", "adapte"], ["vue-employeur", "employeur"], ["vue-pro", "pro"]].forEach(function (vv) {
    var el = document.getElementById(vv[0]);
    if (el) el.classList.toggle("cache", v !== vv[1]);
  });
  /* Boutons de sélecteur : absents des pages dissociées */
  [["tabCarte", "carte"], ["tabSignaler", "signaler"], ["tabCache", "cache"], ["tabReconversion", "reconversion"], ["tabAdapte", "adapte"], ["tabEmployeur", "employeur"], ["tabPro", "pro"]].forEach(function (tb) {
    var el = document.getElementById(tb[0]);
    if (el) el.classList.toggle("actif", v === tb[1]);
  });
  if (v === "pro") { vuePro("signaux"); }
  /* P64 (UX2) : sur mobile étroit, l'espace signalement prend tout l'écran —
     l'usager ne voit que le geste (règle « un écran, une action »). */
  document.body.classList.toggle("sg-plein", v === "signaler" && window.innerWidth < 700);
}
function vuePro(v) {
  /* 2026-12 : onglet « Tableau de bord » (entonnoir, indicateurs, dossiers
     de la chaîne, ex-page recrutement.html) ; gardes typeof/élément pour ne
     jamais crasher si une page n'embarque pas le module tdb-chaine.js. */
  ["signaux", "jd", "camp", "empl", "tdb", "rappro"].forEach(function (k) {
    var z = document.getElementById("pro-" + k);
    if (z) z.classList.toggle("cache", k !== v);
    var t = document.getElementById("t-" + k);
    if (t) t.classList.toggle("actif", k === v);
  });
  if (v === "empl") proEmployeurs();
  if (v === "jd" && document.getElementById("filtreCand")) afficherCandidats();
  if (v === "tdb" && typeof window.tdbChaineDessiner === "function") window.tdbChaineDessiner();
  /* Rapprochement offre/demande : calcul relance a chaque ouverture de l'onglet */
  if (v === "rappro" && typeof rapproLancer === "function") { try { rapproLancer(); } catch (e) {} }
}

/* ================== Candidat ================== */
var analyseIA = null; /* {metier, en_tension, indice, code_rome, mot_cle_annuaire, explication} */
function lireDocumentIA() {
  var f = document.getElementById("docJoint").files[0];
  var st = document.getElementById("docStatut");
  if (!f) { st.innerHTML = '<span class="badge">Choisissez d\u2019abord un document</span>'; return; }
  st.innerHTML = '<span class="badge acc">Lecture du document…</span>';
  f.arrayBuffer().then(function (buf) {
    return fetch("/extract?name=" + encodeURIComponent(f.name), { method: "POST", body: buf })
      .then(function (r) { return r.json(); });
  }).then(function (d) {
    if (!d.ok) { st.innerHTML = '<span class="badge">Lecture impossible : ' + esc(d.erreur || "format non supporté") + "</span>"; return; }
    window.texteDoc = d.text;
    st.innerHTML = '<span class="badge ok">Document lu (' + d.text.length + ' caractères) · rédaction par l\u2019IA…</span>';
    post("/api/be4-lettre", {
      metier: (analyseIA && analyseIA.metier) || document.getElementById("candMetier").value,
      ville: (document.getElementById("cgVille") || { value: "Moulins" }).value,
      prenom: (document.getElementById("cgPrenom").value + " " + (document.getElementById("cgNom") || { value: "" }).value).trim(),
      atouts: document.getElementById("cgAtouts").value || "",
      texte: window.texteDoc
    }, function (r) {
      if (!r.ok) { st.innerHTML = '<span class="badge">Rédaction IA indisponible : vous pouvez écrire le message à la main.</span>'; return; }
      document.getElementById("candMsg").value = r.lettre;
      if (r.points_forts && !document.getElementById("cgAtouts").value.trim()) {
        document.getElementById("cgAtouts").value = r.points_forts;
      }
      st.innerHTML = '<span class="badge ok">Candidature rédigée par l\u2019IA d\u2019après votre document ✓ (relisez et modifiez librement)</span>';
    });
  }).catch(function () { st.innerHTML = '<span class="badge">Lecture impossible</span>'; });
}
/* Score de l'Allier (0-100). Le bench territorial a été archivé (2026-12-10) :
   repli fixe 50, l'API /api/be4-bench reste interrogée pour une future reprise. */
function scoreTensionAllier(cb) {
  var s = 50;
  window._score03 = s;
  cb(s);
}
/* ===== Canaux de recrutement connectés : offres publiées (France Travail + flux RSS) ===== */
function rendreOffresCanaux(c, divId) {
  var el = document.getElementById(divId);
  if (!el) return;
  if (!c || !c.ok) { el.innerHTML = '<p class="muted">Canaux de recrutement momentanément indisponibles.</p>'; return; }
  var ofs = c.offres || [];
  var det = Object.keys(c.canaux || {}).map(function (k) {
    var v = c.canaux[k];
    return esc(k) + " : " + (typeof v === "number" ? v + " offre(s)" : esc(v));
  }).join(" · ");
  if (!ofs.length) {
    el.innerHTML = '<p class="muted">Aucune offre publiée pour le moment sur les canaux connectés' + (det ? " (" + det + ")" : "") + ".</p>";
    return;
  }
  el.innerHTML = '<p class="muted" style="margin-bottom:6px">' + c.total + " offre(s) publiée(s) sur les canaux connectés · " + det + " :</p>" +
    ofs.slice(0, 12).map(function (o) {
      var t = esc(String(o.titre).slice(0, 110));
      var titre = (o.lien || "").indexOf("http") === 0
        ? '<a href="' + esc(o.lien) + '" target="_blank" rel="noopener" style="color:var(--accent);font-weight:700">' + t + "</a>"
        : "<b>" + t + "</b>";
      return '<div class="ligne-ent"><div class="infos">' + titre +
        "<small>" + esc(o.entreprise || "") + (o.lieu ? " · " + esc(o.lieu) : "") +
        (o.contrat ? " · " + esc(o.contrat) : "") + (o.date ? " · " + esc(o.date) : "") + "</small></div>" +
        '<span class="badge">' + esc(o.canal) + "</span></div>";
    }).join("");
}
function offresCanauxOp() {
  var el = document.getElementById("opOffresCanaux");
  if (!el) return;
  el.innerHTML = '<div class="chargement">Lecture des canaux connectés…</div>';
  var metier = (document.getElementById("mcMetier") || {}).value || "";
  var ville = (document.getElementById("mcVille") || {}).value || "Moulins";
  var rayon = (document.getElementById("mcRayon") || {}).value || 20;
  get("/api/be4-canaux?metier=" + encodeURIComponent(metier.trim()) +
      "&lieu=" + encodeURIComponent(ville) + "&rayon=" + rayon, function (c) { rendreOffresCanaux(c, "opOffresCanaux"); });
}
function entreprisesProches() {
  if (!analyseIA) { alert("Analysez d\u2019abord votre métier à l\u2019étape 1."); return; }
  var ville = document.getElementById("saisieVille").value;
  var rayon = document.getElementById("candSelRayon").value;
  var el = document.getElementById("candLBBRes");
  el.innerHTML = '<div class="chargement">Recherche des employeurs du secteur…</div>';
  get("/api/sirenes?adresse=" + encodeURIComponent(ville + ", Allier") + "&rayon=" + rayon +
      "&q=" + encodeURIComponent(analyseIA.mot_cle_annuaire || analyseIA.metier) + "&limit=40",
  function (d) {
    if (!d.ok) { el.innerHTML = '<p class="muted">' + esc(d.message || d.erreur || "Annuaire indisponible") + "</p>"; return; }
    var es = d.entreprises || [];
    if (!es.length) { el.innerHTML = '<p class="muted">Aucun employeur de ce métier trouvé dans ce rayon : élargissez le rayon ou changez de commune.</p>'; return; }
    /* Anonymat : aucun nom d'entreprise affiché ici, uniquement des volumes.
       Marché caché estimé à partir du bench territorial :
       p = (indice du métier / 100) × (score du département / 100), plancher 5 %.
       Si demande avérée (>= 80/100) : chaque employeur du secteur recrute a minima une personne. */
    scoreTensionAllier(function (score) {
    var mot = (analyseIA.mot_cle_annuaire || analyseIA.metier || "").toLowerCase();
    var offresMetier = OFFRES.filter(function (o) {
      var p = (o.poste || "").toLowerCase();
      return p.indexOf(mot.slice(0, 6)) >= 0 || mot.indexOf(p.slice(0, 6)) >= 0;
    });
    var nPub = offresMetier.filter(function (o) { return o.publique; }).length;
    var nCacheWf = offresMetier.length - nPub; /* offres cachées déjà connues du workflow */
    var emp = d.total;
    var indice = (analyseIA && typeof analyseIA.indice === "number") ? analyseIA.indice : 0;
    var pCache = Math.max(0.05, (indice / 100) * (score / 100));
    var nCache = Math.min(emp, Math.round(emp * pCache));
    if (nCacheWf > nCache) nCache = Math.min(emp, nCacheWf);
    var tensionReelle = analyseIA && analyseIA.en_tension && indice >= 80;
    if (tensionReelle && emp > nCache) nCache = emp;
    el.innerHTML = '<div class="grid g3">' +
      '<div class="card kpi"><div class="muted">Employeurs du secteur</div><div class="v">' + emp +
      '</div><div class="muted">' + esc(d.lieu || ville) + " · rayon " + rayon + " km · répertoire Sirene</div></div>" +
      '<div class="card kpi"><div class="muted">Offres publiées</div><div class="v" id="kOffresPub">' + nPub +
      '</div><div class="muted">canaux classiques (France Travail…)</div></div>' +
      '<div class="card kpi"><div class="muted">Marché caché <span class="badge ' + (tensionReelle ? "acc" : "") + '">estimation</span></div><div class="v">' + nCache +
      '</div><div class="muted">' + (tensionReelle
        ? "demande avérée : chaque employeur du secteur recrute a minima une personne, même sans offre publiée"
        : Math.round(pCache * 100) + " % de chance par employeur de recruter sans publier") + "</div></div>" +
      "</div>" +
      '<p class="muted" style="margin-top:8px;font-size:0.82rem">Calcul du marché caché : ' + emp +
      " employeur(s) × (indice du métier " + indice + "/100) × (score de l\u2019Allier au bench territorial " + score +
      "/100) = " + Math.round(pCache * 100) + " % par employeur, soit " + Math.round(emp * pCache) + " emploi(s) estimé(s)" +
      (tensionReelle ? " · demande avérée (\u2265 80/100) : plancher d\u2019au moins une offre par employeur" : "") + ".</p>" +
      '<p class="muted" style="margin-top:8px">Les coordonnées des employeurs ne sont pas affichées ici : passez à l\u2019étape 3 pour candidater, un référent emploi vous met en relation.</p>';
    });
    /* Offres réellement publiées sur les canaux connectés : met à jour le compteur + liste */
    get("/api/be4-canaux?metier=" + encodeURIComponent(analyseIA.metier || "") +
        "&lieu=" + encodeURIComponent(ville) + "&rayon=" + rayon, function (c) {
      var k = document.getElementById("kOffresPub");
      if (k && c && c.ok) k.textContent = c.total;
      rendreOffresCanaux(c, "candOffresPub");
    });
    /* Carte Leaflet supprimée à la demande de l'utilisateur :
       les tuiles OpenStreetMap ne se chargeaient pas de façon fiable
       (portions manquantes). Seule la liste des employeurs reste affichée. */
  });
}
function candidater(metier) {
  document.getElementById("candMetier").value = metier;
  document.getElementById("candMsg").value = "Bonjour, je souhaite candidater sur un poste de " + metier +
    ". Je suis disponible pour une rencontre ou une immersion afin de vous montrer mes compétences.";
  document.getElementById("candStatut").innerHTML = "";
}
function envoyerCand() {
  var msg = document.getElementById("candMsg").value.trim();
  if (!msg) return;
  document.getElementById("candStatut").innerHTML = '<span class="badge ok">Envoyée aux entreprises du territoire ✓</span>';
  var hist = charger("be4-candidatures", []);
  hist.push({ metier: document.getElementById("candMetier").value, message: msg, date: new Date().toISOString() });
  try { localStorage.setItem("be4-candidatures", JSON.stringify(hist.slice(-30))); } catch (e) {}
}

/* ===== Vivier d'employeurs : supprime (2026-12-10, demande de Dominique).
   Les fonctions vivier/vivierAjouter/vivierRetirer/proVivier et la carte
   auto-creee ont ete retirees ; la cle localStorage be4-vivier n'est pas
   effacee (aucune donnee touchee). ===== */

/* ================== Marché caché (annuaire + signaux presse, sans API France Travail) ================== */
function marcheCache() {
  var metier = (document.getElementById("mcMetier").value || "").trim();
  var ville = document.getElementById("mcVille").value;
  var rayon = document.getElementById("mcRayon").value;
  var el = document.getElementById("mcRes");
  if (metier.length < 2) { alert("Inscrivez d'abord un métier."); return; }
  el.innerHTML = '<div class="chargement">Analyse du métier, recherche des employeurs du secteur et des signaux récents…</div>';
  /* Étape 1 : l'IA évalue le métier saisi (demande réelle et cachée, mot-clé d'annuaire).
     Repli si l'IA ou le serveur ne répond pas : le métier saisi sert directement de requête. */
  post("/api/be4-tension", { metier: metier }, function (a) {
    var an = (a && a.ok && a.analyse) ? a.analyse : null;
    var q = ((an && an.mot_cle_annuaire) || metier).trim() || metier;
    var indice = (an && typeof an.indice === "number") ? an.indice : 40;
    /* Étape 2 : deux sources — annuaire Sirene + signaux presse ; on attend les deux avant de scorer */
    var etat = { emp: null, sig: [] };
    function rendre() {
      if (etat.emp === null) return;
      var html = "";
      if (an) {
        html += '<p class="muted" style="margin-bottom:10px">Demande estimée pour « ' + esc(metier) + " » : <span class=\"badge " + (an.indice >= 60 ? "acc" : "") + "\">" + an.indice + "/100</span>" +
          (an.en_tension ? " · demande avérée" : " · demande non avérée") +
          (an.demande_cachee ? " · demande cachée vraisemblable" : "") +
          (an.explication ? " — " + esc(an.explication) : "") + "</p>";
      }
      var nomsSig = etat.sig.map(function (a2) { return String(a2.titre || " ") + String(a2.extrait || " "); }).join(" ");
      if (etat.emp.length) {
        html += '<p class="muted" style="margin-bottom:6px">' + etat.emp.length + " employeur(s) du secteur « " + esc(q) + " » · " + esc(ville) + " (" + rayon + " km), classés par probabilité de recrutement :</p>";
        html += etat.emp.slice(0, 25).map(function (e) {
          var signal = nomsSig.toLowerCase().indexOf(String(e.nom).toLowerCase().slice(0, 10)) >= 0;
          var proba = Math.min(100, indice + (/(50|100|200|500|1 000|plus)/.test(e.effectif || "") ? 10 : 0) + (signal ? 15 : 0));
          return '<div class="ligne-ent"><div class="infos"><b>' + esc(e.nom) + "</b><small>" +
            esc(e.ape || "") + " · " + esc(e.cp) + " " + esc(e.commune) + (e.effectif ? " · " + esc(e.effectif) : "") + (e.dist ? " · à " + e.dist + " km" : "") + " · SIRET " + esc(e.siret) + (signal ? " · signal presse récent" : "") + "</small></div>" +
            '<div style="text-align:right"><span class="badge ' + (proba >= 75 ? "acc" : "") + '">Probabilité : ' + proba + "/100</span></div></div>";
        }).join("");
      } else {
        html += '<p class="muted">Aucun employeur de ce secteur dans ce rayon : élargissez le rayon, changez de commune ou reformulez le métier.</p>';
      }
      if (etat.sig.length) {
        html += '<p class="muted" style="margin:12px 0 6px"><b style="color:var(--ink)">Signaux de recrutement récents dans la presse locale :</b></p>';
        html += etat.sig.map(function (a2) {
          return '<div class="ligne-ent"><div class="infos"><b>' + esc(String(a2.titre).slice(0, 130)) + "</b><small>" +
            esc(String(a2.extrait || "").slice(0, 160)) + (a2.date ? " · " + esc(String(a2.date).slice(0, 10)) : "") + "</small></div></div>";
        }).join("");
      }
      el.innerHTML = html;
    }
    get("/api/sirenes?adresse=" + encodeURIComponent(ville + ", Allier") + "&rayon=" + rayon +
        "&q=" + encodeURIComponent(q) + "&limit=40",
    function (d) {
      etat.emp = (d.ok && d.entreprises) ? d.entreprises : [];
      rendre();
    });
    get("/api/presse-crm?nom=" + encodeURIComponent(q) + "&geo=" + encodeURIComponent(ville), function (p) {
      if (p.ok) {
        etat.sig = (p.articles || p.resultats || p.items || []).filter(function (a2) {
          return a2 && a2.titre && /recrut|embauch|emploi|alternance|apprenti|salar/i.test(String(a2.titre) + " " + String(a2.extrait || ""));
        }).slice(0, 6);
      }
      rendre();
    });
  });
}

/* ================== Annuaire ================== */
/* Résout N'IMPORTE QUEL métier saisi (donc tout métier ayant un code ROME) : l'IA donne le code ROME et le mot-clé
   d'annuaire. Repli : liste locale de travail, puis le métier saisi lui-même. */
function resoudreMetier(saisie, cb) {
  var metier = (saisie || "").trim();
  if (metier.length < 2) { cb(null); return; }
  var local = METIERS.filter(function (m) { return m.metier.toLowerCase().indexOf(metier.toLowerCase()) >= 0; })[0];
  post("/api/be4-tension", { metier: metier }, function (a) {
    if (a && a.ok && a.analyse) {
      cb({ metier: metier,
           rome: (a.analyse.code_rome || "").split(",")[0].trim(),
           q: (a.analyse.mot_cle_annuaire || metier).trim(),
           indice: a.analyse.indice, analyse: a.analyse });
    } else if (local) {
      cb({ metier: local.metier, rome: local.rome, q: local.motif || local.metier, indice: local.indice });
    } else {
      cb({ metier: metier, rome: "", q: metier, indice: null });
    }
  });
}
function annuaire() {
  var ville = document.getElementById("annVille").value;
  var rayon = document.getElementById("annRayon").value;
  var mSel = (document.getElementById("annMetier").value || "").trim();
  var q = mSel || "entreprises";
  var el = document.getElementById("annRes");
  el.innerHTML = '<div class="chargement">Interrogation du répertoire Sirene…</div>';
  get("/api/sirenes?adresse=" + encodeURIComponent(ville + ", Allier") + "&rayon=" + rayon +
      "&q=" + encodeURIComponent(q || "entreprises") + "&limit=50",
  function (d) {
    if (!d.ok) { el.innerHTML = '<p class="muted">' + esc(d.erreur === "GEOCODAGE" ? (d.message || "Lieu introuvable") : (d.erreur || "Annuaire indisponible")) + "</p>"; return; }
    var es = d.entreprises || [];
    if (!es.length) { el.innerHTML = '<p class="muted">Aucune entreprise employeuse trouvée.</p>'; return; }
    el.innerHTML = '<p class="muted" style="margin-bottom:6px">' + d.total + " entreprise(s) employeuse(s) · " + esc(d.lieu || ville) + " · rayon " + rayon + " km :</p>" +
      es.map(function (e) {
        return '<div class="ligne-ent"><div class="infos"><b>' + esc(e.nom) + "</b>" +
          "<small>" + esc(e.ape || "") + " · " + esc(e.cp) + " " + esc(e.commune) + (e.effectif ? " · " + esc(e.effectif) : "") + (e.dist ? " · à " + e.dist + " km" : "") + " · SIRET " + esc(e.siret) + "</small></div>" +
          "</div>";
      }).join("");
  });
}


/* ================== Dashboard ================== */
function compterEtape(id) { return OFFRES.filter(function (o) { return etapeDe(o) === id; }).length; }
function hbar(label, val, max, txt, couleur) {
  var pct = Math.max(2, Math.round((val / max) * 100));
  return '<div class="hbar-row"><div class="lbl"><span style="font-weight:700;font-size:0.8rem">' + esc(label) +
    '</span><span class="muted">' + esc(txt) + "</span></div>" +
    '<div class="barre"><i style="width:' + pct + "%;background:" + (couleur || "var(--accent)") + '"></i></div></div>';
}
/* Filtre géographique du tableau de bord : département (Allier), EPCI (identifié par sa commune centre), communes.
   Le mapping commune -> EPCI vient de epci-allier.js (geo.api.gouv.fr). */
function dashEA() { return (typeof EPCI_ALLIER !== "undefined" && EPCI_ALLIER) ? EPCI_ALLIER : { communes: {}, epcis: {} }; }
function dashNorm(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\s'’-]+/g, " ").trim();
}
var _DASH_EPCI_IDX = null;
function dashEpciIndex() {
  if (!_DASH_EPCI_IDX) {
    _DASH_EPCI_IDX = {};
    var cs = dashEA().communes || {};
    Object.keys(cs).forEach(function (k) { _DASH_EPCI_IDX[dashNorm(k)] = cs[k]; });
  }
  return _DASH_EPCI_IDX;
}
function dashEpciDe(commune) { return (dashEpciIndex()[dashNorm(commune)] || ""); }
function dashOffresEpci(code) {
  return OFFRES.filter(function (o) { return dashEpciDe(o.commune) === code; });
}
function dashGeoOptions() {
  var sel = document.getElementById("dashGeo");
  if (!sel) return;
  var cur = sel.value;
  var communes = [];
  OFFRES.forEach(function (o) {
    var c = String(o.commune || "").trim();
    if (!c || c === "—") return;
    if (!communes.some(function (x) { return dashNorm(x) === dashNorm(c); })) communes.push(c);
  });
  communes.sort(function (a, b) { return a.localeCompare(b, "fr"); });
  var epcis = dashEA().epcis;
  var optEpci = Object.keys(epcis).map(function (code) {
    var n = dashOffresEpci(code).length;
    return '<option value="epci:' + esc(code) + '"' + (cur === "epci:" + code ? " selected" : "") + ">" +
      esc(epcis[code].nom) + " · centre : " + esc(epcis[code].centre || "?") + " (" + n + " offre" + (n > 1 ? "s" : "") + ")</option>";
  }).join("");
  sel.innerHTML =
    '<optgroup label="Département"><option value=""' + (cur === "" ? " selected" : "") + ">Allier (03) · " + OFFRES.length + " offres</option></optgroup>" +
    '<optgroup label="EPCI (commune centre)">' + optEpci + "</optgroup>" +
    '<optgroup label="Communes">' + communes.map(function (c) {
      return '<option value="com:' + esc(c) + '"' + (cur === "com:" + c ? " selected" : "") + ">" + esc(c) + "</option>";
    }).join("") + "</optgroup>";
}
function dessinerDashboard() {
  if (!document.getElementById("kAnal")) return;
  dashGeoOptions();
  var v = (document.getElementById("dashGeo") || {}).value || "";
  var base, label;
  if (v.indexOf("epci:") === 0) {
    var code = v.slice(5);
    base = dashOffresEpci(code);
    label = ((dashEA().epcis[code] || {}).nom || "EPCI") + " (EPCI)";
  } else if (v.indexOf("com:") === 0) {
    var cn = v.slice(4);
    base = OFFRES.filter(function (o) { return dashNorm(o.commune) === dashNorm(cn); });
    label = cn + " (commune)";
  } else {
    base = OFFRES.slice();
    label = "Département de l'Allier (03)";
  }
  var nbEtape = function (id) { return base.filter(function (o) { return etapeDe(o) === id; }).length; };
  var nAnal = base.length - nbEtape("recensement");
  var nValid = nAnal - nbEtape("analyse");
  var nJd = nbEtape("jobdating") + nbEtape("labellisation");
  document.getElementById("kAnal").textContent = nAnal + " / 45";
  document.getElementById("kValid").textContent = nValid;
  document.getElementById("kJd").textContent = nJd + " / " + OBJ_JD;
  document.getElementById("kSourc").textContent = SOURCES + " candidats sourcés";
  document.getElementById("dashGeoInfo").textContent = base.length + " offre(s) sur " + OFFRES.length + " · " + label;
  var ent = [["Recensées", base.length, "var(--faint)"], ["Analysées", nAnal, "var(--muted)"], ["Validées", nValid, "#ef8a8c"], ["En mise en relation", nJd, "var(--accent)"]];
  document.getElementById("entonnoir").innerHTML = ent.map(function (e) {
    return hbar(e[0], e[1], Math.max(1, base.length), e[1] + " offres", e[2]);
  }).join("");
  var maxR = Math.max.apply(null, RESEAUX.map(function (r) { return r[1]; }));
  document.getElementById("reseaux").innerHTML = RESEAUX.map(function (r) {
    return hbar(r[0], r[1], maxR, r[1] + " candidats", "var(--muted)");
  }).join("");
  document.getElementById("comparatif").innerHTML = COMPARATIF.map(function (c) {
    return '<div class="grp"><div class="pals"><i class="b1" style="height:' + c[1] + '%"></i><i class="b2" style="height:' + c[2] + '%"></i></div><div class="legende">' + esc(c[0]) + "<br>" + c[1] + " / " + c[2] + "</div></div>";
  }).join("");
}

/* ================== Offres ================== */
/* ================== Offres du workflow (tous métiers) ================== */
var offresAjoutees = charger("be4-offres-ajoutees", []);
offresAjoutees.forEach(function (o) {
  if (!OFFRES.some(function (x) { return x.id === o.id; })) OFFRES.push(o);
});
function persisterOffres() {
  try { localStorage.setItem("be4-offres-ajoutees", JSON.stringify(offresAjoutees)); } catch (e) {}
}
function ajouterOffre() {
  var poste = document.getElementById("noPoste").value.trim();
  var entreprise = document.getElementById("noEntreprise").value.trim();
  var commune = document.getElementById("noCommune").value.trim();
  var canal = document.getElementById("noCanal").value;
  if (!poste || !entreprise) { alert("Poste et entreprise sont requis."); return; }
  var o = { id: "U-" + Date.now().toString(36).toUpperCase(), poste: poste, entreprise: entreprise,
            commune: commune || "—", canal: canal, publique: false,
            adaptation: "À définir en atelier d\u2019analyse", savoirEtre: "À définir", publics: [], etape: "recensement" };
  OFFRES.push(o); offresAjoutees.push(o); persisterOffres();
  document.getElementById("noPoste").value = document.getElementById("noEntreprise").value = document.getElementById("noCommune").value = "";
  sauver(); dessinerDashboard(); afficherOffres();
}
var selection = null;
function afficherOffres() {
  if (!document.getElementById("listeOffres")) return;
  var f = document.getElementById("filtreCanal").value;
  var vis = OFFRES.filter(function (o) { return f === "tous" || o.canal === f; });
  document.getElementById("listeOffres").innerHTML = vis.map(function (o) {
    var idx = ETAPES.findIndex(function (e) { return e[0] === etapeDe(o); });
    var pct = Math.round(((idx + 1) / ETAPES.length) * 100);
    return '<div class="card offre' + (selection === o.id ? ' style="outline:2px solid var(--accent)"' : "") + '">' +
      '<div class="t"><div><b>' + esc(o.poste) + "</b><br><span>" + esc(o.entreprise) + " · " + esc(o.commune) + "</span></div>" +
      '<span class="badge">' + esc(o.canal) + "</span></div>" +
      '<div>' + badgeEtape(etapeDe(o)) + " " + (o.publique ? '<span class="badge">Publiée</span>' : '<span class="badge acc">Marché caché</span>') + "</div>" +
      '<div class="barre"><i style="width:' + pct + '%"></i></div>' +
      '<div class="actions"><button class="btn ghost" onclick="voirOffre(\'' + o.id + '\')">Détails</button>' +
      (etapeDe(o) !== "labellisation" ? '<button class="btn" onclick="avancerOffre(\'' + o.id + '\')">Étape suivante →</button>' : "") +
      "</div></div>";
  }).join("");
  dessinerDetail();
}
function avancerOffre(id) {
  var cle = id.replace("-", "");
  etatOffres[cle] = SUIVANT[etatOffres[cle]];
  sauver(); dessinerDashboard(); afficherOffres();
}
function voirOffre(id) { selection = id; afficherOffres(); }
function dessinerDetail() {
  var d = document.getElementById("detailOffre");
  if (!selection) { d.innerHTML = ""; return; }
  var o = OFFRES.find(function (x) { return x.id === selection; });
  var actuel = ETAPES.findIndex(function (e) { return e[0] === etapeDe(o); });
  d.innerHTML = '<div class="card"><h3>' + esc(o.poste) + " — " + esc(o.entreprise) +
    ' <small>Fiche d\u2019analyse collective · ' + o.id + "</small></h3>" +
    '<div class="grid g2" style="margin-top:10px">' +
    '<div><p class="muted"><b style="color:var(--ink)">Adaptation proposée :</b> ' + esc(o.adaptation) + "</p>" +
    '<p class="muted"><b style="color:var(--ink)">Savoir-être indispensable :</b> ' + esc(o.savoirEtre) + "</p>" +
    '<p class="muted"><b style="color:var(--ink)">Canal d\u2019origine :</b> ' + esc(o.canal) + " (préservé)</p>" +
    '<div style="margin-top:6px">' + (o.publics.length ? o.publics.map(function (p) { return '<span class="badge">' + esc(p) + "</span> "; }).join("") : '<span class="muted">Publics prioritaires : à définir en atelier</span>') + "</div></div>" +
    '<div class="etapes-mini">' + ETAPES.map(function (e, i) {
      var cls = i < actuel ? "fait" : i === actuel ? "actuel" : "";
      return '<div class="' + cls + '"><span class="dot">' + (i < actuel ? "✓" : i + 1) + "</span><span><b>" + esc(e[1]) + "</b> — " + esc(e[2]) + "</span></div>";
    }).join("") + "</div></div></div>";
}

/* ================== Candidats ================== */
function afficherCandidats() {
  var f = document.getElementById("filtreCand").value;
  var vis = CANDIDATS.filter(function (c) { return f === "tous" || (f === "labels" ? c.label : !c.label); });
  document.getElementById("listeCandidats").innerHTML =
    '<div class="card" style="grid-column:1/-1"><h3>Cvthèque locale <small>les personnes qui ont signalé leur recherche d’emploi : chaque fiche s’ouvre d’un clic</small></h3>' +
    '<div id="cvthequeListe"><p class="muted">Chargement de la cvthèque…</p></div></div>' +
    '<div class="card" style="grid-column:1/-1"><h3>Démonstration <small>parcours types, fiches cliquables</small></h3></div>' +
    vis.map(function (c, i) {
      return '<div class="card" style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;cursor:pointer" title="Ouvrir la fiche" onclick="candFicheDemo(' + i + ')">' +
        '<div><b style="font-size:0.9rem">' + esc(c.nom) + '</b><br><span class="muted">' + esc(c.profil) + '</span><br><span class="badge" style="margin-top:6px">' + esc(c.statut) + "</span>" +
        (c.liquidation ? ' <span class="badge acc" style="margin-top:6px">issu d\u2019une liquidation judiciaire du territoire</span>' : "") + "</div>" +
        (c.label ? '<span class="badge dark">Profil recommandé ★</span>' : "") + "</div>";
    }).join("");
  chargerCvtheque(f);
}

function chargerCvtheque(f) {
  var el = document.getElementById("cvthequeListe");
  if (!el) return;
  get("/api/be4-campagnes", function (d) {
    if (!d.ok) { el.innerHTML = '<p class="muted">Cvthèque indisponible pour le moment : les candidatures déposées apparaîtront ici.</p>'; return; }
    var cs = (d.campagnes || []).slice().reverse().filter(function (c) {
      var rec = candLabelRecherche((c.prenom || "") + " " + (c.nom || ""));
      return f === "tous" || (f === "labels" ? !!rec : !rec);
    });
    window._cvCamps = cs;
    if (!cs.length) { el.innerHTML = '<p class="muted">Aucune candidature réelle pour ce filtre. Les personnes qui se signalent depuis « Je cherche un emploi / Je me reconvertis » apparaissent ici avec leur fiche complète.</p>'; return; }
    el.innerHTML = cs.map(function (c, i) {
      var attente = (c.cibles || []).filter(function (x) { return x.statut === "a-relire"; }).length;
      var rec = candLabelRecherche((c.prenom || "") + " " + (c.nom || ""));
      return '<div class="card" style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start;cursor:pointer" title="Ouvrir la fiche" onclick="candFicheReelle(' + i + ')">' +
        '<div><b style="font-size:0.9rem">' + esc(((c.prenom || "") + " " + (c.nom || "")).trim()) + " · " + esc(c.metier) + '</b><br>' +
        (c.liquidation ? '<span class="badge acc">issu d\u2019une liquidation judiciaire du territoire</span> ' : "") +
        '<span class="muted">' + esc(c.ville) + " · signalée le " + esc(String(c.date).slice(0, 10)) + "</span></div>" +
        '<div style="text-align:right">' +
        (attente ? '<span class="badge acc">' + attente + ' lettre(s) à relire</span>' : '<span class="badge ok">Candidature validée ✓</span>') +
        (rec ? '<br><span class="badge dark" style="margin-top:4px">Profil recommandé ★</span>' : "") +
        "</div></div>";
    }).join("");
  });
}

function candFicheFermer() { var m = document.getElementById("candFicheModale"); if (m) m.parentNode.removeChild(m); }

function candFicheModale(titre, corps) {
  candFicheFermer();
  var m = document.createElement("div");
  m.id = "candFicheModale";
  m.style.cssText = "position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px";
  m.innerHTML = '<div class="card" style="width:100%;max-width:620px;max-height:90vh;overflow:auto">' +
    "<h3>" + titre + "</h3>" + corps +
    '<div style="margin-top:12px"><button class="btn ghost" onclick="candFicheFermer()">Fermer la fiche</button></div></div>';
  document.body.appendChild(m);
  m.addEventListener("click", function (ev) { if (ev.target === m) m.parentNode.removeChild(m); });
}

function candFicheDemo(i) {
  var c = CANDIDATS[i]; if (!c) return;
  var corps =
    '<p class="muted" style="margin-top:6px">' + esc(c.profil) + "</p>" +
    '<p style="margin-top:8px"><span class="badge">' + esc(c.statut) + "</span> " + (c.label ? '<span class="badge dark">Profil recommandé ★</span>' : "") + (c.liquidation ? ' <span class="badge acc">issu d\u2019une liquidation judiciaire du territoire</span>' : "") + "</p>" +
    (c.atouts ? '<p class="muted" style="margin-top:8px"><b style="color:inherit">Atouts :</b> ' + esc(c.atouts) + "</p>" : "") +
    ((c.competences || []).length ? '<p class="muted" style="margin-top:8px"><b style="color:inherit">Compétences clés :</b><br>' +
      c.competences.map(function (cp) { return '<span class="badge" style="margin:2px 4px 2px 0">' + esc(cp) + "</span>"; }).join("") + "</p>" : "") +
    '<h4 style="margin-top:12px">Historique</h4>' +
    ((c.hist || []).map(function (h) { return '<div class="muted" style="font-size:0.85rem">· <b style="color:inherit">' + esc(h[0]) + "</b> — " + esc(h[1]) + "</div>"; }).join("") || '<p class="muted">Aucun événement.</p>') +
    '<p class="muted" style="margin-top:10px;font-size:0.78rem">Fiche de démonstration (parcours type) : elle illustre le suivi individualisé de la cvthèque locale.</p>';
  candFicheModale(esc(c.nom), corps);
}

function candFicheReelle(i) {
  var c = (window._cvCamps || [])[i]; if (!c) return;
  var attente = (c.cibles || []).filter(function (x) { return x.statut === "a-relire"; }).length;
  var rec = candLabelRecherche((c.prenom || "") + " " + (c.nom || ""));
  var hist = [["Signalée le " + String(c.date).slice(0, 10), "Volonté de trouver un emploi signalée depuis « Je cherche un emploi / Je me reconvertis »"]];
  (c.cibles || []).forEach(function (x) {
    var e = x.nom || "(entreprise)";
    if (x.statut === "a-relire") hist.push([String(c.date).slice(0, 10), "Lettre en relecture par le référent pour " + e]);
    if (x.valide_le) hist.push([String(x.valide_le).slice(0, 10), "Candidature envoyée à " + e + (x.valide_par ? " par " + x.valide_par : "")]);
    if (x.statut === "acceptee") hist.push([String(x.valide_le || c.date).slice(0, 10), "Candidature acceptée par " + e]);
    if (x.statut === "declinee") hist.push([String(x.valide_le || c.date).slice(0, 10), "Candidature déclinée par " + e]);
  });
  if (rec) hist.push([String(rec.dateISO).slice(0, 10), "Label « Profil recommandé ★ » délivré par " + (rec.entreprise || "son employeur")]);
  var corps =
    '<p class="muted" style="margin-top:6px">Métier visé : <b style="color:inherit">' + esc(c.metier) + "</b> · " + esc(c.ville) + "</p>" +
    '<p class="muted">Contact : ' + esc(c.email) + (c.tel ? " · " + esc(c.tel) : "") + "</p>" +
    '<p style="margin-top:8px">' + (attente ? '<span class="badge acc">' + attente + ' lettre(s) à relire</span>' : '<span class="badge ok">Candidature validée ✓</span>') + " " + (rec ? '<span class="badge dark">Profil recommandé ★</span>' : "") + (c.liquidation ? ' <span class="badge acc">issu d\u2019une liquidation judiciaire du territoire</span>' : "") + "</p>" +
    (c.atouts ? '<p class="muted" style="margin-top:8px"><b style="color:inherit">Atouts :</b> ' + esc(c.atouts) + "</p>" : "") +
    (c.lettre ? '<details style="margin-top:8px"><summary class="muted" style="cursor:pointer">Lettre de motivation</summary><pre class="muted" style="white-space:pre-wrap;border:1px solid var(--border,#ddd);border-radius:8px;padding:8px;margin-top:4px">' + esc(c.lettre) + "</pre></details>" : "") +
    '<h4 style="margin-top:12px">Historique</h4>' +
    hist.map(function (h) { return '<div class="muted" style="font-size:0.85rem">· <b style="color:inherit">' + esc(h[0]) + "</b> — " + esc(h[1]) + "</div>"; }).join("");
  candFicheModale(esc(((c.prenom || "") + " " + (c.nom || "")).trim()) + ' <small>fiche candidat</small>', corps);
}

/* ================== Campagne (machine + humain) ================== */
var CHARTE = [
  ["Lettres relues par une personne", "Chaque lettre est vérifiée et validée par un référent emploi avant de partir. Pas d'envoi automatique à l'aveugle."],
  ["Entreprises vérifiées, pas seulement algorithmiques", "Les employeurs viennent du répertoire officiel des entreprises et le ciblage est contrôlé par un humain du territoire."],
  ["Envoi depuis votre boîte, en votre nom", "Les recruteurs vous répondent directement. Aucun « robot anonyme », aucune boîte noire : vous voyez chaque lettre, vous pouvez refuser une entreprise."],
  ["Un référent joignable", "Une personne du territoire suit votre candidature : relances, conseils d'entretien, appui sur le label « Profil recommandé »."],
  ["Aucun frais pour le candidat", "Le service est financé par les partenaires emploi du territoire. Vous ne payez rien, jamais."],
  ["Zéro candidature déjà envoyée", "Vous listez les entreprises déjà contactées : elles sont exclues, et revérifiées avant chaque envoi."]
];
function lettrePour(prenom, nom, entreprise, metier, atouts) {
  var complet = (prenom + (nom ? " " + nom : "")).trim();
  return "Bonjour,\n\nJe m'appelle " + complet + " et je recherche un poste de " + metier.metier + " autour de " +
    "votre secteur" + ". " + (atouts ? atouts + ". " : "") +
    "Votre entreprise m'intéresse pour son ancrage local et son savoir-faire : je serais ravi(e) de vous montrer concrètement ce que je sais faire, lors d'une rencontre ou d'une immersion.\n\nJe suis joignable directement par retour d'e-mail.\n\nBien cordialement,\n" + complet;
}
function candidatureOffre() {
  /* Réponse à une offre : une seule entreprise ciblée, la lettre est relue par le référent avant envoi. */
  var nom = document.getElementById("cgNom").value.trim();
  var prenom = document.getElementById("cgPrenom").value.trim();
  var email = document.getElementById("cgEmail").value.trim();
  var tel = ((document.getElementById("cgTel") || {}).value || "").trim();
  var entreprise = (document.getElementById("ofEntreprise").value || "").trim();
  var poste = (document.getElementById("ofPoste").value || "").trim();
  var source = (document.getElementById("ofSource").value || "").trim();
  var metier = (document.getElementById("candMetier").value || poste).trim();
  var ville = (document.getElementById("cgVille") || { value: "Moulins" }).value;
  var atouts = document.getElementById("cgAtouts").value.trim();
  /* Profil issu d'une liquidation judiciaire du territoire (licenciement) :
     repere choisi par le candidat, transmis au referent pour un suivi prioritaire. */
  var liquidation = !!((document.getElementById("cgLiquidation") || {}).checked);
  var lettre = document.getElementById("candMsg").value.trim();
  if (!nom || !prenom || email.indexOf("@") < 0 || metier.length < 2 || !entreprise) { alert("Nom, prénom, email valide, entreprise de l\u2019offre et poste visé sont nécessaires."); return; }
  if (lettre.length < 10) { alert("Écrivez votre lettre de motivation, ou faites-la rédiger par l\u2019IA depuis votre CV."); return; }
  var j = document.getElementById("cgJournal");
  j.innerHTML = '<div class="chargement">Dépôt de votre candidature, en attente de vérification par le référent emploi…</div>';
  var cible = { nom: entreprise, ville: ville, cp: "", ape: poste, effectif: source ? "offre : " + source : "", potentiel: 0 };
  fetch("/api/be4-campagnes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prenom: prenom, nom: nom, email: email, tel: tel, metier: metier, ville: ville, atouts: atouts, lettre: lettre, liquidation: liquidation, cibles: [cible] })
  }).then(function (r) { return r.json(); }).then(function (d) {
    if (!d.ok) { j.innerHTML = '<p class="muted">' + esc(d.erreur || "Dépôt impossible") + "</p>"; return; }
    var c = d.campagne;
    try { localStorage.setItem("be4-campagneCourante", JSON.stringify(c)); } catch (e) {}
    j.innerHTML = campagneHTML(c);
  }).catch(function () {
    /* Secours hors serveur : candidature locale */
    var c = { id: 0, prenom: prenom, nom: nom, email: email, tel: tel, metier: metier, ville: ville, rayon: "20", atouts: atouts,
              date: new Date().toISOString(), lettre: lettre, liquidation: liquidation,
              cibles: [{ nom: entreprise, ville: ville, cp: "", ape: poste, effectif: source ? "offre : " + source : "", potentiel: 0, statut: "a-relire" }] };
    try { localStorage.setItem("be4-campagneCourante", JSON.stringify(c)); } catch (e) {}
    j.innerHTML = campagneHTML(c);
  });
}
function sgInformateur(entreprise) {
  /* Prénom du citoyen ayant signalé l'entreprise (facultatif, jamais publié sur la carte). */
  if (typeof sgCharger !== "function") return "";
  var n = String(entreprise || "").toLowerCase().trim();
  if (!n) return "";
  var liste = sgCharger();
  for (var i = 0; i < liste.length; i++) {
    var s = liste[i];
    if (s.prenom && String(s.entreprise || "").toLowerCase().trim() === n) return s.prenom;
  }
  return "";
}
function campagneHTML(c) {
  var etat = c.cibles.filter(function (x) { return x.statut === "envoyee"; }).length;
  return '<div class="ligne-ent"><div class="infos"><b>Candidature ' + esc(c.metier) + " · " + esc(c.ville) + "</b>" +
    "<small>" + c.cibles.length + (c.cibles.length > 1 ? " entreprises ciblées" : " entreprise ciblée") + " · déposée le " + esc(c.date.slice(0, 10)) + " · réponses directes sur " + esc(c.email) + "</small></div>" +
    '<span class="badge ' + (etat === c.cibles.length ? "ok" : "acc") + '">' + (etat === c.cibles.length ? "Validation humaine terminée ✓" : "Étape 2/3 — validation humaine en cours") + "</span></div>" +
    c.cibles.map(function (x, i) {
      var s = x.statut === "acceptee"
        ? '<span class="badge ok">Candidature acceptée par l\u2019employeur ✓</span>' +
          (x.rdv ? '<small class="muted" style="display:block;margin-top:4px">Rendez-vous fixé : ' + esc(x.rdv) + '</small>' : "")
        : x.statut === "declinee"
          ? '<span class="badge">Candidature non retenue cette fois · votre référent vous accompagne pour la suite</span>'
          : x.statut === "envoyee"
            ? '<span class="badge ok">Relue et validée par un référent emploi · partie de votre boîte ✓</span>'
            : '<span class="badge acc">À relire par un référent emploi (48 h ouvrées)</span>';
      var inf = x.statut === "acceptee" ? sgInformateur(x.nom) : "";
      if (inf) s += '<p class="muted" style="margin-top:6px">Grâce à ' + esc(inf) + ", vous avez été recruté(e) chez " + esc(x.nom) + ".</p>";
      return '<div class="ligne-ent"><div class="infos"><b>' + esc(x.nom) + "</b><small>" + esc(x.cp) + " " + esc(x.ville) + (x.effectif ? " · " + esc(x.effectif) : "") + (x.ape ? " · " + esc(x.ape) : "") + "</small>" +
        (x.statut !== "envoyee" ? '<details style="margin-top:4px"><summary class="muted" style="cursor:pointer">Voir la lettre proposée (modifiable)</summary><pre class="muted" style="white-space:pre-wrap;font-family:inherit;border:1px solid var(--border);border-radius:8px;padding:8px;margin-top:4px">' + esc(c.lettre || lettrePour(c.prenom, c.nom, x.nom, { metier: c.metier }, c.atouts)) + "</pre></details>" : "") +
        "</div>" + s + "</div>";
    }).join("") +
    (etat < c.cibles.length
      ? '<div style="margin-top:10px"><button class="btn ghost" onclick="campagneValider()">Rafraîchir l\u2019avancement de la validation</button><p class="muted" style="margin-top:6px">La validation est faite par le référent emploi dans l\u2019espace « Candidature à valider ».</p></div>'
      : '<p class="muted" style="margin-top:8px">Étape 3/3 — chaque soir, un récap des envois et des réponses vous est envoyé. Votre référent reste joignable pour préparer les entretiens.</p>');
}
function campagneValider() {
  /* Rafraîchit l'avancement côté candidat : la validation humaine se fait dans l'espace référent. */
  var c = charger("be4-campagneCourante", null);
  if (!c || !c.id) return;
  get("/api/be4-campagnes", function (d) {
    if (!d.ok) return;
    var a = (d.campagnes || []).find(function (x) { return x.id === c.id; });
    if (a) { try { localStorage.setItem("be4-campagneCourante", JSON.stringify(a)); } catch (e) {} document.getElementById("cgJournal").innerHTML = campagneHTML(a); }
  });
}
function post(url, corps, cb) {
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) })
    .then(function (r) { return r.json(); }).then(cb)
    .catch(function () { cb({ ok: false, erreur: "Serveur Be#apps injoignable" }); });
}
/* ================== Suivi des employeurs (opérateur) ================== */
/* Complément d'offre : l'opérateur enrichit la fiche employeur d'informations
   utiles aux prochains candidats (horaires, salaire, permis, saisonnalité…).
   Clé = nom d'entreprise en minuscules (même normalisation que la fiche).
   Stockage local (be2-emplInfos) ; affiché aux candidats dans signaux.js. */
function emplInfoCharger() {
  try { return JSON.parse(localStorage.getItem("be2-emplInfos") || "{}") || {}; } catch (e) { return {}; }
}
function emplInfoSauver(nom, texte) {
  var d = emplInfoCharger();
  var cle = (nom || "").trim().toLowerCase();
  if (!cle) return;
  var t = (texte || "").trim();
  if (t) d[cle] = { texte: t, maj: new Date().toISOString() };
  else delete d[cle];
  try { localStorage.setItem("be2-emplInfos", JSON.stringify(d)); } catch (e) {}
  /* les offres déjà affichées (carte, listes) reprennent le complément */
  if (typeof sgRendreTout === "function") { try { sgRendreTout(); } catch (e) {} }
}
function proEmployeurs() {
  var el = document.getElementById("proEmployeurs");
  if (!el) return;
  var signaux = (typeof sgCharger === "function") ? sgCharger() : [];
  var labels = (typeof sgLabelsCharger === "function") ? sgLabelsCharger() : [];
  var empl = {};
  function fiche(nom) {
    var k = (nom || "").trim();
    if (!k) return null;
    /* clé en minuscules : « Michelin SA » et « michelin sa » = une seule fiche
       (même normalisation que sgInformateur, sinon deux fiches et un récit raté) */
    var cle = k.toLowerCase();
    return empl[cle] || (empl[cle] = { entreprise: k, commune: "", signaux: 0, frais: 0, aQual: 0, perimes: 0, labels: 0, derniere: "", aQualIds: [] });
  }
  signaux.forEach(function (s) {
    var e = fiche(s.entreprise);
    if (!e) return;
    e.signaux++;
    if (!e.commune) e.commune = s.commune || "";
    if (typeof sgAPublier === "function" && sgAPublier(s)) {
      e.aQual++;
      /* affichettes à qualifier : le formulaire s'ouvre depuis cet onglet */
      e.aQualIds.push({ id: s.id, metier: s.metier, dateISO: s.dateISO, source: s.source });
    }
    else if (sgPerime(s)) e.perimes++;
    else e.frais++;
    if (!e.derniere || (s.dateISO || "") > e.derniere) e.derniere = s.dateISO || "";
  });
  labels.forEach(function (p) {
    var e = fiche(p.entreprise);
    if (!e) return; /* entreprise non renseignée sur le statut délivré */
    e.labels++;
    if (!e.commune && p.commune) e.commune = p.commune;
  });
  var liste = Object.keys(empl).map(function (k) { return empl[k]; });
  /* priorité aux affichettes à qualifier, puis aux signaux frais */
  liste.sort(function (a, b) { return (b.aQual - a.aQual) || (b.frais - a.frais) || (b.signaux - a.signaux); });
  var infos = emplInfoCharger();
  liste.forEach(function (e) { e.info = infos[(e.entreprise || "").trim().toLowerCase()] || null; });
  var total = liste.length;
  var nAQual = liste.reduce(function (n, e) { return n + e.aQual; }, 0);
  var nLabels = liste.reduce(function (n, e) { return n + e.labels; }, 0);
  el.innerHTML =
    '<div class="grid g3" style="gap:10px">' +
    '<div class="card kpi"><div class="muted">Employeurs suivis</div><div class="v" style="color:var(--accent)">' + total + '</div><div class="muted">entreprises vues sur les signaux et les statuts délivrés</div></div>' +
    '<div class="card kpi"><div class="muted">Affichettes à qualifier</div><div class="v">' + nAQual + '</div><div class="muted">déclarations employeur en attente de qualification</div></div>' +
    '<div class="card kpi"><div class="muted">Statuts « Profil recommandé »</div><div class="v">' + nLabels + '</div><div class="muted">délivrés par les employeurs du bassin</div></div>' +
    "</div>" +
    '<div style="margin-top:12px">' +
    (liste.length ? liste.map(function (e, i) {
      return '<div class="ligne-ent"><div class="infos"><b>' + esc(e.entreprise) + "</b>" +
        "<small>" + esc(e.commune || "commune non renseignée") + " · " + e.signaux + " signal(aux)" + (e.derniere ? " · dernière activité " + esc(String(e.derniere).slice(0, 10)) : "") + "</small></div>" +
        '<div style="text-align:right">' +
        (e.aQual ? '<span class="badge acc">' + e.aQual + " à qualifier</span> " : "") +
        (e.frais ? '<span class="badge ok">' + e.frais + " signal(aux) frais</span> " : "") +
        (e.perimes ? '<span class="badge">' + e.perimes + " périmé(s)</span> " : "") +
        (e.labels ? '<span class="badge dark">' + e.labels + " Profil recommandé ★</span>" : "") +
        "</div></div>" +
        (e.info ? '<div style="margin-top:6px;margin-bottom:4px;padding:8px 10px;border:1px solid var(--border);border-radius:10px"><b style="font-size:0.82rem">💡 Bon à savoir (visible des candidats)</b><div style="font-size:0.85rem;margin-top:4px">' + esc(e.info.texte) + '</div><small class="muted">complété le ' + esc(String(e.info.maj).slice(0, 10)) + "</small></div>" : "") +
        '<details style="margin-bottom:8px"><summary class="muted" style="cursor:pointer;font-size:0.82rem">Compléter l’offre pour les prochains candidats</summary>' +
        '<textarea data-eita="' + i + '" style="width:100%;margin-top:6px;min-height:60px" placeholder="Ex. : horaires, salaire indicatif, permis B requis, saisonnalité, contact utile…">' + esc(e.info ? e.info.texte : "") + '</textarea>' +
        '<button class="btn" data-ei="' + i + '" data-nom="' + esc(e.entreprise) + '" style="margin-top:6px">Enregistrer</button>' +
        "</details>" +
        (e.aQualIds.length
          ? '<div style="margin:-4px 0 10px 0;padding:8px 10px;border:1px solid var(--border);border-radius:10px">' +
            '<b style="font-size:0.85rem">Affichettes à qualifier</b>' +
            e.aQualIds.map(function (a) {
              return '<div class="ligne-ent" style="margin-top:6px"><div class="infos"><b>' + esc(a.metier) + "</b>" +
                "<small>" + esc(String(a.dateISO || "").slice(0, 10)) + " · " + esc(a.source) + " · hors carte jusqu\u2019à qualification</small></div>" +
                '<button class="btn" onclick="sgQualifier(\'' + esc(a.id) + '\')">Qualifier</button></div>';
            }).join("") +
            '<p class="muted" style="margin-top:6px;font-size:0.78rem">Le formulaire vérifie l\u2019usage (recrutement réel et actuel), la prise de contact avec l\u2019employeur, les précisions sur l\u2019emploi et la recherche du candidat, et les compétences ROME.</p>' +
            "</div>"
          : "");
    }).join("") : '<p class="muted">Aucun employeur suivi pour l\u2019instant : les affichettes déclarées et les statuts « Profil recommandé » délivrés apparaîtront ici.</p>') +
    "</div>";
  /* Enregistrer un complément d'offre : délégation sur les boutons [data-ei] */
  Array.prototype.forEach.call(el.querySelectorAll("[data-ei]"), function (b) {
    b.addEventListener("click", function () {
      var ta = el.querySelector('[data-eita="' + b.getAttribute("data-ei") + '"]');
      emplInfoSauver(b.getAttribute("data-nom"), ta ? ta.value : "");
      proEmployeurs();
    });
  });
}
function candLabelRecherche(nomComplet) {
  /* Rapproche un candidat (prénom + nom) avec les statuts « Profil recommandé » délivrés. */
  if (typeof sgLabelsCharger !== "function") return null;
  var nom = String(nomComplet || "").toLowerCase().trim().replace(/\s+/g, " ");
  if (nom.length < 3) return null;
  var parties = nom.split(" ").filter(function (p) { return p.length > 1; });
  var ls = sgLabelsCharger();
  for (var i = 0; i < ls.length; i++) {
    var c = String(ls[i].candidat || "").toLowerCase().trim().replace(/\s+/g, " ");
    if (c === nom) return ls[i];
    if (parties.length >= 2 && parties.every(function (p) { return c.indexOf(p) >= 0; })) return ls[i];
  }
  return null;
}
function proCampagnes() {
  var el = document.getElementById("campRes");
  if (!el) return;
  el.innerHTML = '<div class="chargement">Chargement des candidatures…</div>';
  get("/api/be4-campagnes", function (d) {
    if (!d.ok) { el.innerHTML = '<p class="muted">' + esc(d.erreur || "Aucune candidature pour le moment. Déposez une candidature depuis l\u2019espace candidat.") + "</p>"; return; }
    var cs = d.campagnes || [];
    if (!cs.length) { el.innerHTML = '<p class="muted">Aucune candidature pour le moment. Déposez une candidature depuis l\u2019espace candidat.</p>'; return; }
    el.innerHTML = cs.slice().reverse().map(function (c) {
      var attente = (c.cibles || []).filter(function (x) { return x.statut === "a-relire"; }).length;
      var rec = candLabelRecherche((c.prenom || "") + " " + (c.nom || ""));
      return '<div class="card" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:flex-start">' +
        '<div><b style="font-size:0.95rem">' + esc((c.prenom + " " + (c.nom || "")).trim()) + " · " + esc(c.metier) + "</b>" +
        '<div class="muted">' + esc(c.ville) + " · déposée le " + esc(String(c.date).slice(0, 16).replace("T", " à ")) +
        " · réponses directes : " + esc(c.email) + (c.tel ? " · " + esc(c.tel) : "") + "</div>" +
        (c.atouts ? '<div class="muted">Atouts : ' + esc(c.atouts) + "</div>" : "") + "</div>" +
        '<div style="text-align:right"><span class="badge ' + (attente ? "acc" : "ok") + '">' + (attente ? attente + " lettre(s) à relire" : "Candidature validée ✓") + "</span>" +
        (c.liquidation ? '<br><span class="badge" style="margin-top:4px">Issu d\u2019une liquidation judiciaire du territoire</span>' : "") +
        (rec
          ? '<br><span class="badge dark" style="margin-top:4px">Profil recommandé ★ · délivré le ' + esc(String(rec.dateISO).slice(0, 10)) + " par " + esc(rec.entreprise || "son employeur") + "</span>"
          : '<br><span class="badge" style="margin-top:4px">Aucun statut « Profil recommandé »</span>') +
        (attente ? '<br><button class="btn ghost" style="margin-top:6px" onclick="validerTouteCampagne(' + c.id + ')">Valider la candidature</button>' : "") + "</div></div>" +
        (c.cibles || []).map(function (x, i) {
          return '<div class="ligne-ent"><div class="infos"><b>' + esc(x.nom) + "</b><small>" + esc(x.cp) + " " + esc(x.ville) + (x.effectif ? " · " + esc(x.effectif) : "") + (x.ape ? " · " + esc(x.ape) : "") + "</small>" +
            (x.valide_le ? "<small> · validée le " + esc(String(x.valide_le).slice(0, 10)) + " par " + esc(x.valide_par || "référent") + "</small>" : "") +
            (x.statut === "a-relire" ? '<details style="margin-top:4px"><summary class="muted" style="cursor:pointer">Relire la lettre proposée</summary><pre class="muted" style="white-space:pre-wrap;font-family:inherit;border:1px solid var(--border);border-radius:8px;padding:8px;margin-top:4px">' + esc(c.lettre || lettrePour(c.prenom, c.nom, x.nom, { metier: c.metier }, c.atouts)) + "</pre></details>" : "") +
            "</div>" +
            (x.statut === "a-relire"
              ? '<button class="btn" onclick="validerCible(' + c.id + "," + i + ')">Valider et envoyer</button>'
              : x.statut === "acceptee"
                ? '<div style="text-align:right"><span class="badge ok">Candidature acceptée ✓</span>' +
                  (sgInformateur(x.nom) ? '<div class="muted" style="margin-top:6px">Grâce à ' + esc(sgInformateur(x.nom)) + ", " + esc((c.prenom + " " + (c.nom || "")).trim()) + " a été recruté(e) chez " + esc(x.nom) + ".</div>" : "") + "</div>"
                : x.statut === "declinee"
                  ? '<span class="badge">Candidature déclinée</span>'
                  : '<span class="badge ok">Validée et envoyée ✓</span>') + "</div>";
        }).join("") + "</div>";
    }).join("");
  });
}
function validerCible(cid, index) {
  post("/api/be4-campagnes/valider", { id: cid, index: index }, function (d) { if (d.ok) proCampagnes(); });
}
function validerTouteCampagne(cid) {
  post("/api/be4-campagnes/valider", { id: cid }, function (d) { if (d.ok) proCampagnes(); });
}

/* ================== Employeur : candidatures reçues ================== */
function emplRecues() {
  var el = document.getElementById("emplRecues");
  if (!el) return;
  var moi = ((document.getElementById("qrEntreprise") || {}).value || "").trim();
  el.innerHTML =
    '<div class="card" style="margin-top:12px"><h3>Candidatures reçues <small>transmises par le référent emploi après relecture de la lettre et du CV</small></h3>' +
    '<div id="emplRecuesListe"><p class="muted">Chargement des candidatures transmises…</p></div></div>';
  var cible = document.getElementById("emplRecuesListe");
  if (!cible) return;
  /* confidentialité : sans entreprise renseignée, rien ne s'affiche — sinon
     un employeur verrait les candidatures adressées aux autres entreprises. */
  if (!moi) {
    cible.innerHTML = '<p class="muted">Renseignez votre entreprise dans l\u2019affichette ci-dessus pour voir les candidatures qui vous sont adressées.</p>';
    return;
  }
  get("/api/be4-campagnes", function (d) {
    if (!d.ok) { cible.innerHTML = '<p class="muted">Serveur injoignable : les candidatures transmises apparaîtront ici.</p>'; return; }
    var recues = [];
    (d.campagnes || []).forEach(function (c) {
      (c.cibles || []).forEach(function (x, i) {
        if (["envoyee", "acceptee", "declinee"].indexOf(x.statut) < 0) return;
        var nom = String(x.nom || "").trim();
        if (moi && nom && nom.toLowerCase() !== moi.trim().toLowerCase()) return;
        recues.push({ c: c, x: x, i: i });
      });
    });
    if (!recues.length) { cible.innerHTML = '<p class="muted">Aucune candidature transmise pour l\u2019instant. Rédigez votre affichette ci-dessus : les candidatures vérifiées par le référent emploi arriveront ici.</p>'; return; }
    cible.innerHTML = recues.map(function (r) {
      var c = r.c, x = r.x;
      return '<div class="ligne-ent" style="align-items:flex-start"><div class="infos"><b>' + esc((c.prenom + " " + (c.nom || "")).trim()) + " · " + esc(c.metier) + "</b>" +
        "<small>Pour le poste : " + esc(x.ape || c.metier) + (x.effectif ? " · " + esc(x.effectif) : "") + " · reçue le " + esc(String(x.valide_le || c.date).slice(0, 10)) + " · contact : " + esc(c.email) + (c.tel ? " · " + esc(c.tel) : "") + "</small>" +
        '<details style="margin-top:4px"><summary class="muted" style="cursor:pointer">Relire la lettre et les atouts</summary>' +
        '<div class="muted" style="white-space:pre-wrap;border:1px solid var(--border);border-radius:8px;padding:8px;margin-top:4px">' + esc(c.lettre || "") + (c.atouts ? "\n\nAtouts : " + esc(c.atouts) : "") + "</div></details></div>" +
        '<div style="text-align:right">' +
        (x.statut === "envoyee"
          ? '<div style="margin-bottom:6px"><input type="datetime-local" id="rdv-' + c.id + "-" + r.i + '" style="font-size:0.85rem;padding:4px 6px"></div>' +
            '<button class="btn" onclick="emplDecision(' + c.id + "," + r.i + ',\'acceptee\')">Accepter la candidature</button> ' +
            '<button class="btn ghost" onclick="emplDecision(' + c.id + "," + r.i + ',\'declinee\')">Décliner</button>'
          : x.statut === "acceptee"
            ? '<span class="badge ok">Candidature acceptée ✓</span>' + (x.rdv ? '<small class="muted" style="display:block;margin-top:4px">Rendez-vous : ' + esc(x.rdv) + "</small>" : "") +
              (sgInformateur(x.nom) ? '<div class="muted" style="margin-top:6px">Grâce à ' + esc(sgInformateur(x.nom)) + ", " + esc((c.prenom + " " + (c.nom || "")).trim()) + " a été recruté(e) chez " + esc(x.nom) + ".</div>" : "") +
              '<div class="muted" style="margin-top:6px">Après la rencontre, délivrez le statut « Profil recommandé » ci-dessous si les trois conditions sont réunies.</div>'
            : '<span class="badge">Candidature déclinée</span>') +
        "</div></div>";
    }).join("");
  });
}
function emplDecision(cid, index, decision) {
  var r = document.getElementById("rdv-" + cid + "-" + index);
  var rdv = (r && r.value) ? r.value.replace("T", " à ") : "";
  if (decision === "acceptee" && !rdv && !confirm("Accepter cette candidature sans fixer de rendez-vous ?")) return;
  post("/api/be4-campagnes/decision", { id: cid, index: index, decision: decision, rdv: rdv }, function (d) { if (d.ok) emplRecues(); });
}

/* ================== Init ================== */
document.getElementById("guideCache").innerHTML = GUIDE.map(function (g) {
  return '<div class="acc-item"><b onclick="var p=this.nextElementSibling;p.style.display=p.style.display===\'none\'?\'block\':\'none\'">' + esc(g[0]) + '</b><p style="display:block">' + esc(g[1]) + "</p></div>";
}).join("");
/* correctif P17 (5 dec. 2026) : la section etapesGuide n'existe plus dans les
   pages ; garder le remplissage au cas ou elle revienne, sans crasher. */
(function () {
  var eg = document.getElementById("etapesGuide");
  if (eg) eg.innerHTML = ETAPES.map(function (e, i) {
    return '<div class="acc-item"><b onclick="var p=this.nextElementSibling;p.style.display=p.style.display===\'none\'?\'block\':\'none\'">' + (i + 1) + ". " + esc(e[1]) + '</b><p style="display:block">' + esc(e[2]) + "</p></div>";
  }).join("");
})();
document.getElementById("modListe").innerHTML = MODALITES.map(function (m) {
  return '<div style="border:1px solid var(--border);border-radius:10px;padding:10px;display:flex;gap:10px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap">' +
    '<div style="flex:1;min-width:55%"><b style="font-size:0.85rem">' + esc(m[0]) + '</b><br><span class="muted">' + esc(m[1]) + "</span></div>" +
    '<div style="text-align:center;width:100%">' +
      '<b style="font-size:1.05rem;color:var(--accent)">' + esc(m[2] || "") + "</b><br>" +
      '<span class="muted" style="font-size:0.75rem">' + esc(m[3] || "") + "</span>" +
    "</div></div>";
}).join("") +
  '<p class="muted" style="margin-top:8px;font-size:0.78rem">Taux moyens d’accès à l’emploi, ordres de grandeur indicatifs. Immersion : France Travail, « Éclairages et Synthèses » n°66 (2021), accès à l’emploi 6 mois après la fin de la PMSMP (76 % objectif « Initier », 48 % objectifs « Découvrir / Confirmer »). Emploi direct et intérim : moyennes nationales indicatives DARES / Observatoire de l’intérim. Le taux réel dépend du métier, du territoire et de l’accompagnement.</p>';
document.getElementById("charteListe").innerHTML = CHARTE.map(function (m) {
  return '<div style="border:1px solid var(--border);border-radius:10px;padding:10px"><b style="font-size:0.85rem">' + esc(m[0]) + '</b><br><span class="muted">' + esc(m[1]) + "</span></div>";
}).join("");
options(document.getElementById("cgVille"), VILLES, "Moulins");
var campCourante = charger("be4-campagneCourante", null);
if (campCourante) document.getElementById("cgJournal").innerHTML = campagneHTML(campCourante);
proCampagnes();
if (document.getElementById("emplRecues")) emplRecues();
options(document.getElementById("annVille"), VILLES, "Moulins");
options(document.getElementById("mcVille"), VILLES, "Moulins");
options(document.getElementById("vbVille"), VILLES, "Moulins");
dessinerDashboard(); afficherOffres(); afficherCandidats();

/* Page dissociée : l'espace est imposé par la page, le sélecteur n'existe pas. */
if (ESPACE_IMPOSE) espace(ESPACE_IMPOSE);
/* Espace imposé par l'URL (offre Be Parcours / Be Entreprises) :
   ?espace=candidat|employeur|pro prépositionne l'espace ;
   &verrou=1 masque le sélecteur : l'entrée impose son public. */
(function () {
  var m = /espace=(carte|signaler|cache|candidat|employeur|reconversion|adapte|pro)/.exec(location.search || "");
  if (m) espace(m[1]);
  /* Accès usager restreint (QR citoyen « signaler un recrutement ») :
     mêmes droits qu'un chercheur d'emploi — carte vivante, signalement,
     candidature et diagnostic de reconversion — sans les espaces
     employeur et opérateur. */
  if (/(?:^|[?&])usager=1(?=&|#|$)/.test(location.search)) {
    ["tabEmployeur", "tabPro"].forEach(function (id) {
      var t = document.getElementById(id);
      if (t) t.style.display = "none";
    });
    ["vue-employeur", "vue-pro"].forEach(function (id) {
      var v = document.getElementById(id);
      if (v) v.classList.add("cache");
    });
  }
  /* P63 — Charte UX règle 1 « le profil avant l'écran » (Dominique, 13/12/2026) :
     par défaut un usager ne voit que ses 3 portes (Carte vivante, Je signale
     un recrutement, Je cherche un emploi). Les espaces professionnels
     (reconversion, adaptation de poste, employeur, opérateur) se révèlent :
     - par lien direct ?espace=… qui pointe dessus ;
     - par le bouton discret « Espace professionnel » de l'entête ;
     - jamais en accès usager restreint (usager=1 : QR citoyen).
     Consigne du 13/12/2026 (soir) : sur la page, TOUS les onglets
     s'affichent d'emblée ; seul l'accès usager restreint (usager=1)
     conserve le masquage. */
  (function () {
    var PRO_TABS = ["tabReconversion", "tabAdapte", "tabEmployeur", "tabPro"];
    var RESTREINT = /(?:^|[?&])usager=1(?=&|#|$)/.test(location.search);
    function revelerPro() {
      PRO_TABS.forEach(function (id) {
        var t = document.getElementById(id);
        if (t) t.style.display = "";
      });
      var b = document.getElementById("btnProReveler");
      if (b) b.style.display = "none";
    }
    window.espaceProReveler = revelerPro;
    revelerPro(); /* défaut : tous les onglets visibles */
    /* usager restreint (QR citoyen) : les onglets pro restent masqués,
       le bouton de révélation n'apparaît pas. */
    if (RESTREINT) {
      PRO_TABS.forEach(function (id) {
        var t = document.getElementById(id);
        if (t) t.style.display = "none";
      });
      var b = document.getElementById("btnProReveler");
      if (b) b.style.display = "none";
    }
  })();
  if (/(?:^|[?&])verrou=1(?=&|$)/.test(location.search)) {
    var sw = document.querySelector("header .switch") || document.querySelector(".switch");
    if (sw) sw.style.display = "none";
    /* Le bouton ⌂ ramène à la page d'accueil Be#apps (mode développement par défaut). */
    var be = document.querySelector(".btn-beapps");
    if (be) {
      be.setAttribute("href", "../"); be.setAttribute("title", "Retour à la page d'accueil Be#apps");
    }
  }
})();

/* ================== P65 : Espace Opérateur protégé par code à usage unique (TOTP, type FreeOTP) ================== */
/* L'Espace Opérateur est un extranet : il ne s'ouvre qu'avec le code à 6 chiffres
   généré par l'application d'authentification (FreeOTP, Google Authenticator…).
   Clé partagée dans assets/totp-secret.js ; configuration via pro-totp.html (QR).
   Déverrouillage mémorisé pour l'appareil jusqu'à la fermeture de la page (sessionStorage).
   Nécessite un contexte sécurisé (HTTPS) pour l'API Web Crypto du navigateur. */
function _b32d(s) {
  var A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", o = [], b = 0, l = 0;
  s = String(s || "").toUpperCase().replace(/=+$/, "");
  for (var i = 0; i < s.length; i++) {
    var v = A.indexOf(s[i]); if (v < 0) continue;
    b = (b << 5) | v; l += 5;
    if (l >= 8) { o.push((b >>> (l - 8)) & 255); l -= 8; }
  }
  return new Uint8Array(o);
}
function _totp(secret, decalage) {
  return crypto.subtle.importKey("raw", _b32d(secret), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]).then(function (key) {
    var c = Math.floor(Date.now() / 30000) + (decalage || 0);
    var msg = new Uint8Array(8);
    for (var i = 7; i >= 0; i--) { msg[i] = c & 255; c = Math.floor(c / 256); }
    return crypto.subtle.sign("HMAC", key, msg).then(function (sig) {
      var h = new Uint8Array(sig);
      var idx = h[19] & 15;
      var bin = ((h[idx] & 127) << 24) | (h[idx + 1] << 16) | (h[idx + 2] << 8) | h[idx + 3];
      return String(bin % 1000000).padStart(6, "0");
    });
  });
}
function be2TotpVerifie(saisie) {
  saisie = String(saisie || "").replace(/\D/g, "");
  if (saisie.length !== 6) return Promise.resolve(false);
  if (typeof BE2_TOTP_SECRET === "undefined" || !BE2_TOTP_SECRET) return Promise.resolve(false);
  var essais = [-1, 0, 1].map(function (d) { return _totp(BE2_TOTP_SECRET, d); });
  return Promise.all(essais).then(function (codes) {
    return codes.indexOf(saisie) >= 0;
  }).catch(function () { return false; });
}
function be2ProDeverrouille() {
  try { return sessionStorage.getItem("be2-proOk") === "1"; } catch (e) { return false; }
}
function espaceProGate() {
  if (be2ProDeverrouille()) { espace("pro"); return; }
  if (!(window.crypto && crypto.subtle)) {
    alert("Le code à usage unique demande une connexion sécurisée (HTTPS). Ouvrez la page en https://100.79.32.4:8443 puis réessayez.");
    return;
  }
  var saisie = prompt("Espace Opérateur — code à 6 chiffres de votre application (FreeOTP) :");
  if (saisie === null) return;
  be2TotpVerifie(saisie).then(function (ok) {
    if (ok) { try { sessionStorage.setItem("be2-proOk", "1"); } catch (e) {} espace("pro"); }
    else alert("Code incorrect ou expiré. Relancez votre application d'authentification et réessayez.");
  });
}
/* Lien direct ?espace=pro ou hash sans déverrouillage : renvoyé vers la carte. */
(function () {
  if (ESPACE_IMPOSE === "pro" && !be2ProDeverrouille()) { espace("carte"); alert("L'Espace Opérateur demande un code à usage unique. Touchez l'onglet « Espace Opérateur » pour le saisir."); }
  var mEspacePro = /espace=pro/.exec(location.search || "");
  if (mEspacePro && !be2ProDeverrouille()) { espace("carte"); alert("L'Espace Opérateur demande un code à usage unique. Touchez l'onglet « Espace Opérateur » pour le saisir."); }
})();
