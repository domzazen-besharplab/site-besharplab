// Télécharge les composants web tierces utilisés par be-apps (Leaflet,
// générateur QR) et les installe dans assets/vendor/. Après ça, la suite
// ne dépend plus d'aucun CDN : Leaflet et les QR fonctionnent hors ligne.
// À lancer une seule fois, machine connectée : node telecharger-vendor.js
const fs = require('fs');
const path = require('path');

const COMPOSANTS = [
  {
    fichier: 'qrcode-generator.js',
    urls: ['https://unpkg.com/qrcode-generator@1.4.4/qrcode.js',
           'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'],
    verif: 'QR Code Generator for JavaScript'
  },
  {
    fichier: 'leaflet.js',
    urls: ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
           'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'],
    verif: 'Leaflet 1.9.4'
  },
  {
    fichier: 'leaflet.css',
    urls: ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
           'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css'],
    verif: 'Leaflet'
  }
];
const ICI = __dirname;

(async () => {
  let echecs = 0;
  for (const c of COMPOSANTS) {
    const dest = path.join(ICI, c.fichier);
    let ok = false;
    for (const u of c.urls) {
      try {
        const r = await fetch(u);
        if (!r.ok) { console.error('  HTTP ' + r.status + ' — ' + u); continue; }
        const t = await r.text();
        if (t.length < 1000 || t.indexOf(c.verif) < 0) { console.error('  Contenu inattendu — ' + u); continue; }
        fs.writeFileSync(dest, t);
        console.log('OK  ' + c.fichier + ' (' + t.length + ' octets)');
        ok = true; break;
      } catch (e) { console.error('  Échec ' + u + ' : ' + e.message); }
    }
    if (!ok) { echecs++; console.error('ÉCHEC : ' + c.fichier + ' non installé.'); }
  }
  if (echecs) { console.error(echecs + ' composant(s) manquant(s) : relancez machine connectée.'); return 1; }
  console.log('Tous les composants sont installés : Leaflet et les QR fonctionnent hors ligne.');
  return 0;
})().then(c => process.exit(c));
