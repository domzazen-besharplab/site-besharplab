/* ===== Vue fusion : nuage croisé savoir-faire × savoir-être (plus lisible qu'un fractal) ===== */
function vueFusionHTML(an) {
  const list = (an.topFus || []).slice(0, 8);
  if (!list.length) return `<p class="note">Positionnez la grille motivationnelle (étape 4) ou retenez un métier (étape 2) pour activer cette vue.</p>`;
  const mAct = motivActive();
  const ord = (r) => (mAct ? (r.mot === null || r.mot === undefined ? 0.5 : r.mot) : r.se);
  const Wd = 700, Hd = 560, mg = 64, mgB = 52;
  const X = (v) => mg + v * (Wd - mg - 26);
  const Y = (v) => Hd - mgB - v * (Hd - mgB - 34);
  const maxF = Math.max(...list.map((r) => r.fus)) || 1;
  let svg = `<svg class="fusion-nuage" viewBox="0 0 ${Wd} ${Hd}" style="width:100%;height:auto">`;
  svg += `<rect x="${mg}" y="${Y(1)}" width="${X(1) - X(0)}" height="${Y(0) - Y(1)}" fill="var(--chip)" fill-opacity="0.45" stroke="var(--border)" stroke-width="1"/>`;
  [0.2, 0.4, 0.6, 0.8].forEach((g) => {
    svg += `<line x1="${X(g)}" y1="${Y(0)}" x2="${X(g)}" y2="${Y(1)}" stroke="var(--border)" stroke-width="0.8"/><line x1="${X(0)}" y1="${Y(g)}" x2="${X(1)}" y2="${Y(g)}" stroke="var(--border)" stroke-width="0.8"/>`;
    svg += `<text x="${X(g)}" y="${Y(0) + 15}" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.5">${Math.round(g * 100)} %</text>`;
    svg += `<text x="${X(0) - 8}" y="${Y(g) + 3}" text-anchor="end" font-size="8.5" fill="currentColor" opacity="0.5">${Math.round(g * 100)} %</text>`;
  });
  svg += `<text x="${X(1)}" y="${Y(0) + 15}" text-anchor="end" font-size="8.5" fill="currentColor" opacity="0.5">100 %</text>`;
  svg += `<text x="${X(0) - 8}" y="${Y(1) + 3}" text-anchor="end" font-size="8.5" fill="currentColor" opacity="0.5">100 %</text>`;
  svg += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="var(--muted)" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.55"/>`;
  svg += `<text x="${X(0.5)}" y="${Hd - 14}" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor">🛠️ Recouvrement savoir-faire →</text>`;
  svg += `<text x="16" y="${Y(0.5)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="currentColor" transform="rotate(-90 16 ${Y(0.5)})">← 🌟 ${mAct ? "Adhésion motivationnelle" : "Affinité savoir-être"}</text>`;
  list.forEach((r, i) => {
    const x = X(Math.min(1, r.score)), y = Y(Math.min(1, ord(r)));
    const nr = 14 + 22 * (r.fus / maxF);
    const lab = TITLES[r.j].split("/")[0].trim();
    const mots = lab.split(" ");
    const l1 = [], l2 = [];
    mots.forEach((m) => { if ((l1.join(" ") + " " + m).trim().length <= 24 || !l1.length) l1.push(m); else l2.push(m); });
    const haut = i % 2 === 0;
    const ty = haut ? y - nr - (l2.length ? 30 : 18) : y + nr + 16;
    svg += `<g class="met" data-pf="${r.j}" style="cursor:pointer"><title>${esc(TITLES[r.j])} · concordance ${Math.round(r.fus * 100)} % (savoir-faire ${Math.round(r.score * 100)} % · ${mAct ? "motivation" : "savoir-être"} ${Math.round(ord(r) * 100)} %) · cliquez pour aller à la fiche</title><circle cx="${x}" cy="${y}" r="${nr}" fill="${CONC_COUL}" fill-opacity="${0.3 + 0.45 * (r.fus / maxF)}" stroke="${CONC_COUL}" stroke-width="${i < 3 ? 3 : 1.5}"/>${i < 3 ? `<circle cx="${x + nr * 0.72}" cy="${y - nr * 0.72}" r="9" fill="${CONC_COUL}" stroke="var(--panel)" stroke-width="1.5"/><text x="${x + nr * 0.72}" y="${y - nr * 0.72 + 3}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">${i + 1}</text>` : ""}<text x="${x}" y="${ty}" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">${esc(l1.join(" "))}${r.mob ? " ★" : ""}</text>${l2.length ? `<text x="${x}" y="${ty + 11}" text-anchor="middle" font-size="10" font-weight="700" fill="currentColor">${esc(l2.join(" "))}</text>` : ""}<text x="${x}" y="${haut ? y + 4 : y - 8}" text-anchor="middle" font-size="9.5" font-weight="800" fill="${CONC_COUL}">${Math.round(r.fus * 100)} %</text></g>`;
  });
  svg += `</svg><p class="note">Chaque pastille est un métier : sa position indique vos deux scores (savoir-faire en abscisse, ${mAct ? "motivation" : "savoir-être"} en ordonnée), sa taille la concordance globale. ${mAct ? "L'ordonnée reflète votre grille motivationnelle : un axe repoussoir fait descendre un métier même si vos compétences couvrent bien." : "La diagonale sépare les métiers plutôt « savoir-faire » (sous la ligne) des métiers plutôt « savoir-être » (au-dessus) ;"} les % de chaque axe sont gradués de 20 en 20. Cliquez une pastille pour aller à sa fiche.</p>`;
  return svg;
}

/* ===== Lien vers la fiche ROME (MétierScope, France Travail) ===== */
function titreFicheRome(j) {
  return `<a class="lien-rome" href="https://candidat.francetravail.fr/metierscope/fiche-metier/${CODES[j]}" target="_blank" rel="noopener" title="Ouvrir la fiche ROME ${CODES[j]} sur MétierScope (France Travail)">${esc(TITLES[j])}</a>`;
}

