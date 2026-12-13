/* ===== Volet « Être contacté » + RGPD (P19) =====
   Diagnostic 100 % local (localStorage). Ce volet est facultatif et jamais
   bloquant : sans lui, tous les résultats restent accessibles.
   Bases légales distinctes :
   - transmission à Be#apps = consentement explicite (art. 6.1.a RGPD), case
     unique ci-dessous, horodatée côté serveur au moment de l'envoi ;
   - transmission du profil à une entreprise = SECOND consentement, jamais
     anticipé : au moment d'une opportunité, un conseiller Be#apps contacte la
     personne, présente l'entreprise et recueille un accord nominatif, tracé
     (1 opportunité = 1 accord, valable pour l'entreprise présentée seule).
   Minimisation : nom, prénom, e-mail, téléphone, ville uniquement ; jamais de
   données sensibles ; le récit de vie brut n'est jamais transmis, seul le
   dossier d'orientation résumé l'accompagne. Conservation : 24 mois maximum
   depuis le dernier contact, renouvelés par interaction ; retrait possible à
   tout moment aussi simple que le consentement. */
const RGPD_CONTACT_EMAIL = "contact@be-apps.fr";
/* P20 : la tuile « Être contacté » est obligatoire pour afficher les résultats.
   Contrôle local (aucun envoi serveur requis pour débloquer). */
function contactValide() {
  const c = S.contact || {};
  return !!(c.consentement && c.prenom && c.nom && c.ville &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((c.email || "").trim()) &&
    /^(\+?\d[\d .-]{7,14}\d)$/.test((c.tel || "").trim()));
}
/* P26 : dossier résumé transmis à l'IA pour l'analyse globale.
   Libellés et scores uniquement : jamais le récit brut, jamais les
   coordonnées (elles partent seulement vers /api/be3-contact). */
