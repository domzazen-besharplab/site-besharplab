/* ===== Grille motivationnelle : 12 axes nourris par le récit (P19, déc. 2026) =====
   Chaque axe se lit comme une flèche (« ce qui vous nourrit »), jamais comme
   un trait de personnalité. Trois canaux qui se recoupent :
   1. auto-positionnement (-2..+2) saisi à l'étape 3 candidat ;
   2. signaux lexicaux du récit de vie (texteC + texteL), comme detectSofts ;
   3. envies formulées librement (les marqueurs couvrent les formulations
      courantes : « du sens », « travailler dehors », « moins de chiffres »...).
   L'ennéagramme (26-enneagramme.js) reste un brise-glace : il n'entre jamais
   dans ce calcul ni dans aucun tri. */
const GRILLE_MOTIV = [
  { id: "rel", l: "Relation & service", q: "Aider, accueillir, servir : est-ce mon énergie ?", kw: ["aider", "accompagner", "accueillir", "benevolat", "ecouter", "s'occuper de", "soigner", "servir"], dom: ["J", "K", "G", "D"] },
  { id: "auto", l: "Autonomie & initiative", q: "Prendre des décisions seul me motive", kw: ["proposer", "monter un projet", "auto-entrepreneur", "gerer seul", "a mon compte", "independant", "decider seul"], dom: ["B", "F", "I", "M"] },
  { id: "crea", l: "Création & expression", q: "Créer, imaginer, laisser une trace", kw: ["creer", "dessiner", "ecrire", "monter une video", "bricoler", "composer", "photograph", "imaginer", "concevoir"], dom: ["B", "E", "L"] },
  { id: "rig", l: "Rigueur & méthode", q: "Les choses carrées me satisfont", kw: ["controle", "organiser", "inventaire", "procedure", "verifier", "comptable", "reglement", "norme"], dom: ["C", "H", "M", "N"] },
  { id: "corps", l: "Corps & geste", q: "Je veux du physique, du mouvement", kw: ["manuel", "chantier", "sportif", "dehors", "physique", "renovation", "bricolage", "atelier"], dom: ["A", "F", "I"] },
  { id: "urg", l: "Urgence & adrénaline", q: "L'imprévu me stimule", kw: ["urgence", "depannage", "garde", "pompier", "crise", "delai", "derniere minute", "imprevu"], dom: ["I", "J", "N"] },
  { id: "sens", l: "Sens & utilité collective", q: "Travailler pour autre chose qu'un salaire", kw: ["association", "solidarite", "environnement", "public", "social", "humanitaire", "benevole", "du sens", "utile"], dom: ["K", "J", "E"] },
  { id: "trans", l: "Transmission & pédagogie", q: "Expliquer, former, transmettre", kw: ["former", "tuteur", "animer", "coacher", "expliquer", "arbitre", "initier", "transmettre"], dom: ["E", "J", "K", "M"] },
  { id: "infl", l: "Influence & négociation", q: "Convaincre, vendre, représenter", kw: ["negocier", "vendre", "convaincre", "porte-parole", "animer une reunion", "represent", "convaincre"], dom: ["C", "D", "E", "M"] },
  { id: "ana", l: "Analyse & données", q: "Les chiffres et l'analyse me parlent", kw: ["analyser", "statistique", "budget", "mesurer", "optimiser", "data", "chiffre", "calculer", "moins de chiffres"], dom: ["C", "M", "H"] },
  { id: "nat", l: "Nature & environnement", q: "Le contact avec la nature compte", kw: ["jardin", "animaux", "foret", "agriculture", "mer", "ecologie", "nature", "dehors", "cheval"], dom: ["A", "F"] },
  { id: "pil", l: "Pilotage & responsabilité", q: "Porter une équipe ou un budget me motive", kw: ["responsable", "encadrer", "piloter", "budget", "manager", "coordonner", "diriger"], dom: ["C", "H", "M", "N"] },
];
const MOTIV_COUL = "#b45309";
/* La grille est-elle assez renseignée pour influencer les résultats ? */
function motivActive() {
  return (S.motiv || []).some((v) => v !== null && v !== 0);
}
/* Signaux lexicaux du récit de vie, par axe : renvoie les indices d'axes évoqués. */
const _cacheMotivDetect = {};
function detectMotiv() {
  const t = norm((S.texteC || "") + " " + (S.texteL || ""));
  if (t.length < 4) return [];
  if (_cacheMotivDetect.t === t) return _cacheMotivDetect.r;
  const r = [];
  GRILLE_MOTIV.forEach((a, ai) => { if (a.kw.some((k) => t.includes(k))) r.push(ai); });
  _cacheMotivDetect.t = t;
  _cacheMotivDetect.r = r;
  return r;
}
/* Signature motivationnelle d'une fiche ROME j : vecteur 12 valeurs -2..+2,
   précalculé et mis en cache (comme ficheContraintes).
   Construit à partir des domaines favorables de l'axe, des marqueurs lexicaux
   dans l'intitulé et les savoir-faire (le cœur de métier F_P compte double). */
