/* ===== Rapprochement offre / demande (Espace Operateur, dec. 2026) =====
   Croise les besoins des employeurs (signaux qualifies + poste decrit dans
   « Je cherche un salarie ») avec les candidatures reelles et le parcours de
   demonstration, sur le metier et les competences identifiees / recherchees.
   Les profils recommandes (statut « Profil recommande ») passent en priorite
   dans chaque liste. Aucune donnee touchée : lecture seule (signaux,
   be2-poste-desc, /api/be4-campagnes). */
function rapproNorm(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
var RAPPRO_STOP = { "avec": 1, "dans": 1, "pour": 1, "poste": 1, "emploi": 1, "personne": 1,
  "recherche": 1, "recherchons": 1, "candidat": 1, "candidature": 1, "entreprise": 1,
  "travail": 1, "mission": 1, "besoin": 1, "disponible": 1, "ville": 1, "haut": 1, "tres": 1,
  "aupres": 1, "secteur": 1, "equipe": 1, "suite": 1, "afin": 1, "vous": 1, "nous": 1, "horaire": 1 };
function rapproTokens(s) {
  return rapproNorm(s).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4 && !RAPPRO_STOP[w]; });
}
/* Besoin issu de la description de poste de l'espace employeur (be2-poste-desc) */
function rapproBesoinPosteDesc() {
  try {
    var d = JSON.parse(localStorage.getItem("be2-poste-desc") || "null");
    var txtOk = d && typeof d.texte === "string" && d.texte.trim().length >= 20;
    var ficheOk = d && d.fiche != null && d.fiche !== "" && (d.valide || []).length;
    if (d && (txtOk || ficheOk)) {
      return { id: "pd", entreprise: "Poste décrit (« Je cherche un salarié »)", commune: "",
        metier: (ficheOk && typeof TITLES !== "undefined" && TITLES[d.fiche]) ? TITLES[d.fiche] : "Poste décrit par l'employeur",
        contrat: "", competences: ((d.valide || []).map(function (i) { return (typeof LABELS !== "undefined" && LABELS[i]) || ""; })).filter(Boolean),
        texte: [d.texte || ""].concat((d.valide || []).map(function (i) { return (typeof LABELS !== "undefined" && LABELS[i]) || ""; })).join(", "), fiche: d.fiche, source: "description de poste" };
    }
  } catch (e) {}
  return null;
}
/* Un besoin correspond-il a ce candidat ? Score sur le metier (fort) et sur
   chaque competence identifiee (mots du besoin retrouves dans metier + atouts
   + lettre du candidat). Retour : { score, comps, metierOk, rec } */
