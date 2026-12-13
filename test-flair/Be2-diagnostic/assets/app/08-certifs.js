/* ===== Certifications RNCP / RS France Compétences (open data, export 28/11/2026) ===== */
const NIV_CERT = { "Sans diplôme": 3, "CAP / BEP": 3, "Baccalauréat": 4, "Bac+2 (BTS, DUT, BUT)": 5, "Bac+3 (licence)": 6, "Bac+5 et plus": 8 };
function nivMaxCert() { return NIV_CERT[S.niveau] || 4; }
function certifsOf(j) { return (window.CERTIFS || {})[CODES[j]] || []; }
function certifsHTML(j, max) {
  const l = certifsOf(j);
  if (!l.length) return "";
  const nm = nivMaxCert();
  const pills = l.slice(0, max || 6).map((c) => {
    const atteignable = c[2] && c[2] <= nm;
    return `<span class="pill ${atteignable ? "ok" : ""}" style="${atteignable ? "" : "background:var(--chip);color:var(--muted)"}" title="${c[0] === "RS" ? "Répertoire spécifique" : "Titre RNCP niveau " + c[2]}${c[4] ? " · accessible par expérience (VAE)" : ""}">${c[1]}${c[2] ? " · niv. " + c[2] : ""}${c[4] ? " · VAE" : ""} · ${esc(c[3])}</span>`;
  }).join(" ");
  const extra = l.length > (max || 6) ? ` <span class="pill" style="background:var(--chip);color:var(--muted)">+ ${l.length - (max || 6)}</span>` : "";
  return `<div><b class="info">🏅 certifications <a href="https://www.data.gouv.fr/fr/datasets/repertoire-national-des-certifications-professionnelles-et-repertoire-specifique/" target="_blank" rel="noopener" title="Dernier export CSV France Compétences intégré : 07/12/2026 (dernier publié) · certifications RNCP actives avec niveau et accès VAE">France Compétences</a> :</b> ${pills}${extra}</div>`;
}

/* ===== Contraintes et préférences de conditions de travail (détection heuristique ROME) ===== */
const CONTRAINTES = [
  { id: "depl", l: "Déplacements professionnels", kw: ["deplacement", "deplacer", "conduire", "conduite de", "livraison", "livrer", "tournee", "a domicile", "au domicile", "terrain", "etranger", "mission chez le client"] },
  { id: "inter", l: "Contrat intermittent (spectacle)", kw: ["spectacle"], dom: ["L"] },
  { id: "debout", l: "Station debout prolongée", kw: ["debout", "derriere un comptoir"], titre: ["vendeur", "vendeuse", "caisse", "cuisine", "serveur", "serveuse", "barman", "boucher", "boulanger", "patissier", "poissonnier", "charcutier", "coiffeur", "coiffeuse", "estheticien", "estheticienne", "floriste", "fleuriste", "fromager"], dom: ["G"] },
  { id: "nuit", l: "Travail de nuit", kw: ["de nuit", "la nuit", "nocturne"] },
  { id: "ext", l: "Travail en extérieur", kw: ["exterieur", "plein air", "terrain", "chantier", "culture de", "recolte", "peche", "jardin", "foret", "espaces verts", "travaux publics", "bord de mer", "elevage"], dom: ["A", "F"] },
  { id: "astr", l: "Astreinte / intervention en urgence", kw: ["astreinte", "de garde", "permanence", "urgence", "urgent", "depannage"] },
  { id: "sais", l: "Travail saisonnier", kw: ["saisonnier", "saisonnal", "saison touristique", "hiver", "estival", "vendange", "cueillette"] },
  { id: "decal", l: "Horaires décalés (2×8, 3×8, continu)", kw: ["continu", "decale", "2x8", "3x8", "quart", "cycle"], dom: ["H", "N"] },
  { id: "chgt", l: "Port et manipulation de charges lourdes", kw: ["manutention", "charger", "decharger", "soulever", "charges", "palette", "colis", "portage", "sac de", "deplacer des materiaux"] },
  { id: "frac", l: "Horaires fractionnés (coupures)", kw: ["fractionne", "coupure"], dom: ["G"] },
  { id: "posp", l: "Position pénible (accroupi, hauteur, souterrain)", kw: ["penible", "accroupi", "genoux", "agenouil", "echafaudage", "echelle", "en hauteur", "souterrain", "fouille", "posture"] },
  { id: "we", l: "Week-ends et jours fériés", kw: ["week end", "weekend", "dimanche", "ferie", "samedi"], dom: ["G", "D", "L", "N"] },
  { id: "tele", l: "Télétravail impossible (présentiel exigé)", domPresentiel: ["A", "B", "D", "F", "G", "H", "I", "J", "K", "L", "N"] },
  { id: "vac", l: "Travail durant les vacances scolaires (enseignement, animation)", kw: ["scolaire", "vacances", "loisirs", "animateur", "animateur", "enseignant", "professeur", "colonie", "periscolaire", "creche", "maternelle", "centre aere"] },
];
const _cacheCt = [];
/* P31 : suggestions de préférences de travail repérées automatiquement dans
   le récit (étape 1) : mentionner « de nuit », « tournées », « manutention »…
   signale une condition vécue, donc probablement à éviter pour la suite.
   Simple proposition affichée dans la tuile 5, jamais cochée à la place de
   l'utilisateur. */
function suggestionsContraintes() {
  const t = norm(((S.texteC || "") + " " + (S.texteL || ""))).replace(/['’-]+/g, " ");
  if (!t.trim()) return [];
  const out = [];
  CONTRAINTES.forEach((c, ci) => {
    if (!c.kw || (S.contraintes || []).includes(ci)) return;
    if (c.kw.some((k) => t.indexOf(k) >= 0)) out.push(ci);
  });
  return out.slice(0, 4);
}
