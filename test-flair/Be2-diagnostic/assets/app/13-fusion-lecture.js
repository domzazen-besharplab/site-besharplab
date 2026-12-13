/* ===== Vue Fusion : lecture décomposée, concordances expliquées ===== */
function fractaleFusion(an) {
  const top = an.topFus.slice(0, 8);
  const maxSc = Math.max(...top.map((r) => r.fus));
  const mAct = motivActive();
  const ord = (r) => (mAct ? (r.mot === null || r.mot === undefined ? 0.5 : r.mot) : r.se);
  const conc = top.filter((r) => r.fus >= 0.6 * maxSc);
  const nAutres = top.length - conc.length;
  const n = conc.length;
  if (!n) return "";
  const Wd = 680, Hd = 620, cx = Wd / 2, cy = Hd / 2 - 14;
  const pas = n > 1 ? Math.min(0.72, 2.5 / (n - 1)) : 0;
  let svg = `<svg class="fractale" viewBox="0 0 ${Wd} ${Hd}" style="width:100%;height:auto">`;
  svg += `<circle cx="${cx}" cy="${cy}" r="48" fill="${CONC_COUL}" fill-opacity="0.06"/><circle cx="${cx}" cy="${cy}" r="27" fill="var(--ink)"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--bg)">Vous</text><text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="6.8" fill="var(--bg)" opacity="0.8">savoir-faire × ${mAct ? "motivation" : "savoir-être"}</text>`;
  conc.forEach((r, i) => {
    const f = Math.round(r.fus * 100), sf = Math.round(r.score * 100), sep = Math.round(ord(r) * 100);
    const t = maxSc > 0 ? r.fus / maxSc : 1;
    const ang = -Math.PI / 2 + (i - (n - 1) / 2) * pas;
    const rad = 118 + 82 * (n > 1 ? i / (n - 1) : 0);
    const x = cx + rad * Math.cos(ang), y = cy + rad * Math.sin(ang);
    const nr = 15 + 21 * t;
    const coulPil = mAct ? MOTIV_COUL : SOFT_COUL;
    let pilotes = [];
    if (mAct) {
      const sig = signatureMotiv(r.j);
      pilotes = GRILLE_MOTIV.map((a, ai) => ({ ai, c: (S.motiv[ai] || 0) * sig[ai] })).filter((o) => o.c > 0.5).sort((a, b) => b.c - a.c).slice(0, 3).map((o) => o.ai);
    } else {
      pilotes = S.softs.filter((si) => SOFTS[si] && SOFTS[si].dom.includes(CODES[r.j][0])).slice(0, 3);
    }
    svg += `<g class="met" data-pf="${r.j}" style="cursor:pointer"><title>${esc(TITLES[r.j])} · concordance ${f} % = savoir-faire ${sf} % × ${mAct ? "motivation" : "savoir-être"} ${sep} %${pilotes.length ? " · " + (mAct ? "axes moteurs : " : "savoirs-être moteurs : ") + pilotes.map((si) => (mAct ? GRILLE_MOTIV[si].l : SOFTS[si].l)).join(", ") : ""}</title>`;
    svg += `<line class="lien" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${CONC_COUL}" stroke-width="${2 + 8 * t}" stroke-opacity="0.8" stroke-linecap="round"/>`;
    pilotes.forEach((si, k) => {
      const ang2 = ang + 0.55 + k * 0.45;
      const px = x + (nr + 27) * Math.cos(ang2), py = y + (nr + 27) * Math.sin(ang2);
      svg += `<g class="soft-g" style="cursor:default"><title>${esc(mAct ? GRILLE_MOTIV[si].l : SOFTS[si].l)}</title><line x1="${x}" y1="${y}" x2="${px}" y2="${py}" stroke="${coulPil}" stroke-width="1.6" stroke-opacity="0.6" stroke-dasharray="3 4"/><circle cx="${px}" cy="${py}" r="6" fill="${coulPil}" fill-opacity="0.9"/><text x="${px}" y="${py - 9.5}" text-anchor="middle" font-size="7" fill="${coulPil}" font-weight="600">${esc((mAct ? GRILLE_MOTIV[si].l : SOFTS[si].l).split(" ").slice(-2).join(" ").replace(/^(de |du |d')/, ""))}</text></g>`;
    });
    svg += `<circle class="noeud top" cx="${x}" cy="${y}" r="${nr}" fill="${CONC_COUL}" fill-opacity="0.92" stroke="${CONC_COUL}" stroke-width="3"/>`;
    if (i < 3) {
      svg += `<circle class="halo" cx="${x}" cy="${y}" r="${nr + 2}" fill="none" stroke="${CONC_COUL}" stroke-width="2"><animate attributeName="r" from="${nr + 2}" to="${nr + 16}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" from="0.75" to="0" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="${x + nr * 0.75}" cy="${y - nr * 0.75}" r="7.5" fill="${CONC_COUL}" stroke="var(--panel)" stroke-width="1.5"/><text x="${x + nr * 0.75}" y="${y - nr * 0.75 + 2.6}" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">${i + 1}</text>`;
    }
    const lab = TITLES[r.j].split("/")[0].trim();
    const mots = lab.split(" ");
    const l1 = [], l2 = [];
    mots.forEach((m) => { if ((l1.join(" ") + " " + m).trim().length <= 18 || !l1.length) l1.push(m); else l2.push(m); });
    svg += `<text x="${x}" y="${y - nr - (l2.length ? 21 : 10)}" text-anchor="middle" font-size="${9 + 2.5 * t}" font-weight="700" fill="currentColor">${esc(l1.join(" ").slice(0, 21))}${r.mob ? " ★" : ""}</text>`;
    if (l2.length) svg += `<text x="${x}" y="${y - nr - 9}" text-anchor="middle" font-size="${9 + 2.5 * t}" font-weight="700" fill="currentColor">${esc(l2.join(" ").slice(0, 21))}</text>`;
    svg += `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${13 + 5 * t}" font-weight="800" fill="#fff">${f} %</text>`;
    svg += `<text x="${x}" y="${y + nr + 13}" text-anchor="middle" font-size="8.2" fill="currentColor" opacity="0.8">SF ${sf} % · ${mAct ? "Mot" : "SE"} ${sep} %</text></g>`;
  });
  svg += `<text x="${cx}" y="${Hd - 36}" text-anchor="middle" font-size="8.5" fill="currentColor" opacity="0.7">concordance = moyenne des deux scores : plus une bulle est grosse et proche de « Vous », plus vos savoir-faire ET vos savoirs-être convergent</text>`;
  svg += `<text x="${cx}" y="${Hd - 22}" text-anchor="middle" font-size="8" fill="${mAct ? MOTIV_COUL : SOFT_COUL}" font-weight="700">points ${mAct ? "ocre = les axes moteurs de votre grille qui portent la concordance · SF = savoir-faire · Mot = motivation" : "violets = les savoirs-être qui portent la concordance · SF = savoir-faire · SE = savoir-être"}</text>`;
  if (nAutres > 0) svg += `<text x="${cx}" y="${Hd - 7}" text-anchor="middle" font-size="7.5" fill="currentColor" opacity="0.5">+ ${nAutres} autre(s) métier(s) du top 8, moins concordants : détail dans la liste ci-dessous</text>`;
  return svg + "</svg>";
}

