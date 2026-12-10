"use strict";

(function() {
  var D = document.getElementById("avertissement"), GO = document.getElementById("avert-commencer"), CLE = "beaume.avertissement";
  if (!D || !GO || typeof D.showModal !== "function") return;
  var origine = null;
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
    D.showModal();
    GO.focus();
  }
  [ "visite", "libre" ].forEach(function(id) {
    var a = document.getElementById(id);
    if (a) a.addEventListener("click", ouvrir);
  });
  GO.addEventListener("click", function() {
    try {
      window.sessionStorage.setItem(CLE, "1");
    } catch (e) {}
    D.close();
  });
  D.addEventListener("close", function() {
    if (origine) origine.focus({
      preventScroll: true
    });
    origine = null;
  });
})();