/**
 * Module 13 — Traçabilité AGEC : valorisation des mises en relation,
 * intégrée directement aux fiches de mission d'achat (marchCard, module 11).
 * Une trace par don, réemploi, réutilisation ou matière recyclée réussi :
 * preuve d'impact pour le reporting du client et les financeurs.
 *
 * Branchement : store "agecPreuves", rendu agecMission(m).
 */

const AGEC_FLUX = [
  ["don", "Don (invendus, matériel)"],
  ["reemploi", "Réemploi"],
  ["reutilisation", "Réutilisation"],
  ["recycle", "Matière recyclée"],
  ["autre", "Autre flux circulaire"],
];
const agecFluxLabel = (id) => { const f = AGEC_FLUX.find((x) => x[0] === id); return f ? f[1] : (id || "n/d"); };

/* ---------- Actions ---------- */
function agecPreuvesDe(id) { return store.get("agecPreuves", []).filter((p) => p.missionId === id); }
function agecPreuveAjouter(mid) {
  const m = (S.march.fiches || []).find((x) => x.id === mid);
  if (!m) return;
  const partenaire = read("agecPPartenaire" + mid).trim();
  if (!partenaire) { alert("Renseignez le partenaire de la mise en relation."); return; }
  const flux = read("agecPFlux" + mid);
  const qte = read("agecPQte" + mid).trim();
  const date = read("agecPDate" + mid).trim();
  const note = read("agecPNote" + mid).trim();
  const l = store.get("agecPreuves", []);
  l.push({ id: Date.now(), missionId: mid, client: (m.client || "").trim(), partenaire, flux, qte, date, note });
  store.set("agecPreuves", l);
  render();
}
function agecPreuveSupprimer(id) {
  const l = store.get("agecPreuves", []);
  const i = l.findIndex((p) => p.id === id);
  if (i >= 0) { l.splice(i, 1); store.set("agecPreuves", l); render(); }
}
function agecPreuveExport() {
  const l = store.get("agecPreuves", []);
  if (!l.length) { alert("Aucune preuve à exporter."); return; }
  const propre = (s) => String(s || "").replace(/[\r\n;]+/g, " ").trim();
  const nomMission = (id) => { const m = (S.march.fiches || []).find((x) => x.id === id); return m ? (m.client || "mission #" + id) : ""; };
  const entete = "client;partenaire;flux;quantite;date;mission";
  const lignes = l.map((p) => [propre(p.client), propre(p.partenaire), propre(agecFluxLabel(p.flux)), propre(p.qte), propre(p.date), propre(p.missionId ? nomMission(p.missionId) : "")].join(";"));
  const csv = [entete].concat(lignes).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = "preuves-mises-en-relation-agec.csv";
  a.click(); URL.revokeObjectURL(a.href);
}

/* ---------- Rendu intégré à la fiche de mission ---------- */
function agecMission(m) {
  const ps = agecPreuvesDe(m.id);
  const fluxOpts = AGEC_FLUX.map((f) => '<option value="' + f[0] + '">' + f[1] + "</option>").join("");
  const ligne = (p) =>
    '<tr class="border-t border-stone-100 dark:border-stone-700">' +
    '<td class="p-2 text-sm">' + esc(p.date || "n/d") + "</td>" +
    '<td class="p-2 text-sm">' + esc(p.partenaire) + "</td>" +
    '<td class="p-2 text-sm">' + esc(agecFluxLabel(p.flux)) + "</td>" +
    '<td class="p-2 text-sm">' + esc(p.qte || "—") + (p.note ? ' <span class="block text-[10px] text-stone-400">' + esc(p.note) + "</span>" : "") + "</td>" +
    '<td class="p-2 text-right">' + btn("✕", "agecPreuveSupprimer(" + p.id + ")", "px-2 py-1 text-xs") + "</td></tr>";
  return '<div class="mt-4 rounded-xl border border-stone-200 p-3 dark:border-stone-700">' +
    '<div class="text-xs font-semibold uppercase tracking-wide text-stone-500">Traçabilité AGEC — preuves de la mise en relation <span class="font-normal normal-case">(' + ps.length + ")</span></div>" +
    (ps.length ? '<div class="mt-2 overflow-x-auto"><table class="w-full text-left"><thead><tr class="text-[11px] uppercase tracking-wide text-stone-500"><th class="p-2">Date</th><th class="p-2">Partenaire</th><th class="p-2">Flux</th><th class="p-2">Quantité</th><th class="p-2"></th></tr></thead><tbody>' + ps.map(ligne).join("") + "</tbody></table></div>"
      : '<p class="mt-2 text-xs text-stone-500">Aucune preuve encore : chaque don, réemploi ou réutilisation réussi mérite sa trace.</p>') +
    '<div class="mt-3 flex flex-wrap items-end gap-2">' +
    field("agecPPartenaire" + m.id, "Partenaire", "", "Structure inclusive, EA, recycleur…") +
    '<label class="block space-y-1"><span class="text-[11px] font-semibold uppercase tracking-wide text-stone-500">Flux</span><select id="agecPFlux' + m.id + '" class="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-stone-600 dark:bg-stone-800">' + fluxOpts + "</select></label>" +
    field("agecPQte" + m.id, "Quantité (facultatif)", "", "Ex : 300 kg, 12 lots") +
    field("agecPDate" + m.id, "Date", new Date().toISOString().slice(0, 10), "AAAA-MM-JJ") +
    field("agecPNote" + m.id, "Référence (facultatif)", "", "Ex : bon de don n° 124") +
    btn("Ajouter la preuve", "agecPreuveAjouter(" + m.id + ")") +
    "</div>" +
    '<div class="mt-3">' + btn("Exporter toutes les preuves (CSV)", "agecPreuveExport()", "!bg-transparent !text-stone-700 !border !border-stone-300 dark:!text-stone-100") + '<span class="ml-2 text-xs text-stone-500">Une ligne par mise en relation, à joindre au dossier d’achat ou au dossier de financement.</span></div>' +
    "</div>";
}
