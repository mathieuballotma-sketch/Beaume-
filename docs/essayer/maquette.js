"use strict";

const maquette = JSON.parse(document.getElementById("maquette-donnees").textContent);

const {passages: passages, sources: sources} = maquette;

function el(tag, texte, classe) {
  const elt = document.createElement(tag);
  if (texte) elt.textContent = texte;
  if (classe) elt.className = classe;
  return elt;
}

function sourceDuPassage(id) {
  const {source: source, page: page} = passages[id];
  const lien = el("a", sources[source].référence + ", p. " + page);
  lien.href = sources[source].pdf + "#page=" + page;
  lien.target = "_blank";
  lien.rel = "noopener";
  return lien;
}

function extrait(id) {
  const box = el("div", "", "extrait");
  box.append(el("blockquote", passages[id].extrait), sourceDuPassage(id));
  return box;
}

function ouvrirListe(titre, contenu) {
  const d = el("details");
  d.append(el("summary", titre), ...contenu);
  return d;
}

document.querySelectorAll("[data-avertissement]").forEach(n => n.textContent = maquette.avertissement);

const ordre = [ [ "Actes et documents", p => p.type === "Acte ou document" ], [ "Attestations et témoignages", p => p.type === "Attestation ou témoignage" ], [ "Écrits du salarié", p => p.type === "Écrit du salarié" ], [ "Demandes principales du dispositif", p => p.rang === "principale" ], [ "Demandes subsidiaires du dispositif", p => p.rang === "subsidiaire" ], [ "Demandes du dispositif en tout état de cause", p => p.rang === "en tout état de cause" ], [ "Moyens des parties", p => p.type === "Moyens des parties" ], [ "Montants expliqués dans les motifs", p => p.type === "Montants expliqués dans les motifs" ] ];

const lecture = document.getElementById("lecture");

const essentiel = Object.values(passages).filter(p => p.essentiel).length;

function sujets(tous) {
  const liste = document.getElementById("sujets");
  liste.replaceChildren();
  maquette.sujets.forEach(({id: id, titre: titre, passages: ids}, index) => {
    if (index === 0 || index === 2) {
      liste.append(el("h3", index === 0 ? "I. Les faits et la procédure" : "II. Les prétentions et les moyens des parties", "division"));
    }
    const card = el("article", "", "sujet");
    card.id = id;
    card.append(el("h4", titre));
    for (const [label, accepte] of ordre) {
      const selection = ids.filter(k => (tous || passages[k].essentiel) && accepte(passages[k]));
      if (!selection.length) continue;
      card.append(el("p", label, "groupe"));
      selection.forEach(k => {
        if (passages[k].partie) card.append(el("small", passages[k].partie, "discret"));
        card.append(extrait(k));
      });
    }
    liste.append(card);
  });
  if (tous) liste.append(ouvrirListe("En-têtes, signatures et pieds de page", maquette.mentions_de_forme.map(extrait)));
  document.getElementById("titre-lecture").textContent = tous ? "Tous les passages" : "L’essentiel · " + essentiel + " passages";
  lecture.textContent = tous ? "Revenir à l’essentiel" : "Tous les passages";
  lecture.setAttribute("aria-pressed", tous);
}

lecture.onclick = () => sujets(lecture.getAttribute("aria-pressed") !== "true");

sujets(false);

function afficherDate(date) {
  if (date.includes("/")) return date.split("/").map(afficherDate).join(" à ");
  const moisSeul = date.length === 7;
  const jour = new Date(date + (moisSeul ? "-01" : "") + "T12:00:00Z");
  return jour.toLocaleDateString("fr-FR", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
    day: moisSeul ? undefined : "numeric"
  });
}

const blocs = new Map;

for (const id of maquette.chronologie) {
  const s = sources[id];
  if (!blocs.has(s.date)) {
    const ligne = el("div", "", "date"), liste = el("ul");
    ligne.append(el("strong", afficherDate(s.date)), liste);
    document.getElementById("dates").append(ligne);
    blocs.set(s.date, liste);
  }
  const doc = el("li");
  doc.id = "date-" + id;
  doc.append(el("span", s.référence + " · " + s.titre, "titre-piece"));
  const pieces = [ extrait(s.date_source) ];
  if (id === "piece-01") {
    const autres = maquette.sources_concordantes.contrat;
    const concordance = extrait("contrat");
    concordance.append(ouvrirListe(autres.length + " autres sources", autres.map(extrait)));
    pieces.push(concordance);
  }
  doc.append(ouvrirListe("Voir dans la pièce", pieces));
  blocs.get(s.date).append(doc);
}

const panneau = document.getElementById("confrontation");

function confronter(paire) {
  document.getElementById("titre-confrontation").textContent = paire.titre;
  const cotes = panneau.querySelector(".cotes");
  cotes.replaceChildren();
  for (const cote of paire.cotes) {
    const colonne = el("article");
    colonne.append(el("h3", cote.titre));
    for (const id of cote.passages) {
      const q = passages[id], f = el("figure");
      const image = el("img");
      image.src = q.image;
      image.width = 864;
      image.height = 1221;
      image.alt = "Page " + q.page + " de la " + sources[q.source].référence + ", extrait surligné";
      f.append(extrait(id), image);
      colonne.append(f);
    }
    cotes.append(colonne);
  }
  panneau.showModal();
  panneau.scrollTop = 0;
}

for (const paire of maquette.rapprochements) {
  const ligne = el("div", "", "paire");
  ligne.id = paire.id;
  const bouton = el("button", "Confronter les extraits", "bouton second");
  bouton.type = "button";
  bouton.setAttribute("aria-label", "Confronter les extraits · " + paire.titre);
  bouton.onclick = () => confronter(paire);
  ligne.append(el("h3", paire.titre), bouton);
  document.getElementById("paires").append(ligne);
}

for (const [partie, items] of Object.entries(maquette.bordereaux)) {
  const liste = el("div");
  liste.append(el("h3", partie));
  const citees = el("ul");
  for (const item of items) {
    const li = el("li");
    if (item.source) {
      const liens = [ extrait(item.citation) ];
      const a = el("a", "Ouvrir la pièce");
      a.href = sources[item.source].pdf;
      liens.push(a);
      li.append(ouvrirListe(sources[item.source].référence + " · " + sources[item.source].titre, liens));
    } else {
      li.id = "piece-adverse-09";
      li.append(extrait(item.citation), el("p", item.statut, "piece-manquante"));
    }
    citees.append(li);
  }
  liste.append(citees);
  document.getElementById("listes").append(liste);
}

if (location.hash) requestAnimationFrame(() => {
  const cible = document.getElementById(location.hash.slice(1));
  if (cible) {
    if (cible.id === "date-piece-09") cible.querySelector("details").open = true;
    cible.scrollIntoView();
  }
});