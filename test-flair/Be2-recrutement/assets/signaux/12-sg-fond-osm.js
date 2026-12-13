/* ---------- Fond OpenStreetMap (Leaflet local, tuiles en ligne) ----------
   Fond de carte routière OSM quand la lib est chargée et internet joignable.
   Repli automatique sur la carte SVG locale (hors ligne, tuiles HS). */
var _sgLeaflets = {}, _sgVueOSM = {}, _sgOSMKO = {}, _sgOSMDiffer = {};
function sgGroupesFrais(liste) {
  var frais = liste.filter(function (s) { return !sgPerime(s) && sgVisible(s); });
  var pts = {};
  frais.forEach(function (s) {
    var c = sgCoord(s.commune), lat = (s.lat || (c && c[0])), lon = (s.lon || (c && c[1]));
    if (lat === null || lat === undefined) return;
    var cle = s.commune + "|" + Math.round(lat * 100) + "," + Math.round(lon * 100);
    if (!pts[cle]) pts[cle] = { commune: s.commune, lat: lat, lon: lon, signaux: [] };
    pts[cle].signaux.push(s);
  });
  return Object.keys(pts).map(function (k) { return pts[k]; });
}
