/* ---------- Liste des signaux ---------- */
/* Complément d'offre saisi par l'opérateur (Suivi des Employeurs) :
   même clé que la fiche employeur (nom en minuscules). */
function sgInfoEmployeur(nom) {
  if (typeof emplInfoCharger !== "function") return null;
  var k = (nom || "").trim().toLowerCase();
  if (!k) return null;
  try { return (emplInfoCharger() || {})[k] || null; } catch (e) { return null; }
}
function sgCarteSignal(s, avecActions, avecCand) {
  var photo = s.photo ? ' <img src="' + s.photo + '" alt="Photo de l\u2019affichette" style="height:38px;border-radius:6px;border:1px solid var(--bord,#ddd);vertical-align:middle">' : "";
  return '<div class="ligne-ent" data-sgligne="' + esc(s.id) + '" style="' + (sgPerime(s) ? "opacity:0.5" : "") + '">' +
    '<div class="infos"><b>' + esc(s.metier) + "</b>" +
    (s.contrat ? " · " + esc(s.contrat) : "") + (s.heures ? " · " + esc(String(s.heures)) + " h/sem" : "") +
    ' · ' + esc(s.entreprise) + " " + photo +
    '<small>' + esc(s.commune) + " · " + esc(String(s.dateISO).slice(0, 10)) + " · " + esc(s.source) +
    (s.rome ? " · ROME " + esc(s.rome) : "") + (s.texte ? " · « " + esc(String(s.texte).slice(0, 90)) + " »" : "") +
    (s.qualifie && s.precisEmploi ? " · Emploi : " + esc(String(s.precisEmploi).slice(0, 80)) : "") +
    (s.qualifie && s.precisCandidat ? " · Candidat : " + esc(String(s.precisCandidat).slice(0, 80)) : "") +
    (s.qualifie && s.competences && s.competences.length ? " · Compétences : " + esc(s.competences.slice(0, 4).join(", ")) : "") +
    (sgInfoEmployeur(s.entreprise) ? '<div style="font-size:0.82rem;margin-top:4px"><b>💡 Bon à savoir :</b> ' + esc(sgInfoEmployeur(s.entreprise).texte) + "</div>" : "") +
    (s.demo ? " · démonstration" : "") + "</small></div>" +
    '<div style="text-align:right">' +
    (sgAPublier(s) ? '<span class="badge">À qualifier · hors carte</span><br>' : "") +
    '<span class="badge ' + (sgPerime(s) ? "" : "acc") + '">' + esc(sgLibelleFraicheur(s)) + "</span>" +
    (avecActions ? '<br><button class="btn ghost" style="margin-top:5px" data-sg="rafraichir" data-id="' + esc(s.id) + '">Rafraîchir</button>' +
      (sgAPublier(s)
        ? '<button class="btn" style="margin-top:5px;margin-left:4px" data-sg="qualifier" data-id="' + esc(s.id) + '">Qualifier</button>'
        : "") +
      '<button class="btn ghost" style="margin-top:5px;margin-left:4px" data-sg="supprimer" data-id="' + esc(s.id) + '">Supprimer</button>' : "") +
    (avecCand && !sgPerime(s) && !sgAPublier(s)
      ? '<br><button class="btn" style="margin-top:6px" data-sg="moi" data-id="' + esc(s.id) + '">C\u2019est pour moi !</button>'
      : "") +
    "</div></div>";
}
function sgRendreListes() {
  /* actions (Rafraîchir / Supprimer / Qualifier) : opérateur uniquement ;
     la liste citoyenne n'affiche que « C'est pour moi ! » */
  var conts = [["sgListe", false, false, true], ["sgListePro", true, true, false]];
  conts.forEach(function (c) {
    var el = document.getElementById(c[0]);
    if (!el) return;
    var f = document.getElementById(c[0] + "Filtre");
    var sel = (f && f.value && f.value !== "toutes") ? f.value : null;
    var liste = sgCharger().filter(function (s) { return !sel || s.commune === sel; });
    /* La liste citoyenne ne montre que les signaux publiés ;
       la liste opérateur montre aussi les affichettes à qualifier. */
    if (!c[2]) liste = liste.filter(sgVisible);
    var frais = liste.filter(function (s) { return !sgPerime(s); });
    if (!liste.length) { el.innerHTML = '<p class="muted">Aucun signal' + (sel ? " sur " + esc(sel) : "") + ". Capturez une affichette ou scannez un QR employeur.</p>"; return; }
    el.innerHTML =
      (sel ? '<p class="muted">Filtré sur ' + esc(sel) + ' · <button class="btn ghost" style="padding:2px 8px" data-sg="deselect">toutes les communes</button></p>' : "") +
      frais.map(function (s) { return sgCarteSignal(s, c[1], c[3]); }).join("") +
      (liste.length - frais.length
        ? '<p class="muted" style="margin-top:8px">' + (liste.length - frais.length) + " signal(aux) périmé(s), retiré(s) de la carte vivante :</p>" +
          liste.filter(function (s) { return sgPerime(s); }).map(function (s) { return sgCarteSignal(s, c[1]); }).join("")
        : "");
  });
}

