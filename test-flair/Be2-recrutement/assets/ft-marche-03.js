/* Marche du travail Allier (03) - snapshot local, sources publiques Data Emploi
   (France Travail), releve decembre 2026. Permet d'afficher dans la tuile
   « Potentiel de candidats » les ordres de grandeur du vivier France Travail.
   DOMAINES : repartition par domaine professionnel de metiers (lettre ROME)
   a completer depuis le bulletin DREETS trimestriel (PDF dep03) ; vide =
   non encore releve. */
var FT_MARCHE_03 = {
  periode: "T2 2026",
  source: "Data Emploi - France Travail, rapprochement offres / demandeurs, departement Allier",
  demandeurs: 44600, /* inscrits au cours des 12 derniers mois, categories A, B, C */
  offres: 32900, /* offres d'emploi diffusees sur francetravail.fr, 12 derniers mois */
  embauches: 29710, /* embauches trimestrielles (T3 2025), Acoss & MSA */
  difficulte: "faible a elevee selon les metiers (indicateur Data Emploi)",
  DOMAINES: {} /* ex. "A": 1200 - a completer depuis le bulletin DREETS Allier */
};
