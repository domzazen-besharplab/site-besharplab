/* ---------- Signaux de démonstration (première utilisation seulement) ---------- */
function sgDemo() {
  var jours = function (n) { return new Date(Date.now() - n * 86400000).toISOString(); };
  return [
    { id: "S-DEMO1", entreprise: "Ateliers du Bassin", commune: "Montluçon", metier: "Chaudronnier / soudeur", rome: "H2902", texte: "Affichette vitrine : « on recrute soudeurs, CDI »", source: "Affiche vitrine", dateISO: jours(3), duree: 30, demo: true },
    { id: "S-DEMO2", entreprise: "Boulangerie du Centre", commune: "Montmarault", metier: "Boulanger", rome: "D1102", texte: "Banderole : « cherche apprenti boulanger »", source: "Affiche vitrine", dateISO: jours(1), duree: 30, demo: true },
    { id: "S-DEMO3", entreprise: "Sud Hygiène", commune: "Commentry", metier: "Agent d'entretien", rome: "K2202", texte: "Affichette : recrutement agent de propreté, mi-temps possible", source: "Affiche vitrine", dateISO: jours(9), duree: 30, demo: true },
    { id: "S-DEMO4", entreprise: "Transports Bourbonnais", commune: "Montmarault", metier: "Chauffeur routier / PL", rome: "N4101", texte: "Affichette : chauffeurs PL, FIMO financée", source: "QR employeur", dateISO: jours(12), duree: 60, demo: true },
    { id: "S-DEMO5", entreprise: "ADMR Neris", commune: "Néris-les-Bains", metier: "Aide à domicile / auxiliaire de vie", rome: "K1302", texte: "Affichette vitrine : aides à domicile welcome", source: "Affiche vitrine", dateISO: jours(18), duree: 30, demo: true },
    { id: "S-DEMO6", entreprise: "Restaurant du Lac", commune: "Néris-les-Bains", metier: "Cuisinier", rome: "G1601", texte: "Affichette : renfort cuisine en semaine", source: "Affiche vitrine", dateISO: jours(26), duree: 30, demo: true },
    { id: "S-DEMO7", entreprise: "Menuiserie du Val", commune: "Vichy", metier: "Ajusteur / monteur", rome: "H2901", texte: "Vieille affichette périmée : elle ne doit plus apparaître sur la carte", source: "Affiche vitrine", dateISO: jours(45), duree: 30, demo: true }
  ];
}
function sgInit() {
  var brut = null;
  try { brut = localStorage.getItem(SG_CLE); } catch (e) {}
  if (brut === null) {
    try { localStorage.setItem(SG_CLE, JSON.stringify(sgDemo())); } catch (e) {}
  }
  sgRendreTout();
}

