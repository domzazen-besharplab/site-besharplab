/* ===== V2/V3 Be Parcours (déc. 2026) : tensions du territoire via Be#flair ===== */
/* Croise les passerelles du candidat avec les métiers réellement en tension
   sur l'Allier (endpoint /api/be4-tensions-top, cache serveur 24 h).
   V3 : au-delà du code ROME exact, rapprochement par mots-clés significatifs
   (libellé du métier en tension ↔ intitulé ROME), signalé « métier proche ».
   Échec silencieux : sans serveur, aucune pastille (rien n'est inventé). */
let TERRIT_TENSIONS = null;
let TERRIT_TENS_SET = null;
let TERRIT_TENS_TOK = null;
const _TENS_STOP = new Set(["metier", "metiers", "employeur", "employeurs", "salarie", "salaries", "terrain", "niveau", "haute", "haute1", "grande", "grand", "generale", "general", "premiere", "premier", "conduite", "entretien", "travail", "travaux"]);
function _tensionTokens(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !_TENS_STOP.has(w));
}
function chargerTensionsTerritoire() {
  fetch("/api/be4-tensions-top", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (!j || !Array.isArray(j.metiers)) return;
      const m = new Map();
      j.metiers.forEach((x) => { if (x && x.code_rome) m.set(String(x.code_rome).toUpperCase(), x); });
      TERRIT_TENSIONS = m;
      TERRIT_TENS_SET = j.metiers.filter((x) => x);
      const tok = new Map();
      TERRIT_TENS_SET.forEach((x, ix) => {
        _tensionTokens((x.metier || "") + " " + (x.mot_cle_annuaire || "")).forEach((t) => {
          if (!tok.has(t)) tok.set(t, []);
          if (!tok.get(t).includes(ix)) tok.get(t).push(ix);
        });
      });
      TERRIT_TENS_TOK = tok;
      if (S.mode === "candidat") renderDroite();
    })
    .catch(() => {});
}
/* Rapprochement approximatif : ≥ 2 mots-clés significatifs communs, ou
   1 mot-clé fort (≥ 7 lettres) partagé avec le métier en tension. */
function tensionApprox(j) {
  if (!TERRIT_TENS_SET || !TERRIT_TENS_TOK) return null;
  const toks = _tensionTokens(TITLES[j]);
  const score = new Map();
  toks.forEach((t) => { (TERRIT_TENS_TOK.get(t) || []).forEach((ix) => score.set(ix, (score.get(ix) || 0) + 1)); });
  let bi = -1, bs = 0;
  score.forEach((c, ix) => { if (c > bs) { bs = c; bi = ix; } });
  if (bi < 0) return null;
  const fort = toks.some((t) => t.length >= 7 && (TERRIT_TENS_TOK.get(t) || []).includes(bi));
  return (bs >= 2 || fort) ? TERRIT_TENS_SET[bi] : null;
}
function tensionTerritoire(j) {
  return (TERRIT_TENSIONS && TERRIT_TENSIONS.get(CODES[j])) || tensionApprox(j) || null;
}
function pillTensionTerritoire(j) {
  const t = tensionTerritoire(j);
  if (!t) return "";
  const ix = Math.round(+t.indice || 0);
  const exact = TERRIT_TENSIONS && TERRIT_TENSIONS.get(CODES[j]) === t;
  return exact
    ? `<span class="pill ok" title="Métier identifié en tension sur l'Allier par l'observatoire du marché caché (Be#flair), indice ${ix}/100 : les employeurs de ce métier recrutent, y compris hors offres publiques.">⚡ recrute dans l'Allier · ${ix}/100</span>`
    : `<span class="pill ok" title="Métier proche de « ${esc(String(t.metier || ""))} », identifié en tension sur l'Allier par l'observatoire du marché caché (Be#flair), indice ${ix}/100 : les employeurs de ce secteur recrutent, y compris hors offres publiques.">⚡ recrute (métier proche) · ${ix}/100</span>`;
}

