"use strict";

(function() {
  var MOIS = [ "janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc." ];
  var MOIS_LONGS = [ "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre" ];
  function texte(x) {
    return typeof x === "string" && x.trim() !== "";
  }
  function valide(d) {
    if (!d || typeof d !== "object" || !Array.isArray(d.fait) || !Array.isArray(d.en_cours)) return null;
    var fait = d.fait.filter(function(e) {
      return e && texte(e.titre) && texte(e.texte) && morceaux(e.date);
    });
    var cours = d.en_cours.filter(function(e) {
      return e && texte(e.titre) && texte(e.texte);
    });
    if (!fait.length && !cours.length) return null;
    return {
      fait: fait,
      en_cours: cours
    };
  }
  function charger() {
    try {
      return window.fetch("avancees.json", {
        cache: "no-cache",
        credentials: "omit"
      }).then(function(r) {
        if (!r.ok) throw new Error("absent");
        return r.json();
      }).then(valide).catch(function() {
        return valide(window.AVANCEES_SECOURS);
      });
    } catch (e) {
      return Promise.resolve(valide(window.AVANCEES_SECOURS));
    }
  }
  function morceaux(date) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
    if (!m) return null;
    var a = +m[1], mo = +m[2], j = +m[3];
    return mo >= 1 && mo <= 12 && j >= 1 && j <= 31 ? [ a, mo, j ] : null;
  }
  function dateCourte(date) {
    var m = morceaux(date);
    return m ? (m[2] === 1 ? "1er" : m[2]) + " " + MOIS[m[1] - 1] + " " + m[0] : date;
  }
  function moisLong(date) {
    var m = morceaux(date);
    return m ? MOIS_LONGS[m[1] - 1] + " " + m[0] : date;
  }
  function el(nom, classe, contenu) {
    var e = document.createElement(nom);
    if (classe) e.className = classe;
    if (contenu) e.textContent = contenu;
    return e;
  }
  var ENC = document.getElementById("avancees-accueil"), LISTE = document.getElementById("avancees-liste");
  if (ENC && LISTE) {
    charger().then(function(d) {
      if (!d || !d.fait.length) return;
      d.fait.slice(0, 3).forEach(function(e) {
        var li = el("li");
        li.appendChild(el("span", "date", dateCourte(e.date)));
        li.appendChild(el("strong", "", e.titre));
        LISTE.appendChild(li);
      });
      ENC.hidden = false;
    });
  }
  window.Avancees = {
    charger: charger,
    dateCourte: dateCourte,
    moisLong: moisLong,
    el: el
  };
})();