function rapproScoreCandidat(besoin, c) {
  var texteC = rapproTokens([c.metier, c.atouts, c.lettre, c.profil].join(" "));
  var setC = {}; texteC.forEach(function (w) { setC[w] = 1; });
  var motsMetier = rapproTokens(besoin.metier);
  var metierOk = 0;
  motsMetier.forEach(function (w) { if (setC[w]) metierOk++; });
  var comps = [];
  (besoin.competences || []).forEach(function (cp) {
    var ws = rapproTokens(cp);
    if (ws.length && ws.some(function (w) { return setC[w]; })) comps.push(cp);
  });
  var texteB = rapproTokens(besoin.texte);
  var motsDesc = 0;
  texteB.forEach(function (w) { if (setC[w]) motsDesc++; });
  var score = metierOk * 15 + comps.length * 10 + Math.min(motsDesc, 6) * 2;
  if (besoin.commune && c.ville && rapproNorm(besoin.commune) === rapproNorm(c.ville)) score += 5;
  var rec = !!c.label || (typeof candLabelRecherche === "function" && !!candLabelRecherche(c.nom));
  return { score: score, comps: comps, metierOk: metierOk, nbMetier: motsMetier.length, rec: rec };
}
function rapproLancer() {
  var res = document.getElementById("rapproRes");
  if (!res) return;
  res.innerHTML = '<div class="chargement">Lecture des besoins des employeurs et des candidatures…</div>';
  get("/api/be4-campagnes", function (d) {
    var cands = [];
    ((d && d.ok) ? d.campagnes || [] : []).forEach(function (c) {
      cands.push({ nom: ((c.prenom || "") + " " + (c.nom || "")).trim(), metier: c.metier || "",
        ville: c.ville || "", atouts: c.atouts || "", lettre: c.lettre || "", reel: true, label: false,
        liq: !!c.liquidation });
    });
    (typeof CANDIDATS !== "undefined" ? CANDIDATS : []).forEach(function (c) {
      cands.push({ nom: c.nom, metier: c.profil || "", ville: "", atouts: [c.atouts || "", (c.competences || []).join(" ")].join(" "),
        lettre: "", reel: false, label: !!c.label, statut: c.statut, liq: !!c.liquidation });
    });
    /* Besoins cote employeur : signaux qualifies ET signaux frais du bassin
       (carte vivante, pas seulement les offres deposees) + poste decrit */
    var besoins = [];
    var sig = (typeof sgCharger === "function") ? sgCharger() : [];
    sig.forEach(function (s) {
      if (!s || !s.metier) return;
      var frais = (typeof sgPerime === "function") ? !sgPerime(s) : true;
      /* les signaux perimes ne creent plus de besoin ; les signaux frais
         non encore qualifies sont pris en compte sur le metier seul */
      if (!s.qualifie && !frais) return;
      besoins.push({ id: s.id, entreprise: s.entreprise || "(entreprise)", commune: s.commune || "",
        metier: s.metier, contrat: s.contrat || "", heures: s.heures || "",
        competences: s.qualifie ? (s.competences || []) : [],
        precisEmploi: s.qualifie ? (s.precisEmploi || "") : "",
        texte: [s.metier, s.qualifie ? (s.competences || []).join(", ") : "", s.qualifie ? (s.precisEmploi || "") : ""].join(" "),
        source: s.qualifie ? "signal qualifié" : "signal frais du bassin" });
    });
    var pd = rapproBesoinPosteDesc();
    if (pd) besoins.push(pd);
    if (!besoins.length) {
      res.innerHTML = '<p class="muted">Aucun besoin d\u2019employeur à rapprocher pour l\u2019instant : les signaux frais du bassin (carte), les signaux qualifiés et les postes décrits alimentent le rapprochement. Capturer un signal ou décrire un poste, puis relancez.</p>';
      return;
    }
    var nRec = 0;
    var html = besoins.map(function (b) {
      var scores = cands.map(function (c) {
        var r = rapproScoreCandidat(b, c);
        r.c = c;
        return r;
      }).filter(function (r) { return r.score > 0; });
      /* priorite aux profils recommandes, puis au score */
      scores.sort(function (a, z) { return (z.rec ? 1 : 0) - (a.rec ? 1 : 0) || z.score - a.score; });
      var top = scores.slice(0, 3);
      return '<div class="card" style="margin-bottom:12px">' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:flex-start">' +
        '<div><b style="font-size:0.95rem">' + esc(b.entreprise) + '</b>' +
        '<div class="muted">' + esc(b.metier) + (b.fiche != null && b.fiche !== "" && typeof CODES !== "undefined" && typeof pillRefIA === "function" ? " " + pillRefIA(CODES[b.fiche]) : "") + (b.contrat ? " · " + esc(b.contrat) : "") +
        (b.heures ? " · " + esc(String(b.heures)) + " h/sem" : "") +
        (b.commune ? " · " + esc(b.commune) : "") + " · " + esc(b.source) + "</div>" +
        (b.precisEmploi ? '<div class="muted" style="font-size:0.82rem">' + esc(String(b.precisEmploi).slice(0, 120)) + "</div>" : "") +
        "</div>" +
        (b.competences.length ? '<div style="text-align:right">' + b.competences.map(function (cp) {
          return '<span class="badge">' + esc(String(cp).slice(0, 40)) + "</span> ";
        }).join("") + "</div>" : "") +
        "</div>" +
        (top.length
          ? '<div style="margin-top:10px">' + top.map(function (r) {
            if (r.rec) nRec++;
            return '<div class="ligne-ent"><div class="infos"><b>' + esc(r.c.nom) + "</b>" +
              (r.c.reel ? "" : ' <span class="badge">parcours de démonstration</span>') +
              (r.c.liq ? ' <span class="badge acc">issu d\u2019une liquidation judiciaire du territoire</span>' : "") +
              "<small>" + esc(r.c.metier) + (r.c.ville ? " · " + esc(r.c.ville) : "") +
              (r.metierOk ? " · métier commun" : "") +
              (r.comps.length ? " · compétences en commun : " + esc(r.comps.slice(0, 3).join(", ")) : "") +
              "</small></div>" +
              '<div style="text-align:right">' +
              (r.rec ? '<span class="badge dark">Profil recommandé ★</span><br>' : "") +
              '<span class="badge ' + (r.rec ? "acc" : "") + '">Correspondance ' + r.score + "</span>" +
              "</div></div>";
          }).join("") +
          (scores.length > top.length ? '<p class="muted" style="margin-top:6px;font-size:0.8rem">' + (scores.length - top.length) + " autre(s) candidat(s) correspondent moins bien.</p>" : "") +
          '<p class="muted" style="margin-top:6px;font-size:0.78rem">Les profils recommandés (★) passent en tête : une rencontre réelle a déjà validé assiduité, sérieux et compétences. La mise en relation reste un geste humain.</p></div>'
          : '<p class="muted" style="margin-top:8px">Aucun candidat du vivier ne correspond encore sur le métier ou les compétences : élargissez la description, ou sourcissez ce métier.</p>') +
        "</div>";
    }).join("");
    var intro = '<p class="muted" style="margin-bottom:10px">' + besoins.length + " besoin(s) d\u2019employeur rapproché(s) de " + cands.length + " candidat(s) du vivier — signaux qualifiés, signaux frais du bassin et postes décrits, face aux candidatures réelles" +
      ((typeof CANDIDATS !== "undefined") ? " + parcours de démonstration" : "") +
      " · tri : <b style=\"color:inherit\">profils recommandés d'abord</b>, puis force de correspondance (métier, compétences, commune).</p>";
    res.innerHTML = intro + html;
  });
}
