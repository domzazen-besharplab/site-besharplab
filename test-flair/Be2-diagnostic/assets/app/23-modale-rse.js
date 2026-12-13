/* ===== Modale : RSE — économie sur les finances publiques d'une embauche ===== */
function modaleRse() {
  const P = { B: 26000, q: 1, allocM: 1050, txCot: 0.62, acc: 750 };
  const fmt = (n) => Math.round(Math.abs(n)).toLocaleString("fr-FR") + " €";
  const fond = document.createElement("div");
  fond.className = "modal-fond";
  fond.innerHTML = `<div class="modal"><div class="tete"><div><h2>🌱 RSE — embauche et finances publiques</h2><div class="sous">Évaluer l'économie réalisée sur les finances publiques (État, Assurance chômage, caisses) par l'embauche d'un salarié, en respectant la quotité de travail : un temps partiel ne déclenche qu'une partie des effets.</div></div><button class="fermer">×</button></div><div class="corps deux"><div id="rse-params"></div><div id="rse-resultats"></div></div></div>`;
  document.body.appendChild(fond);
  fond.querySelector(".fermer").onclick = () => fond.remove();
  fond.addEventListener("click", (e) => { if (e.target === fond) fond.remove(); });

  function calc() {
    /* reprise d'activite au moins proche d'un mi-temps : l'indemnisation cesse (heuristique) */
    const susp = Math.min(1, P.q / 0.6);
    const cotis = P.txCot * P.B * P.q;                       /* cotisations sociales (patronales + salariales) collectees */
    /* impot sur le revenu : barem simplifie sur le net imposable, + TVA sur la part consommee */
    const ni = 0.72 * P.B * P.q;
    let ir = 0;
    if (ni > 11500) ir += (Math.min(ni, 30000) - 11500) * 0.11;
    if (ni > 30000) ir += (ni - 30000) * 0.30;
    const tva = 0.02 * P.B * P.q;
    const impots = ir + tva;
    const indem = P.allocM * 12 * susp;                     /* allocation non versee (ARE, RSA…) */
    const accomp = P.acc * susp;                            /* accompagnement France Travail evite */
    return { susp, cotis, ir, tva, impots, indem, accomp, total: cotis + impots + indem + accomp };
  }
  function render() {
    const r = calc();
    fond.querySelector("#rse-params").innerHTML = `
      <p style="font-weight:800;font-size:0.85rem;border-bottom:1px solid var(--border);padding-bottom:4px">Le poste proposé</p>
      <label style="display:block;font-size:0.78rem;font-weight:600;margin-top:10px">Quotité de travail du poste : <b>${Math.round(P.q * 100)} %</b>${P.q < 1 ? " (temps partiel : les effets sont proratisés)" : " (temps plein)"}</label>
      <input type="range" id="rse-q" min="0.2" max="1" step="0.05" value="${P.q}">
      <div style="display:flex;justify-content:space-between;font-size:0.62rem;color:var(--faint)"><span>20 %</span><span>50 %</span><span>80 %</span><span>100 %</span></div>
      <div class="lig-param"><span>Salaire brut annuel du poste à temps plein (€)</span><input type="number" data-k="B" value="${P.B}" min="10000" max="200000" step="500"></div>
      <div class="lig-param"><span>Situation antérieure du salarié</span><select id="rse-sit"><option value="are" ${P.sit === "are" ? "selected" : ""}>Demandeur d'emploi indemnisé (ARE)</option><option value="rsa" ${P.sit === "rsa" ? "selected" : ""}>Bénéficiaire du RSA</option><option value="non" ${P.sit === "non" ? "selected" : ""}>Non indemnisé</option></select></div>
      <div class="lig-param"><span>Allocation mensuelle évitée (€/mois)</span><input type="number" data-k="allocM" value="${P.allocM}" min="0" max="5000" step="10"></div>
      <div class="lig-param"><span>Cotisations sociales collectées (% du brut)</span><input type="number" data-k="txCot" value="${Math.round(P.txCot * 100)}" min="20" max="90" step="1"></div>
      <div class="lig-param"><span>Coût annuel d'accompagnement évité (€)</span><input type="number" data-k="acc" value="${P.acc}" min="0" max="5000" step="50"></div>
      <p class="note" style="margin-top:8px">Référence : le coût annuel d'une personne sans emploi pour les finances publiques est estimé entre <b>13 000 et 25 000 €</b> (indemnisation ~6 000 à 15 000 € · accompagnement ~500 à 1 000 € · cotisations sociales non perçues ~5 000 € · impôts et TVA non perçus ~1 000 €).</p>`;
    fond.querySelector("#rse-resultats").innerHTML = `
      <div class="flux-carte" style="background:var(--ok-bg);border-color:var(--ok)">
        <p class="note">Économie annuelle pour les finances publiques de cette embauche (${Math.round(P.q * 100)} % de quotité)</p>
        <p class="grand ok">≈ ${fmt(r.total)} / an</p>
        <p class="note">soit ≈ ${fmt(r.total * 3)} sur 3 ans ${P.q < 1 ? "· temps partiel : effets proratisés, l'indemnisation ne cesse totalement qu'à partir de ~60 % de quotité" : ""}</p>
      </div>
      <div class="flux-carte" style="margin-top:10px">
        <p class="note" style="font-weight:800">Décomposition annuelle</p>
        <div class="lig-param"><span>Cotisations sociales collectées</span><b>${fmt(r.cotis)}</b></div>
        <div class="lig-param"><span>Impôt sur le revenu + TVA perçus</span><b>${fmt(r.impots)}</b></div>
        <div class="lig-param"><span>Indemnisation évitée (allocation mensuelle ${fmt(P.allocM)} × ${Math.round(r.susp * 100)} %)</span><b>${fmt(r.indem)}</b></div>
        <div class="lig-param"><span>Accompagnement France Travail évité</span><b>${fmt(r.accomp)}</b></div>
        <div class="lig-param" style="border-top:1px solid var(--border);padding-top:6px"><span><b>Total</b></span><b>≈ ${fmt(r.total)} / an</b></div>
      </div>
      <div class="flux-carte" style="margin-top:10px"><p class="note"><b>Lecture RSE :</b> cet impact est valorisable dans votre reporting RSE / CSRD (impact social et financier du maintien dans l'emploi sur le territoire) : un recrutement local, même à temps partiel, réduit la dépense publique d'indemnisation et augmente les prélèvements obligatoires collectés localement.</p>
      <p class="note" style="margin-top:5px"><b>La formule :</b> économie = cotisations (taux × brut × quotité) + impôt sur le revenu (barème simplifié sur 72 % du brut proratisé) + TVA (~2 % du brut) + allocation évitée (mensuelle × 12 × min(1, quotité/60 %)) + accompagnement évité × même prorata.</p>
      <p class="note" style="margin-top:5px">Ordres de grandeur et modèle indicatif (coût d'une personne sans emploi : 13 000 à 25 000 €/an) : chaque embauche d'un dispositif de retour à l'emploi économise environ 600 € à 1 100 € par personne et par an pour 1 000 personnes ciblées sur un gain de 5 points de taux d'activité. À ajuster avec le statut réel du salarié et votre masse salariale.</p></div>`;
    const qp = fond.querySelector("#rse-q");
    qp.oninput = () => { P.q = +qp.value; render(); };
    fond.querySelector("#rse-sit").onchange = (e) => {
      P.sit = e.target.value;
      P.allocM = e.target.value === "are" ? 1050 : e.target.value === "rsa" ? 650 : 0;
      render();
    };
    fond.querySelectorAll("[data-k]").forEach((el) => {
      el.oninput = () => { P[el.dataset.k] = +el.value || 0; render(); };
    });
    if (P.sit === undefined) P.sit = "are";
  }
  render();
}

