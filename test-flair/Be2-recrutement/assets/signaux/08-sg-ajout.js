/* ---------- Ajout d'un signal (avec déduplication : rafraîchir, jamais dupliquer) ---------- */
function sgAjouter(s, cb) {
  var liste = sgCharger();
  var dup = null;
  /* P64 (UX2, charte règle « un écran une action ») : les signaux rapides
     « ici » (s.brut) ne sont PAS dédupliqués — deux endroits différents du
     bassin peuvent recruter en même temps ; la qualification humaine reste
     le filtre (doctrine : tout signalement est « à qualifier »). */
  if (!s.brut) for (var i = 0; i < liste.length; i++) {
    if (sgNorm(liste[i].entreprise) === sgNorm(s.entreprise) && sgNorm(liste[i].metier) === sgNorm(s.metier) && !sgPerime(liste[i])) { dup = liste[i]; break; }
  }
  if (dup) {
    dup.dateISO = new Date().toISOString();
    dup.duree = s.duree || dup.duree;
    dup.texte = s.texte || dup.texte;
    dup.source = dup.source + " · rafraîchi";
    if (s.contrat) dup.contrat = s.contrat;
    if (s.remuneration) dup.remuneration = s.remuneration;
    if (s.codeOffre && !dup.codeOffre) dup.codeOffre = s.codeOffre; /* code de modification de l annonce */
    if (s.heures) dup.heures = s.heures;
    if (s.photo) dup.photo = s.photo;
    if (s.lat) { dup.lat = s.lat; dup.lon = s.lon; }
    if (s.prenom) dup.prenom = s.prenom;
    if (s.siret) dup.siret = s.siret;
    if (s.email) dup.email = s.email;
    if (s.contactNom) dup.contactNom = s.contactNom;
    if (s.contactFonction) dup.contactFonction = s.contactFonction;
    if (s.contactTel) dup.contactTel = s.contactTel;
    if (s.contactMail) dup.contactMail = s.contactMail;
    if (!sgSauver(liste)) return { erreur: "stockage plein" };
    return { rafraichi: true, signal: dup };
  }
  s.id = "S-" + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 36).toString(36);
  s.dateISO = new Date().toISOString();
  if (!s.duree) s.duree = s.source === "QR employeur" || s.source === "Déclaration employeur" ? SG_DUREE_EMPLOYEUR : SG_DUREE_CAPTURE;
  liste.unshift(s);
  if (!sgSauver(liste)) {
    /* quota dépassé : stocker sans la photo plutôt que perdre le signal */
    s.photo = null;
    if (!sgSauver(liste)) return { erreur: "stockage plein" };
    return { signal: s, photoEcartee: true };
  }
  return { signal: s };
}
function sgRafraichir(id) {
  var liste = sgCharger();
  var s = liste.filter(function (x) { return x.id === id; })[0];
  if (!s) return;
  s.dateISO = new Date().toISOString();
  s.source = s.source.replace(new RegExp(" · rafraîchi", "g"), "") + " · rafraîchi";
  sgSauver(liste); sgRendreTout();
}
function sgSupprimer(id) {
  if (!confirm("Supprimer ce signal de la carte ?")) return;
  /* tombstone : la suppression se propage aux autres appareils */
  var complet = sgChargerTout(SG_CLE);
  var vu = false;
  complet.forEach(function (x) {
    if (x && x.id === id) { vu = true; x.supprime = true; x.dateISO = new Date().toISOString(); }
  });
  if (!vu) return;
  sgSauver(complet);
  sgRendreTout();
}

