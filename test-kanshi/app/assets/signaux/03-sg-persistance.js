/* ---------- Persistance ---------- */
var SG_CLE = "be2-signaux";
/* Suppression partagée (tombstones) : un signal retiré sur un appareil doit
   aussi disparaître des autres. La marque { id, supprime, dateISO } voyage
   avec la synchronisation ; la plus récente l'emporte en fusion. Les tombstones
   sont purgés après 60 jours (plus vieux qu'un signal périmé employeur). */
var SG_TOMBSTONE_JOURS = 60;
function sgChargerTout(cle) {
  try { return JSON.parse(localStorage.getItem(cle)) || []; } catch (e) { return []; }
}
function sgTombstoneStale(s) {
  return s && s.supprime && (Date.now() - new Date(s.dateISO || 0).getTime()) / 86400000 > SG_TOMBSTONE_JOURS;
}
function sgTombstonesGardes(liste, tombstones) {
  var ids = {};
  (liste || []).forEach(function (s) { if (s && s.id) ids[s.id] = true; });
  return (tombstones || []).filter(function (t) { return t && t.id && !ids[t.id] && !sgTombstoneStale(t); });
}
function sgCharger() {
  return sgChargerTout(SG_CLE).filter(function (s) { return s && !s.supprime; });
}
function sgSauver(liste) {
  /* les tombstones survivent à toute sauvegarde de la liste visible */
  var complet = (liste || []).concat(sgTombstonesGardes(liste, sgChargerTout(SG_CLE)));
  try { localStorage.setItem(SG_CLE, JSON.stringify(complet)); } catch (e) { return false; }
  sgSyncEmettre();
  return true;
}
function sgParId(id) { return sgCharger().filter(function (s) { return s.id === id; })[0] || null; }

