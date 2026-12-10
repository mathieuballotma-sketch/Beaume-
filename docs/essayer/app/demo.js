(function() {
  "use strict";
  var S = window.BEAUME_SYNTHESE, X = window.BEAUME_DEMO || {}, A = window.BEAUME_APP || {
    reponses: {}
  }, AIDE = window.BEAUME_AIDE;
  var FIN = "avis.html";
  var pl = function(n, un, des) {
    return n + " " + (n > 1 ? des : un);
  };
  var rangees = null;
  function piecesRangees() {
    if (!rangees) {
      try {
        rangees = JSON.parse(A.reponses["fiche_dossier|" + A.rang]).pieces || [];
      } catch (e) {
        rangees = [];
      }
    }
    return rangees;
  }
  function compte() {
    var noms = Object.keys(A.fichiers || {}), n = noms.length || D.pieces.length, p = noms.filter(function(f) {
      return S.piece(f).numero !== null;
    }).length;
    return {
      fichiers: n,
      pieces: p,
      ecritures: n - p,
      pages: D.manques.pages,
      annoncees: (X.bordereaux_total || {}).annoncees || 0
    };
  }
  var enTeteOuSignature = S.enTete;
  const motifs = [ "Mention d’attestation relative à l’identité du témoin ou à la formule légale.", "Formule répétée au moins trois fois dans le dossier, à quelques chiffres près.", "Passage des écritures non sélectionné pour la lecture. Aucun autre motif n’est indiqué.", "Passage repéré, puis écarté faute de place dans la lecture.", "Passage examiné, puis écarté faute de place dans la sélection finale." ];
  function importance(texte, motif) {
    const t = sansAccent(texte);
    const partie = /\b(?:ferrandou|brevalis|salarie|employeur|demandeur|defenderesse|societe)\b/.test(t);
    const montant = /\d[\d ,.]*\s*(?:€|euros?\b)/.test(t);
    const enjeu = /\b(?:licenciements?|fautes?|salaires?|heures?|entretiens?)\b/.test(t);
    const date = /\b\d{1,2}(?:er)? (?:janvier|fevrier|mars|avril|mai|juin|juillet|aout|septembre|octobre|novembre|decembre)(?: \d{4})?\b|\b\d{1,2}[/.]\d{1,2}[/.]\d{2,4}\b/.test(t);
    const acte = /\b(?:engag\w*|embauch\w*|convoqu\w*|notifi\w*|entretien|incident|mise a pied|licenciement|survenu\w*|reun\w*|sign[ée]\w*)\b/.test(t);
    if (!partie || motif < 2 || enTeteOuSignature(texte) || !(montant || enjeu || date && acte)) return 0;
    const demande = /\b(?:condamn\w*|demand\w*|sollicit\w*|rappel|indemnit\w*)\b/.test(t);
    return 5 * Number(montant) + 4 * Number(date && acte) + 3 * Number(enjeu) + 2 * Number(demande) + Number(/\b(?:ferrandou|brevalis)\b/.test(t));
  }
  const ecartes = window.ECARTES_D1.map((e, i) => ({
    i: "ecart-" + i,
    ecart: e,
    t: e[3],
    s: [],
    d: [],
    e: "source",
    importance: importance(e[3], e[4])
  }));
  function selectionEcarts(ps) {
    return ps.filter(p => p.importance).sort((a, b) => b.importance - a.importance).slice(0, 20);
  }
  const prioritaires = new Set(selectionEcarts(ecartes));
  ecartes.forEach(p => p.prioritaire = prioritaires.has(p));
  window.ecartesDossier = () => ecartes;
  window.motifEcart = p => "Motif · " + motifs[p.ecart[4]];
  function listeEcarts(ps, titre, classe = false) {
    const d = el("details", "dn-detail ecarts");
    d.append(el("summary", "", titre + " · " + pl(ps.length, "passage", "passages")));
    d.addEventListener("toggle", () => {
      if (!d.open || d.children.length > 1) return;
      if (classe) {
        ps.forEach(p => d.append(ligne(p, true)));
        return;
      }
      motifs.forEach((motif, k) => {
        const groupe = ps.filter(p => p.ecart[4] === k);
        if (!groupe.length) return;
        const bloc = el("details", "dn-detail motif");
        bloc.append(el("summary", "", motif + " (" + groupe.length + ")"));
        groupe.forEach(p => bloc.append(ligne(p, true)));
        d.append(bloc);
      });
    });
    return d;
  }
  window.ecartsPiece = f => accesEcarts(null, f);
  function accesEcarts(sujet, fichier) {
    const bloc = el("div", "dn-ecarts");
    const pieces = sujet && new Set(sujet.passages.flatMap(p => p.s.map(k => D.sources[k].f)));
    const ps = fichier ? ecartes.filter(p => p.ecart[0] === fichier) : pieces ? ecartes.filter(p => pieces.has(p.ecart[0])) : ecartes;
    if (pieces) bloc.append(el("small", "", "Dans les pièces citées sous ce titre"));
    const selection = selectionEcarts(ps), ids = new Set(selection);
    bloc.append(listeEcarts(selection, "Écartés à regarder", true), listeEcarts(ps.filter(p => !ids.has(p)), "Voir les autres écartés"));
    if (pieces) bloc.append(bouton("Tous les écartés du dossier", () => aller("manques"), "lien"));
    return bloc;
  }
  const defauts = {
    lettre: "La lettre du 14 mars 2025 est classée au 5 février, date de la convocation.",
    naissance: "La date de naissance du 14 juin 1986 relie à tort des horaires d’audience et de travail.",
    bordereau: "Beaume a confondu la lettre de licenciement produite par le salarié (pièce n° 9) avec le procès-verbal annoncé par la société (pièce adverse n° 9), absent du dossier."
  };
  window.alerteDemo = function(cle) {
    const n = el("div", "dn-limite colonnes", defauts[cle] + " ");
    n.dataset.defaut = cle;
    n.prepend(el("strong", "", "défaut connu, corrigé dans la prochaine version"), " · ");
    const a = el("a", "", "Voir dans la maquette");
    const cibles = {
      lettre: "date-piece-09",
      naissance: "chronologie",
      bordereau: "piece-adverse-09"
    };
    a.href = "maquette.html#" + cibles[cle];
    a.onclick = e => e.stopPropagation();
    n.append(a);
    return n;
  };
  window.signalNaissance = z => {
    const n = alerteDemo("naissance");
    n.append(" ", bouton("Voir le rapprochement enregistré", () => {
      aller("versions");
      document.getElementById("naissance")?.scrollIntoView({
        block: "center"
      });
    }, "lien"));
    z.append(n);
  };
  function lettre(p) {
    return p.i === 75 && p.d[0] === "2025-02-05";
  }
  function enListe(n) {
    if (!n || n.childNodes.length !== 1 || n.firstChild.nodeType !== 3) return;
    var t = n.firstChild.nodeValue, morceaux = t.split(/(?=•)/);
    if (morceaux.length < 4) return;
    n.replaceChildren();
    morceaux.forEach(function(m, k) {
      var s = document.createElement("span");
      s.className = k === 0 && m.charAt(0) !== "•" ? "dn-tete" : "dn-puce";
      s.textContent = m;
      n.appendChild(s);
    });
    n.classList.add("dn-liste");
  }
  var ligne0 = ligne;
  ligne = function(p, hors) {
    var n = ligne0(p, hors), r = n.querySelector(".ref");
    if (r && p.s && p.s.length && D.sources[p.s[0]]) {
      var s = D.sources[p.s[0]];
      r.textContent = S.citation(s.f, s.p) + (p.s.length > 1 ? " +" + (p.s.length - 1) : "");
      r.classList.add("dn-cite");
    }
    enListe(n.querySelector(".txt"));
    if (lettre(p) && (vue === "fil" || vue === "resume" || vue === "essentiel" && !hors)) {
      n.classList.add("tab");
      n.append(alerteDemo("lettre"));
    }
    return n;
  };
  var LIMITE = 5, deplies = {};
  function rangsDe(passages, dates) {
    var boite = el("div", dates ? "dn-fil" : "seule"), jour = null, bloc = null;
    passages.forEach(function(p) {
      if (!dates) {
        boite.append(ligne(p));
        return;
      }
      if (p.__date !== jour) {
        jour = p.__date;
        var b = el("div", "jour"), d = el("div", "date", S.enClair(jour));
        if (!p.__du_passage) {
          d.append(el("span", "dn-datepiece", "date de la pièce"));
        }
        bloc = el("div", "phrases");
        b.append(d, bloc);
        boite.append(b);
      }
      bloc.append(ligne(p));
    });
    return boite;
  }
  function sousPartie(z, s) {
    var n = s.passages.length;
    if (s.cle === "NC" && !n) return;
    var h = el("h3", "dn-sous", s.titre);
    h.id = "dn-" + s.cle;
    h.append(el("span", "dn-nombre", pl(n, "passage", "passages")));
    z.append(h);
    if (s.regle) z.append(el("p", "note dn-regle", s.regle));
    const ecarts = accesEcarts(s);
    if (!n) {
      z.append(el("p", "note", "Aucun passage de la lecture n'entre dans cette partie."));
      return;
    }
    var tout = deplies[s.cle] || n <= LIMITE + 1, dates = s.cle === "IA" || s.cle === "IB";
    z.append(rangsDe(tout ? s.passages : s.passages.slice(0, LIMITE), dates));
    if (!tout) z.append(bouton("Afficher les " + (n - LIMITE) + " autres passages", function() {
      deplies[s.cle] = true;
      rendre();
    }, "dn-plus")); else if (n > LIMITE + 1) z.append(bouton("Réduire", function() {
      delete deplies[s.cle];
      rendre();
      var t = document.getElementById("dn-" + s.cle);
      if (t) t.scrollIntoView({
        block: "start"
      });
    }, "dn-plus"));
    z.append(ecarts);
  }
  function rang(R, nombre, titre, texte, vers) {
    var t = el(vers ? "button" : "div", "rang" + (nombre === 0 ? " calme" : ""));
    t.append(el("b", "", String(nombre)), el("strong", "", titre), el("span", "", texte));
    if (vers) {
      t.append(el("span", "suite", "›"));
      t.onclick = function() {
        aller(vers);
      };
    }
    R.append(t);
    return t;
  }
  resume = function(z, L) {
    avis(z);
    var P = S.plan(D, piecesRangees()), I = P.intro, intro = el("section", "dn-intro");
    intro.id = "dn-intro";
    intro.append(el("p", "dn-sur", "Classement structuré du dossier"));
    var lignes = el("dl", "dn-fiche"), ajoute = function(terme, texte) {
      if (!texte) return;
      var d = el("div");
      d.append(el("dt", "", terme), el("dd", "", texte));
      lignes.append(d);
    };
    ajoute("Parties", I.demandeur && I.defense ? I.demandeur + " (demandeur) c/ " + I.defense + " (défenderesse)" : I.dossier);
    if (I.juridiction) ajoute("Juridiction", I.juridiction.t + " " + S.citation(I.juridiction.f, I.juridiction.p));
    var c = compte();
    ajoute("Dossier", c.ecritures + " jeux de conclusions et " + c.pieces + " pièces · " + I.pages + " pages");
    intro.append(lignes);
    var sommaire = el("nav", "dn-plan");
    sommaire.setAttribute("aria-label", "Plan de la lecture");
    var vers = function(id) {
      return function() {
        var t = document.getElementById(id);
        if (t) t.scrollIntoView({
          block: "start",
          behavior: "auto"
        });
      };
    };
    P.parties.forEach(function(g) {
      var li = el("p", "dn-ligne");
      li.append(el("span", "dn-plan-texte", g.titre), bouton(g.titre, vers("dn-" + g.cle), "dn-titre"));
      g.sous.filter(function(s) {
        return s.cle !== "NC" || s.passages.length;
      }).forEach(function(s) {
        li.append(bouton(s.titre + " (" + s.passages.length + ")", vers("dn-" + s.cle), "dn-entree"));
      });
      sommaire.append(li);
    });
    var fin = el("p", "dn-ligne");
    fin.append(bouton("À contrôler", vers("dn-controle"), "dn-titre"), el("span", "dn-entree dn-dit", "Bordereaux et passages écartés"));
    sommaire.append(fin);
    intro.append(sommaire);
    z.append(intro);
    P.parties.forEach(function(g) {
      var h = el("h2", "annee", g.titre);
      h.id = "dn-" + g.cle;
      z.append(h);
      g.sous.forEach(function(s) {
        sousPartie(z, s);
      });
    });
    var h = el("h2", "annee", "À contrôler");
    h.id = "dn-controle";
    z.append(h);
    var R = el("div", "rangs");
    rang(R, (D.versions || []).length, "Rapprochements à examiner", "Comparer deux passages dans leur contexte.", "versions");
    rang(R, compte().annoncees, "Pièces annoncées aux bordereaux", "Consulter les deux listes et la pièce adverse n° 9.", "manques");
    z.append(R, accesEcarts());
  };
  function constatBordereaux() {
    var noms = piecesRangees().map(function(p) {
      return p.nom;
    }), manque = [];
    (X.bordereaux || []).forEach(function(b) {
      var adverse = /d[ée]fende/i.test(b.fichier), portes = {};
      noms.forEach(function(n) {
        var x = S.piece(n);
        if (x.numero !== null && x.adverse === adverse) portes[x.numero] = 1;
      });
      b.articles.forEach(function(a) {
        if (!portes[+a.numero]) manque.push({
          bordereau: b,
          article: a,
          adverse: adverse
        });
      });
    });
    return manque;
  }
  var manques0 = manques;
  manques = function(z) {
    manques0(z);
    const bloc = el("section", "dn-bloc"), coeur = el("div");
    bloc.id = "dn-bilan";
    coeur.id = "dn-bilan-coeur";
    coeur.append(el("h3", "", "Écartés à regarder"), el("p", "", "Les 20 premiers passages concernent une partie et mentionnent un montant, un événement daté ou un terme décisif."), accesEcarts());
    bloc.append(coeur);
    z.append(bloc);
    var t = X.bordereaux_total;
    if (t && X.bordereaux) {
      var c = constatBordereaux(), bb = el("section", "dn-bloc");
      bb.id = "dn-bordereaux";
      bb.append(el("h3", "", "Pièces annoncées aux bordereaux"));
      bb.append(el("p", "", t.annoncees + " pièces annoncées pour " + compte().pieces + " pièces au dossier. Le relevé enregistré indique " + t.presentes + " pièces présentes et " + t.absentes + " absente."));
      if (c.length) bb.append(alerteDemo("bordereau"));
      var d = el("details", "dn-detail");
      d.append(el("summary", "", "Les " + t.annoncees + " pièces annoncées, telles que Beaume les a lues"));
      X.bordereaux.forEach(function(bo) {
        var adverse = /d[ée]fende/i.test(bo.fichier), ul = el("ul");
        d.append(el("h4", "", S.piece(bo.fichier).ref + ", p. " + bo.page));
        bo.articles.forEach(function(a) {
          ul.append(el("li", "", "Pièce " + (adverse ? "adverse " : "") + "n° " + a.numero + " — " + a.designation + " · " + a.statut + " selon Beaume"));
          if (adverse && +a.numero === 9) ul.lastChild.append(alerteDemo("bordereau"));
        });
        d.append(ul);
      });
      bb.append(d);
      z.append(bb);
    }
    z.append(bouton("Rapprochements à examiner", () => aller("versions"), "dn-plus"), bouton("Contrôle des connexions", () => aller("reseau"), "dn-plus"));
  };
  function aidesDeLaPage() {
    if (!AIDE) return;
    var q = function(s) {
      return document.querySelector(s);
    };
    AIDE.poser(q("#code"), "Document ou allégation indique la nature de la source. Votre décision reste distincte.", "dans");
    AIDE.poser(q("#dn-bordereaux h3"), "Le bordereau est la liste des pièces qu'une partie annonce. Beaume le lit dans les écritures et cherche chaque pièce dans le dossier.", "dans");
    AIDE.poser(q("#exporter"), "Sur un Mac, Beaume met la lecture en page, avec le renvoi aux pièces, en PDF ou en Word. Ici, l'export montre le document de ce dossier fictif.", "apres");
  }
  function memeNumerotation() {
    var c = D && D.carte && D.carte.pieces;
    if (!c || c.__dn) return;
    Object.keys(c).forEach(function(k) {
      c[k] = c[k].map(function(n) {
        return S.piece(n).nom;
      });
    });
    Object.defineProperty(c, "__dn", {
      value: true
    });
  }
  var NOMS = null;
  function memesNoms(racine) {
    if (!racine || !document.createTreeWalker) return;
    if (!NOMS) NOMS = Object.keys(A.fichiers || {}).sort(function(a, b) {
      return b.length - a.length;
    }).map(function(f) {
      return [ f, f.replace(/\.[A-Za-z0-9]{2,5}$/, ""), S.piece(f).nom ];
    });
    var marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n, a = [];
    while (n = marche.nextNode()) {
      var v = n.nodeValue;
      if (v.indexOf("Pièce ") < 0 && v.indexOf("Conclusions ") < 0 && v.indexOf(" pièces") < 0) continue;
      var p = n.parentNode;
      if (p && p.closest && p.closest(".txt, .mot, blockquote, .t-phrase, .dz-ph, .dz-passage, mark, .prose, .t-avant, .dn-annotation, textarea")) continue;
      a.push(n);
    }
    var nf = D.pieces.length;
    a.forEach(function(x) {
      var t = x.nodeValue;
      NOMS.forEach(function(N) {
        if (t.indexOf(N[0]) >= 0) t = t.split(N[0]).join(N[2]);
        if (N[1] !== N[2] && t.indexOf(N[1]) >= 0) t = t.split(N[1]).join(N[2]);
      });
      t = t.split(nf + " pièces lues").join(nf + " fichiers lus").split(nf + " pièces").join(nf + " fichiers");
      if (t !== x.nodeValue) x.nodeValue = t;
    });
  }
  var rendre0 = rendre, vueMemo = null;
  rendre = function() {
    memeNumerotation();
    const ouverts = [ ...document.querySelectorAll("#page .ecarts") ].map(d => [ d.open, [ ...d.querySelectorAll(".motif") ].map(m => m.open) ]);
    var r = rendre0.apply(this, arguments);
    if (vueMemo === vue) document.querySelectorAll("#page .ecarts").forEach((d, i) => {
      if (!ouverts[i]?.[0]) return;
      d.open = true;
      d.dispatchEvent(new Event("toggle"));
      d.querySelectorAll(".motif").forEach((m, j) => m.open = !!ouverts[i][1][j]);
    });
    vueMemo = vue;
    var creation = document.getElementById("nomdossier");
    if (creation && creation.parentNode) creation.parentNode.style.display = "none";
    document.querySelectorAll("#page blockquote").forEach(enListe);
    memesNoms(document.getElementById("page"));
    aidesDeLaPage();
    return r;
  };
  var remplir0 = remplir;
  remplir = function(p) {
    var r = remplir0.apply(this, arguments), T = document.getElementById("tiroir");
    if (T) {
      T.querySelectorAll(".t-phrase, blockquote").forEach(enListe);
      memesNoms(T);
      if (lettre(p)) T.querySelector(".t-phrase")?.after(alerteDemo("lettre"));
      reperesTiroir(p, T);
    }
    return r;
  };
  function reperesTiroir(p, T) {
    var R = window.BEAUME_REPERES;
    if (!R) return;
    if (feuillet && feuillet.i === p.i) {
      var bloc = T.querySelector(".feuillet-bloc");
      if (bloc) R.poser(bloc.parentNode, bloc, "page", "Page de la pièce.", "Le passage est surligné ; comparez-le à la carte, puis revenez au passage.");
    } else {
      var tete = T.querySelector(".t-tete");
      if (tete) R.poser(T, tete.nextSibling, "carte", "Carte du passage.", "Vérifiez la recopie sur la pièce, puis choisissez une décision avec les boutons.");
    }
  }
  document.addEventListener("click", function(ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("#tiroir button") : null;
    if (!b || !window.BEAUME_REPERES) return;
    if (/^← Revenir au passage/.test(b.textContent || "")) BEAUME_REPERES.vu("page"); else if (/^Voir dans la pièce/.test(b.textContent || "")) BEAUME_REPERES.vu("carte");
  }, true);
  var gesteDit = null, geste0 = geste, dire0 = dire;
  geste = function(p, quoi) {
    var c = C[p.i] || {};
    gesteDit = {
      quoi: quoi,
      recopie: !!c.recopie
    };
    if (window.BEAUME_REPERES) BEAUME_REPERES.vu("carte");
    try {
      return geste0.apply(this, arguments);
    } finally {
      gesteDit = null;
    }
  };
  dire = function(texte) {
    var a = Array.prototype.slice.call(arguments);
    if (gesteDit && texte === "Enregistré dans ce navigateur.") {
      var q = gesteDit.quoi;
      a[0] = q === "validee" ? gesteDit.recopie ? "Validation retirée. Annulable." : "Recopie validée. Annulable." : {
        note: "Note enregistrée. Annulable.",
        retenue: "Passage retenu. Annulable.",
        retiree: "Passage écarté. Annulable.",
        contestee: "Passage contesté. Annulable.",
        fausse: "Erreur signalée. Annulable."
      }[q] || texte;
    }
    return dire0.apply(this, a);
  };
  ouvrirDossier = function(id) {
    pont().ouvrir(id).then(function(t) {
      D = JSON.parse(t);
      return pont().lire(D.id);
    }).then(function(t) {
      C = lireGestes(t);
      aller("resume");
      apprendre();
    });
  };
  var guide = {
    pas: null,
    fait: false,
    minuterie: null,
    passage: null,
    vus: {},
    clic: false,
    tics: 0,
    decale: 0,
    libre: null
  };
  function passageDeLaVisite() {
    if (guide.passage !== null) return D.phrases.filter(function(p) {
      return p.i === guide.passage;
    })[0];
    var P = S.plan(D, piecesRangees()), tous = P.parties[0].sous[0].passages.concat(P.parties[0].sous[1].passages);
    var surligne = function(p) {
      var v = A.reponses["piece|" + A.analyse + "|" + p.s[0] + "|0"];
      return v && v.rects && v.rects.length;
    };
    var p = tous.filter(function(x) {
      return couleur(x) === "verifie" && x.__du_passage && surligne(x) && x.t.length < 220 && !enTeteOuSignature(x.t);
    })[0] || tous.filter(surligne)[0] || tous[0];
    guide.passage = p ? p.i : null;
    return p;
  }
  function lecture(cb) {
    var va = function() {
      fermerLeTiroir();
      if (vue !== "resume") aller("resume");
      cb();
    };
    if (typeof C === "object" && C && guide.gestesLus) return va();
    pont().lire(D.id).then(function(t) {
      C = lireGestes(t);
      guide.gestesLus = true;
      va();
    });
  }
  function montrerPassage(cb) {
    lecture(function() {
      var p = passageDeLaVisite();
      if (!p) return cb();
      deplies.IA = deplies.IB = true;
      rendre();
      var T = document.getElementById("tiroir");
      if (T) T.style.width = "";
      ouvrir(p);
      cb();
    });
  }
  function ensemble(liste) {
    var L = Array.prototype.filter.call(liste, function(n) {
      return n.getClientRects().length;
    });
    if (!L.length) return null;
    return {
      faux: true,
      de: L[0],
      getBoundingClientRect: function() {
        var r = null;
        L.forEach(function(n) {
          var c = n.getBoundingClientRect();
          r = r ? {
            left: Math.min(r.left, c.left),
            top: Math.min(r.top, c.top),
            right: Math.max(r.right, c.right),
            bottom: Math.max(r.bottom, c.bottom)
          } : {
            left: c.left,
            top: c.top,
            right: c.right,
            bottom: c.bottom
          };
        });
        r.width = r.right - r.left;
        r.height = r.bottom - r.top;
        return r;
      }
    };
  }
  var ETAPES = [ {
    q: "Qu'est-ce que c'est ?",
    ou: "Lecture, classement structuré",
    reste: "environ 5 min",
    texte: "Beaume sélectionne et classe les passages du dossier, sans reformuler leur contenu. Chaque extrait renvoie à la pièce et à la page.",
    plus: "Le classement structuré du dossier présente les faits et la procédure, puis les prétentions et les moyens des parties.",
    evite: function() {
      return "Ouvrir les " + compte().fichiers + " fichiers un à un pour savoir ce que contient le dossier.";
    },
    avant: function(cb) {
      lecture(function() {
        window.scrollTo(0, 0);
        cb();
      });
    },
    cible: function() {
      return [ document.getElementById("dn-intro"), document.querySelector("#dn-intro .dn-plan") ];
    }
  }, {
    q: "Est-ce que je peux faire confiance à ce que je lis ?",
    ou: function() {
      return guide.fait ? "Lecture, page de la pièce" : "Lecture, carte du passage";
    },
    reste: "environ 4 min",
    attend: true,
    texte: "Chaque passage est recopié mot pour mot, avec sa pièce et sa page. Vous pouvez le contrôler vous-même.",
    demande: "À vous : cliquez « Voir dans la pièce » ; la page de la pièce s'ouvre, passage surligné.",
    apres: "La pièce est ouverte à la bonne page, le passage surligné. Vous pouvez contrôler la recopie et ajouter une note.",
    evite: function() {
      return "Retrouver la page d'origine : un clic, au lieu de feuilleter les " + compte().pages + " pages.";
    },
    avant: function(cb) {
      guide.fait = false;
      montrerPassage(cb);
    },
    cible: function() {
      return guide.fait ? [ document.querySelector("#tiroir .feuillet"), ensemble(document.querySelectorAll("#tiroir .feuillet .surligne")) ] : document.querySelector("#tiroir .voir");
    }
  }, {
    q: "Qu'est-ce qui a été laissé de côté ?",
    ou: "À contrôler, écartés à regarder",
    reste: "environ 3 min",
    texte: "Commencez par les « Écartés à regarder ». Ils concernent une partie et mentionnent un montant, un événement daté ou un terme décisif.",
    plus: "Dans chaque sujet, ouvrez les autres écartés par motif. La référence mène à la page de la pièce.",
    avant: function(cb) {
      fermerLeTiroir();
      aller("manques");
      cb();
    },
    cible: function() {
      return [ document.getElementById("dn-bilan"), document.getElementById("dn-bilan-coeur") ];
    }
  }, {
    q: "Que manque-t-il au dossier ?",
    ou: "À contrôler, pièces annoncées aux bordereaux",
    reste: "environ 2 min",
    texte: "Les deux bordereaux annoncent 24 pièces. Le dossier en contient 23.",
    plus: "Comparez les deux pièces n° 9. Seule la lettre de licenciement figure au dossier. Le procès-verbal annoncé par la société manque.",
    avant: function(cb) {
      fermerLeTiroir();
      if (vue !== "manques") aller("manques");
      cb();
    },
    cible: function() {
      return [ document.getElementById("dn-bordereaux"), document.querySelector("#dn-bordereaux .dn-limite") ];
    }
  }, {
    q: "Où vont mes documents ?",
    ou: "Contrôle des connexions",
    reste: "environ 1 min",
    texte: "Écran enregistré sur le Mac pendant une vraie lecture ; la page que vous consultez est un site web.",
    plus: "Le contrôle vérifie si macOS refuse les tentatives de connexion. Sur Mac, activez un pare-feu comme LuLu, lancez une lecture et surveillez les demandes de Beaume.",
    avant: function(cb) {
      fermerLeTiroir();
      if (vue !== "reseau") {
        sorties = null;
        aller("reseau");
      }
      cb();
    },
    cible: function() {
      return [ ensemble(document.querySelectorAll("#page .preuve")), document.querySelector("#page .preuve") ];
    }
  }, {
    q: "Que vérifiez-vous ?",
    ou: "Lecture, carte du passage",
    reste: "moins d’1 min",
    texte: "Beaume ne tranche pas le dossier : l’avocat vérifie les extraits et conduit l’analyse.",
    plus: "« Validation de la recopie » confirme la citation. « Je retiens ce passage » marque votre choix. Une note laisse l’original intact.",
    avant: function(cb) {
      montrerPassage(cb);
    },
    cible: function() {
      return ensemble(document.querySelectorAll("#tiroir .t-actions button"));
    }
  } ];
  var ESSAI = [ {
    q: "Beaume lit le dossier",
    ou: "Lecture du dossier fictif, en cours",
    texte: "C'est l'écran que vous aurez sur votre ordinateur ; certaines vues peuvent encore changer, et la visite guidée est propre à cette démonstration. Ici, la lecture faite sur un Mac le 5 décembre 2026 est rejouée à sa vitesse réelle.",
    plus: "La page web rejoue la lecture du dossier fictif.",
    avant: function(cb) {
      cb();
    },
    cible: function() {
      return document.querySelector("#page .etapes");
    }
  }, {
    q: "La lecture est ouverte",
    ou: "Lecture, classement structuré",
    fin: true,
    texte: "Sur votre ordinateur, vous en seriez au même point. Ouvrez un passage, voyez-le dans la pièce, puis contrôlez la recopie ou ajoutez une note.",
    plus: "Deux différences avec votre ordinateur : ici, le dossier était déjà déposé, et la lecture était déjà faite.",
    avant: function(cb) {
      cb();
    },
    cible: function() {
      return [ document.getElementById("dn-intro"), document.querySelector("#dn-intro .dn-plan") ];
    }
  } ];
  var LISTE = ETAPES, G = null, anneau = null;
  var val = function(x) {
    return typeof x === "function" ? x() : x;
  };
  var REDUIT = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches), T_SORT = REDUIT ? 0 : 130;
  var enPlace = function(f) {
    var fait = false, va = function() {
      if (!fait) {
        fait = true;
        f();
      }
    };
    if (REDUIT || !window.requestAnimationFrame) return setTimeout(va, 0);
    requestAnimationFrame(va);
    setTimeout(va, 120);
  };
  function poserAnneau(css, vide) {
    var neuf = anneau.cloneNode(false);
    neuf.classList.toggle("dn-vide", !!vide);
    neuf.style.cssText = css;
    if (anneau.parentNode) {
      anneau.replaceWith(neuf);
      void neuf.offsetWidth;
    }
    anneau = neuf;
  }
  function sansZone() {
    guide.cleZone = null;
    guide.zoneFixe = false;
    if (anneau.parentNode && anneau.classList.contains("dn-vide")) return;
    poserAnneau("position:fixed;left:-60px;top:-60px;width:12px;height:12px", true);
  }
  function construire() {
    if (G) return;
    G = el("section", "dn-efface");
    G.id = "dn-guide";
    G.setAttribute("role", "dialog");
    G.setAttribute("aria-labelledby", "dn-guide-q");
    G.setAttribute("aria-live", "polite");
    anneau = el("div", "dn-ferme dn-absent");
    anneau.id = "dn-anneau";
    anneau.setAttribute("aria-hidden", "true");
    sansZone();
    document.body.append(anneau, G);
    void anneau.offsetWidth;
    anneau.classList.remove("dn-absent");
    if (!guide.ecoute) {
      guide.ecoute = true;
      window.addEventListener("resize", function() {
        if (!G) return;
        if (guide.libre) poserLibre(); else if (guide.pas !== null && !guide.enCours) {
          disposer();
          choisirLaZone();
          guide.cleZone = null;
          eclairer();
        }
      });
      document.addEventListener("scroll", function(ev) {
        if (G && guide.pas !== null && !guide.enCours && guide.zoneFixe && ev.target !== document) eclairer();
      }, true);
    }
  }
  function tete(avance, quitterDit, quitterFait) {
    var t = el("div", "dn-g-tete"), a = el("span", "dn-g-avance", ""), k = avance.indexOf(" — ");
    if (k < 0) a.textContent = avance; else a.append(avance.slice(0, k), el("span", "dn-g-tiret", " — "), el("span", "dn-g-reste", avance.slice(k + 3)));
    const avis = el("a", "avis-direct", "Donner mon avis");
    avis.href = FIN + "?avis=1";
    t.append(a, avis, bouton(quitterDit, quitterFait, "dn-g-quitter"));
    return t;
  }
  function contenu(k, fait) {
    var e = LISTE[k], dernier = k === LISTE.length - 1, essai = LISTE === ESSAI;
    G.replaceChildren();
    var points = el("div", "dn-g-barre");
    points.setAttribute("aria-hidden", "true");
    LISTE.forEach(function(_, j) {
      points.append(el("i", j === k ? "la" : j < k ? "vue" : ""));
    });
    var corps = el("div", "dn-g-corps"), q = el("h2", "", e.q);
    q.id = "dn-guide-q";
    q.tabIndex = -1;
    if (e.ou) corps.append(el("p", "dn-g-lieu", "Vous êtes ici : " + val(e.ou)));
    corps.append(q, el("p", "", e.attend && fait ? e.apres : val(e.texte)));
    if (e.attend && !fait) corps.append(el("p", "dn-g-demande", e.demande)); else if (e.plus && !(e.attend && fait)) corps.append(el("p", "dn-g-plus", val(e.plus)));
    if (e.evite) {
      var v = el("p", "dn-g-evite");
      v.append(el("b", "", e.eviteTitre || "Ce que cela vous évite"), el("span", "", val(e.evite)));
      corps.append(v);
    }
    if (essai && k === 0) corps.append(zoneTextes());
    var pied = el("div", "dn-g-pied");
    if (essai) {
      if (e.fin) pied.append(bouton("Trois choses à vérifier vous-même", function() {
        aVous(true);
      }, "dn-g-lien dn-g-passer"), bouton("Continuer librement", function() {
        sortir(barre);
      }, "dn-g-suite"));
    } else {
      if (k > 0) pied.append(bouton("Retour", function() {
        etape(k - 1);
      }, "dn-g-lien dn-g-retour"));
      pied.append(bouton("Passer", function() {
        dernier ? recap() : etape(k + 1);
      }, "dn-g-lien dn-g-passer"));
      if (!(e.attend && !fait)) pied.append(bouton(dernier ? "Terminer la visite" : "Suivant", function() {
        guide.vus[k] = true;
        dernier ? recap() : etape(k + 1);
      }, "dn-g-suite"));
    }
    G.append(tete(essai ? "Votre essai — " + (k + 1) + " sur " + LISTE.length : "Étape " + (k + 1) + " sur " + LISTE.length + " — " + e.reste, essai ? "Quitter l'essai" : "Quitter la visite", quitter), points, corps);
    if (pied.children.length) G.append(pied);
  }
  function cibles() {
    if (guide.pas === null) return [];
    var e = LISTE[guide.pas], c = e.cible ? e.cible() : null;
    return (Array.isArray(c) ? c : [ c ]).filter(function(n) {
      if (!n || !n.getBoundingClientRect) return false;
      var r = n.getBoundingClientRect();
      return r.right - r.left > 0 && r.bottom - r.top > 0;
    });
  }
  function dansTiroir(n) {
    var T = document.getElementById("tiroir"), m = n && n.faux ? n.de : n;
    return !!(T && m && T.contains(m));
  }
  function basDeLEntete() {
    var h = document.querySelector("header"), r = h && h.getBoundingClientRect ? h.getBoundingClientRect() : null;
    return r && r.bottom > 0 && getComputedStyle(h).position === "sticky" ? r.bottom : 0;
  }
  function decaler(d) {
    d = Math.max(0, Math.round(d));
    guide.decale = d;
    document.body.style.setProperty("--dn-decale", d + "px");
    document.body.classList.toggle("dn-cote", d > 0);
  }
  function plusLongue() {
    var plus = 0;
    LISTE.forEach(function(e, k) {
      [ false, true ].forEach(function(fait) {
        if (fait && !e.attend) return;
        contenu(k, fait);
        plus = Math.max(plus, G.offsetHeight);
      });
    });
    return plus + 2;
  }
  function disposer() {
    var W = window.innerWidth, H = window.innerHeight, main = document.querySelector("main"), r = main.getBoundingClientRect(), gauche = r.left - guide.decale, MARGE = 24;
    var larg = Math.min(380, Math.floor(W - (2 * MARGE + r.width + 12)));
    guide.mode = W >= 760 && larg >= 300 ? "cote" : "bas";
    G.classList.remove("dn-libre", "dn-recap");
    G.classList.toggle("dn-etroit", guide.mode === "bas");
    G.classList.toggle("dn-serre", guide.mode === "cote" && larg < 350);
    if (guide.mode === "cote") {
      G.style.cssText = "left:" + MARGE + "px;top:0;width:" + larg + "px;height:auto;visibility:hidden";
      var b = document.getElementById("dn-bandeau"), h = document.querySelector("header"), sous = (b ? b.offsetHeight : 0) + Math.max(h ? h.offsetHeight : 0, 100) + 16, plus = plusLongue();
      guide.haut = Math.max(12, Math.min(sous, H - 12 - plus));
      guide.feuille = 0;
      G.style.cssText = "left:" + MARGE + "px;top:" + guide.haut + "px;width:" + larg + "px;height:" + Math.min(plus, H - guide.haut - 12) + "px";
      decaler(MARGE + larg + MARGE - gauche);
    } else {
      decaler(0);
      var l = Math.min(W, 620), x = Math.round((W - l) / 2);
      G.style.cssText = "left:" + x + "px;bottom:0;width:" + l + "px;height:auto;visibility:hidden";
      guide.feuille = Math.min(plusLongue(), Math.round(H * .64));
      G.style.cssText = "left:" + x + "px;bottom:0;width:" + l + "px;height:" + guide.feuille + "px";
    }
    document.body.classList.toggle("dn-bas", guide.mode === "bas");
    document.body.style.setProperty("--dn-feuille", guide.feuille + "px");
    if (guide.pas !== null) contenu(guide.pas, guide.fait);
  }
  function aire(n) {
    var H = window.innerHeight, T = document.getElementById("tiroir"), bas = guide.mode === "bas" ? H - guide.feuille - 10 : H - 10;
    return dansTiroir(n) ? {
      haut: T.getBoundingClientRect().top + 10,
      bas: Math.min(H, T.getBoundingClientRect().bottom)
    } : {
      haut: basDeLEntete() + 10,
      bas: bas
    };
  }
  function choisirLaZone() {
    var L = cibles();
    if (!L.length) return guide.zone = null;
    guide.zone = L.filter(function(n) {
      var a = aire(n), r = n.getBoundingClientRect();
      return r.bottom - r.top <= a.bas - a.haut - 16;
    })[0] || L[0];
    return guide.zone;
  }
  function allerALaZone() {
    var n = guide.zone;
    if (!n) return;
    var a = aire(n), r = n.getBoundingClientRect(), T = document.getElementById("tiroir"), h0 = r.bottom - r.top;
    if (r.top >= a.haut && Math.min(r.bottom, r.top + (a.bas - a.haut - 16)) <= a.bas) return;
    if (dansTiroir(n)) {
      T.scrollTop += r.top - a.haut - Math.round(Math.min(180, Math.max(12, (a.bas - a.haut - h0) / 3)));
      return;
    }
    var h = document.querySelector("header"), colle = h && getComputedStyle(h).position === "sticky" ? h.offsetHeight : 0, racine = document.documentElement;
    racine.style.scrollBehavior = "auto";
    window.scrollTo(0, Math.max(0, window.scrollY + r.top - colle - 22));
    racine.style.scrollBehavior = "";
  }
  function eclairer() {
    if (!anneau) return;
    var n = guide.zone;
    if (!n || !n.getBoundingClientRect) return sansZone();
    var fixe = dansTiroir(n), r = n.getBoundingClientRect(), sx = fixe ? 0 : window.scrollX, sy = fixe ? 0 : window.scrollY;
    var cle = [ fixe, Math.round(r.left + sx), Math.round(r.top + sy), Math.round(r.right - r.left), Math.round(r.bottom - r.top), guide.mode, guide.feuille ].join();
    if (cle === guide.cleZone) return;
    var a = aire(n), haut = Math.max(r.top, a.haut), bas = Math.min(r.bottom, a.bas);
    if (bas - haut < 2) return sansZone();
    if (!fixe && (r.bottom < -8e3 || r.top > window.innerHeight + 8e3)) {
      sansZone();
      anneau.classList.add("dn-ferme");
      return;
    }
    guide.cleZone = cle;
    guide.zoneFixe = fixe;
    poserAnneau("position:" + (fixe ? "fixed" : "absolute") + ";left:" + (Math.round(r.left) - 6 + sx) + "px;top:" + (Math.round(haut) - 6 + sy) + "px;width:" + (Math.round(r.right - r.left) + 12) + "px;height:" + (Math.round(bas - haut) + 12) + "px", false);
    if (!guide.enCours) anneau.classList.remove("dn-ferme");
  }
  function figerLEntete() {
    var a = document.querySelector("header .haut"), o = document.getElementById("onglets");
    if (!a || !o || !o.children.length) return;
    var dedans = function(n) {
      var c = getComputedStyle(n);
      return c.boxSizing === "border-box" ? n.offsetHeight : Math.max(0, n.offsetHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom));
    };
    document.body.style.setProperty("--dn-haut", dedans(a) + "px");
    document.body.style.setProperty("--dn-onglets", dedans(o) + "px");
  }
  function fermerLeTiroir() {
    if (ouverte === null) return;
    var T = document.getElementById("tiroir");
    if (T) {
      T.style.width = T.offsetWidth + "px";
      setTimeout(function() {
        T.style.width = "";
      }, 60);
    }
    fermer(true);
  }
  function sousLEntete(oui) {
    var h = document.querySelector("header");
    document.body.classList.toggle("dn-sous-entete", !!oui && !!h && getComputedStyle(h).position === "sticky");
  }
  function transition(preparer, ecrire0) {
    guide.enCours = true;
    G.classList.add("dn-efface");
    anneau.classList.add("dn-ferme");
    setTimeout(function() {
      if (!G) return;
      preparer(function() {
        if (!G) return;
        figerLEntete();
        document.body.classList.remove("dn-page-en-attente");
        ecrire0();
        choisirLaZone();
        allerALaZone();
        guide.cleZone = null;
        eclairer();
        sousLEntete(guide.cleZone && !guide.zoneFixe);
        enPlace(function() {
          if (!G) return;
          G.classList.remove("dn-efface");
          if (guide.cleZone) anneau.classList.remove("dn-ferme");
          document.body.classList.remove("dn-prepare");
          guide.enCours = false;
          var q = document.getElementById("dn-guide-q");
          if (q && q.focus) q.focus({
            preventScroll: true
          });
        });
      });
    }, T_SORT);
  }
  function quand(pret, suite, delai) {
    var t0 = Date.now(), tic = function() {
      if (pret() || Date.now() - t0 > delai) suite(); else setTimeout(tic, 16);
    };
    tic();
  }
  function stable(suite, delai) {
    var t0 = Date.now(), dernier = "", tic = function() {
      var L = cibles(), r = L.length ? L[0].getBoundingClientRect() : null, cle = r ? [ Math.round(r.left), Math.round(r.top + window.scrollY), Math.round(r.right - r.left), Math.round(r.bottom - r.top) ].join() : "";
      if (cle && cle === dernier || Date.now() - t0 > delai) return suite();
      dernier = cle;
      setTimeout(tic, 16);
    };
    tic();
  }
  function etape(k) {
    construire();
    if (AIDE) AIDE.fermer();
    oterBarre();
    var entree = guide.pas === null || !!guide.libre;
    guide.libre = null;
    guide.pas = k;
    guide.fait = false;
    transition(function(suite) {
      document.body.classList.add("dn-visite");
      if (entree) disposer();
      LISTE[k].avant(function() {
        stable(suite, 600);
      });
    }, function() {
      contenu(k, false);
    });
    clearInterval(guide.minuterie);
    guide.minuterie = setInterval(veiller, 250);
  }
  function pagePrete(suite) {
    quand(function() {
      var im = document.querySelector("#tiroir .feuillet img");
      return !!im && im.complete && im.naturalWidth > 0;
    }, function() {
      quand(function() {
        return !!document.querySelector("#tiroir .feuillet .surligne");
      }, function() {
        stable(suite, 300);
      }, 500);
    }, 4e3);
  }
  var voirPiece0 = voirPiece;
  voirPiece = function(p) {
    var attendu = !!G && guide.pas !== null && !guide.libre && LISTE === ETAPES && LISTE[guide.pas].attend && !guide.fait && !guide.enCours;
    if (attendu) document.body.classList.add("dn-page-en-attente");
    var r = voirPiece0.apply(this, arguments);
    if (attendu) {
      guide.fait = true;
      guide.clic = true;
      var k = guide.pas, placee = false;
      pagePrete(function() {
        if (!G || guide.pas !== k) return;
        choisirLaZone();
        allerALaZone();
        document.body.classList.remove("dn-page-en-attente");
        placee = true;
      });
      transition(function(suite) {
        quand(function() {
          return placee;
        }, suite, 4500);
      }, function() {
        contenu(k, true);
      });
    }
    return r;
  };
  var T_MIN = 5400, T_FONDU = 250, lect = null;
  var TEXTES_F = [ [ "connaître la machine", "Avant de lire, Beaume s'assure que l'ordinateur ne peut rien envoyer en ligne pendant la lecture." ], [ "lire le dossier", "Il lit chaque pièce, page par page. Chaque phrase reçoit une adresse : la pièce, la page, sa place dans la page." ], [ "désigner les phrases utiles", "Il retient les passages utiles au dossier. Pour chaque passage écarté, il note le motif de l'écart." ] ];
  var ETQ_F = "Comment il fonctionne", ETQ_H = "L'histoire de Beaume";
  var SUITE = [ [ "rédiger le résumé", ETQ_F, "Les passages retenus sont recopiés mot pour mot. C'est ce qui vous permettra de les retrouver d'un clic dans la pièce." ], [ null, ETQ_H, "Beaume est né d'une idée simple : une intelligence artificielle qui reste sur l'ordinateur de celui qui l'utilise, et qui lui appartient." ], [ null, ETQ_H, "Beaume est encore un prototype. Vos remarques décideront de la suite." ], [ null, ETQ_H, "Le choix décisif : Beaume ne rédige pas. Il désigne les passages, qui sont recopiés mot pour mot. Rien ne peut être inventé." ], [ null, ETQ_F, "Ensuite, il contrôlera que chaque phrase recopiée figure, à l'identique, dans sa pièce." ], [ null, ETQ_H, "Pour être mesuré honnêtement, Beaume est testé sur des dossiers fictifs dont les faits à retrouver sont établis à part, avant chaque essai." ], [ null, ETQ_F, "Ensuite, il reliera les dates, les personnes et les pièces pour la chronologie et la carte du dossier." ], [ null, ETQ_F, "Enfin, il retrouvera les textes de loi cités, dans leur version applicable, avec le lien vers Légifrance." ] ];
  function zoneTextes() {
    var z = el("div", "dn-lecture"), c = el("div", "dn-lecture-c");
    z.id = "dn-lecture";
    z.setAttribute("aria-live", "polite");
    if (lect && lect.courant) c.append(el("span", "dn-lecture-e", lect.courant.etiquette), el("p", "", lect.courant.texte));
    z.append(c);
    return z;
  }
  function etapeEnCours() {
    var p = travail && travail.prevues || [], f = {};
    (travail && travail.etapes || []).forEach(function(e) {
      f[e.nom] = e.etat;
    });
    for (var i = 0; i < p.length; i++) if (f[p[i]] !== "terminée") return i;
    return p.length - 1;
  }
  function afficherTexte(x) {
    var z = document.getElementById("dn-lecture"), c = z && z.firstChild;
    lect.courant = x;
    lect.depuis = performance.now();
    if (!c) return;
    var poser = function() {
      c.replaceChildren(el("span", "dn-lecture-e", x.etiquette), el("p", "", x.texte));
      c.style.opacity = "";
    };
    if (REDUIT || !c.firstChild) return poser();
    c.style.opacity = "0";
    lect.fondu = setTimeout(poser, T_FONDU);
  }
  function tourTextes() {
    if (!lect || !document.getElementById("dn-lecture") || guide.enCours) return;
    var now = performance.now();
    if (lect.courant && now - lect.depuis < T_MIN) return;
    var total = D.analyse && D.analyse.total_s || 57.4, restant = total - (travail && travail.secondes || 0);
    var dernier = lect.s === SUITE.length - 1;
    if (lect.courant && restant < (dernier ? 2.5 : T_MIN / 1e3)) return;
    var p = travail && travail.prevues || [], i = etapeEnCours();
    for (var j = 0; j < TEXTES_F.length; j++) {
      var n = p.indexOf(TEXTES_F[j][0]);
      if (!lect.vus[TEXTES_F[j][0]] && n >= 0 && n <= i + (TEXTES_F[j][0] === "lire le dossier" ? 1 : 0)) {
        lect.vus[TEXTES_F[j][0]] = true;
        return afficherTexte({
          etiquette: ETQ_F,
          texte: TEXTES_F[j][1]
        });
      }
    }
    var attend = TEXTES_F.some(function(x) {
      return !lect.vus[x[0]];
    });
    if (attend) return;
    var x = SUITE[lect.s];
    if (!x) return;
    if (x[0] && (p.indexOf(x[0]) < 0 || p.indexOf(x[0]) > i)) return;
    lect.s++;
    afficherTexte({
      etiquette: x[1],
      texte: x[2]
    });
  }
  function arreterTextes() {
    if (!lect) return;
    clearInterval(lect.minuterie);
    clearTimeout(lect.fondu);
    lect = null;
  }
  function suivreTextes() {
    if (LISTE === ESSAI && guide.pas === 0 && !guide.libre) {
      if (!lect) {
        lect = {
          courant: null,
          depuis: 0,
          vus: {},
          s: 0,
          minuterie: null,
          fondu: null
        };
        lect.minuterie = setInterval(tourTextes, 100);
        tourTextes();
      }
    } else arreterTextes();
  }
  function veiller() {
    if (!G || guide.enCours || guide.libre || guide.pas === null) return suivreTextes();
    suivreTextes();
    if (LISTE === ESSAI) {
      var enCours = vue === "analyse", lu = FAMILLE[vue] === "lecture";
      if (guide.pas === 0 && lu) return etape(1);
      if (guide.pas === 0 && !enCours && !lu) return sortir(barre);
    }
    var e = LISTE[guide.pas];
    if (LISTE === ETAPES && e.attend && !guide.fait && typeof feuillet === "object" && feuillet && feuillet.r && feuillet.r.ok) {
      guide.fait = true;
      guide.clic = true;
      var k = guide.pas;
      return transition(pagePrete, function() {
        contenu(k, true);
      });
    }
    var z = guide.zone, r0 = z ? z.getBoundingClientRect() : null;
    if (z && (!z.faux && !document.body.contains(z) || !(r0.right - r0.left > 0))) choisirLaZone();
    eclairer();
  }
  function fermerGuide() {
    arreterTextes();
    clearInterval(guide.minuterie);
    guide.pas = null;
    document.body.classList.remove("simple");
    guide.libre = null;
    guide.zone = null;
    guide.cleZone = null;
    guide.enCours = false;
    guide.mode = null;
    decaler(0);
    void document.body.offsetWidth;
    document.body.classList.remove("dn-visite", "dn-cote", "dn-bas", "dn-prepare", "dn-sous-entete", "dn-page-en-attente");
    document.body.style.removeProperty("--dn-haut");
    document.body.style.removeProperty("--dn-onglets");
    if (G) {
      G.remove();
      anneau.remove();
      G = anneau = null;
    }
  }
  function sortir(apres) {
    if (!G) {
      fermerGuide();
      if (apres) apres();
      return;
    }
    guide.enCours = true;
    clearInterval(guide.minuterie);
    G.classList.add("dn-efface");
    sousLEntete(false);
    var fin = function() {
      fermerGuide();
      if (apres) apres();
    };
    if (!guide.decale) {
      anneau.classList.add("dn-absent");
      return setTimeout(fin, T_SORT);
    }
    anneau.classList.add("dn-ferme");
    setTimeout(function() {
      if (!G) return;
      sansZone();
      decaler(0);
      enPlace(function() {
        if (!anneau) return;
        anneau.classList.add("dn-absent");
        setTimeout(fin, T_SORT);
      });
    }, T_SORT);
  }
  function quitter() {
    var essai = LISTE === ESSAI;
    sortir(function() {
      if (essai) barre();
      dire(essai ? "Essai fermé. Vous pouvez continuer librement." : "Visite fermée. Elle se reprend par « Visite guidée », en haut de la page.");
    });
  }
  function visite() {
    LISTE = ETAPES;
    guide.vus = {};
    guide.clic = false;
    if (G && !guide.libre && guide.pas !== null) return etape(0);
    etape(0);
  }
  function poserLibre() {
    var W = window.innerWidth, H = window.innerHeight, m = 12;
    if (W < 760) {
      G.classList.add("dn-etroit");
      G.style.cssText = "left:0;right:0;top:0;bottom:0;width:auto;max-height:none";
      return;
    }
    G.classList.remove("dn-etroit");
    var lw = Math.min(520, W - 2 * m);
    G.style.cssText = "width:" + lw + "px;max-height:" + (H - 2 * m) + "px;left:" + Math.round((W - lw) / 2) + "px;top:" + m + "px";
    G.style.top = Math.round(Math.max(m, (H - G.offsetHeight) / 2)) + "px";
  }
  function carteLibre(nom, remplir0) {
    construire();
    if (AIDE) AIDE.fermer();
    oterBarre();
    clearInterval(guide.minuterie);
    guide.enCours = true;
    G.classList.add("dn-efface");
    anneau.classList.add("dn-ferme");
    setTimeout(function() {
      if (!G) return;
      document.body.classList.add("dn-visite");
      guide.pas = null;
      guide.libre = nom;
      guide.zone = null;
      guide.mode = null;
      sansZone();
      sousLEntete(false);
      decaler(0);
      document.body.classList.remove("dn-bas");
      G.replaceChildren();
      G.className = "dn-libre dn-efface";
      remplir0();
      poserLibre();
      enPlace(function() {
        if (!G) return;
        G.classList.remove("dn-efface");
        document.body.classList.remove("dn-prepare");
        guide.enCours = false;
        var q = document.getElementById("dn-guide-q");
        if (q && q.focus) q.focus({
          preventScroll: true
        });
      });
    }, T_SORT);
  }
  function recap() {
    fermerLeTiroir();
    carteLibre("recap", function() {
      var c = compte(), corps = el("div", "dn-g-corps"), q = el("h2", "", "Ce que vous avez fait");
      q.id = "dn-guide-q";
      q.tabIndex = -1;
      var u = el("ul", "dn-venez");
      u.append(el("li", "", "Vous venez de parcourir un dossier de " + c.fichiers + " fichiers et " + c.pages + " pages."));
      u.append(el("li", "", guide.clic ? "Vous avez vérifié une phrase à sa source." : "Vous n'avez pas ouvert de pièce : l'étape 2 le propose."));
      u.append(el("li", "", guide.vus[3] ? "Vous avez vu ce qui manque au dossier." : "Vous n'avez pas vu ce qui manque au dossier : l'étape 4 le montre."));
      var v = el("p", "dn-g-evite");
      v.append(el("b", "", "Ce que cela vous évite"), el("span", "", "Commencer votre travail à partir d'une pile de pièces : vous partez d'un plan déjà classé."));
      corps.append(q, u, v);
      var pied = el("div", "dn-g-pied dn-fin");
      var avis = el("a", "dn-g-suite", "Donner mon avis (2 min)"), essai = el("a", "dn-g-second", "Demander un essai sur mes dossiers");
      avis.href = FIN + "?avis=1";
      essai.href = "mailto:mathieu.ballotma@gmail.com?subject=Beaume%20-%20essai%20sur%20mes%20dossiers";
      pied.append(avis, essai, bouton("À vous d'essayer sur le dossier fictif", function() {
        aVous(true);
      }, "dn-g-lien"));
      var t = tete("Fin de la visite", "Fermer", function() {
        sortir(barre);
      }), doublon = t.querySelector(".avis-direct");
      if (doublon) doublon.remove();
      G.classList.add("dn-recap");
      G.append(t, corps, pied);
    });
  }
  const pistes = [ [ "Vérifiez la date d’entrée de M. Ferrandou.", "Cherchez « engagé » ou « entré » et consultez la pièce citée." ], [ "Comparez une citation avec l’original.", "Ouvrez un passage puis choisissez « Voir dans la pièce »." ], [ "Deux écrits portent-ils sur le même fait ?", "Dans « À contrôler », ouvrez « Rapprochements à examiner »." ] ];
  function oterBarre() {
    var x = document.getElementById("dn-missions");
    if (x) x.remove();
    document.body.classList.remove("dn-avous");
  }
  function barre() {
    if (!guide.avous || guide.pas !== null || guide.libre) return;
    oterBarre();
    var B = el("div", "");
    B.id = "dn-missions";
    B.setAttribute("role", "region");
    B.setAttribute("aria-label", "À vous, librement");
    B.append(bouton("Trois choses à vérifier vous-même", () => aVous(false), "dn-m-lien"), bouton("Voir la suite", suite, "dn-m-suite"));
    document.body.append(B);
    document.body.classList.add("dn-avous");
  }
  function suite() {
    window.location.href = FIN;
  }
  function lancerLaLecture() {
    construire();
    guide.enCours = true;
    G.classList.add("dn-efface");
    anneau.classList.add("dn-ferme");
    setTimeout(function() {
      guide.avous = true;
      LISTE = ESSAI;
      essayer();
      var n = 0, t = setInterval(function() {
        if (vue === "analyse") {
          clearInterval(t);
          etape(0);
        } else if (++n > 80) {
          clearInterval(t);
          sortir(barre);
        }
      }, 25);
    }, T_SORT);
  }
  function aVous(premiere) {
    guide.avous = true;
    fermerLeTiroir();
    carteLibre("avous", function() {
      var corps = el("div", "dn-g-corps"), q = el("h2", "", "Trois choses à vérifier vous-même");
      q.id = "dn-guide-q";
      q.tabIndex = -1;
      corps.append(q, el("p", "", "À votre rythme, si vous le souhaitez."));
      var u = el("ol", "dn-missions-liste");
      pistes.forEach(([dit, aide]) => {
        const li = el("li");
        li.append(el("span", "", dit), el("small", "", aide));
        u.append(li);
      });
      corps.append(u);
      var L = el("div", "dn-lancer-lecture");
      L.append(el("h3", "", "Rejouer la lecture"), el("p", "dn-g-plus", "La lecture du 5 décembre 2026 sur Mac dure environ une minute. Le dossier fictif est déjà chargé."), bouton("Lancer la lecture du dossier fictif", lancerLaLecture, "dn-g-second"));
      corps.append(L);
      var clo = el("div", "dn-cloture");
      clo.append(el("p", "", "Merci pour votre temps."));
      var sig = el("p", "", "Mathieu Bellot — Beaume");
      sig.append(document.createElement("br"));
      var mel = el("a", "", "mathieu.ballotma@gmail.com");
      mel.href = "mailto:mathieu.ballotma@gmail.com";
      sig.append(mel);
      clo.append(sig);
      corps.append(clo);
      var pied = el("div", "dn-g-pied");
      pied.append(bouton("J'ai fini, voir la suite", suite, "dn-g-lien dn-g-passer"), bouton(premiere ? "Commencer" : "Continuer", function() {
        sortir(function() {
          if (FAMILLE[vue] !== "lecture" && vue !== "manques" && vue !== "pieces" && vue !== "textes") lecture(barre); else barre();
        });
      }, "dn-g-suite"));
      G.append(tete("Fin de la visite", "Fermer", function() {
        sortir(barre);
      }), corps, pied);
    });
  }
  window.BEAUME_VISITE = {
    commencer: visite,
    essai: function() {
      aVous(true);
    },
    zone: function() {
      if (!G || !anneau || /dn-(ferme|absent|vide)/.test(anneau.className)) return null;
      var c = anneau.getBoundingClientRect();
      return [ c.left, c.top, c.width, c.height ];
    },
    etat: function() {
      return {
        pas: guide.pas,
        fait: guide.fait,
        passage: guide.passage,
        etapes: LISTE.length,
        parcours: guide.libre || (guide.pas === null ? guide.avous ? "libre" : null : LISTE === ESSAI ? "essai" : "visite"),
        decale: guide.decale,
        mode: guide.mode,
        enCours: !!guide.enCours
      };
    }
  };
  visiter = visite;
  var bandeau = el("div", "");
  bandeau.id = "dn-bandeau";
  var dit = el("p", "");
  dit.append(el("b", "", "Dossier fictif."), " Lecture enregistrée sur Mac, affichée sans retouche.");
  var liens = el("nav", "");
  liens.setAttribute("aria-label", "Démonstration");
  var lancer = bouton("Visite guidée (5 min)", visite, "dn-lancer");
  lancer.id = "dn-lancer";
  var a1 = el("a", "", "Présentation");
  a1.href = "index.html";
  liens.append(lancer, a1);
  if (window.BEAUME_REPERES) BEAUME_REPERES.bascule(dit);
  bandeau.append(dit, liens);
  document.body.insertBefore(bandeau, document.body.firstChild);
  var veutEssai = /[?&]essai=1\b/.test(window.location.search);
  if (veutEssai || /[?&]visite=1\b/.test(window.location.search) || window.location.hash === "#visite") {
    document.body.classList.add("dn-prepare");
    setTimeout(function() {
      document.body.classList.remove("dn-prepare");
    }, 2500);
    var depart = function() {
      setTimeout(veutEssai ? function() {
        lecture(function() {
          aVous(true);
        });
      } : visite, 30);
    };
    if (pont()) depart(); else window.addEventListener("pywebviewready", depart);
  }
})();