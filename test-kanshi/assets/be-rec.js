/* Be#apps — dossier recrutement partagé (chantier P43, jalon 1 : la chaîne)
   Clé localStorage unique « be-rec-v1 », lisible par toutes les apps de la
   même origine (serveur maison). Préfixe distinct des clés existantes
   (be2-*, be5-*, be7-*) pour éviter toute collision.
   Un besoin = { id, origine, entreprise, metier, rome, contrat, heures, commune, cree, statut }
   Cycle de vie (jalon 2, tableau de bord) : signal → fiche-en-cours →
   accueil-a-preparer → embauche → perennise, avec dates datées :
   embaucheLe, perenniseLe (ISO). Ces champs alimentent le délai de
   vacance et la pérennisation à 6/12 mois. */
var BE_REC = (function () {
  var CLE = "be-rec-v1";
  var STATUTS = ["signal", "fiche-en-cours", "accueil-a-preparer", "embauche", "perennise"];
  function lire() {
    try { var l = JSON.parse(localStorage.getItem(CLE) || "[]"); return Array.isArray(l) ? l : []; }
    catch (e) { return []; }
  }
  function ecrire(liste) {
    try { localStorage.setItem(CLE, JSON.stringify(liste.slice(-200))); } catch (e) {}
  }
  function ajouter(b) {
    b = b || {};
    var liste = lire();
    b.id = "rec_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    b.cree = new Date().toISOString();
    b.statut = b.statut || "signal";
    liste.push(b);
    ecrire(liste);
    return b;
  }
  function avoir(id) {
    var l = lire();
    for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id) return l[i];
    return null;
  }
  function maj(id, champs) {
    var l = lire();
    for (var i = 0; i < l.length; i++) {
      if (l[i] && l[i].id === id) {
        for (var k in (champs || {})) l[i][k] = champs[k];
        ecrire(l);
        return l[i];
      }
    }
    return null;
  }
  function supprimer(id) {
    var l = lire(), out = [];
    for (var i = 0; i < l.length; i++) if (!l[i] || l[i].id !== id) out.push(l[i]);
    ecrire(out);
  }
  function avancer(id, statut) {
    if (STATUTS.indexOf(statut) < 0) return null;
    var champs = { statut: statut };
    if (statut === "embauche") champs.embaucheLe = new Date().toISOString();
    if (statut === "perennise") champs.perenniseLe = new Date().toISOString();
    return maj(id, champs);
  }
  return { ajouter: ajouter, avoir: avoir, maj: maj, lister: lire, supprimer: supprimer, avancer: avancer, STATUTS: STATUTS };
})();
