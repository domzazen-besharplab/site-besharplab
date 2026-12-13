/* ===== Modale : vs Poste actuel (gain / perte de revenus du candidat) ===== */
/* Fourchettes de salaire NET mensuel indicatives par domaine d'activité ROME,
   ordre de grandeur marché du travail français hors agglomération (débutant -> confirmé).
   Estimation d'aide à la décision : à confronter à la fiche métier MétierScope et à la
   convention collective de l'employeur visé. */
const SAL_DOM = { A:[1450,1750,2100], B:[1500,1850,2350], C:[1850,2250,3200], D:[1550,1900,2600], E:[1700,2100,2900], F:[1700,2050,2700], G:[1500,1750,2150], H:[1750,2050,2600], I:[1700,2000,2450], J:[1800,2250,3000], K:[1500,1750,2150], L:[1500,1800,2250], M:[1750,2100,2800], N:[1650,1950,2500] };
function modaleVsSalaire() {
  const an = analyseCandidat();
  if (!an || !an.topFiches.length) { alert("Sélectionnez d'abord au moins un métier dans votre profil pour obtenir vos passerelles."); return; }
  const actifs = ((S.vueFractal === "fu" && S.softs.length && an.topFus) ? an.topFus : (S.vueFractal === "se" && S.softs.length && an.topSofts) ? an.topSofts : an.topFiches);
  const top10 = actifs.slice(0, 10);
  const scoreR = (r) => (r && (S.vueFractal === "fu" ? r.fus : S.vueFractal === "se" ? r.se : r.score) != null) ? Math.round((S.vueFractal === "fu" ? r.fus : S.vueFractal === "se" ? r.se : r.score) * 100) + " %" : "";
  let picks = top10.slice(0, 3).map((r) => ({ j: r.j }));
  const estPicket = (j) => picks.some((p) => p.j === j);
  const fond = document.createElement("div");
  fond.className = "modal-fond";
  fond.innerHTML = `<div class="modal"><div class="tete"><div><h2>💰 Combien allez-vous gagner ?</h2><div class="sous">D'abord votre métier actuel, puis votre rémunération : face au salaire habituel de vos métiers cibles (montants nets mensuels, plein temps). Par défaut le top 3 ; choisissez dans le top 10 ou cherchez n'importe quel métier du répertoire ROME.</div></div><button class="fermer">×</button></div><div class="corps deux"><div id="vs-params"></div><div id="vs-resultats"></div></div></div>`;
  document.body.appendChild(fond);
  fond.querySelector(".fermer").onclick = () => fond.remove();
  fond.addEventListener("click", (e) => { if (e.target === fond) fond.remove(); });
  let net = S.netActuel || "";
  let metierActuel = S.metierActuel || "";
  const fmt = (n) => (n < 0 ? "−" : "+") + Math.round(Math.abs(n)).toLocaleString("fr-FR") + " €";
  const pct = (n) => (n < 0 ? "−" : "+") + Math.round(Math.abs(n) * 100) + " %";
  /* P28 : le métier actuel est demandé AVANT la rémunération : la
     reconnaissance ROME situe aussitôt sa fourchette habituelle. */
  const trouveRome = (q) => {
    const s = (q || "").trim().toLowerCase();
    if (s.length < 2) return null;
    for (let k = 0; k < TITLES.length; k++) if (String(TITLES[k]).toLowerCase().indexOf(s) >= 0) return k;
    return null;
  };
  function infoMetier() {
    const zone = fond.querySelector("#vs-metier-info");
    if (!zone) return;
    const j = trouveRome(metierActuel);
    if (j == null) {
      zone.innerHTML = `<p class="note">Tapez votre métier actuel : sa fourchette habituelle s'affiche et sert de point de comparaison.</p>`;
      return;
    }
    const d = DOMAINES.find((x) => x.id === CODES[j][0]);
    const s = SAL_DOM[CODES[j][0]] || [1600, 1900, 2300];
    zone.innerHTML = `<p class="note">Reconnu : <b>${esc(TITLES[j])}</b> <span class="mono">${CODES[j]}</span> (${d ? esc(d.nom) : ""}) · fourchette habituelle : <b>${s[0].toLocaleString("fr-FR")} € à ${s[2].toLocaleString("fr-FR")} €</b> net/mois · souvent observé : <b>${s[1].toLocaleString("fr-FR")} €</b>.</p>`;
  }
  function renderParams() {
    fond.querySelector("#vs-params").innerHTML = `
      <h3>Votre situation actuelle</h3>
      <label class="lig-param">Votre métier actuel
        <input id="vs-metier" type="search" autocomplete="off" value="${esc(metierActuel)}" placeholder="ex : serveur, chauffeur-livreur, secrétaire…" style="flex:1;text-align:left;font-size:0.9rem">
      </label>
      <div id="vs-metier-info"></div>
      <label class="lig-param" style="cursor:pointer;margin-top:8px">Salaire net mensuel actuel (€)
        <input id="vs-net" type="number" inputmode="decimal" pattern="[0-9]*" autocomplete="off" min="0" max="15000" step="10" value="${net}" placeholder="ex. 1850" style="width:120px;text-align:right;font-size:1.05rem"> € / mois net
      </label>
      <p class="note">Entrez ensuite votre salaire net mensuel actuel, primes comprises, pour un temps plein. Le calcul se met à jour à la saisie.</p>
      <h3 style="margin-top:12px">Métiers à comparer</h3>
      <label class="lig-param">Ajouter depuis votre top 10
        <select id="vs-pick" style="flex:1;text-align:left;font-size:0.78rem"><option value="">— choisir un métier —</option>${top10.map((r) => `<option value="${r.j}">${esc(TITLES[r.j])} (${CODES[r.j]})${estPicket(r.j) ? " · déjà comparé" : ""}</option>`).join("")}</select>
      </label>
      <label class="lig-param">Chercher un métier du ROME
        <input id="vs-rome" type="search" autocomplete="off" placeholder="Tapez un métier (ex : soudeur, aide-soignant…)" style="flex:1;text-align:left;font-size:0.78rem">
      </label>
      <div id="vs-sugg" style="position:relative"></div>
      <p class="note" style="margin-top:8px"><b>Comment lire :</b> la fourchette va du salaire d'entrée (débutant) au salaire confirmé du domaine, en net mensuel temps plein. Le « souvent observé » est le milieu de fourchette. Les montants sont des <b>estimations indicatives</b> par domaine d'activité : le salaire réel dépend de l'entreprise, de la convention collective et de l'expérience. Confrontez-les à la fiche métier MétierScope (France Travail) ouverte depuis chaque titre.</p>`;
    brancherParams();
  }
  function renderRes() {
    const n = +net || 0;
    fond.querySelector("#vs-resultats").innerHTML = `
      <h3>Gain ou perte par métier cible (${picks.length})</h3>
      ${!picks.length ? `<p class="note">Aucun métier sélectionné : ajoutez-en depuis votre top 10 ou par recherche ROME (à gauche).</p>` : ""}
      ${picks.map((p, i) => {
        const d = DOMAINES.find((x) => x.id === CODES[p.j][0]);
        const base = actifs.find((r) => r.j === p.j);
        const sc = scoreR(base);
        const s = SAL_DOM[d ? d.id : "K"] || [1600, 1900, 2300];
        const lo = s[0], mid = s[1], hi = s[2];
        const dLo = lo - n, dMid = mid - n, dHi = hi - n;
        const fiche = (x) => n ? `<span class="pill ${x > 0 ? "ok" : ""}" style="${x > 0 ? "" : "background:var(--chip);color:var(--muted)"}">${fmt(x)} / mois</span>` : "";
        return `<div class="fiche">
          <div class="titre">${sc ? `<span class="pct">${sc}</span>` : `<span class="pct" style="background:var(--chip);color:var(--muted)">ROME</span>`} ${titreFicheRome(p.j)} <span class="dom pill" style="background:rgba(0,0,0,.05);color:var(--muted)">${d ? esc(d.nom) : ""}</span> <button class="fermer" title="Retirer ce métier de la comparaison" style="margin-left:auto;padding:0 6px;color:var(--muted)">×</button></div>
          <div class="detail">
            <div><b>Fourchette salaire net :</b> ${lo.toLocaleString("fr-FR")} € à ${hi.toLocaleString("fr-FR")} € / mois · souvent observé : <b>${mid.toLocaleString("fr-FR")} €</b> (soit ${(mid * 12).toLocaleString("fr-FR")} € / an)</div>
            ${n ? `<div style="margin-top:4px"><b>vs votre actuel${metierActuel.trim() ? " (" + esc(metierActuel.trim()) + " · " : " ("}${n.toLocaleString("fr-FR")} €) :</b> ${fiche(dLo)} à ${fiche(dHi)} par mois ${dMid !== 0 ? `· à fourchette médiane : ${fmt(dMid)} (${pct(dMid / n)})` : ""} · sur un an : ${fmt(dLo * 12)} à ${fmt(dHi * 12)}</div>
            ${dHi < 0 ? `<div class="detail" style="margin-top:4px"><span class="pill" style="background:var(--chip);color:var(--muted)">perte probable de revenu à l'entrée dans le métier</span></div>` : dLo > 0 ? `<div class="detail" style="margin-top:4px"><span class="pill ok">gain de revenu sur toute la fourchette</span></div>` : `<div class="detail" style="margin-top:4px"><span class="pill" style="background:var(--chip);color:var(--muted)">perte possible au départ, gain possible ensuite</span></div>`}` : `<p class="note" style="margin-top:4px">Saisissez votre salaire actuel à gauche pour afficher le gain ou la perte.</p>`}
          </div>
        </div>`;
      }).join("")}
      <p class="note" style="margin-top:8px">Estimations indicatives par domaine d'activité (ROME), net mensuel temps plein, hors agglomération parisienne. Aide à la décision : un écart de salaire peut être compensé par la convention collective, les primes, l'ancienneté, un temps partiel choisi ou une évolution rapide ; validez toujours avec la fiche métier et l'employeur visé.</p>`;
    fond.querySelectorAll("#vs-resultats .fiche .fermer").forEach((b, i) => { b.onclick = () => { picks.splice(i, 1); renderParams(); renderRes(); }; });
  }
  /* branchement du panneau de saisie : le champ salaire n'est jamais recréé pendant la frappe */
  function brancherParams() {
    const met = fond.querySelector("#vs-metier");
    if (met) met.oninput = () => { metierActuel = met.value; S.metierActuel = met.value; infoMetier(); renderRes(); };
    const inp = fond.querySelector("#vs-net");
    inp.oninput = () => { net = inp.value; S.netActuel = +inp.value || 0; renderRes(); };
    inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } };
    const pickSel = fond.querySelector("#vs-pick");
    pickSel.onchange = () => { const j = +pickSel.value; if (!isNaN(j) && !estPicket(j)) { picks.push({ j }); renderParams(); renderRes(); } pickSel.value = ""; };
    const rom = fond.querySelector("#vs-rome");
    const sugg = fond.querySelector("#vs-sugg");
    const suggerer = () => {
      const q = rom.value.trim().toLowerCase();
      if (q.length < 2) { sugg.innerHTML = ""; return; }
      const hits = [];
      for (let k = 0; k < TITLES.length && hits.length < 8; k++) if (String(TITLES[k]).toLowerCase().indexOf(q) >= 0) hits.push(k);
      sugg.innerHTML = hits.length ? `<div class="dropdown" style="display:block;position:absolute;right:0;left:0;max-height:220px;overflow:auto">${hits.map((k) => `<button data-j="${k}" style="display:block;width:100%;text-align:left;padding:6px 10px;font-size:0.78rem">${esc(TITLES[k])} <span class="mono">${CODES[k]}</span>${estPicket(k) ? " · déjà comparé" : ""}</button>`).join("")}</div>` : `<p class="note">Aucun métier ROME ne correspond à « ${esc(rom.value)} ».</p>`;
      sugg.querySelectorAll("button[data-j]").forEach((b) => { b.onclick = () => { const j = +b.dataset.j; if (!estPicket(j)) picks.push({ j }); rom.value = ""; sugg.innerHTML = ""; renderParams(); renderRes(); }; });
    };
    rom.oninput = suggerer;
    rom.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); suggerer(); const b = sugg.querySelector("button[data-j]"); if (b) b.click(); } };
  }
  function render() { renderParams(); infoMetier(); renderRes(); }
  renderParams(); infoMetier(); renderRes();
  /* saisie directe : le métier actuel est demandé en premier, curseur prêt */
  const m0 = fond.querySelector("#vs-metier");
  if (m0) { m0.focus(); try { m0.setSelectionRange(String(m0.value).length, String(m0.value).length); } catch (e) {} }
  const i0 = fond.querySelector("#vs-net");
  if (i0) { i0.focus(); try { i0.setSelectionRange(String(i0.value).length, String(i0.value).length); } catch (e) {} }
}

