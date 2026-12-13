/* ---------- Capture citoyenne ---------- */
/* P64 (UX2, charte UX) : l'écran signalement s'ouvre sur DEUX modalités —
   « Signaler ici » (un tape : GPS + horodatage, pensé véhicule, signal
   brut à qualifier) et « Piéton » (formulaire complet historique). */
function sgRendreCapture() {
  var el = document.getElementById("sgCapture");
  if (!el) return;
  el.innerHTML =
    '<h3>Je signale un recrutement</h3>' +
    '<button class="btn" style="display:block;width:100%;margin-top:14px;padding:18px 16px;font-size:1.25rem;font-weight:800" onclick="sgSignalerIci()">Signaler un recrutement ici</button>' +
    '<p class="muted" style="margin-top:6px;font-size:0.82rem">Un seul geste : position GPS + horodatage. Vu sur un camion, un chantier, une vitrine — tapez, c\'est pris.</p>' +
    '<button class="btn ghost" style="display:block;width:100%;margin-top:14px;padding:14px 16px;font-size:1.05rem" onclick="sgRendreFormulaire()">Piéton / marche — formulaire complet</button>' +
    '<p class="muted" style="margin-top:6px;font-size:0.82rem">Devant l\'affiche : photo, lecture auto du texte, entreprise, métier détecté.</p>' +
    '<p class="muted" style="margin-top:14px;font-size:0.75rem">⚠ Conducteur : ne signalez pas en conduisant — confiez le geste à un passager ou arrêtez-vous. Tout signalement est vérifié et qualifié par le référent emploi avant publication sur la carte.</p>';
}
function sgSignalerIci() {
  var el = document.getElementById("sgCapture");
  if (!el) return;
  el.innerHTML = '<h3>Signaler ici</h3><p class="muted" style="margin-top:8px">Localisation en cours…</p>';
  if (!navigator.geolocation) { sgIciConfirmer(null, null); return; }
  navigator.geolocation.getCurrentPosition(function (p) {
    /* commune la plus proche (même logique que le GPS du formulaire) */
    var meilleur = null, dm = Infinity;
    sgCommunesToutes().forEach(function (k) {
      var c = sgCoordToutes(k);
      if (!c) return;
      var d = (c[0] - p.coords.latitude) * (c[0] - p.coords.latitude) + (c[1] - p.coords.longitude) * (c[1] - p.coords.longitude);
      if (d < dm) { dm = d; meilleur = k; }
    });
    sgIciConfirmer({ lat: p.coords.latitude, lon: p.coords.longitude }, meilleur);
  }, function () { sgIciConfirmer(null, null); }, { timeout: 8000 });
}
function sgIciConfirmer(gps, commune) {
  var el = document.getElementById("sgCapture");
  if (!el) return;
  var prenom = "";
  try { prenom = localStorage.getItem("be2-sgPrenom") || ""; } catch (e) {}
  var communes = sgCommunesToutes();
  el.innerHTML =
    '<h3>C\'est noté ici' + (commune ? ' — ' + esc(commune) : '') + '</h3>' +
    (gps
      ? '<p class="muted" style="margin-top:6px">Position enregistrée ✓. Précisez si vous le souhaitez (tout est facultatif) :</p>'
      : '<p class="muted" style="margin-top:6px">Position indisponible : choisissez la commune (le reste est facultatif) :</p>') +
    '<div class="grid g2" style="gap:10px;margin-top:10px">' +
    '<div>' +
      '<label class="fl">C\'était quoi ? <span class="muted">(facultatif)</span></label>' +
      '<div id="sgIciChips" style="display:flex;flex-wrap:wrap;gap:6px">' +
        ["Affichette vitrine", "Véhicule / camion", "Panneau de chantier", "Bouche à oreille"].map(function (s) {
          return '<button type="button" class="btn ghost" style="font-size:0.85rem;padding:6px 12px" onclick="sgIciChoisir(this,\'' + s.replace(/'/g, "\\'") + '\')">' + s + '</button>';
        }).join("") +
      '</div>' +
      '<label class="fl" style="margin-top:10px">Entreprise ou lieu <span class="muted">(facultatif)</span></label>' +
      '<input id="sgIciEntreprise" placeholder="Ex. : Métaltech, chantier de la gare…">' +
      '<label class="fl" style="margin-top:10px">Votre prénom <span class="muted">(facultatif, jamais publié)</span></label>' +
      '<input id="sgIciPrenom" value="' + esc(prenom) + '" placeholder="Ex. : Michel">' +
    '</div>' +
    '<div>' +
      '<label class="fl">Commune</label>' +
      (gps && commune
        ? '<input readonly value="' + esc(commune) + '">'
        : '<select id="sgIciCommune" style="width:100%"><option value="">— choisir —</option>' + communes.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join("") + '</select>') +
      '<p class="muted" style="margin-top:8px;font-size:0.78rem">Le signal part tel quel : le référent emploi le vérifie et le qualifie avant publication sur la carte.</p>' +
      '<button class="btn" style="display:block;width:100%;margin-top:10px;padding:16px;font-size:1.15rem;font-weight:800" onclick="sgIciEnvoyer()">C\'est noté ✓</button>' +
      '<button class="btn ghost" style="display:block;width:100%;margin-top:8px" onclick="sgRendreCapture()">← Retour</button>' +
    '</div></div>';
  window._sgIciGPS = gps;
  window._sgIciCommune = (gps && commune) ? commune : null;
  window._sgIciSource = null;
}
function sgIciChoisir(btn, source) {
  window._sgIciSource = source;
  var chips = document.getElementById("sgIciChips");
  if (chips) Array.prototype.forEach.call(chips.querySelectorAll("button"), function (b) { b.style.fontWeight = ""; b.style.background = ""; });
  btn.style.fontWeight = "800";
  try { btn.style.background = "#fde68a"; } catch (e) {}
}
function sgIciEnvoyer() {
  var ent = (document.getElementById("sgIciEntreprise") || {}).value || "";
  ent = String(ent).trim();
  var prenom = (document.getElementById("sgIciPrenom") || {}).value || "";
  prenom = String(prenom).trim();
  var commune = window._sgIciCommune;
  var selC = document.getElementById("sgIciCommune");
  if (selC) commune = selC.value || "";
  if (!commune) { alert("Choisissez la commune (ou autorisez la position)."); return; }
  if (prenom) { try { localStorage.setItem("be2-sgPrenom", prenom); } catch (e) {} }
  var r = sgAjouter({
    brut: true, /* P64 : signal rapide, pas de dédoublonnage, à qualifier */
    entreprise: ent || "(signal rapide)",
    commune: commune,
    metier: "", rome: "",
    texte: "Signal rapide « ici »" + (ent ? " — " + ent : "") + " (sans photo, sans texte) : à qualifier par le référent emploi.",
    source: window._sgIciSource || "Signal d'activité",
    photo: null, statut: "a-qualifier",
    prenom: prenom, email: "",
    lat: (window._sgIciGPS || {}).lat, lon: (window._sgIciGPS || {}).lon
  });
  if (r.erreur) { alert("Stockage plein : supprimez d'anciens signaux."); return; }
  var el = document.getElementById("sgCapture");
  if (el) el.innerHTML =
    '<h3>Merci' + (prenom ? ' ' + esc(prenom) : '') + ' ✓</h3>' +
    '<p class="muted" style="margin-top:8px">Signal transmis à ' + esc(commune) + '. Le référent emploi le vérifie et le qualifie avant publication sur la carte.</p>' +
    '<button class="btn" style="display:block;width:100%;margin-top:14px;padding:14px;font-size:1.05rem" onclick="sgRendreCapture()">Signaler un autre recrutement</button>' +
    (typeof espace === "function" ? '<button class="btn ghost" style="display:block;width:100%;margin-top:8px" onclick="espace(\'carte\')">Voir la carte vivante →</button>' : '');
  window._sgIciGPS = null; window._sgIciCommune = null; window._sgIciSource = null;
  if (typeof sgRendreTout === "function") sgRendreTout();
}
function sgRendreFormulaire() {
  var el = document.getElementById("sgCapture");
  if (!el) return;
  el.innerHTML =
    '<button class="btn ghost" style="padding:6px 12px;font-size:0.8rem" onclick="sgRendreCapture()">← Les deux modes</button>' +
    '<h3>Piéton — formulaire complet <small>affichette, bouche à oreille, véhicule, chantier… Photo + texte : l\u2019app détecte le métier, date et localise le signal — tout reste sur l\u2019appareil</small></h3>' +
    '<div class="grid g2" style="gap:10px;margin-top:10px">' +
    '<div>' +
      '<label class="fl">Photo de l\u2019affichette <span class="muted">(facultative, comprimée sur l\u2019appareil)</span></label>' +
      '<input type="file" id="sgPhoto" accept="image/*" capture="environment" style="width:100%">' +
      '<img id="sgApercu" style="display:none;margin-top:8px;max-height:140px;border-radius:8px;border:1px solid var(--bord,#ddd)">' +
      '<label class="fl" for="sgTexte">Texte de l\u2019affiche <span class="muted">(tapez ce que vous lisez, ou testez la lecture auto ci-dessous)</span></label>' +
      '<textarea id="sgTexte" placeholder="Ex. : « On recrute soudeur H/F, CDI, nous contacter… »"></textarea>' +
      '<button class="btn ghost" id="sgOcrBtn" style="margin-top:6px">Tenter la lecture auto de la photo (serveur)</button>' +
      '<span id="sgOcrStatut" class="muted" style="margin-left:8px"></span>' +
    '</div>' +
    '<div>' +
      '<label class="fl" for="sgEntreprise">Entreprise ou lieu <span class="muted">(le nom affiché sur l\u2019affiche)</span></label>' +
      '<input id="sgEntreprise" placeholder="Ex. : Métaltech Commentry">' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<div style="flex:1;min-width:150px"><label class="fl">Commune</label><input id="sgCommune" placeholder="Ex. : Moulins, Cusset…">' +
      '<div><label class="fl">&nbsp;</label><button class="btn ghost" id="sgGeoBtn" title="Utiliser la position GPS actuelle pour placer le signal">📌 Ici (GPS)</button></div>' +
      "</div>" +
      '<label class="fl" for="sgSource">Source du signal</label>' +
      '<select id="sgSource" style="width:100%">' +
        '<option>Affichette vitrine</option>' +
        '<option>Bouche à oreille</option>' +
        '<option>Véhicule / camion</option>' +
        '<option>Panneau de chantier</option>' +
        '<option>Tract / flyer</option>' +
        '<option>Réseau social local</option>' +
        '<option>Signal d\u2019activité</option>' +
      "</select>" +
      '<p class="muted" style="margin-top:4px;font-size:0.78rem">Tout signalement, quelle que soit sa source, est vérifié et qualifié par le référent emploi avant publication sur la carte.</p>' +
      '<p class="muted" style="margin-top:2px;font-size:0.78rem">Astuce : appuyez sur « 📌 Ici (GPS) », la commune la plus proche est choisie automatiquement.</p>' +
      '<details style="margin-top:8px"><summary style="cursor:pointer" class="muted">Créditer mon signalement et être informé(e) du recrutement (facultatif)</summary>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">' +
      '<div style="flex:1;min-width:130px"><label class="fl">Votre prénom</label><input id="sgPrenom" placeholder="Ex. : Michel"></div>' +
      '<div style="flex:2;min-width:180px"><label class="fl">Votre email <span class="muted">(facultatif, jamais publié)</span></label><input id="sgEmail" type="email" placeholder="vous@exemple.fr"></div>' +
      '</div>' +
      '<p class="muted" style="margin-top:6px;font-size:0.78rem">Prénom et email ne s\u2019affichent jamais sur la carte : seuls le référent emploi et l\u2019employeur concerné y ont accès. Le signal (photo comprise) est partagé avec le serveur du territoire pour tenir la carte à jour sur tous les appareils.</p>' +
      "</details>" +
      '<label class="fl" for="sgMetierSel">Métier <span class="muted">(détecté depuis le texte, ou tapez : la liste ROME se filtre)</span></label>' +
      '<div style="position:relative">' +
      '<input id="sgMetierSel" autocomplete="off" placeholder="Ex. : soudeur, boulanger, aide à domicile…" style="width:100%">' +
      '<div id="sgMetierListe" style="display:none;position:absolute;left:0;right:0;top:100%;margin-top:2px;z-index:40;background:var(--fond,#fff);border:1px solid var(--bord,#ddd);border-radius:8px;box-shadow:0 6px 16px rgba(0,0,0,.14);max-height:210px;overflow:auto"></div></div>' +
      '<div id="sgDetectBadge" style="margin-top:6px"></div>' +
      '<button class="btn" id="sgPublierBtn" style="margin-top:10px">Transmettre le signal au référent emploi (30 jours) →</button>' +
      '<p class="muted" style="margin-top:6px;font-size:0.8rem">Votre signalement part au référent emploi : il apparaît sur la carte seulement après vérification et qualification. Votre prénom et votre email restent locaux, jamais publiés : ils servent à créditer votre signalement dans le récit de recrutement (« Grâce à …, … a été recruté(e) chez … ») et à vous tenir informé(e) : le référent emploi vous préviendra quand un recrutement aboutira grâce à votre signalement. S\u2019il existe déjà (même entreprise, même métier), il est simplement rafraîchi — jamais dupliqué.</p>' +
    "</div></div>";
  /* Prénom du citoyen mémorisé sur l\u2019appareil : ne pas le redemander à chaque signalement. */
  var pnMemo = null;
  try { pnMemo = localStorage.getItem("be2-sgPrenom"); } catch (e) {}
  if (pnMemo) document.getElementById("sgPrenom").value = pnMemo;
  /* ---------- Texte prédictif du métier : recherche dans le répertoire ROME ---------- */
  var uniquesCap = [];
  (typeof METIERS !== "undefined" ? METIERS : []).concat(SG_MOTIFS).forEach(function (u) {
    if (u && u.metier && !uniquesCap.some(function (d) { return d.metier === u.metier; })) {
      uniquesCap.push({ metier: u.metier, rome: String(u.rome || "").split(",")[0] });
    }
  });
  var inpMetier = document.getElementById("sgMetierSel"), panMetier = document.getElementById("sgMetierListe");
  function majSuggestionsMetier() {
    var q = (inpMetier.value || "").trim().toLowerCase();
    var res = uniquesCap.filter(function (u) {
      return u.metier.toLowerCase().indexOf(q) >= 0 || (q.length >= 3 && u.rome.toLowerCase().indexOf(q) >= 0);
    }).slice(0, 8);
    if (!res.length) { panMetier.style.display = "none"; return; }
    panMetier.innerHTML = res.map(function (u) {
      return '<div class="qr-sugg" data-m="' + esc(u.metier) + '" style="padding:8px 10px;cursor:pointer;border-bottom:1px solid var(--bord,#eee);font-size:.9rem">' +
        esc(u.metier) + (u.rome ? ' <span class="muted" style="font-size:.78rem">· ROME ' + esc(u.rome) + "</span>" : "") + "</div>";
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

  function majDetection() {
    var d = sgDetecterMetier(document.getElementById("sgTexte").value);
    var b = document.getElementById("sgDetectBadge");
    if (d) {
      if (!document.getElementById("sgMetierSel").value) document.getElementById("sgMetierSel").value = d.metier;
      b.innerHTML = '<span class="badge acc">Métier reconnu : ' + esc(d.metier) + "</span> <span class=\\\"badge\\\">ROME " + esc(d.rome) + "</span>";
    } else { b.innerHTML = '<span class="badge">Aucun métier reconnu pour l\u2019instant — tapez-le : la liste ROME se filtre</span>'; }
  }
  document.getElementById("sgTexte").addEventListener("input", majDetection);
  document.getElementById("sgPhoto").addEventListener("change", function () {
    var f = this.files[0];
    var ap = document.getElementById("sgApercu");
    if (!f) { ap.style.display = "none"; return; }
    var fr = new FileReader();
    fr.onload = function () { sgCompresser(fr.result, function (d) { window._sgPhoto = d; ap.src = d; ap.style.display = "block"; }); };
    fr.readAsDataURL(f);
  });
  document.getElementById("sgOcrBtn").addEventListener("click", function () {
    var f = document.getElementById("sgPhoto").files[0], st = document.getElementById("sgOcrStatut");
    if (!f) { st.textContent = "Choisissez d\u2019abord une photo."; return; }
    st.textContent = " Lecture en cours…";
    f.arrayBuffer().then(function (buf) {
      return fetch("/extract?name=" + encodeURIComponent(f.name), { method: "POST", body: buf }).then(function (r) { return r.json(); });
    }).then(function (d) {
      if (d && d.ok && d.text) {
        document.getElementById("sgTexte").value = d.text.slice(0, 400);
        majDetection(); st.textContent = " Texte lu automatiquement ✓ (vérifiez et corrigez).";
      } else { st.textContent = " Lecture auto indisponible : tapez le texte à la main (2 lignes suffisent)."; }
    }).catch(function () { st.textContent = " Lecture auto indisponible hors ligne : tapez le texte à la main."; });
  });
  document.getElementById("sgGeoBtn").addEventListener("click", function () {
    if (!navigator.geolocation) { alert("Position indisponible sur cet appareil."); return; }
    this.textContent = " Localisation…";
    var btn = this;
    navigator.geolocation.getCurrentPosition(function (p) {
      window._sgGPS = { lat: p.coords.latitude, lon: p.coords.longitude };
      /* commune la plus proche : évite de chercher dans la liste */
      var meilleur = null, dm = Infinity;
      sgCommunesToutes().forEach(function (k) {
        var c = sgCoordToutes(k);
        if (!c) return;
        var d = (c[0] - p.coords.latitude) * (c[0] - p.coords.latitude) + (c[1] - p.coords.longitude) * (c[1] - p.coords.longitude);
        if (d < dm) { dm = d; meilleur = k; }
      });
      var selC = document.getElementById("sgCommune");
      if (meilleur && selC) selC.value = meilleur;
      btn.textContent = " Position enregistrée ✓" + (meilleur ? " · commune : " + meilleur : "");
    }, function () { btn.textContent = "📌 Ici (GPS)"; alert("Position refusée ou indisponible : le signal sera placé sur la commune choisie."); }, { timeout: 8000 });
  });
  document.getElementById("sgPublierBtn").addEventListener("click", function () {
    var entreprise = document.getElementById("sgEntreprise").value.trim();
    var metier = document.getElementById("sgMetierSel").value;
    if (!entreprise || !metier || metier === "") { alert("Entreprise et métier sont nécessaires (le métier se détecte dès que vous tapez le texte de l\u2019affiche)."); return; }
    var srcSel = document.getElementById("sgSource");
    var source = (srcSel && srcSel.value) || "Affichette vitrine";
    var prenomCitoyen = (document.getElementById("sgPrenom").value || "").trim();
    try { if (prenomCitoyen) localStorage.setItem("be2-sgPrenom", prenomCitoyen); } catch (e) {}
    var r = sgAjouter({
      entreprise: entreprise, commune: document.getElementById("sgCommune").value,
      metier: metier,
      /* ROME : d'abord le métier choisi dans la liste prédictive, sinon la détection depuis le texte. */
      rome: (uniquesCap.filter(function (u) { return u.metier === metier; })[0] || {}).rome ||
            (sgDetecterMetier(metier) || {}).rome || "",
      texte: document.getElementById("sgTexte").value.trim(),
      source: source, photo: window._sgPhoto || null,
      statut: "a-qualifier", /* tout signalement citoyen : vérifié et qualifié avant publication */
      prenom: prenomCitoyen,
      email: (document.getElementById("sgEmail").value || "").trim(),
      lat: (window._sgGPS || {}).lat, lon: (window._sgGPS || {}).lon
    });
    if (r.erreur) { alert("Stockage plein : supprimez d\u2019anciens signaux."); return; }
    window._sgPhoto = null; window._sgGPS = null;
    var ap = document.getElementById("sgApercu"); if (ap) ap.style.display = "none";
    document.getElementById("sgEntreprise").value = ""; document.getElementById("sgTexte").value = "";
    document.getElementById("sgPrenom").value = ""; document.getElementById("sgEmail").value = "";
    sgRendreTout();
    /* Message posé APRÈS le re-rendu : la carte reconstruit le formulaire, le badge serait sinon effacé. */
    var badge = document.getElementById("sgDetectBadge");
    if (badge) {
      badge.innerHTML = r.rafraichi
        ? '<span class="badge ok">Merci pour votre signalement ! Ce signal existait déjà : il a été rafraîchi (30 nouveaux jours) — jamais dupliqué ✓</span>'
        : (r.photoEcartee
            ? '<span class="badge ok">Merci pour votre signalement ✓<br>Signal transmis (photo non conservée, stockage plein) :<br>vérifié et qualifié par le référent emploi<br>avant publication sur la carte ✓</span>'
            : '<span class="badge ok">Merci pour votre signalement ✓<br>Signal transmis : vérifié et qualifié par le<br>référent emploi avant publication sur la carte ✓</span>');
      if (prenomCitoyen) {
        badge.innerHTML +=
          '<br><span class="badge">Merci ' + esc(prenomCitoyen) + ' ! Vous serez informé(e) de l\u2019aboutissement du recrutement par le référent emploi.</span>';
      }
    }
  });
}
/* compression photo locale : réduite sur l'appareil avant d'être partagée
   avec le serveur du territoire, jamais en pleine résolution */
function sgCompresser(dataURL, cb) {
  var img = new Image();
  img.onload = function () {
    var max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
    var c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    cb(c.toDataURL("image/jpeg", 0.72));
  };
  img.onerror = function () { cb(null); };
  img.src = dataURL;
}

