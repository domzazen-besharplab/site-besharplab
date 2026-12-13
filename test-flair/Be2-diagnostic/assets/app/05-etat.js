/* ===== État ===== */
const S = {
  mode: "employeur", qC: "", qE: "", pickedDom: null, seuil: 30,
  ficheIdx: idxByCode["D1403"] ?? 0, off: [], added: [],
  texte: "", detect: null, requis: [], refFiche: null,
  texteC: "", texteL: "", detectC: null, detC: [], retenus: [], softs: [], softsEmp: [], vueFractal: "sf", niveau: "", contraintes: [], nonVoulus: [], condEmp: [], leviers: [], netActuel: 0, metierActuel: "", toutSkills: false,
  /* grille motivationnelle : 12 valeurs de -2 (repoussoir) à +2 (moteur), null = non renseigné */
  motiv: [], excluIA: false, transOuvert: false, contact: { civilite: "", nom: "", prenom: "", email: "", tel: "", ville: "", consentement: false, envoye: null },
};
/* Pages dissociées (candidat.html / employeur.html) : certains éléments
   (sélecteur de mode, boutons d'espace) n'existent pas. $() renvoie alors un
   objet inerte : classList, style, addEventListener… deviennent sans effet,
   sans faire planter le moteur partagé. Sur index.html tout existe. */
const _absent = new Proxy(function () {}, {
  get: (t, p) => (p === "classList" ? { add() {}, remove() {}, toggle() {}, contains() { return false; } }
    : typeof p === "symbol" ? undefined : _absent),
  set: () => true,
  apply: () => _absent,
});
const $ = (id) => document.getElementById(id) || _absent;
/* Mode imposé par la page (attribut data-mode sur <body>) : la page
   dissociée force son public, indépendamment de l'état sauvegardé. */
const MODE_IMPOSE = document.body ? (document.body.getAttribute("data-mode") || null) : null;
// P14 : esc vient du socle partagé (../socle-esc.js, chargé en premier).