const _cacheSigMotiv = {};
function signatureMotiv(j) {
  if (_cacheSigMotiv[j]) return _cacheSigMotiv[j];
  const dom = CODES[j][0];
  const t = norm(TITLES[j]);
  const sf = norm(F_S[j].map((s) => LABELS[s]).join(" | "));
  const sfCoeur = norm(F_S[j].map((s, k) => (F_P[j][k] === "1" ? LABELS[s] : "")).filter(Boolean).join(" | "));
  const sig = GRILLE_MOTIV.map((a) => {
    let v = 0;
    if (a.dom.includes(dom)) v += 1.4;
    else if (a.dom.slice(1).includes(dom)) v += 0.5;
    a.kw.forEach((k) => {
      if (t.includes(k)) v += 0.6;
      if (sfCoeur.includes(k)) v += 0.8;
      else if (sf.includes(k)) v += 0.4;
    });
    return Math.max(-2, Math.min(2, v));
  });
  _cacheSigMotiv[j] = sig;
  return sig;
}
/* Adhésion motivationnelle normalisée 0-1 (0,5 = neutre).
   Un axe repoussoir (-2) pénalise fortement un métier qui le porte. */
function motivGlobal(j) {
  if (!motivActive()) return null;
  const sig = signatureMotiv(j);
  let raw = 0, max = 0;
  for (let a = 0; a < 12; a++) {
    const v = S.motiv[a];
    if (v === null || v === undefined || v === 0) continue;
    raw += v * sig[a];
    max += Math.abs(v) * Math.abs(sig[a]);
  }
  if (max === 0) return 0.5;
  return Math.max(0, Math.min(1, (raw / max + 1) / 2));
}
/* Pastilles ♥ moteur / ✗ frottement : les axes les plus portés par la fiche,
   en accord ou en désaccord avec le profil. */
function pillMotiv(j) {
  if (!motivActive()) return "";
  const sig = signatureMotiv(j);
  const contr = [];
  for (let a = 0; a < 12; a++) {
    const v = S.motiv[a];
    if (v === null || v === undefined || v === 0) continue;
    contr.push({ a, c: v * sig[a], sig: sig[a], v });
  }
  const mot = contr.filter((x) => x.c > 0.5).sort((a, b) => b.c - a.c).slice(0, 2);
  const frot = contr.filter((x) => x.sig >= 1 && x.v <= -1).sort((a, b) => b.c - a.c).slice(0, 1);
  let out = "";
  if (mot.length) out += ` <span class="pill ok" title="Moteurs motivationnels : axes de votre grille que ce métier porte fortement.">♥ ${mot.map((x) => esc(GRILLE_MOTIV[x.a].l) + (x.v > 0 ? " +" + x.v : "")).join(" · ")}</span>`;
  if (frot.length) out += ` <span class="pill" style="background:var(--chip);color:var(--muted)" title="Frottement : ce métier porte un axe que vous avez marqué repoussoir.">✗ ${esc(GRILLE_MOTIV[frot[0].a].l)}</span>`;
  return out;
}
/* Score triangulé : le socle compétences ne bouge pas, l'adhésion motivationnelle
   repondère le score de la vue Motivation et de la vue Fusion (0,65 + 0,35 × motiv). */
function scoreTriangule(score, mot) {
  if (mot === null || mot === undefined) return score;
  return score * (0.65 + 0.35 * mot);
}
