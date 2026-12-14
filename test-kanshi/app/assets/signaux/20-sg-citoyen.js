/* ---------- Vue citoyen ---------- */
function sgRendreCitoyen() {
  var el = document.getElementById("kanshiSignaux");
  if (!el) return;
  el.innerHTML =
    '<div class="card hero"><h3>La carte vivante du marché caché</h3>' +
    '<p class="muted" style="margin-top:6px"><b style="color:#fff">Voyez les recrutements avant qu\u2019ils ne s\u2019écrivent :</b> signaux publics, affiches de vitrine, marché caché rendu visible sur une carte vivante. Chaque point est une affiche « on recrute » capturée par un habitant, datée et périmée d\u2019office : la carte ne raconte jamais de vieilles affiches.</p>' +
    '<div style="margin-top:10px"><button class="btn ghost" id="sgQrBtn">Afficher le QR du formulaire de signalement <span class="muted">(à imprimer en mairie, en commerce, sur le marché…)</span></button></div></div>' +
    '<div class="grid g2" style="margin-top:12px;align-items:start">' +
    '<div class="card"><h3>Carte du bassin <small>clic sur un point : détails des signaux de la commune</small></h3><div id="sgCarte" style="margin-top:10px"></div>' +
    '<div style="margin-top:10px"><label class="fl">Filtrer la liste</label><select id="sgListeFiltre"><option value="toutes">Toutes les communes</option>' +
      sgCommunesToutes().map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + "</select></div></div>" +
    '<div class="card"><h3>Vous voyez un recrutement ?</h3>' +
    '<p class="muted" style="margin-top:6px">Affichette en vitrine, bouche à oreille, véhicule, chantier… Photographiez et signalez : la carte vivante se remplit grâce à vous.</p>' +
    '<button class="btn ghost" style="margin-top:8px" onclick="espace(\'signaler\')">Je signale un recrutement →</button></div>' +
    "</div>" +
    '<div class="card" style="margin-top:12px"><h3>Signaux frais du bassin <small>triés par fraîcheur · périmés retirés de la carte</small></h3>' +
    '<div id="sgListe" style="margin-top:10px"></div></div>';
  document.getElementById("sgListeFiltre").addEventListener("change", sgRendreListes);
  var qb = document.getElementById("sgQrBtn");
  if (qb) qb.addEventListener("click", sgQrFormulaire);
  sgRendreCapture();
}

