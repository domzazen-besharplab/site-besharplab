/* Be#2 Marché caché — Tableau de bord de la chaîne de l'emploi local
   (ex-page recrutement.html de la racine de la suite, intégrée à la demande
   de Dominique à l'Espace Opérateur) : entonnoir signal → poste → accueil →
   embauche → pérennisation, indicateurs (délai de vacance, pérennisation,
   transformation) et dossiers recrutement du socle partagé BE_REC (clé
   localStorage « be-rec-v1 », lisible par toutes les apps de la même origine).
   Auto-contenu : styles embarqués, ne fait rien sans conteneur #pro-tdb.
   Rafraîchi à chaque ouverture de l'onglet (tdbChaineDessiner) et à chaque
   événement storage (la chaîne avance dans un autre onglet). */
(function () {
  var Z = document.getElementById("pro-tdb");
  if (!Z) return;

  var css = document.createElement("style");
  css.textContent =
    ".tdb h2{font-size:0.85rem;text-transform:uppercase;letter-spacing:0.06em;color:#78716c;margin:26px 0 10px}" +
    ".tdb-entonnoir{display:flex;flex-direction:column;align-items:center;gap:5px}" +
    ".tdb-etuile{display:flex;flex-direction:column;align-items:center;justify-content:center;color:#ffffff;font-weight:700;padding:9px 6px;text-align:center;white-space:nowrap;min-width:0}" +
    ".tdb-etuile .l1{display:flex;align-items:center;gap:8px;font-size:0.85rem}" +
    ".tdb-etuile .l2{display:flex;align-items:baseline;gap:10px;margin-top:1px}" +
    ".tdb-etuile .nb{font-size:1.3rem;font-weight:800;line-height:1.1}" +
    ".tdb-etuile .taux{font-size:0.7rem;font-weight:600;opacity:0.9}" +
    ".tdb-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}" +
    ".tdb-kpi{background:#ffffff;border:1px solid #e7e5e4;border-radius:12px;padding:12px 16px}" +
    ".tdb-kpi .v{font-size:1.6rem;font-weight:800}" +
    ".tdb-kpi .l{font-size:0.75rem;color:#78716c;margin-top:2px}" +
    ".tdb-note{font-size:0.72rem;color:#a8a29e;margin-top:8px}" +
    ".tdb table{width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #e7e5e4;border-radius:12px;overflow:hidden;font-size:0.82rem}" +
    ".tdb th{text-align:left;font-size:0.7rem;text-transform:uppercase;letter-spacing:0.05em;color:#78716c;padding:10px 12px;background:#f5f5f4}" +
    ".tdb td{padding:9px 12px;border-top:1px solid #e7e5e4;vertical-align:middle}" +
    ".tdb .tag{display:inline-block;padding:2px 10px;border-radius:999px;font-size:0.7rem;font-weight:700;background:#f5f5f4;color:#57534e}" +
    ".tdb .tag.s2{background:#fef3c7;color:#92400e}" +
    ".tdb .tag.s3{background:#dbeafe;color:#1e40af}" +
    ".tdb .tag.s4{background:#dcfce7;color:#166534}" +
    ".tdb .tag.s5{background:#d61c20;color:#ffffff}" +
    ".tdb select{font:inherit;font-size:0.75rem;padding:3px 6px;border:1px solid #d6d3d1;border-radius:8px;background:#ffffff}" +
    ".tdb .act{display:flex;gap:6px;flex-wrap:wrap}" +
    ".tdb .act a,.tdb .act button{font:inherit;font-size:0.72rem;font-weight:700;padding:3px 10px;border-radius:999px;border:1px solid #d6d3d1;background:#ffffff;color:#44403c;cursor:pointer;text-decoration:none}" +
    ".tdb .act a:hover,.tdb .act button:hover{border-color:#d61c20;color:#d61c20}" +
    ".tdb .act button.danger:hover{border-color:#b91c1c;color:#b91c1c}" +
    ".tdb .vide{background:#ffffff;border:1px dashed #d6d3d1;border-radius:12px;padding:26px;text-align:center;color:#78716c;font-size:0.88rem}";
  document.head.appendChild(css);

  Z.innerHTML = '<div class="tdb">' +
    '<h2>📍 Entonnoir de la chaîne</h2>' +
    '<div class="tdb-entonnoir" id="tdbFunnel"></div>' +
    '<h2>📊 Indicateurs</h2>' +
    '<div class="tdb-kpis" id="tdbKpis"></div>' +
    '<div class="tdb-note" id="tdbNote"></div>' +
    '<h2>🧩 Dossiers recrutement</h2>' +
    '<div id="tdbListe"></div>' +
    '</div>';

  var ETAPES = [
    { cle: "signal",    lib: "📍 Signaux détectés" },
    { cle: "fiche",     lib: "🧩 Postes qualifiés" },
    { cle: "accueil",   lib: "🤝 Accueil préparé" },
    { cle: "embauche",  lib: "🌱 Embauches" },
    { cle: "perennise", lib: "⏳ Pérennisés" }
  ];
  var RANG = { "signal": 0, "fiche-en-cours": 1, "accueil-a-preparer": 2, "embauche": 3, "perennise": 4 };
  var LIBELLES = { "signal": "Signal", "fiche-en-cours": "Fiche de poste", "accueil-a-preparer": "Accueil à préparer", "embauche": "Embauche", "perennise": "Pérennisé" };

  function jours(a, b) {
    var d = new Date(b) - new Date(a);
    return Math.max(0, Math.round(d / 86400000));
  }
  function esc(s) {
    if (typeof window.esc === "function") return window.esc(String(s == null ? "" : s));
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function dessiner() {
    var liste = (typeof BE_REC !== "undefined") ? BE_REC.lister() : [];
    liste = liste.filter(function (b) { return b && b.id; }).slice().reverse();

    /* Entonnoir : un dossier compte dans un palier dès qu'il l'a atteint. */
    var cumul = [0, 0, 0, 0, 0];
    liste.forEach(function (b) {
      var r = RANG[b.statut]; if (r == null) r = 0;
      for (var i = 0; i <= r; i++) cumul[i]++;
    });
    var max = Math.max(1, cumul[0]);
    var COULEURS = ["#d61c20", "#ea580c", "#d97706", "#65a30d", "#15803d"];
    var f = document.getElementById("tdbFunnel");
    /* largeur minimale pour que le texte tienne entièrement dans la tuile :
       estimation ~8 px par caractère de la ligne la plus large, + icône et marges.
       Le texte vit au milieu du trapèze : largeur utile = (haut + bas) / 2. */
    var largF = Math.max(320, f.clientWidth || 900);
    var besoinPct = ETAPES.map(function (e) {
      return Math.min(96, Math.ceil((8 * (e.lib.length + 3) + 90) / largF * 100));
    });
    /* tuiles élargies : largeur quadruplée par rapport à la proportion brute (x2 puis x2), plafonnée à 100 % */
    var w = cumul.map(function (c) { return Math.min(100, 4 * Math.max(20, Math.round(100 * c / max))); });
    for (var t = 4; t >= 0; t--) {
      var wBas = (t < 4) ? w[t + 1] : Math.max(20, w[t] - 6);
      /* la partie basse de la tuile t+1 est la partie haute de la tuile t :
         garantir que le texte (au milieu) dispose de besoinPct[t] de largeur,
         et conserver la forme d'entonnoir : chaque tuile plus large que la suivante. */
      w[t] = Math.min(100, Math.max(w[t], 2 * besoinPct[t] - wBas, (t < 4) ? w[t + 1] + 4 : 0));
    }
    f.innerHTML = ETAPES.map(function (e, i) {
      var prec = i ? cumul[i - 1] : null;
      var taux = (prec != null && prec > 0) ? Math.round(100 * cumul[i] / prec) : null;
      var wSup = w[i], wInf = (i < 4) ? w[i + 1] : Math.max(20, w[i] - 6);
      var mSup = (100 - wSup) / 2, mInf = (100 - wInf) / 2;
      return '<div class="tdb-etuile" style="width:' + wSup + '%;background:' + COULEURS[i] + ';' +
        'clip-path:polygon(' + mSup + '% 0,' + (100 - mSup) + '% 0,' + (100 - mInf) + '% 100%,' + mInf + '% 100%)">' +
        '<span class="l1">' + e.lib + '</span>' +
        '<span class="l2"><span class="nb">' + cumul[i] + '</span>' +
        (taux != null ? '<span class="taux">' + taux + ' %</span>' : '') + '</span>' +
        '</div>';
    }).join("");

    /* Indicateurs : délai de vacance et pérennisation. */
    var emb = liste.filter(function (b) { return b.embaucheLe; });
    var delai = emb.length ? Math.round(emb.reduce(function (s, b) { return s + jours(b.cree, b.embaucheLe); }, 0) / emb.length) : null;
    var per6 = liste.filter(function (b) { return b.perenniseLe && jours(b.embaucheLe || b.cree, b.perenniseLe) >= 0 && b.statut === "perennise"; }).length;
    var k = document.getElementById("tdbKpis");
    k.innerHTML =
      '<div class="tdb-kpi"><div class="v">' + liste.length + '</div><div class="l">dossiers au total (chaîne signal → poste → accueil → embauche)</div></div>' +
      '<div class="tdb-kpi"><div class="v">' + (delai == null ? "—" : delai + " j") + '</div><div class="l">délai moyen signal → embauche (vacance du poste)</div></div>' +
      '<div class="tdb-kpi"><div class="v">' + (emb.length ? Math.round(100 * per6 / Math.max(1, emb.length)) + " %" : "—") + '</div><div class="l">embauches pérennisées (constatées à la main : 6 ou 12 mois)</div></div>' +
      '<div class="tdb-kpi"><div class="v">' + (emb.length ? Math.round(100 * emb.length / Math.max(1, cumul[0])) + " %" : "—") + '</div><div class="l">taux de transformation signal → embauche</div></div>';
    document.getElementById("tdbNote").textContent =
      "La pérennisation n'a de valeur qu'avec de vraies embauches en pilote : passez le dossier à « Pérennisé » au suivi de 6 ou 12 mois (entrée Diane / conventions de test).";

    /* Tableau des dossiers. */
    var zone = document.getElementById("tdbListe");
    if (!liste.length) {
      zone.innerHTML = '<div class="vide">Aucun dossier pour l\u2019instant.<br><br>Partez d\u2019un signal côté employeur (« Je cherche un salarié ») puis « 🧩 Structurer mon besoin dans le vivier » : la chaîne commencera ici.</div>';
      return;
    }
    var rows = liste.map(function (b) {
      var r = RANG[b.statut]; if (r == null) r = 0;
      var opts = BE_REC.STATUTS.map(function (s) {
        return '<option value="' + s + '"' + (s === b.statut ? " selected" : "") + '>' + LIBELLES[s] + '</option>';
      }).join("");
      var dates = [];
      if (b.embaucheLe) dates.push("embauche le " + b.embaucheLe.slice(0, 10));
      if (b.perenniseLe) dates.push("pérennisé le " + b.perenniseLe.slice(0, 10));
      return '<tr>' +
        '<td><b>' + esc(b.entreprise || "(entreprise ?)") + '</b><br><span style="color:#78716c">' + esc(b.metier || "") + (b.commune ? " · " + esc(b.commune) : "") + '</span></td>' +
        '<td><span class="tag s' + (r + 1) + '">' + LIBELLES[BE_REC.STATUTS[r]] + '</span><br><span style="color:#a8a29e;font-size:0.7rem">' + (b.cree ? b.cree.slice(0, 10) : "") + (dates.length ? " · " + dates.join(" · ") : "") + '</span></td>' +
        '<td><select data-id="' + esc(b.id) + '">' + opts + '</select></td>' +
        '<td><div class="act">' +
        (b.metier ? '<a href="../Be4-inclusion/employeur.html?metier=' + encodeURIComponent(b.metier) + '&src=be5">Be#4</a>' : '<a href="../Be4-inclusion/employeur.html">Be#4</a>') +
        '<button class="danger" data-sup="' + esc(b.id) + '">Supprimer</button>' +
        '</div></td>' +
        '</tr>';
    }).join("");
    zone.innerHTML = '<table><tr><th>Besoin</th><th>Étape &amp; dates</th><th>Faire avancer</th><th>Ouvrir</th></tr>' + rows + '</table>';

    zone.querySelectorAll("select[data-id]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        BE_REC.avancer(sel.getAttribute("data-id"), sel.value);
        dessiner();
      });
    });
    zone.querySelectorAll("button[data-sup]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var b = BE_REC.avoir(btn.getAttribute("data-sup"));
        if (confirm("Supprimer définitivement le dossier " + ((b && (b.entreprise || b.metier)) ? ("« " + (b.entreprise || b.metier) + " »") : "") + " ?")) {
          BE_REC.supprimer(btn.getAttribute("data-sup"));
          dessiner();
        }
      });
    });
  }

  window.tdbChaineDessiner = dessiner;
  dessiner();
  window.addEventListener("storage", dessiner); /* mise à jour si la chaîne avance dans un autre onglet */
})();
