/* ================== Autosave réseau Be-apps (module partagé) ==================
   Sauvegarde automatique des données de chaque app, séparément :
   - régulièrement (toutes les N minutes, défaut 5) ;
   - automatiquement à la fermeture de l'application (pagehide / beforeunload via sendBeacon) ;
   - uniquement si l'app est servie par le serveur maison (http/https) ;
   - silencieux : aucun message, les échecs sont ignorés (les boutons de
     sauvegarde manuelle et d'export restent disponibles dans chaque app).
   Cible : POST /save?app=<app>&dev=<appareil> → donnees/<app>-<appareil>.json
   (le serveur garde les 3 dernières générations de chaque sauvegarde).
   Deux usages :
     AUTOSAVE.init({ app: "be2", prefixes: ["be2-"] })            → sauvegarde les clés localStorage préfixées ;
     AUTOSAVE.init({ app: "be4", payload: function () { ... } })  → sauvegarde la structure métier fournie.
   Le nom d'appareil est partagé (localStorage « devNom », saisi dans Be#4) ; défaut : « appareil ». */
var AUTOSAVE = (function () {
  function reseauOk() { return /^https?:$/.test(location.protocol); }
  function appareil() {
    var n = "";
    try { n = (localStorage.getItem("devNom") || "").trim(); } catch (e) {}
    n = n.replace(/[^A-Za-z0-9_-]/g, "");
    return n || "appareil";
  }
  function lireCles(prefixes) {
    var o = {}, nb = 0, i, k, p;
    try {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        for (p = 0; p < prefixes.length; p++) {
          if (k.indexOf(prefixes[p]) === 0) { o[k] = localStorage.getItem(k); nb++; break; }
        }
      }
    } catch (e) {}
    return { ls: o, nb: nb };
  }
  function init(opts) {
    opts = opts || {};
    var app = opts.app, prefixes = opts.prefixes || [];
    if (!app || !reseauOk() || typeof fetch !== "function") return null;
    function corps() {
      if (typeof opts.payload === "function") {
        try { return opts.payload(); } catch (e) { return null; }
      }
      var c = lireCles(prefixes);
      /* Rien à sauvegarder : on n'envoie rien, pour ne pas écraser la dernière bonne sauvegarde. */
      if (!c.nb) return null;
      return { app: app, date: new Date().toISOString(), ls: c.ls };
    }
    function envoyer(beacon) {
      /* pagehide et beforeunload peuvent se déclencher ensemble : anti-double envoi (2 s). */
      if (Date.now() - dernier < 2000) return false;
      dernier = Date.now();
      var d = corps();
      if (!d) return false;
      var url = "/save?app=" + encodeURIComponent(app) + "&dev=" + encodeURIComponent(appareil());
      var txt = JSON.stringify(d);
      if (beacon && navigator.sendBeacon) {
        try { navigator.sendBeacon(url, new Blob([txt], { type: "application/json" })); return true; } catch (e) {}
      }
      try {
        fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: txt, keepalive: true }).catch(function () {});
      } catch (e) {}
      return true;
    }
    var minutes = opts.minutes || 5, dernier = 0;
    setInterval(function () { envoyer(false); }, minutes * 60000);
    window.addEventListener("pagehide", function () { envoyer(true); });
    window.addEventListener("beforeunload", function () { envoyer(true); });
    return { envoyer: envoyer };
  }
  return { init: init, appareil: appareil, reseauOk: reseauOk };
})();
