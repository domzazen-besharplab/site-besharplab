/* ===== Persistance du profil (localStorage, rien ne quitte l'ordinateur) ===== */
/* P15 : clé scindée par public. Page dissociée employeur (future app Be#5) →
   "be5-kaigo" ; page dissociée candidat (Be#3) → "be3-watari" ; hub
   index.html (mode switchable) → clé historique "be6-watari" inchangée.
   Migration silencieuse : si la clé du public est vide et que l'ancienne clé
   partagée existe, on la reprend une fois (les deux publics repartent des
   mêmes données, puis divergent). */
const CLE_STOCK_HISTO = "be6-watari";
const CLE_STOCK = MODE_IMPOSE === "employeur" ? "be5-kaigo"
  : MODE_IMPOSE === "candidat" ? "be3-watari"
  : CLE_STOCK_HISTO;
/* Nom affiché (interface et exports) : les deux publics signent « Recrutement »
   (diagnostic côté candidat, vivier côté employeur, même moteur partagé). */
const APP_NOM = "Emploi Local";
function sauverS() { try { localStorage.setItem(CLE_STOCK, JSON.stringify(S)); } catch (e) {} }
function chargerS() {
  try {
    if (localStorage.getItem(CLE_STOCK) === null && localStorage.getItem(CLE_STOCK_HISTO) !== null) {
      localStorage.setItem(CLE_STOCK, localStorage.getItem(CLE_STOCK_HISTO));
    }
    const d = JSON.parse(localStorage.getItem(CLE_STOCK) || "null");
    if (d && typeof d === "object") Object.assign(S, d);
  } catch (e) {}
}
function toutEffacer() {
  if (!confirm("Effacer votre profil " + APP_NOM + " et repartir de zéro ?")) return;
  try { localStorage.removeItem(CLE_STOCK); } catch (e) {}
  location.reload();
}

