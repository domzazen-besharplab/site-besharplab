/* ===== Analyses ===== */
function analyseEmployeur() {
  if (S.requis.length === 0) return null;
  const reqTot = S.requis.reduce((a, i) => a + SW[i], 0);
  if (reqTot === 0) return null;
  const res = [];
  for (let j = 0; j < NF; j++) {
    if (S.refFiche != null && j === S.refFiche) continue;
    let credit = 0;
    for (const r of S.requis) credit += SW[r] * couvertureReq(r, j);
    res.push({ j, score: Math.min(1, credit / reqTot + softBoost(j, S.softsEmp)) });
  }
  const domStats = DOMAINES.map((d) => {
    const list = res.filter((r) => CODES[r.j][0] === d.id);
    const scores = list.map((r) => r.score).sort((a, b) => b - a).slice(0, 12);
    return { ...d, aff: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 0, best: [...list].sort((a, b) => b.score - a.score).slice(0, 8) };
  });
  const s = S.seuil / 100;
  const vivier = res.filter((r) => r.score >= s);
  return { res, domStats, topFiches: [...res].sort((a, b) => b.score - a.score).filter((r) => r.score < 0.999).slice(0, 12), vivier: vivier.length, nbDomaines: new Set(vivier.map((r) => CODES[r.j][0])).size };
}
function fichesCandidat() { return S.retenus; }
/* P21 : prisme des 5 compétences clés. Chaque métier soumis contribue au profil
   via ses 5 savoir-faire les plus significatifs : cœur de métier d'abord, puis
   les plus discriminants (poids élevé). Les savoir-faire explicitement
   décochés (étape 2) sont écartés. */