function fractaleCandidat(an, vue) {
  if (vue === "fu" && (S.softs.length > 0 || motivActive()) && an.topFus && an.topFus.length) return fractaleFusion(an);
  const fu = vue === "fu" && (S.softs.length > 0 || motivActive()) && an.topFus && an.topFus.length;
  const se = !fu && vue === "se" && (S.softs.length > 0 || motivActive()) && an.topSofts && an.topSofts.length;
  const list = (fu ? an.topFus : se ? an.topSofts : an.topFiches).slice(0, fu ? 8 : 10);
  if (!list.length) return "";
  const Wd = 680, Hd = 600, cx = Wd / 2, cy = Hd / 2;
  const coeurC = new Set();
  fichesCandidat().forEach((f) => { (F_S[f] || []).forEach((s, k) => { if ((F_P[f] || "")[k] === "1") coeurC.add(s); }); });
  const wPrin = fu ? (r) => r.fus : se ? (r) => r.se : (r) => r.sh.filter((x) => coeurC.has(x[0])).reduce((a, x) => a + x[1], 0);
  const maxW = Math.max(1, ...list.map(wPrin));
  const scOf = fu ? (r) => r.fus : se ? (r) => (motivActive() ? scoreTriangule(r.score, r.mot) : r.se) : (r) => r.score;
  const maxSc = Math.max(...list.map(scOf)), minSc = Math.min(...list.map(scOf));
  const rg = (r) => maxSc > minSc ? (scOf(r) - minSc) / (maxSc - minSc) : 1;
  let svg = `<svg class="fractale" viewBox="0 0 ${Wd} ${Hd}" style="width:100%;height:auto"><circle cx="${cx}" cy="${cy}" r="34" fill="var(--ink)" fill-opacity="0.08"/><circle cx="${cx}" cy="${cy}" r="26" fill="var(--ink)"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--bg)">Vous</text>`;
  const topCoeur = [...list].sort((a, b) => wPrin(b) - wPrin(a)).slice(0, 3);
  if (!se && !fu) {
    S.softs.forEach((si, k3) => {
      const angS = (k3 / Math.max(1, S.softs.length)) * 2 * Math.PI - Math.PI / 2 + 0.35;
      const rS = 62 + 14 * Math.sin(k3);
      const sx = cx + rS * Math.cos(angS), sy = cy + rS * Math.sin(angS);
      const domsSoft = SOFTS[si].dom.join(" ");
      svg += `<g class="soft-g" style="cursor:pointer"><title>${esc(SOFTS[si].l)} · affinités : ${domsSoft}</title><line x1="${cx}" y1="${cy}" x2="${sx}" y2="${sy}" stroke="${SOFT_COUL}" stroke-width="1.8" stroke-opacity="0.6" stroke-dasharray="3 4"/><circle cx="${sx}" cy="${sy}" r="7" fill="${SOFT_COUL}" fill-opacity="0.85"/><text x="${sx}" y="${sy - 11}" text-anchor="middle" font-size="7.5" fill="${SOFT_COUL}" font-weight="600">${esc(SOFTS[si].l.split(" ").slice(-2).join(" ").replace(/^(de |du |d')/, ""))}</text></g>`;
    });
  }
  list.forEach((r, i) => {
    const dom = DOMAINES.find((x) => x.id === CODES[r.j][0]);
    const cBase = FAM_COUL[dom.fam] || "#64748b";
    const concorde = fu && r.fus >= 0.6 * maxSc;
    const c = fu ? (concorde ? CONC_COUL : "var(--faint)") : se ? SOFT_COUL : cBase;
    const t = rg(r);
    const ang = -Math.PI / 2 + i * 2.399963;
    const rad = 110 + 200 * (1 - t);
    const x = cx + rad * Math.cos(ang), y = cy + rad * Math.sin(ang);
    const nr = fu && !concorde ? 8 + 8 * t : 11 + 24 * t;
    const wp = wPrin(r), lw = fu && !concorde ? 1 : 1.5 + 9 * (wp / maxW);
    svg += `<g class="met" data-pf="${r.j}" style="cursor:pointer"><title>${esc(TITLES[r.j])} · ${fu ? "concordance : " + Math.round(r.fus * 100) + " % (savoir-faire " + Math.round(r.score * 100) + " % · savoir-être " + Math.round(r.se * 100) + " %)" : se ? "affinité savoirs-être : " + Math.round(r.se * 100) + " % (" + S.softs.filter((si) => SOFTS[si].dom.includes(CODES[r.j][0])).length + "/" + S.softs.length + ")" : Math.round(r.score * 100) + " % · potentiel cœur de métier : " + Math.round((wp / maxW) * 100) + " %"}</title>`;
    svg += `<line class="lien" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="${c}" stroke-width="${lw}" stroke-opacity="${fu && !concorde ? 0.3 : 0.75}" stroke-linecap="round"/>`;
    if (topCoeur.includes(r) && wp > 0 && (!fu || concorde)) {
      const feats = se
        ? S.softs.filter((si) => SOFTS[si].dom.includes(CODES[r.j][0])).slice(0, 3).map((si) => ({ l: SOFTS[si].l, w: 1 }))
        : r.sh.filter((x2) => coeurC.has(x2[0])).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x2) => ({ l: LABELS[x2[0]], w: x2[1] }));
      feats.forEach((x2, k2) => {
        const ang2 = ang + (k2 - (feats.length - 1) / 2) * 0.55 - Math.PI / 2;
        const dr = nr + 20 + 12 * (x2.w / maxW);
        const lx = x + dr * Math.cos(ang2), ly = y + dr * Math.sin(ang2);
        svg += `<g class="feuille"><title>${esc(x2.l)}</title><line x1="${x}" y1="${y}" x2="${lx}" y2="${ly}" stroke="${c}" stroke-width="${1 + 4 * (x2.w / maxW)}" stroke-opacity="0.55" stroke-linecap="round"/><circle cx="${lx}" cy="${ly}" r="${4 + 6 * (x2.w / maxW)}" fill="${c}" fill-opacity="0.85"/><text x="${lx}" y="${ly + 16}" text-anchor="middle" font-size="7.5" fill="${c}" opacity="0.9">${esc(x2.l.split(" ")[0])}</text></g>`;
      });
    }
    svg += `<circle class="noeud ${t > 0.66 ? "top" : ""}" cx="${x}" cy="${y}" r="${nr}" fill="${c}" fill-opacity="${fu ? (concorde ? 0.95 : 0.14) : 0.25 + 0.6 * t}" stroke="${c}" stroke-width="${concorde ? 3 : 1}"/>`;
    if (i < 3) {
      svg += `<circle class="halo" cx="${x}" cy="${y}" r="${nr + 2}" fill="none" stroke="${c}" stroke-width="2"><animate attributeName="r" from="${nr + 2}" to="${nr + 16}" dur="1.8s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" from="0.75" to="0" dur="1.8s" repeatCount="indefinite"/></circle><circle cx="${x + nr * 0.75}" cy="${y - nr * 0.75}" r="7.5" fill="${c}" stroke="var(--panel)" stroke-width="1.5"/><text x="${x + nr * 0.75}" y="${y - nr * 0.75 + 2.6}" text-anchor="middle" font-size="8" font-weight="800" fill="#fff">${i + 1}</text>`;
    }
    const lab = TITLES[r.j].split("/")[0].trim();
    if (!fu || concorde) {
      svg += `<text x="${x}" y="${y - nr - 6}" text-anchor="middle" font-size="${8.5 + 3 * t}" font-weight="700" fill="currentColor">${esc(lab.length > 21 ? lab.slice(0, 20) + "…" : lab)}${r.mob ? " ★" : ""}</text><text x="${x}" y="${y + nr + 12}" text-anchor="middle" font-size="${8 + 2.5 * t}" fill="${c}" font-weight="700">${Math.round(scOf(r) * 100)} %</text></g>`;
    } else {
      svg += `<text x="${x}" y="${y + nr + 10}" text-anchor="middle" font-size="7" fill="currentColor" opacity="0.4">${Math.round(scOf(r) * 100)} %</text></g>`;
    }
  });
  svg += `<text x="${cx}" y="${cy + 48}" text-anchor="middle" font-size="8" fill="currentColor" opacity="0.55">${fu ? "fusion : bulles teal = meilleures concordances savoir-faire × savoir-être" : se ? S.softs.length + " savoir(s)-être · classement par affinité" : [...an.uwC.keys()].length + " compétences pondérées"}</text>`;
  return svg + "</svg>";
}

