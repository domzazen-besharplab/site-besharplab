/* ---------- Coordonnées des communes du bassin (carte SVG locale) ---------- */
var SG_COMMUNES = {
  "Moulins": [46.565, 3.332], "Montluçon": [46.343, 2.598], "Vichy": [46.127, 3.427],
  "Yzeure": [46.543, 3.354], "Cusset": [46.137, 3.463], "Commentry": [46.300, 2.741],
  "Montmarault": [46.342, 2.982], "Saint-Pourçain-sur-Sioule": [46.310, 3.314],
  "Gannat": [46.102, 3.198], "Clichy": [46.293, 3.304], "Le Mayet-de-Montagne": [46.071, 3.531],
  "Néris-les-Bains": [46.303, 2.657], "Malicorne": [46.369, 2.739], "Domérat": [46.367, 2.621],
  "Huriel": [46.371, 2.548], "Saint-Éloy-les-Mines": [46.301, 2.858],
  "Bellerive-sur-Allier": [46.124, 3.414], "Saint-Germain-des-Fossés": [46.215, 3.417],
  "Varennes-sur-Allier": [46.443, 3.373], "Lapalisse": [46.252, 3.635], "Saint-Yorre": [46.090, 3.449]
};
function sgNorm(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\s'’-]+/g, " ").trim();
}
/* Champ metier : largeur qui suit la longueur du texte saisi (bornes 14-58 ch). */
function sgMetierAjuster(inp) {
  if (!inp) return;
  var t = (inp.value || "") || (inp.placeholder || "");
  inp.style.width = Math.max(14, Math.min(58, t.length + 2)) + "ch";
}
/* Verification SIREN (9 chiffres) / SIRET (14 chiffres) : cle de Luhn INSEE, 100 % hors ligne. */

function sgSiretValide(v) {
  var c = String(v || "").replace(/\D/g, "");
  if (c.length !== 9 && c.length !== 14) return false;
  var somme = 0;
  for (var i = 0; i < c.length; i++) {
    var n = parseInt(c[i], 10);
    if ((i + c.length) % 2 === 0) { n *= 2; if (n > 9) n -= 9; }
    somme += n;
  }
  return somme % 10 === 0;
}
function sgCoord(commune) { return sgCoordToutes(commune); }

/* ---------- Toutes les communes du département (03) ----------
   COMMUNES_03 (assets/communes-03.js, généré depuis donnees/geo-communes-03.json)
   fournit les 317 communes de l'Allier avec coordonnées, sous forme de clés
   brutes (MAJUSCULES sans accents). La mise en forme (casse, petits mots,
   accents) se fait ici : sgCommuneAffichage(k) → « Saint-Pourçain-sur-Sioule ». */
var SG_ACCENTS = {
  "BEGUES": "Bègues", "BUXIERES-LES-MINES": "Buxières-les-Mines", "CRECHY": "Créchy",
  "ECHASSIERES": "Échassières", "FERRIERES-SUR-SICHON": "Ferrières-sur-Sichon", "HERISSON": "Hérisson",
  "MONTLUCON": "Montluçon", "NERIS-LES-BAINS": "Néris-les-Bains", "PREMILHAT": "Prémilhat",
  "SAINT-DESIRE": "Saint-Désiré", "SAINT-ETIENNE-DE-VICQ": "Saint-Étienne-de-Vicq",
  "SAINT-GERMAIN-DES-FOSSES": "Saint-Germain-des-Fossés",
  "SAINT-POURCAIN-SUR-BESBRE": "Saint-Pourçain-sur-Besbre", "SAINT-POURCAIN-SUR-SIOULE": "Saint-Pourçain-sur-Sioule",
  "SAINT-REMY-EN-ROLLAT": "Saint-Rémy-en-Rollat", "SAINT-BONNET-TRONCAIS": "Saint-Bonnet-Tronçais",
  "LURCY-LEVIS": "Lurcy-Lévis", "SAINT-CLEMENT": "Saint-Clément", "DOMERAT": "Domérat"
};
function sgCommuneAffichage(k) {
  if (SG_ACCENTS[k]) return SG_ACCENTS[k];
  var s = String(k || "").toLowerCase(), out = "", cap = true;
  for (var i = 0; i < s.length; i++) {
    var ch = s[i];
    if (ch === "-" || ch === " " || ch === "'") { out += ch; cap = true; }
    else { out += cap ? ch.toUpperCase() : ch; cap = false; }
  }
  ["Sur", "Les", "En", "De", "Des", "Du", "Au", "Aux", "Et", "Sous"].forEach(function (m) {
    out = out.split("-" + m + "-").join("-" + m.toLowerCase() + "-");
  });
  out = out.split("-D'").join("-d'").split("-L'").join("-l'").split(" L'").join(" l'").split(" D'").join(" d'");
  return out;
}
var _SG_COMMUNES_TOUTES = null;
function sgCommunesToutes() {
  if (_SG_COMMUNES_TOUTES) return _SG_COMMUNES_TOUTES;
  var liste = [];
  if (typeof COMMUNES_03 !== "undefined") Object.keys(COMMUNES_03).forEach(function (k) { liste.push(sgCommuneAffichage(k)); });
  Object.keys(SG_COMMUNES).forEach(function (c) { if (liste.indexOf(c) < 0) liste.push(c); });
  liste.sort(function (a, b) { return a.localeCompare(b, "fr"); });
  _SG_COMMUNES_TOUTES = liste;
  return liste;
}
var _SG_COORD_IDX = null;
function sgCoordIndex() {
  if (!_SG_COORD_IDX) {
    _SG_COORD_IDX = {};
    Object.keys(SG_COMMUNES).forEach(function (c) { _SG_COORD_IDX[c] = SG_COMMUNES[c]; });
    if (typeof COMMUNES_03 !== "undefined") Object.keys(COMMUNES_03).forEach(function (k) {
      var n = sgCommuneAffichage(k);
      if (!_SG_COORD_IDX[n]) _SG_COORD_IDX[n] = COMMUNES_03[k];
    });
  }
  return _SG_COORD_IDX;
}
/* Champ Commune en texte libre : la correspondance se fait d'abord exactement,
   puis en insensible casse/accents sur toutes les communes connues. */
function sgCoordToutes(commune) {
  var exact = (typeof COMMUNES_03 !== "undefined" ? sgCoordIndex()[commune] : null) || SG_COMMUNES[commune] || null;
  if (exact || !commune) return exact;
  if (!_SG_COORD_NORM) {
    _SG_COORD_NORM = {};
    Object.keys(sgCoordIndex()).forEach(function (n) { _SG_COORD_NORM[sgNorm(n)] = sgCoordIndex()[n]; });
  }
  return _SG_COORD_NORM[sgNorm(commune)] || null;
}

