"use strict";

(function() {
  var D = document.getElementById("avertissement"), GO = document.getElementById("avert-commencer"), CLE = "beaume.avertissement";
  if (!D || !GO || typeof D.showModal !== "function") return;
  var origine = null, donnees = null;
  var P1 = D.querySelector('[data-page="1"]'), P2 = D.querySelector('[data-page="2"]');
  var DEMO = document.getElementById("avert-demo"), RETOUR = document.getElementById("avert-retour");
  var TEXTE_COMMENCER = GO.textContent;
  if (P2 && DEMO && RETOUR && window.Avancees) {
    window.Avancees.charger().then(function(d) {
      if (!d) return;
      var A = window.Avancees, fait = document.getElementById("avert-fait"), cours = document.getElementById("avert-cours");
      d.fait.slice(0, 3).forEach(function(e) {
        var li = A.el("li");
        li.appendChild(A.el("span", "date", A.dateCourte(e.date)));
        li.appendChild(A.el("strong", "", e.titre));
        li.appendChild(A.el("span", "texte", e.texte));
        fait.appendChild(li);
      });
      d.en_cours.forEach(function(e) {
        var li = A.el("li");
        li.appendChild(A.el("strong", "", e.titre));
        li.appendChild(A.el("span", "texte", e.texte));
        cours.appendChild(li);
      });
      if (!d.fait.length) fait.hidden = true;
      if (!d.en_cours.length) {
        cours.hidden = true;
        var h = P2.querySelector("h3");
        if (h) h.hidden = true;
      }
      donnees = d;
      GO.textContent = "J'ai compris, continuer";
    });
  }
  function montrer(n) {
    P1.hidden = n !== 1;
    P2.hidden = n !== 2;
    D.setAttribute("aria-labelledby", n === 1 ? "avert-titre" : "avert-titre2");
    D.scrollTop = 0;
  }
  function dejaAccepte() {
    try {
      return window.sessionStorage.getItem(CLE) === "1";
    } catch (e) {
      return false;
    }
  }
  function ouvrir(ev) {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    if (dejaAccepte()) return;
    ev.preventDefault();
    origine = ev.currentTarget;
    GO.setAttribute("href", origine.getAttribute("href"));
    if (DEMO) DEMO.setAttribute("href", origine.getAttribute("href"));
    montrer(1);
    D.showModal();
    GO.focus();
  }
  [ "visite", "libre" ].forEach(function(id) {
    var a = document.getElementById(id);
    if (a) a.addEventListener("click", ouvrir);
  });
  function accepter() {
    try {
      window.sessionStorage.setItem(CLE, "1");
    } catch (e) {}
    D.close();
  }
  GO.addEventListener("click", function(ev) {
    if (donnees && P2) {
      ev.preventDefault();
      montrer(2);
      var t = document.getElementById("avert-titre2");
      if (t) t.focus({
        preventScroll: true
      });
      return;
    }
    accepter();
  });
  if (DEMO) DEMO.addEventListener("click", accepter);
  if (RETOUR) RETOUR.addEventListener("click", function() {
    montrer(1);
    GO.focus();
  });
  D.addEventListener("close", function() {
    montrer(1);
    if (origine) origine.focus({
      preventScroll: true
    });
    origine = null;
  });
})();