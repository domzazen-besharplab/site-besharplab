/* ===== Savoirs-être (soft skills) : détection lexicale + affinités sectorielles ===== */
const SOFTS = [
  { l: "Être à l'écoute des autres", kw: ["ecout", "listen"], dom: ["D", "G", "J", "K", "L"] },
  { l: "Faire preuve de rigueur", kw: ["rigueur", "rigoureuse", "rigourex", "precis", "meticuleu"], dom: ["C", "H", "I", "M", "N"] },
  { l: "Travailler en équipe", kw: ["equipe", "collectif", "collegue"], dom: ["F", "G", "H", "I", "N"] },
  { l: "Avoir le sens du relationnel", kw: ["relationnel", "contact", "aborder"], dom: ["C", "D", "E", "G"] },
  { l: "Faire preuve d'autonomie", kw: ["autonome", "autonomie", "seule"], dom: ["B", "F", "I", "L", "M"] },
  { l: "Avoir le sens de l'organisation", kw: ["organis", "planifi", "structur"], dom: ["C", "K", "M", "N"] },
  { l: "Faire preuve de réactivité", kw: ["reactiv", "rapide", "immediat"], dom: ["D", "G", "I", "N"] },
  { l: "Faire preuve de patience", kw: ["patien", "calme"], dom: ["G", "J", "K"] },
  { l: "Faire preuve d'empathie", kw: ["empathi", "comprendre les gens", "comprehensif"], dom: ["J", "K"] },
  { l: "Avoir le sens des responsabilités", kw: ["responsab", "confian"], dom: ["C", "H", "I", "M"] },
  { l: "Faire preuve de discrétion", kw: ["discret", "confidentiel"], dom: ["C", "J"] },
  { l: "Avoir le sens de la pédagogie", kw: ["pedagog", "transmet", "expliquer", "formateur", "formais", "initie"], dom: ["E", "J", "K", "M"] },
  { l: "Faire preuve de créativité", kw: ["creativ", "creatif", "imagin", "invent"], dom: ["B", "E", "L"] },
  { l: "Avoir une bonne aisance verbale", kw: ["aisance", "parler", "convainc", "argument"], dom: ["C", "D", "E"] },
  { l: "Faire preuve de persévérance", kw: ["persever", "tenac", "obstin", "volonte"], dom: ["B", "L", "M"] },
  { l: "Avoir le sens de l'initiative", kw: ["initiative", "propos", "entreprendre"], dom: ["F", "I", "L", "M"] },
  { l: "Faire preuve de sang-froid", kw: ["sang-froid", "stress", "urgent"], dom: ["D", "G", "J", "N"] },
  { l: "Être ponctuel et assidu", kw: ["ponctuel", "horaire", "assidu", "fiable"], dom: ["D", "G", "N"] },
  { l: "Avoir le sens du service", kw: ["service", "client", "sourire", "satisfait"], dom: ["D", "G", "K"] },
  { l: "Savoir s'adapter", kw: ["adapt", "flexib", "polyvalen", "imprev"], dom: ["H", "I", "M", "N"] },
];
const SOFT_COUL = "#7c3aed";
const CONC_COUL = "#0d9488";
function detectSofts() {
  const t = norm((S.texteC || "") + " " + (S.texteL || ""));
  if (t.length < 4) return [];
  return SOFTS.map((s, i) => ({ i, hit: s.kw.some((k) => t.includes(k)) && s.l.length > 0 })).filter((x) => x.hit).map((x) => x.i);
}
function softBoost(j, l) {
  const lst = l || S.softs;
  const d = CODES[j][0];
  return Math.min(0.08, 0.02 * lst.filter((si) => SOFTS[si].dom.includes(d)).length);
}
function softAffinites(j) {
  if (!S.softs.length) return 0;
  const d = CODES[j][0];
  return S.softs.filter((si) => SOFTS[si].dom.includes(d)).length / S.softs.length;
}
function preRemplirSofts() {
  if (S.softs.length) return;
  const doms = new Set(fichesCandidat().map((f) => CODES[f][0]));
  const parAffinites = SOFTS.map((s, i) => ({ i, n: s.dom.filter((d) => doms.has(d)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const choisis = parAffinites.slice(0, 5).map((x) => x.i);
  if (choisis.length < 5) {
    const reste = SOFTS.map((s, i) => ({ i, n: s.dom.length })).filter((x) => !choisis.includes(x.i)).sort((a, b) => b.n - a.n);
    while (choisis.length < 5 && reste.length) choisis.push(reste.shift().i);
  }
  S.softs = choisis;
}
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");const idxByCode = {};
CODES.forEach((c, i) => { idxByCode[c] = i; });

