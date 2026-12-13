/* ===== Onglets Profil / Résultats — dissocier la saisie du diagnostic ===== */
/* Ergonomie : la page est scindée en deux vues.
   - « 🧩 Dresser mon profil » (candidat) / « 🧩 Décrire le poste » (employeur) :
     les tuiles numérotées 1 à 6 qui construisent le profil.
   - « 📊 Voir mes résultats » / « 📊 Voir le vivier » : fractal, listes de
     métiers, passerelles et certifications.
   La vue active est mémorisée dans l'état (S.vuePage) ; les analyses
   (« Analyser… », profil d'exemple) basculent automatiquement vers les
   résultats. Un badge sur l'onglet profil indique l'avancement de la saisie. */
(function () {
  const main = document.querySelector("main");
  if (!main) return;

  /* Barre d'onglets insérée en tête du contenu, sur toute la largeur */
  const nav = document.createElement("nav");
  nav.className = "onglets-page";
  nav.id = "onglets-page";
  nav.setAttribute("role", "tablist");
  nav.setAttribute("aria-label", "Navigation profil / résultats");
  nav.innerHTML = `
    <div class="toggles" role="presentation">
      <button class="btn" id="onglet-profil" role="tab"></button>
      <button class="btn" id="onglet-resultats" role="tab"></button>
    </div>
    <span class="note" id="onglets-aide"></span>`;
  main.insertBefore(nav, main.firstChild);

  /* P29 : le bouton « Combien allez-vous gagner ? » est déplacé de l'en-tête
     vers la barre d'onglets, juste à côté de « Voir mes résultats ». Le
     déplacement du nœud conserve son écouteur (24-evenements). */
  const vsSal = document.getElementById("btn-vs-sal");
  if (vsSal && S.mode !== "employeur") {
    nav.insertBefore(vsSal, nav.querySelector("#onglets-aide") || null);
  }

  const estEmp = () => S.mode === "employeur";

  function badge(n) {
    return n ? ` <span class="badge-onglet">${n}</span>` : "";
  }

  function majOnglets() {
    const page = S.vuePage === "resultats" ? "resultats" : "profil";
    const emp = estEmp();
    const p = document.getElementById("onglet-profil");
    const r = document.getElementById("onglet-resultats");
    const aide = document.getElementById("onglets-aide");
    if (!p || !r) return;
    /* badge d'avancement : exigences retenues côté employeur,
       métiers retenus + compétences du profil côté candidat */
    const avancement = emp
      ? S.requis.length
      : S.retenus.length + (S.detC || []).length + S.softs.length;
    p.innerHTML = (emp ? "🧩 Décrire le poste" : "🧩 Dresser mon profil") + badge(avancement);
    r.innerHTML = emp ? "📊 Voir le vivier" : "📊 Voir mes résultats";
    p.classList.toggle("actif", page === "profil");
    r.classList.toggle("actif", page === "resultats");
    p.setAttribute("aria-selected", page === "profil" ? "true" : "false");
    r.setAttribute("aria-selected", page === "resultats" ? "true" : "false");
    if (aide) aide.textContent = page === "profil"
      ? (emp ? "Les étapes numérotées construisent le besoin ; les résultats restent à portée d'onglet." : "Les étapes numérotées construisent votre profil ; les métiers pour la reconversion restent à portée d'onglet.")
      : "Vous pouvez revenir au profil à tout moment : chaque modification met les résultats à jour.";
    const g = document.getElementById("colonne-gauche");
    const d = document.getElementById("colonne-droite");
    if (g) g.style.display = page === "profil" ? "" : "none";
    if (d) d.style.display = page === "resultats" ? "" : "none";
    /* pleine largeur pour la vue active + tuiles du profil sur 2 colonnes */
    main.classList.toggle("vue-profil", page === "profil");
    main.classList.toggle("vue-resultats", page === "resultats");
  }

  function allerA(page) {
    S.vuePage = page;
    majOnglets();
    if (typeof sauverS === "function") sauverS();
    if (page === "resultats") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("onglet-profil").addEventListener("click", () => allerA("profil"));
  document.getElementById("onglet-resultats").addEventListener("click", () => allerA("resultats"));

  /* Les actions qui produisent un diagnostic basculent automatiquement vers
     les résultats : capture avant les gestionnaires du moteur. */
  document.addEventListener("click", (e) => {
    const t = e.target && e.target.closest ? e.target.closest("#btn-analyser, #btn-demo") : null;
    if (t) S.vuePage = "resultats";
  }, true);

  /* Le rendu du moteur appelle renderAll : on y raccroche la mise à jour des onglets. */
  const _renderAll = renderAll;
  renderAll = function () { _renderAll(); majOnglets(); };

  majOnglets();
})();
