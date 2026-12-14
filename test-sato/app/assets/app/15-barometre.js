/* ===== P48 (déc. 2026) : Baromètre territorial (Be#reuse) — v1 =====
   Publication trimestrielle gratuite des tensions agrégées du bassin :
   prescription, argument de reconduction EPCI, base des clubs de filière (VSNE).

   Garde-fous (spec chantiers-financeurs 2026-12-10) :
   1. AGRÉGATS UNIQUEMENT : aucune donnée individuelle d'entreprise ou de
      candidat. Une ligne par filière n'est publiée que si elle agrège
      ≥ BARO_ANON fiches (3) ; sinon elle est fusionnée dans « autres ».
   2. Par FILIÈRE (section APE, 1re lettre), jamais par entreprise.
      L'exposition IA moyenne d'une filière n'est affichée que si ≥ 3
      diagnostics RH-IA la composent (même seuil d'anonymat).
   3. Vue lecteur sans accès aux données sources : rendu HTML statique,
      exportable (CSV BOM UTF-8) et imprimable.
   Sources v1 (100 % Be#reuse, lecture seule) : fiches CRM (05), missions
   d'achat (07), preuves AGEC de mises en relation (13), diagnostics
   RH-IA (14). Les signaux Be#2 attendent un point d'architecture
   (aucune clé localStorage partagée Be#2 ↔ Be#reuse à ce jour).
   Maître d'ouvrage de la publication : le EPCI (convention de déploiement). */

const BARO_ANON = 3; /* seuil d'anonymat : minimum de fiches par ligne publiée */

/* Trimestre d'une date ISO ("2026-12-10…" ou Date ISO) → "2026-T4" */
function baroTrimKey(iso) {
  const s = String(iso || "");
  const y = +s.slice(0, 4), m = +s.slice(5, 7);
  if (!y || !m) return null;
  return y + "-T" + Math.ceil(m / 3);
}
function baroTrimLabel(key) {
  if (!key) return "n/d";
  const p = key.split("-T");
  return "T" + p[1] + " " + p[0];
}
/* Filière d'une fiche CRM : 1re lettre du code APE (section NAF). */
function baroFiliere(f) {
  const a = String((f && f.ape) || "").trim().toUpperCase();
  return (/^[A-U]/.test(a)) ? a[0] : "?";
}
function baroFiliereLabel(c) {
  return (c && c !== "?") ? (AL_SECTIONS[c] || c) : "Filière non classée (APE absent)";
}

/* Agrégation PURE (testable sans DOM). Renvoie :
   { trims:[keys], nbFiches, nbMissions, nbMER, lignes:[], autres:{n} }
   - lignes : { filiere, label, n, ia } — ia = moyenne arrondie des scores
     RH-IA des fiches de la filière (null si < BARO_ANON diagnostics) ;
     seules les filières à ≥ BARO_ANON fiches sont publiées, les autres
     vont dans "autres" (comptées, jamais détaillées). */
function baroAgreg(fiches, missions, preuves, trim) {
  fiches = fiches || []; missions = missions || []; preuves = preuves || [];
  const inTrim = (iso) => baroTrimKey(iso) === trim;
  const fs = fiches.filter((f) => inTrim(f.timestamp));
  const miss = missions.filter((m) => inTrim(m.timestamp));
  const mer = preuves.filter((p) => inTrim(p.date || (p.id && new Date(p.id).toISOString())));
  const parF = {};
  fs.forEach(function (f) {
    const c = baroFiliere(f);
    (parF[c] = parF[c] || { filiere: c, label: baroFiliereLabel(c), n: 0, iaSum: 0, iaN: 0 }).n++;
    const a = (typeof rhIaAnalyse === "function") ? rhIaAnalyse(f) : null;
    if (a) { parF[c].iaSum += a.score; parF[c].iaN++; }
  });
  const lignes = [], autres = { n: 0 };
  Object.keys(parF).forEach(function (c) {
    const g = parF[c];
    if (g.n >= BARO_ANON) {
      lignes.push({ filiere: c, label: g.label, n: g.n,
        ia: (g.iaN >= BARO_ANON) ? Math.round(g.iaSum / g.iaN) : null, iaN: g.iaN });
    } else { autres.n += g.n; }
  });
  lignes.sort(function (a, b) { return b.n - a.n; });
  return { trim: trim, nbFiches: fs.length, nbMissions: miss.length, nbMER: mer.length,
    lignes: lignes, autres: autres };
}

/* Trimestres présents dans les données (décroissant), + trimestre courant. */
function baroTrims() {
  const set = {};
  (S.crm.fiches || []).forEach(function (f) { const k = baroTrimKey(f.timestamp); if (k) set[k] = 1; });
  ((S.march && S.march.fiches) || []).forEach(function (m) { const k = baroTrimKey(m.timestamp); if (k) set[k] = 1; });
  (store.get("agecPreuves", []) || []).forEach(function (p) { const k = baroTrimKey(p.date); if (k) set[k] = 1; });
  const now = new Date();
  set[now.getFullYear() + "-T" + Math.ceil((now.getMonth() + 1) / 3)] = 1;
  return Object.keys(set).sort().reverse();
}

/* ---------- Vue ---------- */
S.baro = S.baro || { trim: null };
function baroTrimSel(v) { S.baro.trim = v; render(); }

