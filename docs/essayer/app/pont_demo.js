(function() {
  "use strict";
  var A = window.BEAUME_APP, R = A.reponses;
  var CLE_G = "beaume-demo-gestes:" + A.analyse, CLE_P = "beaume-demo-preferences";
  var json = function(o) {
    return JSON.stringify(o);
  };
  var ok = function(v) {
    return Promise.resolve(v);
  };
  var refus = function(m) {
    return ok(json({
      ok: false,
      message: m
    }));
  };
  var SUR_MAC = "Dans la démonstration, ce geste ne se fait pas : sur votre Mac, ";
  var pages = {}, attentes = {};
  window.__pageBeaume = function(k, url) {
    pages[k] = url;
    (attentes[k] || []).forEach(function(f) {
      f(url);
    });
    delete attentes[k];
  };
  function page(k) {
    if (pages[k]) return Promise.resolve(pages[k]);
    return new Promise(function(res) {
      (attentes[k] = attentes[k] || []).push(res);
      if (attentes[k].length === 1) {
        var s = document.createElement("script");
        s.src = "app/pages/" + String(k).padStart(3, "0") + ".js";
        document.head.appendChild(s);
      }
    });
  }
  function avecImage(v) {
    if (!v) return refus("Cette page n'est pas dans la démonstration.");
    if (typeof v.image !== "number") return ok(json(v));
    return page(v.image).then(function(url) {
      var c = Object.assign({}, v);
      c.image = url;
      return json(c);
    });
  }
  var plierMot = function(m) {
    return Array.from(m.normalize("NFKD").toLowerCase()).filter(function(c) {
      return /[\p{L}\p{N}]/u.test(c);
    }).join("");
  };
  var plier = function(t) {
    return t.split(/\s+/).map(plierMot).filter(Boolean).join(" ");
  };
  function proche(f, p) {
    var m = f.length, col = [], mieux = m, fin = 0, i, j;
    for (i = 0; i <= m; i++) col.push(i);
    for (j = 1; j <= p.length; j++) {
      var diag = col[0];
      col[0] = 0;
      for (i = 1; i <= m; i++) {
        var garde = col[i];
        col[i] = Math.min(diag + (f[i - 1] !== p[j - 1] ? 1 : 0), garde + 1, col[i - 1] + 1);
        diag = garde;
      }
      if (col[m] < mieux) {
        mieux = col[m];
        fin = j;
      }
    }
    return [ mieux, fin ];
  }
  function situer(mots, debut, fin) {
    var position = 0, premier = null, dernier = null;
    mots.forEach(function(mot, k) {
      var p = plierMot(mot);
      if (!p) return;
      if (position + p.length > debut && position < fin) {
        if (premier === null) premier = k;
        dernier = k;
      }
      position += p.length + 1;
    });
    return [ premier || 0, dernier !== null ? dernier : premier || 0 ];
  }
  var ordre = {};
  R.pieces_rangees.forEach(function(p, k) {
    ordre[p.empreinte] = k;
  });
  var fiches = {};
  R.pieces_rangees.forEach(function(p) {
    fiches[p.empreinte] = p;
  });
  function chercher(fragment) {
    var debutT = performance.now(), q = plier(String(fragment || "").slice(0, 300));
    if (q.length < 3) return {
      ok: true,
      ms: 0,
      resultats: []
    };
    var P = R.passages_recherche, trouves = [];
    P.forEach(function(x) {
      var a = x[4].indexOf(q);
      if (a >= 0) trouves.push([ x[0], x[1], x[2], x[3], a, a + q.length, 1 ]);
    });
    if (!trouves.length) {
      var tous = {}, k;
      for (k = 0; k + 3 <= q.length; k++) tous[q.slice(k, k + 3)] = 1;
      var liste = Object.keys(tous), sansBlanc = liste.filter(function(t) {
        return t.indexOf(" ") < 0;
      }), tri = sansBlanc.length ? sansBlanc : liste;
      var candidats = P.filter(function(x) {
        return tri.some(function(t) {
          return x[4].indexOf(t) >= 0;
        });
      });
      var communs = candidats.map(function(x, k) {
        return [ liste.filter(function(t) {
          return x[4].indexOf(t) >= 0;
        }).length, k ];
      }).sort(function(a, b) {
        return b[0] - a[0] || a[1] - b[1];
      }).slice(0, 24);
      communs.forEach(function(c) {
        var x = candidats[c[1]], r = proche(q, x[4]), score = 1 - r[0] / q.length;
        if (score >= .65) {
          var lg = proche(q.split("").reverse().join(""), x[4].slice(0, r[1]).split("").reverse().join(""))[1];
          trouves.push([ x[0], x[1], x[2], x[3], r[1] - lg, r[1], Math.min(score, .999) ]);
        }
      });
    }
    trouves.sort(function(a, b) {
      return b[6] - a[6] || (ordre[a[0]] === undefined ? 1e9 : ordre[a[0]]) - (ordre[b[0]] === undefined ? 1e9 : ordre[b[0]]) || a[1] - b[1] || a[2] - b[2];
    });
    var resultats = [], vus = {};
    for (var n = 0; n < trouves.length && resultats.length < 20; n++) {
      var t = trouves[n], mots = t[3].split(/\s+/).filter(Boolean), s = situer(mots, t[4], t[5]), cle = t[0] + "|" + t[1] + "|" + (t[2] + s[0]);
      if (vus[cle] || !fiches[t[0]]) continue;
      vus[cle] = 1;
      resultats.push({
        piece: t[0],
        page: t[1],
        mot: t[2] + s[0],
        exact: t[6] === 1,
        score: Math.round(t[6] * 1e3) / 1e3,
        avant: mots.slice(0, s[0]).join(" ") + (s[0] ? " " : ""),
        trouve: mots.slice(s[0], s[1] + 1).join(" "),
        apres: (s[1] + 1 < mots.length ? " " : "") + mots.slice(s[1] + 1).join(" "),
        nom: fiches[t[0]].nom,
        numero: fiches[t[0]].numero
      });
    }
    return {
      ok: true,
      ms: Math.round(performance.now() - debutT),
      resultats: resultats
    };
  }
  function surligner(empreinte, pg, passage) {
    var mots = R["mots|" + empreinte + "|" + pg] || [], cible = String(passage || "").split(/\s+/).map(plierMot).filter(Boolean);
    if (!cible.length) return [];
    var plis = mots.map(function(w) {
      return plierMot(w[4]);
    });
    for (var i = 0; i < mots.length; i++) {
      var j = i, k = 0, pris = [];
      while (j < mots.length && k < cible.length) {
        if (!plis[j]) {
          j++;
          continue;
        }
        if (plis[j] !== cible[k]) break;
        pris.push(mots[j]);
        j++;
        k++;
      }
      if (k === cible.length) {
        var lignes = [];
        pris.forEach(function(w) {
          var l = lignes.find(function(x) {
            return Math.abs(x[1] - w[1]) < .004;
          });
          if (l) {
            var d = Math.max(l[0] + l[2], w[0] + w[2]);
            l[0] = Math.min(l[0], w[0]);
            l[2] = d - l[0];
            l[3] = Math.max(l[3], w[3]);
          } else lignes.push([ w[0], w[1], w[2], w[3] ]);
        });
        return lignes;
      }
    }
    return [];
  }
  var travail = null, somme = A.etapes.reduce(function(s, e) {
    return s + e.secondes;
  }, 0), avant = Math.max(0, A.total_s - somme);
  function demarrer() {
    if (travail && !travail.fini) return refus("Une analyse est déjà en cours.");
    travail = {
      debut: Date.now(),
      fini: false
    };
    return ok(json({
      ok: true,
      id: A.analyse,
      nom: "D1_licenciement"
    }));
  }
  function avancement() {
    if (!travail) return json({
      etat: "aucun"
    });
    var t = (Date.now() - travail.debut) / 1e3, faites = [], cumul = avant, appels = 0;
    A.etapes.forEach(function(e) {
      if (t >= cumul + e.secondes) {
        faites.push({
          nom: e.nom,
          etat: e.etat
        });
        if (e.nom === "rédiger le résumé") appels = A.appels;
      } else if (t >= cumul) {
        faites.push({
          nom: e.nom,
          etat: "en cours"
        });
        if (e.nom === "rédiger le résumé") appels = Math.floor(A.appels * (t - cumul) / Math.max(e.secondes, .1));
      }
      cumul += e.secondes;
    });
    var fini = t >= A.total_s;
    if (fini) travail.fini = true;
    return json({
      etat: fini ? "fini" : "en cours",
      id: A.analyse,
      nom: "D1_licenciement",
      secondes: Math.round(Math.min(t, A.total_s)),
      etapes: faites,
      prevues: A.prevues,
      appels: appels,
      message: ""
    });
  }
  var garde = function(cle, defaut) {
    try {
      return localStorage.getItem(cle) || defaut;
    } catch (e) {
      return defaut;
    }
  };
  var poser = function(cle, v) {
    try {
      localStorage.setItem(cle, v);
    } catch (e) {}
  };
  function telecharger(href, nom) {
    var a = document.createElement("a");
    a.href = href;
    a.download = nom;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  var PERMIS = {
    visite: [ "faite" ],
    vue_d_abord: [ "resume", "fil", "carte" ],
    liens: [ "oui", "non" ],
    maj: [ "auto", "demande" ]
  };
  var api = {
    nouveau: function() {
      return ok("");
    },
    recharger: function() {
      location.reload();
      return ok(true);
    },
    dossiers: function() {
      return ok(R.dossiers);
    },
    ouvrir: function(id) {
      return ok(document.getElementById("donnees").textContent);
    },
    lire: function(id) {
      return ok(garde(CLE_G, R["lire|" + id] || "{}"));
    },
    garder: function(id, texte) {
      poser(CLE_G, texte);
      window.dispatchEvent(new CustomEvent("beaume-demo-gestes", {
        detail: texte
      }));
      return ok(true);
    },
    piece: function(id, s, dec) {
      return avecImage(R["piece|" + A.analyse + "|" + s + "|" + (+dec || 0)]);
    },
    ouvrir_piece: function(id, s) {
      var src = typeof D !== "undefined" && D.sources && D.sources[s] || null, f = src && A.fichiers[src.f];
      if (f) window.open(f + "#page=" + src.p, "_blank", "noopener");
      return ok(!!f);
    },
    ouvrir_dossier: function() {
      window.open("index.html#dossier", "_blank", "noopener");
      return ok(true);
    },
    relire: function() {
      return demarrer();
    },
    classeur: function() {
      return ok(R.classeur);
    },
    creer_dossier: function() {
      return refus(SUR_MAC + "Beaume crée ici votre dossier. Le dossier fictif est déjà rangé.");
    },
    fiche_dossier: function(id) {
      return ok(R["fiche_dossier|" + id] || json({
        ok: false,
        message: "Ce dossier n'est pas dans la démonstration."
      }));
    },
    ajouter_pieces: function() {
      return refus(SUR_MAC + "vous choisissez ici un fichier, plusieurs, ou un dossier entier. Les pièces du dossier fictif sont déjà rangées.");
    },
    geste_de_rangement: function() {
      return refus(SUR_MAC + "ce geste corrige le rangement du dossier, et il est tracé.");
    },
    produire_bordereau: function() {
      return refus(SUR_MAC + "Beaume tamponne chaque pièce « Pièce n° X » et produit le bordereau en Word et en PDF, dans le dossier que vous choisissez.");
    },
    exporter_releve: function() {
      return refus(SUR_MAC + "le relevé s'enregistre dans le dossier que vous choisissez.");
    },
    exporter_chronologie: function() {
      return refus(SUR_MAC + "la chronologie s'enregistre dans le dossier que vous choisissez.");
    },
    chercher_dans_dossier: function(id, fragment) {
      return ok(json(chercher(fragment)));
    },
    page_du_dossier: function(id, piece, pg, passage) {
      var v = R["page_du_dossier|" + id + "|" + piece + "|" + pg];
      if (!v) return refus("Cette page ne s'affiche pas.");
      var rects = passage ? surligner(piece, pg, passage) : [], c = Object.assign({}, v, {
        rects: rects,
        trouve: rects.length > 0,
        message: rects.length || !passage ? "" : "Le passage n'a pas été retrouvé tel quel sur cette page (page scannée, ou texte coupé autrement) : il n'est pas surligné."
      });
      return avecImage(c);
    },
    analyser: function() {
      return demarrer();
    },
    deposer: function() {
      return demarrer();
    },
    essayer: function() {
      return demarrer();
    },
    avancement: function() {
      return ok(avancement());
    },
    arreter: function() {
      travail = null;
      return ok(true);
    },
    texte_de_loi: function(x) {
      return ok(R["texte_de_loi|" + x] || json({
        ok: false
      }));
    },
    ouvrir_legifrance: function() {
      return ok(false);
    },
    trouver_article: function() {
      return ok(json({
        ok: false
      }));
    },
    compagnons: function(id) {
      return ok(R["compagnons|" + A.analyse] || json({
        ok: false,
        pistes: []
      }));
    },
    preferences: function() {
      var x = {};
      try {
        x = JSON.parse(garde(CLE_P, R.preferences)) || {};
      } catch (e) {
        x = {};
      }
      if (!x.visite) x.visite = "faite";
      return ok(json(x));
    },
    regler: function(texte) {
      var c = {}, x = JSON.parse(texte);
      Object.keys(x).forEach(function(k) {
        if ((PERMIS[k] || []).indexOf(x[k]) >= 0) c[k] = x[k];
      });
      poser(CLE_P, json(c));
      return ok(true);
    },
    journal_du_reseau: function() {
      return ok(R.journal_du_reseau);
    },
    mettre_a_jour_les_textes: function() {
      return ok(json({
        ok: true,
        fichiers: 0
      }));
    },
    exporter_pdf: function() {
      telecharger("app/premiere_lecture_D1.pdf", "Première lecture - D1 (dossier fictif).pdf");
      return ok("Première lecture - D1 (dossier fictif).pdf");
    },
    exporter: function(suffixe, contenu) {
      if ([ ".doc", ".html" ].indexOf(suffixe) < 0) return ok("");
      var u = URL.createObjectURL(new Blob([ contenu ], {
        type: suffixe === ".doc" ? "application/msword" : "text/html"
      }));
      telecharger(u, "premiere_lecture" + suffixe);
      setTimeout(function() {
        URL.revokeObjectURL(u);
      }, 4e3);
      return ok("premiere_lecture" + suffixe);
    }
  };
  window.pywebview = {
    api: api
  };
  window.dispatchEvent(new Event("pywebviewready"));
})();