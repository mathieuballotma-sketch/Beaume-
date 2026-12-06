(function(racine) {
  "use strict";
  var MOIS = {
    janvier: "01",
    "février": "02",
    mars: "03",
    avril: "04",
    mai: "05",
    juin: "06",
    juillet: "07",
    "août": "08",
    septembre: "09",
    octobre: "10",
    novembre: "11",
    "décembre": "12"
  };
  var RE_PIECE = /^Pièce (adverse )?0*(\d+) - (.+?)(\.[A-Za-z0-9]{2,5})?$/;
  function piece(fichier) {
    var m = RE_PIECE.exec(fichier), nu = String(fichier).replace(/\.[A-Za-z0-9]{2,5}$/, "").replace(/_/g, " ");
    if (!m) return {
      ref: nu.split(" - ")[0],
      titre: "",
      numero: null,
      adverse: false,
      nom: nu
    };
    var ref = "Pièce " + (m[1] ? "adverse " : "") + "n° " + m[2];
    return {
      ref: ref,
      titre: m[3],
      numero: +m[2],
      adverse: !!m[1],
      nom: ref + " — " + m[3]
    };
  }
  function citation(fichier, page) {
    return "(" + piece(fichier).ref + ", p. " + page + ")";
  }
  var ADRESSE = /\d+ (allée|rue|avenue|boulevard|impasse|place|chemin|quai|route) /i;
  function enTete(texte) {
    var t = String(texte), d = t.slice(0, 130);
    if (/^(Fait à |Lu et approuvé|Signature)/.test(d) || /\bSignature\s*(:|précédée|du salarié)/.test(d)) return "signature";
    if (/^(Dossier|Affaire) : /.test(d) || /^CONSEIL DE PRUD.HOMMES DE /.test(d) || /Conseil de prud'hommes de [^ ]+ — Section/.test(d)) return "en-tête";
    if (/^Impression d['e ]/.test(d) || /^De : /.test(d)) return "en-tête";
    if (ADRESSE.test(d.slice(0, 70)) && /^[A-ZÉÈ]/.test(d) && !/^(Je |Le |La |Les |Il |Elle |M\. |Mme |Par |Selon |Nous )/.test(d)) return "en-tête";
    if (/Document fictif\s*[—-]\s*dossier de démonstration/.test(t) && t.length < 320) return "pied de page";
    return null;
  }
  function iso(texte) {
    var t = String(texte || ""), j = /(\d{2})\/(\d{2})\/(\d{4})/.exec(t);
    if (j) return j[3] + "-" + j[2] + "-" + j[1];
    var m = /^([a-zéû]+) (\d{4})/i.exec(t);
    return m && MOIS[m[1].toLowerCase()] ? m[2] + "-" + MOIS[m[1].toLowerCase()] + "-01" : null;
  }
  function enClair(d) {
    var x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || "");
    if (!x) return "";
    var noms = Object.keys(MOIS), mois = noms.filter(function(n) {
      return MOIS[n] === x[2];
    })[0];
    return (+x[3] === 1 ? "1er" : String(+x[3])) + " " + mois + " " + x[1];
  }
  var TERMES = [ "heures supplémentaires", "rappel de salaire", "indemnité compensatrice de préavis", "indemnité légale de licenciement", "dommages et intérêts", "article 700 du code de procédure civile" ];
  function plan(D, piecesRangees) {
    var datePiece = {}, partie = {};
    (piecesRangees || []).forEach(function(p) {
      datePiece[p.nom] = iso(p.date_au_bordereau);
      partie[p.nom] = (p.partie || {}).valeur || null;
    });
    var source = function(p) {
      return p.s && p.s.length ? D.sources[p.s[0]] : null;
    };
    var lieu = function(p) {
      var s = source(p);
      return s ? s.k : "piece";
    };
    var ordre = function(a, b) {
      var x = source(a), y = source(b);
      return !x || !y ? 0 : x.f < y.f ? -1 : x.f > y.f ? 1 : x.p - y.p || x.n - y.n;
    };
    var noms = (piecesRangees || []).map(function(p) {
      return p.nom;
    }), pivot = null, acte = "";
    [ [ /convocation.*entretien pr[ée]alable/i, "la convocation à l'entretien préalable" ], [ /lettre de licenciement/i, "la lettre de licenciement" ] ].some(function(r) {
      var f = noms.filter(function(n) {
        return r[0].test(n) && datePiece[n];
      }).sort(function(a, b) {
        return datePiece[a] < datePiece[b] ? -1 : 1;
      })[0];
      if (f) {
        pivot = {
          date: datePiece[f],
          fichier: f,
          acte: r[1]
        };
        acte = r[1];
      }
      return !!f;
    });
    var lecture = D.phrases.filter(function(p) {
      return p.e !== "ecartee";
    });
    var faits = lecture.filter(function(p) {
      return lieu(p) === "piece";
    });
    var A = [], B = [], NC = [];
    faits.forEach(function(p) {
      var s = source(p), d = p.d && p.d.length ? p.d[0] : (s ? datePiece[s.f] : null) || null;
      p.__date = d;
      p.__du_passage = !!(p.d && p.d.length);
      if (!pivot || !d) NC.push(p); else (d < pivot.date ? A : B).push(p);
    });
    var parDate = function(a, b) {
      return a.__date < b.__date ? -1 : a.__date > b.__date ? 1 : ordre(a, b);
    };
    A.sort(parDate);
    B.sort(parDate);
    NC.sort(ordre);
    var demande = lecture.filter(function(p) {
      return lieu(p) === "demande";
    }).sort(ordre);
    var defense = lecture.filter(function(p) {
      return lieu(p) === "defense";
    }).sort(ordre);
    var autres = lecture.filter(function(p) {
      return [ "piece", "demande", "defense" ].indexOf(lieu(p)) < 0;
    }).sort(ordre);
    NC = NC.concat(autres);
    var ecrit = function(k) {
      var f = noms.filter(function(n) {
        return partie[n] === k;
      })[0];
      return f ? piece(f).nom.split(" - ").slice(1).join(" - ") : "";
    };
    var juridiction = null, RE_J = /conseil de prud.hommes de ([\p{L}'-]+)(?:\s*[—,-]?\s*section ([\p{L}]+))?(?:\s*[—,-]?\s*RG n° ?([A-Z] ?\d+\/\d+))?/iu;
    var nomPropre = function(v) {
      return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
    };
    Object.keys(D.sources).forEach(function(cle) {
      var s = D.sources[cle], m = RE_J.exec(s.t);
      if (!m) return;
      var j = {
        f: s.f,
        p: s.p,
        ecriture: s.k !== "piece",
        complet: (m[2] ? 1 : 0) + (m[3] ? 1 : 0),
        t: "conseil de prud'hommes de " + nomPropre(m[1]) + (m[2] ? ", section " + m[2].toLowerCase() : "") + (m[3] ? ", RG n° " + m[3] : "")
      };
      if (!juridiction || j.ecriture && !juridiction.ecriture || j.ecriture === juridiction.ecriture && j.complet > juridiction.complet) juridiction = j;
    });
    var texteDemandes = (D.demandes || []).map(function(d) {
      return d.texte;
    }).join(" \n ").toLowerCase();
    var termes = TERMES.filter(function(t) {
      return texteDemandes.indexOf(t) >= 0;
    });
    var ans = faits.filter(function(p) {
      return p.__du_passage;
    }).map(function(p) {
      return p.d[0].slice(0, 4);
    }).sort();
    return {
      intro: {
        dossier: String(D.dossier || "").replace(/\s*\(dossier fictif\)\s*$/, ""),
        demandeur: ecrit("demande"),
        defense: ecrit("defense"),
        juridiction: juridiction,
        fichiers: D.pieces.length,
        pages: D.manques.pages,
        passages: lecture.length,
        de: ans[0] || "",
        a: ans[ans.length - 1] || "",
        termes: termes
      },
      pivot: pivot ? {
        date: pivot.date,
        enClair: enClair(pivot.date),
        acte: acte,
        fichier: pivot.fichier
      } : null,
      parties: [ {
        cle: "I",
        titre: "I. Les faits, d'après les pièces",
        sous: [ {
          cle: "IA",
          titre: "A. La relation de travail",
          regle: pivot ? "Faits antérieurs à " + acte + " (" + enClair(pivot.date) + ")." : "",
          passages: A
        }, {
          cle: "IB",
          titre: "B. La rupture",
          regle: pivot ? "À compter de " + acte + " (" + enClair(pivot.date) + ")." : "",
          passages: B
        }, {
          cle: "NC",
          titre: "Non classé",
          regle: "Passages sans date lue, ni dans le passage ni pour la pièce : le programme ne les range pas dans le plan. Ils restent dans la lecture.",
          passages: NC
        } ]
      }, {
        cle: "II",
        titre: "II. Le litige",
        sous: [ {
          cle: "IIA",
          titre: "A. Les demandes et moyens du demandeur",
          regle: "Tirés de ses écritures : des prétentions et des moyens, non des faits établis.",
          passages: demande
        }, {
          cle: "IIB",
          titre: "B. Les demandes et moyens de la défenderesse",
          regle: "Tirés de ses écritures : des prétentions et des moyens, non des faits établis.",
          passages: defense
        } ]
      } ],
      total: lecture.length
    };
  }
  var api = {
    plan: plan,
    piece: piece,
    citation: citation,
    iso: iso,
    enClair: enClair,
    enTete: enTete
  };
  racine.BEAUME_SYNTHESE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);