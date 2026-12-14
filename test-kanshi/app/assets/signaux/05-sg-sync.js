/* ---------- Synchronisation temps réel (serveur Be#apps) ----------
   Les signaux restent d'abord locaux (hors ligne garanti), puis sont
   partagés avec le serveur : un iPhone qui capture illumine la carte
   du Mac en direct. Hors serveur : tout continue de fonctionner. */
var _sgSyncTimer = null;
function sgSyncEmettre() {
  if (_sgSyncTimer) clearTimeout(_sgSyncTimer);
  _sgSyncTimer = setTimeout(function () {
    /* émission de la liste complète, tombstones compris : une suppression
       faite ici doit se propager aux autres appareils. */
    fetch("/api/be2-signaux", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signaux: sgChargerTout(SG_CLE), labels: sgChargerTout(SG_CLE_LABELS) })
    }).catch(function () {});
  }, 400);
}
function sgFusionner(locale, distante) {
  var map = {};
  /* version d'un signal : date de dernière modification (modifieISO),
     repli sur dateISO. À égalité, la version la plus avancée gagne
     (qualifiée/publiée) : sans cette règle, la fusion gardait une version
     « à qualifier » datée du même jour et l'offre disparaissait de la
     carte après validation par l'opérateur. */
  function version(s) { return String(s.modifieISO || s.dateISO || ""); }
  function avancement(s) { return (s.qualifie ? 2 : 0) + (s.statut === "publie" ? 1 : 0); }
  function gagne(a, b) {
    var va = version(a), vb = version(b);
    if (va !== vb) return va > vb ? a : b;
    return avancement(a) >= avancement(b) ? a : b;
  }
  (distante || []).forEach(function (s) { if (s && s.id) map[s.id] = s; });
  (locale || []).forEach(function (s) {
    if (!s || !s.id) return;
    var ex = map[s.id];
    if (!ex) { map[s.id] = s; return; }
    map[s.id] = gagne(s, ex);
  });
  return Object.keys(map).map(function (k) { return map[k]; })
    .filter(function (s) { return !sgTombstoneStale(s); })
    .sort(function (a, b) { return String(b.dateISO || "").localeCompare(String(a.dateISO || "")); });
}
var _sgSyncEtat = "", _sgSyncEmpreinte = "";
function sgSyncRendre(fusionS, fusionL, essais) {
  /* ne pas effacer une saisie en cours (capture citoyenne, qualification) :
     différer le re-rendu quelques secondes, puis renoncer pour éviter une boucle. */
  var a = document.activeElement;
  if (a && a.closest && (a.closest("#sgCapture") || a.closest("#sgQualifieModale")) && (essais || 0) < 4) {
    setTimeout(function () { sgSyncRendre(fusionS, fusionL, (essais || 0) + 1); }, 1500);
    return;
  }
  try { localStorage.setItem(SG_CLE, JSON.stringify(fusionS)); } catch (e) {}
  try { localStorage.setItem(SG_CLE_LABELS, JSON.stringify(fusionL)); } catch (e) {}
  sgRendreTout();
}
function sgSyncRecevoir() {
  /* empreinte d'abord : légère, elle évite de re-télécharger les photos
     toutes les 3 secondes quand rien n'a changé. */
  fetch("/api/be2-signaux?empreinte=1", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (e) {
    if (!e || !e.ok) return;
    if (e.empreinte && e.empreinte === _sgSyncEmpreinte) return;
    return fetch("/api/be2-signaux", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return;
      if (d.empreinte) _sgSyncEmpreinte = d.empreinte;
      var fusionS = sgFusionner(sgChargerTout(SG_CLE), d.signaux);
      var fusionL = sgFusionner(sgChargerTout(SG_CLE_LABELS), d.labels);
      var brut = JSON.stringify(fusionS) + "|" + JSON.stringify(fusionL);
      if (brut === _sgSyncEtat) return;
      var avant = JSON.stringify(sgChargerTout(SG_CLE)) + "|" + JSON.stringify(sgChargerTout(SG_CLE_LABELS));
      _sgSyncEtat = brut;
      if (brut === avant) return; /* rien de nouveau côté serveur */
      sgSyncRendre(fusionS, fusionL, 0);
    });
  }).catch(function () {});
}
setInterval(sgSyncRecevoir, 3000);
sgSyncRecevoir();

