/* ================================================================
   SOCLE PICTOGRAMMES SVG — Be-apps (déc. 2026)
   Définition UNIQUE partagée par toute la suite (Be#2 à Be#6).
   Principe : les emojis décoratifs (🔍 🎓 💰 🌱 ⚠ ...) sont remplacés
   à l'affichage par des pictogrammes vectoriels en trait fin, style
   signalétique professionnelle (INRS). Les emojis restent dans les
   données sources et les exports texte : seul le rendu écran change.
   - Aucune modification du code métier des apps.
   - Couleur : hérite du texte (currentColor), tailles relatives (em).
   - Les caractères typographiques (★ ✓ ✗ ← →) sont conservés.
   Contrat : inclure ce fichier après socle-esc.js dans chaque page.
   Norme graphique (déc. 2026) : Lucide (fonts.google.com/icons, Material
   Symbols et Heroicons écartés : leurs traits pleins/épais s'éloignent de
   la charte Be-apps). Les tracés ci-dessous suivent la grille Lucide
   24x24, trait 2, extrémités arrondies, couleur currentColor.
   ================================================================ */
(function () {
  "use strict";

  /* --- Bibliothèque de pictogrammes (tracés 24x24, trait 2) --- */
  function SVG(inner) {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E" + inner + "%3C/svg%3E";
  }
  var PICTOS = {
    clock:   SVG("%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 7v5l3 2'/%3E"),
    hourgl:  SVG("%3Cpath d='M6 3h12M6 21h12M8 3v4l4 4 4-4V3M8 21v-4l4-4 4 4v4'/%3E"),
    pin:     SVG("%3Cpath d='M12 21s-7-5.3-7-11a7 7 0 0 1 14 0c0 5.7-7 11-7 11z'/%3E%3Ccircle cx='12' cy='10' r='2.5'/%3E"),
    pushpin: SVG("%3Cpath d='M3 11l18-7-7 18-2.5-8.5z'/%3E%3Cpath d='M11.5 13.5L3 11'/%3E"),
    home:    SVG("%3Cpath d='M4 11l8-7 8 7'/%3E%3Cpath d='M6 9.5V20h12V9.5'/%3E"),
    user:     SVG("%3Ccircle cx='12' cy='8' r='3.5'/%3E%3Cpath d='M4 20c0-3.5 3-5.5 8-5.5s8 2 8 5.5'/%3E"),
    handshake: SVG("%3Ccircle cx='9' cy='12' r='5'/%3E%3Ccircle cx='15' cy='12' r='5'/%3E"),
    grad:    SVG("%3Cpath d='M2 9l10-5 10 5-10 5z'/%3E%3Cpath d='M6 11.5V16c0 1.5 2.5 3 6 3s6-1.5 6-3v-4.5'/%3E"),
    compass: SVG("%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M15.5 8.5l-2.2 5-4.8 2 2.2-5z'/%3E"),
    search:  SVG("%3Ccircle cx='11' cy='11' r='7'/%3E%3Cpath d='M16.5 16.5L21 21'/%3E"),
    chart:   SVG("%3Cpath d='M4 20h16'/%3E%3Cpath d='M7 16v-5M12 16V5M17 16v-8'/%3E"),
    puzzle:  SVG("%3Crect x='4' y='4' width='7' height='7' rx='1.5'/%3E%3Crect x='13' y='4' width='7' height='7' rx='1.5'/%3E%3Crect x='4' y='13' width='7' height='7' rx='1.5'/%3E%3Crect x='13' y='13' width='7' height='7' rx='1.5'/%3E"),
    robot:   SVG("%3Crect x='5' y='8' width='14' height='10' rx='2.5'/%3E%3Cpath d='M12 8V4'/%3E%3Ccircle cx='12' cy='3.5' r='1'/%3E%3Cpath d='M9 13h6'/%3E"),
    health:  SVG("%3Cpath d='M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'/%3E%3Cpath d='M7 12h3l1.5-3 1.5 5 1-2h3'/%3E"),
    money:   SVG("%3Crect x='2' y='6' width='20' height='12' rx='2'/%3E%3Ccircle cx='12' cy='12' r='2.5'/%3E%3Cpath d='M5.5 9.5h.01M18.5 14.5h.01'/%3E"),
    leaf:    SVG("%3Cpath d='M5 20c0-8 4-12 14-13 0 9-4 13-11 13h-3z'/%3E%3Cpath d='M9 16c2-4 5-6 9-7'/%3E"),
    trend:   SVG("%3Cpath d='M3 17l6-6 4 4 8-8'/%3E%3Cpath d='M15 7h6v6'/%3E"),
    lock:    SVG("%3Crect x='5' y='11' width='14' height='9' rx='2'/%3E%3Cpath d='M8 11V7a4 4 0 0 1 8 0v4'/%3E"),
    trash:   SVG("%3Cpath d='M4 7h16'/%3E%3Cpath d='M6 7l1 13h10l1-13'/%3E%3Cpath d='M9 7V5h6v2'/%3E"),
    target:  SVG("%3Ccircle cx='12' cy='12' r='9'/%3E%3Ccircle cx='12' cy='12' r='5'/%3E%3Ccircle cx='12' cy='12' r='1'/%3E"),
    warn:    SVG("%3Cpath d='M12 3l10 17H2z'/%3E%3Cpath d='M12 10v5M12 18h.01'/%3E"),
    medal:   SVG("%3Ccircle cx='12' cy='9' r='5'/%3E%3Cpath d='M9 13l-2 7 5-3 5 3-2-7'/%3E"),
    star:    SVG("%3Cpath d='M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'/%3E"),
    sparkle: SVG("%3Cpath d='M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z'/%3E%3Cpath d='M18.5 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z'/%3E"),
    bolt:    SVG("%3Cpath d='M13 2L5 13h5l-2 9 9-12h-6z'/%3E"),
    grid:    SVG("%3Crect x='4' y='4' width='16' height='16' rx='1.5'/%3E%3Cpath d='M4 12h16M12 4v16'/%3E"),
    tools:   SVG("%3Cpath d='M4 7h9M17 7h3'/%3E%3Ccircle cx='14.5' cy='7' r='1.5'/%3E%3Cpath d='M4 12h3M12 12h8'/%3E%3Ccircle cx='9' cy='12' r='1.5'/%3E%3Cpath d='M4 17h10M19 17h1'/%3E%3Ccircle cx='16' cy='17' r='1.5'/%3E"),
    bulb:    SVG("%3Cpath d='M9 18h6M10 21h4'/%3E%3Cpath d='M12 3a6 6 0 0 1 4 10.5c-.8.7-1 1.5-1 2.5h-6c0-1-.2-1.8-1-2.5A6 6 0 0 1 12 3z'/%3E"),
    chat:    SVG("%3Cpath d='M4 5h16v11H9l-5 4z'/%3E"),
    shuffle: SVG("%3Cpath d='M3 7h4c6 0 6 10 12 10h2M3 17h4c2 0 3.5-1.5 5-3'/%3E%3Cpath d='M17 5l4 2-4 2M17 15l4 2-4 2'/%3E"),
    cross:   SVG("%3Cpath d='M5 5l14 14M19 5L5 19'/%3E"),
    swords:  SVG("%3Cpath d='M4 12h5M20 12h-5'/%3E%3Cpath d='M9 8l-5 4 5 4M15 8l5 4-5 4'/%3E"),
    /* --- Ajouts déc. 2026 : norme Lucide (ponts inter-apps, accueil) --- */
    briefcase: SVG("%3Crect x='2' y='7' width='20' height='14' rx='2'/%3E%3Cpath d='M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16'/%3E"),
    users:   SVG("%3Cpath d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/%3E%3Ccircle cx='9' cy='7' r='4'/%3E%3Cpath d='M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75'/%3E"),
    map:     SVG("%3Cpath d='M3 5l6-3 6 3 6-3v15l-6 3-6-3-6 3z'/%3E%3Cpath d='M9 2v15M15 6v15'/%3E"),
    building:SVG("%3Crect x='4' y='3' width='16' height='18' rx='1'/%3E%3Cpath d='M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 16h.01M15 16h.01'/%3E"),
    link:    SVG("%3Cpath d='M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71'/%3E%3Cpath d='M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'/%3E"),
    send:    SVG("%3Cpath d='M22 2L11 13'/%3E%3Cpath d='M22 2l-7 20-4-9-9-4z'/%3E"),
    book:    SVG("%3Cpath d='M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20'/%3E"),
    external:SVG("%3Cpath d='M15 3h6v6'/%3E%3Cpath d='M10 14L21 3'/%3E%3Cpath d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'/%3E"),
    plus:    SVG("%3Cpath d='M5 12h14M12 5v14'/%3E"),
    /* --- Ajouts déc. 2026 (signalement Be#flair) : voiture et piéton --- */
    car:     SVG("%3Cpath d='M3 16v-5l2-4h14l2 4v5h-3'/%3E%3Ccircle cx='7' cy='16' r='2'/%3E%3Cpath d='M9 16h6'/%3E%3Ccircle cx='17' cy='16' r='2'/%3E%3Cpath d='M3 11h18'/%3E"),
    walk:    SVG("%3Ccircle cx='13' cy='4' r='1.8'/%3E%3Cpath d='M13 6l-.8 5.2M12.2 11.2l-2.2 5M12.2 11.2l2.8 4.6M12.4 8.4l-2.9 2M12.4 8.4l3 2.6'/%3E")
  };

  /* --- Correspondance emoji -> pictogramme --- */
  var MAP = {
    "\u23F1\uFE0F": "clock", "\u23F1": "clock", "\u23F3": "hourgl",
    "\uD83D\uDCCD": "pin", "\uD83D\uDCCC": "pushpin",
    "\uD83C\uDFE0": "home",
    "\uD83E\uDD1D": "handshake", "\uD83D\uDC64": "user",
    "\uD83C\uDF93": "grad",
    "\uD83E\uDDED": "compass",
    "\uD83D\uDD0D": "search",
    "\uD83D\uDCCA": "chart",
    "\uD83E\uDDE9": "puzzle",
    "\uD83E\uDD16": "robot",
    "\uD83E\uDE7A": "health",
    "\uD83D\uDCB0": "money",
    "\uD83C\uDF31": "leaf",
    "\uD83D\uDCC8": "trend",
    "\uD83D\uDD10": "lock",
    "\uD83D\uDDD1\uFE0F": "trash", "\uD83D\uDDD1": "trash",
    "\uD83C\uDFAF": "target",
    "\u26A0\uFE0F": "warn", "\u26A0": "warn",
    "\uD83C\uDFC5": "medal",
    "\uD83C\uDF1F": "sparkle", "\u2B50": "star",
    "\u26A1": "bolt",
    "\u26F6": "grid",
    "\uD83E\uDE9F\uFE0F": "tools", "\uD83E\uDE9F": "tools", "\uD83D\uDEE0\uFE0F": "tools", "\uD83D\uDEE0": "tools",
    "\uD83D\uDCA1": "bulb",
    "\uD83D\uDCAC": "chat",
    "\uD83D\uDD00": "shuffle",
    "\u2694\uFE0F": "swords", "\u2694": "swords",
    "\uD83D\uDCBC": "briefcase",
    "\uD83D\uDC65": "users",
    "\uD83D\uDDFA\uFE0F": "map", "\uD83D\uDDFA": "map",
    "\uD83C\uDFE2": "building",
    "\uD83D\uDD17": "link",
    "\uD83D\uDCE4": "send",
    "\uD83D\uDCD6": "book", "\uD83D\uDCDA": "book",
    "\u2B95": "external",
    "\u2795": "plus",
    /* --- Ajouts déc. 2026 (signalement Be#flair) --- */
    "\uD83D\uDE97": "car",
    "\uD83D\uDEB6": "walk"
  };
  var CLES = Object.keys(MAP);
  var RE = new RegExp("(" + CLES.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "g");

  /* --- Feuille de style : masque SVG, couleur du texte --- */
  var css = ".be-pic{display:inline-block;width:1.05em;height:1.05em;vertical-align:-0.15em;background-color:currentColor;-webkit-mask:var(--be-p) center/contain no-repeat;mask:var(--be-p) center/contain no-repeat;flex:none}";
  CLES.forEach(function (k) { css += ".be-pic-" + MAP[k] + "{--be-p:url('" + PICTOS[MAP[k]] + "')}"; });
  var st = document.createElement("style");
  st.id = "be-pictos";
  st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  /* --- Remplacement d'un noeud texte : emoji -> <i class="be-pic"> --- */
  var INTERDITS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, TITLE: 1, INPUT: 1 };
  function traiteTexte(n) {
    if (!n.nodeValue || !RE.test(n.nodeValue)) { RE.lastIndex = 0; return; }
    RE.lastIndex = 0;
    if (!n.parentNode || INTERDITS[n.parentNode.nodeName]) return;
    if (n.ownerSVGElement) return; /* le fractal SVG garde ses caractères */
    var frag = document.createDocumentFragment(), der = 0, m;
    while ((m = RE.exec(n.nodeValue))) {
      if (m.index > der) frag.appendChild(document.createTextNode(n.nodeValue.slice(der, m.index)));
      var i = document.createElement("i");
      i.className = "be-pic be-pic-" + MAP[m[1]];
      i.setAttribute("aria-hidden", "true");
      frag.appendChild(i);
      der = m.index + m[1].length;
    }
    if (der < n.nodeValue.length) frag.appendChild(document.createTextNode(n.nodeValue.slice(der)));
    n.parentNode.replaceChild(frag, n);
  }
  function parcours(racine) {
    if (racine.nodeType === 3) { traiteTexte(racine); return; }
    if (racine.nodeType !== 1 || INTERDITS[racine.nodeName] || racine.namespaceURI === "http://www.w3.org/2000/svg") return;
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), liste = [], n;
    while ((n = w.nextNode())) liste.push(n);
    for (var i = 0; i < liste.length; i++) traiteTexte(liste[i]);
  }

  /* --- Surveillance du DOM : chaque rendu de vue est traité --- */
  function observe() {
    if (typeof MutationObserver === "undefined") { parcours(document.body || document.documentElement); return; }
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "characterData") traiteTexte(m.target);
        else if (m.addedNodes) for (var j = 0; j < m.addedNodes.length; j++) {
          var nd = m.addedNodes[j];
          if (nd.nodeType === 3) traiteTexte(nd); else if (nd.nodeType === 1) parcours(nd);
        }
      }
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { parcours(document.body); observe(); });
  else { parcours(document.body); observe(); }

  /* --- alert() : les emojis y sont retirés (texte brut) --- */
  var alerteOrig = window.alert;
  window.alert = function (t) { alerteOrig.call(window, String(t).replace(RE, "").replace(/ {2,}/g, " ")); };
})();
