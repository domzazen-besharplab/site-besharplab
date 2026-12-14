/* ================================================================
   SOCLE D'ÉCHAPPEMENT HTML — P14 (audit Alice v3, déc. 2026)
   Définition UNIQUE partagée par toute la suite Be-apps (Be#3 à Be#6).
   Contrat P11 : les 5 caractères & < > " ' sont protégés, et
   null/undefined renvoient une chaîne vide.
   Les apps l'utilisent via les alias globaux `esc` (Be#3/4/5),
   `ech` (Be#6) et `escapeHtml`. Chargé en PREMIER dans chaque page,
   avant les scripts applicatifs. Mode d'emploi des tests : le socle
   s'expose sur globalThis (identique à window dans le navigateur).
   ================================================================ */
(function () {
  "use strict";
  var MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return MAP[c]; });
  }
  esc.beSocleEsc = true; // marqueur P14 : le socle ne s'installe qu'une fois
  var g = typeof globalThis !== "undefined" ? globalThis : window;
  if (!g.esc || !g.esc.beSocleEsc) {
    g.esc = esc;
    g.ech = esc;        // alias Be#6
    g.escapeHtml = esc; // alias générique
  }
})();
