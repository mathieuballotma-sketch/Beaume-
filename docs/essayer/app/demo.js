(function() {
  "use strict";
  var S = window.BEAUME_SYNTHESE, X = window.BEAUME_DEMO || {}, A = window.BEAUME_APP || {
    reponses: {}
  }, AIDE = window.BEAUME_AIDE;
  var FIN = "avis.html", GITHUB = "https://github.com/mathieuballotma-sketch/Beaume-";
  var nb = function(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  };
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
  var DEFAUT = function(genre) {
    return (genre === "pied de page" ? "pied de page" : "en-tête ou signature") + " recopié comme un fait · défaut connu, correction prévue";
  };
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
    var genre = S.enTete(p.t);
    if (genre) {
      n.classList.add("tab", "dn-defaut");
      n.append(el("span", "colonnes dn-defaut-dit", DEFAUT(genre)));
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
    intro.append(el("p", "dn-sur", "Introduction · assemblée par le programme, sans phrase libre"));
    var lignes = el("dl", "dn-fiche"), ajoute = function(terme, texte) {
      if (!texte) return;
      var d = el("div");
      d.append(el("dt", "", terme), el("dd", "", texte));
      lignes.append(d);
    };
    ajoute("Parties", I.demandeur && I.defense ? I.demandeur + " (demandeur) c/ " + I.defense + " (défenderesse)" : I.dossier);
    if (I.juridiction) ajoute("Juridiction", I.juridiction.t + " " + S.citation(I.juridiction.f, I.juridiction.p));
    var c = compte(), manque = c.annoncees - c.pieces;
    ajoute("Dossier", c.fichiers + " fichiers : " + c.ecritures + " jeux de conclusions et " + c.pieces + " pièces, " + pl(I.pages, "page", "pages") + "." + (c.annoncees ? " Les bordereaux en annoncent " + c.annoncees + (manque === 1 ? " : une manque." : manque > 1 ? " : " + manque + " manquent." : ".") : ""));
    ajoute("Lecture", pl(I.passages, "passage retenu, recopié", "passages retenus, recopiés") + " mot pour mot");
    if (I.termes.length) ajoute("Demandes", I.termes.join(" ; ") + " (termes relevés dans les écritures)");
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
      li.append(bouton(g.titre, vers("dn-" + g.cle), "dn-titre"));
      g.sous.filter(function(s) {
        return s.cle !== "NC" || s.passages.length;
      }).forEach(function(s) {
        li.append(bouton(s.titre + " (" + s.passages.length + ")", vers("dn-" + s.cle), "dn-entree"));
      });
      sommaire.append(li);
    });
    var fin = el("p", "dn-ligne");
    fin.append(bouton("À contrôler", vers("dn-controle"), "dn-titre"), el("span", "dn-entree dn-dit", "pas de conclusion : ce qui reste à vérifier"));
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
    z.append(h, el("p", "note", "La lecture ne conclut pas. Elle se termine par ce qui reste à vérifier."));
    var R = el("div", "rangs"), b = X.bilan, t = X.bordereaux_total;
    rang(R, (D.versions || []).length, "paires à lire ensemble", "Deux écrits qui parlent du même jour et ne disent pas la même chose.", "versions");
    if (t) rang(R, t.absentes, "pièce annoncée et absente, selon Beaume", pl(t.annoncees, "pièce annoncée", "pièces annoncées") + " aux bordereaux. Ce rapprochement n'est pas encore fiable : voir la limite.", "manques");
    if (b) rang(R, b.phrases - b.gardees, "phrases lues et écartées de la lecture", "Sur " + nb(b.phrases) + " phrases lues. Chaque écart a son motif.", "manques");
    z.append(R);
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
    var b = X.bilan, apres = z.children[1] || null, bloc;
    if (b) {
      bloc = el("section", "dn-bloc");
      bloc.id = "dn-bilan";
      bloc.append(el("h3", "", "Bilan de lecture"));
      var coeur = el("div", "");
      coeur.id = "dn-bilan-coeur";
      var eq = el("p", "dn-egalite");
      eq.append(el("b", "", nb(b.phrases)), " phrases lues  =  ", el("b", "", nb(b.gardees)), " gardées  +  ", el("b", "", nb(b.phrases - b.gardees)), " écartées");
      coeur.append(eq);
      coeur.append(el("p", "note", function(c) {
        return c.fichiers + " fichiers (" + c.ecritures + " jeux de conclusions et " + c.pieces + " pièces), " + c.pages + " pages. Motif de chaque écart :";
      }(compte())));
      var u = el("ul", "dn-motifs");
      [ [ b.ecarts.premier_tri, "non retenues au premier tri du programme" ], [ b.ecarts.hors_lecture, "retenues au tri, puis non reprises parmi les " + b.gardees + " passages de la lecture" ], [ b.ecarts.mentions, "mises à part comme mentions d'attestation (identité des témoins, formules légales)" ] ].forEach(function(x) {
        var li = el("li");
        li.append(el("b", "", nb(x[0])), " " + x[1]);
        u.append(li);
      });
      coeur.append(u);
      bloc.append(coeur);
      bloc.append(el("p", "note", "Rien ne disparaît : les phrases écartées restent dans les pièces, et la recherche porte sur leur texte entier." + (b.fragments ? " En plus, " + pl(b.fragments, "fragment", "fragments") + " de quelques caractères (" + b.fragments_caracteres + " caractères en tout) n'ont pas été comptés comme des phrases." : "")));
      z.insertBefore(bloc, apres ? apres.nextSibling : null);
    }
    var t = X.bordereaux_total;
    if (t && X.bordereaux) {
      var c = constatBordereaux(), bb = el("section", "dn-bloc");
      bb.id = "dn-bordereaux";
      bb.append(el("h3", "", "Pièces annoncées aux bordereaux"));
      bb.append(el("p", "", "Beaume a lu " + pl(X.bordereaux.length, "bordereau", "bordereaux") + " : " + pl(t.annoncees, "pièce annoncée", "pièces annoncées") + ", pour " + compte().pieces + " pièces au dossier. Il en a compté " + t.presentes + " présentes et " + t.absentes + " absente."));
      c.forEach(function(m) {
        var x = el("p", "dn-limite");
        x.append(el("b", "", "Limite connue. "), "La pièce " + (m.adverse ? "adverse " : "") + "n° " + m.article.numero + " (« " + m.article.designation + " ») est annoncée " + S.citation(m.bordereau.fichier, m.bordereau.page) + ", et aucun fichier du dossier ne la porte. Beaume ne l'a pas relevé : il rapproche encore les bordereaux par le seul numéro. Constat fait hors de Beaume, pour cette démonstration.");
        bb.append(x);
      });
      var d = el("details", "dn-detail");
      d.append(el("summary", "", "Les " + t.annoncees + " pièces annoncées, telles que Beaume les a lues"));
      X.bordereaux.forEach(function(bo) {
        var adverse = /d[ée]fende/i.test(bo.fichier), ul = el("ul");
        d.append(el("h4", "", S.piece(bo.fichier).ref + ", p. " + bo.page));
        bo.articles.forEach(function(a) {
          ul.append(el("li", "", "Pièce " + (adverse ? "adverse " : "") + "n° " + a.numero + " — " + a.designation + " · " + a.statut + " selon Beaume"));
        });
        d.append(ul);
      });
      bb.append(d);
      z.insertBefore(bb, bloc ? bloc.nextSibling : apres ? apres.nextSibling : null);
    }
  };
  function aidesDeLaPage() {
    if (!AIDE) return;
    var q = function(s) {
      return document.querySelector(s);
    };
    AIDE.poser(q("#code"), "Les deux sont des recopies contrôlées mot pour mot. La différence tient à leur origine : « Document » pour un contrat, un avenant ou un bulletin de paie ; « Allégation » pour tout le reste, c'est-à-dire ce qu'une partie ou un témoin a écrit de son côté (écritures, lettres, courriels, attestations, documents internes). Aucun des deux ne dit si c'est vrai.", "dans");
    AIDE.poser(q("#page .modes"), "Six façons de lire les mêmes passages. « Deux versions » met face à face deux écrits qui ne disent pas la même chose du même jour.", "dans");
    AIDE.poser(q("#dn-intro .dn-sur"), "Ces lignes sont assemblées à partir du dossier : noms des parties, juridiction, nombres, termes des demandes. Aucun modèle de langage ne les rédige.", "dans");
    AIDE.poser(q("#dn-NC"), "Le plan range les faits par leur date. Sans date lue, le programme ne choisit pas : le passage reste ici, visible.", "dans");
    AIDE.poser(q("#dn-bilan h3"), "Ces nombres viennent du relevé de l'analyse faite sur le Mac. La page n'explique pas comment les passages sont choisis : elle dit combien, et pourquoi ils ont été écartés.", "dans");
    AIDE.poser(q("#dn-bordereaux h3"), "Le bordereau est la liste des pièces qu'une partie annonce. Beaume le lit dans les écritures et cherche chaque pièce dans le dossier.", "dans");
    AIDE.poser(q("#exporter"), "Sur un Mac, Beaume met la lecture en page, avec le renvoi aux pièces, en PDF ou en Word. Ici, l'export montre le document de ce dossier fictif.", "apres");
  }
  function aidesDuTiroir() {
    if (!AIDE) return;
    var T = document.getElementById("tiroir");
    if (!T) return;
    AIDE.poser(T.querySelector(".t-tete .etat"), "Le texte figure mot pour mot dans la pièce. Cela ne dit pas si c'est vrai.", "apres");
    AIDE.poser(T.querySelector("details summary"), "Ce que le programme a contrôlé lui-même, et ce qu'il vous laisse vérifier.", "dans");
    AIDE.poser(T.querySelector(".t-touches"), "Valider, corriger, retirer ou dire que c'est faux : dans l'application, chaque geste est gardé et peut s'annuler. Ici, vos gestes restent dans ce navigateur : rien n'est envoyé.", "dans");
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
      if (p && p.closest && p.closest(".txt, .mot, blockquote, .t-phrase, .dz-ph, .dz-passage, mark, .prose, .t-avant")) continue;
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
  var rendre0 = rendre;
  rendre = function() {
    memeNumerotation();
    var r = rendre0.apply(this, arguments);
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
      var genre = p && p.t ? S.enTete(p.t) : null, ph = T.querySelector(".t-phrase");
      if (genre && ph && !T.querySelector(".dn-defaut-tiroir")) {
        var d = el("p", "t-aide dn-defaut-tiroir", "Ce passage est un " + DEFAUT(genre).replace(" · ", " : ") + ".");
        ph.parentNode.insertBefore(d, ph.nextSibling);
      }
    }
    aidesDuTiroir();
    return r;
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
  var b = X.bilan || {
    phrases: 0,
    gardees: 0,
    fichiers: 0,
    pages: 0
  }, bt = X.bordereaux_total || {
    annoncees: 0
  };
  var ETAPES = [ {
    q: "Qu'est-ce que c'est ?",
    reste: "environ 5 min",
    texte: function() {
      var c = compte();
      return "Une première lecture du dossier, faite sur l'ordinateur de l'avocat. Beaume a lu les " + c.fichiers + " fichiers (" + c.ecritures + " jeux de conclusions et " + c.pieces + " pièces, " + c.pages + " pages) et recopié " + b.gardees + " passages, sans les réécrire.";
    },
    plus: "La lecture suit la forme de la note de synthèse : plan apparent, faits puis litige, chaque information référencée par pièce et page.",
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
    reste: "environ 4 min",
    attend: true,
    texte: "Chaque passage est recopié mot pour mot, avec sa pièce et sa page. Vous pouvez le contrôler vous-même.",
    demande: "À vous : cliquez sur « Voir dans la pièce → ».",
    apres: "La pièce est ouverte à la bonne page, le passage surligné. Vous comparez, puis vous validez ou vous corrigez.",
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
    reste: "environ 3 min",
    texte: "Sur " + nb(b.phrases) + " phrases lues, " + nb(b.gardees) + " sont gardées dans la lecture et " + nb(b.phrases - b.gardees) + " sont écartées. Chaque écart a son motif.",
    plus: "Rien ne disparaît sans explication : les phrases écartées restent dans les pièces, et la recherche les retrouve.",
    evite: "Savoir ce qui a été écarté, et pourquoi, sans tout relire.",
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
    reste: "environ 2 min",
    texte: function() {
      return "Beaume lit les bordereaux et cherche chaque pièce annoncée : " + bt.annoncees + " annoncées, pour " + compte().pieces + " pièces au dossier. Il doit signaler celle qui manque.";
    },
    plus: function() {
      var c = constatBordereaux();
      return c.length ? "Il ne l'a pas fait : la pièce " + (c[0].adverse ? "adverse " : "") + "n° " + c[0].article.numero + " est annoncée et absente. Cette vérification n'est pas encore fiable, et la page le dit." : "Dans ce dossier, toutes les pièces annoncées sont présentes.";
    },
    eviteTitre: "Ce que cela devra vous éviter",
    evite: "Comparer le bordereau ligne à ligne. Aujourd'hui, ce contrôle vous reste.",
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
    reste: "environ 1 min",
    texte: "Nulle part. Tout reste sur l'ordinateur, sans connexion réseau. Pour l'instant, Beaume fonctionne uniquement sur Mac.",
    plus: function() {
      var s = D.analyse && D.analyse.sorties_hors_du_mac;
      return "Cet écran est celui de l'application, enregistré sur le Mac : pendant la lecture d'un dossier, macOS refuse toute sortie." + (s === 0 ? " Sorties relevées pendant cette analyse : 0." : "");
    },
    evite: "Confier les pièces de votre client à un service en ligne.",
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
    q: "Qu'est-ce que Beaume ne fait pas ?",
    reste: "moins d'1 min",
    texte: "Il ne rédige rien, ne donne pas d'avis juridique et ne décide rien. Il prépare le dossier.",
    plus: "Valider, corriger, retirer, dire que c'est faux : l'avocat vérifie et décide.",
    eviteTitre: "Ce que cela ne vous évite pas",
    evite: "Vérifier, qualifier, décider. Cela reste votre travail.",
    avant: function(cb) {
      montrerPassage(cb);
    },
    cible: function() {
      return document.querySelector("#tiroir .t-actions");
    }
  } ];
  var ESSAI = [ {
    q: "Beaume lit le dossier",
    texte: "C'est l'écran que vous aurez sur votre ordinateur, avec les mêmes étapes. Ici, la lecture faite sur un Mac le 5 décembre 2026 est rejouée à sa vitesse réelle.",
    plus: "Votre navigateur ne calcule rien et n'envoie rien.",
    avant: function(cb) {
      cb();
    },
    cible: function() {
      return document.querySelector("#page .etapes");
    }
  }, {
    q: "La lecture est ouverte",
    fin: true,
    texte: "Sur votre ordinateur, vous en seriez au même point. Ouvrez un passage, voyez-le dans la pièce, puis validez ou corrigez.",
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
    t.append(a, bouton(quitterDit, quitterFait, "dn-g-quitter"));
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
    corps.append(q, el("p", "", e.attend && fait ? e.apres : val(e.texte)));
    if (e.attend && !fait) corps.append(el("p", "dn-g-demande", e.demande)); else if (e.plus && !(e.attend && fait)) corps.append(el("p", "dn-g-plus", val(e.plus)));
    if (e.evite) {
      var v = el("p", "dn-g-evite");
      v.append(el("b", "", e.eviteTitre || "Ce que cela vous évite"), el("span", "", val(e.evite)));
      corps.append(v);
    }
    var pied = el("div", "dn-g-pied");
    if (essai) {
      if (e.fin) pied.append(bouton("Voir les missions", function() {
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
    G.classList.remove("dn-libre");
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
  function veiller() {
    if (!G || guide.enCours || guide.libre || guide.pas === null) return;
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
    clearInterval(guide.minuterie);
    guide.pas = null;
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
      var pied = el("div", "dn-g-pied");
      pied.append(bouton("Voir la suite", suite, "dn-g-lien dn-g-passer"), bouton("À vous d'essayer", function() {
        aVous(true);
      }, "dn-g-suite"));
      G.append(tete("Fin de la visite", "Fermer", function() {
        sortir(barre);
      }), corps, pied);
    });
  }
  var CLE_M = "beaume-demo-missions", faites = {};
  try {
    faites = JSON.parse(localStorage.getItem(CLE_M) || "{}") || {};
  } catch (e) {
    faites = {};
  }
  var ENTREE = /(engag|entr[ée]|employ)[^.]{0,90}(2 mai 201\d|02\/05\/201\d)|(2 mai 201\d|02\/05\/201\d)[^.]{0,60}(engag|entr[ée]|employ)|date d'entrée/i;
  var MISSIONS = [ {
    cle: "entree",
    fait: "la date d'entrée, vérifiée dans la pièce.",
    dit: "Retrouvez la date d'entrée de M. Ferrandou, et vérifiez-la dans la pièce.",
    aide: "Cherchez « entré » ou « engagé » dans la lecture, ouvrez le passage, puis « Voir dans la pièce → »."
  }, {
    cle: "piece",
    fait: "un passage contrôlé dans sa pièce.",
    dit: "Ouvrez une pièce citée et contrôlez qu'un passage y figure mot pour mot.",
    aide: "Dans un passage ouvert : « Voir dans la pièce → », ou « Ouvrir la pièce » pour le fichier entier."
  }, {
    cle: "paire",
    fait: "une paire de pièces lue dans « À contrôler ».",
    dit: "Ouvrez « À contrôler » et lisez une paire de pièces qui ne disent pas la même chose.",
    aide: "Onglet « À contrôler », puis « paires à lire ensemble »."
  } ];
  var nbFaites = function() {
    return MISSIONS.filter(function(m) {
      return faites[m.cle];
    }).length;
  };
  function accomplir(cle) {
    if (faites[cle]) return;
    faites[cle] = true;
    try {
      localStorage.setItem(CLE_M, JSON.stringify(faites));
    } catch (e) {}
    var m = MISSIONS.filter(function(x) {
      return x.cle === cle;
    })[0];
    dire("Mission accomplie : " + m.fait);
    barre();
  }
  var surPaires = 0, missionsEnMarche = false;
  function surveillerLesMissions() {
    if (missionsEnMarche) return;
    missionsEnMarche = true;
    var api = pont();
    if (api && api.ouvrir_piece && !api.__dn) {
      var ouvrir0 = api.ouvrir_piece;
      api.ouvrir_piece = function() {
        accomplir("piece");
        return ouvrir0.apply(api, arguments);
      };
      api.__dn = true;
    }
    setInterval(function() {
      if (!guide.avous || guide.pas !== null || guide.libre) return;
      if (typeof feuillet === "object" && feuillet && feuillet.r && feuillet.r.ok) {
        var p = D.phrases.filter(function(x) {
          return x.i === feuillet.i;
        })[0];
        if (p && ENTREE.test(p.t)) accomplir("entree"); else accomplir("piece");
      }
      surPaires = vue === "versions" ? surPaires + 1 : 0;
      if (surPaires >= 6) accomplir("paire");
    }, 500);
  }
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
    B.append(el("b", "", "À vous, librement"), el("span", "dn-m-compte", nbFaites() + " mission" + (nbFaites() > 1 ? "s" : "") + " sur " + MISSIONS.length), bouton("Voir les missions", function() {
      aVous(false);
    }, "dn-m-lien"), bouton("J'ai fini, voir la suite", suite, "dn-m-suite"));
    document.body.append(B);
    document.body.classList.add("dn-avous");
  }
  function suite() {
    window.location.href = FIN;
  }
  function donnerMonAvis() {
    window.location.href = FIN + "?avis=1";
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
    surveillerLesMissions();
    fermerLeTiroir();
    carteLibre("avous", function() {
      var corps = el("div", "dn-g-corps"), q = el("h2", "", "À vous, librement");
      q.id = "dn-guide-q";
      q.tabIndex = -1;
      corps.append(q, el("p", "", "Trois missions sur le dossier fictif, dans l'ordre que vous voulez. Elles se cochent dans votre navigateur ; rien n'est envoyé."));
      var u = el("ol", "dn-missions-liste");
      MISSIONS.forEach(function(m) {
        var li = el("li", faites[m.cle] ? "faite" : "");
        li.append(el("i", "", faites[m.cle] ? "✓" : ""), el("span", "", m.dit), el("small", "", m.aide));
        u.append(li);
      });
      corps.append(u);
      var L = el("div", "dn-lancer-lecture");
      L.append(el("h3", "", "Lancer vous-même la lecture"), el("p", "", "Cet essai reprend exactement les étapes que vous suivrez sur votre ordinateur : vous lancez la lecture, Beaume lit le dossier, la lecture s'ouvre, vous vérifiez."), el("p", "dn-g-plus", "Deux différences, dites d'avance : le dossier est déjà déposé, et la lecture affichée, faite sur un Mac le 5 décembre 2026, est rejouée à sa vitesse réelle."), bouton("Lancer la lecture du dossier fictif", lancerLaLecture, "dn-g-second"));
      corps.append(L);
      var pied = el("div", "dn-g-pied");
      pied.append(bouton("J'ai fini, voir la suite", suite, "dn-g-lien dn-g-passer"), bouton("Donner mon avis (2 min)", donnerMonAvis, "dn-g-lien dn-g-avis"), bouton(premiere ? "Commencer" : "Continuer", function() {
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
        missions: Object.assign({}, faites),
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
  dit.append(el("b", "", "Dossier fictif."), " Passages retenus par Beaume sur un Mac, sans connexion, affichés sans retouche.");
  var liens = el("nav", "");
  liens.setAttribute("aria-label", "Démonstration");
  var lancer = bouton("Visite guidée (5 min)", visite, "dn-lancer");
  lancer.id = "dn-lancer";
  var a1 = el("a", "", "Présentation");
  a1.href = "index.html";
  var a2 = el("a", "", "Votre avis");
  a2.href = FIN;
  var a3 = el("a", "", "GitHub ↗");
  a3.href = GITHUB;
  a3.target = "_blank";
  a3.rel = "noopener";
  liens.append(lancer, a1, a2, a3);
  bandeau.append(dit, liens);
  document.body.insertBefore(bandeau, document.body.firstChild);
  if (AIDE) AIDE.poser(a3, "GitHub est un site public où des projets informatiques sont présentés. Le lien s'ouvre dans un nouvel onglet ; il est facultatif.", "apres");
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