/* ===== Activités que le candidat ne veut plus faire (impact sur le classement) ===== */
const NON_VOULUS = [
  { id: "mgmt", l: "Management / encadrement d'équipe", kw: ["manager", "management", "encadrer", "encadrement", "animer une equipe", "animer l'equipe", "des equipes", "d'equipe", "de l'equipe", "l'equipe", "recruter du personnel", "evaluer les performances", "organiser l'activite d'une equipe", "coordination des activites", "piloter une equipe"] },
  { id: "fin", l: "Gestion financière & budgétaire", kw: ["budget", "budgetaire", "financier", "financiere", "financement", "comptab", "tresorerie", "facturation", "couts", "cout de", "coutes", "rentabilite", "investissement", "marge", "emission de factures"] },
  { id: "comm", l: "Relation client & vente", kw: ["client", "clients", "vendre", "vente de", "commercial", "negocier", "prospecter", "chiffre d'affaires", "phoning"] },
  { id: "admin", l: "Tâches administratives & reporting", kw: ["administratif", "saisie", "saisir", "reporting", "rediger un rapport", "rapport d", "documentation", "archiver", "gestion documentaire", "dossier administratif"] },
  { id: "acc", l: "Accueil du public", kw: ["accueil", "acceuillir", "reception", "guichet", "standard telephonique", "caisse"] },
  { id: "forma", l: "Formation & transmission des savoirs", kw: ["former", "formation", "formateur", "formateurs", "tutorat", "tuteur", "tutrice", "pedagog", "apprentissage", "evaluer les acquis", "animer une session"] },
  { id: "conflit", l: "Gestion de conflits & réclamations", kw: ["conflit", "litige", "mediation", "mediateur", "reclamation", "plainte", "differend", "desaccord", "apaiser"] },
  { id: "secu", l: "Sécurité, surveillance & prévention", kw: ["surveillance", "surveiller", "gardiennage", "vigile", "securite privee", "securite des biens", "prevention des risques", "incendie", "secours", "maitriser les risques", "intervenir en situation de crise"] },
  { id: "net", l: "Nettoyage & remise en état", kw: ["nettoyer", "nettoyage", "entretien des locaux", "entretien courant", "aseptiser", "decontamination", "hygiene des locaux", "blanchisserie", "lavage", "reassurer"] },
  { id: "logi", l: "Logistique, stocks & commandes", kw: ["stock", "stocks", "inventaire", "preparer les commandes", "emballer", "conditionnement", "magasinage", "cariste", "approvisionnement", "entrepot", "reception de marchandises"] },
  { id: "crea", l: "Création & conception", kw: ["concevoir", "creation", "creer", "design", "maquetter", "prototype", "elaborer des solutions", "innover", "imaginer"] },
];
const _cacheNv = {};
function ficheNonVoulus(j) {
  if (_cacheNv[j]) return _cacheNv[j];
  const t = norm(TITLES[j]);
  const sf = norm(F_S[j].map((s) => LABELS[s]).join(" | "));
  const set = new Set();
  NON_VOULUS.forEach((c, ci) => {
    if ((c.kw || []).some((k) => sf.includes(k) || t.includes(k))) set.add(ci);
  });
  _cacheNv[j] = set;
  return set;
}
function pillNonVoulus(r) {
  if (!r || !r.excl || !r.excl.length) return "";
  return " " + r.excl.map((ci) => `<span class="pill" style="background:var(--chip);color:var(--muted)" title="Activité que vous ne voulez plus faire : fortement repoussée dans le classement">✗ ${esc(NON_VOULUS[ci].l)}</span>`).join(" ");
}
/* Contraintes de travail imposées par le métier malgré votre choix :
   pondération négative (score réduit d'un quart par contrainte),
   jamais d'exclusion. */
function pillPreferences(r) {
  if (!r || !r.pv || !r.pv.length) return "";
  return " " + r.pv.slice(0, 2).map((ci) => `<span class="pill warn" title="Contrainte de travail imposée malgré votre choix : son score est réduit d'un quart par contrainte (jamais interdit)">⚠ ${esc(CONTRAINTES[ci].l)}</span>`).join(" ") + (r.pv.length > 2 ? ` <span class="pill" style="background:var(--chip);color:var(--muted)" title="Autres contraintes imposées">+ ${r.pv.length - 2}</span>` : "");
}
function ficheContraintes(j) {
  if (_cacheCt[j]) return _cacheCt[j];
  const t = norm(TITLES[j]);
  const sf = norm(F_S[j].map((s) => LABELS[s]).join(" | "));
  const set = new Set();
  CONTRAINTES.forEach((c, ci) => {
    let hit = (c.kw || []).some((k) => sf.includes(k) || t.includes(k));
    if (!hit && c.titre && c.titre.some((k) => t.includes(k))) hit = true;
    if (!hit && c.dom && c.dom.includes(CODES[j][0])) hit = true;
    if (!hit && c.domPresentiel && c.domPresentiel.includes(CODES[j][0])) hit = true;
    if (hit) set.add(ci);
  });
  _cacheCt[j] = set;
  return set;
}
function condPosteEcart(j) {
  if (!S.condEmp || !S.condEmp.length) return [];
  /* leviers retenus (section 4) : certaines conditions du poste cessent d'être un écart */
  const neutres = new Set();
  if (S.leviers && S.leviers.includes(0)) neutres.add("frac");
  if (S.leviers && S.leviers.includes(2)) neutres.add("tele");
  const fl = ficheContraintes(j);
  return S.condEmp.filter((ci) => !fl.has(ci) && !neutres.has(CONTRAINTES[ci].id));
}
function leviersRetenus() { return S.leviers || []; }
/* levier « Formation interne & tutorat » retenu : une exigence couverte à au moins 60 % est jugée mobilisable */
function seuilCouv() { return leviersRetenus().includes(4) ? 0.6 : 0.85; }