/* ===== Export / impression du diagnostic (PDF via « Enregistrer au format PDF ») ===== */
function libellePasserelle(cls) {
  if (cls === "direct") return "✓ immédiatement accessible";
  if (cls === "formation") return "🎓 formation courte < 6 mois";
  return "accès plus long";
}
function exportDiagnostic() {
  const emp = S.mode === "employeur";
  const an = emp ? analyseEmployeur() : analyseCandidat();
  if (!an || !an.topFiches || an.topFiches.length === 0 || (emp && S.requis.length === 0)) {
    alert("Rien à exporter : " + (emp ? "décrivez le poste ou choisissez un métier de référence." : "cochez au moins une compétence maîtrisée ou validez un métier."));
    return;
  }
  const vueSe = !emp && S.vueFractal === "se" && S.softs.length > 0;
  const vueFu = !emp && S.vueFractal === "fu" && S.softs.length > 0;
  const listes = emp ? an.topFiches : (vueFu ? an.topFus : vueSe ? an.topSofts : an.topFiches).slice(0, 5);
  const profil = emp
    ? "Poste recherché : " + (S.refFiche != null ? TITLES[S.refFiche] + " (" + CODES[S.refFiche] + ")" : "description libre") + " · " + S.requis.length + " exigence(s)" +
      (S.condEmp && S.condEmp.length ? " · Conditions du poste : " + S.condEmp.map((ci) => CONTRAINTES[ci].l).join(", ") : "") +
      (S.leviers && S.leviers.length ? " · Leviers retenus pour adapter le poste : " + S.leviers.map((li) => LEVIERS[li].t).join(", ") : "")
    : "Métiers retenus : " + (S.retenus.length ? S.retenus.map((j) => TITLES[j]).join(" · ") : "aucun") +
      " · Niveau : " + (S.niveau || "non renseigné") +
      (motivActive() ? " · Moteurs (grille motivationnelle, -2 repoussoir à +2 moteur) : " + GRILLE_MOTIV.map((a, ai) => ({ a, v: S.motiv[ai] })).filter((x) => x.v !== null && x.v !== undefined && x.v !== 0).map((x) => x.a.l + (x.v > 0 ? " +" + x.v : " " + x.v)).join(", ") : "") +
      (S.softs.length ? " · Savoirs-être : " + S.softs.map((i) => SOFTS[i].l).join(", ") : "") +
      (S.contraintes && S.contraintes.length ? " · Contraintes de travail évitées : " + S.contraintes.map((ci) => CONTRAINTES[ci].l).join(", ") + " (pondérées à la baisse dans le classement, jamais écartées)" : "") +
      (S.nonVoulus && S.nonVoulus.length ? " · Activités non souhaitées (métiers marqués ✗ fortement repoussés) : " + S.nonVoulus.map((ci) => NON_VOULUS[ci].l).join(", ") : "");
  const fichesHTML = listes.map((r) => {
    const dom = DOMAINES.find((x) => x.id === CODES[r.j][0]);
    let corps = "";
    if (emp) {
      const det = detailReq(r.j);
      if (det.acquises.length) corps += `<p class="pz-lig"><span class="pz-ok">✓ déjà acquises :</span> ${det.acquises.map((x) => esc(LABELS[x.r])).join(" · ")}</p>`;
      if (det.aFormer.length) corps += `<p class="pz-lig"><span class="pz-ok">${leviersRetenus().includes(4) ? "🎓 à monter par formation (levier retenu) :" : "↑ à faire monter :"}</span> ${det.aFormer.map((x) => esc(LABELS[x.r]) + " (" + Math.round(x.cov * 100) + " % couvert)").join(" · ")}</p>`;
    } else {
      const manq = manquantesC(r.j, an.uwC);
      if (r.sh && r.sh.length) corps += `<p class="pz-lig"><span class="pz-ok">✓ déjà acquises :</span> ${[...r.sh].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => esc(LABELS[x[0]])).join(" · ")}</p>`;
      if (manq.length) corps += `<p class="pz-lig"><span class="pz-ok">↑ à développer :</span> ${manq.map((x) => esc(x.label) + (x.principale ? " (cœur)" : "")).join(" · ")}</p>`;
      const ia = EXPO_IA[CODES[r.j]];
      if (ia !== undefined) corps += `<p class="pz-lig"><span class="pz-ok">🤖 exposition IA :</span> ${ia} % des tâches estimées automatisables à date (${esc(EXPO_IA_SRC)})</p>`;
      if (motivActive() && r.mot !== null && r.mot !== undefined) {
        const sig = signatureMotiv(r.j);
        const porteurs = GRILLE_MOTIV.map((a, ai) => ({ l: a.l, v: S.motiv[ai], s: sig[ai] })).filter((x) => (x.v === null || x.v === undefined || x.v === 0) ? false : Math.abs(x.v * x.s) >= 0.5).sort((a, b) => Math.abs(b.v * b.s) - Math.abs(a.v * a.s)).slice(0, 3).map((x) => x.l + (x.v > 0 ? " (moteur)" : " (friction)")).join(" · ");
        corps += `<p class="pz-lig"><span class="pz-ok">🌟 adhésion motivationnelle :</span> ${Math.round(r.mot * 100)} %${porteurs ? " · axes en jeu : " + porteurs : ""}</p>`;
      }
      corps += horizonsHTML(r, an);
    }
    const fx = F_FX[r.j] || [];
    if (fx.length) corps += `<p class="pz-lig"><span class="pz-ok">🎓 formations possibles :</span> ${fx.slice(0, 4).map((fi) => esc(FORMATIONS[fi])).join(" · ")}</p>`;
    const certs = certifsOf(r.j).slice(0, 6);
    if (certs.length) corps += `<p class="pz-lig"><span class="pz-ok">🏅 certifications France Compétences :</span> ${certs.map((c) => esc(c[1]) + (c[2] ? " (niveau " + c[2] + ")" : "") + (c[4] ? " · par expérience (VAE)" : "")).join(" · ")}</p>`;
    return `<div class="pz-bloc"><div class="pz-titre"><span class="pz-pct">${Math.round((emp ? r.score : (vueFu ? r.fus : vueSe ? r.se : r.score)) * 100)} %</span> · ${esc(TITLES[r.j])} <span style="color:#6b6b6b">(${CODES[r.j]}${dom ? " · " + esc(dom.nom) : ""})</span>${r.mob ? " · mobilité officielle" : ""}${emp ? "" : " · " + libellePasserelle(classerPasserelle(r, an))}</div>${corps}</div>`;
  }).join("");
  const z = document.createElement("div");
  z.id = "print-zone";
  z.innerHTML = `<h1>${APP_NOM} · ${emp ? "Diagnostic intersectoriel du besoin" : "Dossier d'orientation : passerelles à partir de votre profil"}</h1>
    <div class="pz-sous">${profil}</div>
    <h2>${emp ? "Vivier de métiers couvrant le besoin" : "Métiers préconisés, du plus proche au moins proche"}</h2>
    ${fichesHTML}
    ${emp ? "" : `<h2>Pour le·la conseiller·ère qui reçoit ce dossier</h2>
    <div class="pz-gris">Ce dossier, rempli en autonomie par la personne, prépare un premier rendez-vous productif : profils de compétences et motivationnels saisis, top 5 triangulé, horizons (immédiat / 6 mois / 12 mois) et certifications visées sont déjà posés. Restent à instruire ensemble : <b>financement de la formation</b> (CPF, France Travail, OPCO), <b>employabilité locale réelle</b> (offre et salaires), <b>mobilité géographique</b>, <b>appariement avec le marché</b>, et la validation du projet d'échelon supérieur. L'outil est une aide à l'orientation : la décision d'orientation et la prise en charge du dossier relèvent du conseiller. Les pastilles 🤖 exposition IA (étude ${esc(EXPO_IA_SRC)}) datent de la génération du dossier : à rapprocher des évolutions du métier.</div>`}
    <p class="pz-gris">${esc(new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }))} · Document généré par ${APP_NOM} (Be#apps) · % du profil couvert = recouvrement pondéré des savoir-faire (compétence rare plus discriminante, cœur de métier ×1,5) · Sources : open data ROME 4.0 + Formacode V14 + RNCP/RS France Compétences · Outil d'aide à la décision : pour un diagnostic complet, utiliser MétierScope et rapprochez-vous d'un conseiller spécialisé.</p>`;
  document.body.appendChild(z);
  const net = () => { z.remove(); window.removeEventListener("afterprint", net); };
  window.addEventListener("afterprint", net);
  window.print();
  setTimeout(net, 3000);
}

