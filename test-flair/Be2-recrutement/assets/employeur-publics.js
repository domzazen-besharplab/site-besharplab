/* ===== employeur-publics.js — « Élargir mes candidatures » (Be#flair) =====
   Module employeur : suggérer, selon des critères objectifs, de faire appel
   à d'autres publics — salariés en insertion, jeunes, travailleurs
   handicapés, seniors, étrangers. Pour chaque public : arguments
   objectifs (fidélisation, efficacité, aides), voie d'accès, aides
   chiffrées en fourchettes avec sources, prérequis. Le module produit
   aussi une fiche d'une page, imprimable, pour les publics choisis.
   Montants indicatifs 2026 — à vérifier auprès de France Travail,
   de l'OPCO, de l'AGEFIPH ou de l'OFII selon le public. */
(function () {
  "use strict";
  var zone = document.getElementById("employeurPublicsZone");
  if (!zone) return;

  /* ---------- publics : critères objectifs, accès, aides sourcées ---------- */
  var PUBLICS = [
    {
      id: "insertion",
      nom: "Salariés en insertion (SIAE, IAE, CUI)",
      logo: "🌱",
      objectifs: [
        "Motivation éprouvée : la personne a suivi un parcours d'accompagnement avant l'embauche (SIAE, chantiers d'insertion, mission locale)",
        "Accompagnement renforcé : un référent d'insertion suit la période d'essai avec vous, ce que le marché classique ne propose pas",
        "Tutorat financé : les SIAE prennent en charge la formation et le parrainage sur les six premiers mois"
      ],
      acces: "Prescription par France Travail ou une structure d'insertion (SIAE, ETTI, EI) ; convention SIAE possible avant embauche définitive.",
      aides: [
        { lib: "Aide au poste / tutorat en insertion (SIAE)", four: "prévu par la convention SIAE (jusqu'à 100 % de la rémunération en entreprise d'insertion)", src: "SIAE — région / DEETS" },
        { lib: "CUI-IEP (contrat unique d'insertion, secteur marchand)", four: "prise en charge de l'État jusqu'à ≈ 47 % du SMIC horaire sur la durée de la convention", src: "France Travail / Pôle emploi conventions CUI" }
      ]
    },
    {
      id: "jeunes",
      nom: "Jeunes (apprentissage, contrat pro, premier emploi)",
      logo: "🎓",
      objectifs: [
        "Compétence construite sur votre poste : l'alternant se forme à vos process, avec un référent pédagogique extérieur",
        "Vivier : un alternant convaincant devient un recrutement sans coût de sourcing externe",
        "Obligation légale pour les grandes entreprises : 3 % d'alternants (seuil applicable aux entreprises concernées)"
      ],
      acces: "CFA, centres de formation d'apprentis, écoles ; ORPE (plateforme de l'apprentissage) ; missions locales pour les 16-25 ans.",
      aides: [
        { lib: "Aide unique à l'embauche d'un apprenti", four: "jusqu'à 6 000 € par an (moins de 30 ans) ; aide exceptionnelle maintenue pour les contrats signés depuis le 8 mars 2026 (décret n° 2026-168)", src: "service-public.gouv.fr — aides à l'embauche en apprentissage (F23556)" },
        { lib: "Frais pédagogiques apprentissage / contrat pro", four: "prise en charge OPCO selon niveau et branche", src: "OPCO de votre branche" },
        { lib: "Avantages fiscaux et exonérations (selon taille et salaire)", four: "exonérations de cotisations patronales sur la part apprentissage", src: "URSSAF" }
      ]
    },
    {
      id: "handicap",
      nom: "Travailleurs handicapés (RQTH)",
      logo: "♿",
      objectifs: [
        "Performance comparable : les études disponibles (AGEFIPH, Cedar) montrent une productivité et un absentéisme équivalents à la moyenne",
        "Aménagement de poste financé : l'entreprise ne paie pas l'adaptation",
        "Obligation d'emploi de 6 % : recruter, c'est aussi sécuriser votre contribution AGEFIPH"
      ],
      acces: "Réseau RH Lisa (Cap emploi) pour le recrutement et l'appui ; candidats visibles sur l'offre d'emploi France Travail avec mention « emploi handicapé » ; Cap emploi intervient gratuitement chez vous.",
      aides: [
        { lib: "Aide à l'embauche (AGEFIPH, selon contrat et situation)", four: "jusqu'à 5 000 € environ (embauche durable), selon dossier", src: "AGEFIPH — aides employeurs" },
        { lib: "Aménagement de poste et matériel", four: "financé jusqu'à 100 % par l'AGEFIPH (dossier aménagement)", src: "AGEFIPH" },
        { lib: "Appui au tutorat et au maintien dans l'emploi", four: "accompagnement gratuit Cap emploi / Sameth", src: "Cap emploi, Sameth" }
      ]
    },
    {
      id: "seniors",
      nom: "Seniors (50 ans et plus)",
      logo: "🧭",
      objectifs: [
        "Fiabilité : absentéisme et turnover plus faibles que la moyenne dans les études disponibles (DARES)",
        "Savoir-faire immédiat : le senior est opérationnel sans longue montée en compétence",
        "Transmission : il forme les plus jeunes, un actif rare dans les métiers en tension"
      ],
      acces: "France Travail, clubs seniors d'entreprises, réseaux de retour à l'emploi des 50+ ; le CDD « senior » permet de tester avant le CDI.",
      aides: [
        { lib: "Cumul emploi-retraite / CDD senior", four: "flexibilité contractuelle pour le poste concerné", src: "code du travail, URSSAF" },
        { lib: "Aides mobilisables selon profil (senior + longue durée, senior + handicap)", four: "jusqu'à 5 000 € (senior + RQTH, cumulable avec AGEFIPH)", src: "AGEFIPH, France Travail" }
      ]
    },
    {
      id: "etrangers",
      nom: "Travailleurs étrangers",
      logo: "🌍",
      objectifs: [
        "Vivier de compétences non exploré dans les métiers en tension (BTP, restauration, soin, transport)",
        "Motivation et stabilité documentées : le titre de travail préserve une situation régulière durable",
        "Accompagnement institutionnel : OFII et prescripteurs sécurisent la procédure avec vous"
      ],
      acces: "Vérifier le titre de séjour et sa mention travail (le passeport talent, les étudiants avec quota d'heures, les titulaires d'un récépissé de renouvellement peuvent travailler sans autorisation) ; sinon autorisation de travail OMiT/DIRRECTE.",
      aides: [
        { lib: "Taxe OMIt / OFII à la charge de l'employeur", four: "225 à 1 000 € environ selon statut (à inclure dans le coût d'embauche)", src: "OFII — imgr" },
        { lib: "Aucune subvention spécifique à l'embauche : l'intérêt est l'accès au vivier, pas l'aide", four: "—", src: "—" }
      ]
    }
  ];

  var choisis = {};
  try { choisis = JSON.parse(localStorage.getItem("be2-publics") || "{}"); } catch (x) { choisis = {}; }
  function sauver() { try { localStorage.setItem("be2-publics", JSON.stringify(choisis)); } catch (x) {} }

  /* ---------- fiche imprimable ---------- */
  function ficheHTML() {
    var selection = PUBLICS.filter(function (p) { return choisis[p.id]; });
    var h = ["<h3 style='margin:0 0 2px'>Fiche — élargir mes candidatures</h3>",
      "<p style='font-size:.75rem;color:#57534e;margin:0 0 10px'>Be#flair · publics retenus : " + (selection.length ? selection.length : "aucun") + " · montants indicatifs 2026 à vérifier (France Travail, OPCO, AGEFIPH, OFII)</p>"];
    selection.forEach(function (p) {
      h.push("<h4 style='font-size:.85rem;margin:10px 0 4px'>" + p.logo + " " + p.nom + "</h4>");
      h.push("<p style='font-size:.76rem;margin:0 0 4px'><b>Pourquoi (critères objectifs) :</b></p><ul style='font-size:.75rem;margin:2px 0 4px 16px;padding:0'>" +
        p.objectifs.map(function (o) { return "<li>" + o + "</li>"; }).join("") + "</ul>");
      h.push("<p style='font-size:.76rem;margin:0 0 4px'><b>Comment recruter :</b> " + p.acces + "</p>");
      h.push("<table style='width:100%;font-size:.75rem;border-collapse:collapse'>" +
        "<tr style='color:#78716c'><td style='padding:2px 0'>Aide / coût</td><td style='padding:2px 0;width:180px'>Montant (fourchette)</td><td style='padding:2px 0;width:180px'>Source</td></tr>" +
        p.aides.map(function (a) { return "<tr><td style='padding:2px 6px 2px 0'>" + a.lib + "</td><td style='padding:2px 6px'><b>" + a.four + "</b></td><td style='padding:2px 0;color:#a8a29e'>" + a.src + "</td></tr>"; }).join("") + "</table>");
    });
    if (!selection.length) h.push("<p style='font-size:.8rem'>Cochez au moins un public dans l'onglet employeur pour construire la fiche.</p>");
    h.push("<p style='font-size:.7rem;color:#a8a29e;margin-top:10px'>Document généré par Be#flair — chaque décision d'embauche reste fondée sur les compétences ; les critères ci-dessus éclairent le choix, ils ne s'y substituent pas. À relire par le référent emploi avant diffusion.</p>");
    return h.join("");
  }

  function imprimer() {
    var voile = document.getElementById("ep-print-voile");
    if (!voile) {
      voile = document.createElement("div");
      voile.id = "ep-print-voile";
      voile.style.display = "none";
      var st = document.createElement("style");
      st.textContent = "@media print { body * { display: none !important; } " +
        "#ep-print-voile, #ep-print-voile * { display: revert !important; } " +
        "#ep-print-voile { display: block !important; position: absolute; top: 0; left: 0; width: 100%; background: #fff; color: #1c1917; padding: 16px; } }";
      document.head.appendChild(st);
      document.body.appendChild(voile);
    }
    voile.innerHTML = ficheHTML();
    window.print();
  }

  /* ---------- rendu ---------- */
  function rendu() {
    var h = ["<div class='card' style='margin-top:12px'>",
      "<h3>Élargir mes candidatures à d'autres publics <small>des critères objectifs, des aides chiffrées, un vivier que le marché oublie</small></h3>",
      "<p class='muted' style='margin-top:6px'>Votre poste reste vacant alors que des publics éprouvés cherchent exactement ce travail : salariés en insertion accompagnés, jeunes en alternance, travailleurs handicapés, seniors, travailleurs étrangers. Ci-dessous, pour chaque public : les critères objectifs (motivation, fiabilité, compétences), la voie d'accès, et les aides chiffrées en fourchette avec leurs sources. Cochez les publics à explorer pour construire votre fiche d'une page.</p>"];
    h.push("<div class='grid g2' style='margin-top:12px'>");
    PUBLICS.forEach(function (p) {
      h.push("<div class='card' style='background:var(--chip,#f5f5f4);border:1px solid var(--border,#d6d3d1)'>",
        "<label style='display:flex;gap:8px;align-items:flex-start;cursor:pointer'>",
        "<input type='checkbox' class='ep-coche' data-id='" + p.id + "'" + (choisis[p.id] ? " checked" : "") + " style='margin-top:4px'>",
        "<span><b>" + p.logo + " " + p.nom + "</b></span></label>",
        "<p style='font-size:.78rem;margin:8px 0 4px'><b>Pourquoi (critères objectifs)</b></p>",
        "<ul style='font-size:.76rem;margin:0 0 8px 16px;padding:0'>" + p.objectifs.map(function (o) { return "<li>" + o + "</li>"; }).join("") + "</ul>",
        "<p style='font-size:.78rem;margin:0 0 4px'><b>Comment recruter</b><br><span style='font-size:.76rem'>" + p.acces + "</span></p>",
        "<p style='font-size:.78rem;margin:8px 0 4px'><b>Aides et coûts (fourchettes, sources)</b></p>",
        "<ul style='font-size:.74rem;margin:0 0 0 16px;padding:0'>" + p.aides.map(function (a) {
          return "<li>" + a.lib + " : <b>" + a.four + "</b> <span style='color:#a8a29e'>(" + a.src + ")</span></li>";
        }).join("") + "</ul></div>");
    });
    h.push("</div>",
      "<div style='display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;align-items:center'>",
      "<button class='btn' onclick=\"window.be2PublicsImprimer()\">Imprimer ma fiche publics (1 page)</button>",
      "<button class='btn' style='background:var(--panel,#fff);color:var(--muted,#57534e);border-color:var(--border,#d6d3d1)' onclick=\"window.be2PublicsEffacer()\" title='Décoche tous les publics retenus (aucun envoi)'>Tout effacer</button>",
      "<span class='muted' style='font-size:.75rem'>Sélection mémorisée sur cet appareil · montants à vérifier avec le référent emploi.</span></div>",
      "</div>");
    zone.innerHTML = h.join("");
    Array.prototype.forEach.call(zone.querySelectorAll(".ep-coche"), function (c) {
      c.addEventListener("change", function () {
        choisis[c.getAttribute("data-id")] = c.checked;
        sauver();
      });
    });
  }

  window.be2PublicsImprimer = imprimer;
  window.be2PublicsEffacer = function () {
    choisis = {};
    try { localStorage.removeItem("be2-publics"); } catch (x) {}
    rendu();
  };
  rendu();
})();
