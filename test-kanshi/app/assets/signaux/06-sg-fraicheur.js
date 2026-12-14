/* ---------- Fraîcheur (péremption automatique) ---------- */
var SG_DUREE_CAPTURE = 30, SG_DUREE_EMPLOYEUR = 60;
function sgExpire(s) { return new Date(s.dateISO).getTime() + (s.duree || SG_DUREE_CAPTURE) * 86400000; }
function sgPerime(s) { return Date.now() > sgExpire(s); }
/* Qualification : tout signal (signalement citoyen ou déclaration employeur) est publié sur la carte vivante
   seulement après qualification par le référent (usage vérifié, contact pris,
   précisions sur l'emploi et la recherche du candidat, compétences ROME). */
function sgAPublier(s) { return s.statut === "a-qualifier"; }
function sgVisible(s) { return !sgAPublier(s); }
function sgJours(s) { return Math.max(0, Math.ceil((sgExpire(s) - Date.now()) / 86400000)); }
function sgCouleur(s) {
  var j = sgJours(s);
  return sgPerime(s) ? "#9ca3af" : j <= 7 ? "#16a34a" : j <= 21 ? "#d97706" : "#6b7280";
}
function sgLibelleFraicheur(s) {
  return sgPerime(s) ? "Périmé — retiré de la carte" : "Frais encore " + sgJours(s) + " j";
}