function ficheCandidatHTML(r, an, vueFu, vueSe) {
  const dom = DOMAINES.find((x) => x.id === CODES[r.j][0]);
  const manq = manquantesC(r.j, an.uwC);
  const fx = F_FX[r.j] || [];
  return `<div class="fiche" id="pf-${r.j}" style="scroll-margin-top:70px">
          <div class="titre"><span class="pct">${Math.round((vueFu ? r.fus : vueSe ? (motivActive() ? scoreTriangule(r.score, r.mot) : r.se) : r.score) * 100)} %</span> ${titreFicheRome(r.j)} <span class="mono">${CODES[r.j]}</span> <span class="dom pill" style="background:${FAM_COUL[dom.fam]}22;color:${FAM_COUL[dom.fam]}">${dom.id} · ${esc(dom.nom)}</span>${r.mob ? '<span class="pill ok">mobilité officielle</span>' : ""}${pillPasserelle(classerPasserelle(r, an))}${pillTensionTerritoire(r.j)}${pillIA(r.j)}${typeof pillRefIA === "function" ? pillRefIA(CODES[r.j]) : ""}${pillMotiv(r.j)}${pillPreferences(r)}${pillNonVoulus(r)}</div>
          <div class="detail">
            ${r.sh.length ? `<div><b class="ok">✓ déjà acquises :</b> ${[...r.sh].sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => esc(LABELS[x[0]])).join(" · ")}</div>` : ""}
            ${manq.length ? `<div><b class="warn">↑ à développer :</b> ${manq.map((x) => esc(x.label) + (x.principale ? " (cœur)" : "")).join(" · ")}</div>` : ""}
            ${fx.length ? `<div><b class="info">🎓 formations possibles :</b> ${fx.slice(0, 4).map((fi) => esc(FORMATIONS[fi])).join(" · ")}</div>` : ""}
            ${certifsHTML(r.j, 4)}
            ${horizonsHTML(r, an)}
          </div>
        </div>`;
}
function renderDroite() {
  const d = $("colonne-droite");
  const emp = S.mode === "employeur";
  const an = emp ? analyseEmployeur() : analyseCandidat();
  if (!an || an.topFiches.length === 0 || (emp && S.requis.length === 0)) {
    d.innerHTML = `<div class="carte vide">${emp ? "Décrivez le poste ou choisissez un métier de référence pour lancer le diagnostic intersectoriel." : `Cochez au moins une compétence maîtrisée, ou : <div style="margin-top:10px"><button class="btn plein" id="btn-demo">▶ Charger le profil d'exemple (30 secondes pour comprendre)</button></div>`}</div>${methodeHTML()}`;
    const dm = $("btn-demo");
    if (dm) dm.addEventListener("click", modeDemo);
    return;
  }
  /* P20 : l'affichage des résultats est conditionné au remplissage de la
     tuile « Être contacté » (contrôle local, aucune donnée envoyée). */
  if (!emp && !contactValide()) {
    const c = S.contact || {};
    const manquants = [];
    if (!c.prenom) manquants.push("prénom");
    if (!c.nom) manquants.push("nom");
    if (!c.ville) manquants.push("ville");
    if (!c.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) manquants.push("e-mail valide");
    if (!c.tel || !/^(\+?\d[\d .-]{7,14}\d)$/.test(c.tel)) manquants.push("téléphone valide");
    if (!c.consentement) manquants.push("case de consentement");
    d.innerHTML = `<div class="carte">
      <h2>Votre diagnostic est prêt</h2>
      <p class="desc">Pour afficher vos résultats, complétez la tuile « Me faire accompagner » de votre profil (dernière tuile de la colonne de gauche) : nom, prénom, e-mail, téléphone, ville et case de consentement. C'est le moyen pour Be#apps de vous accompagner et de vous mettre en relation avec un conseiller qui prendra votre dossier en main.</p>
      ${manquants.length ? `<p class="note">Encore nécessaire : <b>${manquants.map(esc).join(" · ")}</b></p>` : `<p class="note">Merci : votre tuile est complète, vos résultats s'affichent.</p>`}
      <p class="note">Vos données restent sur votre ordinateur tant que vous ne cliquez pas « Autoriser Be#apps à me contacter » : rien n'est transmis sans cette action.</p>
      <button class="btn plein" id="btn-aller-contact" style="margin-top:8px">Aller à la tuile « Me faire accompagner »</button>
    </div>`;
    const ac = $("btn-aller-contact");
    if (ac) ac.addEventListener("click", () => { const t = $("carte-contact"); if (t) t.scrollIntoView({ behavior: "smooth", block: "center" }); });
    return;
  }
  const dd = domDetail(an);
  let statsHTML = "";
  if (emp) {
    statsHTML = `<div class="stats">
      <div class="stat"><b>${an.vivier}</b><span>métiers ≥ seuil</span></div>
      <div class="stat"><b>${an.nbDomaines}</b><span>domaines sectoriels</span></div>
      <div class="stat"><b>${S.requis.length}</b><span>exigences retenues</span></div>
      <label style="font-size:0.78rem">Seuil&nbsp;<select id="sel-seuil">${[30, 40, 50].map((x) => `<option value="${x}" ${S.seuil === x ? "selected" : ""}>${x} %</option>`).join("")}</select></label>
      <button class="btn" id="btn-raz-dom">${S.pickedDom ? "↩ Tous les domaines" : ""}</button>
    </div>`;
  } else {
    statsHTML = `<div class="stats">
      <div class="toggles" style="align-self:center">
        <button class="btn ${S.vueFractal === "sf" ? "actif" : ""}" id="vue-sf" title="Classement par recouvrement des savoir-faire">🛠️ Savoir-faire</button>
        <button class="btn ${S.vueFractal === "se" ? "actif" : ""}" id="vue-se" title="Classement par adhésion motivationnelle (grille de l'étape 4), à défaut par affinité de vos savoirs-être">🌟 Motivation</button>
        <button class="btn ${S.vueFractal === "fu" ? "actif" : ""}" id="vue-fu" title="Meilleures concordances entre savoir-faire et motivation (ou savoirs-être)">🔀 Fusion</button>
      </div>
      <div class="stat"><b>${an.domStats.reduce((a, x) => a + x.mob, 0)}</b><span>mobilités officielles accessibles</span></div>
      <div class="stat"><b>${[...an.uwC.keys()].length}</b><span>compétences maîtrisées pondérées</span></div>
      <button class="btn" id="btn-raz-dom">${S.pickedDom ? "↩ Tous les domaines" : ""}</button>
    </div>`;
  }
  const vueSe = !emp && S.vueFractal === "se" && (S.softs.length > 0 || motivActive());
  const vueFu = !emp && S.vueFractal === "fu" && (S.softs.length > 0 || motivActive());
  const listes = emp ? an.topFiches : (vueFu ? an.topFus : vueSe ? an.topSofts : an.topFiches).slice(0, 5);
  d.innerHTML = `
    <div class="carte">
      <h2>${emp ? "Diagnostic intersectoriel du besoin" : "Passerelles à partir de votre profil"}</h2>
      ${statsHTML}
      ${emp ? fractaleEmployeur(an) : (S.vueFractal === "se" && (S.softs.length || motivActive()) ? vueSavoirEtreHTML(an) : S.vueFractal === "fu" && (S.softs.length || motivActive()) && an.topFus && an.topFus.length ? vueFusionHTML(an) : fractaleCandidat(an, S.vueFractal))}
      <p class="note">${emp ? `Plus un métier couvre le besoin, plus sa bulle grossit et se rapproche de « Votre besoin » ; le trait s'épaissit avec les exigences déjà couvertes (points sur les 3 meilleurs viviers). Domaine le plus proche : <b>${dd ? esc(dd.nom) : ""}</b>. Le halo pulsant cerne le top 3, numéroté 1 · 2 · 3. Survolez ou cliquez une bulle ; molette = zoom, glisser = déplacer, ⟲ = vue initiale.` : `Basculez les vues : 🛠️ Savoir-faire (recouvrement de vos compétences), 🌟 Motivation (${motivActive() ? "classement triangulé compétences × motivation, barres ocre" : "affinité de vos savoirs-être déduits, classement en barres violettes"}) ou 🔀 Fusion : un nuage croisé où chaque point teal est placé selon vos deux scores (savoir-faire en abscisse, ${motivActive() ? "motivation" : "savoir-être"} en ordonnée), sa taille reflétant la concordance.${motivActive() ? ` Grille motivationnelle active : la vue 🌟 pondère chaque métier (65 % compétences, 35 % adhésion motivationnelle), un axe repoussoir ✗ écarte les métiers qui le portent.` : S.softs.length ? ` ${S.softs.length} savoir(s)-être déduit(s) de vos métiers.` : " Positionnez la grille de l'étape 4 (ou retenez des métiers à l'étape 2) pour activer les vues 🌟 et 🔀."} Domaine le plus proche : <b>${dd ? esc(dd.nom) : ""}</b>${dd ? ` · ${dd.mob} mobilités officielles` : ""}. ${(vueSe || vueFu) && !emp ? `Cliquez une ligne ou un point pour aller à la fiche du métier.` : `Cliquez une bulle pour aller à la fiche du métier dans la liste ci-dessous.`} Le halo pulsant cerne le top 3 de la vue active, numéroté 1 · 2 · 3. Survolez ou cliquez une bulle ; molette = zoom, glisser = déplacer, ⟲ = vue initiale.`}</p>
      <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="btn-plecran">⛶ Afficher en plein écran</button><button class="btn" id="btn-export">⬇ Exporter / imprimer</button></div>
    </div>
    ${emp ? "" : iaGlobaleHTML()}
    <div class="carte" style="margin-top:14px">
      <h2>${emp ? "Vivier de métiers couvrant le besoin (top 12)" : (vueFu ? `Meilleures concordances savoir-faire × ${motivActive() ? "motivation" : "savoir-être"} (top 5)` : vueSe ? (motivActive() ? "Métiers révélés par vos moteurs (top 5)" : "Métiers révélés par vos savoirs-être (top 5)") : (S.contraintes.length ? "Métiers les plus proches de votre profil, pondérés selon vos contraintes (top 5)" : "Métiers les plus proches de votre profil (top 5)"))}</h2>
      ${emp ? (S.condEmp.length ? `<p class="note">Conditions du poste déclarées (${S.condEmp.length}) : <b>${listes.filter((r) => !condPosteEcart(r.j).length).length}</b> métier(s) du vivier en sont habitués d'après le référentiel ROME ; les autres sont signalés ligne par ligne.</p>` : "") : `<p class="note">Au niveau « ${esc(S.niveau) || "non renseigné (référence Bac)"} » : <b>${listes.filter((r) => classerPasserelle(r, an) === "direct").length}</b> passerelle(s) immédiatement accessible(s) · <b>${listes.filter((r) => classerPasserelle(r, an) === "formation").length}</b> par formation courte (&lt; 6 mois) · le reste à accès plus long.${TERRIT_TENSIONS ? ` ⚡ <b>${listes.filter((r) => tensionTerritoire(r.j)).length}</b> métier(s) de cette liste recrutent actuellement dans l'Allier (observatoire Be#flair, rapprochement exact ou par métier proche) : priorité de démarche.` : ""}</p>`}
      ${emp && leviersRetenus().length ? `<p class="note" style="margin-top:6px">Leviers retenus à l'étape 4 (${leviersRetenus().length}) pris en compte dans les résultats : ${leviersRetenus().map((li) => LEVIERS[li].t).join(" · ")}${leviersRetenus().includes(4) ? " · une exigence couverte à au moins 60 % est jugée mobilisable après formation" : ""}${leviersRetenus().includes(2) ? " · la contrainte « télétravail impossible » est neutralisée" : ""}${leviersRetenus().includes(0) ? " · la contrainte « horaires fractionnés » est neutralisée" : ""}${leviersRetenus().includes(3) ? " · proposez une immersion PMSMP pour tester les profils" : ""}.</p>` : ""}
      ${listes.map((r) => {
        const dom = DOMAINES.find((x) => x.id === CODES[r.j][0]);
        if (emp) {
          const det = detailReq(r.j);
          const fx = F_FX[r.j] || [];
          return `<div class="fiche">
            <div class="titre"><span class="pct">${Math.round(r.score * 100)} %</span> ${titreFicheRome(r.j)} <span class="mono">${CODES[r.j]}</span> <span class="dom pill" style="background:${FAM_COUL[dom.fam]}22;color:${FAM_COUL[dom.fam]}">${dom.id} · ${esc(dom.nom)}</span></div>
            <div class="detail">
              ${det.acquises.length ? `<div><b class="ok">✓ déjà acquises :</b> ${det.acquises.map((x) => esc(LABELS[x.r])).join(" · ")}</div>` : ""}
              ${det.aFormer.length ? `<div><b class="${leviersRetenus().includes(4) ? "info" : "warn"}">${leviersRetenus().includes(4) ? "🎓 à monter par formation (levier « Formation interne & tutorat » retenu) :" : "↑ à faire monter :"}</b> ${det.aFormer.map((x) => esc(LABELS[x.r]) + " (" + Math.round(x.cov * 100) + " % couvert)").join(" · ")}</div>` : ""}
              ${S.condEmp.length ? (condPosteEcart(r.j).length ? `<div><b class="warn">⚠ conditions du poste inhabituelles pour ce métier :</b> ${condPosteEcart(r.j).map((ci) => esc(CONTRAINTES[ci].l)).join(" · ")} · à sécuriser en entretien</div>` : `<div><b class="ok">✓ conditions du poste habituelles pour ce métier</b> (d'après le référentiel ROME)</div>`) : ""}
              ${fx.length ? `<div><b class="info">🎓 formations possibles :</b> ${fx.slice(0, 4).map((fi) => esc(FORMATIONS[fi])).join(" · ")}</div>` : ""}
              ${certifsHTML(r.j, 4)}
            </div>
          </div>`;
        }
        const manq = manquantesC(r.j, an.uwC);
        const fx = F_FX[r.j] || [];
        return ficheCandidatHTML(r, an, vueFu, vueSe);
      }).join("")}
    </div>
    ${emp ? "" : apresHTML()}${methodeHTML()}`;
  activerZoomFractal(d);
  const sel = $("sel-seuil");
  if (sel) sel.addEventListener("change", () => { S.seuil = +sel.value; renderDroite(); });
  const raz = $("btn-raz-dom");
  if (raz) raz.addEventListener("click", () => { S.pickedDom = null; renderDroite(); });
  const pe = $("btn-plecran");
  if (pe) pe.addEventListener("click", modaleFractal);
  const ex = $("btn-export");
  if (ex) ex.addEventListener("click", exportDiagnostic);
  const vsf = $("vue-sf"), vse = $("vue-se"), vfu = $("vue-fu");
  if (vsf) vsf.addEventListener("click", () => { S.vueFractal = "sf"; renderDroite(); });
  if (vse) vse.addEventListener("click", () => { S.vueFractal = "se"; if (!S.softs.length && !motivActive()) alert("Positionnez d'abord la grille motivationnelle (étape 4) ou retenez un métier (étape 2) pour activer cette vue."); renderDroite(); });
  if (vfu) vfu.addEventListener("click", () => { S.vueFractal = "fu"; if (!S.softs.length && !motivActive()) alert("Positionnez d'abord la grille motivationnelle (étape 4) ou retenez un métier (étape 2) pour activer cette vue."); renderDroite(); });
  d.querySelectorAll("[data-dom]").forEach((el) => el.addEventListener("click", () => { S.pickedDom = el.dataset.dom; renderDroite(); }));
  d.querySelectorAll("[data-pf]").forEach((el) => el.addEventListener("click", () => {
    const cible = $("pf-" + el.dataset.pf);
    if (cible) cible.scrollIntoView({ behavior: "smooth", block: "center" });
  }));
}
function methodeHTML() {
  return `<div class="methode"><p><b>Méthode :</b> « % du profil couvert » = recouvrement pondéré entre les savoir-faire et le profil réel de chaque fiche ROME (compétence rare = plus discriminante, cœur de métier ×1,5 en mode candidat). En mode employeur, chaque exigence est mesurée par recouvrement de ses mots-clés discriminants. Source : open data ROME 4.0 + Formacode V14 (${esc(RAW.v)}) + <a href="https://www.data.gouv.fr/fr/datasets/repertoire-national-des-certifications-professionnelles-et-repertoire-specifique/" target="_blank" rel="noopener" title="Dernier export CSV France Compétences intégré : 07/12/2026 (dernier publié)">RNCP/RS France Compétences</a> (export open data du 07/12/2026). Pour un diagnostic complet, utiliser MétierScope et rapprochez-vous d'un conseiller spécialisé.</p></div>`;
}
function profilReference(j) {
  S.requis = [...F_S[j]];
  S.refFiche = j;
  S.pickedDom = null; setQ("");
  renderGauche(); renderDroite();
}
function validerMetier(i) {
  if (!S.retenus.includes(i)) {
    S.retenus.push(i);
  }
  if (S.mode === "employeur") profilReference(i);
  else { S.ficheIdx = i; S.off = []; S.pickedDom = null; if (!S.softs.length) preRemplirSofts(); }
  setQ(""); $("q").value = ""; $("dropdown").style.display = "none";
  renderAll();
}
function renderRetenus() {
  const zone = $("retenus-ligne");
  if (!zone) return;
  if (S.mode === "employeur") {
    zone.innerHTML = (S.retenus.length && S.refFiche != null)
      ? `<div class="chips" style="margin-top:6px"><span class="chip on" data-retire="${S.refFiche}">🎯 ${esc(TITLES[S.refFiche])} <b style="color:var(--accent)">×</b></span></div><span class="note">Métier de référence · × pour retirer</span> <button class="btn" id="btn-raz-profil" style="margin-left:8px" title="Effacer tout le poste et repartir de zéro">🗑 Tout effacer</button>`
      : `<span class="note" style="margin-top:4px">Aucun métier de référence : tapez un métier dans la recherche.</span> <button class="btn" id="btn-raz-profil" style="margin-left:8px" title="Effacer tout le poste et repartir de zéro">🗑 Tout effacer</button>`;
    zone.querySelectorAll("[data-retire]").forEach((el) => el.addEventListener("click", () => {
      S.refFiche = null; S.requis = []; S.detect = null; S.texte = ""; S.pickedDom = null;
      renderAll();
    }));
    if ($("btn-raz-profil")) $("btn-raz-profil").addEventListener("click", toutEffacer);
    return;
  }
  zone.innerHTML = S.retenus.length
    ? `<div class="chips" style="margin-top:6px">${S.retenus.map((j) => `<span class="chip on" data-retire="${j}">✓ ${esc(TITLES[j])} <b style="color:var(--accent)">×</b></span>`).join("")}</div><span class="note">Métiers retenus (${S.retenus.length}) · × pour retirer · votre profil cumule les 5 compétences clés de chacun</span> <button class="btn" id="btn-raz-profil" style="margin-left:8px" title="Effacer tout votre profil et repartir de zéro">🗑 Tout effacer</button>`
    : `<span class="note" style="margin-top:4px">Aucun métier retenu : tapez un métier dans la recherche puis cliquez-le (autant que nécessaire).</span> <button class="btn" id="btn-raz-profil" style="margin-left:8px" title="Effacer tout votre profil et repartir de zéro">🗑 Tout effacer</button>`;
  if ($("btn-raz-profil")) $("btn-raz-profil").addEventListener("click", toutEffacer);
  zone.querySelectorAll("[data-retire]").forEach((el) => el.addEventListener("click", () => {
    S.retenus = S.retenus.filter((x) => x !== +el.dataset.retire);
    renderAll();
  }));
}
function renderAll() { renderSousTitre(); renderGauche(); renderDroite(); renderRetenus(); sauverS(); }

