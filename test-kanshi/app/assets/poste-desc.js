/* ===== Décrire le poste à pourvoir — éléments natifs dans la page =====
   Les étapes du vivier (Be#5) reprises directement dans Be#flair, sans iframe :
   1 · Décrire le poste à pourvoir (analyse ROME + métiers de référence suggérés)
   2 · Conditions de travail du poste (facultatif)
   Savoir-faire clés directement sous le bouton Analyser (5 proposées par l'IA)
   3 · Adapter le poste pour élargir le recrutement (facultatif)
   Moteur partagé par référence (rome-data, 02-decodage, 03-savoir-etre,
   04-analyseur, 08-certifs : CONTRAINTES, LEVIERS). Persisté localement,
   clé be2-poste-desc : rien ne quitte l'appareil. */
(function () {
  var el = document.getElementById("posteDesc");
  if (!el) return;
  if (typeof analyserTexte !== "function") {
    el.innerHTML = '<p class="muted">Moteur d\u2019analyse indisponible : le module ROME nu2019est pas chargé.</p>';
    return;
  }
  var CLE = "be2-poste-desc";
  function charger() {
    try { var d = JSON.parse(localStorage.getItem(CLE) || "null"); return (d && typeof d === "object") ? d : null; }
    catch (x) { return null; }
  }
  var etat = charger() || {};
  ["texte", "detect", "valide", "condEmp", "fiche", "softs", "leviers", "src"].forEach(function (k) {
    if (typeof etat[k] === "undefined") etat[k] = (k === "texte" || k === "fiche" || k === "src") ? "" : [];
    if (!Array.isArray(etat[k]) && k !== "texte" && k !== "fiche" && k !== "src") etat[k] = [];
  });
  var toutesOuvertes = false;

  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (x) {} }

  function etape(num, titre, sous) {
    return '<h4 style="margin-top:14px;margin-bottom:6px"><span style="color:#d61c20">' + num + " ·</span> " + titre +
      (sous ? ' <span class="muted" style="font-weight:400;font-size:0.78rem">(' + sous + ")</span>" : "") + "</h4>";
  }
  function chip(label, on, attr, titre) {
    return '<span class="pd-chip' + (on ? " on" : "") + '" ' + attr + (titre ? ' title="' + esc(titre) + '"' : "") + ">" +
      (on ? "✓ " : "＋ ") + esc(label) + "</span>";
  }
  function chips(liste) { return '<div class="pd-chips">' + liste.join("") + "</div>"; }

  /* ---- Graphique d'elargissement du vivier pour ce poste ----
     Barres : metier seul, puis + competences cles transférables, + savoirs-etre
     recherches, + metiers voisins (mobilite ROME). Lecture seule : candidatures
     reelles (Be#4) + parcours de demonstration. */
  var pdVivierCands = null;
  function pdMotsCand(c) {
    var t = (typeof rapproNorm === "function" ? rapproNorm([c.metier, c.atouts, c.lettre].join(" ")) : String([c.metier, c.atouts, c.lettre].join(" ")).toLowerCase());
    return {
      metierOk: function (ws) { return ws.length && ws.some(function (w) { return t.indexOf(w) >= 0; }); }
    };
  }
  /* Fractale d'elargissement : meme moteur visuel que la fractale de
     reconversion du diagnostic (14-vivier.js) : votre besoin au centre,
     metiers voisins en orbite (taille/couleur selon la couverture des
     competences retenues), points = savoir-faire couverts. */
  function pdDessinerVivier() {
    var bo = document.getElementById("pdVivierZone");
    if (!bo) return;
    var met = "";
    if (etat.fiche != null && etat.fiche !== "" && typeof TITLES !== "undefined" && TITLES[etat.fiche]) met = TITLES[etat.fiche];
    else { var im = document.getElementById("qrMetier"); met = ((im && im.value) || "").trim(); }
    if (!met || etat.fiche == null || etat.fiche === "" || typeof couvertureReq !== "function" || typeof NF === "undefined") {
      bo.innerHTML = '<p class="muted" style="margin-top:12px;font-size:0.82rem">📊 Renseignez le métier ci-dessus : la fractale d\u2019élargissement du vivier s\u2019affichera.</p>';
      return;
    }
    /* recherche intersectorielle : les 3 savoir-faire les plus discriminants,
       chacun pondere x100, balayent toutes les fiches ROME de tous les domaines. */
    var top3 = etat.valide.slice().sort(function (a, b) { return (SW[b] || 0) - (SW[a] || 0); }).slice(0, 3);
    var candsF = [];
    for (var jf = 0; jf < NF; jf++) {
      if (jf === etat.fiche) continue;
      var credit = 0;
      top3.forEach(function (r) { credit += 100 * couvertureReq(r, jf); });
      if (credit <= 0) continue;
      var mob2 = (typeof F_M !== "undefined" && (F_M[etat.fiche] || []).indexOf(jf) >= 0);
      /* proximite : couverture bonifiee par la mobilite officielle ROME */
      candsF.push({ j: jf, score: credit / (top3.length * 100), mob: mob2, prox: Math.min(1, credit / (top3.length * 100) + (mob2 ? 0.12 : 0)) });
    }
    /* tri par proximite : le top 3 des metiers les plus proches d'abord */
    var list = candsF.sort(function (a, b) { return b.prox - a.prox; }).slice(0, 10);
    var Wd = 680, Hd = 560, cx = Wd / 2, cy = Hd / 2;
    var svg = '<svg class="pdFra" viewBox="0 0 ' + Wd + " " + Hd + '" style="width:100%;height:auto;display:block;margin-top:6px">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="34" fill="#1c1917" fill-opacity="0.08"/><circle cx="' + cx + '" cy="' + cy + '" r="26" fill="#1c1917"/>' +
      '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">Votre</text>' +
      '<text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">besoin</text>';
    list.forEach(function (r, i) {
      var dom = (typeof DOMAINES !== "undefined") ? DOMAINES.filter(function (x) { return x.id === String(CODES[r.j]).charAt(0); })[0] : null;
      var c = (dom && typeof FAM_COUL !== "undefined" && FAM_COUL[dom.fam]) || "#64748b";
      /* top 3 : angles reguliers au plus pres du centre, autres en spirale ;
         l'ecart au centre traduit la proximite au besoin */
      var ang = (i < 3) ? (-Math.PI / 2 + i * 2.0944) : (-Math.PI / 2 + (i - 3) * 2.399963 + 0.7);
      var rad = (i < 3) ? (100 + 55 * (1 - r.prox)) : (170 + 130 * (1 - r.prox));
      var x = cx + rad * Math.cos(ang), y = cy + rad * Math.sin(ang);
      var nr = 12 + 22 * r.prox;
      var couv = top3.filter(function (rq) { return couvertureReq(rq, r.j) >= 0.5; });
      var wp = couv.reduce(function (a, rq) { return a + (SW[rq] || 0); }, 0);
      var maxW = top3.reduce(function (a, rq) { return a + (SW[rq] || 0); }, 0) || 1, lw = 1.5 + 9 * (wp / maxW);
      var del = (0.12 * i).toFixed(2); /* tracé dynamique : le top 3 se dessine en premier */
      svg += '<g class="pdFraN" style="animation-delay:' + del + 's"><title>' + esc(TITLES[r.j]) + " · proximité : " + Math.round(r.prox * 100) + " % · couverture des 3 savoir-faire clés : " + Math.round(r.score * 100) + " % · ROME " + esc(String(CODES[r.j]).split(",")[0]) + (r.mob ? " · mobilité officielle" : " · intersectoriel") + "</title>";
      svg += '<line class="pdFraL" style="animation-delay:' + del + 's" x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="' + c + '" stroke-width="' + lw + '" stroke-opacity="0.75" stroke-linecap="round"/>';
      if (i < 3 && wp > 0) {
        couv.sort(function (a, b) { return (SW[b] || 0) - (SW[a] || 0); }).slice(0, 3).forEach(function (sIdx, k2) {
          var ang2 = ang + (k2 - 1) * 0.55 - Math.PI / 2;
          var dr = nr + 20 + 12 * ((SW[sIdx] || 0) / maxW);
          var lx = x + dr * Math.cos(ang2), ly = y + dr * Math.sin(ang2);
          svg += '<line class="pdFraL" style="animation-delay:' + del + 's" x1="' + x + '" y1="' + y + '" x2="' + lx + '" y2="' + ly + '" stroke="' + c + '" stroke-width="' + (1 + 4 * ((SW[sIdx] || 0) / maxW)) + '" stroke-opacity="0.55" stroke-linecap="round"/>' +
            '<circle cx="' + lx + '" cy="' + ly + '" r="' + (4 + 6 * ((SW[sIdx] || 0) / maxW)) + '" fill="' + c + '" fill-opacity="0.85"/><title>' + esc(LABELS[sIdx]) + "</title>";
        });
      }
      svg += '<circle cx="' + x + '" cy="' + y + '" r="' + nr + '" fill="' + c + '" fill-opacity="' + (0.25 + 0.6 * r.prox) + '" stroke="' + c + '" stroke-width="1.5"/>';
      if (i < 3) { /* rang du top 3 : pastille numerotee + halo pointille */
        svg += '<circle cx="' + x + '" cy="' + y + '" r="' + (nr + 6) + '" fill="none" stroke="' + c + '" stroke-width="1" stroke-opacity="0.5" stroke-dasharray="3 3"/>' +
          '<circle cx="' + (x - nr * 0.75) + '" cy="' + (y - nr * 0.75) + '" r="8" fill="#1c1917" stroke="#fff" stroke-width="1.5"/>' +
          '<text x="' + (x - nr * 0.75) + '" y="' + (y - nr * 0.75 + 3) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">' + (i + 1) + "</text>";
      }
      if (r.mob) {
        svg += '<circle cx="' + (x + nr * 0.75) + '" cy="' + (y - nr * 0.75) + '" r="7.5" fill="' + c + '" stroke="#fff" stroke-width="1.5"/><text x="' + (x + nr * 0.75) + '" y="' + (y - nr * 0.75 + 2.6) + '" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">★</text>';
      }
      var lab = String(TITLES[r.j]).split("/")[0].trim();
      svg += '<text x="' + x + '" y="' + (y - nr - 6) + '" text-anchor="middle" font-size="' + (8.5 + 3 * r.prox) + '" font-weight="700" fill="#1c1917">' + esc(lab.length > 21 ? lab.slice(0, 20) + "…" : lab) + "</text>" +
        '<text x="' + x + '" y="' + (y + nr + 12) + '" text-anchor="middle" font-size="' + (8 + 2.5 * r.prox) + '" fill="' + c + '" font-weight="700">' + Math.round(r.score * 100) + " %</text></g>";
    });
    var nbDom = {};
    list.forEach(function (r) { nbDom[String(CODES[r.j]).charAt(0)] = 1; });
    svg += '<text x="' + cx + '" y="' + (cy + 52) + '" text-anchor="middle" font-size="8" fill="#78716c">' + "Top 3 des métiers les plus proches en orbite interne · " + top3.length + " savoir-faire clés ×100 · " + Object.keys(nbDom).length + " secteur(s)</text></svg>";
    /* legend : nombre de candidats du bassin touchés par l'elargissement */
    var n1 = 0, n4 = 0;
    if (pdVivierCands && typeof rapproTokens === "function") {
      var wMet = rapproTokens(met);
      var wMob = [];
      list.forEach(function (o2) { if (TITLES[o2.j]) rapproTokens(TITLES[o2.j]).forEach(function (w) { wMob.push(w); }); });
      pdVivierCands.forEach(function (c) {
        var m = pdMotsCand(c);
        if (m.metierOk(wMet)) n1++;
        if (m.metierOk(wMet) || m.metierOk(wMob)) n4++;
      });
    }
    bo.innerHTML = '<p class="muted" style="margin-top:12px;font-size:0.82rem"><b>📊 Élargissement du vivier pour « ' + esc(met) + ' »</b> — recherche intersectorielle sur les 3 savoir-faire clés les plus discriminants (×100), tous secteurs ROME. La fractale se trace dynamiquement depuis votre besoin vers les métiers les plus proches (l\u2019écart au centre mesure la proximité) ; le top 3 est numéroté et cerclé de pointillés ; le trait s\u2019épaissit avec les savoir-faire déjà couverts ; les points figurent les savoir-faire satisfaits ; l\u2019étoile ★ signale une mobilité officielle. Elle se met à jour à chaque savoir-faire validé ou écarté.</p>' +
      svg +
      (pdVivierCands ? '<p class="muted" style="font-size:0.74rem;margin-top:4px">' + pdVivierCands.length + " candidat(s) du bassin (candidatures réelles + parcours de démonstration) · métier recherché seul : " + n1 + " · avec les métiers voisins : " + n4 + " · lecture seule, aucune donnée touchée.</p>" : "");
  }
  /* Pool de candidats du bassin mutualise (candidatures reelles Be#4 +
     parcours de demonstration), charge une seule fois puis memorise. */
  function pdPoolCharger(cb) {
    if (pdVivierCands) { cb(); return; }
    var cands = [];
    (typeof CANDIDATS !== "undefined" ? CANDIDATS : []).forEach(function (c) {
      cands.push({ nom: c.nom, metier: c.profil || "", atouts: [c.atouts || "", (c.competences || []).join(" ")].join(" "), lettre: "" });
    });
    if (typeof get === "function") {
      get("/api/be4-campagnes", function (d) {
        ((d && d.ok) ? d.campagnes || [] : []).forEach(function (c) {
          cands.push({ nom: ((c.prenom || "") + " " + (c.nom || "")).trim(), metier: c.metier || "", atouts: c.atouts || "", lettre: c.lettre || "" });
        });
        pdVivierCands = cands;
        cb();
      });
    } else { pdVivierCands = cands; cb(); }
  }
  function pdChargerVivier() {
    pdPoolCharger(pdDessinerVivier);
  }
  /* Fractale dynamique : quand la zone est ouverte, elle se retrace a chaque
     changement de savoir-faire valides/ecartes ou de metier retenu. */
  function pdVivierMaj() {
    if (pdZoneType === "elargir") pdDessinerVivier();
  }
  /* Top des metiers voisins du poste : meme moteur que la fractale
     (3 savoir-faire cles x100, bonifies par la mobilite officielle ROME). */
  function pdVoisinsListe() {
    if (etat.fiche == null || etat.fiche === "" || typeof NF === "undefined" || typeof couvertureReq !== "function" || !etat.valide.length || typeof TITLES === "undefined") return [];
    var t3 = etat.valide.slice().sort(function (a, b) { return (SW[b] || 0) - (SW[a] || 0); }).slice(0, 3);
    var cf = [];
    for (var jf = 0; jf < NF; jf++) {
      if (jf === etat.fiche) continue;
      var credit = 0;
      t3.forEach(function (r) { credit += 100 * couvertureReq(r, jf); });
      if (credit <= 0) continue;
      var mob2 = (typeof F_M !== "undefined" && (F_M[etat.fiche] || []).indexOf(jf) >= 0);
      cf.push({ j: jf, prox: Math.min(1, credit / (t3.length * 100) + (mob2 ? 0.12 : 0)) });
    }
    return cf.sort(function (a, b) { return b.prox - a.prox; }).slice(0, 10)
      .map(function (o) { return { t: TITLES[o.j], prox: o.prox }; }).filter(function (o) { return o.t; });
  }
  /* Potentiel de recrutement, indicateur dynamique pour l'employeur :
     candidats correspondant a la description initiale, puis resultat avec
     l'elargissement vers les metiers voisins, plus tension du metier
     (indice /api/be4-tension, mis en cache par metier). */
  var pdTension = { metier: null, an: null };
  var pdPotTimer = null;
  function pdTensBadgeHtml(an) {
    if (!an) return '<span class="muted">non estimée pour ce métier</span>';
    return '<span class="badge ' + (an.indice >= 60 ? "acc" : "") + '">' + an.indice + "/100</span>" +
      (an.en_tension ? " demande avérée" : " demande non avérée") +
      (an.demande_cachee ? " · demande cachée vraisemblable" : "");
  }
  function pdPotentielMaj() {
    var bo = document.getElementById("pdPotentiel");
    if (!bo) return;
    var besoin = (typeof rapproBesoinPosteDesc === "function") ? rapproBesoinPosteDesc() : null;
    if (!besoin || typeof rapproScoreCandidat !== "function" || typeof rapproTokens !== "function") {
      bo.innerHTML = '<p class="muted" style="margin:0;font-size:0.78rem">👥 Décrivez le poste ou choisissez le métier : le potentiel de candidats du bassin s\u2019affichera ici, avant et après élargissement, avec la tension du métier.</p>';
      return;
    }
    var met = (etat.fiche != null && etat.fiche !== "" && typeof TITLES !== "undefined" && TITLES[etat.fiche]) ? TITLES[etat.fiche] : String((document.getElementById("qrMetier") || {}).value || "").trim();
    function calcul() {
      var voisins = pdVoisinsListe();
      var nD = 0, nE = 0;
      pdVivierCands.forEach(function (c) {
        var s = rapproScoreCandidat(besoin, c);
        var txt = rapproTokens([c.metier, c.atouts, c.lettre].join(" "));
        var vois = voisins.some(function (v) {
          var ws = rapproTokens(v.t);
          return ws.length && ws.some(function (w) { return txt.indexOf(w) >= 0; });
        });
        if (s.score > 0) nD++;
        if (s.score > 0 || vois) nE++;
      });
      var tens = (pdTension.metier === met) ? pdTensBadgeHtml(pdTension.an) : '<span id="pdTensBadge" class="muted">évaluation en cours…</span>';
      /* vivier France Travail : snapshot public Data Emploi (ft-marche-03.js),
         compteurs du marche du travail de l'Allier ; DOMAINES s'enrichira
         du bulletin DREETS (repartition par domaine professionnel). */
      var ftHtml = "";
      if (typeof FT_MARCHE_03 !== "undefined" && FT_MARCHE_03 && FT_MARCHE_03.demandeurs) {
        var domKey = (typeof CODES !== "undefined" && etat.fiche != null && etat.fiche !== "" && CODES[etat.fiche]) ? String(CODES[etat.fiche]).split(",")[0].trim().toUpperCase().charAt(0) : "";
        var domCpt = (domKey && FT_MARCHE_03["DOMAINES"] && FT_MARCHE_03["DOMAINES"][domKey]) || null;
        ftHtml = ' · <b style="color:var(--ink)">France Travail</b> : ' + FT_MARCHE_03.demandeurs.toLocaleString("fr-FR") +
          " demandeur(s) d\u2019emploi inscrit" + (FT_MARCHE_03.demandeurs > 1 ? "s" : "") + " (cat. A-B-C) et " + FT_MARCHE_03.offres.toLocaleString("fr-FR") +
          " offre(s) diffusée(s) sur 12 mois dans l\u2019Allier (" + esc(FT_MARCHE_03.periode || "") + ")" +
          (domCpt ? ", dont ≈ " + Number(domCpt).toLocaleString("fr-FR") + " sur ce domaine de métiers" : "");
      }
      bo.innerHTML = '<p class="muted" style="margin:0;font-size:0.78rem"><b style="color:var(--ink)">👥 Potentiel de candidats</b> — d\u2019après votre description : <b style="color:var(--ink)">' + nD + '</b> candidat(s) du bassin · avec l\u2019élargissement vers ' + voisins.length + ' métier(s) voisin(s) : <b style="color:var(--ink)">' + nE + '</b> sur ' + pdVivierCands.length + ' candidature(s) (réelles + parcours de démonstration) · tension du métier : ' + tens + (etat.fiche != null && etat.fiche !== "" && typeof pillRefIA === "function" ? " " + pillRefIA(CODES[etat.fiche]) : "") + ftHtml + '</p>';
      if (pdTension.metier !== met && met && typeof post === "function") {
        post("/api/be4-tension", { metier: met }, function (a) {
          pdTension = { metier: met, an: (a && a.ok && a.analyse) ? a.analyse : null };
          var sp = document.getElementById("pdTensBadge");
          if (sp) sp.outerHTML = pdTensBadgeHtml(pdTension.an) + (pdTension.an && pdTension.an.explication ? ' <small style="color:#78716c">' + esc(pdTension.an.explication) + "</small>" : "");
        });
      }
    }
    if (pdVivierCands) calcul(); else pdPoolCharger(calcul);
  }

  function rendre() {
    var ia = etat.valide.slice(0, 5); /* 5 compétences proposées par l'IA */
    var h = '<p class="muted" style="margin:0 0 8px;font-size:0.78rem">🧠 Savoir-faire, compétences et métiers de référence proposés par une intelligence artificielle : des indications à valider par l\u2019employeur et le référent emploi, jamais des décisions.</p>' +
      '<div style="margin:2px 0 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label class="fl" style="margin:0">Étape du poste</label><select id="pdTuileSel" style="padding:6px 8px;border:1px solid var(--bord,#ddd);border-radius:8px;font-size:0.85rem;background:var(--fond,#fff)"><option value="1">1 · Décrire le poste à pourvoir</option><option value="2">2 · Conditions de travail du poste (facultatif)</option><option value="3">3 · Adapter le poste pour élargir le recrutement (facultatif)</option><option value="4">4 · Passer à l’action (simuler, enregistrer le brouillon, déposer l’offre)</option></select></div>' +
      '<div id="pdT1">';

    /* ---- 1 · Décrire le poste à pourvoir (titre de la carte, pas de doublon ici) ---- */
    h += '<textarea id="pdTexte" placeholder="Ex. : nous recherchons une personne pour l\u2019accueil et le conseil client, gestion des stocks, encaissement, mise en rayon, respect des règles d\u2019hygiène et sécurité…">' + esc(etat.texte) + "</textarea>" +
      '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
      '<button class="btn" id="pdAnalyser">🔍 Analyser la description</button>' +
      (etat.detect.length ? '<span class="muted">' + etat.detect.length + " savoir-faire détecté" + (etat.detect.length > 1 ? "s" : "") + " · " + etat.valide.length + " validé" + (etat.valide.length > 1 ? "s" : "") + "</span>" : "") +
      '<button class="btn ghost" id="pdToutEffacer" style="margin-left:auto" title="Efface la tuile : description, savoir-faire, conditions, leviers">🗑 Tout effacer</button>' +
      "</div>";
    /* ---- Savoir-faire cles, directement sous le bouton Analyser la description ---- */
    if (etat.detect.length) {
      h += '<p class="muted" style="margin-top:10px"><b>Savoir-faire clés du poste</b> — cliquez pour écarter une exigence (levier d\u2019élargissement de la recherche) :</p>' +
        chips(ia.map(function (i) { return chip(LABELS[i] + " (×" + SW[i] + ")", true, 'data-req="' + i + '"'); }));
    } else {
      h += '<p class="muted" style="margin-top:10px">Aucun savoir-faire pour l\u2019instant : renseignez le métier ci-dessus, ou décrivez le poste puis « Analyser la description ».</p>';
    }
    /* Autres competences du metier retenu : bouton qui les revele, clic = ajout. */
    if (etat.fiche != null && etat.fiche !== "") {
      var am = [];
      if (typeof F_S !== "undefined" && F_S[etat.fiche] && F_S[etat.fiche].length) {
        /* reste du coeur du metier : savoir-faire officiels de la fiche non encore affiches */
        F_S[etat.fiche].forEach(function (r2) {
          if (etat.detect.indexOf(r2) >= 0) return;
          am.push({ r: r2, sc: SW[r2] || 0 });
        });
        am.sort(function (a, b) { return b.sc - a.sc; });
      }
      if (!am.length) {
        for (var r2 = 0; r2 < SW.length; r2++) {
          if (etat.detect.indexOf(r2) >= 0) continue;
          var cv = couvertureReq(r2, etat.fiche);
          if (cv >= 0.5) am.push({ r: r2, sc: cv * (SW[r2] || 0) }); /* au moins la moitie des mots partages */
        }
        am.sort(function (a, b) { return b.sc - a.sc; });
      }
      am = am.slice(0, 30); /* plafond affichable */
      if (am.length) {
        h += '<p class="muted" style="margin-top:6px"><a href="#" id="pdAutresMetier" style="color:#d61c20">' + (toutesOuvertes ? "Masquer" : "Afficher") + " les " + am.length + " autre(s) compétence(s) du métier retenu</a></p>" +
          (toutesOuvertes ? chips(am.map(function (x) { return chip(LABELS[x.r] + " (×" + SW[x.r] + ")", false, 'data-reqa="' + x.r + '"'); })) : "");
      }
    }
    if (typeof SOFTS !== "undefined" && SOFTS.length) {
      h += '<p class="muted" style="margin-top:10px">Savoirs-être recherchés en priorité :</p>' + chips(SOFTS.map(function (s, i) {
        return chip(s.l, etat.softs.indexOf(i) >= 0, 'data-soft="' + i + '"');
      }));
    }
    /* Potentiel de candidats : tuile autonome placee dans les pages juste
       avant « Passer a l'action » ; remplie par pdPotentielMaj(). */

    h += '</div><div id="pdT2">';

    /* ---- 2 · Conditions de travail du poste ---- */
    if (typeof CONTRAINTES !== "undefined") {
      h += etape(2, "Conditions de travail du poste", "facultatif") +
        '<p class="muted">Cochez ce que le poste implique réellement : le rapprochement signalera les candidats issus de métiers déjà habitués à ces conditions.</p>' +
        chips(CONTRAINTES.map(function (c, ci) {
          return chip(c.l, etat.condEmp.indexOf(ci) >= 0, 'data-ce="' + ci + '"');
        })) +
        (etat.condEmp.length ? '<p class="muted">' + etat.condEmp.length + " condition(s) déclarée(s).</p>" : "");
    }


    /* ---- 3 · Adapter le poste pour élargir le recrutement ---- */
    h += '</div><div id="pdT3">';
    if (typeof LEVIERS !== "undefined") {
      h += '<h4 id="pdEtape4" style="margin-top:14px;margin-bottom:6px"><span style="color:#d61c20">3 ·</span> Adapter le poste pour élargir le recrutement <span class="muted" style="font-weight:400;font-size:0.78rem">(facultatif)</span></h4>' +
        '<p class="muted">Chaque levier retenu agit directement sur le rapprochement (candidats élargis, contraintes neutralisées, seuil de formation) :</p>' +
        '<div class="pd-chips">' + LEVIERS.map(function (l, li) {
          return chip(l.t, etat.leviers.indexOf(li) >= 0, 'data-lev="' + li + '"', l.d);
        }).join("") + "</div>" +
        (etat.leviers.length ? '<p class="muted">' + etat.leviers.length + " levier(s) retenu(s).</p>" : "");
    }

    h += "</div>";
    h += '<p class="muted" style="margin-top:12px;font-size:0.78rem">Tout est conservé sur cet appareil.</p>';
    el.innerHTML = h;
    var selT = document.getElementById("pdTuileSel");
    if (selT) {
      selT.value = pdTuileOuverte;
      selT.addEventListener("change", function () { pdTuileOuverte = selT.value; pdTuileAfficher(); });
    }
    pdTuileAfficher();

    /* ---- Écouteurs ---- */
    var ta = document.getElementById("pdTexte");
    ta.addEventListener("input", function () {
      etat.texte = ta.value; sauver();
      /* potentiel dynamique pendant la saisie, sans re-render complet */
      if (pdPotTimer) clearTimeout(pdPotTimer);
      pdPotTimer = setTimeout(pdPotentielMaj, 500);
    });
    document.getElementById("pdAnalyser").addEventListener("click", function () {
      var d = analyserTexte(etat.texte || "");
      var nouveaux = d.map(function (x) { return x.i; });
      /* l'analyse enrichit, elle n'efface pas : les savoir-faire deja
         retenus (metier saisi, ajouts manuels) sont conserves ; ceux
         detectes dans la description s'ajoutent sans doublon. */
      var base = etat.detect.slice();
      nouveaux.forEach(function (i) { if (base.indexOf(i) < 0) base.push(i); });
      etat.detect = base;
      var val = etat.valide.slice();
      nouveaux.slice(0, 5).forEach(function (i) { if (val.indexOf(i) < 0) val.push(i); }); /* 5 propositions de l'IA en plus */
      etat.valide = val;
      etat.src = "texte"; /* savoir-faire issus de la description analysee */
      sauver(); rendre();
    });
    var bEff = document.getElementById("pdToutEffacer");
    if (bEff) bEff.addEventListener("click", function () {
      if (!window.confirm("Effacer toute la description du poste (étapes 1 à 4) ?")) return;
      etat.texte = ""; etat.detect = []; etat.valide = []; etat.fiche = ""; etat.src = "";
      etat.softs = []; etat.condEmp = []; etat.leviers = [];
      toutesOuvertes = false;
      sauver(); rendre();
    });
    var aToutes = document.getElementById("pdAutresMetier");
    if (aToutes) aToutes.addEventListener("click", function (ev) { ev.preventDefault(); toutesOuvertes = !toutesOuvertes; rendre(); });
    Array.prototype.forEach.call(el.querySelectorAll("[data-reqa]"), function (c) {
      c.addEventListener("click", function () {
        var i = parseInt(c.getAttribute("data-reqa"), 10);
        if (etat.detect.indexOf(i) < 0) etat.detect.push(i);
        if (etat.valide.indexOf(i) < 0) etat.valide.push(i);
        sauver(); rendre();
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll("[data-req]"), function (c) {
      c.addEventListener("click", function () {
        var i = parseInt(c.getAttribute("data-req"), 10);
        var k = etat.valide.indexOf(i);
        if (k >= 0) etat.valide.splice(k, 1); else etat.valide.push(i);
        sauver(); rendre();
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll("[data-ref]"), function (c) {
      c.addEventListener("click", function () {
        var j = parseInt(c.getAttribute("data-ref"), 10);
        etat.fiche = (etat.fiche === j) ? "" : j;
        if (etat.fiche !== "" && !etat.detect.length) pdRemplirDepuisFiche(etat.fiche); /* les 5 competences suivent le metier retenu */
        sauver(); rendre();
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll("[data-soft]"), function (c) {
      c.addEventListener("click", function () {
        var i = parseInt(c.getAttribute("data-soft"), 10);
        var k = etat.softs.indexOf(i);
        if (k >= 0) etat.softs.splice(k, 1); else etat.softs.push(i);
        sauver(); rendre();
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll("[data-ce]"), function (c) {
      c.addEventListener("click", function () {
        var i = parseInt(c.getAttribute("data-ce"), 10);
        var k = etat.condEmp.indexOf(i);
        if (k >= 0) etat.condEmp.splice(k, 1); else etat.condEmp.push(i);
        sauver(); rendre();
      });
    });
    Array.prototype.forEach.call(el.querySelectorAll("[data-lev]"), function (c) {
      c.addEventListener("click", function () {
        var i = parseInt(c.getAttribute("data-lev"), 10);
        var k = etat.leviers.indexOf(i);
        if (k >= 0) etat.leviers.splice(k, 1); else etat.leviers.push(i);
        sauver(); rendre();
      });
    });
    pdVivierMaj(); /* fractale dynamique : retrace si l'elargissement est affiche */
    pdPotentielMaj(); /* indicateur candidats + tension : recalcule a chaque changement */
  }

  /* Style local des pastilles (aucune collision avec les styles Be#flair) */
  var st = document.createElement("style");
  st.textContent = ".pd-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}" +
    ".pd-chip{display:inline-flex;align-items:center;gap:4px;padding:4px 11px;border-radius:999px;border:1px solid #d6d3d1;background:#f5f5f4;color:#1c1917;font-size:0.74rem;cursor:pointer;user-select:none}" +
    ".pd-chip.on{background:#1c1917;color:#fff;border-color:#1c1917}" +
    ".pd-chip:hover{border-color:#d61c20;color:#d61c20}" +
    ".pd-chip.on:hover{color:#fff}" +
    /* Modale « Poste vacant vs profil adapté » (moteur 21-modale-poste.js,
       habillée ici car la feuille du vivier n'est pas chargée dans Be#flair) */
    ".modal-fond{position:fixed;inset:0;z-index:1200;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:16px}" +
    ".modal{background:#fff;color:#1c1917;border-radius:14px;width:100%;max-width:900px;max-height:92vh;overflow:auto;padding:16px 18px}" +
    ".modal .tete{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}" +
    ".modal h2{font-size:1rem;margin:0}" +
    ".modal .sous{font-size:0.72rem;color:#78716c;margin-top:2px}" +
    ".modal .fermer{border:none;background:none;font-size:1.25rem;cursor:pointer;color:#1c1917}" +
    ".modal .corps.deux{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:10px}" +
    "@media(max-width:800px){.modal .corps.deux{grid-template-columns:1fr}}" +
    ".modal .lig-param{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:0.78rem;margin-top:6px}" +
    ".modal .flux-carte{border:1px solid #d6d3d1;border-radius:12px;padding:10px;margin-top:6px}" +
    ".modal .note{font-size:0.72rem;color:#78716c}" +
    ".modal .grand{font-size:1.25rem;font-weight:800;margin:2px 0}" +
    ".modal .ok{color:#166534}.modal .bad{color:#b91c1c}" +
    ".modal input[type=range]{width:100%}" +
    ".modal select,.modal input[type=number]{padding:4px 6px;border:1px solid #d6d3d1;border-radius:8px;font-size:0.8rem}";
  document.head.appendChild(st);

  /* ---- Competences pre-remplies a partir du metier (qrMetier) ----
     Si aucune analyse n a encore ete faite, la fiche ROME du metier choisi
     fournit les savoir-faire les mieux couverts : les 5 premiers sont
     proposes a valider. Ne touche jamais une analyse deja faite. */
  function pdDepuisMetier() {
    var inpM = document.getElementById("qrMetier");
    var v = ((inpM && inpM.value) || "").trim();
    if (!v || typeof TITLES === "undefined") return;
    var vn = (typeof sgNorm === "function" ? sgNorm(v) : v.toLowerCase());
    var j = -1;
    for (var i = 0; i < TITLES.length; i++) {
      if (sgNorm(TITLES[i]) === vn) { j = i; break; }
    }
    if (j < 0) { /* titre ROME commence par la saisie (Ex. : "plombier") */
      for (var i2 = 0; i2 < TITLES.length; i2++) {
        var t2 = sgNorm(TITLES[i2]);
        if (t2.indexOf(vn) === 0 && vn.length >= 4) { j = i2; break; }
      }
    }
    if (j < 0) { /* repli : detection par motifs Be#flair puis recherche du code ROME dans CODES */
      var d = (typeof sgDetecterMetier === "function") ? sgDetecterMetier(v) : null;
      var rc = d && d.rome ? String(d.rome).split(",")[0].trim().toUpperCase() : "";
      if (rc) {
        for (var i3 = 0; i3 < TITLES.length; i3++) {
          var cs = String(CODES[i3] || "").split(",");
          for (var k = 0; k < cs.length; k++) if (cs[k].trim().toUpperCase() === rc) { j = i3; break; }
          if (j >= 0) break;
        }
      }
    }
    if (j < 0) { /* repli par mots : meilleur titre ROME dont les mots apparaissent dans la saisie */
      var vtok = (typeof rapproTokens === "function" ? rapproTokens(v) : sgNorm(v).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; }));
      var best = -1, bestHit = 0;
      for (var i4 = 0; i4 < TITLES.length; i4++) {
        var tk = sgNorm(TITLES[i4]).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; });
        var hit = 0;
        tk.forEach(function (w) { if (vtok.indexOf(w) >= 0) hit++; });
        if (hit > bestHit) { bestHit = hit; best = i4; }
      }
      if (best >= 0 && bestHit >= 1) j = best;
    }
    if (j < 0) return;
    /* le metier saisi pilote toujours les savoir-faire : on ne saute le
       remplissage que si les savoir-faire affiches viennent deja de cette
       fiche (sinon une analyse de description bloquait la reprise en main) */
    if (etat.detect.length && etat.fiche === j && etat.src === "fiche") return;
    if (!pdRemplirDepuisFiche(j)) return;
    sauver();
    rendre();
  }
  /* Competences d'une fiche ROME : tri couverture x poids, 10 detectees / 5 validees. */
  function pdRemplirDepuisFiche(j) {
    var reqs = [];
    if (typeof F_S !== "undefined" && F_S[j] && F_S[j].length) {
      /* coeur du metier : la liste officielle de savoir-faire de la fiche ROME, triee par poids */
      F_S[j].slice().sort(function (a, b) { return (SW[b] || 0) - (SW[a] || 0); }).forEach(function (r) {
        reqs.push({ r: r, sc: SW[r] || 0 });
      });
    } else {
      for (var r = 0; r < SW.length; r++) {
        var sc = (SW[r] || 0) * couvertureReq(r, j);
        if (sc > 0) reqs.push({ r: r, sc: sc });
      }
      reqs.sort(function (a, b) { return b.sc - a.sc; });
    }
    if (!reqs.length) return false;
    etat.fiche = j;
    etat.src = "fiche"; /* les savoir-faire viennent du metier saisi */
    etat.detect = reqs.slice(0, 10).map(function (x) { return x.r; });
    etat.valide = etat.detect.slice(0, 5);
    /* savoirs-etre recherches en priorite : affinites sectorielles du domaine du metier */
    if (!etat.softs.length && typeof SOFTS !== "undefined" && typeof CODES !== "undefined" && CODES[j]) {
      var dl = String(CODES[j]).split(",")[0].trim().toUpperCase().charAt(0);
      if (dl) {
        var sel = [];
        for (var si = 0; si < SOFTS.length && sel.length < 6; si++) {
          if (SOFTS[si].dom && SOFTS[si].dom.indexOf(dl) >= 0) sel.push(si);
        }
        etat.softs = sel;
      }
    }
    return true;
  }
  var inpMetier = document.getElementById("qrMetier");
  if (inpMetier) {
    inpMetier.addEventListener("input", pdDepuisMetier);
    inpMetier.addEventListener("change", pdDepuisMetier);
    try { pdDepuisMetier(); } catch (x2) { el.innerHTML = '<p class="muted" style="color:#b91c1c;font-weight:600">⚠ Erreur métier → savoir-faire : ' + esc(String((x2 && x2.message) || x2)) + '</p>'; }
  }

  try {
    rendre();
  } catch (x1) {
    el.innerHTML = '<p class="muted" style="color:#b91c1c;font-weight:600">⚠ Erreur du module « Décrire le poste » : ' + esc(String((x1 && x1.message) || x1)) + '</p>';
  }

  /* ---- Tuile « Passer à l'action » (fond rouge) : les 4 actions ----
     Toutes s'affichent de la même manière : dans la carte sous la tuile
     (#pdVivierZone), un clic bascule, un second clic referme. */
  var pdStatut = document.getElementById("pdStatut");
  function pdDire(msg) {
    if (!pdStatut) return;
    pdStatut.innerHTML = msg;
    /* les consignes longues ne doivent pas deborder du cadre de la tuile :
     * retour a la ligne autorise dans les pastilles (nowrap par defaut) */
    Array.prototype.forEach.call(pdStatut.querySelectorAll(".badge"), function (bd) {
      bd.style.whiteSpace = "normal";
      bd.style.maxWidth = "100%";
      bd.style.overflowWrap = "break-word";
    });
  }
  /* consigne par defaut sous la ligne d'actions, remplacee au premier clic */
  pdDire("Consigne : cliquez une action — 💰 simuler le coût du poste vacant, élargir la recherche, déposer l’offre ou générer l\u2019affichette — le résultat s\u2019affiche dans la carte sous cette tuile ; un second clic referme l\u2019affichage.");
  var pdZoneType = null;
  var pdTuileOuverte = "1";
  function pdTuileAfficher() {
    for (var ti = 1; ti <= 3; ti++) {
      var te = document.getElementById("pdT" + ti);
      if (te) te.style.display = (pdTuileOuverte === String(ti)) ? "" : "none";
    }
    /* etape 4 : les tuiles se replient, la vue descend vers « Passer a l'action » */
    if (pdTuileOuverte === "4") {
      var cible = document.getElementById("pdPotentiel");
      if (cible && cible.scrollIntoView) cible.scrollIntoView({ behavior: "smooth", block: "start" });
      pdDire("Étape 4 · Passer à l'action : simulez le coût du poste vacant, enregistrez le brouillon ou déposez l’offre dans la carte ci-dessous.");
    }
  }
  function pdZoneOuvrir(type, html) {
    var zone = document.getElementById("pdVivierZone");
    if (!zone) { pdDire('<span class="badge">Zone d\u2019affichage indisponible.</span>'); return null; }
    if (pdZoneType === type) {
      zone.style.display = "none"; zone.innerHTML = ""; pdZoneType = null;
      pdDire('<span class="badge">Masqué. Recliquez pour rouvrir.</span>');
      return null;
    }
    zone.style.display = ""; zone.innerHTML = html; pdZoneType = type;
    zone.scrollIntoView({ behavior: "smooth", block: "center" });
    return zone;
  }
  /* Simulation du cout du poste vacant : moteur de la modale « Poste vacant
     vs profil adapte ». Parametres ajustables dans la carte (champs pdSimp),
     persistes localement (cle be2-simul-poste) : rien ne quitte l'appareil. */
  var SIM_CLE = "be2-simul-poste";
  function pdSimParams() {
    var S = 35000;
    var remu = ((document.getElementById("qrRemu") || {}).value || "").trim();
    var m = String(remu).match(/(\d[\d\s\u00a0.,]*)/);
    if (m) {
      var v = parseFloat(m[1].replace(/[\s\u00a0.]/g, "").replace(",", "."));
      if (v >= 500 && v <= 25000) S = Math.round(v * 12);
    }
    var p = { S: S, M: 2, D: 4, frac: 40, cov: 1800, F: 4000, n: 2 };
    var st = null;
    try { st = JSON.parse(localStorage.getItem(SIM_CLE) || "null"); } catch (x) {}
    if (st && typeof st === "object") {
      for (var k in p) if (typeof st[k] === "number" && isFinite(st[k])) p[k] = st[k];
    }
    return p;
  }
  function pdSimulerHtml() {
    function fmt(n) { return (n < 0 ? "−" : "") + Math.round(Math.abs(n)).toLocaleString("fr-FR") + " €"; }
    function champ(label, id, val) {
      return '<label style="display:flex;flex-direction:column;gap:2px"><span style="color:#1c1917;font-size:0.7rem">' + label + '</span>' +
        '<input class="pdSimp" id="' + id + '" type="text" inputmode="decimal" value="' + val + '" style="padding:4px 6px;border:1px solid #d6d3d1;border-radius:8px;font-size:0.8rem"></label>';
    }
    var P = pdSimParams();
    var S = Math.min(500000, Math.max(1000, P.S));
    var M = Math.min(10, Math.max(1, P.M));
    var frac = Math.min(100, Math.max(0, P.frac)) / 100;
    var cov = Math.min(100000, Math.max(0, P.cov));
    var F = Math.min(100000, Math.max(0, P.F));
    var n = Math.min(10, Math.max(0, P.n));
    var Dm = Math.min(24, Math.max(0, Math.round(P.D)));
    var T = 12, sm = S / 12, OETH = 4752;
    var ramp = function (t) { return Math.min(1, 0.7 + 0.1 * t); };
    var vac = frac * M * sm * 1.15 + cov;
    var salMois = sm + 2 * F / 12, netP = [], netStd = [];
    for (var t = 1; t <= T; t++) {
      netP.push(1 * M * sm * ramp(t) - salMois);
      netStd.push(M * sm * ramp(t) - sm - F / 12);
    }
    var aides = n * (3150 + OETH * T / 12);
    var base = -vac * Math.min(Dm, T) + netStd.slice(Dm).reduce(function (a, x) { return a + x; }, 0);
    var alt = netP.reduce(function (a, x) { return a + x; }, 0) + aides;
    var cum = 0, be = null;
    for (var t2 = 0; t2 < T; t2++) { cum += netP[t2] + (t2 < Dm ? vac : 0); if (be === null && cum + aides > 0) be = t2 + 1; }
    var c1 = S + F, cx = S + 2 * F;
    return '<p style="color:#1c1917;font-size:0.82rem"><b>💰 Simulation du coût du poste vacant</b> — hypothèses ajustables ci-dessous · temps partiel 50 % + 50 % sur le même poste · salaire annuel chargé ' + fmt(S) + '</p>' +
      '<div style="border:1px solid #a8a29e;border-radius:12px;padding:10px;margin-top:8px;background:#fafaf9"><p style="color:#1c1917;font-size:0.74rem;margin:0 0 6px"><b>Ajustez vos hypothèses</b> (mémorisé sur cet appareil) :</p>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
      champ("Salaire annuel chargé (€)", "pdSimS", S) +
      champ("ETP à pourvoir", "pdSimM", M) +
      champ("Mois d\u2019attente avant remplacement", "pdSimD", Dm) +
      champ("Marge perdue par mois de vacance (%)", "pdSimFrac", Math.round(frac * 100)) +
      champ("Couverture intérim / heures sup (€/mois)", "pdSimCov", Math.round(cov)) +
      champ("Coûts fixes par recrutement (€)", "pdSimF", Math.round(F)) +
      champ("Recrutements aidés (nombre)", "pdSimN", n) +
      '</div><button type="button" class="pdSimRaz" style="margin-top:6px;padding:4px 10px;border:1px solid #d6d3d1;border-radius:8px;background:#fff;font-size:0.72rem;cursor:pointer">Réinitialiser les valeurs par défaut</button></div>' +
      '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:10px;margin-top:8px"><p style="color:#1c1917;font-size:0.74rem;margin:0">Coût mensuel du poste vacant</p><p style="font-size:1.25rem;font-weight:800;color:#b91c1c;margin:2px 0">' + fmt(vac) + '</p><p style="color:#1c1917;font-size:0.74rem;margin:0">marge perdue + surcharge équipe (≈15 %) + intérim/heures sup. Cumulé chaque mois d\u2019attente.</p></div>' +
      '<div style="border:1px solid #d6d3d1;border-radius:12px;padding:10px;margin-top:8px"><p style="color:#1c1917;font-size:0.74rem;margin:0">Temps partiel 50 % + 50 % : le surcoût des 2 temps partiels, vérifié</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;text-align:center">' +
      '<div style="background:#f5f5f4;border:1px solid #d6d3d1;border-radius:10px;padding:8px"><span style="color:#1c1917;font-size:0.74rem">1 ETP classique</span><br><b style="color:#1c1917">' + fmt(c1) + '/an</b></div>' +
      '<div style="background:#f5f5f4;border:1px solid #d6d3d1;border-radius:10px;padding:8px"><span style="color:#1c1917;font-size:0.74rem">50 % + 50 % partagés</span><br><b style="color:#1c1917">' + fmt(cx) + '/an</b></div></div>' +
      '<p style="color:#1c1917;font-size:0.74rem;margin:6px 0 0">Surcoût de la formule : <b>' + fmt(cx - c1) + '/an</b> (coûts fixes × 2 : intégration, tutorat, encadrement, matériel).</p></div>' +
      '<div style="border:1px solid #86efac;background:#ecfdf5;border-radius:12px;padding:10px;margin-top:8px"><p style="color:#1c1917;font-size:0.74rem;margin:0">Gain net sur 12 mois à recruter maintenant plutôt que de laisser vacant</p><p style="font-size:1.25rem;font-weight:800;color:#166534;margin:2px 0">' + fmt(alt - base) + '</p><p style="color:#1c1917;font-size:0.74rem;margin:0">dont aides mobilisables : ' + fmt(aides) + ' · seuil de rentabilité : ' + (be ? "mois " + be : "au-delà de 12 mois") + '</p></div>' +
      '<p style="color:#1c1917;font-size:0.72rem;margin-top:6px">Méthode Anact du coût de vacance · barèmes OETH 2026 (400/500/600 × SMIC) · aides Agefiph 2026. Ordres de grandeur, ajustez avec vos données comptables.</p>';
  }
  function pdSimLier(zone) {
    var cles = { pdSimS: "S", pdSimM: "M", pdSimD: "D", pdSimFrac: "frac", pdSimCov: "cov", pdSimF: "F", pdSimN: "n" };
    var champs = zone.querySelectorAll(".pdSimp"), i;
    for (i = 0; i < champs.length; i++) (function (c) {
      c.addEventListener("input", function () {
        var p = pdSimParams();
        var v = parseFloat(String(c.value).replace(/[\s\u00a0]/g, "").replace(",", "."));
        if (isFinite(v)) p[cles[c.id]] = v;
        try { localStorage.setItem(SIM_CLE, JSON.stringify(p)); } catch (x) {}
        zone.innerHTML = pdSimulerHtml();
        pdSimLier(zone);
        var f = document.getElementById(c.id);
        if (f) { f.focus(); try { f.setSelectionRange(f.value.length, f.value.length); } catch (x) {} }
      });
    })(champs[i]);
    var raz = zone.querySelector(".pdSimRaz");
    if (raz) raz.addEventListener("click", function () {
      try { localStorage.removeItem(SIM_CLE); } catch (x) {}
      zone.innerHTML = pdSimulerHtml();
      pdSimLier(zone);
    });
  }
  var b;
  b = document.getElementById("pdSimuler");
  if (b) b.addEventListener("click", function () {
    var z = pdZoneOuvrir("simuler", pdSimulerHtml());
    if (z) { pdSimLier(z); pdDire('<span class="badge">Simulation affichée sous la tuile : le poste vacant cumule ses pertes chaque mois d\u2019attente — ajustez vos hypothèses dans la carte.</span>'); }
  });
  b = document.getElementById("pdElargir");
  if (b) b.addEventListener("click", function () {
    if (pdZoneOuvrir("elargir", "")) {
      pdTuileOuverte = "3"; pdTuileAfficher();
      var selE = document.getElementById("pdTuileSel");
      if (selE) selE.value = "3";
      pdChargerVivier();
      pdDire('<span class="badge">Élargissement du vivier affiché sous la tuile — cochez aussi les leviers de l\u2019étape « Adapter le poste » (candidats élargis, contraintes neutralisées, seuil de formation).</span>');
    }
  });
  b = document.getElementById("pdDeposer");
  if (b) b.addEventListener("click", function () {
    var entreprise = (document.getElementById("qrEntreprise") || {}).value || "";
    entreprise = entreprise.trim();
    if (!entreprise) { pdDire('<span class="badge">Indiquez d\u2019abord votre entreprise dans l\u2019état civil ci-dessus.</span>'); return; }
    var siret = ((document.getElementById("qrSiret") || {}).value || "").replace(/\s/g, "");
    if (siret && typeof sgSiretValide === "function" && !sgSiretValide(siret)) { pdDire('<span class="badge">SIRET / SIREN invalide : 9 ou 14 chiffres attendus, clé de contrôle incorrecte.</span>'); return; }
    var metier = (document.getElementById("qrMetier") || {}).value || "";
    if (!metier.trim()) { pdDire('<span class="badge">Indiquez le métier recruté dans l\u2019état civil ci-dessus (tapez, la liste se filtre).</span>'); return; }
    if (typeof sgAjouter !== "function") { pdDire('<span class="badge">Stockage indisponible.</span>'); return; }
    var contrat = (document.getElementById("qrContrat") || {}).value || "";
    var heures = parseFloat((document.getElementById("qrHeures") || {}).value) || "";
    var commune = (document.getElementById("qrCommune") || {}).value || "";
    /* code de modification : remis a l employeur, exigé pour modifier l annonce */
    var car = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", cd = "";
    for (var ci = 0; ci < 6; ci++) cd += car.charAt(Math.floor(Math.random() * car.length));
    var codeOffre = cd.slice(0, 3) + "-" + cd.slice(3);
    var r = sgAjouter({
      entreprise: entreprise, metier: metier.trim(), siret: siret,
      contrat: contrat.trim(), heures: heures, commune: commune,
      contactNom: ((document.getElementById("qrContactNom") || {}).value || "").trim(),
      contactFonction: ((document.getElementById("qrContactFonction") || {}).value || "").trim(),
      contactTel: ((document.getElementById("qrContactTel") || {}).value || "").trim(),
      contactMail: ((document.getElementById("qrContactMail") || {}).value || "").trim(),
      remuneration: ((document.getElementById("qrRemu") || {}).value || "").trim(),
      texte: "Offre déposée par l\u2019employeur depuis « Je cherche un salarié »",
      source: "Déclaration employeur", statut: "a-qualifier", codeOffre: codeOffre
    }, function () {});
    if (r && r.erreur) { pdDire('<span class="badge">Stockage plein.</span>'); return; }
    var sig = r && r.signal ? r.signal : null;
    var codeFinal = (sig && sig.codeOffre) ? sig.codeOffre : codeOffre;
    pdDire('<span class="badge ok">Offre déposée ✓ Elle est soumise à la qualification du référent emploi avant publication sur la carte vivante.</span>');
    /* le brouillon passe en statut deposee : l'offre est validee au depot */
    var br = pdBrouillonLire();
    if (br) { br.statut = "deposee"; br.offreId = (sig && sig.id) || ""; try { localStorage.setItem(BROUILLON_CLE, JSON.stringify(br)); } catch (x) {} }
    if (typeof sgRendreTout === "function") sgRendreTout();
    if (sig && sig.id) {
      var uOffre = "offre.html?offre=" + encodeURIComponent(sig.id) + "&code=" + encodeURIComponent(codeFinal);
      if (pdZoneOuvrir("offre", '<p class="muted" style="font-size:0.82rem"><b>📄 Récapitulatif de votre offre</b> — cliquez « Imprimer / Enregistrer en PDF » dans le récapitulatif. Le QR et le code de modification y figurent.</p>' +
        '<iframe src="' + uOffre + '" title="Récapitulatif de l’offre" style="width:100%;height:1100px;border:1px solid #ddd;border-radius:12px;background:#fff"></iframe>')) {
        pdDire('<span class="badge ok">Récapitulatif affiché sous la tuile : imprimez-le ou enregistrez-le en PDF — le QR et le code de modification permettent de retrouver et modifier l\u2019annonce.</span>');
      }
    }
  });
  /* ---- Brouillon de l'offre : enregistre sans deposer, l'offre est validee
     au clic sur « Deposer l'offre » ---- */
  var BROUILLON_CLE = "be2-brouillon-offre";
  function pdBrouillonLire() {
    try { var b = JSON.parse(localStorage.getItem(BROUILLON_CLE) || "null"); return (b && typeof b === "object") ? b : null; }
    catch (x) { return null; }
  }
  b = document.getElementById("pdBrouillon");
  if (b) b.addEventListener("click", function () {
    var g = function (id) { return ((document.getElementById(id) || {}).value || "").trim(); };
    var br = {
      statut: "brouillon", modifieISO: new Date().toISOString(),
      entreprise: g("qrEntreprise"), siret: g("qrSiret"), metier: g("qrMetier"),
      contrat: g("qrContrat"), heures: g("qrHeures"), commune: g("qrCommune"),
      remuneration: g("qrRemu"), contactNom: g("qrContactNom"), contactFonction: g("qrContactFonction"),
      contactTel: g("qrContactTel"), contactMail: g("qrContactMail"),
      texte: etat.texte || "", fiche: etat.fiche, savoirFaire: etat.valide,
      conditions: etat.condEmp, leviers: etat.leviers
    };
    try { localStorage.setItem(BROUILLON_CLE, JSON.stringify(br)); } catch (x) { pdDire('<span class="badge">Enregistrement impossible (stockage plein).</span>'); return; }
    pdDire('<span class="badge ok">Brouillon de l’offre enregistré ✓ ' + String(br.modifieISO).slice(0, 10) + ' — il reste sur cet appareil ; l\u2019offre n\u2019est validée qu\u2019en cliquant « Déposer l\u2019offre ».</span>');
  });
  b = document.getElementById("pdAffichette");
  if (b) b.addEventListener("click", function () {
    var entreprise = ((document.getElementById("qrEntreprise") || {}).value || "").trim();
    var metier = ((document.getElementById("qrMetier") || {}).value || "").trim();
    if (!entreprise || !metier) { pdDire('<span class="badge">Renseignez l\u2019entreprise et le métier dans l\u2019état civil ci-dessus pour générer l\u2019affichette.</span>'); return; }
    var url = "affichette.html?ent=" + encodeURIComponent(entreprise) +
      "&met=" + encodeURIComponent(metier) +
      "&ctr=" + encodeURIComponent(((document.getElementById("qrContrat") || {}).value || "").trim()) +
      "&h=" + encodeURIComponent((document.getElementById("qrHeures") || {}).value || "") +
      "&com=" + encodeURIComponent(((document.getElementById("qrCommune") || {}).value || "").trim());
    if (pdZoneOuvrir("affichette", '<p class="muted" style="font-size:0.82rem"><b>🏷️ Affichette « On recrute »</b> — cliquez « Imprimer l\u2019affichette » dans l\u2019affichette ci-dessous.</p>' +
      '<iframe src="' + url + '" title="Affichette On recrute" style="width:100%;height:900px;border:1px solid #ddd;border-radius:12px;background:#fff"></iframe>')) {
      pdDire('<span class="badge ok">Affichette affichée sous la tuile : imprimez-la et affichez-la en vitrine — le QR la maintient vivante 60 jours par scan.</span>');
    }
  });
})();