function clesFiche(f) {
  const sF = F_S[f] || [], pF = F_P[f] || "";
  return sF.map((sIdx, k) => ({ sIdx, k, c: pF[k] === "1", w: SW[sIdx] }))
    .filter((o) => !S.off.includes(o.sIdx))
    .sort((a, b) => (b.c - a.c) || b.w - a.w)
    .slice(0, 5)
    .map((o) => o.sIdx);
}
function analyseCandidat() {
  const fiches = fichesCandidat();
  const m = new Map();
  fiches.forEach((f) => {
    const sF = F_S[f] || [], pF = F_P[f] || "";
    /* P21 : seules les 5 compétences clés de ce métier nourrissent le profil */
    clesFiche(f).forEach((sIdx) => {
      if (S.off.includes(sIdx)) return;
      if (!m.has(sIdx)) m.set(sIdx, SW[sIdx] * (pF[sF.indexOf(sIdx)] === "1" ? 1.5 : 1));
    });
  });
  S.added.forEach((sIdx) => { if (!m.has(sIdx)) m.set(sIdx, SW[sIdx]); });
  S.detC.forEach((sIdx) => { if (!m.has(sIdx)) m.set(sIdx, SW[sIdx]); });
  if (m.size === 0) return null;
  const uwC = m;
  const mobSet = new Set();
  fiches.forEach((f) => (F_M[f] || []).forEach((x) => mobSet.add(x)));
  const res = [];
  for (let j = 0; j < NF; j++) {
    if (fiches.includes(j)) continue;
    const gs = F_S[j], gp = F_P[j];
    let shared = 0, tot = 0;
    const sh = [];
    for (let k = 0; k < gs.length; k++) {
      const sIdx = gs[k];
      const w = SW[sIdx] * (gp[k] === "1" ? 1.5 : 1);
      tot += w;
      const u = uwC.get(sIdx);
      if (u !== undefined) { shared += Math.min(u, w); sh.push([sIdx, Math.min(u, w)]); }
    }
    const base = tot > 0 ? shared / tot : 0;
    const se = softAffinites(j);
    let score = Math.min(1, base + softBoost(j));
    /* grille motivationnelle (étape 3) : adhésion 0-1, neutre à 0,5 si non renseignée */
    const mot = motivGlobal(j);
    /* activités non souhaitées : chaque activité détectée repousse fortement le métier (sans l'interdire) */
    let excl = [];
    if (S.nonVoulus && S.nonVoulus.length) {
      const nv = ficheNonVoulus(j);
      excl = S.nonVoulus.filter((ci) => nv.has(ci));
      if (excl.length) score *= Math.pow(0.55, excl.length);
    }
    /* Contraintes de travail : pondération négative. Chaque contrainte
       cochée que le métier impose réduit le score d'un quart (moins fort
       que les activités non voulues : une contrainte se contourne,
       un interdit non). Jamais d'exclusion : le métier reste consultable. */
    const fl = ficheContraintes(j);
    const pv = (S.contraintes || []).filter((ci) => fl.has(ci));
    if (pv.length) score *= Math.pow(0.75, pv.length);
    const pen = Math.pow(0.75, pv.length) * Math.pow(0.55, excl.length);
    /* filtre IA facultatif : la case « écarter les métiers fortement exposés »
       retire la fiche des classements (elle reste consultable via les domaines). */
    const iaExclu = !!S.excluIA && typeof EXPO_IA !== "undefined" && ((EXPO_IA[CODES[j]] || 0) >= 41);
    /* fusion : savoir-faire × motivation quand la grille est renseignée, sinon savoir-faire × savoir-être */
    const fus = motivActive()
      ? Math.sqrt(base * (mot === null ? 0.5 : mot)) * pen
      : Math.sqrt(base * se) * pen;
    res.push({ j, score, sh, mob: mobSet.has(j), se, mot, fus, excl, pv, iaExclu });
  }
  const gardes = res.filter((r) => !r.iaExclu);
  const domStats = DOMAINES.map((d) => {
    const list = res.filter((r) => CODES[r.j][0] === d.id);
    const scores = list.map((r) => r.score).sort((a, b) => b - a).slice(0, 12);
    return { ...d, aff: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 0, mob: list.filter((r) => r.mob).length, best: [...list].sort((a, b) => b.score - a.score).slice(0, 8) };
  });
  return { res, domStats, topFiches: [...gardes].sort((a, b) => b.score - a.score).slice(0, 10), topSofts: [...gardes].sort((a, b) => (motivActive() ? scoreTriangule(b.score, b.mot) - scoreTriangule(a.score, a.mot) : (b.se - a.se) || (b.score - a.score))).slice(0, 10), topFus: [...gardes].sort((a, b) => b.fus - a.fus).slice(0, 10), uwC };
}
function suggestionsRef() {
  if (S.detect == null || S.detect.length === 0) return [];
  const det = S.detect.map((d) => d.i);
  const reqTot = det.reduce((a, i) => a + SW[i], 0);
  if (reqTot === 0) return [];
  const out = [];
  for (let j = 0; j < NF; j++) {
    let credit = 0;
    for (const r of det) credit += SW[r] * couvertureReq(r, j);
    out.push({ j, score: credit / reqTot });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 4);
}
function transverses() {
  const base = S.mode === "employeur" ? new Set(S.requis) : new Set(F_S[S.ficheIdx] || []);
  return SW.map((w, i) => [w, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).filter((i) => !base.has(i)).slice(0, S.mode === "employeur" ? 14 : 18);
}
/* ===== Tuile compétences transverses : préremplissage d'après la fiche ROME =====
   Pour le métier retenu (S.ficheIdx), on cherche les compétences rares (SW
   faible = discriminante) absentes du profil mais présentes dans d'autres
   fiches du même domaine ROME : ce sont des transverses crédibles pour ce
   métier (le candidat les a souvent croisées sans qu'elles soient au cœur).
   Préremplissage une seule fois par jeu de métiers retenus (garde S.transPreRemplis) ;
   si la personne les décoche, elles ne reviennent pas. */
function transversesFiche(j, max) {
  if (j == null || j === undefined || !fichesCandidat().length) return [];
  const profils = new Set();
  /* P21 : cohérence avec le prisme des 5 compétences clés */
  fichesCandidat().forEach((f) => clesFiche(f).forEach((sIdx) => profils.add(sIdx)));
  S.added.forEach((sIdx) => profils.add(sIdx));
  S.detC.forEach((sIdx) => profils.add(sIdx));
  const dom = CODES[j][0];
  const stat = new Map();
  for (let x = 0; x < NF; x++) {
    if (CODES[x][0] !== dom || x === j) continue;
    (F_S[x] || []).forEach((sIdx) => {
      if (!profils.has(sIdx) && SW[sIdx] > 0 && SW[sIdx] <= 40) stat.set(sIdx, (stat.get(sIdx) || 0) + 1);
    });
  }
  return [...stat.entries()]
    .map(([sIdx, n]) => ({ sIdx, n }))
    .sort((a, b) => b.n - a.n || SW[a.sIdx] - SW[b.sIdx])
    .slice(0, max || 5)
    .map((o) => o.sIdx);
}
function preRemplirTransverses() {
  if (!fichesCandidat().length) return;
  const cle = fichesCandidat().join(",");
  if (S.transPreRemplis === cle) return;
  S.transPreRemplis = cle;
  /* si la personne a déjà choisi des transverses, on ne préremplit pas par-dessus */
  if (S.added.length) return;
  S.added = transversesFiche(S.ficheIdx, 5);
}
function detailReq(j) {
  const th = seuilCouv();
  const rows = S.requis.map((r) => ({ r, cov: couvertureReq(r, j) }));
  return {
    acquises: rows.filter((x) => x.cov >= th).sort((a, b) => SW[b.r] - SW[a.r]).slice(0, 3),
    aFormer: rows.filter((x) => x.cov < th).sort((a, b) => a.cov - b.cov).slice(0, 3),
  };
}
function suggestionsCandidat() {
  if (!S.detC || S.detC.length === 0) return [];
  const reqTot = S.detC.reduce((a, i) => a + SW[i], 0);
  if (reqTot === 0) return [];
  const out = [];
  for (let j = 0; j < NF; j++) {
    let credit = 0;
    for (const r of S.detC) credit += SW[r] * couvertureReq(r, j);
    out.push({ j, score: credit / reqTot });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 4);
}
function manquantesC(j, uwC) {
  const gs = F_S[j], gp = F_P[j];
  return gs.map((sIdx, k) => ({ sIdx, k, w: SW[sIdx] * (gp[k] === "1" ? 1.5 : 1) }))
    .filter((x) => !uwC.has(x.sIdx)).sort((a, b) => b.w - a.w).slice(0, 3)
    .map((x) => ({ label: LABELS[x.sIdx], principale: gp[x.k] === "1" }));
}
function seuilsNiveau() {
  const n = S.niveau || "Baccalauréat";
  if (n === "Sans diplôme" || n === "CAP / BEP") return { direct: 0.7, manq: 1 };
  if (n === "Bac+2 (BTS, DUT, BUT)" || n === "Bac+3 (licence)") return { direct: 0.5, manq: 2 };
  if (n === "Bac+5 et plus") return { direct: 0.45, manq: 3 };
  return { direct: 0.6, manq: 2 };
}
function classerPasserelle(r, an) {
  const th = seuilsNiveau();
  const manq = manquantesC(r.j, an.uwC);
  const coeurManq = manq.filter((x) => x.principale).length;
  const certVAE = certifsOf(r.j).some((c) => c[4] && c[2] && c[2] <= nivMaxCert());
  if (r.score >= th.direct && manq.length <= th.manq && coeurManq === 0) return "direct";
  if (r.score >= 0.3 && (coeurManq <= 2 || certVAE) && ((F_FX[r.j] || []).length || certifsOf(r.j).length)) return "formation";
  return "autre";
}
function pillPasserelle(cls) {
  if (cls === "direct") return '<span class="pill ok">✓ immédiatement accessible</span>';
  if (cls === "formation") return '<span class="pill warn">🎓 formation courte &lt; 6 mois</span>';
  return '<span class="pill" style="background:var(--chip);color:var(--muted)">accès plus long</span>';
}

