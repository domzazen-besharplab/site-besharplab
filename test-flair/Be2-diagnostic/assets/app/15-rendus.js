/* ===== Note de synthèse des leviers retenus (section 4 employeur) ===== */
function noteLeviers() {
  if (!S.leviers || !S.leviers.length) return "Facultatif : cochez les leviers que vous retenez pour adapter le poste ; ils seront rappelés dans l'export du diagnostic.";
  return S.leviers.length + " levier(s) retenu(s) : " + S.leviers.map((li) => LEVIERS[li].t).join(" · ") + " · rappelés dans l'export du diagnostic.";
}

/* ===== Rendus ===== */
function renderSousTitre() {
  const stats = `${NF} fiches métiers · ${RAW.K} savoir-faire réels · ${SOFTS.length} savoirs-être réels · modules de formation Formacode V14`;
  const base = `${stats} · ${RAW.v}`;
  if (S.mode === "candidat") {
    $("sous-titre").innerHTML =
      `Be Parcours · reconversion : partez de votre métier, explorez les métiers proches par compétences, avec les liens vers MétierScope.<br>` +
      `${stats}<br>` +
      `${RAW.v}`;
  } else {
    $("sous-titre").textContent = base;
  }
}
function renderDropdown() {
  const dd = $("dropdown"), res = rechercheResultats();
  if (res.length === 0) { dd.style.display = "none"; return; }
  dd.style.display = "block";
  /* P22 : résultats des métiers sur toute la largeur de la fenêtre,
     ancrés sous le champ de recherche (position fixe indépendante du
     conteneur d'en-tête, qui reste étroit). */
  const champ = $("q");
  if (champ && champ.tagName === "INPUT") {
    const r = champ.getBoundingClientRect();
    dd.style.position = "fixed";
    dd.style.left = "12px";
    dd.style.right = "12px";
    dd.style.width = "auto";
    dd.style.top = (r.bottom + 6) + "px";
    dd.style.maxHeight = "60vh";
  }
  dd.innerHTML = res.map((i) => `<button data-i="${i}"><span class="mono">${CODES[i]}</span>${esc(TITLES[i])}</button>`).join("");
}
function chipsRequis() {
  if (S.refFiche != null) {
    return `<p class="desc">Exigences = profil complet du métier de référence <b>${esc(TITLES[S.refFiche])}</b> (${CODES[S.refFiche]}). Décochez les compétences de confort pour élargir le vivier.</p>`;
  }
  return "";
}
function renderGauche() {
  const g = $("colonne-gauche");
  if (S.mode === "employeur") {
    const sug = suggestionsRef();
    const trans = transverses();
    g.innerHTML = `
      <div class="carte">
        <h2><span class="num-etape">1 ·</span> Décrire le poste à pourvoir</h2>
        <p class="desc">Collez l'offre ou décrivez le poste : l'analyse locale détecte les savoir-faire requis dans le référentiel ROME. Vous pouvez aussi chercher un métier de référence en haut de page.</p>
        <textarea id="texte-offre" placeholder="Ex. : nous recherchons une personne pour l'accueil et le conseil client, gestion des stocks, encaissement, mise en rayon, respect des règles d'hygiène et sécurité…">${esc(S.texte)}</textarea>
        <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn plein" id="btn-analyser">🔍 Analyser la description</button>
          ${S.detect != null && S.detect.length ? `<span class="note" style="align-self:center">${S.detect.length} savoir-faire détectés</span>` : ""}
        </div>
        ${sug.length ? `<p class="desc" style="margin-top:10px">Métiers de référence suggérés par la description :</p><div class="chips">${sug.map((x) => `<span class="chip add" data-ref="${x.j}">🎯 ${esc(TITLES[x.j])} <span class="poids">${Math.round(x.score * 100)} %</span></span>`).join("")}</div>` : ""}
        <p class="desc" style="margin-top:12px">Savoirs-être recherchés en priorité :</p>
        <div class="chips">
          ${SOFTS.map((s, i) => `<span class="chip soft ${S.softsEmp.includes(i) ? "on" : "add"}" data-softemp="${i}">${S.softsEmp.includes(i) ? "✓" : "＋"} ${esc(s.l)}</span>`).join("")}
        </div>
        ${S.softsEmp.length ? `<p class="note">${S.softsEmp.length} savoir(s)-être prioritaire(s) : les métiers des secteurs ${[...new Set(S.softsEmp.map((i) => SOFTS[i].dom).flat())].join(" · ")} sont valorisés dans le vivier.</p>` : ""}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">2 ·</span> Conditions de travail du poste (facultatif)</h2>
        <p class="desc">Cochez ce que le poste à pourvoir implique réellement : le vivier signalera, pour chaque métier, les candidats issus de métiers déjà habitués à ces conditions (moins de risque de décrochage) et les conditions inhabituelles à sécuriser en entretien. Détection heuristique d'après le référentiel ROME.</p>
        <div class="chips">
          ${CONTRAINTES.map((c, ci) => `<span class="chip ${S.condEmp.includes(ci) ? "on" : "add"}" data-ce="${ci}">${S.condEmp.includes(ci) ? "✓" : "＋"} ${esc(c.l)}</span>`).join("")}
        </div>
        ${S.condEmp.length ? `<p class="note">${S.condEmp.length} condition(s) déclarée(s) : le vivier distingue les métiers habitués (${esc(S.condEmp.map((ci) => CONTRAINTES[ci].l).slice(0, 3).join(" · "))}${S.condEmp.length > 3 ? "…" : ""}).</p>` : `<p class="note">Facultatif : sans sélection, le vivier n'affiche pas d'analyse de conditions de travail.</p>`}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">3 ·</span> S'accorder sur les compétences requises</h2>
        ${chipsRequis()}
        ${S.requis.length ? `<div class="chips">${S.requis.map((i) => `<span class="chip ${S.refFiche != null && F_P[S.refFiche][F_S[S.refFiche].indexOf(i)] === "1" ? "coeur" : ""} on" data-req="${i}">✓ ${esc(LABELS[i])} <span class="poids">×${SW[i]}</span></span>`).join("")}</div><p class="note">Cliquez une compétence pour la retirer du besoin (levier d'élargissement du vivier). ★ = cœur de métier.</p>` : `<p class="note">Aucune exigence pour l'instant : analysez une description ou choisissez un métier de référence.</p>`}
        ${S.requis.length ? `<p class="desc" style="margin-top:10px">Ajouter des compétences transverses peu fréquentes :</p><div class="chips">${trans.map((i) => `<span class="chip add" data-req="${i}">＋ ${esc(LABELS[i])}</span>`).join("")}</div>` : ""}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">4 ·</span> Adapter le poste pour élargir le recrutement</h2>
        <p class="desc">Cochez ce que vous êtes prêt à adapter pour recruter : chaque levier retenu agit directement sur le vivier ci-contre (élargissement, contraintes neutralisées, seuil de formation). Cliquez un titre pour déplier son bénéfice employeur. Chiffrez l'argument avec « 💰 vs Poste vacant » en haut de page.</p>
        ${LEVIERS.map((l, li) => `<details class="levier"><summary><input type="checkbox" data-lev="${li}" ${S.leviers.includes(li) ? "checked" : ""} title="Retenir ce levier"><span class="tl">${l.t}</span></summary><p>${l.d}</p></details>`).join("")}
        <p class="note" id="note-leviers" style="margin-top:8px">${esc(noteLeviers())}</p>
      </div>`;
    const ta = $("texte-offre");
    ta.addEventListener("input", () => { S.texte = ta.value; });
    $("btn-analyser").addEventListener("click", () => {
      S.detect = analyserTexte(S.texte);
      S.requis = S.detect.map((d) => d.i);
      S.refFiche = null; S.pickedDom = null;
      renderGauche(); renderDroite();
    });
    g.querySelectorAll("[data-req]").forEach((el) => el.addEventListener("click", () => {
      const i = +el.dataset.req;
      S.requis = S.requis.includes(i) ? S.requis.filter((x) => x !== i) : [...S.requis, i];
      if (S.refFiche != null && !S.requis.length) S.refFiche = null;
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-ce]").forEach((el) => el.addEventListener("click", () => {
      const ci = +el.dataset.ce;
      S.condEmp = S.condEmp.includes(ci) ? S.condEmp.filter((x) => x !== ci) : [...S.condEmp, ci];
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-ref]").forEach((el) => el.addEventListener("click", () => {
      profilReference(+el.dataset.ref);
    }));
    g.querySelectorAll("[data-softemp]").forEach((el) => el.addEventListener("click", () => {
      const i = +el.dataset.softemp;
      S.softsEmp = S.softsEmp.includes(i) ? S.softsEmp.filter((x) => x !== i) : [...S.softsEmp, i];
      renderGauche(); renderDroite();
    }));
    /* ouverture explicite des leviers (section 4) : ne repose pas sur l'activation native du summary */
    g.querySelectorAll("details.levier > summary").forEach((el) => el.addEventListener("click", (e) => {
      if (e.target.closest("input")) return;
      e.preventDefault();
      const dt = el.parentElement;
      if (dt && dt.tagName === "DETAILS") dt.open = !dt.open;
    }));
    /* cases à cocher des leviers retenus (section 4) */
    g.querySelectorAll("[data-lev]").forEach((el) => el.addEventListener("click", (e) => {
      e.stopPropagation();
      const li = +el.dataset.lev;
      S.leviers = S.leviers.includes(li) ? S.leviers.filter((x) => x !== li) : [...S.leviers, li];
      const nt = $("note-leviers");
      if (nt) nt.textContent = noteLeviers();
      sauverS();
    }));
  } else {
    const sF = F_S[S.ficheIdx] || [], pF = F_P[S.ficheIdx] || "";
    preRemplirTransverses();
    const sFCoeur = sF.map((sIdx, k) => ({ sIdx, k, c: pF[k] === "1" })).sort((a, b) => (b.c - a.c) || SW[b.sIdx] - SW[a.sIdx]);
    const an = analyseCandidat();
    const trans = transverses();
    const sugC = suggestionsCandidat();
    const detSofts = detectSofts();
    g.innerHTML = `
      <div class="carte">
        <h2><span class="num-etape">1 ·</span> Ce que je suis</h2>
        <p class="desc">Racontez ce que vous avez fait : l'analyse reconnaît automatiquement les savoir-faire du référentiel ROME, les ajoute à votre profil et propose les métiers les plus probables. Cliquez une compétence détectée pour l'écarter.</p>
        <textarea id="texte-comp" placeholder="Racontez ce que vous avez fait : vos missions, vos habitudes de travail, ce que vous savez faire…">${esc(S.texteC)}</textarea>
        <p class="desc" style="margin-top:10px">Vos loisirs, sports, engagements associatifs, projets personnels : pratiqués sérieusement, ils révèlent des compétences professionnelles réelles (ex. « trésorerie d'un club, budget 40 000 € », « montage vidéo pour une chaîne YouTube », « rénovation complète d'un appartement ») et nourrissent aussi vos savoirs-être. Certaines certifications RNCP/RS sont accessibles par expérience (VAE), sans diplôme préalable.</p>
        <textarea id="texte-loisirs" placeholder="Ex. : trésorerie d'une association sportive (budget annuel 40 000 €), photographie animalière publiée en ligne, rénovation de deux logements, arbitrage jeunes le week-end…" style="min-height:70px">${esc(S.texteL)}</textarea>
        ${S.detC.length ? `<p class="note" style="margin-top:8px">${S.detC.length} compétence(s) ajoutée(s) automatiquement à votre profil.</p>` : ""}
        ${S.detectC ? (S.detectC.length ? `<div class="chips" style="margin-top:8px">${S.detectC.map((d) => `<span class="chip ${S.detC.includes(d.i) ? "on" : "add"}" data-detc="${d.i}">${S.detC.includes(d.i) ? "✓" : "＋"} ${esc(LABELS[d.i])} <span class="poids">×${SW[d.i]}</span></span>`).join("")}</div>` : `<p class="note" style="margin-top:8px">Aucun savoir-faire reconnu : essayez des verbes d'action (gérer, diagnostiquer, accueillir, contrôler…).</p>`) : ""}
        ${sugC.length ? `<p class="desc" style="margin-top:10px">Métier(s) identifié(s) par l'analyse de votre parcours :</p><div class="chips">${sugC.map((x) => `<span class="chip ${S.retenus.includes(x.j) ? "on" : "add"}" data-valide="${x.j}">🎯 ${esc(TITLES[x.j])} <span class="poids">${Math.round(x.score * 100)} %</span>${S.retenus.includes(x.j) ? " ✓ retenu" : " · Valider ✓"}</span>`).join("")}</div>` : ""}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">2 ·</span> Ce que je sais faire</h2>
        ${(() => {
          /* P26 : la tuile ne s'appuie plus sur le dernier métier retenu et n'en
             mentionne aucun : elle montre l'analyse des compétences fortes,
             union des compétences clés du parcours et des savoir-faire
             détectés automatiquement à l'étape 1. */
          const prof = new Map();
          S.retenus.forEach((f) => clesFiche(f).forEach((sIdx) => { if (!prof.has(sIdx)) prof.set(sIdx, SW[sIdx]); }));
          S.detC.forEach((sIdx) => { if (!prof.has(sIdx)) prof.set(sIdx, SW[sIdx]); });
          const items = [...prof.entries()].map(([sIdx, w]) => ({ sIdx, w })).sort((a, b) => (b.w - a.w));
          if (!items.length) return `<p class="note">Aucune compétence pour l'instant. Tapez votre métier dans la recherche en haut de page, ou décrivez votre parcours (étape 1) : l'analyse est automatique.</p>`;
          const vue = S.toutSkills ? items : items.slice(0, 10);
          return `<p class="desc">Voici ressorties de votre parcours vos <b>compétences fortes</b> : ce sont elles qui nourrissent votre profil, pas un métier en particulier. Décochez celles que vous ne maîtrisez pas (elles sortent du profil, sans être perdues : re-cochez-les pour les remettre).</p>
          <div class="liste-skills">${vue.map((o) => `<div class="lig-skill"><input type="checkbox" id="sk-${o.sIdx}" data-off="${o.sIdx}" ${S.off.includes(o.sIdx) ? "" : "checked"}><label for="sk-${o.sIdx}">${esc(LABELS[o.sIdx])} <span class="poids" style="color:var(--faint);font-size:0.66rem" title="Poids discriminant dans le référentiel ROME">×${SW[o.sIdx]}</span></label></div>`).join("")}</div>
          ${items.length > 10 ? `<button class="btn" data-toutskills="1" style="margin-top:6px">${S.toutSkills ? "Réduire aux 10 principales" : "Afficher les " + (items.length - 10) + " autres compétences"}</button>` : ""}
          <p class="note">Profil maîtrisé : <b>${items.filter((o) => !S.off.includes(o.sIdx)).length}</b> compétence(s) pondérée(s)${an ? ` · ${an.uwC.size} au total avec vos transverses et ajouts` : ""}.</p>`;
        })()}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">3 ·</span> Mes compétences transverses <span class="pill" style="background:var(--chip);color:var(--muted)">préremplies d'après votre fiche métier ROME</span></h2>
        ${S.retenus.length ? `
        <p class="desc">Les compétences transverses sont des savoir-faire rares (peu fréquents dans le référentiel : elles rendent votre profil discriminant). D'après <b>${esc(TITLES[S.ficheIdx])}</b> (${CODES[S.ficheIdx]}), celles-ci sont fréquentes chez les métiers du même domaine ROME : cochées par défaut si vous les maîtrisez, décochez sans hésiter celles que vous n'avez pas. Elles comptent dans votre profil au même titre que vos savoir-faire de métier.</p>
        ${(() => {
          const autres = trans.filter((i) => !S.added.includes(i));
          /* P23 : toutes les transverses validées par l'utilisateur (préremplies acceptées
             ou ajoutées via le bouton) apparaissent dans la tuile ; les autres restent
             derrière le bouton d'ajout. */
          const pref = S.added.slice();
          return `${pref.length ? `<p class="desc" style="margin-top:8px">Vos compétences transverses :</p>
          <div class="chips">${pref.map((i) => `<span class="chip ${S.added.includes(i) ? "on" : "add"}" data-add="${i}">${S.added.includes(i) ? "✓" : "＋"} ${esc(LABELS[i])} <span class="poids">×${SW[i]}</span></span>`).join("")}</div>` : `<p class="note" style="margin-top:8px">Aucune transverse retenue pour l'instant : ajoutez celles que vous maîtrisez.</p>`}
          ${S.transOuvert && autres.length ? `<p class="desc" style="margin-top:8px">Autres compétences transverses possibles (les plus rares du référentiel) :</p>
          <div class="chips">${autres.map((i) => `<span class="chip ${S.added.includes(i) ? "on" : "add"}" data-add="${i}">${S.added.includes(i) ? "✓" : "＋"} ${esc(LABELS[i])} <span class="poids">×${SW[i]}</span></span>`).join("")}</div>` : ""}
          ${autres.length ? `<button class="btn" data-transtoggle="1" style="margin-top:6px">${S.transOuvert ? "Masquer les autres compétences transverses" : "＋ Ajouter une compétence transverse (" + autres.length + " disponibles)"}</button>` : ""}`;
        })()}
        ${S.added.length ? `<p class="note">${S.added.length} transverse(s) au profil : elles élargissent les passerelles en couvrant des fiches que vos métiers seuls n'atteignent pas.</p>` : ``}` : `
        <p class="note">Validez d'abord votre métier (étape 2) : les transverses se préremplissent d'après sa fiche ROME et son domaine.</p>`}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">4 ·</span> Ce qui me motive (grille motivationnelle)</h2>
        <p class="desc">Chaque axe se lit comme une flèche (« ce qui vous nourrit »), jamais comme un trait de personnalité. Positionnez-vous de ✗✗ (repoussoir assumé) à ✓✓ (moteur) : la croix rouge vous oriente aussi, elle écarte les métiers qui portent ce que vous ne voulez plus. Les axes évoqués dans votre récit (étape 1) sont signalés 💬 : votre texte compte.</p>
        <div class="grille-motiv">
          ${GRILLE_MOTIV.map((a, ai) => {
            const det = detectMotiv().includes(ai);
            const v = S.motiv[ai];
            const seg = [-2, -1, 0, 1, 2].map((x) => `<button type="button" class="seg-motiv ${v === x ? "on" : ""} ${x < 0 ? "neg" : x > 0 ? "pos" : ""}" data-motiv="${ai}:${x}" title="${x === -2 ? "Repoussoir assumé" : x === -1 ? "Peu pour moi" : x === 0 ? "Neutre" : x === 1 ? "Oui, ça me nourrit" : "Moteur fort"}">${x === 0 ? "·" : x > 0 ? "+" + x : x}</button>`).join("");
            return `<div class="lig-motiv" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 0;border-bottom:1px solid var(--chip)">
              <div style="flex:1 1 220px"><b style="font-size:0.85rem">${esc(a.l)}</b>${det ? ` <span class="pill ok" style="cursor:help" title="Signal repéré dans votre récit ou vos envies (étape 1) : positionnez-vous librement.">💬 récit</span>` : ""}<br><span style="font-size:0.75rem;color:var(--muted)">${esc(a.q)}</span></div>
              <div style="display:flex;gap:3px">${seg}</div>
            </div>`;
          }).join("")}
        </div>
        ${motivActive() ? `<p class="note">Grille active : la vue 🌟 trie désormais les métiers par adhésion motivationnelle (score pondéré 65 % compétences / 35 % motivation) et la vue 🔀 croise savoir-faire × motivation. Un axe repoussoir écarte fortement les métiers qui le portent.</p>` : `<p class="note">Facultatif mais recommandé : sans positionnement, les vues 🌟 et 🔀 restent portées par vos savoirs-être (déduits automatiquement de vos métiers à l'étape 2).</p>`}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">5 ·</span> Mes contraintes de travail (facultatif)</h2>
        <p class="desc">Cochez ce que vous voulez éviter dans vos futures conditions de travail. Chaque métier qui <b>exige une contrainte cochée est pondéré à la baisse dans le classement</b> (score réduit d'un quart par contrainte) et marqué ⚠ sur sa fiche : jamais interdit, il peut remonter si vos compétences et votre motivation le portent fortement. La détection est heuristique (d'après les savoir-faire et intitulés du référentiel ROME) : vérifiez toujours la fiche ROME du métier visé.</p>
        ${(() => { const sugg = suggestionsContraintes(); return sugg.length ? `<p class="note" style="margin-bottom:6px">💡 Repérées dans votre récit, peut-être des conditions à éviter (cliquez pour retenir) :</p><div class="chips">${sugg.map((ci) => `<span class="chip add" data-ct="${ci}" title="Retenir cette contrainte de travail">＋ ${esc(CONTRAINTES[ci].l)}</span>`).join("")}</div>` : ""; })()}
        <div class="chips">
          ${CONTRAINTES.map((c, ci) => `<span class="chip ${S.contraintes.includes(ci) ? "on" : "add"}" data-ct="${ci}">${S.contraintes.includes(ci) ? "✓" : "＋"} ${esc(c.l)}</span>`).join("")}
        </div>
        ${S.contraintes.length ? `<p class="note">${S.contraintes.length} contrainte(s) retenue(s) : ${esc(S.contraintes.map((ci) => CONTRAINTES[ci].l).join(" · "))}. Les métiers concernés sont pondérés à la baisse dans le classement et marqués ⚠ sur leur fiche.</p>` : `<p class="note">Non bloquant : sans sélection, le classement ne tient pas compte des conditions de travail.</p>`}
        <div class="lig-skill" style="margin-top:10px;border-bottom:none"><input type="checkbox" id="exclu-ia" ${S.excluIA ? "checked" : ""}><label for="exclu-ia">Écarter du classement les métiers fortement exposés à l'IA <span style="color:var(--muted)">(pastille 🤖 orange ou rouge, étude Microsoft Research déc. 2026)</span></label></div>
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">6 ·</span> Ce que je ne veux plus faire (facultatif)</h2>
        <p class="desc">Contrairement à vos contraintes de travail, il s'agit ici d'activités du métier lui-même (management, gestion financière…). Un métier qui exige une activité cochée est <b>fortement repoussé dans le classement</b> et marqué ✗ dans les résultats : jamais interdit, mais il ne remontera pas dans votre top 3 sans votre décision.</p>
        <div class="chips">
          ${NON_VOULUS.map((c, ci) => `<span class="chip ${S.nonVoulus.includes(ci) ? "on" : "add"}" data-nv="${ci}">${S.nonVoulus.includes(ci) ? "✓" : "＋"} ${esc(c.l)}</span>`).join("")}
        </div>
        ${S.nonVoulus.length ? `<p class="note">${S.nonVoulus.length} activité(s) écartée(s) : ${esc(S.nonVoulus.map((ci) => NON_VOULUS[ci].l).join(" · "))}. Détection heuristique sur les savoir-faire et intitulés du référentiel ROME.</p>` : `<p class="note">Non bloquant : sans sélection, le classement ne tient pas compte de ces critères.</p>`}
      </div>
      <div class="carte" style="margin-top:14px">
        <h2><span class="num-etape">7 ·</span> Mon niveau de formation</h2>
        <p class="desc">Indiquez votre niveau de formation le plus élevé : il valide les passerelles de votre profil en trois catégories, immédiatement accessible, accès par formation courte (moins de 6 mois) ou accès plus long, et contextualise les formations Formacode et les certifications RNCP/RS France Compétences proposées dans les résultats.</p>
        <div class="lig-param"><span>Niveau de formation</span>
          <select id="niveau-form">
            ${["", "Sans diplôme", "CAP / BEP", "Baccalauréat", "Bac+2 (BTS, DUT, BUT)", "Bac+3 (licence)", "Bac+5 et plus"].map((n) => `<option value="${esc(n)}" ${S.niveau === n ? "selected" : ""}>${n === "" ? "— choisir —" : esc(n)}</option>`).join("")}
          </select>
        </div>
        ${S.niveau ? `<p class="note">Niveau retenu : <b>${esc(S.niveau)}</b>${S.niveau === "Sans diplôme" || S.niveau === "CAP / BEP" ? " · les passerelles par compétences valorisent l'expérience : le niveau ne ferme aucune porte, il guide les formations courtes (étape formations des résultats)." : ""}</p>` : `<p class="note">Non bloquant : le diagnostic par compétences ne filtre pas sur le diplôme.</p>`}
      </div>
      ${carteContactHTML()}`;
    /* P26 : plus de bouton « Analyser mon parcours » : l'analyse est
       automatique, avec un léger délai pour ne relancer qu'à la pause de
       frappe. Le focus et le curseur des zones de texte sont restaurés
       après le re-rendu. Les compétences écartées par l'utilisateur
       (S.detExcl) ne reviennent pas à la relance. */
    const relanceAnalyse = () => {
      S.detectC = analyserTexte((S.texteC + " " + S.texteL).trim());
      S.detExcl = (S.detExcl || []).filter((i) => S.detectC.some((d) => d.i === i));
      S.detC = S.detectC.map((d) => d.i).filter((i) => !S.detExcl.includes(i));
      const act = document.activeElement, id = act && act.id, ss = act && act.selectionStart, se2 = act && act.selectionEnd;
      renderGauche(); renderDroite();
      const nv = id ? $(id) : null;
      if (nv && nv.focus) { nv.focus(); try { nv.setSelectionRange(ss, se2); } catch (e) {} }
    };
    let _tmrAnalyse = null;
    const tape = () => { clearTimeout(_tmrAnalyse); _tmrAnalyse = setTimeout(relanceAnalyse, 800); };
    const taC = $("texte-comp");
    taC.addEventListener("input", () => { S.texteC = taC.value; tape(); });
    const taL = $("texte-loisirs");
    if (taL) taL.addEventListener("input", () => { S.texteL = taL.value; tape(); });
    g.querySelectorAll("[data-detc]").forEach((el) => el.addEventListener("click", () => {
      const i = +el.dataset.detc;
      if (S.detC.includes(i)) {
        S.detC = S.detC.filter((x) => x !== i);
        if (!S.detExcl) S.detExcl = [];
        if (!S.detExcl.includes(i)) S.detExcl.push(i);
      } else {
        S.detC.push(i);
        S.detExcl = (S.detExcl || []).filter((x) => x !== i);
      }
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-off]").forEach((el) => el.addEventListener("change", () => {
      const i = +el.dataset.off;
      S.off = el.checked ? S.off.filter((x) => x !== i) : [...S.off, i];
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-add]").forEach((el) => el.addEventListener("click", () => {
      const i = +el.dataset.add;
      S.added = S.added.includes(i) ? S.added.filter((x) => x !== i) : [...S.added, i];
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-valide]").forEach((el) => el.addEventListener("click", () => {
      validerMetier(+el.dataset.valide);
    }));
    g.querySelectorAll("[data-soft]").forEach((el) => el.addEventListener("click", () => {
      const i = +el.dataset.soft;
      S.softs = S.softs.includes(i) ? S.softs.filter((x) => x !== i) : [...S.softs, i];
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-ct]").forEach((el) => el.addEventListener("click", () => {
      const i = +el.dataset.ct;
      S.contraintes = S.contraintes.includes(i) ? S.contraintes.filter((x) => x !== i) : [...S.contraintes, i];
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-motiv]").forEach((el) => el.addEventListener("click", () => {
      const [ai, x] = el.dataset.motiv.split(":").map(Number);
      while (S.motiv.length < 12) S.motiv.push(null);
      S.motiv[ai] = (S.motiv[ai] === x) ? null : x;
      renderGauche(); renderDroite();
    }));
    g.querySelectorAll("[data-nv]").forEach((el) => el.addEventListener("click", () => {
      const i = +el.dataset.nv;
      S.nonVoulus = S.nonVoulus.includes(i) ? S.nonVoulus.filter((x) => x !== i) : [...S.nonVoulus, i];
      renderGauche(); renderDroite();
    }));
    const nf = $("niveau-form");
    if (nf) nf.addEventListener("change", () => { S.niveau = nf.value; renderGauche(); renderDroite(); });
    const eia = $("exclu-ia");
    if (eia) eia.addEventListener("change", () => { S.excluIA = eia.checked; renderDroite(); });
    const ts = g.querySelector("[data-toutskills]");
    if (ts) ts.addEventListener("click", () => { S.toutSkills = !S.toutSkills; renderGauche(); });
    wireContact(g);
    const tt = g.querySelector("[data-transtoggle]");
    if (tt) tt.addEventListener("click", () => { S.transOuvert = !S.transOuvert; renderGauche(); });
  }
}
function domDetail(an) {
  if (!an) return null;
  if (S.pickedDom) return an.domStats.find((d) => d.id === S.pickedDom);
  return [...an.domStats].sort((a, b) => b.aff - a.aff)[0];
}
