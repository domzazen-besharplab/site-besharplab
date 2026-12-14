/* ---------- « C\u2019est pour moi ! » : d\u00e9clarer sa candidature depuis un signal frais ---------- */
function sgCandidater(id) {
  var s = sgParId(id);
  if (!s || sgPerime(s) || sgAPublier(s)) return;
  /* bascule vers l\u2019espace candidat et pr\u00e9-remplissage du formulaire \u00ab je cherche un emploi \u00bb */
  if (typeof espace === "function") { try { espace("candidat"); } catch (e) {} }
  function set(fid, val) { var f = document.getElementById(fid); if (f && val) f.value = val; }
  set("ofEntreprise", s.entreprise);
  set("ofPoste", s.metier);
  set("ofSource", s.source || "Affichette qualifi\u00e9e (carte vivante)");
  set("candMetier", s.metier);
  var msg = document.getElementById("candMsg");
  if (msg && !msg.value.trim()) {
    msg.value = "Bonjour, j\u2019ai vu votre affichette \u00ab " + (s.metier || "") + " \u00bb";
    if (s.contrat) msg.value += " (" + s.contrat + (s.heures ? ", " + s.heures + " h" : "") + ")";
    msg.value += " sur la carte vivante du bassin. Ce poste m\u2019int\u00e9resse, voil\u00e0 ma candidature.";
  }
  var sel = document.getElementById("cgVille");
  if (sel && s.commune) {
    for (var i = 0; i < sel.options.length; i++) {
      if (sel.options[i].value === s.commune || sel.options[i].text === s.commune) { sel.selectedIndex = i; break; }
    }
  }
  var nom = document.getElementById("cgNom");
  if (nom) { try { nom.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} nom.focus(); }
}

