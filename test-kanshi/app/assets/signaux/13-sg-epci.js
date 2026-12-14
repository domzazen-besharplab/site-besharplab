/* ---------- Filtre EPCI et limites administratives (geo.api.gouv.fr) ----------
   EPCI_03 (assets/epci-03.js) rattache chaque commune a son EPCI ; les
   contours GeoJSON des EPCI sont charges une fois puis memorises. Hors
   ligne, le filtre continue de masquer les points, seule l\u2019affichage
   des limites est impossible. */
var _sgEpciIdx = null, _sgEpciCache = {}, _sgEpciSel = {}, _sgEpciCou = {}, _sgEpciLim = {}, _sgMkEpci = {};
var SG_EPCI_COUL = ["#d61c20", "#1d4ed8", "#047857", "#b45309", "#7c3aed", "#0e7490", "#be185d", "#4d7c0f", "#92400e", "#334155", "#86198f", "#0f766e"];
function sgEpciCle(s) {
  return (typeof sgNorm === "function" ? sgNorm(s) : String(s || "").toLowerCase()).replace(/[^a-z0-9]/g, "");
}
function sgEpciDe(commune) {
  if (typeof EPCI_03 === "undefined" || !commune) return null;
  if (!_sgEpciIdx) {
    _sgEpciIdx = {};
    Object.keys(EPCI_03).forEach(function (k) { _sgEpciIdx[sgEpciCle(k)] = EPCI_03[k]; });
  }
  return _sgEpciIdx[sgEpciCle(commune)] || null;
}
function sgEpciContour(code, cb) {
  if (_sgEpciCache[code] && _sgEpciCache[code] !== "chargement") { cb(_sgEpciCache[code]); return; }
  if (_sgEpciCache[code] === "chargement") { setTimeout(function () { sgEpciContour(code, cb); }, 300); return; }
  _sgEpciCache[code] = "chargement";
  var x = new XMLHttpRequest();
  x.open("GET", "https://geo.api.gouv.fr/epcis/" + encodeURIComponent(code) + "?format=geojson&geometry=contour", true);
  x.onreadystatechange = function () {
    if (x.readyState !== 4) return;
    var gj = null;
    try { gj = JSON.parse(x.responseText); } catch (e) {}
    if (gj && gj.geometry) { _sgEpciCache[code] = gj; cb(gj); }
    else { delete _sgEpciCache[code]; cb(null); }
  };
  x.send();
}
/* applique le filtre EPCI : masque les points hors EPCI, trace le contour
   de la selection et recadre la carte dessus ; "" = tout le bassin. */
