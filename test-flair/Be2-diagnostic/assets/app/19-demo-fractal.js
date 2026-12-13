/* ===== Mode démo : profil type prêt à l'emploi ===== */
function modeDemo() {
  S.mode = "candidat"; S.refFiche = null; S.requis = []; S.texte = ""; S.detect = null; S.pickedDom = null;
  S.texteC = "Huit ans en grande distribution : accueil et conseil client, encaissement, gestion des stocks et inventaires, mise en rayon, respect des règles d'hygiène et sécurité, encadrement des intérimaires pendant les périodes de fêtes.";
  S.texteL = "Trésorerie d'une association sportive de 200 adhérents (budget annuel 40 000 €) et animation de son site web et de ses réseaux sociaux.";
  S.detectC = analyserTexte((S.texteC + " " + S.texteL).trim());
  S.detC = S.detectC.map((d) => d.i);
  S.off = []; S.added = []; S.softs = []; S.retenus = []; S.qC = ""; S.transPreRemplis = null;
  const sug = suggestionsCandidat();
  S.retenus = sug.slice(0, 2).map((x) => x.j);
  S.ficheIdx = S.retenus[0] != null ? S.retenus[0] : 0;
  preRemplirSofts();
  detectSofts().forEach((i) => { if (!S.softs.includes(i)) S.softs.push(i); });
  S.niveau = "Baccalauréat";
  /* grille motivationnelle de démonstration (ordre GRILLE_MOTIV : rel, auto, crea, rig, corps, urg, sens, trans, infl, ana, nat, pil) */
  S.motiv = [1, 0, 1, 1, -1, 0, 2, 1, 0, 1, 0, 1];
  S.vueFractal = "fu";
  basculeMode();
}

/* ===== Modale : fractal en plein écran avec résumé ===== */
function modaleFractal() {
  const emp = S.mode === "employeur";
  const an = emp ? analyseEmployeur() : analyseCandidat();
  if (!an || !an.topFiches.length) return;
  const top3 = emp ? an.topFiches.slice(0, 3) : ((S.vueFractal === "fu" && (S.softs.length || motivActive()) && an.topFus) ? an.topFus.slice(0, 3) : (S.vueFractal === "se" && (S.softs.length || motivActive()) && an.topSofts) ? an.topSofts.slice(0, 3) : an.topFiches.slice(0, 3));
  const domNom = (j) => { const d = DOMAINES.find((x) => x.id === CODES[j][0]); return d ? d.nom : ""; };
  const softs = (emp ? S.softsEmp : S.softs).map((i) => esc(SOFTS[i].l)).join(", ");
  const ref = emp
    ? (S.refFiche != null
        ? `Métier de référence : <b>${esc(TITLES[S.refFiche])}</b> <span class="mono">${CODES[S.refFiche]}</span>`
        : `Poste décrit : « ${esc((S.texte || "").slice(0, 120))}${(S.texte || "").length > 120 ? "…" : ""} »`)
    : `Métier${S.retenus.length > 1 ? "s" : ""} retenu${S.retenus.length > 1 ? "s" : ""} : <b>${S.retenus.length ? S.retenus.map((j) => esc(TITLES[j])).join(" · ") : "aucun pour l'instant"}</b>`;
  const fond = document.createElement("div");
  fond.className = "plecran-fond";
  fond.innerHTML = `<div class="plecran">
    <div class="tete-plecran"><h2>${emp ? "Diagnostic intersectoriel du besoin" : "Passerelles à partir de votre profil"} · plein écran</h2><button class="fermer">×</button></div>
    <div class="plecran-svg">${emp ? fractaleEmployeur(an) : (S.vueFractal === "se" && (S.softs.length || motivActive()) ? vueSavoirEtreHTML(an) : S.vueFractal === "fu" && (S.softs.length || motivActive()) && an.topFus && an.topFus.length ? vueFusionHTML(an) : fractaleCandidat(an, S.vueFractal))}</div>
    <div class="plecran-resume">
      <h3>Résumé de ${emp ? "la recherche de l'employeur" : "votre profil"}</h3>
      <p class="note">${ref}</p>
      ${emp ? `<p class="note"><b>${S.requis.length}</b> exigence(s) retenue(s) · seuil ${S.seuil} % · vivier : <b>${an.vivier}</b> métier(s)</p>` : `<p class="note"><b>${an.uwC.size}</b> savoir-faire pondéré(s) · <b>${an.domStats.reduce((a, x) => a + x.mob, 0)}</b> mobilité(s) officielle(s) accessible(s)</p>`}
      <p class="note">Savoirs-être ${emp ? "prioritaires" : "retenus"} : ${softs || "aucun"}</p>
      ${emp ? "" : `<p class="note">Niveau de formation : <b>${esc(S.niveau) || "non renseigné"}</b></p>`}
      <h3>Top 3 ${emp ? "des métiers proches du besoin" : (S.vueFractal === "fu" && S.softs.length ? "des meilleures concordances (fusion)" : S.vueFractal === "se" ? "des métiers révélés par vos moteurs" : "de vos métiers cibles")}</h3>
      ${top3.map((r, i) => `<div class="fiche"><div class="titre"><span class="pct">${i + 1} · ${Math.round((emp ? r.score : (S.vueFractal === "fu" ? r.fus : S.vueFractal === "se" ? (motivActive() ? scoreTriangule(r.score, r.mot) : r.se) : r.score)) * 100)} %</span> ${titreFicheRome(r.j)} <span class="dom pill" style="background:rgba(0,0,0,.05);color:var(--muted)">${esc(domNom(r.j))}</span>${emp ? "" : pillPasserelle(classerPasserelle(r, an))}</div>${r.mob ? `<div class="detail"><span class="pill ok">mobilité officielle</span></div>` : ""}<div class="detail">${certifsHTML(r.j, 3)}</div></div>`).join("")}
      <p class="note">${emp ? "Le trait s'épaissit avec les exigences déjà couvertes ; les points sur les 3 meilleurs viviers figurent les exigences satisfaites." : "Le trait s'épaissit avec vos compétences cœur de métier ; les points violets sont vos savoirs-être."}</p>
    </div>
  </div>`;
  document.body.appendChild(fond);
  activerZoomFractal(fond);
  const escListener = (e) => { if (e.key === "Escape") { fond.remove(); document.removeEventListener("keydown", escListener); } };
  document.addEventListener("keydown", escListener);
  fond.querySelector(".fermer").onclick = () => { fond.remove(); document.removeEventListener("keydown", escListener); };
  fond.addEventListener("click", (e) => { if (e.target === fond) { fond.remove(); document.removeEventListener("keydown", escListener); } });
}

