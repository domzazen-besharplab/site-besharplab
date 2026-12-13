/* ---------- Lecture locale : détection métier + code ROME (hors ligne) ---------- */
var SG_MOTIFS = [
  { mot: ["soudeur", "soudeuse", "soudure", "chaudronn"], metier: "Chaudronnier / soudeur", rome: "H2902" },
  { mot: ["usinage", "usineur", "tourneur", "fraiseur", "ajusteur", "monteur"], metier: "Ajusteur / monteur", rome: "H2901" },
  { mot: ["domicile", "auxiliaire de vie", "aide menag"], metier: "Aide à domicile / auxiliaire de vie", rome: "K1302" },
  { mot: ["hopital", "hospitalier", "soignant", "agent des services"], metier: "Agent des services hospitaliers", rome: "J1301" },
  { mot: ["infirmier", "infirmiere"], metier: "Infirmier", rome: "N1102" },
  { mot: ["chauffeur", "routier", "permis c", "conducteur pl"], metier: "Chauffeur routier / PL", rome: "N4101" },
  { mot: ["cariste", "engin", "chariot"], metier: "Cariste / conducteur d'engins", rome: "N1104" },
  { mot: ["magasinier", "preparateur de commande", "entrepot"], metier: "Magasinier / préparateur de commandes", rome: "N1103" },
  { mot: ["boulanger", "boulangerie", "patisser"], metier: "Boulanger", rome: "D1102" },
  { mot: ["cuisinier", "restauration", "chef de partie", "saisonier"], metier: "Cuisinier", rome: "G1601" },
  { mot: ["serveur", "serveuse"], metier: "Cuisinier", rome: "G1601" },
  { mot: ["electricien", "electro"], metier: "Électricien", rome: "F1602" },
  { mot: ["plombier", "chauffagiste", "sanitaire"], metier: "Plombier / chauffagiste", rome: "F1606" },
  { mot: ["macon", "maconnerie", "carreleur", "btp", "chantier"], metier: "Maçon", rome: "F1703" },
  { mot: ["menage", "nettoyage", "agent d'entretien", "proprete"], metier: "Agent d'entretien", rome: "K2202" },
  { mot: ["caisse", "caissier", "vendeur", "vendeuse", "commerce"], metier: "Vendeur / caissier", rome: "D1404" }
];
function sgDetecterMetier(texte) {
  var t = sgNorm(texte);
  for (var i = 0; i < SG_MOTIFS.length; i++) {
    for (var j = 0; j < SG_MOTIFS[i].mot.length; j++) {
      if (t.indexOf(SG_MOTIFS[i].mot[j]) >= 0) return { metier: SG_MOTIFS[i].metier, rome: SG_MOTIFS[i].rome, motif: SG_MOTIFS[i].mot[j] };
    }
  }
  /* repli : métiers de référence du fichier principal (liste éditable) */
  if (typeof METIERS !== "undefined" && METIERS) {
    for (var k = 0; k < METIERS.length; k++) {
      if (t.indexOf(sgNorm(METIERS[k].metier).split("/")[0]) >= 0 || (METIERS[k].motif && t.indexOf(sgNorm(METIERS[k].motif)) >= 0)) {
        return { metier: METIERS[k].metier, rome: (METIERS[k].rome || "").split(",")[0], motif: METIERS[k].motif };
      }
    }
  }
  return null;
}

