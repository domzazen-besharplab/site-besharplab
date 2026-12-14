/* ===== Décodage du jeu de données compact (ROME 4.0 + Formacode V14, open data) ===== */
const SW = RAW.sw.split("").map((c) => parseInt(c, 16) * 10);
const LABELS = RAW.sl, CODES = RAW.c, TITLES = RAW.t, FORMATIONS = RAW.fl;
const F_S = RAW.s.split("|").map((g) => { const out = []; let prev = 0; g.split(",").forEach((t, i) => { if (t === "") return; const v = parseInt(t, 16); const abs = i === 0 ? v : prev + v; out.push(abs); prev = abs; }); return out; });
const F_P = RAW.p;
const F_M = RAW.m.split("|").map((g) => (g ? g.split(",").map((x) => parseInt(x, 16)) : []));
const F_FX = RAW.fx.split("|").map((g) => (g ? g.split(",").map((x) => parseInt(x, 16)) : []));
const NF = RAW.N;
const DOMAINES = [
  { id: "A", nom: "Agriculture & pêche", fam: "technique" },
  { id: "B", nom: "Arts & façonnage d'art", fam: "creation" },
  { id: "C", nom: "Banque, assurance, immobilier", fam: "gestion" },
  { id: "D", nom: "Commerce & distribution", fam: "relation" },
  { id: "E", nom: "Communication & médias", fam: "creation" },
  { id: "F", nom: "Construction & BTP", fam: "technique" },
  { id: "G", nom: "Hôtellerie, restauration, tourisme", fam: "relation" },
  { id: "H", nom: "Industrie", fam: "technique" },
  { id: "I", nom: "Installation & maintenance", fam: "technique" },
  { id: "J", nom: "Santé", fam: "relation" },
  { id: "K", nom: "Services à la personne & collectivité", fam: "relation" },
  { id: "L", nom: "Spectacle", fam: "creation" },
  { id: "M", nom: "Support à l'entreprise", fam: "gestion" },
  { id: "N", nom: "Transport & logistique", fam: "gestion" },
];
const FAM_COUL = { relation: "#e11d48", technique: "#ea580c", gestion: "#0891b2", creation: "#db2777" };
const LEVIERS = [
  { t: "⏱️ Temps partiel & horaires aménagés", d: "Vous élargissez votre vivier local sans changer la fiche de poste : parents, étudiants, séniors en retraite progressive ne postulent pas au temps plein. L'aménagement des horaires se règle en entretien, pas dans l'annonce ; activez-le ici pour neutraliser la contrainte « horaires fractionnés » dans le vivier." },
  { t: "📍 Recrutement de proximité", d: "Vous fiabilisez la durée en poste : la distance domicile-travail est un des premiers motifs d'abandon cités par les salariés ; cibler les candidats à moins de 20-30 min du site réduit votre risque de décrochage et le coût d'un nouveau recrutement." },
  { t: "🏠 Télétravail partiel", d: "Vous supprimez le frein mobilité pour une partie des candidats et ouvrez le poste aux aidants et aux personnes en situation de handicap, sans modifier les missions : activez-le ici pour neutraliser la contrainte « présentiel exigé » dans le vivier." },
  { t: "🤝 Immersion (PMSMP)", d: "Vous testez un candidat venu d'un autre secteur jusqu'à 1 mois, sans engagement de votre côté ni rupture de son contrat actuel : votre décision d'embauche repose sur des compétences observées en situation, pas sur un CV ; le vivier vous le rappelle pour chaque profil." },
  { t: "🎓 Formation interne & tutorat", d: "Vous recrutez sur les compétences déjà acquises et vous formez sur le reste (tutorat, CQP, bloc de compétences) : activez-le ici et le seuil de couverture exigé passe de 85 % à 60 %, donc un vivier plus large dans les résultats ci-contre." },
  { t: "🧭 Ouverture aux profils spécifiques", d: "Vous neutralisez l'absence d'expérience sectorielle : la logique par compétences compare des savoir-faire observés, pas des CV ; pensez emploi accompagné et clause d'adaptation au contrat pour sécuriser l'intégration." },
];

