/* ---------- Carte vivante (SVG 100 % local, hors ligne) ---------- */
/* ---------- Zoom carte & navigation vers l'annonce ----------
   Clic sur un point : zoom animé centré sur la commune, filtre de la liste
   et encart des annonces du point, chacune atteignable en un clic.
   L'état de zoom survit aux re-rendus (synchronisation) : il est mémorisé
   par carte (citoyenne / opérateur). */
var _sgZooms = {}, _sgGroupes = {};
function sgZoomVB(e) {
  var W = 432 / e.z, H = 332 / e.z;
  var x = Math.min(Math.max(e.cx - W / 2, 0), 432 - W);
  var y = Math.min(Math.max(e.cy - H / 2, 0), 332 - H);
  return [x, y, W, H];
}
function sgZoomAnime(s, vb) {
  /* interpolation en 8 pas : le grossissement est fluide même sans
     transition CSS sur viewBox (peu portable). */
  var de = (s.getAttribute("viewBox") || "0 0 432 332").split(" ").map(Number);
  if (de.length !== 4 || de.some(isNaN)) de = [0, 0, 432, 332];
  var i = 0;
  (function pas() {
    i++;
    s.setAttribute("viewBox", [0, 1, 2, 3].map(function (k) {
      return (de[k] + (vb[k] - de[k]) * i / 8).toFixed(2);
    }).join(" "));
    if (i < 8) setTimeout(pas, 20);
  })();
}
function sgVoirAnnonce(id, racineListe) {
  var rac = document.getElementById(racineListe);
  var l = rac && rac.querySelector('[data-sgligne="' + id + '"]');
  if (!l) return;
  l.scrollIntoView({ behavior: "smooth", block: "center" });
  l.classList.remove("sg-flash");
  void l.offsetWidth; /* relancer l'animation même si elle vient d'être posée */
  l.classList.add("sg-flash");
}
function sgEncartAnnonces(g, racineListe, cibleId) {
  /* encart des annonces d'un point (partagé carte SVG et carte OSM) */
  var info = document.getElementById(cibleId + "Info");
  if (!info) return;
  if (!g) { info.innerHTML = ""; return; }
  info.innerHTML = '<b>' + esc(g.commune) + '</b> <span class="muted">' + g.signaux.length +
    (g.signaux.length > 1 ? " annonces sur ce point — cliquez pour rejoindre l\u2019annonce :" : " annonce sur ce point —") + "</span> " +
    g.signaux.map(function (ss) {
      return '<button class="btn ghost" style="padding:2px 8px;margin:2px 2px 2px 0" data-sgv="' + esc(ss.id) + '">' +
        esc(ss.metier) + " · " + esc(sgLibelleFraicheur(ss)) + "</button>";
    }).join("");
  Array.prototype.forEach.call(info.querySelectorAll("[data-sgv]"), function (b) {
    b.addEventListener("click", function () { sgVoirAnnonce(b.getAttribute("data-sgv"), racineListe); });
  });
}
