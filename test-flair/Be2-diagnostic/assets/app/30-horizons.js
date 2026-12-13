/* ===== Pistes de projection : trois horizons par métier cible (P19) =====
   Règle de lisibilité : chaque horizon tient en une phrase et un chiffre
   (durée, certification, niveau). Les 3 horizons sont visibles sans cliquer. */
function horizonsHTML(r, an) {
  if (!an || !an.uwC) return "";
  const cls = classerPasserelle(r, an);
  const acquises = r.sh && r.sh.length ? [...r.sh].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => esc(LABELS[x[0]])) : [];
  const manq = manquantesC(r.j, an.uwC).slice(0, 2);
  const cert = certifsOf(r.j).find((c) => c[4] && c[2] && c[2] <= nivMaxCert());
  let lig = [];
  /* 1. Immédiat (0-3 mois) */
  if (cls === "direct") {
    lig.push(`<b>⏱️ dès maintenant (0-3 mois) :</b> passerelle immédiatement accessible${acquises.length ? ` · à mettre en avant : ${acquises.join(" · ")}` : ""}`);
  } else if (r.mob) {
    lig.push(`<b>⏱️ dès maintenant (0-3 mois) :</b> mobilité officielle ROME ★ depuis votre métier : explorée en entretien, sans formation préalable`);
  } else {
    lig.push(`<b>⏱️ dès maintenant (0-3 mois) :</b> accès direct non confirmé à votre niveau : voir les deux horizons suivants`);
  }
  /* 2. Formation courte (≈ 6 mois) */
  if (manq.length) {
    lig.push(`<b>🎓 à 6 mois :</b> ${manq.length} compétence(s) à monter (${manq.map((x) => esc(x.label) + (x.principale ? " (cœur)" : "")).join(" · ")})${cert ? ` · certification « ${esc(cert[1])} » (niv. ${cert[2]}) accessible par la VAE` : (F_FX[r.j] || []).length ? ` · formation courte repérée (Formacode V14)` : ""}`);
  } else {
    lig.push(`<b>🎓 à 6 mois :</b> aucune compétence cœur manquante d'après votre profil : consolidation possible par formation courte`);
  }
  /* 3. Projection (≈ 12 mois) : 1 à 2 métiers d'échelon supérieur */
  const ev = evolTop(r.j, an, 2);
  if (ev.length) {
    lig.push(`<b>📈 à 12 mois :</b> peut mener vers ${ev.map((o) => {
      const t = titreFicheRome(o.x);
      const ia = EXPO_IA[CODES[o.x]];
      return `${t} <span class="pill" style="background:var(--chip);color:var(--muted)" title="Certification de niveau supérieur${ia !== undefined ? ` · exposition IA : ${ia} %` : ""}">niv. ${o.nx}${ia !== undefined ? ` · 🤖 ${ia} %` : ""}</span>`;
    }).join(" ou ")}`);
  } else {
    lig.push(`<b>📈 à 12 mois :</b> pas d'échelon supérieur identifié par les mobilités ROME : à instruire avec un conseiller`);
  }
  return `<div style="margin-top:6px;padding:8px 10px;background:var(--chip);border-radius:8px"><b class="info" style="display:block;margin-bottom:3px">Et concrètement ?</b>${lig.map((x) => `<div style="font-size:0.78rem;line-height:1.45">${x}</div>`).join("")}<div style="font-size:0.68rem;color:var(--muted);margin-top:3px">indicatif, hors financement et employabilité locale : à instruire avec un conseiller (voir « Et après ? » ci-dessous)</div></div>`;
}

/* ===== Écran « Et après ? » : l'outil prépare une projection, l'orientation reste au conseiller ===== */
function apresHTML() {
  return `<div class="carte" style="margin-top:14px">
    <h2>Et après ?</h2>
    <p class="desc">Cet outil construit un <b>début de parcours</b> : il ne remplace ni un bilan de compétences ni un accompagnement. Vos résultats restent sur votre ordinateur. Le réflexe : <b>exportez le dossier ci-dessus (« ⬇ Exporter / imprimer ») et remettez-le à votre premier rendez-vous</b> avec un conseiller, qui prendra le dossier en main.</p>
    <div class="chips">
      <span class="pill ok">Demandeur d'emploi : France Travail (ex-Pôle emploi), Mission locale si moins de 26 ans</span>
      <span class="pill ok">Salarié en poste : Congé individuel de formation (CIF/CPF), CIBC et bilans habilités</span>
      <span class="pill ok">Projet de création-reprise : CCI, CMA, adie, burota</span>
    </div>
    <p class="note">Questions ouvertes que l'outil ne tranche pas et que votre conseiller instruiront : financement de la formation (CPF, France Travail, OPCO), employabilité locale réelle (offre, salaires), mobilité géographique, appariement avec le marché. Sources de ce diagnostic : open data ROME 4.0, Formacode V14, RNCP/RS France Compétences (export du 07/12/2026), étude d'exposition IA Microsoft Research (déc. 2026).</p>
  </div>`;
}
