/* ---------- Boucle employeur : affichette QR + déclaration ---------- */
function sgRendreEmployeurQR() {
  var el = document.getElementById("kanshiQR");
  if (!el) return;
  /* Metier : texte predictif sur la liste COMPLETE du repertoire ROME
     (1923 metiers de rome-data.js). ATTENTION : signaux.js se charge AVANT
     rome-data.js / 02-decodage.js, la liste est donc construite paresseusement,
     au premier usage du champ, quand TITLES/CODES existent. Completee par les
     metiers de reference et les motifs de detection Be#flair. */
  var uniquesQR = null;
  function qrListeMetiers() {
    if (uniquesQR) return uniquesQR;
    var metiers = [];
    if (typeof TITLES !== "undefined" && typeof CODES !== "undefined" && TITLES && TITLES.length) {
      for (var ti = 0; ti < TITLES.length; ti++) metiers.push({ metier: TITLES[ti], rome: String(CODES[ti] || "").split(",")[0] });
    }
    (typeof METIERS !== "undefined" ? METIERS : []).forEach(function (m) { metiers.push({ metier: m.metier, rome: (m.rome || "").split(",")[0] }); });
    SG_MOTIFS.forEach(function (m) { metiers.push({ metier: m.metier, rome: m.rome }); });
    uniquesQR = [];
    metiers.forEach(function (u) { if (!uniquesQR.some(function (d) { return d.metier === u.metier; })) uniquesQR.push(u); });
    return uniquesQR;
  }
  var htmlHero =
    '<div class="card hero"><h3>Votre recrutement devient vivant</h3>' +
    '<p class="muted" style="margin-top:6px">Déclarez votre entreprise dans <b style="color:#fff">Mon entreprise</b>, décrivez le poste à pourvoir, puis passez à l\u2019action : votre besoin devient un <b style="color:#fff">signal durable et mesurable</b> sur la carte du bassin — visible par les candidats et les structures d\u2019accompagnement, sans intermédiaire ni commission.</p></div>';
  var htmlDecl =
    '<div class="card" style="margin-top:12px"><h3>Mon entreprise <small>qui recrute et où — le métier et les conditions du poste se déclarent dans la tuile « 1 · Décrire le poste à pourvoir »</small></h3>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">' +
    '<div style="position:relative"><label class="fl">SIRET ou SIREN <span class="muted">(vérification, 9 ou 14 chiffres)</span></label><input id="qrSiret" inputmode="numeric" placeholder="Ex. : 12345678901234"><div id="qrSiretStatut" style="position:absolute;left:0;top:100%;margin-top:3px;font-size:0.75rem;z-index:30"></div></div>' +
    '<div style="flex:2;min-width:260px"><label class="fl">Mon entreprise</label><input id="qrEntreprise" style="width:100%" placeholder="Ex. : Boulangerie du Centre"></div>' +
    '<div><label class="fl">Commune</label><input id="qrCommune" placeholder="Ex. : Moulins, Yzeure…" style="min-width:150px"></div>' +
    '<button class="btn ghost" id="qrImprimer" style="display:none">Imprimer mon affichette QR</button>' +
    "</div>" +
    /* contact : ligne dediee sous entreprise/SIRET/commune */
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">' +
    '<div><label class="fl">Nom du contact</label><input id="qrContactNom" placeholder="Ex. : Marie Dupont"></div>' +
    '<div><label class="fl">Fonction</label><input id="qrContactFonction" placeholder="Ex. : gérante, responsable RH…"></div>' +
    '<div><label class="fl">Téléphone</label><input id="qrContactTel" type="tel" placeholder="Ex. : 06 12 34 56 78"></div>' +
    '<div><label class="fl">Mail</label><input id="qrContactMail" type="email" placeholder="contact@entreprise.fr"></div>' +
    "</div>" +
    '<div id="qrStatut" style="margin-top:10px"></div>' +
    '<p class="muted" id="qrImprimerNote" style="margin-top:8px;font-size:0.82rem;display:none">L\u2019affichette imprimée porte un QR : le prochain passage (vous ou un salarié) scanne, l\u2019affichette est rafraîchie pour 60 jours. Vous mesurez ainsi combien de regards votre affiche a réellement captés.</p>' +
    "</div>";
  var htmlReco =
    /* ---------- Statut « Profil recommandé » : délivré par l'employeur, sous conditions ---------- */
    '<div class="card" style="margin-top:12px"><h3>Délivrer le statut « Profil recommandé » <small>après une rencontre réelle : immersion, intérim, CDD, période d\u2019essai ou entretien</small></h3>' +
    '<p class="muted" style="margin-top:6px">Vous avez reçu un candidat sans le retenir, ou sa mission se termine ? Vous pouvez attester de son sérieux et de ses compétences : le statut rend son profil visible auprès des autres entreprises engagées du territoire. Il n\u2019est délivré que si les trois conditions ci-dessous sont réunies — aucune délivrance automatique.</p>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">' +
    '<div><label class="fl">Candidat (nom ou initiales)</label><input id="prNom" placeholder="Ex. : Karim B."></div>' +
    '<div><label class="fl">Poste / métier</label><input id="prMetier" placeholder="Ex. : soudeur"></div>' +
    '<div><label class="fl">À l\u2019issue de</label><select id="prType"><option>Mission d\u2019intérim</option><option>Immersion (PMSMP)</option><option>CDD</option><option>Période d\u2019essai</option><option>Entretien non conclu</option></select></div>' +
    '<div><label class="fl">Date de saisie</label><input type="date" id="prDate" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
    "</div>" +
    '<div style="margin-top:10px">' +
    '<label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="prC1"><span><b>Assiduité et ponctualité</b> attestées sur toute la période.</span></label>' +
    '<div style="margin-top:6px"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="prC2"><span><b>Engagement et sérieux</b> : consignes respectées, attitude professionnelle.</span></label></div>' +
    '<div style="margin-top:6px"><label style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="prC3"><span><b>Compétences attestées sur le poste</b> (même partiellement acquises : la progression compte).</span></label></div>' +
    "</div>" +
    '<div><label class="fl" style="margin-top:8px" for="prNote">Précisions (facultatif)</label><textarea id="prNote" placeholder="Ex. : fiable, progresse vite sur le TIG, à recontacter en priorité"></textarea></div>' +
    '<button class="btn" id="prDelivrer" style="margin-top:10px">Délivrer le statut « Profil recommandé »</button>' +
    '<div id="prStatut" style="margin-top:8px"></div>' +
    '<div id="prListe" style="margin-top:12px"></div>' +
    "</div>";
  /* Éclatement du rendu : l'état civil de l'entreprise (héro affichette +
     carte « Mon entreprise ») peut être rendu avant la
     description du poste via le conteneur kanshiIdentite ; la carte
     « Profil recommandé » reste dans kanshiQR. Sans kanshiIdentite, tout va
     dans kanshiQR (comportement d'origine). */
  var identite = document.getElementById("kanshiIdentite");
  if (identite) { identite.innerHTML = htmlHero + htmlDecl; el.innerHTML = htmlReco; }
  else { el.innerHTML = htmlHero + htmlDecl + htmlReco; }
  /* ---------- Texte prédictif du métier (liste ROME filtrée en direct) ---------- */
  /* SIRET / SIREN : clé de contrôle vérifiée en direct, hors ligne.
     Si le numero existe dans le CRM de Be#switch (meme navigateur, meme origine),
     la fiche pre-remplit entreprise, commune, telephone et contact. */
  var inpSiret = document.getElementById("qrSiret");
  function crmBe3Fiche(v) {
    try {
      var fiches = JSON.parse(localStorage.getItem("be3-crmFiches") || "[]");
      if (!Array.isArray(fiches)) return null;
      return fiches.filter(function (f) {
        var d = String((f && f.siret) || "").replace(/\D/g, "");
        if (!d) return false;
        if (v.length === 14) return d === v || d.slice(0, 9) === v.slice(0, 9);
        return d.slice(0, 9) === v;
      })[0] || null;
    } catch (e) { return null; }
  }
  function majSiret() {
    var st = document.getElementById("qrSiretStatut");
    var v = (inpSiret.value || "").replace(/\s/g, "");
    if (!v) { st.innerHTML = ""; return; }
    var ok = sgSiretValide(v);
    st.innerHTML = ok
      ? '<span class="badge ok">Numéro valide ✓ (clé de contrôle vérifiée)</span>'
      : '<span class="badge">Invalide : 9 chiffres (SIREN) ou 14 chiffres (SIRET), clé incorrecte</span>';
    if (!ok) return;
    var f = crmBe3Fiche(v);
    if (!f) return;
    /* pre-remplissage sans ecraser une saisie deja faite */
    function mettre(idf, val) {
      var c = document.getElementById(idf);
      if (c && !String(c.value || "").trim() && val) c.value = val;
    }
    mettre("qrEntreprise", f.nom);
    mettre("qrCommune", f.commune);
    mettre("qrContactTel", f.tel || f.portable || "");
    var ct = String(f.contact || "").split(",");
    mettre("qrContactNom", (ct[0] || "").trim());
    mettre("qrContactFonction", (ct[1] || "").trim());
  }
  if (inpSiret) { inpSiret.addEventListener("input", majSiret); majSiret(); }
  var inpMetier = document.getElementById("qrMetier"), panMetier = document.getElementById("qrMetierListe");
  /* Garde (2026-12-13) : les pages dissociées restreintes (salarié, candidat
     purgé) n'embarquent pas le formulaire employeur ; sans ce garde, le
     branchement cassait au chargement (inpMetier null, ligne 127). */
  if (inpMetier && panMetier) {
  function majSuggestionsMetier() {
    var q = (inpMetier.value || "").trim().toLowerCase();
    var res = qrListeMetiers().filter(function (u) {
      return u.metier.toLowerCase().indexOf(q) >= 0 || (q.length >= 3 && u.rome.toLowerCase().indexOf(q) >= 0);
    }).slice(0, 8);
    if (!res.length) { panMetier.style.display = "none"; return; }
    panMetier.innerHTML = res.map(function (u) {
      return '<div class="qr-sugg" data-m="' + esc(u.metier) + '" style="padding:8px 10px;cursor:pointer;border-bottom:1px solid var(--bord,#eee);font-size:.9rem">' +
        esc(u.metier) + (u.rome ? ' <span class="muted" style="font-size:.78rem">\u00b7 ROME ' + esc(u.rome) + "</span>" : "") + (typeof pillRefIA === "function" ? pillRefIA(u.rome) : "") + "</div>";
    }).join("");
    panMetier.style.display = "block";
  }
  inpMetier.addEventListener("input", majSuggestionsMetier); inpMetier.addEventListener("input", function () { sgMetierAjuster(inpMetier); }); sgMetierAjuster(inpMetier);
  inpMetier.addEventListener("focus", majSuggestionsMetier);
  panMetier.addEventListener("mousedown", function (ev) {
    var cible = ev.target && ev.target.closest ? ev.target.closest(".qr-sugg") : null;
    if (cible) { inpMetier.value = cible.getAttribute("data-m"); panMetier.style.display = "none"; try { inpMetier.dispatchEvent(new Event("input", { bubbles: true })); } catch (x) {} }
  });
  inpMetier.addEventListener("blur", function () { setTimeout(function () { panMetier.style.display = "none"; }, 150); });
  } /* fin du garde qrMetier */
  /* Publication directe et bouton « Structurer mon besoin » retirés à la
     demande de Dominique (2026-12-10) : la carte vivante est alimentée par la
     capture citoyenne et la qualification opérateur ; la structuration du
     besoin se fait dans le vivier intégré à « Je cherche un salarié ». */
  var btnImprimer = document.getElementById("qrImprimer");
  if (btnImprimer) btnImprimer.addEventListener("click", function () {
    var entreprise = document.getElementById("qrEntreprise").value.trim();
    var url = "affichette.html?ent=" + encodeURIComponent(entreprise) +
      "&met=" + encodeURIComponent(document.getElementById("qrMetier").value) +
      "&ctr=" + encodeURIComponent((document.getElementById("qrContrat").value || "").trim()) +
      "&h=" + encodeURIComponent(document.getElementById("qrHeures").value || "") +
      "&com=" + encodeURIComponent(document.getElementById("qrCommune").value);
    window.open(url, "_blank");
  });
  /* L'affichette QR ne s'imprime que si l'offre (entreprise + métier saisis)
     a été vérifiée et qualifiée par l'opérateur : elle est alors publiée
     sur la carte (statut ≠ « à qualifier », non périmée). */
  function majImprimer() {
    var qe = document.getElementById("qrEntreprise");
    if (!qe) return; /* pages restreintes sans formulaire employeur */
    var ent = sgNorm(qe.value);
    var met = sgNorm(document.getElementById("qrMetier").value);
    var ok = false;
    if (ent) sgCharger().forEach(function (s) {
      if (!sgPerime(s) && !sgAPublier(s) && sgNorm(s.entreprise) === ent && (!met || sgNorm(s.metier) === met)) ok = true;
    });
    var b = document.getElementById("qrImprimer"), n = document.getElementById("qrImprimerNote");
    if (b) b.style.display = ok ? "" : "none";
    if (n) n.style.display = ok ? "" : "none";
  }
  ["qrEntreprise", "qrMetier"].forEach(function (idf) {
    var inp = document.getElementById(idf);
    if (inp) inp.addEventListener("input", majImprimer);
  });
  majImprimer();
  /* ---------- Statut « Profil recommandé » : délivrance sous conditions ---------- */
  function sgPrRendreListe() {
    var el2 = document.getElementById("prListe");
    if (!el2) return;
    var ls = sgLabelsCharger();
    el2.innerHTML = ls.length
      ? "<h3>Statuts délivrés par mon entreprise</h3>" + ls.map(function (p) {
          return '<div class="ligne-ent" style="margin-top:6px"><div class="infos"><b>' + esc(p.candidat) + "</b> · " + esc(p.metier) +
            "<small>" + esc(p.type) + " · saisi le " + esc(String(p.date || String(p.dateISO).slice(0, 10)).slice(0, 10)) + (p.note ? " · " + esc(p.note) : "") + "</small></div>" +
            '<div><span class="badge dark">Profil recommandé ★</span> <button class="btn ghost" data-pr="' + esc(p.id) + '" style="margin-left:6px">Retirer</button></div></div>';
        }).join("")
      : '<p class="muted">Aucun statut délivré pour l\u2019instant.</p>';
  }
  document.getElementById("prDelivrer").addEventListener("click", function () {
    var nom = document.getElementById("prNom").value.trim();
    var metier = document.getElementById("prMetier").value.trim();
    if (!nom || !metier) { alert("Indiquez le candidat et le poste concernés."); return; }
    if (!document.getElementById("prC1").checked || !document.getElementById("prC2").checked || !document.getElementById("prC3").checked) {
      alert("Le statut « Profil recommandé » exige les trois conditions : assiduité et ponctualité, engagement et sérieux, compétences attestées sur le poste.");
      return;
    }
    var liste = sgLabelsCharger();
    liste.unshift({
      id: "P-" + Date.now().toString(36).toUpperCase(),
      candidat: nom, metier: metier,
      entreprise: (document.getElementById("qrEntreprise").value || "").trim(),
      commune: (document.getElementById("qrCommune").value || "").trim(),
      type: document.getElementById("prType").value,
      note: document.getElementById("prNote").value.trim(),
      date: (document.getElementById("prDate").value || "").trim() || new Date().toISOString().slice(0, 10),
      dateISO: new Date().toISOString()
    });
    if (!sgLabelsSauver(liste)) { alert("Stockage plein."); return; }
    document.getElementById("prNom").value = ""; document.getElementById("prMetier").value = ""; document.getElementById("prNote").value = "";
    document.getElementById("prDate").value = new Date().toISOString().slice(0, 10);
    ["prC1", "prC2", "prC3"].forEach(function (c) { document.getElementById(c).checked = false; });
    document.getElementById("prStatut").innerHTML = '<span class="badge ok">Statut « Profil recommandé » délivré à ' + esc(nom) + " ✓ Transmettez-le à votre référent emploi : il l\u2019inscrit dans le vivier suivi par l\u2019opérateur.</span>";
    sgPrRendreListe();
  });
  document.getElementById("prListe").addEventListener("click", function (ev) {
    var b = ev.target && ev.target.getAttribute ? ev.target : null;
    if (b && b.getAttribute("data-pr") && confirm("Retirer ce statut « Profil recommandé » ?")) {
      /* tombstone : le retrait se propage aux autres appareils */
      var complet = sgChargerTout(SG_CLE_LABELS);
      complet.forEach(function (p) {
        if (p && p.id === b.getAttribute("data-pr")) { p.supprime = true; p.dateISO = new Date().toISOString(); }
      });
      sgLabelsSauver(complet);
      sgPrRendreListe();
    }
  });
  sgPrRendreListe();
  /* Arrivée par QR (affichette scannée) : on met le formulaire en avant */
  if (/[?&]src=qr/.test(location.search || "")) {
    el.scrollIntoView && el.scrollIntoView();
    var d = document.createElement("div");
    d.className = "badge acc";
    d.style.cssText = "display:inline-block;margin-top:10px";
    d.textContent = "Bienvenue ! Rafraîchissez votre affichette ci-dessous : elle restera visible 60 jours de plus.";
    el.querySelector(".card").appendChild(d);
  }
}

