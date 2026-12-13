/* ===== Perspectives d'évolution de carrière : 1 à 2 échelons au-dessus du métier proposé ===== */
function nivCertMax(j) {
  let m = 0;
  certifsOf(j).forEach((c) => { if (c[2] && c[2] > m) m = c[2]; });
  return m;
}
function perspectivesHTML(j, an) {
  const ranked = evolTop(j, an, 2);
  if (!ranked.length) return "";
  return `<div><b class="info">📈 perspectives d'évolution (1 à 2 échelons) :</b> ${ranked.map((o) => `${titreFicheRome(o.x)} <span class="pill" style="background:var(--chip);color:var(--muted)">niv. ${o.nx}${certifsOf(o.x).some((c) => c[4]) ? " · VAE" : ""}</span>`).join(" · ")} <span class="note">indicatif, à 3-5 ans, à confirmer en entretien</span></div>`;
}
function evolTop(j, an, max) {
  const cands = (F_M[j] || []).filter((x) => x !== j && !fichesCandidat().includes(x));
  if (!cands.length) return [];
  const sm = new Map();
  if (an && an.res) an.res.forEach((y) => sm.set(y.j, y.score));
  const niv = nivCertMax(j);
  return cands.map((x) => ({ x, nx: nivCertMax(x), s: sm.get(x) || 0 }))
    .filter((o) => o.nx > niv)
    .sort((a, b) => (b.nx - a.nx) || (b.s - a.s))
    .slice(0, max || 2);
}
