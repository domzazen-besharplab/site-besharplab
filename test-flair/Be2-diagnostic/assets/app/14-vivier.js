/* ===== Fractale du vivier (mode employeur) ===== */
function fractaleEmployeur(an) {
  const list = an.topFiches.slice(0, 10);
  if (!list.length) return "";
  const Wd = 680, Hd = 600, cx = Wd / 2, cy = Hd / 2;
  const couvertes = (j) => S.requis.filter((r) => couvertureReq(r, j) >= seuilCouv());
  const wPrin = (r) => couvertes(r.j).reduce((a, r) => a + SW[r], 0);
  const maxW = Math.max(1, ...list.map(wPrin));
  const maxSc = Math.max(...list.map((r) => r.score)), minSc = Math.min(...list.map((r) => r.score));
  const rg = (r) => maxSc > minSc ? (r.score - minSc) / (maxSc - minSc) : 1;
  let svg = `<svg class="fractale" viewBox="0 0 ${Wd} ${Hd}" style="width:100%;height:auto"><circle cx="${cx}" cy="${cy}" r="34" fill="var(--ink)" fill-opacity="0.08"/><circle cx="${cx}" cy="${cy}" r="26" fill="var(--ink)"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--bg)">Votre</text><text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--bg)">besoin</text>`;
  const topCouv = [...list].sort((a, b) => wPrin(b) - wPrin(a)).slice(0, 3);
  list.forEach((r, i) => {
    const dom = DOMAINES.find((x) => x.id === CODES[r.j][0]);
    const c = FAM_COUL[dom.fam] || "#64748b";
    const t = rg(r);
    const ang = -Math.PI / 2 + i * 2.399963;
    const rad = 110 + 200 * (1 - t);
    const x = cx + rad * Math.cos(ang), y = cy + rad * Math.sin(ang);
    const nr = 11 + 24 * t;
    const wp = wPrin(r), lw = 1.5 + 9 * (wp / maxW);
    svg += `<g class="met" data-pf="${r.j}" style="cursor:pointer"><title>${esc(TITLES[r.j])} · couverture du besoin : ${Math.round(r.score * 100)} % · exigences couvertes : ${Math.round((wp / maxW) * 100)} %</title>`;
    svg += `<line class="lien" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="${lw}" stroke-opacity="0.75" stroke-linecap="round"/>`;
    if (topCouv.includes(r) && wp > 0) {
      const feats = couvertes(r.j).sort((a, b) => SW[b] - SW[a]).slice(0, 3);
      feats.forEach((sIdx, k2) => {
        const ang2 = ang + (k2 - (feats.length - 1) / 2) * 0.55 - Math.PI / 2;
        const dr = nr + 20 + 12 * (SW[sIdx] / maxW);
        const lx = x + dr * Math.cos(ang2), ly = y + dr * Math.sin(ang2);
        svg += `<g class="feuille"><title>${esc(LABELS[sIdx])}</title><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${c}" stroke-width="${1 + 4 * (SW[sIdx] / maxW)}" stroke-opacity="0.55" stroke-linecap="round"/><circle cx="${lx}" cy="${ly}" r="${4 + 6 * (SW[sIdx] / maxW)}" fill="${c}" fill-opacity="0.85"/><text x="${lx}" y="${ly + 16}" text-anchor="middle" font-size="7.5" fill="currentColor" opacity="0.75">${esc(LABELS[sIdx].split(" ")[0])}</text></g>`;
      });
    }
    svg += `<circle class="noeud ${t > 0.66 ? "top" : ""}" cx="${x}" cy="${y}" r="${nr}" fill="${c}" fill-opacity="${0.25 + 0.6 * t}" stroke="${c}" stroke-width="1.5"/>`;
    if (i < 3) {
      svg += `<circle class="halo" cx="${x}" cy="${y}" r="${nr + 2}" fill="none" stroke="${c}" stroke-width="2"><animate attributeName="r" from="${nr + 2}" to="${nr + 16}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" from="0.75" to="0" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="${x + nr * 0.75}" cy="${y - nr * 0.75}" r="7.5" fill="${c}" stroke="var(--panel)" stroke-width="1.5"/><text x="${x + nr * 0.75}" y="${y - nr * 0.75 + 2.6}" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">${i + 1}</text>`;
    }
    const lab = TITLES[r.j].split("/")[0].trim();
    svg += `<text x="${x}" y="${y - nr - 6}" text-anchor="middle" font-size="${8.5 + 3 * t}" font-weight="700" fill="currentColor">${esc(lab.length > 21 ? lab.slice(0, 20) + "…" : lab)}</text><text x="${x}" y="${y + nr + 12}" text-anchor="middle" font-size="${8 + 2.5 * t}" fill="${c}" font-weight="700">${Math.round(r.score * 100)} %</text></g>`;
  });
  svg += `<text x="${cx}" y="${cy + 52}" text-anchor="middle" font-size="8" fill="currentColor" opacity="0.55">${S.requis.length} exigences retenues</text>`;
  return svg + "</svg>";
}

