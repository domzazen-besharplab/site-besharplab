/* ---------- Plein écran : la carte + la sélection des offres affichées ----------
   Instance de carte dédiée dans un overlay fixe ; la carte de la page
   continue de vivre dessous (la synchronisation la reconstruit sans gêne).
   Panneau de droite : les offres actuellement affichées, filtrables par
   commune ; Échap ou « Quitter » pour revenir. */
var _sgFSCible = null, _sgFSMap = null;
function sgFSEsc(e) { if (e.key === "Escape") sgPleinEcranFermer(); }
function sgPleinEcranFermer() {
  var o = document.getElementById("sgFS");
  if (o) o.parentNode.removeChild(o);
  if (_sgFSMap) { try { _sgFSMap.remove(); } catch (e) {} _sgFSMap = null; }
  _sgFSCible = null;
  document.removeEventListener("keydown", sgFSEsc);
  sgRendreTout();
}
function sgFSRendre() {
  var pan = document.getElementById("sgFSPanel");
  if (!pan || !_sgFSCible) return;
  var cibleId = _sgFSCible;
  var f = document.getElementById("sgFSSelect");
  var sel = (f && f.value && f.value !== "toutes") ? f.value : null;
  var liste = sgCharger().filter(function (s) {
    return !sgPerime(s) && (!sel || s.commune === sel) && (cibleId === "sgCartePro" || sgVisible(s));
  });
  var t = document.getElementById("sgFSTitre");
  if (t) t.textContent = liste.length + (liste.length > 1 ? " offres affichées" : " offre affichée") + (sel ? " — " + sel : "");
  pan.innerHTML = liste.length
    ? liste.map(function (s) { return sgCarteSignal(s, cibleId === "sgCartePro", cibleId === "sgCarte"); }).join("")
    : '<p class="muted">Aucune offre affichée pour cette sélection.</p>';
  /* délégation des actions, comme la liste principale */
  pan.onclick = function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-sg]") : null;
    if (!b) return;
    var id = b.getAttribute("data-id"), a = b.getAttribute("data-sg");
    if (a === "moi") { sgPleinEcranFermer(); sgCandidater(id); }
    else if (a === "qualifier") { sgPleinEcranFermer(); sgQualifier(id); }
    else if (a === "rafraichir") { sgRafraichir(id); sgFSRendre(); }
    else if (a === "supprimer") { sgSupprimer(id); sgFSRendre(); }
  };
}
function sgPleinEcranOuvrir(cibleId) {
  sgPleinEcranFermer(); /* un seul plein écran à la fois */
  _sgFSCible = cibleId;
  var racine = cibleId === "sgCartePro" ? "sgListePro" : "sgListe";
  var mf = document.getElementById(racine + "Filtre");
  var selCourant = (mf && mf.value) || "toutes";
  var o = document.createElement("div");
  o.id = "sgFS";
  o.style.cssText = "position:fixed;inset:0;z-index:900;background:var(--bg,#f5f5f4);padding:12px;display:flex;flex-direction:column";
  o.innerHTML =
    '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
    '<b style="font-size:1rem">Carte du bassin — plein écran</b>' +
    '<select id="sgFSSelect" style="padding:4px 6px"><option value="toutes">Toutes les communes</option>' +
      sgCommunesToutes().map(function (c) { return "<option" + (c === selCourant ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select>" +
    '<span class="muted" id="sgFSTitre"></span>' +
    '<button class="btn ghost" id="sgFSFermer" style="margin-left:auto">Quitter le plein écran</button></div>' +
    '<div style="flex:1;min-height:0;display:flex;gap:12px">' +
    '<div id="sgFSMap" style="flex:1;min-width:0;border:1px solid var(--bord,#ddd);border-radius:12px;overflow:hidden"></div>' +
    '<div style="width:380px;max-width:45%;overflow:auto;padding:10px;border:1px solid var(--bord,#ddd);border-radius:12px;background:var(--fond,#fff)"><h3 style="font-size:0.95rem">Offres affichées</h3><div id="sgFSPanel" style="margin-top:8px"></div></div>' +
    "</div>";
  document.body.appendChild(o);
  document.getElementById("sgFSFermer").addEventListener("click", sgPleinEcranFermer);
  document.getElementById("sgFSSelect").addEventListener("change", function () {
    var m = document.getElementById(racine + "Filtre");
    if (m) m.value = document.getElementById("sgFSSelect").value;
    sgRendreListes();
    sgFSRendre();
  });
  document.addEventListener("keydown", sgFSEsc);
  if (typeof window.L !== "undefined" && !_sgOSMKO[cibleId]) {
    var mps = window.L.map("sgFSMap");
    _sgFSMap = mps;
    if (_sgVueOSM[cibleId]) mps.setView([_sgVueOSM[cibleId].lat, _sgVueOSM[cibleId].lon], _sgVueOSM[cibleId].z);
    else mps.fitBounds([[45.95, 2.35], [46.88, 4.15]]);
    mps.on("moveend", function () { try { _sgVueOSM[cibleId] = { lat: mps.getCenter().lat, lon: mps.getCenter().lng, z: mps.getZoom() }; } catch (e) {} });
    window.L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}"+(window.devicePixelRatio>1?"@2x":"")+".png", {
    subdomains: "abcd",
      maxZoom: 20,
      attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">OpenStreetMap</a> &middot; &copy; <a href=\"https://carto.com/attributions\" target=\"_blank\" rel=\"noopener\">CARTO</a>"
    }).addTo(mps);
    sgGroupesFrais(sgCharger()).forEach(function (g) {
      var rayon = 6 + Math.min(9, Math.round(Math.log2(g.signaux.length + 1) * 3));
      var c = sgCouleur(g.signaux.reduce(function (a, b) { return sgExpire(a) > sgExpire(b) ? a : b; }, g.signaux[0]));
      var mk = window.L.circleMarker([g.lat, g.lon], { radius: rayon, color: "#fff", weight: 2, fillColor: c, fillOpacity: 0.95 }).addTo(mps);
      mk.on("mouseover", function () { mk.setStyle({ radius: rayon * 1.35 }); });
      mk.on("mouseout", function () { mk.setStyle({ radius: rayon }); });
      mk.on("click", function () {
        mps.setView([g.lat, g.lon], Math.max(mps.getZoom(), 12));
        var s = document.getElementById("sgFSSelect");
        if (s) s.value = g.commune;
        var m = document.getElementById(racine + "Filtre");
        if (m) m.value = g.commune;
        sgRendreListes();
        sgFSRendre();
      });
    });
  } else {
    /* repli hors Leaflet : copie agrandie de la carte SVG (les clics restent
       disponibles sur le panneau des offres) */
    var sv = document.querySelector("#" + cibleId + " svg");
    var zone = document.getElementById("sgFSMap");
    if (sv && zone) zone.innerHTML = '<div style="text-align:center;padding:8px">' +
      sv.outerHTML.replace("max-width:500px", "max-width:none").replace("max-width:300px", "max-width:none") + "</div>";
  }
  sgFSRendre();
}
function sgCarteSVG(liste, cibleId, compact) {
  var el = document.getElementById(cibleId);
  if (!el) return;
  /* fond routier OpenStreetMap quand c'est possible, sinon carte SVG locale */
  if (sgCarteOSM(liste, cibleId, compact)) return;
  var frais = liste.filter(function (s) { return !sgPerime(s) && sgVisible(s); });
  /* regroupement par position (commune ou coordonnées GPS exactes) */
  var pts = {};
  frais.forEach(function (s) {
    var c = sgCoord(s.commune), lat = (s.lat || (c && c[0])), lon = (s.lon || (c && c[1]));
    if (lat === null || lat === undefined) return;
    var cle = s.commune + "|" + Math.round(lat * 100) + "," + Math.round(lon * 100);
    if (!pts[cle]) pts[cle] = { commune: s.commune, lat: lat, lon: lon, signaux: [] };
    pts[cle].signaux.push(s);
  });
  var groupes = Object.keys(pts).map(function (k) { return pts[k]; });
  /* Projection équirectangulaire corrigée (cos 46,4° ≈ 0,69) : les proportions
     géographiques réelles sont respectées (1° lat ≈ 111 km, 1° lon ≈ 77 km),
     sinon la carte paraissait étirée et les points décalés. */
  var S_LAT = 340, S_LON = Math.round(S_LAT * 0.69); /* px par degré */
  function X(lon) { return 25 + (lon - 2.40) * S_LON / 1; }
  function Y(lat) { return 25 + (46.82 - lat) * S_LAT; }
  var svg = '<svg viewBox="0 0 432 332" style="width:100%;max-width:' + (compact ? "300px" : "500px") + ';height:auto;background:#f8fafc;border:1px solid var(--bord,#ddd);border-radius:12px" role="img" aria-label="Carte vivante des signaux de recrutement du bassin">';
  /* contour stylisé du département de l'Allier (03) en fond de carte */
  var ALLIER = [[2.42,46.28],[2.47,46.42],[2.70,46.52],[3.05,46.62],[3.30,46.74],[3.52,46.80],
                [3.78,46.62],[4.05,46.45],[3.98,46.30],[3.80,46.14],[3.55,46.03],[3.30,45.98],
                [3.00,45.97],[2.72,46.00],[2.48,46.10]];
  svg += '<polygon points="' + ALLIER.map(function (p) { return X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); }).join(" ") +
         '" fill="#eef2f7" stroke="#cbd5e1" stroke-width="1.5" stroke-linejoin="round"/>';
  [["Moulins", 46.565, 3.332], ["Montluçon", 46.343, 2.598], ["Vichy", 46.127, 3.427]].forEach(function (v) {
    svg += '<text x="' + (X(v[2]) - 4) + '" y="' + (Y(v[1]) - 12) + '" font-size="10" fill="#94a3b8" text-anchor="end">' + v[0] + '</text>';
  });
  var racineListe = cibleId === "sgCartePro" ? "sgListePro" : "sgListe";
  _sgGroupes[cibleId] = groupes;
  groupes.forEach(function (g, gi) {
    var n = g.signaux.length;
    var r = 5 + Math.min(9, Math.round(Math.log2(n + 1) * 3));
    var c = sgCouleur(g.signaux.reduce(function (a, b) { return sgExpire(a) > sgExpire(b) ? a : b; }, g.signaux[0]));
    var titre = g.commune + " : " + n + " signal" + (n > 1 ? "aux" : "") + " — " +
      g.signaux.map(function (s) { return s.metier + " (" + sgJours(s) + " j)"; }).join(", ");
    svg += '<g class="sg-pt" data-gi="' + gi + '" data-x="' + X(g.lon).toFixed(1) + '" data-y="' + Y(g.lat).toFixed(1) + '" data-commune="' + esc(g.commune) + '" style="cursor:pointer">' +
      '<circle cx="' + X(g.lon) + '" cy="' + Y(g.lat) + '" r="' + (r + 4) + '" fill="' + c + '" opacity="0.15"/>' +
      '<circle cx="' + X(g.lon) + '" cy="' + Y(g.lat) + '" r="' + r + '" fill="' + c + '" stroke="#fff" stroke-width="2">' +
      '<title>' + esc(titre) + '</title></circle>' +
      (n > 1 ? '<text x="' + X(g.lon) + '" y="' + (Y(g.lat) + 3.5) + '" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">' + n + '</text>' : "") +
      '</g>';
  });
  if (!groupes.length) {
    svg += '<text x="216" y="175" font-size="13" fill="#94a3b8" text-anchor="middle">Aucun signal frais — capturez une affichette</text>';
  }
  svg += '</svg>';
  el.innerHTML = svg +
    '<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgz="in" title="Grossir la carte">+</button>' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgz="out" title="Réduire la carte">−</button>' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgz="reset">Recadrer le bassin</button>' +
    '<button class="btn ghost" style="padding:2px 10px" data-sgf="1">Plein écran</button>' +
    '<select id="' + cibleId + 'Epci" title="Filtrer la carte par intercommunalité" style="padding:2px 6px;font-size:0.8rem;border:1px solid var(--bord,#ddd);border-radius:8px;background:var(--fond,#fff)">' +
      '<option value="">Tout le bassin</option>' +
      (typeof EPCI_03_LISTE !== "undefined" ? EPCI_03_LISTE.map(function (e) {
        return '<option value="' + esc(e.c) + '">' + esc(e.n) + " (" + e.nb + ")</option>";
      }).join("") : "") + "</select>" +
    '<span class="muted" style="font-size:0.78rem">Cliquez un point : zoom sur la commune, puis rejoignez l\u2019annonce.</span></div>' +
    '<div id="' + cibleId + 'Info" style="margin-top:6px"></div>' +
    '<p class="muted" style="margin-top:6px;font-size:0.8rem">Carte vivante du marché caché · chaque point est un signal daté et géolocalisé · ' +
    '<span style="color:#16a34a">● frais (7 j)</span> <span style="color:#d97706">● récent (8-21 j)</span> <span style="color:#6b7280">● à confirmer</span> · ' +
    'les signaux périmés disparaissent d\u2019office. ' + (liste.length - frais.length) + ' périmé(s) retiré(s).</p>';
  var sSvg = el.querySelector("svg");
  /* l'état de zoom survit aux re-rendus (sync toutes les 3 s) */
  var etat = _sgZooms[cibleId] || { z: 1, cx: 216, cy: 166 };
  _sgZooms[cibleId] = etat;
  if (sSvg && etat.z !== 1) sSvg.setAttribute("viewBox", sgZoomVB(etat).join(" "));
  function sgZoomPose(z, cx, cy, anime) {
    etat.z = z; etat.cx = cx; etat.cy = cy;
    if (sSvg) { if (anime) sgZoomAnime(sSvg, sgZoomVB(etat)); else sSvg.setAttribute("viewBox", sgZoomVB(etat).join(" ")); }
  }
  /* clic sur un point : zoom animé sur la commune, filtre de la liste
     (le bon select cette fois : sgListeFiltre / sgListeProFiltre) et
     encart des annonces du point, chacune atteignable en un clic. */
  Array.prototype.forEach.call(el.querySelectorAll(".sg-pt"), function (g) {
    g.addEventListener("click", function () {
      var gr = (_sgGroupes[cibleId] || [])[parseInt(g.getAttribute("data-gi"), 10)] || null;
      var cx = parseFloat(g.getAttribute("data-x")) || 216;
      var cy = parseFloat(g.getAttribute("data-y")) || 166;
      sgZoomPose(2.6, cx, cy, true);
      var f = document.getElementById(racineListe + "Filtre");
      if (f) { f.value = g.getAttribute("data-commune"); sgRendreListes(); }
      sgEncartAnnonces(gr, racineListe, cibleId);
    });
  });
  /* boutons de zoom : grossissement / réduction / recadrage du bassin entier */
  Array.prototype.forEach.call(el.querySelectorAll("[data-sgz]"), function (b) {
    b.addEventListener("click", function () {
      var a = b.getAttribute("data-sgz");
      if (a === "reset") { sgZoomPose(1, 216, 166, true); var info = document.getElementById(cibleId + "Info"); if (info) info.innerHTML = ""; return; }
      sgZoomPose(Math.min(6, Math.max(1, etat.z * (a === "in" ? 1.6 : 1 / 1.6))), etat.cx, etat.cy, true);
    });
  });
  /* filtre EPCI (carte SVG de repli) : masque les points hors
     intercommunalite ; les limites administratives exigent la connexion */
  var selEpciSvg = document.getElementById(cibleId + "Epci");
  if (selEpciSvg) {
    selEpciSvg.value = _sgEpciSel[cibleId] || "";
    selEpciSvg.addEventListener("change", sgSvgEpciFiltrer);
    function sgSvgEpciFiltrer() {
      var code = selEpciSvg.value || "";
      _sgEpciSel[cibleId] = code;
      var nAff = 0, nTot = 0;
      Array.prototype.forEach.call(el.querySelectorAll(".sg-pt"), function (p) {
        nTot++;
        var ep = code ? sgEpciDe(p.getAttribute("data-commune")) : null;
        var ok = !code || (ep && ep[0] === code);
        p.style.display = ok ? "" : "none";
        if (ok) nAff++;
      });
      var infoE = document.getElementById(cibleId + "Info");
      if (infoE && code) {
        var nomE = "";
        (typeof EPCI_03_LISTE !== "undefined" ? EPCI_03_LISTE : []).forEach(function (e) { if (e.c === code) nomE = e.n; });
        infoE.innerHTML = "<b>" + esc(nomE || code) + "</b> <span class=\"muted\">" + nAff + " point(s) affiché(s) sur " + nTot +
          " · limites administratives visibles sur la carte en ligne.</span>";
      }
      if (!code && infoE) infoE.innerHTML = "";
    }
    sgSvgEpciFiltrer();
  }
  Array.prototype.forEach.call(el.querySelectorAll("[data-sgf]"), function (b) {
    b.addEventListener("click", function () { sgPleinEcranOuvrir(cibleId); });
  });
}

