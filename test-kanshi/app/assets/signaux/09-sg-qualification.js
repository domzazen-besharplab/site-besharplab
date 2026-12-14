/* ---------- Qualification d'une affichette employeur (référent emploi) ----------
   Avant publication sur la carte vivante : vérification de l'usage, prise de
   contact avec l'employeur, précisions sur l'emploi et la recherche du candidat.
   Les compétences sont pré-remplies à partir de la fiche ROME (serveur) ;
   si le serveur est injoignable, repli 100 % local : compétences clés du
   cœur de métier du répertoire du bassin. Analyse approfondie (métier en
   tension, offre non pourvue) : module Be#5, lien depuis la modale. */
var SG_COMP_CLE = {
  "H2902": ["Lire un plan de chaudronnerie", "Préparer et régler le poste de soudage", "Souder TIG / MIG-MAG", "Contrôler les soudures (visuel, ressuage)", "Façonner et assembler des pièces métalliques", "Respecter les consignes de sécurité (EPI, hot work)"],
  "H2901": ["Lire un dessin de définition", "Usiner (tour, fraiseuse) pièce métallique", "Ajuster et monter des ensembles mécaniques", "Contrôler les cotes (pied à coulisse, micromètre)", "Régler les paramètres machine", "Maintenir le poste et l'outillage"],
  "K1302": ["Aide à la toilette et aux gestes du quotidien", "Accompagner la mobilité et la sécurité à domicile", "Préparer des repas simples et équilibrés", "Écouter, instaurer une relation de confiance", "Transmettre les observations au coordinateur", "Gestes d'urgence et premiers secours"],
  "J1301": ["Bionettoyage des chambres et des locaux", "Gestion du linge et des flux", "Service et débarrassage des plateaux repas", "Respecter les protocoles d'hygiène hospitalière", "Aide à l'installation et au confort du patient", "Entretenir les locaux en sécurité (signalétique)"],
  "N1102": ["Soins infirmiers (pansements, injections, surveillance)", "Dispensation et contrôle des traitements", "Évaluation de l'état clinique du patient", "Transmission et traçabilité (dossier de soins)", "Éducation thérapeutique du patient et des proches", "Gestes d'urgence (surveillance, alerte médicale)"],
  "N4101": ["Conduite de poids lourd (permis C/CE)", "Sécurisation du chargement (arrimage)", "Contrôle technique journalier du véhicule", "Respect des temps de conduite et de repos", "Suivi des documents de transport", "Liaison avec la clientèle et les sites de livraison"],
  "N1104": ["Conduite de chariot élévateur (CACES 1/3/5)", "Chargement, déchargement des camions", "Palettisation et arrimage des charges", "Sécurité périmètre de circulation (piétons)", "Entretien de premier niveau de l'engin", "Gestion des flux avec la radiocommande"],
  "N1103": ["Réception et contrôle des entrées", "Préparation de commandes (prélèvement, contrôle)", "Utilisation du logiciel de gestion de stock", "Étiquetage et adressage des colis", "Inventaires et régularisation des écarts", "Respect des règles de manutention"],
  "D1102": ["Pétrissage, façonnage des pâtes", "Conduite du four (lancement de cuisson)", "Contrôle des fermentations", "Hygiène HACCP et propreté du poste", "Finition et mise en vitrine des produits", "Réapprovisionnement des matières premières"],
  "G1601": ["Préparation et mise en place des postes", "Cuisson et dressage des plats", "Respect des fiches recettes et des doses", "Hygiène alimentaire (HACCP, chaîne du froid)", "Gestion des commis et coordination en coup de feu", "Réception et contrôle des livraisons"],
  "F1602": ["Poser et raccorder des équipements électriques", "Lire un schéma électrique", "Effectuer les raccordements et mises à la terre", "Habilitation électrique B1V / BR", "Diagnostic de panne et dépannage", "Respecter les normes NF C 15-100"],
  "F1606": ["Installer des réseaux d'eau et de sanitaires", "Raccorder des appareils sanitaires", "Poser et régler des équipements de chauffage", "Réaliser l'étanchéité des joints", "Dépanner une chaudière / thermodynamique", "Règles de sécurité gaz et vapeur d'eau"],
  "F1703": ["Monter des murs, cloisons et ossatures", "Réaliser des fondations et dallages", "Enduire, raser, jointoyer des murs", "Lire un plan de coffrage", "Échafaudage et sécurité en hauteur", "Conduite d'engins de chantier (mini-pelle)"],
  "K2202": ["Nettoyage et bionettoyage des locaux", "Entretien des sols, vitres et sanitaires", "Utiliser les produits en respectant le dosage", "Gestion des déchets et tri", "Signaler les anomalies du bâtiment", "Respecter les consignes de sécurité (signalétique, produits)"],
  "D1404": ["Accueil et conseil client", "Encaissement (espèces, CB)", "Mise en rayon et rotation des produits", "Tenue et propreté du point de vente", "Gestion des retours et réassort", "Vente additionnelle et fidélisation"]
};
function sgCompCle(s) {
  var r = String(s.rome || "").split(",")[0].trim().toUpperCase();
  if (r && SG_COMP_CLE[r]) return SG_COMP_CLE[r];
  var d = sgDetecterMetier(s.metier || "");
  if (d && SG_COMP_CLE[d.rome]) return SG_COMP_CLE[d.rome];
  return [];
}
function sgQualifier(id) {
  var liste = sgCharger();
  var s = liste.filter(function (x) { return x.id === id; })[0];
  if (!s) return;
  var ancien = document.getElementById("sgQualifieModale");
  if (ancien) ancien.parentNode.removeChild(ancien);
  var m = document.createElement("div");
  m.id = "sgQualifieModale";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.setAttribute("aria-label", "Qualifier l'affichette avant publication");
  m.style.cssText = "position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px";
  m.innerHTML =
    '<div class="card" style="max-width:640px;width:100%;max-height:90vh;overflow:auto;background:var(--fond,#fff);color:var(--ink,#1c1917)">' +
    '<h3>Qualifier l\u2019affichette <small>avant publication sur la carte vivante</small></h3>' +
    '<p class="muted" style="margin-top:6px"><b>' + esc(s.metier) + "</b>" +
      (s.contrat ? " · " + esc(s.contrat) : "") + (s.heures ? " · " + esc(String(s.heures)) + " h/sem" : "") +
      " · " + esc(s.entreprise) + " · " + esc(s.commune) + (s.rome ? " · ROME " + esc(s.rome) : "") +
      (s.siret ? " · SIRET/SIREN " + esc(s.siret) + (sgSiretValide(s.siret) ? " ✓ vérifié" : " — clé invalide, à contrôler") : "") + "</p>" +
    (s.prenom
      ? '<p class="muted" style="margin-top:4px">Signalé par <b>' + esc(s.prenom) + "</b>" + (s.email ? " (" + esc(s.email) + ")" : "") +
        " — remerciez-le : grâce à son signalement, un récit de recrutement pourra être écrit.</p>"
      : "") +
    '<label class="fl" style="margin-top:10px" for="qfSiret">SIRET ou SIREN <span class="muted">(9 ou 14 chiffres, vert si reconnu par la base SIRENE)</span></label>' +
    '<input id="qfSiret" inputmode="numeric" style="width:100%" placeholder="Ex. : 12345678901234" value="' + esc(s.siret || "") + '">' +
    '<div id="qfSiretStatut" class="muted" style="margin-top:4px;font-size:0.78rem"></div>' +
    '<label class="fl" style="margin-top:10px">Coordonnées du contact (employeur)</label>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px">' +
    '<div style="flex:1;min-width:130px"><label class="fl">Nom</label><input id="qfContactNom" style="width:100%" placeholder="Ex. : Dupont" value="' + esc(s.contactNom || "") + '"></div>' +
    '<div style="flex:1;min-width:130px"><label class="fl">Fonction</label><input id="qfContactFonction" style="width:100%" placeholder="Ex. : gérante" value="' + esc(s.contactFonction || "") + '"></div>' +
    '<div style="flex:1;min-width:130px"><label class="fl">Prénom</label><input id="qfContactPrenom" style="width:100%" placeholder="Ex. : Marie"></div>' +
    '<div style="flex:1;min-width:130px"><label class="fl">Téléphone</label><input id="qfContactTel" type="tel" style="width:100%" placeholder="Ex. : 06 12 34 56 78" value="' + esc(s.contactTel || "") + '"></div>' +
    '<div style="flex:2;min-width:170px"><label class="fl">Mail</label><input id="qfContactMail" type="email" style="width:100%" placeholder="contact@entreprise.fr" value="' + esc(s.contactMail || "") + '"></div>' +
    "</div>" +
    '<div style="margin-top:10px"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="qfUsage"><span>Vérification d\u2019usage : l\u2019affichette correspond bien à un recrutement réel et actuel.</span></label></div>' +
    '<div style="margin-top:8px"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="qfContact"><span>Prise de contact avec l\u2019employeur effectuée.</span></label></div>' +
    '<label class="fl" style="margin-top:10px" for="qfEmploi">Précisions sur l\u2019emploi (conditions, volume, contexte…)</label>' +
    '<textarea id="qfEmploi" placeholder="Ex. : CDI 35 h, poste de jour, renfort d\u2019équipe suite à un départ en retraite…">' + esc((s.contrat ? s.contrat + ". " : "") + (s.heures ? s.heures + " h/semaine. " : "")) + "</textarea>" +
    '<label class="fl" style="margin-top:8px" for="qfCandidat">Précisions sur la recherche du candidat (profil, expérience, permis…)</label>' +
    '<textarea id="qfCandidat" placeholder="Ex. : débutant accepté, permis B exigé, tournées le matin…"></textarea>' +
    '<label class="fl" style="margin-top:8px" for="qfComp">Compétences attendues <span class="muted">(pré-remplies depuis la fiche ROME, ajustables)</span></label>' +
    '<textarea id="qfComp" style="min-height:70px">' + esc((s.competences || []).join(", ")) + "</textarea>" +
    '<div id="qfStatut" class="muted" style="margin-top:6px">Lecture de la fiche ROME…</div>' +
    '<div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">' +
    '<button class="btn" id="qfPublier">Qualifier et publier sur la carte</button>' +
    '<button class="btn ghost" id="qfAnnuler">Annuler</button>' +
    "</div></div>";
  document.body.appendChild(m);
  m.addEventListener("click", function (ev) { if (ev.target === m) m.parentNode.removeChild(m); });
  document.getElementById("qfAnnuler").addEventListener("click", function () { m.parentNode.removeChild(m); });
  /* SIRET / SIREN : clé de contrôle locale immédiate, puis reconnaissance
     par la base SIRENE (socle recherche-entreprises) → badge vert si trouvé. */
  var inpSiretQ = document.getElementById("qfSiret"), stSiretQ = document.getElementById("qfSiretStatut");
  function majSiretQ() {
    var v = (inpSiretQ.value || "").replace(/\s/g, "");
    if (!v) { stSiretQ.innerHTML = ""; return; }
    if (!sgSiretValide(v)) {
      stSiretQ.innerHTML = '<span class="badge">Invalide : 9 chiffres (SIREN) ou 14 chiffres (SIRET), clé de contrôle incorrecte.</span>';
      return;
    }
    if (typeof get !== "function") {
      stSiretQ.innerHTML = '<span class="badge">Clé de contrôle ✓ (base SIRENE injoignable hors serveur).</span>';
      return;
    }
    stSiretQ.innerHTML = '<span class="badge">Vérification dans la base SIRENE…</span>';
    get("/api/entreprise?siret=" + encodeURIComponent(v), function (d) {
      var st = document.getElementById("qfSiretStatut");
      if (!st) return; /* modale fermée entre-temps */
      if ((inpSiretQ.value || "").replace(/\s/g, "") !== v) return; /* saisie poursuivie */
      if (d && d.ok && (d.entreprise || d.pappers)) {
        var ent = d.entreprise || {};
        st.innerHTML = '<span class="badge ok">Reconnu par la base SIRENE ✓' +
          (ent.nom_complet ? " · " + esc(ent.nom_complet) : "") +
          (ent.siege && ent.siege.commune ? " · " + esc(ent.siege.commune) : "") + "</span>";
      } else {
        st.innerHTML = '<span class="badge">Clé de contrôle ✓ mais numéro introuvable dans la base SIRENE.</span>';
      }
    });
  }
  inpSiretQ.addEventListener("input", majSiretQ);
  majSiretQ();
  /* Compétences pré-remplies à partir de la fiche ROME (repli : saisie manuelle). */
  if (!(s.competences || []).length && typeof get === "function") {
    get("/api/rome-competences?metier=" + encodeURIComponent(s.metier || "") + "&rome=" + encodeURIComponent(s.rome || ""),
    function (d) {
      var st = document.getElementById("qfStatut");
      if (!st) return; /* modale fermée entre-temps */
      if (d && d.ok && (d.competences || []).length) {
        document.getElementById("qfComp").value = d.competences.join(", ");
        st.textContent = "Fiche ROME lue : " + d.competences.length + " compétences pré-remplies, ajustez si besoin.";
      } else {
        /* repli local : compétences clés du cœur de métier du répertoire */
        var cle = sgCompCle(s);
        if (cle.length) {
          var tc = document.getElementById("qfComp");
          if (tc && !tc.value.trim()) tc.value = cle.join(", ");
          st.textContent = "Fiche ROME indisponible (" + esc(d && d.erreur || "serveur injoignable") + ") : " + cle.length + " compétences clés du cœur de métier pré-remplies, ajustez si besoin.";
        } else {
          st.textContent = "Fiche ROME indisponible (" + esc(d && d.erreur || "serveur injoignable") + ") : complétez les compétences à la main.";
        }
      }
    });
  } else {
    var st0 = document.getElementById("qfStatut");
    var cl0 = (s.competences || []).length ? [] : sgCompCle(s);
    if ((s.competences || []).length) {
      st0.textContent = "Compétences déjà renseignées, ajustez si besoin.";
    } else if (cl0.length) {
      document.getElementById("qfComp").value = cl0.join(", ");
      st0.textContent = "Serveur injoignable : " + cl0.length + " compétences clés du cœur de métier pré-remplies, ajustez si besoin.";
    } else {
      st0.textContent = "Fiche ROME indisponible : complétez les compétences à la main.";
    }
  }
  document.getElementById("qfPublier").addEventListener("click", function () {
    if (!document.getElementById("qfUsage").checked || !document.getElementById("qfContact").checked) {
      alert("La qualification exige la vérification d\u2019usage ET la prise de contact avec l\u2019employeur.");
      return;
    }
    /* Relire la liste au moment de publier : la modale a pu rester ouverte
       pendant plusieurs synchronisations (3 s) — ne jamais écraser les
       données récentes avec la liste capturée à l'ouverture. */
    var actuel = sgCharger();
    var cible = actuel.filter(function (x) { return x.id === id; })[0];
    if (!cible) { alert("Ce signal n\u2019existe plus : la liste a été mise à jour entre-temps."); return; }
    cible.statut = "publie";
    cible.qualifie = true;
    cible.qualifieLe = new Date().toISOString();
    /* modifieISO, sans toucher dateISO (la péremption suit la capture) :
       la qualification doit gagner la fusion sur tous les appareils —
       sinon la version « à qualifier » de même dateISO l'emportait et
       l'offre disparaissait de la carte après validation. */
    cible.modifieISO = new Date().toISOString();
    cible.precisEmploi = document.getElementById("qfEmploi").value.trim();
    cible.precisCandidat = document.getElementById("qfCandidat").value.trim();
    cible.competences = document.getElementById("qfComp").value.split(",").map(function (c) { return c.trim(); })
      .filter(function (c) { return c.length > 1; }).slice(0, 12);
    /* identification et contact employeur saisis lors de la qualification */
    cible.siret = (document.getElementById("qfSiret").value || "").replace(/\s/g, "");
    cible.contactNom = (document.getElementById("qfContactNom").value || "").trim();
    cible.contactFonction = (document.getElementById("qfContactFonction").value || "").trim();
    cible.contactPrenom = (document.getElementById("qfContactPrenom").value || "").trim();
    cible.contactTel = (document.getElementById("qfContactTel").value || "").trim();
    cible.contactMail = (document.getElementById("qfContactMail").value || "").trim();
    sgSauver(actuel);
    /* Vivier d'employeurs retire (2026-12-10) : la qualification alimente
       directement le suivi des employeurs, plus de page vivier dediee. */
    m.parentNode.removeChild(m);
    sgRendreTout();
    /* l'onglet « Suivi des Employeurs » se rafraîchit après qualification. */
    if (typeof proEmployeurs === "function") { try { proEmployeurs(); } catch (e2) {} }
  });
}

