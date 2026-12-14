/* ---------- Statut « Profil recommandé » (délivré par l'employeur, sous conditions) ---------- */
var SG_CLE_LABELS = "be2-profils-recommandes";
function sgLabelsCharger() {
  return sgChargerTout(SG_CLE_LABELS).filter(function (p) { return p && !p.supprime; });
}
function sgLabelsSauver(liste) {
  var complet = (liste || []).concat(sgTombstonesGardes(liste, sgChargerTout(SG_CLE_LABELS)));
  try { localStorage.setItem(SG_CLE_LABELS, JSON.stringify(complet)); } catch (e) { return false; }
  sgSyncEmettre();
  return true;
}

