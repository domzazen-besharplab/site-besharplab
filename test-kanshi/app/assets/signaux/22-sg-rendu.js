/* ---------- Rendu global ---------- */
function sgRendreTout() {
  sgRendreCitoyen();
  sgRendreEmployeurQR();
  sgRendrePro();
  var liste = sgCharger();
  sgCarteSVG(liste, "sgCarte");
  sgCarteSVG(liste, "sgCartePro", true);
  sgRendreListes();
  /* délégation des actions (rafraîchir / supprimer / deselect) */
  ["kanshiSignaux", "proSignaux"].forEach(function (racine) {
    var r = document.getElementById(racine);
    if (!r || r._sgWire) return;
    r._sgWire = true;
    r.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-sg]") : null;
      if (!b) return;
      if (b.getAttribute("data-sg") === "rafraichir") sgRafraichir(b.getAttribute("data-id"));
      if (b.getAttribute("data-sg") === "supprimer") sgSupprimer(b.getAttribute("data-id"));
      if (b.getAttribute("data-sg") === "qualifier") sgQualifier(b.getAttribute("data-id"));
      if (b.getAttribute("data-sg") === "moi") sgCandidater(b.getAttribute("data-id"));
      if (b.getAttribute("data-sg") === "deselect") {
        ["sgListeFiltre", "sgListeProFiltre"].forEach(function (id) {
          var f = document.getElementById(id); if (f) f.value = "toutes";
        });
        sgRendreListes();
      }
    });
  });
  /* plein écran ouvert : garder le panneau des offres affichées à jour */
  if (_sgFSCible) sgFSRendre();
}

sgInit();

/* Deux fenêtres du même navigateur (démo Mac) : un signal publié dans l'une
   met à jour la carte de l'autre instantanément. */
window.addEventListener("storage", function (ev) {
  if (ev.key === SG_CLE || ev.key === SG_CLE_LABELS) sgRendreTout();
});

/* Cartes construites pendant un onglet caché : à l'ouverture de l'espace
   (opérateur ou citoyen), recadrer les cartes Leaflet vivantes et relancer
   celles qui avaient été différées. */
if (typeof MutationObserver !== "undefined") {
  var _sgMO = new MutationObserver(function () {
    setTimeout(function () {
      Object.keys(_sgLeaflets).forEach(function (k) {
        var mp = _sgLeaflets[k];
        if (mp) { try { mp.invalidateSize(); } catch (e) {} }
      });
      Object.keys(_sgOSMDiffer).forEach(function (cid) {
        var el = document.getElementById(cid);
        if (!el) { delete _sgOSMDiffer[cid]; return; }
        if (el.offsetParent !== null) {
          var comp = _sgOSMDiffer[cid];
          delete _sgOSMDiffer[cid];
          sgCarteSVG(sgCharger(), cid, comp);
        }
      });
    }, 60);
  });
  ["vue-pro", "pro-signaux", "vue-carte", "kanshiSignaux"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) _sgMO.observe(el, { attributes: true, attributeFilter: ["class"] });
  });
}

/* Arrivée par QR citoyen (#signaler) : ouvrir la carte et dérouler jusqu'au formulaire. */
if (location.hash === "#signaler") {
  if (typeof espace === "function") { try { espace("carte"); } catch (e) {} }
  var sgCapArrivee = document.getElementById("sgCapture");
  if (sgCapArrivee && sgCapArrivee.scrollIntoView) {
    setTimeout(function () {
      try { sgCapArrivee.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    }, 250);
  }
}
