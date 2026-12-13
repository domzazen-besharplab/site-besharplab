// Télécharge la police Caveat 600 depuis Google Fonts et l'installe
// dans assets/fonts/. Robuste : on interroge d'abord la CSS officielle
// (https://fonts.googleapis.com/css2) et on en extrait l'URL réelle du
// fichier de police (woff2 si le navigateur la propose, sinon ttf),
// puis on écrit la @font-face locale correspondante dans caveat.css.
// À lancer une seule fois, machine connectée : ensuite be-apps est
// 100 % hors ligne. Usage : node telecharger-caveat.js
const fs = require('fs');
const path = require('path');

const CSS_URL = 'https://fonts.googleapis.com/css2?family=Caveat:wght@600&display=swap';
const UA_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const UA_OLD = 'curl/7.64'; // renvoie du TTF (compatibilité maximale)
const ICI = __dirname;

async function essayer(ua) {
  const r = await fetch(CSS_URL, { headers: { 'User-Agent': ua } });
  if (!r.ok) throw new Error('CSS HTTP ' + r.status);
  const css = await r.text();
  // la CSS contient plusieurs sous-ensembles (cyrillique, latin-ext, latin…)
  // on vise explicitement le bloc /* latin */ ; à défaut, le dernier bloc ;
  // en dernier recours (CSS simplifiée sans commentaires), la 1re URL trouvée.
  const blocs = [...css.matchAll(/\/\*\s*([a-z-]+)\s*\*\/\s*@font-face\s*{[^}]*?url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)\s*format\('([^']+)'\)[^}]*?}/g)];
  if (blocs.length) {
    const latin = blocs.find(b => b[1] === 'latin') || blocs[blocs.length - 1];
    return { url: latin[2], format: latin[3] };
  }
  const m = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)\s*format\('([^']+)'\)/);
  if (!m) throw new Error('aucune URL de police dans la CSS');
  return { url: m[1], format: m[2] };
}

(async () => {
  let res = null, log = [];
  for (const [nom, ua] of [['woff2 (Chrome)', UA_CHROME], ['ttf (repli)', UA_OLD]]) {
    try {
      res = await essayer(ua);
      log.push('CSS obtenue, police en ' + nom + ' : ' + res.url);
      break;
    } catch (e) { log.push('  ' + nom + ' : ' + e.message); }
  }
  if (!res) { log.forEach(l => console.error(l)); console.error('ÉCHEC : CSS Google Fonts inaccessible.'); return 1; }

  const r = await fetch(res.url);
  if (!r.ok) { console.error('ÉCHEC : HTTP ' + r.status + ' pour ' + res.url); return 1; }
  const buf = Buffer.from(await r.arrayBuffer());
  const sig = buf.toString('latin1', 0, 4);
  const ok = (res.format === 'woff2' && sig === 'wOF2') || (res.format === 'truetype' && sig === '\x00\x01\x00\x00');
  if (!ok) { console.error('ÉCHEC : contenu inattendu (signature ' + JSON.stringify(sig) + ').'); return 1; }

  const ext = res.format === 'woff2' ? 'woff2' : 'ttf';
  const fichier = 'caveat-600.' + ext;
  fs.writeFileSync(path.join(ICI, fichier), buf);
  // nettoyer une éventuelle installation précédente dans l'autre format
  const autre = 'caveat-600.' + (ext === 'woff2' ? 'ttf' : 'woff2');
  try { fs.unlinkSync(path.join(ICI, autre)); } catch (e) {}

  fs.writeFileSync(path.join(ICI, 'caveat.css'),
    "/* Caveat 600 — police locale (hors ligne), installée par\n" +
    "   Installer-police-Caveat.command. Ne pas éditer à la main. */\n" +
    "@font-face {\n" +
    "  font-family: 'Caveat';\n" +
    "  font-style: normal;\n" +
    "  font-weight: 600;\n" +
    "  font-display: swap;\n" +
    "  src: url('" + fichier + "') format('" + res.format + "');\n" +
    "}\n");
  console.log('OK  Caveat 600 installée : assets/fonts/' + fichier + ' (' + buf.length + ' octets, ' + res.format + ')');
  return 0;
})().then(c => process.exit(c));
