/* ===== Recherche métier (indépendante par mode : candidat et employeur) ===== */
function setQ(v) { if (S.mode === "employeur") S.qE = v; else S.qC = v; }
function valQ() { return S.mode === "employeur" ? S.qE : S.qC; }
function rechercheResultats() {
  const q = valQ().trim();
  if (q.length < 2) return [];
  const up = q.toUpperCase();
  if (idxByCode[up] !== undefined) return [idxByCode[up]];
  const mots = tokens(q).filter((m) => m.length > 1);
  const out = [];
  if (mots.length) {
    for (let i = 0; i < NF && out.length < 9; i++) if (mots.every((m) => norm(TITLES[i]).includes(m))) out.push(i);
  }
  if (!out.length) { for (let i = 0; i < NF && out.length < 9; i++) if (norm(TITLES[i]).includes(norm(q))) out.push(i); }
  return out;
}