function vBarometre() {
  const trims = baroTrims();
  if (!S.baro.trim || trims.indexOf(S.baro.trim) < 0) S.baro.trim = trims[0];
  const A = baroAgreg(S.crm.fiches || [], (S.march && S.march.fiches) || [], store.get("agecPreuves", []), S.baro.trim);
  const opts = trims.map(function (k) {
    return '<option value="' + k + '"' + (k === S.baro.trim ? " selected" : "") + '>' + esc(baroTrimLabel(k)) + "</option>";
  }).join("");
  const iaBadge = function (v) {
    if (v == null) return '<span class="text-stone-400">confidentiel (&lt; ' + BARO_ANON + " diagnostics)</span>";
    const k = (typeof rhIaClasse === "function") ? rhIaClasse(v) : { cls: "", niv: "" };
    return badge(v + "/100 · risque " + k.niv, k.cls);
  };
  const lignes = A.lignes.map(function (l) {
    return '<tr class="border-t border-stone-100 dark:border-stone-700">' +
      '<td class="p-2 text-sm"><span class="font-semibold">' + esc(l.label) + '</span> <span class="text-xs text-stone-400">(' + esc(l.filiere) + ")</span></td>" +
      '<td class="p-2 text-sm text-right">' + l.n + "</td>" +
      '<td class="p-2 text-sm">' + iaBadge(l.ia) + "</td></tr>";
  }).join("");
  const corps = (A.nbFiches === 0)
    ? '<p class="text-sm text-stone-500 dark:text-stone-400">Aucune fiche CRM sur ce trimestre : le baromètre agrège les fiches suivies, les missions d\'achat et les preuves de mise en relation enregistrées dans Be#reuse. Créez des fiches CRM pour alimenter le ' + esc(baroTrimLabel(A.trim)) + ".</p>"
    : '<div class="mt-1 overflow-x-auto"><table class="w-full text-left"><thead><tr class="text-[11px] uppercase tracking-wide text-stone-500"><th class="p-2">Filière (section APE)</th><th class="p-2 text-right">Entreprises suivies</th><th class="p-2">Exposition IA moyenne</th></tr></thead><tbody>'
      + lignes
      + (A.autres.n ? '<tr class="border-t border-stone-100 dark:border-stone-700"><td class="p-2 text-sm text-stone-500">Autres filières (&lt; ' + BARO_ANON + " entreprises, confidentialité préservée)</td><td class=\"p-2 text-sm text-right\">" + A.autres.n + '</td><td class="p-2 text-sm"><span class="text-stone-400">confidentiel</span></td></tr>' : "")
      + "</tbody></table></div>";
  return card("📊 Baromètre territorial — " + esc(baroTrimLabel(A.trim)),
    "Tensions agrégées du bassin · publication trimestrielle · agrégats uniquement (aucune donnée individuelle)",
    '<div class="flex flex-wrap items-end gap-3">' +
      '<label class="block space-y-1"><span class="text-xs font-semibold uppercase tracking-wide text-stone-500">Trimestre</span>' +
      '<select onchange="baroTrimSel(this.value)" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">' + opts + "</select></label>" +
      btn("Exporter (CSV)", "baroExport()", "!bg-transparent !text-stone-700 !border !border-stone-300 dark:!text-stone-100") +
      btn("Imprimer la vue lecteur", "baroPrint()", "!bg-transparent !text-stone-700 !border !border-stone-300 dark:!text-stone-100") +
      "</div>" +
    '<div class="mt-4 grid grid-cols-3 gap-3 text-center">' +
      '<div class="rounded-xl border border-stone-200 p-3 dark:border-stone-700"><div class="text-2xl font-semibold">' + A.nbFiches + '</div><div class="text-xs text-stone-500">entreprises suivies (CRM)</div></div>' +
      '<div class="rounded-xl border border-stone-200 p-3 dark:border-stone-700"><div class="text-2xl font-semibold">' + A.nbMissions + '</div><div class="text-xs text-stone-500">missions d\'achat</div></div>' +
      '<div class="rounded-xl border border-stone-200 p-3 dark:border-stone-700"><div class="text-2xl font-semibold">' + A.nbMER + '</div><div class="text-xs text-stone-500">mises en relation abouties (AGEC)</div></div>' +
      "</div>" +
    '<div class="mt-4">' + corps + "</div>" +
    '<p class="mt-3 text-[11px] text-stone-500 dark:text-stone-400">Garde-fous : une filière n\'est publiée que si elle agrège au moins ' + BARO_ANON + " entreprises ; l'exposition IA moyenne n'est affichée que sur au moins " + BARO_ANON + " diagnostics RH-IA. Le EPCI reste maître d'ouvrage de la publication. Vue lecteur : aucune donnée source n'est accessible depuis cette page.</p>")
    + ((typeof rhIaClubFiliereHtml === "function") ? rhIaClubFiliereHtml(S.crm.fiches || []) : "");
}

/* ---------- Export CSV (BOM UTF-8) et impression ---------- */
function baroExport() {
  const A = baroAgreg(S.crm.fiches || [], (S.march && S.march.fiches) || [], store.get("agecPreuves", []), S.baro.trim);
  const entete = "trimestre;filiere;entreprises_suivies;exposition_ia_moyenne";
  const lignes = A.lignes.map(function (l) {
    return [baroTrimLabel(A.trim), l.label, l.n, (l.ia == null ? "confidentiel" : l.ia)].join(";");
  });
  const csv = [entete].concat(lignes).concat([baroTrimLabel(A.trim) + ";autres_filieres;" + A.autres.n + ";confidentiel"]).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = "barometre-territorial-" + A.trim + ".csv";
  a.click(); URL.revokeObjectURL(a.href);
}
function baroPrint() { window.print(); }