function dossierIA() {
  const idx = [];
  S.retenus.forEach((f) => clesFiche(f).forEach((sIdx) => { if (!idx.includes(sIdx)) idx.push(sIdx); }));
  S.detC.forEach((sIdx) => { if (!idx.includes(sIdx)) idx.push(sIdx); });
  const an = analyseCandidat();
  return {
    niveau: S.niveau || null,
    competences_fortes: idx.filter((i) => !S.off.includes(i)).map((i) => LABELS[i]).slice(0, 30),
    competences_transverses: S.added.map((i) => LABELS[i]).slice(0, 20),
    savoirs_etre: S.softs.map((si) => (SOFTS[si] ? SOFTS[si].l : "")).filter(Boolean).slice(0, 12),
    activites_non_souhaitees: (S.nonVoulus || []).map((ci) => NON_VOULUS[ci].l),
    contraintes_travail: (S.contraintes || []).map((ci) => CONTRAINTES[ci].l),
    grille_motivationnelle: typeof motivActive !== "undefined" && motivActive() ? S.motiv.map((v, ai) => ({ axe: GRILLE_MOTIV[ai].l, score: v })) : [],
    top5_metiers: an ? an.topFiches.slice(0, 5).map((r) => ({ titre: TITLES[r.j], concordance: Math.round(r.score * 100), acces: classerPasserelle(r, an) })) : [],
  };
}
/* Carte « analyse globale IA » affichée en tête des résultats candidat. */
function iaGlobaleHTML() {
  const g = S.iaGlobale;
  if (!g || !g.synthese) return "";
  const html = esc(g.synthese)
    .replace(/^##\s*(.+)$/gm, "<h3>$1</h3>")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/^\s*[-*]\s+(.+)$/gm, "• $1");
  return `<div class="carte" style="margin-top:14px" id="carte-ia-globale">
    <h2>🤖 Analyse globale de votre profil <span class="pill" style="background:var(--chip);color:var(--muted)">IA Be#apps${g.date ? " · " + esc(g.date) : ""}</span></h2>
    <div class="desc">${html}</div>
    <p class="note">Analyse générée par l'IA de Be#apps à partir de votre dossier d'orientation résumé (compétences fortes, transverses, savoirs-être, grille motivationnelle, top 5). Elle prépare le travail du conseiller qui vous recontactera ; elle ne remplace pas un accompagnement humain.</p>
  </div>`;
}
/* P27 : complétude des tuiles obligatoires avant l'analyse. Les tuiles non
   marquées « facultatif » doivent être renseignées : 1 identité, 2 savoir-faire,
   3 transverses, 4 moteurs, 7 niveau (les tuiles 5 et 6 sont facultatives).
   Renvoie la liste des tuiles incomplètes, vide si tout est prêt. */
function tuilesManquantes() {
  const m = [];
  if (!((S.texteC || "").trim() || (S.texteL || "").trim()))
    m.push("1 · Ce que je suis : racontez-vous en quelques lignes (parcours ou loisirs)");
  if (!S.retenus.length)
    m.push("2 · Ce que je sais faire : retenez au moins un métier (recherche en haut de page ou suggestion de l'étape 1)");
  if (!S.added.length)
    m.push("3 · Mes compétences transverses : retenez celles que vous maîtrisez");
  if (typeof motivActive !== "undefined" && !motivActive())
    m.push("4 · Ce qui me motive : positionnez la grille motivationnelle");
  if (!S.niveau)
    m.push("7 · Mon niveau de formation : choisissez votre niveau");
  return m;
}
function carteContactHTML() {
  const c = S.contact || {};
  return `<div class="carte" style="margin-top:14px" id="carte-contact">
    <h2>Me faire accompagner <span class="pill warn">obligatoire pour afficher vos résultats</span></h2>
    <p class="desc">Vos résultats ne s'affichent qu'une fois cette tuile complétée : c'est le moyen pour Be#apps de vous recontacter et de vous orienter vers un conseiller compétent qui prendra en charge votre dossier. Les données saisies restent sur votre ordinateur tant que vous ne cliquez pas « Autoriser Be#apps à me contacter » ; ce clic vérifie d'abord que vos tuiles obligatoires sont complètes, puis transmet vos coordonnées, lance l'<b>analyse globale de votre dossier par l'IA</b> de Be#apps et ouvre vos résultats.</p>
    <div class="lig-param" style="flex-wrap:wrap;gap:6px">
      <input id="ct-prenom" placeholder="Prénom" style="flex:1 1 140px" value="${esc(c.prenom || "")}">
      <input id="ct-nom" placeholder="Nom" style="flex:1 1 140px" value="${esc(c.nom || "")}">
      <input id="ct-email" type="email" placeholder="Adresse e-mail" style="flex:1 1 200px" value="${esc(c.email || "")}">
      <input id="ct-tel" type="tel" placeholder="Téléphone" style="flex:1 1 140px" value="${esc(c.tel || "")}">
      <input id="ct-ville" placeholder="Ville" style="flex:1 1 140px" value="${esc(c.ville || "")}">
    </div>
    <div class="lig-skill" style="border-bottom:none;margin-top:8px"><input type="checkbox" id="ct-consent" ${c.consentement ? "checked" : ""}><label for="ct-consent">J'accepte que mes coordonnées et mon dossier d'orientation soient conservés par Be#apps, pendant 24 mois maximum, <b>pour me contacter et m'accompagner</b>. Mon profil ne sera proposé à une entreprise qu'avec mon accord explicite, recueilli au cas par cas au moment de l'opportunité. Je peux me retirer à tout moment via « gérer mes données » ou ${esc(RGPD_CONTACT_EMAIL)}.</label></div>
    <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <button class="btn plein" id="btn-contact-envoi">✉ Autoriser Be#apps à me contacter</button>
      <button class="btn" id="btn-rgpd">🔐 Gérer mes données</button>
      <span class="note" id="ct-msg">${c.envoye ? "Coordonnées transmises le " + esc(c.envoye) + " · conservées 24 mois · retrait à tout moment via « gérer mes données »." : ""}</span>
    </div>
    <p class="note" style="margin-top:6px">Vos données ne sont ni vendues ni utilisées à des fins publicitaires. Aucune donnée sensible n'est collectée. Politique de confidentialité détaillée : bouton « 🔐 Gérer mes données ».</p>
  </div>`;
}
function wireContact(g) {
  const zone = g.querySelector("#carte-contact");
  if (!zone) return;
  let contactOuvert = contactValide();
  const sv = () => {
    S.contact = {
      prenom: $("ct-prenom").value, nom: $("ct-nom").value, email: $("ct-email").value,
      tel: $("ct-tel").value, ville: $("ct-ville").value,
      consentement: $("ct-consent").checked,
      envoye: (S.contact && S.contact.envoye) || null,
    };
    sauverS();
    /* P20 : les résultats se débloquent dès que la tuile est complète et consentie */
    const ok = contactValide();
    if (ok !== contactOuvert) { contactOuvert = ok; renderDroite(); }
  };
  ["ct-prenom", "ct-nom", "ct-email", "ct-tel", "ct-ville"].forEach((id) => $(id).addEventListener("input", sv));
  $("ct-consent").addEventListener("change", sv);
  $("btn-contact-envoi").addEventListener("click", async () => {
    const c = {
      prenom: $("ct-prenom").value.trim(), nom: $("ct-nom").value.trim(),
      email: $("ct-email").value.trim(), tel: $("ct-tel").value.trim(), ville: $("ct-ville").value.trim(),
      consentement: $("ct-consent").checked,
    };
    const msg = $("ct-msg");
    /* P27 : le bouton lance l'analyse : il valide d'abord la complétude des
       tuiles obligatoires (non marquées « facultatif »), puis les champs
       de contact, avant d'analyser et d'ouvrir les résultats. */
    const manq = tuilesManquantes();
    if (manq.length) {
      msg.textContent = "Analyse impossible : complétez d'abord les tuiles ci-dessus.";
      alert("Complétez d'abord vos tuiles obligatoires :\n\n· " + manq.join("\n· ") + "\n\nLes tuiles 5 et 6 restent facultatives.");
      return;
    }
    if (!c.consentement) { msg.textContent = "Cochez d'abord la case de consentement : sans elle, rien n'est transmis."; return; }
    if (!c.prenom || !c.nom || !c.ville) { msg.textContent = "Nom, prénom et ville sont nécessaires pour vous recontacter."; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) { msg.textContent = "Adresse e-mail invalide."; return; }
    if (!/^(\+?\d[\d .-]{7,14}\d)$/.test(c.tel)) { msg.textContent = "Numéro de téléphone invalide (format français ou international)."; return; }
    msg.textContent = "Envoi en cours…";
    /* dossier d'orientation résumé (jamais le récit brut) : top 5 + grille motivationnelle */
    const an = analyseCandidat();
    const top5 = an ? an.topFiches.slice(0, 5).map((r) => ({ code: CODES[r.j], titre: TITLES[r.j], pct: Math.round(r.score * 100), passerelle: classerPasserelle(r, an), ia: EXPO_IA[CODES[r.j]] || null })) : [];
    try {
      const resp = await fetch("/api/be3-contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...c, date: new Date().toISOString(), dossier: { niveau: S.niveau || null, grille: motivActive() ? S.motiv.map((v, ai) => ({ axe: GRILLE_MOTIV[ai].l, v })) : [], top5, source: APP_NOM } }),
      });
      if (!resp.ok) throw new Error("http " + resp.status);
      const j = await resp.json();
      S.contact = { ...c, consentement: true, envoye: (j && j.recu) || new Date().toLocaleDateString("fr-FR") };
      sauverS();
      msg.textContent = "Coordonnées transmises le " + S.contact.envoye + " · analyse IA de votre profil en cours…";
      /* P26 : le clic « Autoriser Be#apps à me contacter » lance aussi
         l'analyse globale du dossier par l'IA (route dédiée, dossier
         résumé sans récit brut ni coordonnées). */
      try {
        const r2 = await fetch("/api/be3-ia-analyse", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ consentement: true, dossier: dossierIA() }),
        });
        const j2 = await r2.json().catch(() => ({}));
        if (r2.ok && j2.synthese) {
          S.iaGlobale = { synthese: j2.synthese, date: S.contact.envoye };
          sauverS();
          msg.textContent = "Coordonnées transmises · analyse IA prête : elle s'affiche en tête de vos résultats.";
          renderDroite();
        } else {
          msg.textContent = "Coordonnées transmises le " + S.contact.envoye + " · analyse IA indisponible (" + ((j2 && j2.erreur) || "erreur serveur") + ") · conservées 24 mois.";
        }
      } catch (e2) {
        msg.textContent = "Coordonnées transmises le " + S.contact.envoye + " · analyse IA injoignable : relancez le bouton plus tard · conservées 24 mois.";
      }
      /* P27 : après l'analyse, ouvrir la page des résultats */
      S.vuePage = "resultats";
      if (typeof renderAll === "function") renderAll();
      else renderDroite();
    } catch (e) {
      msg.textContent = "Serveur Be#apps injoignable : rien n'a été transmis. Relancez plus tard ou écrivez à " + RGPD_CONTACT_EMAIL + ".";
    }
  });
  $("btn-rgpd").addEventListener("click", modaleRGPD);
}
function modaleRGPD() {
  const ex = document.querySelector("#modale-rgpd");
  if (ex) { ex.remove(); return; }
  const m = document.createElement("div");
  m.id = "modale-rgpd";
  m.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:60;padding:16px";
  m.innerHTML = `<div class="carte" style="max-width:560px;max-height:86vh;overflow:auto">
    <h2>🔐 Vos données, vos droits</h2>
    <p class="desc"><b>Ce qui reste local :</b> l'ensemble du diagnostic (récit de vie, métiers, grille motivationnelle, contraintes) est enregistré uniquement dans votre navigateur (localStorage), sur votre ordinateur. Rien ne quitte votre machine sans le formulaire « Me faire accompagner ».</p>
    <p class="desc"><b>Ce que vous partagez (obligatoire pour afficher les résultats) :</b> nom, prénom, e-mail, téléphone, ville et un dossier d'orientation résumé (top 5 des métiers, niveaux de passerelles, grille motivationnelle), conservés 24 mois maximum depuis votre dernier contact, renouvelés par nouvelle interaction. Base légale : votre consentement (art. 6.1.a RGPD), horodaté à l'envoi.</p>
    <p class="desc"><b>Vers les entreprises :</b> votre profil n'est jamais transmis à une entreprise automatiquement. Quand un conseiller Be#apps identifie une opportunité (poste, immersion PMSMP), il vous contacte, vous présente l'entreprise et la proposition, et recueille votre accord explicite, nominatif et tracé avant tout envoi. Une opportunité = un accord ; l'accord ne vaut que pour l'entreprise présentée.</p>
    <p class="desc"><b>Vos droits :</b> information, accès, rectification, effacement, portabilité, retrait du consentement à tout moment et opposition. Vous les exercez directement ici, ou par e-mail à ${esc(RGPD_CONTACT_EMAIL)} (délai de réponse : 1 mois). Aucune revente de données, aucun profilage publicitaire, aucune donnée sensible collectée.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="btn" id="rgpd-retirer">↩ Retirer mon consentement et effacer mes coordonnées</button>
      <button class="btn" id="rgpd-effacer-local">🗑 Effacer tout mon profil local</button>
      <button class="btn plein" id="rgpd-fermer">Fermer</button>
    </div>
  </div>`;
  document.body.appendChild(m);
  m.addEventListener("click", (e) => { if (e.target === m) m.remove(); });
  m.querySelector("#rgpd-fermer").addEventListener("click", () => m.remove());
  m.querySelector("#rgpd-retirer").addEventListener("click", async () => {
    const c = S.contact || {};
    if (c.envoye) {
      try { await fetch("/api/be3-contact-retrait", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: c.email }) }); } catch (e) {}
    }
    S.contact = { prenom: "", nom: "", email: "", tel: "", ville: "", consentement: false, envoye: null };
    sauverS();
    m.remove();
    alert("Consentement retiré : vos coordonnées ont été effacées localement" + (c.envoye ? " et la demande d'effacement serveur a été enregistrée." : "."));
    renderGauche();
  });
  m.querySelector("#rgpd-effacer-local").addEventListener("click", () => { m.remove(); toutEffacer(); });
}
