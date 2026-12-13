/* ===== atelier-style-dev.js — atelier de style de la suite Be#apps =====
   Intégré à l'espace de développement (atelier.html). Deux niveaux :
   1. Réglages globaux (typographie, couleurs) appliqués en direct
      dans l'aperçu iframe (toute la suite, aucune page modifiée).
   2. Mode inspection : cliquer sur un élément de l'aperçu pour le
      sélectionner, puis régler précisément sa taille, son interligne,
      sa graisse, ses marges, ses couleurs. Chaque réglage produit une
      règle CSS exportable (sélecteur + propriétés). */
(function () {
  "use strict";
  var CLE = "be-apps-atelier-style";
  var zone = document.getElementById("atelier-style-zone");
  if (!zone) return;

  /* ---------- pages de la suite proposées en aperçu (toutes) ---------- */
  var PAGES = [
    ["Accueil de la suite", "index.html"],
    ["Atelier de développement", "atelier.html"],
    ["Be1 · Pilotage (route serveur)", "/Be1/"],
    ["Be2 · Carte vivante (usager)", "Be2-recrutement/index.html?espace=carte&usager=1"],
    ["Be2 · Marché caché (je cherche un emploi)", "Be2-recrutement/index.html?espace=cache"],
    ["Be2 · Je me reconvertis", "Be2-recrutement/index.html?espace=reconversion"],
    ["Be2 · J'adapte mon poste", "Be2-recrutement/index.html?espace=adapte"],
    ["Be2 · Espace employeur", "Be2-recrutement/index.html?espace=employeur"],
    ["Be2 · Espace opérateur", "Be2-recrutement/index.html?espace=pro"],
    ["Be2 · Signalement express (waze)", "Be2-recrutement/waze.html"],
    ["Be2 · Signaler (citoyen)", "Be2-recrutement/signaler.html"],
    ["Be2 · Candidat", "Be2-recrutement/candidat.html"],
    ["Be2 · Employeur", "Be2-recrutement/employeur.html"],
    ["Be2 · Offre", "Be2-recrutement/offre.html"],
    ["Be2 · Reconversion", "Be2-recrutement/reconversion.html"],
    ["Be2 · Guide", "Be2-recrutement/guide.html"],
    ["Be2 · Affichette employeur", "Be2-recrutement/affichette.html"],
    ["Be2 · Affichette citoyenne", "Be2-recrutement/affichette-waze.html"],
    ["Be2 · Tableau de bord opérateur", "recrutement.html"],
    ["Be3 · Territoire", "Be3-territoire/index.html"],
    ["Be3 · Guide", "Be3-territoire/guide.html"],
    ["Be4 · Inclusion", "Be4-inclusion/index.html"],
    ["Be4 · Employeur", "Be4-inclusion/employeur.html"],
    ["Be4 · Salarié", "Be4-inclusion/salarie.html"],
    ["Be4 · Tuteur", "Be4-inclusion/tuteur.html"],
    ["Be4 · Guide", "Be4-inclusion/guide.html"],
    ["Page dev", "dev.html"]
  ];

  /* polices proposées (globale et par élément) */
  var FONTS = [
    ["(héritée)", ""],
    ["Marianne", "Marianne, sans-serif"],
    ["Caveat (manuscrite)", "Caveat, cursive"],
    ["Mono (identifiants)", "ui-monospace, Menlo, monospace"],
    ["Système", "Segoe UI, system-ui, sans-serif"],
    ["Serif", "Georgia, serif"],
    ["Sans-serif", "Arial, sans-serif"]
  ];

  /* ---------- réglages globaux ---------- */
  var PARAMS = [
    { id: "baseTaille",    lib: "Texte courant (px)",       sel: "body",               prop: "font-size",    min: 12, max: 24, pas: 0.5, init: 16, un: "px" },
    { id: "interligne",    lib: "Interligne (×)",           sel: "body",               prop: "line-height",  min: 1.1, max: 2.2, pas: 0.05, init: 1.5, un: "" },
    { id: "titresTaille",  lib: "Taille des titres (×)",    sel: "h1,h2,h3",           prop: "font-size",    min: 0.8, max: 2, pas: 0.05, init: 1, mult: true, un: "" },
    { id: "titresGraisse", lib: "Graisse des titres",       sel: "h1,h2,h3",           prop: "font-weight",  min: 400, max: 900, pas: 100, init: 800, un: "" },
    { id: "texteGraisse",  lib: "Graisse du texte courant",  sel: "body",               prop: "font-weight",  min: 300, max: 700, pas: 100, init: 400, un: "" },
    { id: "espacement",    lib: "Espacement des cartes (px)",sel: ".card,.carte",      prop: "padding",      min: 8, max: 32, pas: 1, init: 16, un: "px" },
    { id: "arrondi",       lib: "Arrondi des cartes (px)",   sel: ".card,.carte",       prop: "border-radius",min: 0, max: 28, pas: 1, init: 14, un: "px" },
    { id: "margeTxt",      lib: "Marge des paragraphes (px)",sel: "p",                 prop: "margin-bottom",min: 0, max: 24, pas: 1, init: 8, un: "px" }
  ];
  var COULEURS = [
    { id: "cAccent", lib: "Action (rouge #)", cible: ":root", prop: "--accent", init: "#d61c20" },
    { id: "cFond",   lib: "Fond de page",      cible: ":root", prop: "--bg",     init: "#e7e5e4" },
    { id: "cEncre",  lib: "Texte (encre)",      cible: ":root", prop: "--ink,--encre", init: "#1c1917" },
    { id: "cPanel",  lib: "Surfaces",          cible: ":root", prop: "--panel",  init: "#ffffff" }
  ];

  var reglages = {};
  var reglagesElt = {};   /* sélecteur -> { propriété: valeur } */
  try {
    var sauve = JSON.parse(localStorage.getItem(CLE) || "{}");
    reglages = sauve.globaux || {};
    reglagesElt = sauve.elements || {};
  } catch (e) { reglages = {}; reglagesElt = {}; }
  function val(p) { return (reglages[p.id] !== undefined) ? reglages[p.id] : p.init; }
  function persister() {
    localStorage.setItem(CLE, JSON.stringify({ globaux: reglages, elements: reglagesElt }));
  }

  /* ---------- CSS généré ---------- */
  function cssGlobal() {
    var l = [];
    PARAMS.forEach(function (p) {
      if (String(val(p)) === String(p.init)) return;
      if (p.mult) l.push(p.sel + " { " + p.prop + ": calc(1em * " + val(p) + ") !important; }");
      else l.push(p.sel + " { " + p.prop + ": " + val(p) + p.un + " !important; }");
    });
    COULEURS.forEach(function (c) {
      if (val(c) === c.init) return;
      var decl = c.prop.split(",").map(function (pr) { return pr + ": " + val(c) + " !important;"; }).join(" ");
      l.push(c.cible + " { " + decl + " }");
    });
    if (reglages.fontGlobal) l.push("body { font-family: " + reglages.fontGlobal + " !important; }");
    return l.join("\n");
  }
  function cssElements() {
    var l = [];
    Object.keys(reglagesElt).forEach(function (sel) {
      var props = reglagesElt[sel];
      var decl = Object.keys(props).filter(function (pr) { return pr.charAt(0) !== "_"; })
        .map(function (pr) { return pr + ": " + props[pr] + " !important;"; }).join(" ");
      /* transformations souris : translation, rotation, échelle, suppression */
      var x = props._x || 0, y = props._y || 0, r = props._r || 0, s = (props._s !== undefined ? props._s : 1);
      if (x || y || r || s !== 1) {
        decl += " transform: translate(" + x + "px, " + y + "px) rotate(" + r + "deg) scale(" + s + ") !important;";
        if (props._inline) decl += " display: inline-block !important;";
      }
      if (props._del) decl += " display: none !important;";
      if (decl) l.push(sel + " { " + decl + " }");
    });
    return l.join("\n");
  }
  function cssSurcharge() {
    var g = cssGlobal(), e = cssElements();
    return [g, e].filter(Boolean).join("\n");
  }

  /* ---------- application dans l'iframe ---------- */
  function iframeDoc() {
    var f = document.getElementById("as-iframe");
    if (!f) return null;
    try { return f.contentDocument; } catch (e) { return null; }
  }
  function appliquerDansIframe() {
    var doc = iframeDoc();
    if (!doc || !doc.head) return;
    var st = doc.getElementById("atelier-style-surcharge");
    if (!st) {
      st = doc.createElement("style");
      st.id = "atelier-style-surcharge";
      doc.head.appendChild(st);
    }
    st.textContent = cssSurcharge();
    persister();
  }

  /* ---------- mode inspection : sélection d'un élément ---------- */
  var modeInspect = false;
  var selCourant = null;

  function selecteurDe(el, doc) {
    if (el.id) return "#" + el.id;
    var base = el.tagName ? el.tagName.toLowerCase() : "";
    if (!base || base === "html" || base === "body") return base === "body" ? "body" : null;
    var sel = base;
    if (typeof el.className === "string" && el.className.trim()) {
      var cls = el.className.trim().split(/\s+/)
        .filter(function (c) { return c && !/^\d/.test(c); }).slice(0, 2);
      if (cls.length) sel += "." + cls.join(".");
    }
    if (doc.querySelectorAll(sel).length === 1) return sel;
    /* chemin court avec :nth-of-type pour lever l'ambiguïté */
    var chemin = [], p = el;
    while (p && p !== doc.documentElement && chemin.length < 4) {
      var s = p.tagName ? p.tagName.toLowerCase() : "";
      if (!s) break;
      if (p.id) { chemin.unshift("#" + p.id); break; }
      var parent = p.parentNode;
      if (parent) {
        var n = 1, f = parent.firstElementChild;
        while (f && f !== p) { if (f.tagName === p.tagName) n++; f = f.nextElementSibling; }
        s += ":nth-of-type(" + n + ")";
      }
      chemin.unshift(s);
      p = p.parentNode;
    }
    return chemin.join(" > ");
  }

  function surligner(el, doc, on, fixe) {
    if (!el || !el.style) return;
    if (on) {
      el.style.outline = fixe ? "2px solid #d61c20" : "2px dashed #d61c20";
      el.style.outlineOffset = "1px";
    } else {
      el.style.outline = "";
      el.style.outlineOffset = "";
    }
  }

  /* ---------- gestes souris : déplacer, redimensionner, tourner, supprimer ---------- */
  var geste = null;   /* null | "deplacer" | "redim" | "tourner" */
  var apScale = 1;    /* facteur d'échelle de l'aperçu (compense les gestes souris) */
  function majBoutonsGeste() {
    [["ag-deplacer", "deplacer"], ["ag-redim", "redim"], ["ag-tourner", "tourner"]].forEach(function (g) {
      var b = document.getElementById(g[0]);
      if (!b) return;
      var actif = geste === g[1];
      b.style.background = actif ? "#d61c20" : "#f5f5f4";
      b.style.color = actif ? "#fff" : "#57534e";
    });
  }
  function regleTransform(sel) {
    var p = reglagesElt[sel] || {};
    return { x: p._x || 0, y: p._y || 0, r: p._r || 0, s: (p._s !== undefined ? p._s : 1) };
  }
  function setProp(sel, cle, v) {
    reglagesElt[sel] = reglagesElt[sel] || {};
    if (v === null) delete reglagesElt[sel][cle];
    else reglagesElt[sel][cle] = v;
    appliquerDansIframe();
  }
  function installerGestes(doc) {
    doc.addEventListener("mousedown", function (ev) {
      if (!modeInspect || !geste) return;
      var sel = document.getElementById("as-element") && document.getElementById("as-element").dataset.sel;
      if (!sel) return;
      if (estGroupe(sel)) {
        /* geste sur un groupe : accepter tout élément membre du groupe */
        var s = selecteurDe(ev.target, doc);
        if (!s || sel.split(", ").indexOf(s) < 0) return;
      } else {
        if (!selCourant) return;
        if (ev.target !== selCourant && !selCourant.contains(ev.target)) return;
      }
      ev.preventDefault();
      ev.stopPropagation();
      var base = regleTransform(sel);
      /* les éléments « inline » (span, a, b, em…) ignorent transform :
         on les force en inline-block pour qu'ils deviennent déplaçables */
      var cible = ev.target;
      var aff = (cible && selCourant && (cible === selCourant || selCourant.contains(cible))) ? cible : selCourant;
      if (aff && !estGroupe(sel)) {
        try {
          if ((iframeDoc().defaultView.getComputedStyle(aff).display || "") === "inline") {
            setProp(sel, "_inline", 1);
          }
        } catch (e) { /* pas de calcul : la transformation sera tentée telle quelle */ }
      }
      var sx = ev.clientX, sy = ev.clientY;
      function mm(e) {
        var dx = (e.clientX - sx) / apScale, dy = (e.clientY - sy) / apScale;
        if (geste === "deplacer") { setProp(sel, "_x", Math.round(base.x + dx)); setProp(sel, "_y", Math.round(base.y + dy)); }
        if (geste === "redim") { setProp(sel, "_s", Math.max(0.2, Math.round((base.s + dx / 200) * 100) / 100)); }
        if (geste === "tourner") { setProp(sel, "_r", Math.round(base.r + dx / 2)); }
      }
      function mu() {
        doc.removeEventListener("mousemove", mm);
        doc.removeEventListener("mouseup", mu);
      }
      doc.addEventListener("mousemove", mm);
      doc.addEventListener("mouseup", mu);
    }, true);
  }

  function installerInspection() {
    var doc = iframeDoc();
    if (!doc) return;
    installerGestes(doc);
    doc.addEventListener("mouseover", function (ev) {
      if (!modeInspect) return;
      surligner(ev.target, doc, true, ev.target._asSel);
    });
    doc.addEventListener("mouseout", function (ev) {
      if (!modeInspect) return;
      if (!ev.target._asSel) surligner(ev.target, doc, false);
    });
    doc.addEventListener("click", function (ev) {
      if (!modeInspect) return;
      ev.preventDefault();
      ev.stopPropagation();
      /* retirer le surlignage fixe précédent */
      if (selCourant && selCourant._asSel) { selCourant._asSel = false; surligner(selCourant, doc, false); }
      var el = ev.target;
      var sel = selecteurDe(el, doc);
      if (!sel) return;
      /* si l'élément appartient à un groupe, éditer le groupe */
      Object.keys(reglagesElt).forEach(function (k) {
        if (k.indexOf(", ") >= 0 && k.split(", ").indexOf(sel) >= 0) sel = k;
      });
      el._asSel = true;
      selCourant = el;
      surligner(el, doc, true, true);
      majPanneauElement(sel, el, doc);
    }, true);
  }

  /* ---------- grouper / dégrouper ---------- */
  var groupe = null;   /* null = pas de groupement en cours ; sinon [sélecteurs] */
  function estGroupe(sel) { return sel && sel.indexOf(", ") >= 0; }
  function majBoutonsGroupe(sel) {
    var bG = document.getElementById("ag-grouper");
    var bA = document.getElementById("ag-ajouter");
    var bT = document.getElementById("ag-terminer");
    var bD = document.getElementById("ag-degrouper");
    if (!bG) return;
    if (estGroupe(sel)) {
      /* le panneau montre un groupe : proposer le dégroupement */
      bG.style.display = "none"; bA.style.display = "none"; bT.style.display = "none";
      bD.style.display = "inline-block";
      bD.onclick = function () {
        var s = document.getElementById("as-element").dataset.sel;
        if (reglagesElt[s]) { delete reglagesElt[s]; persister(); appliquerDansIframe(); }
        document.getElementById("as-element").style.display = "none";
      };
      return;
    }
    if (groupe) {
      bG.style.display = "none";
      bA.style.display = (groupe.indexOf(sel) < 0) ? "inline-block" : "none";
      bT.style.display = "inline-block";
      bA.onclick = function () {
        var s = document.getElementById("as-element").dataset.sel;
        if (s && groupe.indexOf(s) < 0) groupe.push(s);
        majBoutonsGroupe(s);
        document.getElementById("as-sel-courant").textContent =
          "Groupe en construction (" + groupe.length + ") : " + groupe.join(", ");
      };
      bT.onclick = function () {
        var cle = groupe.join(", ");
        /* fusionner les règles individuelles existantes, puis les supprimer */
        var fusion = {};
        groupe.forEach(function (s) {
          if (reglagesElt[s]) {
            Object.keys(reglagesElt[s]).forEach(function (k) { if (fusion[k] === undefined) fusion[k] = reglagesElt[s][k]; });
            delete reglagesElt[s];
          }
        });
        reglagesElt[cle] = fusion;
        groupe = null;
        persister();
        appliquerDansIframe();
        /* lier le panneau au groupe */
        document.getElementById("as-element").dataset.sel = cle;
        document.getElementById("as-sel-courant").textContent = cle + " (" + cle.split(", ").length + " éléments)";
        majPanneauElement(cle, null, iframeDoc());
      };
      return;
    }
    bG.style.display = "inline-block"; bA.style.display = "none"; bT.style.display = "none"; bD.style.display = "none";
    bG.onclick = function () {
      var s = document.getElementById("as-element").dataset.sel;
      if (!s) return;
      groupe = [s];
      majBoutonsGroupe(s);
      document.getElementById("as-sel-courant").textContent = "Groupe en construction (1) : " + s + " — cliquez un autre élément puis « ＋ Ajouter au groupe »";
    };
  }

  /* ---------- panneau de l'élément sélectionné ---------- */
  var ELT_PROPS = [
    { prop: "font-size",    lib: "Taille (px)",  type: "range", min: 8, max: 64, pas: 0.5, un: "px" },
    { prop: "line-height",  lib: "Interligne (×)", type: "range", min: 0.9, max: 2.5, pas: 0.05, un: "" },
    { prop: "font-weight",  lib: "Graisse",       type: "range", min: 300, max: 900, pas: 100, un: "" },
    { prop: "margin-bottom",lib: "Marge basse (px)", type: "range", min: 0, max: 60, pas: 1, un: "px" },
    { prop: "padding",      lib: "Padding (px)",  type: "range", min: 0, max: 40, pas: 1, un: "px" }
  ];
  var ELT_COULEURS = [
    { prop: "color", lib: "Texte" },
    { prop: "background-color", lib: "Fond" }
  ];

  function majPanneauElement(sel, el, doc) {
    var b = document.getElementById("as-element");
    var t = el ? (getComputedStyle(el) || {}) : {};
    document.getElementById("as-sel-courant").textContent = sel;
    b.style.display = "block";
    ELT_PROPS.forEach(function (p) {
      var inp = document.getElementById("ase-" + p.prop);
      var aff = document.getElementById("asev-" + p.prop);
      var v = (reglagesElt[sel] && reglagesElt[sel][p.prop] !== undefined)
        ? parseFloat(String(reglagesElt[sel][p.prop]).replace(/px$/, ""))
        : (p.prop === "font-size" ? Math.round(parseFloat(t.fontSize) * 10) / 10
           : p.prop === "line-height" ? parseFloat(t.lineHeight) || 1.5
           : p.prop === "font-weight" ? parseInt(t.fontWeight, 10) || 400
           : p.prop === "margin-bottom" ? Math.round(parseFloat(t.marginBottom)) || 0
           : Math.round(parseFloat(t.padding)) || 0);
      inp.value = v;
      aff.textContent = v + p.un;
    });
    ELT_COULEURS.forEach(function (c) {
      var inp = document.getElementById("ase-" + c.prop);
      var aff = document.getElementById("asev-" + c.prop);
      var v = (reglagesElt[sel] && reglagesElt[sel][c.prop]) ? reglagesElt[sel][c.prop] : rgb2hex(t[c.prop]);
      inp.value = v;
      aff.textContent = v;
    });
    b.dataset.sel = sel;
    /* police de l'élément */
    var fE = document.getElementById("ase-font");
    fE.value = (reglagesElt[sel] && reglagesElt[sel]["font-family"]) || "";
    /* grouper / dégrouper */
    majBoutonsGroupe(sel);
    /* gestes et actions souris sur l'élément sélectionné */
    majBoutonsGeste();
    var sup = document.getElementById("ag-supprimer");
    var res = document.getElementById("ag-restaurer");
    var efface = !!(reglagesElt[sel] && reglagesElt[sel]._del);
    res.style.display = efface ? "inline-block" : "none";
    sup.style.display = efface ? "none" : "inline-block";
    [["ag-deplacer", "deplacer"], ["ag-redim", "redim"], ["ag-tourner", "tourner"]].forEach(function (g) {
      var btn = document.getElementById(g[0]);
      btn.onclick = function () { geste = (geste === g[1]) ? null : g[1]; majBoutonsGeste(); };
    });
    sup.onclick = function () { setProp(sel, "_del", 1); res.style.display = "inline-block"; sup.style.display = "none"; };
    res.onclick = function () { setProp(sel, "_del", null); res.style.display = "none"; sup.style.display = "inline-block"; };
  }

  function rgb2hex(rgb) {
    if (!rgb || rgb.indexOf("rgb") !== 0) return "#000000";
    var m = rgb.match(/\d+/g);
    if (!m || m.length < 3) return "#000000";
    return "#" + m.slice(0, 3).map(function (n) {
      return ("0" + parseInt(n, 10).toString(16)).slice(-2);
    }).join("");
  }

  /* ---------- interface ---------- */
  function construire() {
    var html = [
      "<div class='carte' style='padding:12px'>",
      "<div style='display:flex;flex-wrap:wrap;gap:10px;align-items:center'>",
      "<label class='meta' for='as-page'>Page à régler :</label>",
      "<select id='as-page' class='as-champ'>"];
    PAGES.forEach(function (p) { html.push("<option value='" + p[1] + "'>" + p[0] + "</option>"); });
    html.push("</select>",
      "<label class='meta' style='margin-left:8px'>Largeur : <select id='as-largeur'><option value='auto'>auto (identique à la fenêtre)</option><option value='390'>390 px · téléphone</option><option value='768'>768 px · tablette</option><option value='1280'>1280 px · ordinateur (ajusté)</option></select></label>",
      "<button class='btn' id='as-recharger'>Recharger</button>",
      "<button class='btn' id='as-inspect' style='background:#f5f5f4;color:#57534e'>🎯 Mode inspection</button>",
      "</div>",
      "<p class='meta' id='as-inspect-aide' style='display:none;margin:8px 0 0'>Mode inspection actif : survolez l'aperçu (surlignage en pointillés rouges) et cliquez sur l'élément à régler.</p>",
      "<iframe id='as-iframe' style='width:100%;height:60vh;margin-top:12px;border:1px solid var(--cadre);border-radius:12px;background:#fff' src='index.html'></iframe>",
      "</div>",
      "<div class='carte' style='padding:12px;margin-top:10px'>",
      "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 18px'>");
    PARAMS.forEach(function (p) {
      html.push("<div style='display:flex;align-items:center;gap:8px;margin:6px 0'>" +
        "<label style='flex:1;font-size:.8rem' for='as-" + p.id + "'>" + p.lib + "</label>" +
        "<input type='range' id='as-" + p.id + "' min='" + p.min + "' max='" + p.max + "' step='" + p.pas + "' value='" + val(p) + "' style='width:110px'>" +
        "<span id='asv-" + p.id + "' style='width:52px;text-align:right;font-size:.78rem;color:var(--muted)'>" + val(p) + p.un + "</span></div>");
    });
    COULEURS.forEach(function (c) {
      html.push("<div style='display:flex;align-items:center;gap:8px;margin:6px 0'>" +
        "<label style='flex:1;font-size:.8rem' for='as-" + c.id + "'>" + c.lib + "</label>" +
        "<input type='color' id='as-" + c.id + "' value='" + val(c) + "' style='width:44px;height:26px;padding:0;border:1px solid var(--cadre);border-radius:6px;background:none'>" +
        "<span id='asv-" + c.id + "' style='width:52px;text-align:right;font-size:.78rem;color:var(--muted)'>" + val(c) + "</span></div>");
    });
    html.push("<div style='display:flex;align-items:center;gap:8px;margin:6px 0'>" +
      "<label style='flex:1;font-size:.8rem' for='as-font-global'>Police générale</label>" +
      "<select id='as-font-global' style='width:190px'>" + FONTS.map(function (f) {
        return "<option value='" + f[1] + "'" + ((reglages.fontGlobal || "") === f[1] ? " selected" : "") + ">" + f[0] + "</option>";
      }).join("") + "</select></div>");
    html.push("</div></div>",
      /* ---- panneau de l'élément sélectionné ---- */
      "<div class='carte' id='as-element' style='padding:12px;margin-top:10px;display:none'>",
      "<div style='font-size:.9rem;font-weight:700'>Élément sélectionné</div>",
      "<div class='meta' style='font-family:ui-monospace,Menlo,monospace;margin:4px 0 8px' id='as-sel-courant'></div>",
      "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:4px 18px'>");
    ELT_PROPS.forEach(function (p) {
      html.push("<div style='display:flex;align-items:center;gap:8px;margin:6px 0'>" +
        "<label style='flex:1;font-size:.8rem' for='ase-" + p.prop + "'>" + p.lib + "</label>" +
        "<input type='range' id='ase-" + p.prop + "' min='" + p.min + "' max='" + p.max + "' step='" + p.pas + "' style='width:110px'>" +
        "<span id='asev-" + p.prop + "' style='width:52px;text-align:right;font-size:.78rem;color:var(--muted)'></span></div>");
    });
    ELT_COULEURS.forEach(function (c) {
      html.push("<div style='display:flex;align-items:center;gap:8px;margin:6px 0'>" +
        "<label style='flex:1;font-size:.8rem' for='ase-" + c.prop + "'>" + c.lib + "</label>" +
        "<input type='color' id='ase-" + c.prop + "' style='width:44px;height:26px;padding:0;border:1px solid var(--cadre);border-radius:6px;background:none'>" +
        "<span id='asev-" + c.prop + "' style='width:52px;text-align:right;font-size:.78rem;color:var(--muted)'></span></div>");
    });
    html.push("<div style='display:flex;align-items:center;gap:8px;margin:6px 0'>" +
      "<label style='flex:1;font-size:.8rem' for='ase-font'>Police de l’élément</label>" +
      "<select id='ase-font' style='width:190px'>" + FONTS.map(function (f) {
        return "<option value='" + f[1] + "'>" + f[0] + "</option>";
      }).join("") + "</select></div>");
    html.push("</div>",
      "<div style='display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center'>",
      "<button class='btn' id='ag-deplacer' style='background:#f5f5f4;color:#57534e' title='Armez le geste, puis faites glisser l’élément dans l’aperçu'>✥ Déplacer</button>",
      "<button class='btn' id='ag-redim' style='background:#f5f5f4;color:#57534e' title='Armez le geste, puis glissez horizontalement : à droite = agrandir, à gauche = réduire'>⤢ Redimensionner</button>",
      "<button class='btn' id='ag-tourner' style='background:#f5f5f4;color:#57534e' title='Armez le geste, puis glissez horizontalement pour tourner'>⟳ Tourner</button>",
      "<button class='btn' id='ag-supprimer' style='background:#d61c20;color:#fff'>🗑 Supprimer</button>",
      "<button class='btn' id='ag-restaurer' style='display:none;background:#f5f5f4;color:#57534e'>↩ Restaurer</button>",
      "<button class='btn' id='ag-grouper' style='background:#f5f5f4;color:#57534e' title='Commence un groupe avec cet élément'>🔗 Grouper</button>",
      "<button class='btn' id='ag-ajouter' style='display:none;background:#f5f5f4;color:#57534e' title='Ajoute l’élément courant au groupe en cours'>＋ Ajouter au groupe</button>",
      "<button class='btn' id='ag-terminer' style='display:none;background:#f5f5f4;color:#57534e'>✔ Terminer le groupe</button>",
      "<button class='btn' id='ag-degrouper' style='display:none;background:#f5f5f4;color:#57534e'>🔓 Dégrouper</button>",
      "<button class='btn' id='as-elt-reset' style='background:#f5f5f4;color:#57534e'>Retirer la règle</button>",
      "</div>",
      "<p class='meta' style='margin:6px 0 0'>Geste armé : cliquez l'élément dans l'aperçu puis faites-le glisser. Redimensionner et tourner se pilotent aussi en glissant horizontalement. Supprimer masque l'élément (affichage : none) — « Restaurer » le ramène. Grouper : lie plusieurs éléments ; tous les réglages et gestes s'appliquent alors au groupe entier.</p>",
      "</div>",
      /* ---- actions générales ---- */
      "<div class='carte' style='padding:12px;margin-top:10px'>",
      "<div style='display:flex;gap:8px'>",
      "<button class='btn' id='as-reset' style='background:#f5f5f4;color:#57534e'>Tout réinitialiser</button>",
      "<button class='btn primary' id='as-export'>Exporter le CSS</button>",
      "</div>",
      "<textarea id='as-css' style='width:100%;height:120px;margin-top:10px;font-family:ui-monospace,Menlo,monospace;font-size:.72rem;border:1px solid var(--cadre);border-radius:8px;padding:8px;display:none;box-sizing:border-box'></textarea>",
      "<p class='meta' style='margin-top:8px'>Les réglages sont mémorisés sur cet appareil (aperçu uniquement). Le CSS exporté (global + règles par élément) s'applique à la suite quand il est intégré au socle.</p>",
      "</div>");
    zone.innerHTML = html.join("");

    /* ---- aperçu ---- */
    var f = document.getElementById("as-iframe");
    document.getElementById("as-page").onchange = function (e) { f.src = e.target.value; };
    /* ---- largeur d'aperçu : auto / téléphone / tablette / ordinateur ---- */
    function majLargeur() {
      var f = document.getElementById("as-iframe");
      var v = document.getElementById("as-largeur").value;
      var cont = f.parentElement;
      if (v === "auto" || !v) {
        apScale = 1;
        f.style.width = "100%";
        f.style.transform = "";
        f.style.height = "60vh";
        return;
      }
      var cible = parseInt(v, 10);
      var dispo = cont.clientWidth - 24;
      var k = (cible > dispo) ? dispo / cible : 1;   /* ajuster si plus large que la carte */
      apScale = k;
      f.style.width = cible + "px";
      f.style.transformOrigin = "top left";
      f.style.transform = k < 1 ? "scale(" + k + ")" : "";
      /* hauteur visuelle constante (~60vh) quel que soit le facteur */
      f.style.height = Math.round(0.6 * window.innerHeight / k) + "px";
    }
    document.getElementById("as-largeur").onchange = majLargeur;
    window.addEventListener("resize", majLargeur);
    majLargeur();
    document.getElementById("as-recharger").onclick = function () {
      var src = f.getAttribute("src");
      f.src = src;
    };
    f.addEventListener("load", function () {
      appliquerDansIframe();
      installerInspection();
    });

    /* ---- mode inspection ---- */
    document.getElementById("as-inspect").onclick = function () {
      modeInspect = !modeInspect;
      this.style.background = modeInspect ? "#d61c20" : "#f5f5f4";
      this.style.color = modeInspect ? "#fff" : "#57534e";
      document.getElementById("as-inspect-aide").style.display = modeInspect ? "block" : "none";
    };

    /* ---- réglages globaux ---- */
    PARAMS.forEach(function (p) {
      var inp = document.getElementById("as-" + p.id);
      inp.addEventListener("input", function () {
        reglages[p.id] = parseFloat(inp.value);
        document.getElementById("asv-" + p.id).textContent = inp.value + p.un;
        appliquerDansIframe();
      });
    });
    COULEURS.forEach(function (c) {
      var inp = document.getElementById("as-" + c.id);
      inp.addEventListener("input", function () {
        reglages[c.id] = inp.value;
        document.getElementById("asv-" + c.id).textContent = inp.value;
        appliquerDansIframe();
      });
    });
    var fG = document.getElementById("as-font-global");
    fG.addEventListener("change", function () {
      reglages.fontGlobal = fG.value || null;
      if (!reglages.fontGlobal) delete reglages.fontGlobal;
      persister();
      appliquerDansIframe();
    });
    var fE = document.getElementById("ase-font");
    fE.addEventListener("change", function () {
      var sel = document.getElementById("as-element").dataset.sel;
      if (!sel) return;
      setProp(sel, "font-family", fE.value || null);
    });

    /* ---- réglages de l'élément sélectionné ---- */
    ELT_PROPS.forEach(function (p) {
      var inp = document.getElementById("ase-" + p.prop);
      inp.addEventListener("input", function () {
        var sel = document.getElementById("as-element").dataset.sel;
        if (!sel) return;
        reglagesElt[sel] = reglagesElt[sel] || {};
        reglagesElt[sel][p.prop] = inp.value + p.un;
        document.getElementById("asev-" + p.prop).textContent = inp.value + p.un;
        appliquerDansIframe();
      });
    });
    ELT_COULEURS.forEach(function (c) {
      var inp = document.getElementById("ase-" + c.prop);
      inp.addEventListener("input", function () {
        var sel = document.getElementById("as-element").dataset.sel;
        if (!sel) return;
        reglagesElt[sel] = reglagesElt[sel] || {};
        reglagesElt[sel][c.prop] = inp.value;
        document.getElementById("asev-" + c.prop).textContent = inp.value;
        appliquerDansIframe();
      });
    });
    document.getElementById("as-elt-reset").onclick = function () {
      var sel = document.getElementById("as-element").dataset.sel;
      if (sel && reglagesElt[sel]) {
        delete reglagesElt[sel];
        persister();
        appliquerDansIframe();
      }
      document.getElementById("as-element").style.display = "none";
    };

    /* ---- actions générales ---- */
    document.getElementById("as-reset").onclick = function () {
      reglages = {}; reglagesElt = {};
      localStorage.removeItem(CLE);
      PARAMS.forEach(function (p) {
        document.getElementById("as-" + p.id).value = p.init;
        document.getElementById("asv-" + p.id).textContent = p.init + p.un;
      });
      COULEURS.forEach(function (c) {
        document.getElementById("as-" + c.id).value = c.init;
        document.getElementById("asv-" + c.id).textContent = c.init;
      });
      document.getElementById("as-element").style.display = "none";
      appliquerDansIframe();
    };
    document.getElementById("as-export").onclick = function () {
      var zoneCss = document.getElementById("as-css");
      var css = cssSurcharge();
      zoneCss.style.display = "block";
      zoneCss.value = css ? css : "/* Aucune modification : réglez d'abord un curseur. */";
      zoneCss.select();
    };

    /* restauration immédiate si une page est déjà chargée */
    appliquerDansIframe();
  }

  construire();
})();
