/* ---------- QR citoyen : accès direct au formulaire de signalement ---------- */
function sgUrlSignalement() {
  /* QR imprimé : adresse du Mac mini sur le VPN, valable depuis tout appareil du territoire.
     signaler.html : page citoyenne dédiée — uniquement le formulaire
     « Je signale un recrutement », sans la carte ni les autres espaces. */
  return SG_BASE_LAN + "/Be2-recrutement/signaler.html";
}
function sgQrSVG() {
  if (typeof qrcode !== "function") return "";
  try {
    var qr = qrcode(0, "M");
    qr.addData(sgUrlSignalement());
    qr.make();
    return qr.createSvgTag({ cellSize: 5, margin: 2 });
  } catch (e) { return ""; }
}
function sgQrFormulaire() {
  var ancien = document.getElementById("sgQrModale");
  if (ancien) ancien.parentNode.removeChild(ancien);
  var m = document.createElement("div");
  m.id = "sgQrModale";
  m.setAttribute("role", "dialog");
  m.setAttribute("aria-modal", "true");
  m.setAttribute("aria-label", "QR du signalement citoyen à imprimer");
  m.style.cssText = "position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px";
  var svg = sgQrSVG();
  m.innerHTML =
    '<div class="card" style="width:100%;max-height:90vh;overflow:auto;background:var(--fond,#fff);color:var(--ink,#1c1917);text-align:center">' +
    '<h3>QR du signalement citoyen <small>à imprimer et afficher</small></h3>' +
    '<p class="muted" style="margin-top:6px">Un habitant scanne : il arrive sur le formulaire seul — « Je signale un recrutement » : photo de l\u2019affichette, métier détecté, publication 30 jours après vérification par le référent emploi. Rien d\u2019autre sur la page.</p>' +
    '<div style="margin:12px auto;max-width:220px">' + (svg || '<p class="muted">Générateur QR indisponible : lancez « Installer-dependances-Be-apps.command ».</p>') + "</div>" +
    '<p class="muted" style="font-size:0.75rem">' + esc(sgUrlSignalement()) + '<br>Si le HTTPS est indisponible : "https://www.besharplab.fr/test-flair/Be2-recrutement" </p>' +
    '<div style="display:flex;gap:10px;justify-content:center;margin-top:10px;flex-wrap:wrap">' +
    '<button class="btn" id="sgQrImprimer">Imprimer l\u2019affiche</button>' +
    '<button class="btn ghost" id="sgQrFermer">Fermer</button>' +
    "</div></div>";
  document.body.appendChild(m);
  m.addEventListener("click", function (ev) { if (ev.target === m) m.parentNode.removeChild(m); });
  document.getElementById("sgQrFermer").addEventListener("click", function () { m.parentNode.removeChild(m); });
  document.getElementById("sgQrImprimer").addEventListener("click", function () {
    var w = window.open("", "_blank");
    if (!w) { alert("Autorisez les fenêtres surgissantes pour imprimer l\u2019affiche."); return; }
    w.document.write('<!doctype html><html lang="fr"><head><meta charset="UTF-8"><title>Signalez un recrutement</title>' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px;color:#1c1917}h1{font-size:1.3rem}p{color:#555}</style></head><body>' +
      '<h1>Un recrutement dans votre commune ?</h1>' +
      '<p>Scannez ce QR code et signalez-le en 2 minutes :</p>' +
      '<div style="margin:16px auto;width:240px">' + svg + "</div>" +
      '<p>Affichette, banderole, tract, « on recrute » peint sur un camion…<br>Photo + métier : la carte vivante du bassin reste fraîche.</p>' +
      '<p style="font-weight:600">Merci à chacun qui signale : votre contribution est créditée si elle aboutit à un recrutement.</p>' +
      '<p style="font-size:0.75rem">' + esc(sgUrlSignalement()) + "</p>" +
      '<script>setTimeout(function(){window.print()},400)<\/script></body></html>');
    w.document.close();
  });
}

