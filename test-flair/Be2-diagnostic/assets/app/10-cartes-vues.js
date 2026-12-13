/* ===== Carte radiale SVG ===== */
function carteRadiale(domStats, picked) {
  const Wd = 640, Hd = 470, cx = Wd / 2, cy = Hd / 2, rx = 255, ry = 190;
  const pos = {};
  DOMAINES.forEach((d, i) => {
    const ang = (i / DOMAINES.length) * 2 * Math.PI - Math.PI / 2;
    pos[d.id] = { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) };
  });
  let svg = `<svg class="carte-radiale" viewBox="0 0 ${Wd} ${Hd}" style="width:100%;height:auto"><circle cx="${cx}" cy="${cy}" r="7" fill="currentColor"/><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="11" font-weight="600" fill="currentColor">Profil de référence</text>`;
  for (const d of domStats) {
    const p = pos[d.id], op = Math.max(0.05, d.aff / 100), la = 0.8 + (d.aff / 100) * 5, ra = 12 + (d.aff / 100) * 10;
    const c = FAM_COUL[d.fam] || "#64748b";
    svg += `<g data-dom="${d.id}" style="cursor:pointer"><line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="${c}" stroke-width="${la}" stroke-opacity="${op * 0.9}" stroke-linecap="round"/><circle cx="${p.x}" cy="${p.y}" r="${ra}" fill="${c}" fill-opacity="${0.2 + (d.aff / 100) * 0.7}" stroke="${c}" stroke-width="${picked === d.id ? 3 : 1.5}"/><text x="${p.x}" y="${p.y - ra - 5}" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">${d.id}</text><text x="${p.x}" y="${p.y + ra + 13}" text-anchor="middle" font-size="9.5" fill="currentColor" opacity="0.6">${d.aff}%</text></g>`;
  }
  return svg + "</svg>";
}

/* ===== Vue savoir-être : classement en barres (plus lisible qu'un fractal) ===== */
function vueSavoirEtreHTML(an) {
  const list = (an.topSofts || []).slice(0, 5);
  const mAct = motivActive();
  const coul = mAct ? MOTIV_COUL : SOFT_COUL;
  if (!list.length) return `<p class="note">Positionnez la grille motivationnelle (étape 4) ou retenez un métier (étape 2) pour activer cette vue.</p>`;
  const pctOf = (r) => Math.round((mAct ? scoreTriangule(r.score, r.mot) : r.se) * 100);
  return `<div class="vue-se">
    <p class="note">${mAct ? "Classement triangulé : 65 % recouvrement de vos compétences, 35 % adhésion motivationnelle (grille de l'étape 4). Un axe repoussoir ✗ écarte les métiers qui le portent, un moteur ♥ les fait remonter." : "Classement des métiers par affinité avec vos savoirs-être (déduits de vos métiers) : plus la barre est longue, plus les domaines du métier sont sensibles aux savoirs-être retenus."} Cliquez une ligne pour aller à sa fiche.</p>
    ${list.map((r, i) => {
      const dom = DOMAINES.find((x) => x.id === CODES[r.j][0]);
      const pct = pctOf(r);
      return `<div class="lig-se" data-pf="${r.j}" style="margin:12px 0;cursor:pointer">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap">
          <b style="font-size:0.92rem">${i + 1} · ${titreFicheRome(r.j)}${r.mob ? " ★" : ""} <span class="dom pill" style="background:rgba(0,0,0,.05);color:var(--muted)">${esc(dom ? dom.nom : "")}</span>${mAct ? pillMotiv(r.j) : ""}</b>
          <span style="color:${coul};font-weight:800;font-size:0.95rem">${pct} %</span>
        </div>
        <div style="background:var(--chip);border-radius:8px;height:14px;margin:5px 0 4px;overflow:hidden" title="${mAct ? "Adhésion triangulée compétences × motivation : " + pct + " %" : "Affinité savoirs-être : " + pct + " %"}">
          <div style="width:${pct}%;height:100%;background:${coul};border-radius:8px;transition:width .4s ease"></div>
        </div>
        <div style="font-size:0.72rem;color:var(--muted)">${mAct ? (r.mot !== null && r.mot !== undefined ? `adhésion motivationnelle : ${Math.round(r.mot * 100)} % · compétences : ${Math.round(r.score * 100)} %` : "grille neutre sur ce métier") : (() => { const communs = S.softs.filter((si) => SOFTS[si].dom.includes(CODES[r.j][0])); return communs.length ? `${communs.length} savoir(s)-être en commun : ${communs.map((si) => esc(SOFTS[si].l)).join(" · ")}` : "domaine sensible à vos savoirs-être via les domaines associés"; })()}</div>
      </div>`;
    }).join("")}
  </div>`;
}

