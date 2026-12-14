/* ===== Je me reconvertis : les 7 etapes du diagnostic reprises dans la page =====
   Reprise fidele des items, textes et raisonnements du diagnostic Nouvelle Vie pro
   (15-rendus, 07-analyses, 29-grille-motiv, 09-activites, 08-certifs,
   31-contact-rgpd) : 1. ce que je suis, 2. ce que je sais faire,
   3. competences transverses, 4. grille motivationnelle, 5. contraintes de
   travail, 6. ce que je ne veux plus faire, 7. niveau de formation,
   Obtenir mon resultat (coordonnees + consentement). Resultats : meme moteur (couverture ponderee du coeur
   de metier x1,5, savoir-etre, motivations, penalites 0,75 par contrainte et
   0,55 par activite non voulue). Persiste localement (cle be2-reconversion). */
(function () {
  var el = document.getElementById("reconversionQuiz");
  if (!el) return;
  if (typeof TITLES === "undefined" || typeof analyserTexte !== "function" || typeof SOFTS === "undefined" || typeof F_M === "undefined") {
    el.innerHTML = '<p class="muted">Moteur de reconversion indisponible : le module ROME n\u2019est pas chargé.</p>';
    return;
  }
  /* ---- donnees reprises du diagnostic (29-grille-motiv, 09-activites) ---- */
  var GRILLE_MOTIV = [
    { id: "rel", l: "Relation & service", q: "Aider, accueillir, servir : est-ce mon énergie ?", kw: ["aider", "accompagner", "accueillir", "benevolat", "ecouter", "s'occuper de", "soigner", "servir"], dom: ["J", "K", "G", "D"] },
    { id: "auto", l: "Autonomie & initiative", q: "Prendre des décisions seul me motive", kw: ["proposer", "monter un projet", "auto-entrepreneur", "gerer seul", "a mon compte", "independant", "decider seul"], dom: ["B", "F", "I", "M"] },
    { id: "crea", l: "Création & expression", q: "Créer, imaginer, laisser une trace", kw: ["creer", "dessiner", "ecrire", "monter une video", "bricoler", "composer", "photograph", "imaginer", "concevoir"], dom: ["B", "E", "L"] },
    { id: "rig", l: "Rigueur & méthode", q: "Les choses carrées me satisfont", kw: ["controle", "organiser", "inventaire", "procedure", "verifier", "comptable", "reglement", "norme"], dom: ["C", "H", "M", "N"] },
    { id: "corps", l: "Corps & geste", q: "Je veux du physique, du mouvement", kw: ["manuel", "chantier", "sportif", "dehors", "physique", "renovation", "bricolage", "atelier"], dom: ["A", "F", "I"] },
    { id: "urg", l: "Urgence & adrénaline", q: "L'imprévu me stimule", kw: ["urgence", "depannage", "garde", "pompier", "crise", "delai", "derniere minute", "imprevu"], dom: ["I", "J", "N"] },
    { id: "sens", l: "Sens & utilité collective", q: "Travailler pour autre chose qu'un salaire", kw: ["association", "solidarite", "environnement", "public", "social", "humanitaire", "benevole", "du sens", "utile"], dom: ["K", "J", "E"] },
    { id: "trans", l: "Transmission & pédagogie", q: "Expliquer, former, transmettre", kw: ["former", "tuteur", "animer", "coacher", "expliquer", "arbitre", "initier", "transmettre"], dom: ["E", "J", "K", "M"] },
    { id: "infl", l: "Influence & négociation", q: "Convaincre, vendre, représenter", kw: ["negocier", "vendre", "convaincre", "porte-parole", "animer une reunion", "represent", "convaincre"], dom: ["C", "D", "E", "M"] },
    { id: "ana", l: "Analyse & données", q: "Les chiffres et l'analyse me parlent", kw: ["analyser", "statistique", "budget", "mesurer", "optimiser", "data", "chiffre", "calculer", "moins de chiffres"], dom: ["C", "M", "H"] },
    { id: "nat", l: "Nature & environnement", q: "Le contact avec la nature compte", kw: ["jardin", "animaux", "foret", "agriculture", "mer", "ecologie", "nature", "dehors", "cheval"], dom: ["A", "F"] },
    { id: "pil", l: "Pilotage & responsabilité", q: "Porter une équipe ou un budget me motive", kw: ["responsable", "encadrer", "piloter", "budget", "manager", "coordonner", "diriger"], dom: ["C", "H", "M", "N"] }
  ];
  var NON_VOULUS = [
    { id: "mgmt", l: "Management / encadrement d'\u00e9quipe", kw: ["manager", "management", "encadrer", "encadrement", "animer une equipe", "animer l'equipe", "des equipes", "d'equipe", "de l'equipe", "l'equipe", "recruter du personnel", "evaluer les performances", "organiser l'activite d'une equipe", "coordination des activites", "piloter une equipe"] },
    { id: "fin", l: "Gestion financi\u00e8re & budg\u00e9taire", kw: ["budget", "budgetaire", "financier", "financiere", "financement", "comptab", "tresorerie", "facturation", "couts", "cout de", "coutes", "rentabilite", "investissement", "marge", "emission de factures"] },
    { id: "comm", l: "Relation client & vente", kw: ["client", "clients", "vendre", "vente de", "commercial", "negocier", "prospecter", "chiffre d'affaires", "phoning"] },
    { id: "admin", l: "T\u00e2ches administratives & reporting", kw: ["administratif", "saisie", "saisir", "reporting", "rediger un rapport", "rapport d", "documentation", "archiver", "gestion documentaire", "dossier administratif"] },
    { id: "acc", l: "Accueil du public", kw: ["accueil", "acceuillir", "reception", "guichet", "standard telephonique", "caisse"] },
    { id: "forma", l: "Formation & transmission des savoirs", kw: ["former", "formation", "formateur", "formateurs", "tutorat", "tuteur", "tutrice", "pedagog", "apprentissage", "evaluer les acquis", "animer une session"] },
    { id: "conflit", l: "Gestion de conflits & r\u00e9clamations", kw: ["conflit", "litige", "mediation", "mediateur", "reclamation", "plainte", "differend", "desaccord", "apaiser"] },
    { id: "secu", l: "S\u00e9curit\u00e9, surveillance & pr\u00e9vention", kw: ["surveillance", "surveiller", "gardiennage", "vigile", "securite privee", "securite des biens", "prevention des risques", "incendie", "secours", "maitriser les risques", "intervenir en situation de crise"] },
    { id: "net", l: "Nettoyage & remise en \u00e9tat", kw: ["nettoyer", "nettoyage", "entretien des locaux", "entretien courant", "aseptiser", "decontamination", "hygiene des locaux", "blanchisserie", "lavage", "reassurer"] },
    { id: "logi", l: "Logistique, stocks & commandes", kw: ["stock", "stocks", "inventaire", "preparer les commandes", "emballer", "conditionnement", "magasinage", "cariste", "approvisionnement", "entrepot", "reception de marchandises"] },
    { id: "crea", l: "Cr\u00e9ation & conception", kw: ["concevoir", "creation", "creer", "design", "maquetter", "prototype", "elaborer des solutions", "innover", "imaginer"] }
  ];
  var NIV_CERT = { "Sans dipl\u00f4me": 3, "CAP / BEP": 3, "Baccalaur\u00e9at": 4, "Bac+2 (BTS, DUT, BUT)": 5, "Bac+3 (licence)": 6, "Bac+5 et plus": 8 };
  var CLE = "be2-reconversion";
  var etat = { fiche: null, retenus: [], texteC: "", texteL: "", detExcl: [], off: [], added: [], softs: [], motiv: [], contraintes: [], nonVoulus: [], niveau: "", poidsC: 65, poidsM: 35, metierActuel: null, netActuel: 0, contact: {} };
  try {
    var d = JSON.parse(localStorage.getItem(CLE) || "null");
    if (d && typeof d === "object") {
      ["texteC", "texteL", "niveau"].forEach(function (k) { if (typeof d[k] === "string") etat[k] = d[k]; });
      if (typeof d.poidsC === "number") etat.poidsC = d.poidsC;
      if (typeof d.poidsM === "number") etat.poidsM = d.poidsM;
      if (typeof d.metierActuel === "number" && d.metierActuel >= 0 && d.metierActuel < NF) etat.metierActuel = d.metierActuel;
      if (typeof d.netActuel === "number" && d.netActuel >= 0) etat.netActuel = d.netActuel;
      if (typeof d.fiche === "number" && d.fiche >= 0 && d.fiche < NF) etat.fiche = d.fiche;
      ["detExcl", "off", "added", "retenus", "softs", "contraintes", "nonVoulus"].forEach(function (k) {
        if (d[k] && d[k].length !== undefined) d[k].forEach(function (x) { if (typeof x === "number" && x >= 0 && etat[k].indexOf(x) < 0) etat[k].push(x); });
      });
      etat.retenus = etat.retenus.slice(0, 5);
      if (d.motiv && d.motiv.length !== undefined) d.motiv.forEach(function (v, ai) { if (v !== null && typeof v !== "undefined" && v >= -2 && v <= 2) etat.motiv[ai] = v; });
      if (d.contact && typeof d.contact === "object") {
        ["nom", "prenom", "email", "tel", "ville", "envoye"].forEach(function (k) { if (typeof d.contact[k] === "string") etat.contact[k] = d.contact[k]; });
        etat.contact.consent = !!d.contact.consent;
        if (d.contact.ia && d.contact.ia.synthese) etat.contact.ia = { synthese: d.contact.ia.synthese, date: d.contact.ia.date || "" };
      }
    }
  } catch (x) {}
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (x) {} }
  /* ---- utilitaires moteur ---- */
  function domLettre(j) { return String(CODES[j] || "").charAt(0); }
  function domInfo(j) { var dl = domLettre(j); for (var i = 0; i < DOMAINES.length; i++) { if (DOMAINES[i].id === dl) return DOMAINES[i]; } return null; }
  function coulDom(j) { var dm = domInfo(j); return (dm && FAM_COUL[dm.fam]) ? FAM_COUL[dm.fam] : "var(--accent)"; }
  /* exposition IA (P18, reprise de 28-exposition-ia.js) : score 0-100 de la fiche ROME,
     aucune pastille sans score (on n'invente rien) */
  function pillIA(j) {
    if (typeof EXPO_IA === "undefined" || !EXPO_IA) return "";
    var s = EXPO_IA[CODES[j]];
    if (s === undefined) return "";
    var c = s >= 80 ? ["#fee2e2", "#fca5a5", "#b91c1c"] : (s >= 41 ? ["#fef3c7", "#fcd34d", "#92400e"] : ["#ecfdf5", "#86efac", "#14532d"]);
    return ' <span style="display:inline-block;margin:2px 0 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:' + c[0] + ";border:1px solid " + c[1] + ";color:" + c[2] + '" title="Exposition \u00e0 l\u2019IA \u00e0 date : ' + s + ' % des t\u00e2ches de ce m\u00e9tier seraient d\u00e9j\u00e0 automatisables (\u00e9tude Microsoft Research, d\u00e9cembre 2026). Vert = peu expos\u00e9, orange = expos\u00e9, rouge = tr\u00e8s expos\u00e9 : \u00e0 peser dans un projet de reconversion, un m\u00e9tier tr\u00e8s expos\u00e9 peut \u00eatre progressivement supprim\u00e9 par la mont\u00e9e en puissance de l\u2019IA.">🤖 IA : ' + s + " %</span>";
  }
  /* mobilite : officielle ROME (F_M), sinon acces immediat / formation courte / plus long */
  function classerPass(j, o) {
    if (o.mob) return "officielle";
    var uwC = profilSF(), sF = F_S[j] || [], pF = F_P[j] || "";
    var manq = 0, coeurManq = 0;
    for (var k = 0; k < sF.length; k++) {
      if (uwC[sF[k]] === undefined) { manq++; if (pF.charAt(k) === "1") coeurManq++; }
    }
    if (o.base >= 0.6 && manq <= 3 && coeurManq === 0) return "direct";
    if (o.base >= 0.3 && coeurManq <= 2) return "formation";
    return "autre";
  }
  function pillPass(o) {
    var cls = classerPass(o.j, o);
    var st = cls === "officielle" ? ["#ecfdf5", "#86efac", "#14532d", "\u2605 mobilit\u00e9 officielle ROME", "Passerelle reconnue par le r\u00e9f\u00e9rentiel ROME depuis votre m\u00e9tier de d\u00e9part."]
      : cls === "direct" ? ["#ecfdf5", "#86efac", "#14532d", "\u2713 acc\u00e8s imm\u00e9diat", "Votre bagage couvre le c\u0153ur du m\u00e9tier sans comp\u00e9tence c\u0153ur manquante."]
      : cls === "formation" ? ["#fef3c7", "#fcd34d", "#92400e", "🎓 formation courte < 6 mois", "Quelques comp\u00e9tences c\u0153ur manquent : une formation courte ou une VAE suffit."]
      : ["var(--chip,#f5f5f4)", "#d6d3d1", "var(--muted,#78716c)", "acc\u00e8s plus long", "Plusieurs comp\u00e9tences c\u0153ur manquent : pr\u00e9voir une formation plus longue."];
    return ' <span style="display:inline-block;margin:2px 0 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:' + st[0] + ";border:1px solid " + st[1] + ";color:" + st[2] + '" title="' + st[4] + '">' + st[3] + "</span>";
  }
  function libPass(o) {
    var cls = classerPass(o.j, o);
    return cls === "officielle" ? "mobilit\u00e9 officielle ROME" : cls === "direct" ? "acc\u00e8s imm\u00e9diat" : cls === "formation" ? "formation courte < 6 mois" : "acc\u00e8s plus long";
  }
  /* formation complementaire : competences du metier non couvertes par le profil (coeur d'abord) */
  function aFormer(j, max) {
    var uwC = profilSF(), sF = F_S[j] || [], pF = F_P[j] || "", out = [];
    for (var k = 0; k < sF.length; k++) {
      if (uwC[sF[k]] !== undefined) continue;
      out.push({ s: sF[k], c: pF.charAt(k) === "1", w: SW[sF[k]] || 0 });
    }
    if (!out.length) return "";
    out.sort(function (a, b) { return (b.c - a.c) || (b.w - a.w); });
    return out.slice(0, max || 3).map(function (x) {
      return '<span style="display:inline-block;margin:2px 2px 2px 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;' + (x.c ? "background:#fef3c7;border:1px solid #fcd34d;color:#92400e" : "background:var(--chip,#f5f5f4);border:1px solid #d6d3d1;color:var(--muted,#78716c)") + '" title="' + (x.c ? "Comp\u00e9tence c\u0153ur du m\u00e9tier, non couverte par votre profil" : "Comp\u00e9tence secondaire non couverte") + '">' + esc(LABELS[x.s]) + "</span>";
    }).join(" ");
  }
  function lienRome(j) {
    return ' <a href="https://candidat.francetravail.fr/metierscope/fiche-metier/' + CODES[j] + '" target="_blank" rel="noopener" title="Ouvrir la fiche ROME ' + esc(String(CODES[j])) + ' sur M\u00e9tierScope (France Travail)" style="font-size:0.72rem">🔗 fiche m\u00e9tier ' + esc(String(CODES[j])) + "</a>";
  }
  /* synthese IA : le modele ecrit en Markdown (## titres, **gras**) ;
     on recree ici de vrais titres en gras, jamais de balises md visibles */
  function iaHtml(t) {
    var l = String(t || "").split(/\r?\n/), out = [], i, m;
    for (i = 0; i < l.length; i++) {
      if (!l[i].replace(/^\s+|\s+$/g, "")) { out.push(""); continue; }
      m = l[i].match(/^\s*#{1,4}\s+(.+)\s*$/);
      if (m) { out.push("<b>" + esc(m[1]).replace(/\*\*/g, "") + "</b>"); continue; }
      out.push(esc(l[i]).replace(/\*\*/g, ""));
    }
    return out.join("<br>");
  }
  /* export « fond de dossier » : vue imprimable (PDF via Imprimer) presentable a un conseiller */
  function exportDossier(res) {
    var ancien = document.getElementById("rcExportFond");
    if (ancien) ancien.parentNode.removeChild(ancien);
    var st0 = document.getElementById("rcPrintStyle");
    if (st0) st0.parentNode.removeChild(st0);
    var uwC = profilSF();
    var profTxt = Object.keys(uwC).map(function (k) { return { sIdx: parseInt(k, 10), w: uwC[k] }; })
      .filter(function (o) { return etat.off.indexOf(o.sIdx) < 0; })
      .sort(function (a, b) { return b.w - a.w; }).slice(0, 15)
      .map(function (o) { return esc(LABELS[o.sIdx]); }).join(", ") || "aucune";
    var ct = etat.contact || {};
    var g = "<div style=\"border:1px solid #ddd;border-radius:8px;padding:8px;margin-top:8px\">";
    g += "<p style=\"margin:2px 0\"><b>1 \u00b7 M\u00e9tiers principaux :</b> " + (etat.retenus.map(function (j) { return esc(TITLES[j]) + " (" + esc(String(CODES[j])) + ")"; }).join(" \u00b7 ") || "aucun") + "</p>";
    g += "<p style=\"margin:2px 0\"><b>2 \u00b7 Comp\u00e9tences ma\u00eetris\u00e9es :</b> " + profTxt + "</p>";
    g += "<p style=\"margin:2px 0\"><b>3 \u00b7 Transverses :</b> " + (etat.added.map(function (i) { return esc(LABELS[i]); }).join(", ") || "aucune") + "</p>";
    g += "<p style=\"margin:2px 0\"><b>4 \u00b7 Savoir-\u00eatre :</b> " + (etat.softs.map(function (si) { return esc(SOFTS[si].l); }).join(", ") || "aucun") + "</p>";
    g += "<p style=\"margin:2px 0\"><b>5 \u00b7 Grille motivationnelle :</b> " + (motivActive() ? GRILLE_MOTIV.map(function (a, ai) { var v = etat.motiv[ai]; return (v ? esc(a.l) + " " + (v > 0 ? "+" + v : String(v)) : null); }).filter(function (x) { return x; }).join(" \u00b7 ") : "non positionn\u00e9e") + "</p>";
    g += "<p style=\"margin:2px 0\"><b>6 \u00b7 Contraintes :</b> " + (etat.contraintes.map(function (ci) { return esc(CONTRAINTES[ci].l); }).join(", ") || "aucune") + " \u00b7 <b>7 \u00b7 Ne veut plus faire :</b> " + (etat.nonVoulus.map(function (ci) { return esc(NON_VOULUS[ci].l); }).join(", ") || "rien") + "</p>";
    g += "<p style=\"margin:2px 0\"><b>8 \u00b7 Niveau :</b> " + (esc(etat.niveau) || "non renseign\u00e9") + " \u00b7 <b>IA :</b> exposition Microsoft Research d\u00e9c. 2026</p></div>";
    var topTxt = (res || []).slice(0, 8).map(function (o, i) {
      var iaPct = (typeof EXPO_IA !== "undefined" && EXPO_IA && EXPO_IA[CODES[o.j]] !== undefined) ? EXPO_IA[CODES[o.j]] + " %" : "n.c.";
      return "<li style=\"margin:4px 0\"><b>" + (i + 1) + " \u00b7 " + esc(TITLES[o.j]) + "</b> (" + esc(String(CODES[o.j])) + ") \u2013 " + Math.round(o.base * 100) + " % du c\u0153ur couvert \u00b7 mobilit\u00e9 : " + libPass(o) + " \u00b7 exposition IA : " + iaPct +
        "<br>Formation compl\u00e9mentaire : " + (function () { var uw = profilSF(), sF = F_S[o.j] || [], pF = F_P[o.j] || "", out = []; for (var k = 0; k < sF.length; k++) { if (uw[sF[k]] === undefined) out.push({ s: sF[k], c: pF.charAt(k) === "1" }); } out.sort(function (a, b) { return (b.c - a.c); }); return out.slice(0, 3).map(function (x) { return esc(LABELS[x.s]); }).join(", ") || "rien \u00e0 signaler"; })() +
        "<br>Fiche officielle : https://candidat.francetravail.fr/metierscope/fiche-metier/" + esc(String(CODES[o.j])) + "</li>";
    }).join("");
    var fond = document.createElement("div");
    fond.id = "rcExportFond";
    fond.style.cssText = "position:fixed;inset:0;z-index:100;background:rgba(0,0,0,0.45);overflow:auto;padding:20px";
    fond.innerHTML = '<div style="background:#fff;max-width:840px;margin:0 auto;padding:28px;border-radius:10px;font-size:0.9rem;line-height:1.45" id="rcExportFeuille">' +
      '<div class="rc-noprint" style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn" id="rcExpPrint">🖨 Imprimer / Enregistrer en PDF</button><button type="button" class="btn ghost" id="rcExpFermer">× Fermer</button></div>' +
      "<h2 style=\"margin:6px 0 2px\">Fond de dossier \u00b7 reconversion professionnelle</h2>" +
      "<p style=\"margin:0;color:#666\">Be#apps \u00b7 g\u00e9n\u00e9r\u00e9 le " + new Date().toLocaleDateString("fr-FR") + (ct.prenom || ct.nom ? " \u00b7 " + esc(ct.prenom || "") + " " + esc(ct.nom || "") : "") + (ct.ville ? " \u00b7 " + esc(ct.ville) : "") + "</p>" +
      g + "<h3 style=\"margin:14px 0 4px\">M\u00e9tiers recommand\u00e9s (top 8)</h3><ul style=\"margin:4px 0;padding-left:20px\">" + topTxt + "</ul>" +
      (etat.contact && etat.contact.ia ? "<h3 style=\"margin:10px 0 4px\">Analyse globale (IA Be#apps)</h3><p>" + iaHtml(etat.contact.ia.synthese) + "</p>" : "") +
      "<p style=\"margin-top:12px;font-size:0.72rem;color:#666\">M\u00e9thode : recouvrement pond\u00e9r\u00e9 des savoir-faire, c\u0153ur de m\u00e9tier \u00d71,5, comp\u00e9tence rare plus discriminante. Sources : open data ROME 4.0 + Formacode V14, RNCP/RS France Comp\u00e9tences (07/12/2026), \u00e9tude Microsoft Research d\u00e9c. 2026. Ordres de grandeur \u00e0 valider avec un conseiller. Contact : contact@be-apps.fr.</p></div>";
    document.body.appendChild(fond);
    var stl = document.createElement("style");
    stl.id = "rcPrintStyle";
    stl.textContent = "@media print{body>*:not(#rcExportFond){display:none!important}#rcExportFond{position:static!important;overflow:visible!important;background:#fff!important;padding:0!important}.rc-noprint{display:none!important}}";
    document.body.appendChild(stl);
    var bP = document.getElementById("rcExpPrint");
    if (bP) bP.onclick = function () { window.print(); };
    var bF = document.getElementById("rcExpFermer");
    var fermer = function () { if (fond.parentNode) fond.parentNode.removeChild(fond); if (stl.parentNode) stl.parentNode.removeChild(stl); document.removeEventListener("keydown", escK); };
    if (bF) bF.onclick = fermer;
    var escK = function (e) { if (e.key === "Escape") fermer(); };
    document.addEventListener("keydown", escK);
    fond.addEventListener("click", function (e) { if (e.target === fond) fermer(); });
  }
  function sfTxt(j, coeur) {
    var out = [];
    for (var k = 0; k < F_S[j].length; k++) { if (!coeur || F_P[j].charAt(k) === "1") out.push(LABELS[F_S[j][k]]); }
    return norm(out.join(" | "));
  }
  var _cacheNv = {}, _cacheCt = {}, _cacheSig = {};
  function ficheNonVoulus(j) {
    if (_cacheNv[j]) return _cacheNv[j];
    var t = norm(TITLES[j]), sf = sfTxt(j, false), set = {};
    NON_VOULUS.forEach(function (c, ci) {
      for (var k = 0; k < (c.kw || []).length; k++) { if (sf.indexOf(c.kw[k]) >= 0 || t.indexOf(c.kw[k]) >= 0) { set[ci] = true; break; } }
    });
    _cacheNv[j] = set; return set;
  }
  function ficheContraintes(j) {
    if (_cacheCt[j]) return _cacheCt[j];
    if (typeof CONTRAINTES === "undefined") return {};
    var t = norm(TITLES[j]), sf = sfTxt(j, false), set = {};
    CONTRAINTES.forEach(function (c, ci) {
      var hit = false;
      for (var k = 0; k < (c.kw || []).length; k++) { if (sf.indexOf(c.kw[k]) >= 0 || t.indexOf(c.kw[k]) >= 0) { hit = true; break; } }
      if (!hit && c.titre) { for (var k2 = 0; k2 < c.titre.length; k2++) { if (t.indexOf(c.titre[k2]) >= 0) { hit = true; break; } } }
      if (!hit && c.dom && c.dom.indexOf(domLettre(j)) >= 0) hit = true;
      if (!hit && c.domPresentiel && c.domPresentiel.indexOf(domLettre(j)) >= 0) hit = true;
      if (hit) set[ci] = true;
    });
    _cacheCt[j] = set; return set;
  }
  function signatureMotiv(j) {
    if (_cacheSig[j]) return _cacheSig[j];
    var dom = domLettre(j), t = norm(TITLES[j]), sf = sfTxt(j, false), sfC = sfTxt(j, true);
    var sig = GRILLE_MOTIV.map(function (a) {
      var v = 0;
      if (a.dom.indexOf(dom) >= 0) v += 1.4;
      else if (a.dom.indexOf(dom, 1) >= 0) v += 0.5;
      a.kw.forEach(function (k) {
        if (t.indexOf(k) >= 0) v += 0.6;
        if (sfC.indexOf(k) >= 0) v += 0.8; else if (sf.indexOf(k) >= 0) v += 0.4;
      });
      return Math.max(-2, Math.min(2, v));
    });
    _cacheSig[j] = sig; return sig;
  }
  function motivActive() { for (var a = 0; a < 12; a++) { var v = etat.motiv[a]; if (v !== null && typeof v !== "undefined" && v !== 0) return true; } return false; }
  /* curseurs de classement : part de la motivation dans le score triangule */
  function pmMot() {
    var c = (typeof etat.poidsC === "number") ? etat.poidsC : 65, m = (typeof etat.poidsM === "number") ? etat.poidsM : 35;
    if (c + m <= 0) return 0.35;
    return m / (c + m);
  }
  /* salaire : fourchettes net mensuel temps plein par domaine ROME (debutant -> confirme, ordres de grandeur hors agglomeration parisienne, reprise du module diagnostic) */
  var SAL_DOM = { A:[1450,2100], B:[1500,2350], C:[1850,3200], D:[1550,2600], E:[1700,2900], F:[1700,2700], G:[1500,2150], H:[1750,2600], I:[1700,2450], J:[1800,3000], K:[1500,2150], L:[1500,2250], M:[1750,2800], N:[1650,2500] };
  function salF(j) { var f = SAL_DOM[domLettre(j)] || [1500, 2300]; return { min: f[0], max: f[1], mid: Math.round((f[0] + f[1]) / 2) }; }
  function fmtE(n) { return (n < 0 ? "\u2212" : "+") + Math.abs(Math.round(n)).toLocaleString("fr-FR") + " \u20ac"; }
  /* tuile salaire : metier actuel + net mensuel, face aux fourchettes des metiers recommandes */
  function salaireHTML(res) {
    var h = '<div style="border:1px solid var(--border,#d6d3d1);border-radius:12px;padding:12px;margin-top:10px;background:var(--panel,#fff)">' +
      '<p style="margin:0 0 4px"><b>\ud83d\udcb0 Combien allez-vous gagner ?</b> <span class="muted" style="font-size:0.75rem">facultatif \u00b7 estimations indicatives</span></p>' +
      '<p class="muted" style="margin:0 0 8px;font-size:0.8rem">Votre m\u00e9tier actuel puis votre salaire net mensuel, face aux fourchettes habituelles de vos m\u00e9tiers recommand\u00e9s (net mensuel temps plein, hors agglom\u00e9ration parisienne).</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<div style="position:relative;flex:1 1 220px;min-width:200px"><label class="fl">Votre m\u00e9tier actuel</label><input id="rcSalRech" autocomplete="off" value="' + (etat.metierActuel !== null ? esc(TITLES[etat.metierActuel]) : "") + '"><div id="rcSalDd" style="display:none;position:absolute;left:0;right:0;top:100%;margin-top:2px;z-index:40;background:var(--fond,#fff);border:1px solid var(--bord,#ddd);border-radius:8px;box-shadow:0 6px 16px rgba(0,0,0,.14);max-height:210px;overflow:auto"></div></div>' +
      '<div><label class="fl">Salaire net mensuel actuel (\u20ac)</label><input id="rcSalNet" type="number" min="0" step="50" style="width:130px" value="' + (etat.netActuel || "") + '"></div></div>';
    var top = (res || []).slice(0, 3), i, o, f, dS;
    h += '<div style="margin-top:10px">';
    if (!top.length) { h += '<p class="muted" style="margin:0;font-size:0.8rem">D\u00e9verrouillez vos r\u00e9sultats : les fourchettes de vos m\u00e9tiers recommand\u00e9s s\u2019afficheront ici.</p>'; }
    for (i = 0; i < top.length; i++) {
      o = top[i]; f = salF(o.j);
      h += '<div style="padding:8px 0;border-top:1px solid var(--border,#d6d3d1);font-size:0.8rem"><b>' + esc(TITLES[o.j]) + '</b>' +
        ' <span class="muted">\u00b7 fourchette net : ' + f.min.toLocaleString("fr-FR") + ' \u20ac \u00e0 ' + f.max.toLocaleString("fr-FR") + ' \u20ac / mois \u00b7 souvent observ\u00e9 : ' + f.mid.toLocaleString("fr-FR") + ' \u20ac</span>';
      if (etat.metierActuel !== null && etat.netActuel > 0) {
        dS = f.mid - etat.netActuel;
        h += '<br><span class="muted">vs votre actuel (' + esc(TITLES[etat.metierActuel]) + ' \u00b7 ' + etat.netActuel.toLocaleString("fr-FR") + ' \u20ac) : ' + fmtE(dS) + ' / mois \u00e0 la m\u00e9diane (' + (dS < 0 ? "\u2212" : "+") + Math.round(Math.abs(dS) / etat.netActuel * 100) + ' %) \u00b7 sur un an : ' + fmtE(dS * 12) + '</span>';
      }
      h += '</div>';
    }
    h += '</div><p class="muted" style="margin:8px 0 0;font-size:0.72rem">Estimations par domaine d\u2019activit\u00e9 (ROME) : le salaire r\u00e9el d\u00e9pend de l\u2019entreprise, de la convention collective et de l\u2019exp\u00e9rience ; confrontez-les \u00e0 la fiche M\u00e9tierScope et \u00e0 l\u2019employeur vis\u00e9.</p></div>';
    return h;
  }
  function motivGlobal(j) {
    if (!motivActive()) return null;
    var sig = signatureMotiv(j), raw = 0, max = 0;
    for (var a = 0; a < 12; a++) {
      var v = etat.motiv[a];
      if (v === null || typeof v === "undefined" || v === 0) continue;
      raw += v * sig[a]; max += Math.abs(v) * Math.abs(sig[a]);
    }
    if (max === 0) return 0.5;
    return Math.max(0, Math.min(1, (raw / max + 1) / 2));
  }
  function pillMotiv(j) {
    if (!motivActive()) return "";
    var sig = signatureMotiv(j), mot = [], frot = null;
    for (var a = 0; a < 12; a++) {
      var v = etat.motiv[a];
      if (v === null || typeof v === "undefined" || v === 0) continue;
      if (v * sig[a] > 0.5) mot.push({ a: a, v: v });
      if (sig[a] >= 1 && v <= -1 && !frot) frot = a;
    }
    mot.sort(function (x, y) { return (y.v * sig[y.a]) - (x.v * sig[x.a]); });
    var out = "";
    if (mot.length) out += ' <span style="display:inline-block;margin:2px 0 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:#fef3c7;color:#92400e" title="Axes de votre grille que ce m\u00e9tier porte fortement">\u2665 ' + mot.slice(0, 2).map(function (x) { return esc(GRILLE_MOTIV[x.a].l) + (x.v > 0 ? " +" + x.v : ""); }).join(" \u00b7 ") + "</span>";
    if (frot !== null) out += ' <span style="display:inline-block;margin:2px 0 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:var(--chip,#f5f5f4);color:var(--muted,#78716c)" title="Ce m\u00e9tier porte un axe que vous avez marqu\u00e9 repoussoir">\u2717 ' + esc(GRILLE_MOTIV[frot].l) + "</span>";
    return out;
  }
  /* ---- detection savoir-faire (etape 1) ---- */
  function detectC() {
    var t = (etat.texteC + " " + etat.texteL).trim();
    if (t.length < 4) return [];
    return analyserTexte(t).map(function (c) { return c.i; }).filter(function (i) { return etat.detExcl.indexOf(i) < 0; });
  }
  /* ---- competences cles de la fiche (P21 : 5 plus significatives) ---- */
  function clesFiche(f) {
    var sF = F_S[f] || [], pF = F_P[f] || "", out = [];
    for (var k = 0; k < sF.length; k++) { if (etat.off.indexOf(sF[k]) >= 0) continue; out.push({ sIdx: sF[k], c: pF.charAt(k) === "1", w: SW[sF[k]] || 0 }); }
    out.sort(function (a, b) { return (b.c - a.c) || (b.w - a.w); });
    return out.slice(0, 5).map(function (o) { return o.sIdx; });
  }
  /* ---- competences transverses rares du meme domaine ---- */
  function transversesFiche(max) {
    var fRef = etat.fiche !== null ? etat.fiche : (etat.retenus.length ? etat.retenus[0] : null);
    if (fRef === null) return [];
    var profils = {}, cles = clesFiche(fRef);
    cles.concat(etat.added).concat(detectC()).forEach(function (sIdx) { profils[sIdx] = true; });
    var stat = {}, dom = domLettre(fRef);
    for (var x = 0; x < NF; x++) {
      if (domLettre(x) !== dom || x === fRef) continue;
      (F_S[x] || []).forEach(function (sIdx) {
        if (!profils[sIdx] && SW[sIdx] > 0 && SW[sIdx] <= 40) stat[sIdx] = (stat[sIdx] || 0) + 1;
      });
    }
    return Object.keys(stat).map(function (k) { return { i: parseInt(k, 10), n: stat[k] }; })
      .sort(function (a, b) { return b.n - a.n; }).slice(0, max || 10);
  }
  /* preremplissage des transverses, une seule fois par jeu de metiers principaux
     (meme regle que preRemplirTransverses, 07-analyses.js : jamais par-dessus un choix) */
  var transCle = "";
  function preRemplirTrans() {
    var fRef = etat.fiche !== null ? etat.fiche : (etat.retenus.length ? etat.retenus[0] : null);
    if (fRef === null) return;
    var cle = etat.retenus.join(",") + "|" + etat.fiche;
    if (transCle === cle) return;
    transCle = cle;
    if (etat.added.length) return;
    etat.added = transversesFiche(5);
    sauver();
  }
  /* ---- analyse : meme raisonnement que analyseCandidat (07-analyses) ---- */
  function analyse() {
    var sources = etat.retenus.slice();
    if (etat.fiche !== null && sources.indexOf(etat.fiche) < 0) sources.push(etat.fiche);
    if (!sources.length && !detectC().length) return null;
    var uwC = {};
    sources.forEach(function (f) {
      var sF = F_S[f] || [], pF = F_P[f] || "";
      clesFiche(f).forEach(function (sIdx) {
        var w = (SW[sIdx] || 0) * (pF.charAt(sF.indexOf(sIdx)) === "1" ? 1.5 : 1);
        if (uwC[sIdx] === undefined || w > uwC[sIdx]) uwC[sIdx] = w;
      });
    });
    detectC().concat(etat.added).forEach(function (sIdx) { if (uwC[sIdx] === undefined) uwC[sIdx] = SW[sIdx] || 0; });
    if (!Object.keys(uwC).length) return null;
    var mobSet = {};
    sources.forEach(function (f) { (F_M[f] || []).forEach(function (x) { mobSet[x] = true; }); });
    var res = [];
    for (var j = 0; j < NF; j++) {
      if (sources.indexOf(j) >= 0) continue;
      var gs = F_S[j], gp = F_P[j], shared = 0, tot = 0;
      for (var k = 0; k < gs.length; k++) {
        var w = (SW[gs[k]] || 0) * (gp.charAt(k) === "1" ? 1.5 : 1);
        tot += w;
        if (uwC[gs[k]] !== undefined) shared += Math.min(uwC[gs[k]], w);
      }
      var base = tot > 0 ? shared / tot : 0;
      /* savoir-etre : bonus affinite (0,02 par soft du domaine, plafonne 0,08) */
      var nbS = 0;
      for (var s2 = 0; s2 < etat.softs.length; s2++) { var so = SOFTS[etat.softs[s2]]; if (so && so.dom && so.dom.indexOf(domLettre(j)) >= 0) nbS++; }
      var score = Math.min(1, base + Math.min(0.08, 0.02 * nbS));
      /* activites non voulues : 0,55 par activite exigeante */
      var nvSet = ficheNonVoulus(j), excl = [];
      for (var e = 0; e < etat.nonVoulus.length; e++) { if (nvSet[etat.nonVoulus[e]]) excl.push(etat.nonVoulus[e]); }
      if (excl.length) score *= Math.pow(0.55, excl.length);
      /* contraintes : 0,75 par contrainte imposee */
      var ctSet = ficheContraintes(j), pv = [];
      for (var c2 = 0; c2 < etat.contraintes.length; c2++) { if (ctSet[etat.contraintes[c2]]) pv.push(etat.contraintes[c2]); }
      if (pv.length) score *= Math.pow(0.75, pv.length);
      /* fusion : savoir-faire x motivation (grille active) sinon x savoir-etre */
      var se = etat.softs.length ? etat.softs.filter(function (si) { return SOFTS[si].dom && SOFTS[si].dom.indexOf(domLettre(j)) >= 0; }).length / etat.softs.length : 0.5;
      var mot = motivGlobal(j);
      var fus = motivActive() ? Math.sqrt(base * (mot === null ? 0.5 : mot)) : Math.sqrt(base * se);
      fus *= Math.pow(0.75, pv.length) * Math.pow(0.55, excl.length);
      /* score triangule : competences + adhesion motivationnelle (repartition reglable via les curseurs) */
      var tri = (mot === null) ? score : score * (1 - pmMot() + pmMot() * mot);
      res.push({ j: j, base: base, score: score, fus: fus, tri: tri, mot: mot, excl: excl, pv: pv, mob: !!mobSet[j] });
    }
    res.sort(function (a, b) { return (motivActive() ? b.tri - a.tri : b.score - a.score); });
    /* metiers dont le bagage couvre 0 % du coeur : pas des recommandations */
    return res.filter(function (o) { return Math.round(o.base * 100) > 0; });
  }
  /* ---- certifications mobilisables (France Competences, certifs-data.js) ---- */
  function certifsMobilisables(j, max) {
    if (typeof window.CERTIFS === "undefined" || !window.CERTIFS) return "";
    var l = window.CERTIFS[String(CODES[j] || "")] || [];
    if (!l.length) return "";
    var nm = NIV_CERT[etat.niveau] || 4;
    var okC = [], autres = [];
    for (var i = 0; i < l.length; i++) {
      var c = l[i];
      if (!c || !c[1]) continue;
      if (c[2] && c[2] <= nm) okC.push(c); else autres.push(c);
    }
    var gardees = okC.concat(autres).slice(0, max || 4), pills = [];
    for (var p2 = 0; p2 < gardees.length; p2++) {
      var c2 = gardees[p2], atteignable = c2[2] && c2[2] <= nm;
      pills.push('<span style="display:inline-block;margin:2px 2px 2px 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;' +
        (atteignable ? "background:#ecfdf5;border:1px solid #86efac;color:#14532d" : "background:var(--chip,#f5f5f4);border:1px solid #d6d3d1;color:var(--muted,#78716c)") +
        '" title="' + (c2[0] === "RS" ? "R\u00e9pertoire sp\u00e9cifique" : "Titre RNCP niveau " + (c2[2] || "?")) + (c2[4] ? " \u00b7 accessible par exp\u00e9rience (VAE)" : "") + '">' +
        esc(c2[1]) + (c2[2] ? " \u00b7 niv. " + c2[2] : "") + (c2[4] ? " \u00b7 VAE" : "") + "</span>");
    }
    return pills.length ? pills.join(" ") : "";
  }
  function chip(label, on, attr, titre) {
    return '<span class="pd-chip' + (on ? " on" : "") + '" ' + attr + ' style="margin:2px;font-size:0.78rem"' + (titre ? ' title="' + esc(titre) + '"' : "") + ">" +
      (on ? "\u2713 " : "\uFF0B ") + esc(label) + "</span>";
  }
  /* tuiles depliables : ouverture en memoire (survit aux re-rendus) */
  var pli = {};
  function pliO(id) { return pli[id] !== false; }
  function tetePli(id, titre, extra) {
    var ap = titre.indexOf(" \u00b7 ");
    var tb = ap > 0 ? '<span style="color:#b91c1c">' + titre.slice(0, ap) + "</span>" + titre.slice(ap) : titre;
    return '<p style="margin:0 0 4px;cursor:pointer" data-pli="' + id + '"><b>' + tb + "</b>" + (extra || "") + ' <span class="muted" style="font-weight:400;font-size:0.75rem">' + (pliO(id) ? "\u25be" : "\u25b8") + "</span></p>" +
      '<div data-plc="' + id + '"' + (pliO(id) ? "" : ' style="display:none"') + ">";
  }
  /* ---- fractal dynamique (canvas anime) : savoir-faire / savoir-etre / fusion 3 cles ---- */
  var vueFrac = "sf", animFrac = null, fracPause = false, fracPts = [], fracZoom = 1, fracT = 0;
  function profilSF() {
    var uwC = {}, sources = etat.retenus.slice();
    if (etat.fiche !== null && sources.indexOf(etat.fiche) < 0) sources.push(etat.fiche);
    sources.forEach(function (f) {
      var sF = F_S[f] || [], pF = F_P[f] || "";
      clesFiche(f).forEach(function (sIdx) {
        var w = (SW[sIdx] || 0) * (pF.charAt(sF.indexOf(sIdx)) === "1" ? 1.5 : 1);
        if (uwC[sIdx] === undefined || w > uwC[sIdx]) uwC[sIdx] = w;
      });
    });
    detectC().concat(etat.added).forEach(function (sIdx) { if (uwC[sIdx] === undefined) uwC[sIdx] = SW[sIdx] || 0; });
    return uwC;
  }
  function softAffinite(j) {
    if (!etat.softs.length) return 0.5;
    var n = 0;
    for (var i = 0; i < etat.softs.length; i++) { var so = SOFTS[etat.softs[i]]; if (so && so.dom && so.dom.indexOf(domLettre(j)) >= 0) n++; }
    return n / etat.softs.length;
  }
  function couv3Cles(j, uwC) {
    /* couverture des 3 (sur 5) competences cles du metier par le profil */
    var cl = clesFiche(j).slice(0, 3), tot = 0, cred = 0;
    cl.forEach(function (sIdx) { var w = SW[sIdx] || 0; tot += w; if (uwC[sIdx] !== undefined) cred += Math.min(uwC[sIdx], w); });
    return tot > 0 ? cred / tot : 0;
  }
  /* dossier resume pour l analyse IA (P26) : sans recit brut ni coordonnees */
  function construireDosIA(res2) {
    return {
      niveau: etat.niveau || null,
      competences_fortes: etat.off.map(function (i) { return LABELS[i]; }).slice(0, 30),
      competences_transverses: etat.added.map(function (i) { return LABELS[i]; }).slice(0, 20),
      savoirs_etre: etat.softs.map(function (si) { return SOFTS[si] ? SOFTS[si].l : ""; }).slice(0, 12),
      activites_non_souhaitees: etat.nonVoulus.map(function (ci) { return NON_VOULUS[ci].l; }),
      contraintes_travail: etat.contraintes.map(function (ci) { return CONTRAINTES[ci].l; }),
      grille_motivationnelle: motivActive() ? etat.motiv.map(function (v, ai) { return { axe: GRILLE_MOTIV[ai].l, score: v }; }) : [],
      top5: (res2 || []).slice(0, 5).map(function (o) { return { code: CODES[o.j], titre: TITLES[o.j], pct: Math.round(o.base * 100), ia: (typeof EXPO_IA !== "undefined" && EXPO_IA && EXPO_IA[CODES[o.j]] !== undefined) ? EXPO_IA[CODES[o.j]] : null }; })
    };
  }
  /* bouton Actualiser : relance l analyse globale du dossier par l IA avec l etat courant */
  function relancerIA() {
    if (!etat.contact || !etat.contact.envoye) return;
    var bA = document.getElementById("rcIAActu");
    if (bA) { bA.disabled = true; bA.textContent = "\u23f3 Analyse en cours\u2026"; }
    fetch("/api/be3-ia-analyse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ consentement: true, dossier: construireDosIA(analyse()) }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.synthese) etat.contact.ia = { synthese: j.synthese, date: etat.contact.envoye };
        sauver(); rendre();
      }).catch(function () { sauver(); rendre(); });
  }
  function ouvrirDetail(j) {
    var anc = document.getElementById("rcDetailFond");
    if (anc && anc.parentNode) anc.parentNode.removeChild(anc);
    var res = analyse() || [], o = null, i;
    for (i = 0; i < res.length; i++) { if (res[i].j === j) { o = res[i]; break; } }
    var uwC = profilSF(), sF = F_S[j] || [], fortes = [];
    for (i = 0; i < sF.length; i++) { if (uwC[sF[i]] !== undefined) fortes.push(sF[i]); }
    var f = document.createElement("div");
    f.id = "rcDetailFond";
    f.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:100;background:rgba(0,0,0,.45);overflow:auto;padding:20px";
    f.innerHTML = '<div id="rcDetailCarte" style="background:var(--panel,#fff);max-width:640px;margin:0 auto;padding:22px;border-radius:12px;font-size:0.85rem;line-height:1.55;box-shadow:0 4px 18px rgba(0,0,0,.2)">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h3 style="margin:0 0 2px;font-size:1.05rem">' + esc(TITLES[j]) + '</h3>' +
      '<p class="muted" style="margin:0;font-size:0.75rem">ROME ' + esc(String(CODES[j])) + ' \u00b7 d\u00e9lai de mobilit\u00e9 professionnelle : ' + (o ? libPass(o) : "n.c.") + '</p></div>' +
      '<button type="button" class="btn ghost" id="rcDetailFermer" style="flex:none">\u00d7 Fermer</button></div>' +
      '<p style="margin:8px 0 0;font-size:0.8rem"><b>Exposition \u00e0 l\u2019IA</b>' + pillIA(j) + (typeof pillRefIA === "function" ? pillRefIA(CODES[j]) : "") +
      ((typeof EXPO_IA !== "undefined" && EXPO_IA && EXPO_IA[CODES[j]] !== undefined) ?
        '<span class="muted" style="font-size:0.72rem"> \u00b7 ' + (EXPO_IA[CODES[j]] >= 80 ? "risque fort de suppression de l\u2019emploi : m\u00e9tier tr\u00e8s expos\u00e9, il peut \u00eatre progressivement supprim\u00e9 par la mont\u00e9e en puissance de l\u2019IA" : (EXPO_IA[CODES[j]] >= 41 ? "m\u00e9tier expos\u00e9 : \u00e0 peser dans votre projet de reconversion" : "m\u00e9tier peu expos\u00e9 \u00e0 ce jour")) + ' (\u00e9tude Microsoft Research, d\u00e9cembre 2026 : ' + EXPO_IA[CODES[j]] + ' % des t\u00e2ches d\u00e9j\u00e0 automatisables)</span>' :
        '<span class="muted" style="font-size:0.72rem"> \u00b7 aucune donn\u00e9e fiable publi\u00e9e pour ce m\u00e9tier : sans score, aucune pastille (on n\u2019invente rien)</span>') + '</p>' +
      '<p style="margin:10px 0 2px;font-size:0.8rem"><b>Comp\u00e9tences fortes d\u00e9tect\u00e9es correspondant \u00e0 ce m\u00e9tier</b></p>' +
      (fortes.length ? fortes.map(function (s) { return '<span style="display:inline-block;margin:2px 2px 2px 0;padding:2px 8px;border-radius:10px;font-size:0.72rem;background:#ecfdf5;border:1px solid #86efac;color:#14532d">' + esc(LABELS[s]) + '</span>'; }).join("") :
        '<p class="muted" style="margin:2px 0;font-size:0.78rem">Aucune comp\u00e9tence d\u00e9tect\u00e9e ne correspond encore \u00e0 ce m\u00e9tier : enrichissez votre parcours (\u00e9tape 1) avec des verbes d\u2019action pr\u00e9cis.</p>') +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">' +
      '<div style="flex:1 1 240px;min-width:200px"><span class="muted" style="font-size:0.72rem">\ud83c\udfc5 certifications mobilisables (France Comp\u00e9tences)</span><br>' +
      (certifsMobilisables(j, 4) || '<span class="muted" style="font-size:0.7rem">aucune identifi\u00e9e pour ce m\u00e9tier</span>') + '</div>' +
      '<div style="flex:1 1 240px;min-width:200px"><span class="muted" style="font-size:0.72rem">\ud83c\udf93 formation compl\u00e9mentaire \u00e0 pr\u00e9voir</span><br>' +
      (aFormer(j, 3) || '<span class="muted" style="font-size:0.7rem">rien \u00e0 signaler : votre profil couvre d\u00e9j\u00e0 les comp\u00e9tences cl\u00e9s</span>') + '</div></div>' +
      '<p style="margin:10px 0 0;font-size:0.8rem"><b>\ud83d\udcb0 Salaire</b> <span class="muted">\u00b7 fourchette net mensuel temps plein : <b>' + salF(j).min.toLocaleString("fr-FR") + ' \u20ac \u00e0 ' + salF(j).max.toLocaleString("fr-FR") + ' \u20ac / mois</b> \u00b7 souvent observ\u00e9 : ' + salF(j).mid.toLocaleString("fr-FR") + ' \u20ac (estimation par domaine ROME, hors agglom\u00e9ration parisienne ; le salaire r\u00e9el d\u00e9pend de l\u2019entreprise, de la convention collective et de l\u2019exp\u00e9rience)</span></p>' +
      '<div style="margin-top:10px">' + lienRome(j) + '</div></div>';
    document.body.appendChild(f);
    var bf = document.getElementById("rcDetailFermer");
    if (bf) bf.addEventListener("click", function () { if (f.parentNode) f.parentNode.removeChild(f); });
    f.addEventListener("click", function (e) { if (e.target === f && f.parentNode) f.parentNode.removeChild(f); });
  }
  /* fractal en pleine page : meme dessin, canvas agrandi, meme interactions (survol + clic detail) */
  /* zoom du fractal : facteur 0,5 a 3 ; dessin recadre autour du centre, les points gardent leur taille */
  function majZoomFrac(d, cv, res) {
    fracZoom = Math.max(0.5, Math.min(3, Math.round((fracZoom + d) * 100) / 100));
    var v = document.getElementById("rcFracZoomV");
    if (v) v.textContent = Math.round(fracZoom * 100) + " %";
    var vi = document.getElementById("rcFracZoomVi");
    if (vi) vi.textContent = Math.round(fracZoom * 100) + " %";
    if (fracPause && cv && cv.getContext && res) dessinerFractal(cv, res.slice(0, 8), fracT);
  }
  var animFracP = null;
  function fermerFracPlein(res) {
    var f = document.getElementById("rcFracPlein");
    if (animFracP) { cancelAnimationFrame(animFracP); animFracP = null; }
    if (f && f.parentNode) f.parentNode.removeChild(f);
    if (!fracPause && document.getElementById("rcFractal")) lancerFractal(res ? res : analyse());
  }
  function ouvrirFracPlein(res) {
    var anc = document.getElementById("rcFracPlein");
    if (anc && anc.parentNode) anc.parentNode.removeChild(anc);
    if (animFrac) { cancelAnimationFrame(animFrac); animFrac = null; }
    var W = Math.max(680, Math.min(1400, window.innerWidth - 48));
    var H = Math.max(380, Math.min(Math.round(W * 0.72), window.innerHeight - 150));
    var f = document.createElement("div");
    f.id = "rcFracPlein";
    f.style.cssText = "position:fixed;top:0;left:0;right:0;bottom:0;z-index:90;background:rgba(15,12,9,.96);overflow:auto;padding:16px";
    f.innerHTML = '<div style="max-width:1420px;margin:0 auto;color:#f5f5f4">' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:8px">' +
      '<b style="font-size:0.9rem;margin-right:4px">Fractal de votre profil</b>' +
      '<button type="button" class="btn ghost" data-rcfracp="sf" style="font-size:0.75rem">Savoir-faire</button>' +
      '<button type="button" class="btn ghost" data-rcfracp="se" style="font-size:0.75rem">Savoirs-\u00eatre</button>' +
      '<button type="button" class="btn ghost" data-rcfracp="fu" style="font-size:0.75rem">Fusion (3/5 comp\u00e9tences cl\u00e9s)</button>' +
      '<button type="button" class="btn ghost" id="rcFracPauseP" style="font-size:0.75rem">\u23f8 Pause</button>' +
      '<button type="button" class="btn ghost" id="rcFracZoomM" style="font-size:0.75rem">\u2212</button>' +
      '<span id="rcFracZoomV" style="font-size:0.75rem;min-width:44px;text-align:center">100 %</span>' +
      '<button type="button" class="btn ghost" id="rcFracZoomP" style="font-size:0.75rem">+</button>' +
      '<button type="button" class="btn ghost" id="rcFracZoomR" style="font-size:0.75rem">\u27f2 R\u00e9init.</button>' +
      '<button type="button" class="btn ghost" id="rcFracFermerP" style="font-size:0.75rem">\u00d7 Quitter</button></div>' +
      '<div style="position:relative">' +
      '<canvas id="rcFractalP" width="' + W + '" height="' + H + '" style="width:100%;height:auto;background:#fff;border-radius:8px;display:block"></canvas>' +
      '<div id="rcFracTipP" style="display:none;position:absolute;z-index:20;max-width:240px;padding:8px 10px;background:var(--panel,#fff);border:1px solid var(--border,#d6d3d1);border-radius:8px;font-size:0.75rem;line-height:1.45;color:#171717;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.15)"></div></div>' +
      '<p class="muted" style="margin:8px 0 0;font-size:0.78rem;color:#d6d3d1">Survolez un point : fen\u00eatre coup d\u2019\u0153il ; cliquez : d\u00e9tail du m\u00e9tier. \u00c9chap ou \u00d7 Quitter pour revenir.</p></div>';
    document.body.appendChild(f);
    var cvP = document.getElementById("rcFractalP");
    var tipP = document.getElementById("rcFracTipP");
    var boucleP = function (t) {
      dessinerFractal(cvP, res.slice(0, 8), t);
      if (fracPause) { animFracP = null; return; }
      animFracP = requestAnimationFrame(boucleP);
    };
    if (cvP && cvP.getContext) animFracP = requestAnimationFrame(boucleP);
    /* vues : memes couleurs actives que le panneau */
    var vbP = f.querySelectorAll("[data-rcfracp]");
    for (var v0 = 0; v0 < vbP.length; v0++) (function (b) {
      if (b.getAttribute("data-rcfracp") === vueFrac) b.style.borderColor = "#b45309";
      b.addEventListener("click", function () {
        vueFrac = b.getAttribute("data-rcfracp");
        for (var z = 0; z < vbP.length; z++) vbP[z].style.borderColor = (vbP[z].getAttribute("data-rcfracp") === vueFrac) ? "#b45309" : "";
        if (animFracP) { cancelAnimationFrame(animFracP); animFracP = null; }
        if (cvP && cvP.getContext) animFracP = requestAnimationFrame(boucleP);
      });
    })(vbP[v0]);
    var bPaP = document.getElementById("rcFracPauseP");
    if (bPaP) bPaP.addEventListener("click", function () {
      fracPause = !fracPause;
      bPaP.textContent = fracPause ? "\u25b6 Reprendre" : "\u23f8 Pause";
      if (!fracPause && !animFracP && cvP && cvP.getContext) animFracP = requestAnimationFrame(boucleP);
    });
    /* zoom : boutons + molette (facteur 0,5 a 3) */
    var bZM = document.getElementById("rcFracZoomM");
    var bZP = document.getElementById("rcFracZoomP");
    var bZR = document.getElementById("rcFracZoomR");
    if (bZM) bZM.addEventListener("click", function () { majZoomFrac(-0.15, cvP, res); });
    if (bZP) bZP.addEventListener("click", function () { majZoomFrac(0.15, cvP, res); });
    if (bZR) bZR.addEventListener("click", function () { fracZoom = 1; majZoomFrac(0, cvP, res); });
    if (cvP) cvP.addEventListener("wheel", function (e) { e.preventDefault(); majZoomFrac(e.deltaY < 0 ? 0.15 : -0.15, cvP, res); }, { passive: false });
    var bFeP = document.getElementById("rcFracFermerP");
    if (bFeP) bFeP.addEventListener("click", function () { fermerFracPlein(res); });
    f.addEventListener("click", function (e) { if (e.target === f) fermerFracPlein(res); });
    var ech = function (e) { if (e.keyCode === 27) { fermerFracPlein(res); document.removeEventListener("keydown", ech); } };
    document.addEventListener("keydown", ech);
    /* survol + clic : meme logique que le panneau, sur le canvas agrandi */
    function presPoint(ev) {
      var i, d, dm = 26 * 26, r = cvP.getBoundingClientRect();
      var kx = (ev.clientX - r.left) * (cvP.width / r.width);
      var ky = (ev.clientY - r.top) * (cvP.height / r.height);
      for (i = 0; i < fracPts.length; i++) {
        d = (fracPts[i].x - kx) * (fracPts[i].x - kx) + (fracPts[i].y - ky) * (fracPts[i].y - ky);
        if (d < dm) { dm = d; return { p: i, r: r }; }
      }
      return null;
    }
    if (cvP) {
      cvP.addEventListener("mousemove", function (ev) {
        var h = presPoint(ev);
        if (!h) { if (tipP) tipP.style.display = "none"; cvP.style.cursor = "default"; return; }
        cvP.style.cursor = "pointer";
        if (tipP) {
          tipP.innerHTML = "<b>" + esc(TITLES[fracPts[h.p].j]) + "</b><br>d\u00e9lai de mobilit\u00e9 : " + libPass(fracPts[h.p].r) + " \u00b7 cliquez pour le d\u00e9tail";
          tipP.style.display = "block";
          var px = ev.clientX - h.r.left + 14, py = ev.clientY - h.r.top + 14;
          if (px > h.r.width - 250) px = px - 280;
          if (py > h.r.height - 90) py = Math.max(4, py - 100);
          tipP.style.left = px + "px"; tipP.style.top = py + "px";
        }
      });
      cvP.addEventListener("mouseleave", function () { if (tipP) tipP.style.display = "none"; });
      cvP.addEventListener("click", function (ev) {
        var h = presPoint(ev);
        if (h) ouvrirDetail(fracPts[h.p].j);
      });
    }
  }
  function fracHTML() {
    return '<div style="margin-top:10px;border:1px solid #d6d3d1;border-radius:12px;padding:10px">' +
      '<p style="margin:0 0 6px;font-size:0.85rem"><b>Fractal de votre profil</b> <span class="muted" style="font-size:0.75rem">\u00b7 en mouvement : survolez un point, cliquez pour le d\u00e9tail du m\u00e9tier</span></p>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">' +
      '<button type="button" class="btn ghost" data-rcfrac="sf" style="font-size:0.75rem">Savoir-faire</button>' +
      '<button type="button" class="btn ghost" data-rcfrac="se" style="font-size:0.75rem">Savoirs-\u00eatre</button>' +
      '<button type="button" class="btn ghost" data-rcfrac="fu" style="font-size:0.75rem">Fusion (3/5 comp\u00e9tences cl\u00e9s)</button>' +
      '<button type="button" class="btn ghost" id="rcFracPause" style="font-size:0.75rem">\u23f8 Pause</button>' +
      '<button type="button" class="btn ghost" id="rcFracFull" style="font-size:0.75rem">\u26f6 Plein \u00e9cran</button>' +
      '<button type="button" class="btn ghost" id="rcFracZoomMi" style="font-size:0.75rem">\u2212</button>' +
      '<span id="rcFracZoomVi" style="font-size:0.75rem;min-width:44px;text-align:center">100 %</span>' +
      '<button type="button" class="btn ghost" id="rcFracZoomPi" style="font-size:0.75rem">+</button></div>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:4px 0 8px;font-size:0.78rem">' +
      '<label>Comp\u00e9tences <input type="range" min="0" max="100" step="5" value="' + ((typeof etat.poidsC === "number") ? etat.poidsC : 65) + '" data-rcpo="c" style="vertical-align:middle;width:130px"> <b data-rcpon="c">' + ((typeof etat.poidsC === "number") ? etat.poidsC : 65) + ' %</b></label>' +
      '<label>Motivation <input type="range" min="0" max="100" step="5" value="' + ((typeof etat.poidsM === "number") ? etat.poidsM : 35) + '" data-rcpo="m" style="vertical-align:middle;width:130px"> <b data-rcpon="m">' + ((typeof etat.poidsM === "number") ? etat.poidsM : 35) + ' %</b></label>' +
      '<button type="button" class="btn ghost" id="rcIAActu" style="font-size:0.72rem" title="Relance l\u2019analyse globale de votre dossier par l\u2019IA Be#apps avec vos r\u00e9glages et r\u00e9ponses actuels">\ud83d\udd04 Actualiser</button>' +
      '<span class="muted" style="font-size:0.72rem">faites glisser : le fractal se recalcule en direct (la motivation p\u00e8se si la grille de l\u2019\u00e9tape 5 est renseign\u00e9e) ; \u00ab Actualiser \u00bb relance l\u2019analyse IA avec ces r\u00e9glages</span></div>' +
      '<div style="position:relative">' +
      '<canvas id="rcFractal" width="680" height="380" style="width:100%;height:auto;background:var(--fond,#fff);border-radius:8px;display:block"></canvas>' +
      '<div id="rcFracTip" style="display:none;position:absolute;z-index:20;max-width:240px;padding:8px 10px;background:var(--panel,#fff);border:1px solid var(--border,#d6d3d1);border-radius:8px;font-size:0.75rem;line-height:1.45;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.15)"></div></div>' +
      '<p class="muted" style="margin:8px 0 0;font-size:0.78rem;line-height:1.6" id="rcFracNote"></p></div>';
  }
  function dessinerFractal(cv, res, t) {
    fracT = t;
    var ctx = cv.getContext("2d"), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
    ctx.clearRect(0, 0, W, H);
    var uwC = profilSF();
    var n = res.length, rot = t * 0.00025, i;
    /* rayons et scores selon la vue */
    var sc = [], maxS = 0.0001;
    for (i = 0; i < n; i++) {
      var v = vueFrac === "sf" ? res[i].base : (vueFrac === "se" ? softAffinite(res[i].j) : Math.sqrt(couv3Cles(res[i].j, uwC) * softAffinite(res[i].j)));
      sc.push(v); if (v > maxS) maxS = v;
    }
    var pts = [];
    for (i = 0; i < n; i++) {
      var ang = (i / n) * 2 * Math.PI - Math.PI / 2 + rot + 0.12 * Math.sin(t * 0.0006 + i);
      var R = (105 + 115 * (sc[i] / maxS) + 6 * Math.sin(t * 0.0012 + i * 1.7)) * fracZoom;
      pts.push({ j: res[i].j, x: cx + R * Math.cos(ang), y: cy + R * 0.82 * Math.sin(ang), s: sc[i] / maxS, r: res[i] });
    }
    var fond = cv.getContext ? getComputedStyle(cv).backgroundColor : "#fff";
    fracPts = pts;
    /* savoirs-etre : anneau interne vibrant (vues se et fu) */
    if (vueFrac !== "sf" && etat.softs.length) {
      for (i = 0; i < etat.softs.length; i++) {
        var so = SOFTS[etat.softs[i]];
        var aS = (i / etat.softs.length) * 2 * Math.PI - Math.PI / 2 - rot * 1.6;
        var rS = (62 + 5 * Math.sin(t * 0.0018 + i * 2.1)) * fracZoom;
        var sx = cx + rS * Math.cos(aS), sy = cy + rS * Math.sin(aS);
        for (var p = 0; p < pts.length; p++) {
          if (so.dom && so.dom.indexOf(domLettre(pts[p].j)) >= 0) {
            ctx.strokeStyle = "rgba(124,58,237,0.30)"; ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(pts[p].x, pts[p].y); ctx.stroke();
          }
        }
        var pul = 6 + 1.6 * Math.sin(t * 0.002 + i);
        ctx.fillStyle = "rgba(124,58,237,0.85)";
        ctx.beginPath(); ctx.arc(sx, sy, pul, 0, 7); ctx.fill();
        ctx.fillStyle = "#7c3aed"; ctx.font = "600 8px sans-serif"; ctx.textAlign = "center";
        var mots = so.l.split(" ");
        ctx.fillText(mots.slice(-2).join(" "), sx, sy - pul - 4);
      }
    }
    /* branches metiers : epaissies par le score de la vue */
    for (i = 0; i < pts.length; i++) {
      var c = vueFrac === "se" ? "#7c3aed" : (vueFrac === "fu" && pts[i].s >= 0.6 ? "#0d9488" : coulDom(pts[i].j));
      ctx.strokeStyle = c; ctx.globalAlpha = 0.35 + 0.5 * pts[i].s; ctx.lineWidth = 1 + 5 * pts[i].s;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      ctx.globalAlpha = 1;
      var no = 8 + 3 * pts[i].s + 1.2 * Math.sin(t * 0.0015 + i);
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, no, 0, 7); ctx.fill();
      ctx.fillStyle = fond || "#fff";
      ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, no * 0.45, 0, 7); ctx.fill();
      /* satellites : competences cles du metier (3 en fusion, 5 en savoir-faire) */
      var cl = clesFiche(pts[i].j).slice(0, vueFrac === "fu" ? 3 : 5);
      for (var k = 0; k < cl.length; k++) {
        var aK = (k / Math.max(1, cl.length)) * 2 * Math.PI + t * 0.0009 + i;
        var kx = pts[i].x + 20 * fracZoom * Math.cos(aK), ky = pts[i].y + 20 * fracZoom * Math.sin(aK);
        var dedans = uwC[cl[k]] !== undefined;
        ctx.fillStyle = dedans ? c : "rgba(120,113,108,0.55)";
        ctx.beginPath(); ctx.arc(kx, ky, dedans ? 3.4 : 2.2, 0, 7); ctx.fill();
      }
      /* etiquette metier */
      ctx.fillStyle = c; ctx.font = "600 9.5px sans-serif";
      var nom = TITLES[pts[i].j];
      ctx.fillText(nom.length > 26 ? nom.slice(0, 25) + "\u2026" : nom, pts[i].x, pts[i].y + no + 12);
    }
    /* centre Vous */
    var pulC = 26 + 2.5 * Math.sin(t * 0.0016);
    ctx.fillStyle = "rgba(23,23,23,0.10)";
    ctx.beginPath(); ctx.arc(cx, cy, pulC + 8, 0, 7); ctx.fill();
    ctx.fillStyle = "#171717";
    ctx.beginPath(); ctx.arc(cx, cy, pulC, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 10px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("Vous", cx, cy + 3);
  }
  function lancerFractal(res) {
    if (animFrac) { cancelAnimationFrame(animFrac); animFrac = null; }
    var cv = document.getElementById("rcFractal");
    if (!cv || !cv.getContext) return;
    var notes = {
      sf: "Vue savoir-faire : branches \u00e9paissies par la couverture de votre bagage, points pleins = comp\u00e9tences cl\u00e9s du m\u00e9tier d\u00e9j\u00e0 dans votre profil (5 cl\u00e9s par m\u00e9tier).",
      se: "Vue savoirs-\u00eatre : vos savoirs-\u00eatre en anneau violet, reli\u00e9s aux m\u00e9tiers dont le domaine leur est affine ; branche \u00e9paisse = forte affinit\u00e9.",
      fu: "Vue fusion : chaque m\u00e9tier est mesur\u00e9 sur ses 3 (sur 5) comp\u00e9tences cl\u00e9s couvertes combin\u00e9es \u00e0 l\u2019affinit\u00e9 de vos savoirs-\u00eatre (\u221a(couverture \u00d7 affinit\u00e9)) ; sarcelle = concordance \u2265 60 % du meilleur."
    };
    var nt = document.getElementById("rcFracNote");
    if (nt) nt.textContent = notes[vueFrac] || "";
    var boucle = function (t) {
      dessinerFractal(cv, res.slice(0, 8), t);
      if (fracPause) { animFrac = null; return; }
      animFrac = requestAnimationFrame(boucle);
    };
    animFrac = requestAnimationFrame(boucle);
  }
  /* ---- rendu ---- */
  /* libelle dynamique du critere de classement (mis a jour par les curseurs) */
  function classeParTxt() {
    return (motivActive() ? "adh\u00e9sion motivationnelle (" + Math.round((1 - pmMot()) * 100) + " % comp\u00e9tences / " + Math.round(pmMot() * 100) + " % motivation)" : "proximit\u00e9 de comp\u00e9tences");
  }
  /* cartes des metiers recommandes : isolees de rendre() pour la maj temps reel des curseurs */
  function metiersCartes(res) {
    var metB = [];
    (res || []).slice(0, 5).forEach(function (o) {
        metB.push('<div style="flex:0 0 calc(50% - 5px);min-width:280px;box-sizing:border-box">' + '<button type="button" class="btn ghost" data-rcmetier="' + o.j + '" style="display:block;width:100%;text-align:left;margin-top:8px;padding:10px 12px;line-height:1.45;background:#fff">' +
          '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + coulDom(o.j) + '"></span> <b>' + esc(TITLES[o.j]) + "</b>" + (o.mob ? " \u2605 mobilit\u00e9 ROME" : "") +
          (Math.round(o.base * 100) > 0 ? ' <span class="muted">\u00b7 votre bagage couvre ' + Math.round(o.base * 100) + " % du c\u0153ur du m\u00e9tier</span>" : '') + pillIA(o.j) + (typeof pillRefIA === "function" ? pillRefIA(CODES[o.j]) : "") + pillPass(o) + "</button>" +
          '<div style="padding:4px 8px 10px;line-height:1.7">' + pillMotiv(o.j) +
          (o.pv.length ? ' <span style="display:inline-block;margin:2px 0 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:#fef3c7;color:#92400e" title="Contrainte de travail impos\u00e9e malgr\u00e9 votre choix : score r\u00e9duit d\u2019un quart par contrainte (jamais interdit)">\u26a0 ' + o.pv.slice(0, 2).map(function (ci) { return esc(CONTRAINTES[ci].l); }).join(" \u00b7 ") + (o.pv.length > 2 ? " +" + (o.pv.length - 2) : "") + "</span>" : "") +
          (o.excl.length ? ' <span style="display:inline-block;margin:2px 0 0;padding:2px 8px;border-radius:10px;font-size:0.7rem;background:var(--chip,#f5f5f4);color:var(--muted,#78716c)" title="Activit\u00e9 que vous ne voulez plus faire : fortement repouss\u00e9e dans le classement">\u2717 ' + o.excl.map(function (ci) { return esc(NON_VOULUS[ci].l); }).join(" \u00b7 ") + "</span>" : "") +
          (function () { var cP = certifsMobilisables(o.j, 4), fP = aFormer(o.j, 3); return '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px">' + '<div style="flex:1 1 240px;min-width:200px"><span class="muted" style="font-size:0.72rem">\ud83c\udfc5 certifications mobilisables (France Comp\u00e9tences)</span><br>' + (cP || '<span class="muted" style="font-size:0.7rem">aucune identifi\u00e9e pour ce m\u00e9tier</span>') + '</div>' + '<div style="flex:1 1 240px;min-width:200px"><span class="muted" style="font-size:0.72rem">\ud83c\udf93 formation compl\u00e9mentaire \u00e0 pr\u00e9voir</span><br>' + (fP || '<span class="muted" style="font-size:0.7rem">rien \u00e0 signaler : votre profil couvre d\u00e9j\u00e0 les comp\u00e9tences cl\u00e9s</span>') + '</div></div>'; })() + '<div style="margin-top:2px">' + lienRome(o.j) + "</div></div></div>");
    });
    return metB.join("");
  }
  /* clic carte metier : preremplit le poste vise (utilise par rendre et les curseurs) */
  function lierMetiers(root) {
    var ms = root.querySelectorAll("[data-rcmetier]");
    for (var i9 = 0; i9 < ms.length; i9++) (function (c) {
      c.addEventListener("click", function () {
        var j = parseInt(c.getAttribute("data-rcmetier"), 10);
        var inpC = document.getElementById("candMetier");
        if (inpC) { inpC.value = TITLES[j]; inpC.focus(); }
        if (inpC && inpC.scrollIntoView) inpC.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    })(ms[i9]);
  }
  function rendre() {
    preRemplirTrans();
    var det = analyserTexte((etat.texteC + " " + etat.texteL).trim());
    var h = "";
    /* 0 - recherche metier ou code ROME + metiers principaux (jusqu'a 5) + tout effacer */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:8px">' +
      '<p style="margin:0 0 4px"><b>Vos m\u00e9tiers principaux</b> <span class="muted" style="font-weight:400;font-size:0.72rem">jusqu\u2019\u00e0 5</span></p>' +
      '<div style="position:relative"><input id="rcRech" placeholder="Tapez un m\u00e9tier ou un code ROME (ex. K1304)\u2026" autocomplete="off" style="width:100%;padding:8px 10px;border:1px solid var(--bord,#ddd);border-radius:8px;font-size:0.85rem">' +
      '<div id="rcDd" style="display:none;position:absolute;z-index:30;left:0;right:0;top:100%;background:var(--fond,#fff);border:1px solid #d6d3d1;border-radius:8px;max-height:260px;overflow:auto;box-shadow:0 8px 20px rgba(0,0,0,0.12)"></div></div>';
    if (etat.retenus.length) {
      h += '<div style="margin-top:6px">' + etat.retenus.map(function (j) {
        return '<span class="pd-chip on" data-rcret="' + j + '" style="margin:2px;font-size:0.78rem;cursor:pointer">\u2713 ' + esc(TITLES[j]) + ' <b style="color:var(--accent)">\u00d7</b></span>';
      }).join("") + '</div><p class="muted" style="margin:4px 0 0;font-size:0.75rem">M\u00e9tiers principaux (' + etat.retenus.length + '/5) \u00b7 \u00d7 pour retirer \u00b7 votre profil cumule les 5 comp\u00e9tences cl\u00e9s de chacun.</p>';
    } else {
      h += '<p class="muted" style="margin:4px 0 0;font-size:0.75rem">Aucun m\u00e9tier principal : tapez un m\u00e9tier dans la recherche puis cliquez-le (jusqu\u2019\u00e0 5).</p>';
    }
    h += '<button type="button" class="btn ghost" id="rcRaz" style="margin-top:6px" title="Efface tout votre questionnaire et repart de z\u00e9ro">🗑 Tout effacer</button></div>';
    /* 1 - Ce que je suis */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:8px">' +
      tetePli("t1", "1 \u00b7 Ce que je suis") +
      '<p class="muted" style="margin:0 0 8px;font-size:0.8rem">Racontez ce que vous avez fait : l\u2019analyse reconna\u00eet automatiquement les savoir-faire du r\u00e9f\u00e9rentiel ROME, les ajoute \u00e0 votre profil et propose les m\u00e9tiers les plus probables. Cliquez une comp\u00e9tence d\u00e9tect\u00e9e pour l\u2019\u00e9carter.</p>' +
      '<textarea id="rcTexteC" placeholder="Racontez ce que vous avez fait : vos missions, vos habitudes de travail, ce que vous savez faire\u2026">' + esc(etat.texteC) + "</textarea>" +
      '<p class="muted" style="margin:8px 0 4px;font-size:0.8rem">Vos loisirs, sports, engagements associatifs, projets personnels : pratiqu\u00e9s s\u00e9rieusement, ils r\u00e9v\u00e8lent des comp\u00e9tences professionnelles r\u00e9elles et nourrissent aussi vos savoirs-\u00eatre. Certaines certifications RNCP/RS sont accessibles par exp\u00e9rience (VAE), sans dipl\u00f4me pr\u00e9alable.</p>' +
      '<textarea id="rcTexteL" placeholder="Ex. : tr\u00e9sorerie d\u2019une association sportive (budget annuel 40 000 \u20ac), photographie animali\u00e8re publi\u00e9e en ligne, r\u00e9novation de deux logements\u2026" style="min-height:70px">' + esc(etat.texteL) + "</textarea>";
    if (det.length) {
      h += '<div style="margin-top:8px">' + det.map(function (d) {
        var garde = etat.detExcl.indexOf(d.i) < 0;
        return chip(LABELS[d.i] + " (\u00d7" + (SW[d.i] || 0) + ")", garde, 'data-detc="' + d.i + '"');
      }).join("") + "</div>";
      /* metiers suggerees par analyse du parcours (meme logique que suggestionsRef) */
      var detOk = det.map(function (d) { return d.i; }).filter(function (i) { return etat.detExcl.indexOf(i) < 0; });
      if (detOk.length) {
        var reqTot = 0; detOk.forEach(function (i) { reqTot += SW[i] || 0; });
        if (reqTot > 0) {
          var out = [];
          for (var j2 = 0; j2 < NF; j2++) {
            var credit = 0;
            for (var r2 = 0; r2 < detOk.length; r2++) credit += (SW[detOk[r2]] || 0) * couvertureReq(detOk[r2], j2);
            out.push({ j: j2, score: credit / reqTot });
          }
          out.sort(function (a, b) { return b.score - a.score; });
          h += '<p class="muted" style="margin:8px 0 0;font-size:0.8rem">M\u00e9tier(s) identifi\u00e9(s) par l\u2019analyse de votre parcours :</p><div>' +
            out.slice(0, 4).map(function (x) {
              var retenu = etat.fiche === x.j;
              return chip("🎯 " + TITLES[x.j] + " " + Math.round(x.score * 100) + " %" + (retenu ? " \u2713 retenu" : ""), retenu, 'data-valide="' + x.j + '"');
            }).join("") + "</div>";
        }
      }
    } else if ((etat.texteC + " " + etat.texteL).trim().length >= 4) {
      h += '<p class="muted" style="margin-top:8px;font-size:0.8rem">Aucun savoir-faire reconnu : essayez des verbes d\u2019action (g\u00e9rer, diagnostiquer, accueillir, contr\u00f4ler\u2026).</p>';
    }
    h += "</div></div>";
    /* 2 - Ce que je sais faire */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      tetePli("t2", "2 \u00b7 Ce que je sais faire", (etat.fiche !== null ? ' <span class="muted" style="font-weight:400;font-size:0.78rem">\u00b0 d\u2019apr\u00e8s <b>' + esc(TITLES[etat.fiche]) + "</b> (" + esc(String(CODES[etat.fiche])) + ")</span>" : ""));
    var prof = {};
    var srcsF = etat.retenus.slice();
    if (etat.fiche !== null && srcsF.indexOf(etat.fiche) < 0) srcsF.push(etat.fiche);
    srcsF.forEach(function (f) { clesFiche(f).forEach(function (sIdx) { if (prof[sIdx] === undefined) prof[sIdx] = SW[sIdx] || 0; }); });
    detectC().concat(etat.added).forEach(function (sIdx) { if (prof[sIdx] === undefined) prof[sIdx] = SW[sIdx] || 0; });
    var items = Object.keys(prof).map(function (k) { return { sIdx: parseInt(k, 10), w: prof[k] }; }).sort(function (a, b) { return b.w - a.w; })
      .filter(function (o) { return (SW[o.sIdx] || 0) === 100; });
    if (items.length) {
      h += '<p class="muted" style="margin:0 0 6px;font-size:0.8rem">Voici ressorties de votre parcours vos <b>comp\u00e9tences fortes \u00d7100</b> : les savoir-faire les plus discriminants du r\u00e9f\u00e9rentiel (rares : peu de m\u00e9tiers les exigent, elles rendent votre profil sp\u00e9cifique). D\u00e9cochez celles que vous ne ma\u00eetrisez pas : elles sortent du profil sans \u00eatre perdues.</p>';
      var vue = items.slice(0, 12);
      vue.forEach(function (o) {
        h += '<div style="display:flex;gap:6px;align-items:center;padding:2px 0"><input type="checkbox" data-off="' + o.sIdx + '"' + (etat.off.indexOf(o.sIdx) < 0 ? " checked" : '') + ' id="rco-' + o.sIdx + '"><label for="rco-' + o.sIdx + '" style="font-size:0.82rem">' + esc(LABELS[o.sIdx]) + ' <span class="muted" style="font-size:0.66rem" title="Poids discriminant maximal du r\u00e9f\u00e9rentiel ROME">\u00d7100</span></label></div>';
      });
      h += '<p class="muted" style="margin:6px 0 0;font-size:0.75rem">Profil ma\u00eetris\u00e9 : <b>' + items.filter(function (o) { return etat.off.indexOf(o.sIdx) < 0; }).length + "</b> comp\u00e9tence(s) forte(s) \u00d7100 retenue(s).</p>";
    } else {
      h += '<p class="muted" style="margin:0;font-size:0.8rem">Aucune comp\u00e9tence forte \u00d7100 n\u2019est ressortie pour l\u2019instant. Enrichissez votre parcours \u00e0 l\u2019\u00e9tape 1 avec des verbes d\u2019action pr\u00e9cis, ou retenez un m\u00e9tier principal ci-dessus : les autres comp\u00e9tences d\u00e9tect\u00e9es continuent de compter dans l\u2019analyse, seule cette tuile n\u2019affiche que les savoir-faire \u00d7100.</p>';
    }
    h += "</div></div>";
    /* 3 - savoirs-etre (remontes ici, avant les transverses) */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      tetePli("t3", "3 \u00b7 Mes savoir-\u00eatre", ' <span class="muted" style="font-weight:400;font-size:0.72rem">5 maximum</span>') + "<div>";
    SOFTS.forEach(function (s, si) { h += chip(s.l, etat.softs.indexOf(si) >= 0, 'data-rcs="' + si + '"'); });
    h += "</div></div></div>";
    /* 4 - competences transverses */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      tetePli("t4", "4 \u00b7 Mes comp\u00e9tences transverses", ' <span class="muted" style="font-weight:400;font-size:0.72rem">pr\u00e9remplies d\u2019apr\u00e8s votre fiche m\u00e9tier ROME</span>');
    var tr = transversesFiche(10);
    var fRefT = etat.fiche !== null ? etat.fiche : (etat.retenus.length ? etat.retenus[0] : null);
    if (fRefT === null) {
      h += '<p class="muted" style="margin:0;font-size:0.8rem">Retenez d\u2019abord un m\u00e9tier principal (recherche en haut) ou validez un m\u00e9tier \u00e0 l\u2019\u00e9tape 1 : les transverses se pr\u00e9remplissent d\u2019apr\u00e8s sa fiche ROME et son domaine.</p>';
    } else if (tr.length) {
      h += '<p class="muted" style="margin:0 0 6px;font-size:0.8rem">Les comp\u00e9tences transverses sont des savoir-faire rares (peu fr\u00e9quents dans le r\u00e9f\u00e9rentiel : elles rendent votre profil discriminant). Celles-ci sont fr\u00e9quentes chez les m\u00e9tiers du m\u00eame domaine ROME : cochez celles que vous ma\u00eetrisez, elles comptent dans votre profil au m\u00eame titre que vos savoir-faire de m\u00e9tier.</p><div>' +
        tr.map(function (o) { return chip(LABELS[o.i] + " (\u00d7" + (SW[o.i] || 0) + ")", etat.added.indexOf(o.i) >= 0, 'data-add="' + o.i + '"'); }).join("") + "</div>";
    } else {
      h += '<p class="muted" style="margin:0;font-size:0.8rem">Aucune transverse propos\u00e9e pour ce m\u00e9tier : les rares comp\u00e9tences du domaine sont d\u00e9j\u00e0 dans votre profil.</p>';
    }
    h += "</div></div>";
    /* 5 - grille motivationnelle */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      tetePli("t5", "5 \u00b7 Ce qui me motive", ' <span class="muted" style="font-weight:400;font-size:0.72rem">grille motivationnelle</span>') +
      '<p class="muted" style="margin:0 0 8px;font-size:0.8rem">Chaque axe se lit comme une fl\u00e8che (\u00ab ce qui vous nourrit \u00bb), jamais comme un trait de personnalit\u00e9. Positionnez-vous de \u2717\u2717 (repoussoir assum\u00e9) \u00e0 \u2713\u2713 (moteur) : la croix rouge vous oriente aussi, elle \u00e9carte les m\u00e9tiers qui portent ce que vous ne voulez plus.</p>';
    GRILLE_MOTIV.forEach(function (a, ai) {
      var v = etat.motiv[ai];
      h += '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 0;border-bottom:1px solid var(--chip,#f5f5f4)">' +
        '<div style="flex:1 1 220px"><b style="font-size:0.85rem">' + esc(a.l) + '</b><br><span style="font-size:0.75rem;color:var(--muted)">' + esc(a.q) + "</span></div>" +
        '<div style="display:flex;gap:3px">';
      [-2, -1, 0, 1, 2].forEach(function (x) {
        h += '<button type="button" data-motiv="' + ai + ":" + x + '" title="' + (x === -2 ? "Repoussoir assum\u00e9" : x === -1 ? "Peu pour moi" : x === 0 ? "Neutre" : x === 1 ? "Oui, \u00e7a me nourrit" : "Moteur fort") + '" style="padding:4px 8px;border:1px solid ' + (v === x ? "#b45309;background:#fef3c7" : "#d6d3d1;background:#fff") + ';border-radius:8px;font-size:0.75rem;cursor:pointer">' + (x === 0 ? "\u00b7" : (x > 0 ? "+" + x : String(x))) + "</button>";
      });
      h += "</div></div>";
    });
    h += (motivActive() ?
      '<p class="muted" style="margin:8px 0 0;font-size:0.75rem">Grille active : vos m\u00e9tiers recommand\u00e9s sont tri\u00e9s par comp\u00e9tences et adh\u00e9sion motivationnelle ; la r\u00e9partition se r\u00e8gle avec les deux curseurs des r\u00e9sultats. Un axe repoussoir \u00e9carte fortement les m\u00e9tiers qui le portent.</p>' :
      '<p class="muted" style="margin:8px 0 0;font-size:0.75rem">Facultatif mais recommand\u00e9 : sans positionnement, le classement reste port\u00e9 par vos comp\u00e9tences et vos savoir-\u00eatre.</p>') + "</div></div>";
    /* 6 - contraintes de travail */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      tetePli("t6", "6 \u00b7 Mes contraintes de travail", ' <span class="muted" style="font-weight:400;font-size:0.72rem">facultatif</span>') +
      '<p class="muted" style="margin:0 0 6px;font-size:0.8rem">Cochez ce que vous voulez \u00e9viter dans vos futures conditions de travail. Chaque m\u00e9tier qui exige une contrainte coch\u00e9e est pond\u00e9r\u00e9 \u00e0 la baisse (score r\u00e9duit d\u2019un quart par contrainte) et marqu\u00e9 \u26a0 : jamais interdit. La d\u00e9tection est heuristique : v\u00e9rifiez la fiche ROME du m\u00e9tier vis\u00e9.</p><div>';
    if (typeof CONTRAINTES !== "undefined") {
      CONTRAINTES.forEach(function (c, ci) { h += chip(c.l, etat.contraintes.indexOf(ci) >= 0, 'data-ct="' + ci + '"'); });
    }
    h += "</div></div></div>";
    /* 7 - ce que je ne veux plus faire */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      tetePli("t7", "7 \u00b7 Ce que je ne veux plus faire", ' <span class="muted" style="font-weight:400;font-size:0.72rem">facultatif</span>') +
      '<p class="muted" style="margin:0 0 6px;font-size:0.8rem">Contrairement \u00e0 vos contraintes de travail, il s\u2019agit ici d\u2019activit\u00e9s du m\u00e9tier lui-m\u00eame (management, gestion financi\u00e8re\u2026). Un m\u00e9tier qui exige une activit\u00e9 coch\u00e9e est fortement repouss\u00e9 dans le classement et marqu\u00e9 \u2717 : jamais interdit, mais il ne remontera pas dans votre top sans votre d\u00e9cision.</p><div>';
    NON_VOULUS.forEach(function (c, ci) { h += chip(c.l, etat.nonVoulus.indexOf(ci) >= 0, 'data-nv="' + ci + '"'); });
    h += "</div></div></div>";
    /* 8 - niveau de formation */
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      tetePli("t8", "8 \u00b7 Mon niveau de formation") +
      '<p class="muted" style="margin:0 0 6px;font-size:0.8rem">Il contextualise les certifications RNCP/RS France Comp\u00e9tences propos\u00e9es dans les r\u00e9sultats : atteignables selon votre niveau, VAE comprise. Le niveau ne ferme aucune porte, il guide les formations courtes.</p>' +
      '<select id="rcNiveau" style="padding:6px 8px;border:1px solid var(--bord,#ddd);border-radius:8px;font-size:0.85rem;background:var(--fond,#fff)"><option value="">\u2014 choisir \u2014</option>';
    for (var nv in NIV_CERT) { h += '<option value="' + esc(nv) + '"' + (etat.niveau === nv ? " selected" : "") + ">" + esc(nv) + "</option>"; }
    h += "</select></div></div>";
    /* me faire accompagner : obligatoire pour afficher les resultats (P20/P27) */
    var ct = etat.contact || {};
    h += '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:12px;margin-top:10px">' +
      '<p style="margin:0 0 4px"><b>Obtenir mon r\u00e9sultat</b> <span style="display:inline-block;padding:1px 8px;border-radius:10px;font-size:0.7rem;background:#fef3c7;color:#92400e">obligatoire pour afficher vos r\u00e9sultats</span></p>' +
      '<p class="muted" style="margin:0 0 8px;font-size:0.8rem">Vos r\u00e9sultats ne s\u2019affichent qu\u2019une fois cette tuile compl\u00e9t\u00e9e : c\u2019est le moyen pour Be#apps de vous recontacter et de vous orienter vers un conseiller comp\u00e9tent qui prendra en charge votre dossier. Les donn\u00e9es saisies restent sur votre ordinateur tant que vous ne cliquez pas \u00ab Afficher le r\u00e9sultat \u00bb ; ce clic v\u00e9rifie d\u2019abord que vos tuiles obligatoires sont compl\u00e8tes, puis transmet vos coordonn\u00e9es, lance l\u2019<b>analyse globale de votre dossier par l\u2019IA</b> de Be#apps et ouvre vos r\u00e9sultats.</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">' +
      '<div><label class="fl">Nom</label><input id="rcAcdNom" value="' + esc(ct.nom || "") + '"></div>' +
      '<div><label class="fl">Pr\u00e9nom</label><input id="rcAcdPrenom" value="' + esc(ct.prenom || "") + '"></div>' +
      '<div><label class="fl">E-mail</label><input id="rcAcdEmail" type="email" value="' + esc(ct.email || "") + '"></div>' +
      '<div><label class="fl">T\u00e9l\u00e9phone</label><input id="rcAcdTel" type="tel" value="' + esc(ct.tel || "") + '"></div>' +
      '<div><label class="fl">Ville</label><input id="rcAcdVille" value="' + esc(ct.ville || "") + '"></div></div>' +
      '<label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;font-size:0.82rem"><input type="checkbox" id="rcAcdOk"' + (ct.consent !== false ? " checked" : "") + '><span>J\u2019accepte que mes coordonn\u00e9es et mon dossier d\u2019orientation soient conserv\u00e9s par Be#apps, pendant 24 mois maximum, <b>pour me contacter et m\u2019accompagner</b>. Mon profil ne sera propos\u00e9 \u00e0 une entreprise qu\u2019avec mon accord explicite, recueilli au cas par cas au moment de l\u2019opportunit\u00e9. Je peux me retirer \u00e0 tout moment via \u00ab g\u00e9rer mes donn\u00e9es \u00bb ou contact@be-apps.fr.</span></label>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:10px"><button type="button" class="btn" id="rcAcdEnvoyer">📤 Afficher le r\u00e9sultat</button>' +
      '<button type="button" class="btn ghost" id="rcAcdRgpd">\ud83d\udd10 G\u00e9rer mes donn\u00e9es</button>' +
      '<span id="rcAcdStatut" style="font-size:0.82rem">' + (ct.envoye ? "Coordonn\u00e9es transmises le " + esc(ct.envoye) + " \u00b7 conserv\u00e9es 24 mois \u00b7 retrait \u00e0 tout moment via \u00ab g\u00e9rer mes donn\u00e9es \u00bb." : "") + '</span></div>' +
      '<p class="muted" style="margin:8px 0 0;font-size:0.75rem">Vos donn\u00e9es ne sont ni vendues ni utilis\u00e9es \u00e0 des fins publicitaires. Aucune donn\u00e9e sensible n\u2019est collect\u00e9e. Politique de confidentialit\u00e9 d\u00e9taill\u00e9e : bouton \u00ab \ud83d\udd10 G\u00e9rer mes donn\u00e9es \u00bb.</p></div>';
    /* resultats : deverrouilles par la tuile contact (P20) */
    var res = analyse();
    var ouvert = !!(etat.contact && etat.contact.envoye);
    h += '<div style="margin-top:12px;border:1px solid var(--border,#d6d3d1);background:var(--panel,#fff);border-radius:12px;padding:14px;line-height:1.55;box-shadow:0 1px 3px rgba(0,0,0,.06)">' +
      '<p style="margin:0;font-size:0.85rem"><b>Vos m\u00e9tiers recommand\u00e9s</b> <span class="muted" id="rcClassePar">\u00b7 survolez le fractal, cliquez un point pour le d\u00e9tail</span> <button type="button" class="btn ghost" id="rcExport" style="font-size:0.72rem;margin-left:8px">\ud83d\udcc4 Fond de dossier</button></p>';
    if (ouvert && etat.contact && etat.contact.ia) {
      h += '<div style="margin-top:8px;padding:10px 12px;border:1px solid #a5b4fc;background:#eef2ff;border-radius:8px;font-size:0.82rem;line-height:1.6"><b>Analyse globale de votre dossier (IA Be#apps)</b><br>' + iaHtml(etat.contact.ia.synthese) + '</div>';
    }
    if (ouvert && res) { h += fracHTML(); }
    if (!ouvert) {
      h += '<p class="muted" style="margin:8px 0 0;font-size:0.8rem;line-height:1.6">🔒 Vos r\u00e9sultats s\u2019affichent une fois la tuile \u00ab Obtenir mon r\u00e9sultat \u00bb compl\u00e9t\u00e9e : coordonn\u00e9es + consentement, puis clic sur \u00ab Afficher le r\u00e9sultat \u00bb. Vos r\u00e9ponses restent sur cet appareil jusque-l\u00e0.</p>';
    } else if (res) {
      h += '<p class="muted" style="margin:8px 0 0;font-size:0.8rem;line-height:1.6">Survolez un point du fractal ci-dessus : une fen\u00eatre coup d\u0153il s\u2019affiche ; cliquez le point pour le d\u00e9tail complet du m\u00e9tier (d\u00e9lai de mobilit\u00e9, comp\u00e9tences fortes correspondantes, certifications mobilisables, formation compl\u00e9mentaire). Les scores restent internes : ils servent au calcul, pas \u00e0 l\u2019affichage.</p>';
    } else {
      h += '<p class="muted" style="margin:6px 0 0;font-size:0.8rem">Cochez au moins une comp\u00e9tence ma\u00eetris\u00e9e, ou :</p>' +
        '<div style="margin-top:10px"><button type="button" class="btn" id="rcDemo">\u25b6 Charger le profil d\u2019exemple (30 secondes pour comprendre)</button></div>';
    }
    /* methode (reprise de methodeHTML, 17-tensions.js) */
    h += '<div class="muted" style="margin-top:10px;font-size:0.78rem;line-height:1.65;border-top:1px dashed var(--border,#d6d3d1);padding-top:8px"><p style="margin:0"><b>M\u00e9thode :</b> \u00ab % du profil couvert \u00bb = recouvrement pond\u00e9r\u00e9 entre les savoir-faire et le profil r\u00e9el de chaque fiche ROME (comp\u00e9tence rare = plus discriminante, c\u0153ur de m\u00e9tier \u00d71,5 en mode candidat). En mode employeur, chaque exigence est mesur\u00e9e par recouvrement de ses mots-cl\u00e9s discriminants. Source : open data ROME 4.0 + Formacode V14 (' + esc((typeof RAW !== "undefined" && RAW && RAW.v) ? RAW.v : "ROME 4.0 v4.62 + Formacode V14, oct. 2026") + ') + <a href="https://www.data.gouv.fr/fr/datasets/repertoire-national-des-certifications-professionnelles-et-repertoire-specifique/" target="_blank" rel="noopener" title="Dernier export CSV France Comp\u00e9tences int\u00e9gr\u00e9 : 07/12/2026 (dernier publi\u00e9)">RNCP/RS France Comp\u00e9tences</a> (export open data du 07/12/2026). Pour un diagnostic complet, utiliser M\u00e9tierScope et rapprochez-vous d\u2019un conseiller sp\u00e9cialis\u00e9.</p></div>';
    h += "</div>";
    h += '<p class="muted" style="margin-top:8px;font-size:0.75rem">Vos r\u00e9ponses restent sur cet appareil. Ordres de grandeur calcul\u00e9s avec le r\u00e9f\u00e9rentiel ROME 4.0 et le raisonnement du diagnostic Nouvelle Vie pro, \u00e0 valider avec votre r\u00e9f\u00e9rent emploi.</p>';
    el.innerHTML = h;
    /* tuiles depliables : bascule sans re-rendu, etat garde en memoire */
    var plis = el.querySelectorAll("[data-pli]");
    for (var ip = 0; ip < plis.length; ip++) (function (p) {
      p.addEventListener("click", function () {
        var id = p.getAttribute("data-pli");
        pli[id] = !pliO(id);
        var c = el.querySelector('[data-plc="' + id + '"]');
        if (c) c.style.display = pliO(id) ? "" : "none";
        var fls = p.querySelectorAll("span");
        if (fls.length) fls[fls.length - 1].textContent = pliO(id) ? "\u25be" : "\u25b8";
      });
    })(plis[ip]);
    /* recherche metier / code ROME (meme logique que 06-recherche.js) */
    var rcR = document.getElementById("rcRech");
    var rcD = document.getElementById("rcDd");
    if (rcR && rcD) rcR.addEventListener("input", function () {
      var q = rcR.value.trim();
      rcD.style.display = "none"; rcD.innerHTML = "";
      if (q.length < 2) return;
      var up = q.toUpperCase(), out = [];
      for (var s0 = 0; s0 < NF; s0++) { if (String(CODES[s0]).toUpperCase() === up) { out.push(s0); break; } }
      if (!out.length) {
        var mots = (typeof tokens === "function" ? tokens(q) : q.split(/\s+/)).filter(function (m) { return m.length > 1; });
        var mok = function (i, ms) { for (var m = 0; m < ms.length; m++) { if (norm(TITLES[i]).indexOf(ms[m]) < 0) return false; } return true; };
        if (mots.length) { for (var s1 = 0; s1 < NF && out.length < 9; s1++) { if (mok(s1, mots)) out.push(s1); } }
        if (!out.length) { var nq = norm(q); for (var s2 = 0; s2 < NF && out.length < 9; s2++) { if (norm(TITLES[s2]).indexOf(nq) >= 0) out.push(s2); } }
      }
      if (!out.length) { rcD.innerHTML = '<div class="muted" style="padding:8px;font-size:0.8rem">Aucun m\u00e9tier trouv\u00e9.</div>'; rcD.style.display = "block"; return; }
      rcD.innerHTML = out.map(function (j) {
        return '<div data-rcres="' + j + '" style="padding:8px;cursor:pointer;font-size:0.82rem;border-bottom:1px solid #f5f5f4"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + coulDom(j) + '"></span> <b>' + esc(TITLES[j]) + '</b> <span class="muted">\u00b7 ' + esc(String(CODES[j])) + '</span></div>';
      }).join("");
      rcD.style.display = "block";
      var its = rcD.querySelectorAll("[data-rcres]");
      for (var ir = 0; ir < its.length; ir++) (function (elr) {
        elr.addEventListener("mousedown", function (ev) {
          ev.preventDefault();
          var j = parseInt(elr.getAttribute("data-rcres"), 10);
          if (etat.retenus.indexOf(j) >= 0) return;
          if (etat.retenus.length >= 5) { alert("Cinq m\u00e9tiers principaux maximum : retirez-en un avec \u00d7 pour en ajouter un autre."); return; }
          etat.retenus.push(j); sauver(); rcR.value = ""; rcD.style.display = "none"; rendre();
        });
      })(its[ir]);
    });
    if (rcR && rcD) rcR.addEventListener("blur", function () { setTimeout(function () { rcD.style.display = "none"; }, 150); });
    var rets = el.querySelectorAll("[data-rcret]");
    for (var ir2 = 0; ir2 < rets.length; ir2++) (function (c) {
      c.addEventListener("click", function () {
        var j = parseInt(c.getAttribute("data-rcret"), 10), p = etat.retenus.indexOf(j);
        if (p >= 0) etat.retenus.splice(p, 1);
        sauver(); rendre();
      });
    })(rets[ir2]);
    /* tout effacer : purge du questionnaire local puis rechargement (meme logique que le diagnostic) */
    var rz = document.getElementById("rcRaz");
    if (rz) rz.addEventListener("click", function () {
      if (!confirm("Effacer tout votre questionnaire de reconversion et repartir de z\u00e9ro ?")) return;
      try { localStorage.removeItem(CLE); } catch (x) {}
      location.reload();
    });
    /* profil d'exemple : meme contenu que modeDemo (19-demo-fractal.js), adapte a l'etat local */
    var bD = document.getElementById("rcDemo");
    if (bD) bD.addEventListener("click", function () {
      etat.fiche = null; etat.retenus = []; etat.detExcl = []; etat.off = []; etat.added = [];
      etat.contraintes = []; etat.nonVoulus = [];
      etat.texteC = "Huit ans en grande distribution : accueil et conseil client, encaissement, gestion des stocks et inventaires, mise en rayon, respect des r\u00e8gles d'hygi\u00e8ne et s\u00e9curit\u00e9, encadrement des int\u00e9rimaires pendant les p\u00e9riodes de f\u00eates.";
      etat.texteL = "Tr\u00e9sorerie d'une association sportive de 200 adh\u00e9rents (budget annuel 40 000 \u20ac) et animation de son site web et de ses r\u00e9seaux sociaux.";
      etat.niveau = "Baccalaur\u00e9at";
      /* grille motivationnelle de demonstration (meme ordre que GRILLE_MOTIV) */
      etat.motiv = [1, 0, 1, 1, -1, 0, 2, 1, 0, 1, 0, 1];
      /* metiers principaux : les 2 meilleurs par couverture du parcours (meme logique que l'etape 1) */
      var detOk = detectC(), sug = [];
      var reqTot = 0; detOk.forEach(function (i) { reqTot += SW[i] || 0; });
      if (reqTot > 0) {
        for (var jd = 0; jd < NF; jd++) {
          var credit = 0;
          for (var r2 = 0; r2 < detOk.length; r2++) credit += (SW[detOk[r2]] || 0) * couvertureReq(detOk[r2], jd);
          sug.push({ j: jd, score: credit / reqTot });
        }
        sug.sort(function (a, b) { return b.score - a.score; });
        etat.retenus = sug.slice(0, 2).map(function (x) { return x.j; });
        etat.fiche = etat.retenus[0];
      }
      /* savoir-etre : meme logique que preRemplirSofts (affinites aux domaines des metiers principaux), puis detection lexicale */
      var doms = {}, par = [];
      etat.retenus.forEach(function (f) { doms[domLettre(f)] = true; });
      SOFTS.forEach(function (s, si) {
        var n = 0; s.dom.forEach(function (d) { if (doms[d]) n++; });
        if (n > 0) par.push({ i: si, n: n });
      });
      par.sort(function (a, b) { return b.n - a.n; });
      etat.softs = par.slice(0, 5).map(function (x) { return x.i; });
      var tx = norm(etat.texteC + " " + etat.texteL);
      SOFTS.forEach(function (s, si) {
        if (etat.softs.length >= 5 || etat.softs.indexOf(si) >= 0) return;
        for (var k = 0; k < s.kw.length; k++) { if (tx.indexOf(s.kw[k]) >= 0) { etat.softs.push(si); break; } }
      });
      sauver(); rendre();
    });
    /* ---- ecouteurs ---- */
    var tc = document.getElementById("rcTexteC");
    if (tc) tc.addEventListener("input", function () { etat.texteC = tc.value; sauver(); });
    var tl = document.getElementById("rcTexteL");
    if (tl) tl.addEventListener("input", function () { etat.texteL = tl.value; sauver(); });
    var dts = el.querySelectorAll("[data-detc]");
    for (var i1 = 0; i1 < dts.length; i1++) (function (c) {
      c.addEventListener("click", function () {
        var x = parseInt(c.getAttribute("data-detc"), 10), p = etat.detExcl.indexOf(x);
        if (p >= 0) etat.detExcl.splice(p, 1); else etat.detExcl.push(x);
        sauver(); rendre();
      });
    })(dts[i1]);
    var vs = el.querySelectorAll("[data-valide]");
    for (var i2 = 0; i2 < vs.length; i2++) (function (c) {
      c.addEventListener("click", function () {
        var x = parseInt(c.getAttribute("data-valide"), 10);
        etat.fiche = (etat.fiche === x) ? null : x;
        sauver(); rendre();
      });
    })(vs[i2]);
    var ofs = el.querySelectorAll("[data-off]");
    for (var i3 = 0; i3 < ofs.length; i3++) (function (c) {
      c.addEventListener("change", function () {
        var x = parseInt(c.getAttribute("data-off"), 10), p = etat.off.indexOf(x);
        if (c.checked && p >= 0) etat.off.splice(p, 1);
        if (!c.checked && p < 0) etat.off.push(x);
        sauver(); rendre();
      });
    })(ofs[i3]);
    var ads = el.querySelectorAll("[data-add]");
    for (var i4 = 0; i4 < ads.length; i4++) (function (c) {
      c.addEventListener("click", function () {
        var x = parseInt(c.getAttribute("data-add"), 10), p = etat.added.indexOf(x);
        if (p >= 0) etat.added.splice(p, 1); else etat.added.push(x);
        sauver(); rendre();
      });
    })(ads[i4]);
    var mts = el.querySelectorAll("[data-motiv]");
    for (var i5 = 0; i5 < mts.length; i5++) (function (c) {
      c.addEventListener("click", function () {
        var pr = c.getAttribute("data-motiv").split(":");
        etat.motiv[parseInt(pr[0], 10)] = parseInt(pr[1], 10);
        sauver(); rendre();
      });
    })(mts[i5]);
    var cts = el.querySelectorAll("[data-ct]");
    for (var i6 = 0; i6 < cts.length; i6++) (function (c) {
      c.addEventListener("click", function () {
        var x = parseInt(c.getAttribute("data-ct"), 10), p = etat.contraintes.indexOf(x);
        if (p >= 0) etat.contraintes.splice(p, 1); else etat.contraintes.push(x);
        sauver(); rendre();
      });
    })(cts[i6]);
    var nvs = el.querySelectorAll("[data-nv]");
    for (var i7 = 0; i7 < nvs.length; i7++) (function (c) {
      c.addEventListener("click", function () {
        var x = parseInt(c.getAttribute("data-nv"), 10), p = etat.nonVoulus.indexOf(x);
        if (p >= 0) etat.nonVoulus.splice(p, 1); else etat.nonVoulus.push(x);
        sauver(); rendre();
      });
    })(nvs[i7]);
    var sss = el.querySelectorAll("[data-rcs]");
    for (var i8 = 0; i8 < sss.length; i8++) (function (c) {
      c.addEventListener("click", function () {
        var x = parseInt(c.getAttribute("data-rcs"), 10), p = etat.softs.indexOf(x);
        if (p >= 0) { etat.softs.splice(p, 1); }
        else { if (etat.softs.length >= 5) { var st = document.getElementById("rcAcdStatut"); if (st) { st.textContent = "Cinq savoir-\u00eatre maximum : retirez-en un avant d\u2019en ajouter un autre."; st.style.color = "#b91c1c"; } return; } etat.softs.push(x); }
        sauver(); rendre();
      });
    })(sss[i8]);
    var selN = document.getElementById("rcNiveau");
    if (selN) selN.addEventListener("change", function () { etat.niveau = selN.value; sauver(); rendre(); });
    lierMetiers(el);
    /* curseurs de classement competences / motivation : recalcul en temps reel, sauvegarde au relachement */
    var pos = el.querySelectorAll("[data-rcpo]");
    for (var i10 = 0; i10 < pos.length; i10++) (function (sl) {
      sl.addEventListener("input", function () {
        etat[sl.getAttribute("data-rcpo") === "c" ? "poidsC" : "poidsM"] = parseInt(sl.value, 10) || 0;
        var lb = el.querySelector('[data-rcpon="' + sl.getAttribute("data-rcpo") + '"]');
        if (lb) lb.textContent = sl.value + " %";
        /* la liste n est plus affichee : relancer seulement le fractal en temps reel */
        if (document.getElementById("rcFractal")) lancerFractal(analyse());
      });
      sl.addEventListener("change", function () { sauver(); });
    })(pos[i10]);
    /* bouton Actualiser : ajuster l analyse IA avec l etat courant */
    var bIAa = document.getElementById("rcIAActu");
    if (bIAa) bIAa.addEventListener("click", relancerIA);
    /* accompagnement : meme canal que le diagnostic (/api/be3-contact).
       P20/P27 : le clic verifie d'abord les tuiles obligatoires, transmet les
       coordonnees puis deverrouille l'affichage des resultats. */
    function tuilesManquantes() {
      var m = [];
      if (etat.fiche === null && !etat.retenus.length && !etat.texteC.trim() && !etat.texteL.trim())
        m.push("1 \u00b7 Ce que je suis : retenez un m\u00e9tier principal (recherche) ou racontez-vous");
      var srcsM = etat.retenus.slice();
      if (etat.fiche !== null && srcsM.indexOf(etat.fiche) < 0) srcsM.push(etat.fiche);
      if (!srcsM.length && !detectC().length)
        m.push("2 \u00b7 Ce que je sais faire : retenez un m\u00e9tier principal ou d\u00e9crivez votre parcours");
      if (!etat.added.length && transversesFiche(10).length)
        m.push("4 \u00b7 Mes comp\u00e9tences transverses : retenez celles que vous ma\u00eetrisez");
      if (!motivActive())
        m.push("5 \u00b7 Ce qui me motive : positionnez la grille motivationnelle");
      if (!etat.niveau)
        m.push("8 \u00b7 Mon niveau de formation : choisissez votre niveau");
      return m;
    }
    var champsA = ["rcAcdNom", "rcAcdPrenom", "rcAcdEmail", "rcAcdTel", "rcAcdVille"];
    var clesA = { rcAcdNom: "nom", rcAcdPrenom: "prenom", rcAcdEmail: "email", rcAcdTel: "tel", rcAcdVille: "ville" };
    for (var iA = 0; iA < champsA.length; iA++) (function (idA) {
      var eA = document.getElementById(idA);
      if (eA) eA.addEventListener("input", function () { etat.contact = etat.contact || {}; etat.contact[clesA[idA]] = eA.value; sauver(); });
    })(champsA[iA]);
    var ckA = document.getElementById("rcAcdOk");
    if (ckA) ckA.addEventListener("change", function () { etat.contact = etat.contact || {}; etat.contact.consent = ckA.checked; sauver(); });
    var bA = document.getElementById("rcAcdEnvoyer");
    if (bA) bA.addEventListener("click", function () {
      var stA = document.getElementById("rcAcdStatut");
      var g = function (id) { return ((document.getElementById(id) || {}).value || "").trim(); };
      var ok = document.getElementById("rcAcdOk");
      var manq = tuilesManquantes();
      if (manq.length) {
        stA.textContent = "Analyse impossible : compl\u00e9tez d\u2019abord les tuiles ci-dessus.";
        stA.style.color = "#b91c1c";
        alert("Compl\u00e9tez d\u2019abord vos tuiles obligatoires :\n\n\u00b7 " + manq.join("\n\u00b7 ") + "\n\nLes \u00e9tapes 6 et 7 restent facultatives.");
        return;
      }
      if (!ok || !ok.checked) { stA.textContent = "Cochez d\u2019abord la case de consentement : sans elle, rien n\u2019est transmis."; stA.style.color = "#b91c1c"; return; }
      if (!g("rcAcdNom") || !g("rcAcdPrenom") || !g("rcAcdVille")) { stA.textContent = "Nom, pr\u00e9nom et ville sont n\u00e9cessaires pour vous recontacter."; stA.style.color = "#b91c1c"; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g("rcAcdEmail"))) { stA.textContent = "Adresse e-mail invalide."; stA.style.color = "#b91c1c"; return; }
      if (g("rcAcdTel") && !/^(\+?\d[\d .-]{7,14}\d)$/.test(g("rcAcdTel"))) { stA.textContent = "Num\u00e9ro de t\u00e9l\u00e9phone invalide (format fran\u00e7ais ou international)."; stA.style.color = "#b91c1c"; return; }
      var res2 = analyse();
      var topTxt = res2 ? res2.slice(0, 5).map(function (o) { return TITLES[o.j] + " (" + Math.round(o.base * 100) + " %" + ((typeof EXPO_IA !== "undefined" && EXPO_IA && EXPO_IA[CODES[o.j]] !== undefined) ? " \u00b7 IA " + EXPO_IA[CODES[o.j]] + " %" : "") + ")"; }).join(", ") : "";
      /* P20 : l'acceptation libere immediatement la generation des resultats ;
         la transmission des coordonnees et l'analyse IA suivent en tache de fond */
      etat.contact = etat.contact || {};
      etat.contact.consent = true;
      etat.contact.envoye = new Date().toLocaleDateString("fr-FR");
      sauver();
      rendre();
      var stB = document.getElementById("rcAcdStatut");
      if (stB) { stB.textContent = "R\u00e9sultats d\u00e9bloqu\u00e9s \u00b7 transmission en cours\u2026"; stB.style.color = "var(--muted)"; }
      try {
        fetch("/api/be3-contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nom: g("rcAcdNom"), prenom: g("rcAcdPrenom"), email: g("rcAcdEmail"),
            tel: g("rcAcdTel"), ville: g("rcAcdVille"),
            consentement: true,
            origine: "Be#switch Je me reconvertis",
            message: "Dossier de reconversion Be#switch \u00b7 m\u00e9tier de d\u00e9part : " + (etat.fiche !== null ? TITLES[etat.fiche] : "non renseign\u00e9") +
              " \u00b7 top m\u00e9tiers : " + topTxt +
              " \u00b7 savoir-\u00eatre : " + etat.softs.map(function (si) { return SOFTS[si].l; }).join(", ") +
              " \u00b7 motivations actives : " + (motivActive() ? "oui" : "non") +
              " \u00b7 contraintes : " + etat.contraintes.map(function (ci) { return CONTRAINTES[ci].l; }).join(", ") +
              " \u00b7 plus jamais : " + etat.nonVoulus.map(function (ci) { return NON_VOULUS[ci].l; }).join(", ")
          })
        }).then(function (r) { return r.json(); }).then(function (d) {
          var stC = document.getElementById("rcAcdStatut");
          if (d && d.ok) {
            if (d.recu) { etat.contact.envoye = d.recu; sauver(); }
            if (stC) { stC.textContent = "Coordonn\u00e9es transmises le " + etat.contact.envoye + " \u00b7 conserv\u00e9es 24 mois \u00b7 retrait \u00e0 tout moment via \u00ab g\u00e9rer mes donn\u00e9es \u00bb."; stC.style.color = "#166534"; }
            /* P26 : analyse globale du dossier par l'IA (route dediee, dossier resume sans recit brut ni coordonnees) */
            var dosIA = construireDosIA(res2);
            fetch("/api/be3-ia-analyse", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ consentement: true, dossier: dosIA }) })
              .then(function (r2) { return r2.json(); }).then(function (j2) {
                if (j2 && j2.synthese) { etat.contact.ia = { synthese: j2.synthese, date: etat.contact.envoye }; }
                sauver(); rendre();
              }).catch(function () { sauver(); rendre(); });
          } else {
            if (stC) { stC.textContent = "Coordonn\u00e9es non transmises (" + ((d && d.erreur) || "serveur injoignable") + ") : vos r\u00e9sultats restent ouverts, relancez le bouton plus tard."; stC.style.color = "#b45309"; }
          }
        }).catch(function () {
          var stD = document.getElementById("rcAcdStatut");
          if (stD) { stD.textContent = "Coordonn\u00e9es non transmises (serveur injoignable) : vos r\u00e9sultats restent ouverts, relancez le bouton plus tard."; stD.style.color = "#b45309"; }
        });
      } catch (x) {
        var stE = document.getElementById("rcAcdStatut");
        if (stE) { stE.textContent = "Coordonn\u00e9es non transmises : vos r\u00e9sultats restent ouverts."; stE.style.color = "#b45309"; }
      }
    });
    /* gerer mes donnees : rappel RGPD + purge locale des coordonnees */
    var bR = document.getElementById("rcAcdRgpd");
    if (bR) bR.addEventListener("click", function () {
      var effacer = confirm("Vos donn\u00e9es ne sont ni vendues ni utilis\u00e9es \u00e0 des fins publicitaires. Aucune donn\u00e9e sensible n\u2019est collect\u00e9e.\n\nConservation : 24 mois maximum depuis votre dernier contact. Base l\u00e9gale : votre consentement (art. 6.1.a RGPD), horodat\u00e9 \u00e0 l\u2019envoi.\nPour exercer vos droits (acc\u00e8s, rectification, retrait) : contact@be-apps.fr.\n\nOK : effacer vos coordonn\u00e9es de cet appareil (vos r\u00e9sultats se verrouillent \u00e0 nouveau) ?\nAnnuler : conserver vos coordonn\u00e9es.");
      if (effacer) { etat.contact = {}; sauver(); rendre(); }
    });
    /* fractal dynamique : lancement + bascule de vue */
    var fbt = el.querySelectorAll("[data-rcfrac]");
    for (var ifb = 0; ifb < fbt.length; ifb++) (function (b) {
      b.addEventListener("click", function () {
        vueFrac = b.getAttribute("data-rcfrac");
        var fcv = document.getElementById("rcFractal");
        if (fcv && res) lancerFractal(res);
        var tous = el.querySelectorAll("[data-rcfrac]");
        for (var z = 0; z < tous.length; z++) tous[z].style.borderColor = (tous[z].getAttribute("data-rcfrac") === vueFrac) ? "#b45309" : "";
      });
    })(fbt[ifb]);
    if (ouvert && res) {
      for (var z2 = 0; z2 < fbt.length; z2++) { if (fbt[z2].getAttribute("data-rcfrac") === vueFrac) fbt[z2].style.borderColor = "#b45309"; }
      lancerFractal(res);
    } else if (animFrac) { cancelAnimationFrame(animFrac); animFrac = null; }
    /* pause du fractal */
    var bPa = document.getElementById("rcFracPause");
    if (bPa) bPa.addEventListener("click", function () {
      fracPause = !fracPause;
      bPa.textContent = fracPause ? "\u25b6 Reprendre" : "\u23f8 Pause";
      if (!fracPause && res) lancerFractal(res);
    });
    /* plein ecran : grand fractal en surcouche, memes interactions */
    var bFu = document.getElementById("rcFracFull");
    if (bFu) bFu.addEventListener("click", function () { if (res) ouvrirFracPlein(res); });
    /* zoom du panneau : boutons + molette (facteur partage avec le plein ecran) */
    var bZMi = document.getElementById("rcFracZoomMi");
    var bZPi = document.getElementById("rcFracZoomPi");
    var cvi = document.getElementById("rcFractal");
    if (bZMi) bZMi.addEventListener("click", function () { majZoomFrac(-0.15, cvi, res); });
    if (bZPi) bZPi.addEventListener("click", function () { majZoomFrac(0.15, cvi, res); });
    if (cvi) cvi.addEventListener("wheel", function (e) { e.preventDefault(); majZoomFrac(e.deltaY < 0 ? 0.15 : -0.15, cvi, res); }, { passive: false });
    /* fractal interactif : survol = coup d\u0153il, clic = detail du metier */
    var fcv = document.getElementById("rcFractal");
    if (fcv) {
      fcv.addEventListener("mousemove", function (ev) {
        var tip = document.getElementById("rcFracTip");
        if (!tip) return;
        var i, p = -1, d, dm = 22 * 22, kx, ky;
        var r = fcv.getBoundingClientRect();
        kx = (ev.clientX - r.left) * (fcv.width / r.width);
        ky = (ev.clientY - r.top) * (fcv.height / r.height);
        for (i = 0; i < fracPts.length; i++) {
          d = (fracPts[i].x - kx) * (fracPts[i].x - kx) + (fracPts[i].y - ky) * (fracPts[i].y - ky);
          if (d < dm) { dm = d; p = i; }
        }
        if (p < 0) { tip.style.display = "none"; fcv.style.cursor = "default"; return; }
        fcv.style.cursor = "pointer";
        tip.innerHTML = "<b>" + esc(TITLES[fracPts[p].j]) + "</b><br>d\u00e9lai de mobilit\u00e9 : " +
          libPass(fracPts[p].r) + " \u00b7 cliquez pour le d\u00e9tail";
        tip.style.display = "block";
        var px = ev.clientX - r.left + 14, py = ev.clientY - r.top + 14;
        if (px > r.width - 250) px = px - 280;
        if (py > r.height - 90) py = Math.max(4, py - 100);
        tip.style.left = px + "px"; tip.style.top = py + "px";
      });
      fcv.addEventListener("mouseleave", function () {
        var tip = document.getElementById("rcFracTip");
        if (tip) tip.style.display = "none";
      });
      fcv.addEventListener("click", function (ev) {
        var i, p = -1, d, dm = 22 * 22, kx, ky;
        var r = fcv.getBoundingClientRect();
        kx = (ev.clientX - r.left) * (fcv.width / r.width);
        ky = (ev.clientY - r.top) * (fcv.height / r.height);
        for (i = 0; i < fracPts.length; i++) {
          d = (fracPts[i].x - kx) * (fracPts[i].x - kx) + (fracPts[i].y - ky) * (fracPts[i].y - ky);
          if (d < dm) { dm = d; p = i; }
        }
        if (p >= 0) ouvrirDetail(fracPts[p].j);
      });
    }
    /* export fond de dossier (vue imprimable) */
    var bEx = document.getElementById("rcExport");
    if (bEx) bEx.addEventListener("click", function () { exportDossier(res); });
    /* pont vers « Vos metiers recommandes » (carte P44 de candidat.html) */
    var card = document.getElementById("cardMetiersRecos");
    var chipsP = document.getElementById("metiersRecosChips");
    if (ouvert && res && res.length && card && chipsP && typeof esc === "function") {
      card.style.display = "";
      chipsP.innerHTML = res.slice(0, 5).map(function (o) {
        return '<button class="btn ghost" data-metier="' + esc(TITLES[o.j]) + '" style="margin:2px">🎯 ' + esc(TITLES[o.j]) + "</button>";
      }).join("");
      var pb = chipsP.querySelectorAll("[data-metier]");
      for (var i10 = 0; i10 < pb.length; i10++) (function (b) {
        b.addEventListener("click", function () {
          var inpP = document.getElementById("candMetier");
          if (inpP) { inpP.value = b.getAttribute("data-metier"); inpP.focus(); }
          if (inpP && inpP.scrollIntoView) inpP.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      })(pb[i10]);
    }
  }
  rendre();
})();
