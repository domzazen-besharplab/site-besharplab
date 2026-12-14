/* ===== Modale : Argumentaire poste vacant ===== */
function modaleArgu() {
  const P = { S: 35000, M: 2, q: 0, D: 4, cov: 1800, frac: 0.4, F: 4000, tx: 1.4, mode: "partage", boeth: true, agefiph: true, seuil20: true, tranche: 400, amg: 0 };
  const OETH_U = { 400: 4752, 500: 5940, 600: 7128 };
  const fmt = (n) => (n < 0 ? "−" : "") + Math.round(Math.abs(n)).toLocaleString("fr-FR") + " €";
  const fond = document.createElement("div");
  fond.className = "modal-fond";
  fond.innerHTML = `<div class="modal"><div class="tete"><div><h2>💰 Poste vacant vs profil adapté</h2><div class="sous">Échelle de quotité 0 à 100 % : le même poste peut être partagé (q % + complément), une seule enveloppe salariale d'ETP.</div></div><button class="fermer">×</button></div><div class="corps deux"><div id="argu-params"></div><div id="argu-resultats"></div></div></div>`;
  document.body.appendChild(fond);
  fond.querySelector(".fermer").onclick = () => fond.remove();
  fond.addEventListener("click", (e) => { if (e.target === fond) fond.remove(); });

  function calc() {
    const ramp = (t) => Math.min(1, 0.7 + 0.1 * t);
    const T = 12, sm = P.S / 12;
    const vac = P.frac * P.M * sm * 1.15 + P.cov;
    let n = 1, couvETP = 1, intMois = 0, salAn = P.S, salMois = sm + P.F / 12;
    if (P.mode === "partage" && P.q < 1) { n = P.q === 0 ? 1 : 2; salMois = sm + (P.q === 0 ? 1 : 2) * P.F / 12; }
    else if (P.mode === "mixte") { intMois = (1 - P.q) * sm * P.tx; salAn = P.q * P.S; salMois = P.q * sm + P.F / 12; }
    else if (P.mode === "seul") { couvETP = P.q; salAn = P.q * P.S; salMois = P.q * sm + P.F / 12; }
    const netP = [], netStd = [];
    for (let t = 1; t <= T; t++) { netP.push(couvETP * P.M * sm * ramp(t) - salMois - intMois); netStd.push(P.M * sm * ramp(t) - sm - P.F / 12); }
    const aides = (P.boeth ? n * ((P.agefiph ? 3150 : 0) + (P.seuil20 ? OETH_U[P.tranche] * T / 12 : 0)) : 0) - P.amg;
    const base = -vac * Math.min(P.D, T) + netStd.slice(P.D).reduce((a, b) => a + b, 0);
    const alt = netP.reduce((a, b) => a + b, 0) + aides;
    let cum = 0, be = null;
    for (let t = 0; t < T; t++) { cum += netP[t] + (t < P.D ? vac : 0); if (be === null && cum + aides > 0) be = t + 1; }
    const coutAn1ETP = P.S + P.F, coutAnX = salAn + n * P.F + intMois * T;
    return { vac, gain: alt - base, be, aides, n, couvETP, intMois, coutAn1ETP, coutAnX, OETH_U };
  }
  const paramsDef = [
    ["S", "Salaire annuel chargé pour 1 ETP (€)", 1000, 120000, 500],
    ["M", "Valeur produite (multiple du coût chargé)", 1, 4, 0.1],
    ["F", "Coûts fixes par salarié et par an (€)", 0, 20000, 500],
    ["tx", "Surcoût intérim (× coût chargé)", 1, 2, 0.05],
    ["D", "Vacance sinon : mois d'attente du candidat idéal", 0, 12, 1],
    ["cov", "Couverture mensuelle intérim / heures sup (€)", 0, 10000, 100],
    ["frac", "Part de marge perdue malgré la couverture", 0, 1, 0.05],
    ["amg", "Aménagement de poste non financé (€)", 0, 20000, 500],
  ];
  function render() {
    const r = calc();
    fond.querySelector("#argu-params").innerHTML = `
      <p style="font-weight:800;font-size:0.85rem;border-bottom:1px solid var(--border);padding-bottom:4px">Vos hypothèses</p>
      <label style="display:block;font-size:0.78rem;font-weight:600;margin-top:10px">Quotité du 1er temps partiel : <b>${Math.round(P.q * 100)} %${P.mode === "partage" && P.q > 0 && P.q < 1 ? " + " + Math.round((1 - P.q) * 100) + " % sur le même poste (1 ETP au total)" : P.q === 0 ? " — aucun temps partiel pour l\u2019instant : glissez pour structurer le poste" : ""}</b></label>
      <input type="range" id="argu-q" min="0" max="1" step="0.05" value="${P.q}">
      <div style="display:flex;justify-content:space-between;font-size:0.62rem;color:var(--faint)"><span>0 %</span><span>50 %</span><span>80 %</span><span>100 %</span></div>
      <div class="lig-param"><span>Couverture du poste</span><select id="argu-mode"><option value="partage" ${P.mode === "partage" ? "selected" : ""}>Temps partiel partagé sur le même poste</option><option value="mixte" ${P.mode === "mixte" ? "selected" : ""}>1 temps partiel + complément intérim</option><option value="seul" ${P.mode === "seul" ? "selected" : ""}>Poste redimensionné à la quotité</option></select></div>
      ${paramsDef.map(([k, lab, mn, mx, st]) => `<div class="lig-param"><span>${lab}</span><input type="number" data-k="${k}" value="${P[k]}" min="${mn}" max="${mx}" step="${st}"></div>`).join("")}
      <label class="lig-param" style="cursor:pointer"><input type="checkbox" data-k="boeth" ${P.boeth ? "checked" : ""}> Profils BOETH (RQTH…)</label>
      ${P.boeth ? `
      <label class="lig-param" style="cursor:pointer"><input type="checkbox" data-k="agefiph" ${P.agefiph ? "checked" : ""}> Aide Agefiph à l'accueil et à l'intégration : 3 150 € par embauche</label>
      <label class="lig-param" style="cursor:pointer"><input type="checkbox" data-k="seuil20" ${P.seuil20 ? "checked" : ""}> Entreprise ≥ 20 salariés, quota OETH non atteint : contribution évitée ${fmt(OETH_U[P.tranche])}/an et par BOETH</label>
      <div class="lig-param"><span>Tranche d'effectif (× SMIC/BOETH manquant)</span><select data-k="tranche"><option value="400" ${P.tranche === 400 ? "selected" : ""}>20-249 sal. (400)</option><option value="500" ${P.tranche === 500 ? "selected" : ""}>250-749 sal. (500)</option><option value="600" ${P.tranche === 600 ? "selected" : ""}>≥ 750 sal. (600)</option></select></div>` : ""}`;
    fond.querySelector("#argu-resultats").innerHTML = `
      <div class="flux-carte"><p class="note">Coût mensuel du poste vacant</p><p class="grand bad">${fmt(r.vac)}</p><p class="note">marge perdue + surcharge équipe (≈15 %) + intérim/heures sup. Cumulé chaque mois d'attente.</p></div>
      <div class="flux-carte" style="margin-top:10px"><p class="note">L'argument « ${r.n > 1 ? "2 temps partiels pour 1 ETP coûtent plus cher" : "un temps partiel coûte plus cher"} », vérifié</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;text-align:center">
          <div style="background:var(--chip);border:1px solid var(--border);border-radius:10px;padding:8px"><span class="note">1 ETP classique</span><br><b>${fmt(r.coutAn1ETP)}/an</b></div>
          <div style="background:var(--chip);border:1px solid var(--border);border-radius:10px;padding:8px"><span class="note">${P.mode === "partage" && P.q > 0 && P.q < 1 ? Math.round(P.q * 100) + " % + " + Math.round((1 - P.q) * 100) + " % partagés" : P.mode === "mixte" ? Math.round(P.q * 100) + " % + intérim" : Math.round(P.q * 100) + " %"}</span><br><b>${fmt(r.coutAnX)}/an</b></div>
        </div>
        <p class="note" style="margin-top:6px">Surcoût de la formule : <b>${fmt(r.coutAnX - r.coutAn1ETP)}/an</b> (${P.mode === "partage" && P.q > 0 && P.q < 1 ? "une seule enveloppe salariale d'ETP, mais coûts fixes × 2 (intégration, tutorat, encadrement, matériel)" : r.intMois ? "salaire au prorata + intérim complémentaire" : "salaire et coûts fixes au prorata"}). Mais ce n'est pas le vrai comparateur :</p>
      </div>
      <div class="flux-carte" style="margin-top:10px;background:var(--ok-bg);border-color:var(--ok)"><p class="note">Gain net sur 12 mois à recruter maintenant plutôt que de laisser vacant</p><p class="grand ok">${fmt(r.gain)}</p><p class="note">dont aides mobilisables : ${fmt(r.aides)} · seuil de rentabilité : ${r.be ? "mois " + r.be : "au-delà de 12 mois"}</p><p class="note" style="margin-top:5px">Le poste vacant ne produit rien et cumule ${fmt(r.vac)}/mois de pertes : le surcoût est remboursé dès le mois ${r.be || "?"}.</p></div>
      <div class="flux-carte" style="margin-top:10px"><p class="note"><b>La formule :</b> Gain = Σ [ couv·M·(S/12)·r(t) − (sal/12 + n·F/12) − intérim ] − Σ (1..D) C_vac + n·Aides − Aménagement. Partage : sal = S (enveloppe ETP unique, q % + (1−q) % sur le même poste) · couv = 1 ETP · Aides BOETH = ${fmt(3150)} Agefiph + contribution OETH évitée par embauche · C_vac = frac·M·(S/12)·1,15 + couverture.</p>
      <p class="note" style="margin-top:5px"><b>Au-delà du calcul :</b> rétention et loyauté accrues (le temps partiel ne dégrade pas la productivité horaire, étude IESE-SD Worx sur 7 500 entreprises), absentéisme réduit, conformité OETH et RSE démontrable, inclusion et image employeur, embauche de proximité : moins de kilomètres domicile-travail, intérim évité.</p>
      <p class="note" style="margin-top:5px">Ordres de grandeur : méthode Anact du coût de vacance ; barèmes OETH 2026 (400/500/600 × SMIC horaire) ; aides Agefiph janvier 2026. À ajuster avec vos données comptables.</p></div>`;
    const qp = fond.querySelector("#argu-q");
    qp.oninput = () => { P.q = +qp.value; render(); };
    fond.querySelector("#argu-mode").onchange = (e) => { P.mode = e.target.value; render(); };
    fond.querySelectorAll("[data-k]").forEach((el) => {
      if (el.type === "checkbox") el.onchange = () => { P[el.dataset.k] = el.checked; render(); };
      else if (el.tagName === "SELECT") el.onchange = () => { P[el.dataset.k] = +el.value; render(); };
      else el.oninput = () => { P[el.dataset.k] = +el.value || 0; render(); };
    });
  }
  render();
}

