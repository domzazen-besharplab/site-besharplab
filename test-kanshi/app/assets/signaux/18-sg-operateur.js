/* ---------- Vue opérateur : observatoire des signaux ---------- */
function sgRendrePro() {
  var el = document.getElementById("proSignaux");
  if (!el) return;
  var liste = sgCharger();
  var frais = liste.filter(function (s) { return !sgPerime(s); });
  var aQual = liste.filter(function (s) { return sgAPublier(s) && !sgPerime(s); });
  var communes = {}; frais.forEach(function (s) { communes[s.commune] = 1; });
  var src = {}; frais.forEach(function (s) { src[s.source.split(" ·")[0]] = (src[s.source.split(" ·")[0]] || 0) + 1; });
  el.innerHTML =
    '<div class="grid g3" style="gap:10px">' +
    '<div class="card kpi"><div class="muted">Signaux frais sur la carte</div><div class="v" style="color:var(--accent)">' + frais.filter(sgVisible).length + '</div><div class="muted">carte vivante du marché caché</div></div>' +
    '<div class="card kpi"><div class="muted">Signaux à qualifier</div><div class="v">' + aQual.length + '</div><div class="muted">signalements citoyens et déclarations employeur : usage, contact, précisions — publiés après qualification</div></div>' +
    '<div class="card kpi"><div class="muted">Communes couvertes</div><div class="v">' + Object.keys(communes).length + '</div><div class="muted">sur le bassin</div></div>' +
    "</div>" +
    '<div class="card" style="margin-top:12px"><h3>Carte vivante <small>clic sur un point : filtre la liste · chaque signal est daté et périmé d\u2019office</small></h3>' +
    '<div id="sgCartePro" style="margin-top:10px"></div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;margin-top:10px">' +
    '<div><label class="fl">Filtrer par commune</label><select id="sgListeProFiltre"><option value="toutes">Toutes les communes</option>' +
      sgCommunesToutes().map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + "</select></div>" +
    '<button class="btn ghost" id="sgExport">Exporter (JSON, restitution)</button>' +
    '<button class="btn ghost" id="sgPurge">Retirer les signaux périmés</button>' +
    "</div></div>" +
    '<div id="sgListePro" style="margin-top:12px"></div>';
  document.getElementById("sgListeProFiltre").addEventListener("change", sgRendreListes);
  document.getElementById("sgExport").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(sgCharger(), null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "be2-signaux-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click();
  });
  document.getElementById("sgPurge").addEventListener("click", function () {
    var n = sgCharger().filter(sgPerime).length;
    if (n && confirm("Retirer définitivement les " + n + " signal(aux) périmé(s) ?")) {
      sgSauver(sgCharger().filter(function (s) { return !sgPerime(s); }));
      sgRendreTout();
    }
  });
}