function sgEpciAppliquer(mp, cibleId) {
  var selEpci = document.getElementById(cibleId + "Epci");
  var code = (selEpci && selEpci.value) || "";
  _sgEpciSel[cibleId] = code;
  var nAff = 0, nTot = 0;
  (_sgMkEpci[cibleId] || []).forEach(function (o) {
    nTot++;
    var ep = code ? sgEpciDe(o.commune) : null;
    var ok = !code || (ep && ep[0] === code);
    if (ok) { nAff++; try { if (!mp.hasLayer(o.mk)) o.mk.addTo(mp); } catch (e) {} }
    else { try { if (mp.hasLayer(o.mk)) mp.removeLayer(o.mk); } catch (e) {} }
  });
  if (_sgEpciCou[cibleId]) { try { mp.removeLayer(_sgEpciCou[cibleId]); } catch (e) {} _sgEpciCou[cibleId] = null; }
  if (!code) return;
  var nomEpci = "";
  (typeof EPCI_03_LISTE !== "undefined" ? EPCI_03_LISTE : []).forEach(function (e) { if (e.c === code) nomEpci = e.n; });
  var info = document.getElementById(cibleId + "Info");
  if (info) info.innerHTML = "<b>" + esc(nomEpci || code) + "</b> <span class=\"muted\">" + nAff +
    " point(s) affiché(s) sur " + nTot + " · " + (nAff ? "cliquez un point pour rejoindre l\u2019annonce."
    : "aucun signal frais sur ce territoire pour l\u2019instant.") + "</span>";
  sgEpciContour(code, function (gj) {
    if (_sgEpciSel[cibleId] !== code) return; /* la selection a change entre-temps */
    if (!gj) {
      var info2 = document.getElementById(cibleId + "Info");
      if (info2) info2.innerHTML += ' <span class="muted">Limites indisponibles (hors ligne).</span>';
      return;
    }
    _sgEpciCou[cibleId] = window.L.geoJSON(gj, { style: { color: "#d61c20", weight: 3, dashArray: "9 6", fillOpacity: 0.05 } }).addTo(mp);
    try { mp.fitBounds(_sgEpciCou[cibleId].getBounds()); } catch (e) {}
  });
}
function sgCarteOSM(liste, cibleId, compact) {
  var el = document.getElementById(cibleId);
  if (!el || typeof window.L === "undefined" || _sgOSMKO[cibleId]) return false;
  /* conteneur masqué (espace opérateur fermé, onglet pro non ouvert) :
     Leaflet mesurerait une taille nulle → carte grise mal cadrée.
     Le SVG de repli prend l'affichage, l'observateur ci-dessous relance
     la carte OSM dès que le conteneur devient visible. */
  if (el.offsetParent === null) { _sgOSMDiffer[cibleId] = !!compact; return false; }
  var frais = liste.filter(function (s) { return !sgPerime(s) && sgVisible(s); });
  var groupes = sgGroupesFrais(liste);
  var racineListe = cibleId === "sgCartePro" ? "sgListePro" : "sgListe";
  var divId = cibleId + "Liv";
  el.innerHTML =
    '<div id="' + divId + '" style="height:' + (compact ? "300px" : "400px") + ';border-radius:12px;border:1px solid var(--bord,#ddd)"></div>' +
    '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgo="in" title="Grossir la carte">+</button>' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgo="out" title="Réduire la carte">−</button>' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgo="reset">Recadrer le bassin</button>' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgf="1">Plein écran</button>' +
    '<select id="' + cibleId + 'Epci" title="Filtrer la carte par intercommunalité" style="padding:2px 6px;font-size:0.8rem;border:1px solid var(--bord,#ddd);border-radius:8px;background:var(--fond,#fff)">' +
      '<option value="">Tout le bassin</option>' +
      (typeof EPCI_03_LISTE !== "undefined" ? EPCI_03_LISTE.map(function (e) {
        return '<option value="' + esc(e.c) + '">' + esc(e.n) + " (" + e.nb + ")</option>";
      }).join("") : "") + "</select>" +
    '<button class="btn ghost" style="padding:2px 10px" data-sgep="1" title="Afficher ou masquer les limites des intercommunalités">Limites EPCI</button>' +
    '<span class="muted" style="font-size:0.78rem">Cliquez un point : zoom sur la commune, puis rejoignez l\u2019annonce.</span></div>' +
    '<div id="' + cibleId + 'Info" style="margin-top:6px"></div>' +
    '<p class="muted" style="margin-top:6px;font-size:0.8rem">Carte routière OpenStreetMap · chaque point est un signal daté et géolocalisé · ' +
    '<span style="color:#16a34a">● frais (7 j)</span> <span style="color:#d97706">● récent (8-21 j)</span> <span style="color:#6b7280">● à confirmer</span> · ' +
    'les signaux périmés disparaissent d\u2019office. ' + (liste.length - frais.length) + ' périmé(s) retiré(s).</p>';
  if (_sgLeaflets[cibleId]) { try { _sgLeaflets[cibleId].remove(); } catch (e) {} }
  var mp = window.L.map(divId);
  _sgLeaflets[cibleId] = mp;
  if (_sgVueOSM[cibleId]) mp.setView([_sgVueOSM[cibleId].lat, _sgVueOSM[cibleId].lon], _sgVueOSM[cibleId].z);
  else mp.fitBounds([[45.95, 2.35], [46.88, 4.15]]);
  mp.on("moveend", function () { try { _sgVueOSM[cibleId] = { lat: mp.getCenter().lat, lon: mp.getCenter().lng, z: mp.getZoom() }; } catch (e) {} });
  /* tuiles : si aucune ne charge (hors internet, tuiles qui pendent),
     repli sur la carte SVG locale */
  var tuilesOK = 0, tuilesKO = 0, dejaRepli = false;
  function sgOSMRepli() {
    if (dejaRepli) return;
    dejaRepli = true;
    _sgOSMKO[cibleId] = true; /* plus d'essai OSM pour cette carte */
    try { mp.remove(); } catch (e) {} _sgLeaflets[cibleId] = null;
    sgCarteSVG(liste, cibleId, compact);
  }
  var tuiles = window.L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}"+(window.devicePixelRatio>1?"@2x":"")+".png", {
    subdomains: "abcd",
    maxZoom: 20,
    attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a> &middot; &copy; <a href=\"https://carto.com/attributions\" target=\"_blank\" rel=\"noopener\">CARTO</a>"
  }).addTo(mp);
  tuiles.on("tileload", function () { tuilesOK++; });
  tuiles.on("tileerror", function () {
    tuilesKO++;
    if (tuilesKO >= 6 && tuilesOK === 0) sgOSMRepli();
  });
  /* garde : réseau silencieux (ni chargée ni en erreur) → repli après 6 s */
  setTimeout(function () { if (tuilesOK === 0) sgOSMRepli(); }, 6000);
  /* boutons de zoom sous la carte (mêmes repères que la carte SVG de repli) */
  Array.prototype.forEach.call(el.querySelectorAll("[data-sgo]"), function (b) {
    b.addEventListener("click", function () {
      var a = b.getAttribute("data-sgo");
      if (a === "reset") {
        delete _sgVueOSM[cibleId];
        var se = document.getElementById(cibleId + "Epci");
        if (se) se.value = "";
        sgEpciAppliquer(mp, cibleId);
        mp.fitBounds([[45.95, 2.35], [46.88, 4.15]]);
      }
      else if (a === "in") mp.zoomIn();
      else mp.zoomOut();
    });
  });
  /* filtre EPCI : selection mémorisée d'un rendu à l'autre, filtre des
     points + contour et recadrage sur l'intercommunalité choisie */
  var selEpci = document.getElementById(cibleId + "Epci");
  if (selEpci) {
    selEpci.value = _sgEpciSel[cibleId] || "";
    selEpci.addEventListener("change", function () { sgEpciAppliquer(mp, cibleId); });
  }
  sgEpciAppliquer(mp, cibleId);
  /* limites administratives : contours GeoJSON des 12 EPCI de l'Allier */
  Array.prototype.forEach.call(el.querySelectorAll("[data-sgep]"), function (b) {
    b.addEventListener("click", function () {
      if (_sgEpciLim[cibleId]) {
        try { mp.removeLayer(_sgEpciLim[cibleId]); } catch (e) {}
        _sgEpciLim[cibleId] = null;
        b.textContent = "Limites EPCI";
        return;
      }
      b.textContent = "Chargement des limites…";
      var couche = window.L.layerGroup().addTo(mp);
      var le = (typeof EPCI_03_LISTE !== "undefined") ? EPCI_03_LISTE : [];
      var i = 0;
      (function suivant() {
        if (i >= le.length) {
          _sgEpciLim[cibleId] = couche;
          b.textContent = "Masquer les limites";
          return;
        }
        var e = le[i++];
        sgEpciContour(e.c, function (gj) {
          if (gj) window.L.geoJSON(gj, { style: { color: SG_EPCI_COUL[(i - 1) % SG_EPCI_COUL.length], weight: 2, fillOpacity: 0.03 } })
            .bindTooltip(esc(e.n) + " · " + e.nb + " commune(s)").addTo(couche);
          else b.textContent = "Limites indisponibles (hors ligne)";
          suivant();
        });
      })();
    });
  });
  Array.prototype.forEach.call(el.querySelectorAll("[data-sgf]"), function (b) {
    b.addEventListener("click", function () { sgPleinEcranOuvrir(cibleId); });
  });
  var mks = _sgMkEpci[cibleId] = []; /* pour le filtre EPCI */
  groupes.forEach(function (g) {
    var n = g.signaux.length;
    var rayon = 6 + Math.min(9, Math.round(Math.log2(n + 1) * 3));
    var c = sgCouleur(g.signaux.reduce(function (a, b) { return sgExpire(a) > sgExpire(b) ? a : b; }, g.signaux[0]));
    var mk = window.L.circleMarker([g.lat, g.lon], { radius: rayon, color: "#fff", weight: 2, fillColor: c, fillOpacity: 0.95 }).addTo(mp);
    mks.push({ mk: mk, commune: g.commune });
    /* grossissement au survol, comme sur la carte SVG */
    mk.on("mouseover", function () { mk.setStyle({ radius: rayon * 1.35 }); });
    mk.on("mouseout", function () { mk.setStyle({ radius: rayon }); });
    mk.on("click", function () {
      mp.setView([g.lat, g.lon], Math.max(mp.getZoom(), 12));
      var f = document.getElementById(racineListe + "Filtre");
      if (f) { f.value = g.commune; sgRendreListes(); }
      sgEncartAnnonces(g, racineListe, cibleId);
    });
  });
  return true;
}
