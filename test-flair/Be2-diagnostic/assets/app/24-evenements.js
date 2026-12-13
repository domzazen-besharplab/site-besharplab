/* ===== Événements globaux ===== */
$("btn-employeur").addEventListener("click", () => { S.mode = "employeur"; S.pickedDom = null; basculeMode(); });
$("btn-candidat").addEventListener("click", () => { S.mode = "candidat"; S.pickedDom = null; basculeMode(); });
/* Titre de l'onglet : « Nouvelle Vie pro » (marque de l'offre) ;
   dans la page, l'app reste signée Be#5 côté employeur, Be#3 côté candidat (même moteur, signature par numéro). */
function majTitreApp() {
  document.title = MODE_IMPOSE === "employeur" ? "Nouvelle Vie pro · Employeurs" : "Nouvelle Vie pro";
}
function basculeMode() {
  majTitreApp();
  $("btn-employeur").classList.toggle("actif", S.mode === "employeur");
  $("btn-candidat").classList.toggle("actif", S.mode === "candidat");
  $("q").placeholder = S.mode === "employeur" ? "Métier de référence (optionnel) ou code ROME…" : "Rechercher votre métier ou code ROME…";
  $("btn-argu").style.display = S.mode === "employeur" ? "" : "none";
  if (document.getElementById("btn-rse")) $("btn-rse").style.display = S.mode === "employeur" ? "" : "none";
  $("btn-vs-sal").style.display = S.mode === "candidat" ? "" : "none";
  /* recherche et métiers traités indépendamment dans chaque espace */
  $("q").value = valQ();
  $("dropdown").style.display = "none";
  renderAll();
}
$("q").addEventListener("input", (e) => { setQ(e.target.value); renderDropdown(); });
$("dropdown").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-i]");
  if (!b) return;
  validerMetier(+b.dataset.i);
});
document.addEventListener("click", (e) => { if (!e.target.closest(".recherche")) $("dropdown").style.display = "none"; });

$("btn-argu").addEventListener("click", modaleArgu);
if (typeof modaleRse === "function" && document.getElementById("btn-rse")) document.getElementById("btn-rse").addEventListener("click", modaleRse);
$("btn-vs-sal").addEventListener("click", modaleVsSalaire);

chargerS();
/* Page dissociée : le public est imposé par la page, l'état sauvegardé ne décide pas. */
if (MODE_IMPOSE) { S.mode = MODE_IMPOSE; S.pickedDom = null; }
if (/mode=candidat/.test(location.search) || location.hash === "#candidat") { S.mode = "candidat"; S.pickedDom = null; basculeMode(); }
if (/mode=employeur/.test(location.search) || location.hash === "#employeur") { S.mode = "employeur"; S.pickedDom = null; basculeMode(); }
/* Verrou de mode (offre Be Parcours / Be Entreprises) : avec &verrou=1,
   le sélecteur Employeur/Candidat est masqué : l'entrée impose son public
   (ex. Be Parcours → candidat), sans toucher au moteur partagé. */
if (/(?:^|[?&])verrou=1(?=&|$)/.test(location.search)) {
  const _tg = document.querySelector(".col-modes .toggles");
  if (_tg) _tg.style.display = "none";
}
(function(){const q=/[?&]q=([^&#]*)/.exec(location.search);if(q){const v=decodeURIComponent((q[1]+"").replace(/\+/g," "));if(S.mode==="employeur")S.qE=v;else S.qC=v;}})();
$("btn-employeur").classList.toggle("actif", S.mode === "employeur");
$("btn-candidat").classList.toggle("actif", S.mode === "candidat");
$("q").placeholder = S.mode === "employeur" ? "Métier de référence (optionnel) ou code ROME…" : "Rechercher votre métier ou code ROME…";
$("btn-argu").style.display = S.mode === "employeur" ? "" : "none";
if (document.getElementById("btn-rse")) $("btn-rse").style.display = S.mode === "employeur" ? "" : "none";
$("btn-vs-sal").style.display = S.mode === "candidat" ? "" : "none";
$("q").value = valQ();
majTitreApp();

renderAll();

if (S.mode === "candidat") chargerTensionsTerritoire();
