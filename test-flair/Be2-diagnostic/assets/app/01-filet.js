"use strict";
/* ===== Filet de securite global (audit Alice v2, dec. 2026) — modele Be#switch :
   toute erreur non interceptee affiche un bandeau rouge explicite au lieu
   d'un plantage silencieux (surtout utile sur iPad). Touchez pour recharger. */
window.addEventListener("error", function (e) {
  var d = document.getElementById("beErr") || document.createElement("div");
  d.id = "beErr";
  d.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:9999;background:#dc2626;color:#fff;padding:12px 14px;font:13px sans-serif;cursor:pointer";
  d.textContent = "Erreur du vivier : " + (e.message || "?") + (e.filename ? " [ligne " + (e.lineno || "?") + "]" : "") + " — touchez ici pour recharger l'application.";
  d.onclick = function () { location.reload(); };
  try { (document.body || document.documentElement).appendChild(d); } catch (x) { /* DOM indisponible */ }
});
