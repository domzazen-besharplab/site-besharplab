/* ===== atelier-style.js — atelier de style en direct pour Be#flair =====
   Panneau flottant : réglage en direct de la typographie, des interlignes,
   des espacements et des couleurs. Les réglages sont appliqués
   immédiatement, sauvegardés dans localStorage (par appareil) et
   exportables en CSS à coller dans la page pour les rendre permanentes.
   Utilisable sur n'importe quelle page : <script src="assets/atelier-style.js?v=1"></script> */
(function () {
  "use strict";
  var CLE = "be2-atelier-style";
  var CSS_ID = "atelier-style-surcharge";

  /* ---------- état ---------- */
  var reglages = {};
  try { reglages = JSON.parse(localStorage.getItem(CLE) || "{}"); } catch (e) { reglages = {}; }

  /* ---------- définition des réglages : id, libellé, cible CSS, min, max, pas ---------- */
  var PARAMS = [
    { id: "baseTaille",   lib: "Texte courant (px)",        cible: "body",                 prop: "font-size",     min: 12, max: 24, pas: 0.5, init: 16 },
    { id: "interligne",   lib: "Interligne (×)",            cible: "body",                 prop: "line-height",   min: 1.1, max: 2.2, pas: 0.05, init: 1.5 },
    { id: "titresTaille", lib: "Taille des titres (×)",     cible: "h1,h2,h3,.wz-cible",   prop: "font-size",     min: 0.8, max: 2, pas: 0.05, init: 1, mult: true },
    { id: "titresGraisse",lib: "Graisse des titres",        cible: "h1,h2,h3,.wz-cible",   prop: "font-weight",   min: 400, max: 900, pas: 100, init: 800 },
    { id: "texteGraisse", lib: "Graisse du texte courant",  cible: "body",                 prop: "font-weight",   min: 300, max: 700, pas: 100, init: 400 },
    { id: "espacement",   lib: "Espacement des cartes (px)",cible: ".card",                prop: "padding",       min: 8, max: 32, pas: 1, init: 16 },
    { id: "arrondi",      lib: "Arrondi des cartes (px)",   cible: ".card",                prop: "border-radius", min: 0, max: 28, pas: 1, init: 14 },
    { id: "margeTxt",     lib: "Marge des paragraphes (px)",cible: "p",                    prop: "margin-bottom", min: 0, max: 24, pas: 1, init: 8 }
  ];
  var COULEURS = [
    { id: "cAccent", lib: "Rouge # (action)", cible: ":root", prop: "--accent", init: "#d61c20" },
    { id: "cFond",   lib: "Fond de page",     cible: ":root", prop: "--bg",     init: "#e7e5e4" },
    { id: "cEncre",  lib: "Texte (encre)",     cible: ":root", prop: "--ink",    init: "#1c1917" },
    { id: "cPanel",  lib: "Surfaces",          cible: ":root", prop: "--panel",  init: "#ffffff" }
  ];
  function val(p) { return (reglages[p.id] !== undefined) ? reglages[p.id] : p.init; }

  /* ---------- génération du CSS de surcharge ---------- */
  function cssSurcharge() {
    var lignes = [];
    PARAMS.forEach(function (p) {
      var v = val(p);
      if (String(v) === String(p.init)) return;              /* non modifié : rien */
      if (p.mult) {
        /* facteur multiplicatif appliqué à la taille d'origine via font-size: calc */
        lignes.push(p.cible + " { " + p.prop + ": calc(1em * " + v + ") !important; }");
      } else {
        var un = (p.prop === "line-height" || p.prop === "font-weight") ? "" : "px";
        lignes.push(p.cible + " { " + p.prop + ": " + v + un + " !important; }");
      }
    });
    COULEURS.forEach(function (c) {
      var v = val(c);
      if (v === c.init) return;
      lignes.push(c.cible + " { " + c.prop + ": " + v + " !important; }");
    });
    return lignes.join("\n");
  }

  /* ---------- application + persistance ---------- */
  function appliquer() {
    var st = document.getElementById(CSS_ID);
    if (!st) {
      st = document.createElement("style");
      st.id = CSS_ID;
      document.head.appendChild(st);
    }
    st.textContent = cssSurcharge();
    localStorage.setItem(CLE, JSON.stringify(reglages));
  }

  /* ---------- interface ---------- */
  function construire() {
    if (document.getElementById("atelier-style-btn")) return;
    var css = document.createElement("style");
    css.textContent = [
      "#atelier-style-btn { position: fixed; right: 14px; bottom: 14px; z-index: 9999; width: 48px; height: 48px; border-radius: 50%; border: 2px solid #d61c20; background: #fff; color: #d61c20; font-size: 1.3rem; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,.18); }",
      "#atelier-style { position: fixed; right: 14px; bottom: 70px; z-index: 9999; width: min(320px, calc(100vw - 28px)); max-height: 75vh; overflow: auto; background: #fff; color: #1c1917; border: 1px solid #d6d3d1; border-radius: 14px; padding: 14px; box-shadow: 0 12px 40px rgba(0,0,0,.25); font-size: .85rem; }",
      "#atelier-style h4 { margin: 0 0 4px; font-size: .95rem; }",
      "#atelier-style .as-ligne { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 9px 0; }",
      "#atelier-style .as-ligne label { flex: 1; }",
      "#atelier-style input[type=range] { width: 120px; }",
      "#atelier-style input[type=color] { width: 42px; height: 28px; border: 1px solid #d6d3d1; border-radius: 6px; padding: 0; background: none; }",
      "#atelier-style .as-val { width: 46px; text-align: right; color: #57534e; font-variant-numeric: tabular-nums; }",
      "#atelier-style .as-actions { display: flex; gap: 8px; margin-top: 12px; }",
      "#atelier-style button.as-btn { flex: 1; border: 0; border-radius: 8px; padding: 9px 6px; font: inherit; font-size: .78rem; font-weight: 700; cursor: pointer; }",
      "#atelier-style .as-appliquer { background: #d61c20; color: #fff; }",
      "#atelier-style .as-reset { background: #f5f5f4; color: #57534e; }",
      "#atelier-style textarea { width: 100%; height: 90px; margin-top: 10px; font-family: ui-monospace, Menlo, monospace; font-size: .7rem; border: 1px solid #d6d3d1; border-radius: 8px; padding: 8px; box-sizing: border-box; display: none; }",
      "@media print { #atelier-style-btn, #atelier-style { display: none; } }"
    ].join("\n");
    document.head.appendChild(css);

    var btn = document.createElement("button");
    btn.id = "atelier-style-btn";
    btn.title = "Atelier de style";
    btn.textContent = "⚗";
    btn.onclick = function () {
      var p = document.getElementById("atelier-style");
      if (p) { p.remove(); return; }
      construirePanneau();
    };
    document.body.appendChild(btn);
  }

  function construirePanneau() {
    var p = document.createElement("div");
    p.id = "atelier-style";
    var html = ["<h4>Atelier de style <span style='font-weight:400;color:#a8a29e'>(PROTOTYPE)</span></h4>"];
    PARAMS.forEach(function (pr) {
      var v = val(pr);
      var un = (pr.prop === "line-height" || pr.prop === "font-weight" || pr.mult) ? "" : "px";
      html.push(
        "<div class='as-ligne' data-id='" + pr.id + "'>" +
        "<label for='as-" + pr.id + "'>" + pr.lib + "</label>" +
        "<input type='range' id='as-" + pr.id + "' min='" + pr.min + "' max='" + pr.max + "' step='" + pr.pas + "' value='" + v + "'>" +
        "<span class='as-val'>" + v + un + "</span></div>");
    });
    COULEURS.forEach(function (c) {
      html.push("<div class='as-ligne' data-id='" + c.id + "'>" +
        "<label for='as-" + c.id + "'>" + c.lib + "</label>" +
        "<input type='color' id='as-" + c.id + "' value='" + val(c) + "'>" +
        "<span class='as-val'>" + val(c) + "</span></div>");
    });
    html.push("<div class='as-actions'>" +
      "<button class='as-btn as-reset' id='as-reset'>Réinitialiser</button>" +
      "<button class='as-btn as-appliquer' id='as-export'>Exporter CSS</button></div>");
    html.push("<textarea id='as-css' title='CSS à copier dans la page'></textarea>");
    p.innerHTML = html.join("");
    document.body.appendChild(p);

    /* liaison des contrôles : application en direct à chaque mouvement */
    PARAMS.forEach(function (pr) {
      var inp = p.querySelector("#as-" + pr.id);
      var aff = p.querySelector("[data-id='" + pr.id + "'] .as-val");
      inp.addEventListener("input", function () {
        var un = (pr.prop === "line-height" || pr.prop === "font-weight" || pr.mult) ? "" : "px";
        reglages[pr.id] = parseFloat(inp.value);
        aff.textContent = inp.value + un;
        appliquer();
      });
    });
    COULEURS.forEach(function (c) {
      var inp = p.querySelector("#as-" + c.id);
      var aff = p.querySelector("[data-id='" + c.id + "'] .as-val");
      inp.addEventListener("input", function () {
        reglages[c.id] = inp.value;
        aff.textContent = inp.value;
        appliquer();
      });
    });
    p.querySelector("#as-reset").onclick = function () {
      reglages = {};
      appliquer();
      p.remove();
    };
    p.querySelector("#as-export").onclick = function () {
      var zone = p.querySelector("#as-css");
      var css = cssSurcharge();
      zone.style.display = "block";
      zone.value = css ? css : "/* Aucune modification : réglez d'abord un curseur. */";
      zone.select && zone.select();
    };
  }

  /* ---------- démarrage ---------- */
  function demarrer() {
    construire();
    if (Object.keys(reglages).length) appliquer();   /* restauration des réglages */
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", demarrer);
  } else {
    demarrer();
  }
})();
