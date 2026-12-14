/* ===== Analyseur lexical local ===== */
const GEN = new Set(["assurer","respecter","respect","regle","norme","securite","hygien","procedur","personne","bien","assure","gerer","realiser","effectuer","controler","appliquer","conformite","qualite","surveiller"]);
const stem = (t) => (t.length > 4 && (t.endsWith("s") || t.endsWith("x")) ? t.slice(0, -1) : t);
const STOP = new Set(["des","les","une","aux","avec","pour","par","sur","dans","que","qui","pas","plus","sous","entre","vers","chez","leur","son","ses","nos","notre","votre","vous","elle","est","sont","etre","avoir","faire","mais","cette","tout","tous","afin","selon","chaque","ainsi","aupres","anim","temps","reel"]);
const tokens = (s) => norm(s).replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).map(stem).filter((t) => t.length > 2 && !STOP.has(t));
const toksSkill = [];
for (let i = 0; i < RAW.K; i++) toksSkill[i] = new Set(tokens(LABELS[i]));
const toksFiche = F_S.map((gs) => { const u = new Set(); for (const s of gs) toksSkill[s].forEach((t) => u.add(t)); return u; });
const distTokens = (i) => [...toksSkill[i]].filter((t) => !GEN.has(t));

function analyserTexte(texte) {
  const toks = new Set(tokens(texte));
  if (toks.size < 2) return [];
  const cands = [];
  for (let i = 0; i < RAW.K; i++) {
    const lt = [...toksSkill[i]];
    if (!lt.length) continue;
    const matched = lt.filter((t) => toks.has(t));
    const distinct = matched.filter((t) => !GEN.has(t));
    if (distinct.length === 0 && matched.length < 2) continue;
    const couv = matched.length / lt.length;
    if (couv >= 0.5 && (distinct.length >= 1 || matched.length >= 2)) cands.push({ i, couv, distinct });
  }
  cands.sort((a, b) => b.distinct.length - a.distinct.length || b.couv - a.couv);
  const kept = [];
  for (const c of cands) {
    if (kept.some((k) => c.distinct.length > 0 && c.distinct.every((t) => k.distinct.includes(t)))) continue;
    kept.push(c);
    if (kept.length >= 12) break;
  }
  return kept;
}

function couvertureReq(r, ficheIdx) {
  const lt = distTokens(r);
  if (!lt.length) return F_S[ficheIdx].includes(r) ? 1 : 0;
  const ft = toksFiche[ficheIdx];
  let hit = 0;
  lt.forEach((t) => { if (ft.has(t)) hit++; });
  return hit / lt.length;
}

