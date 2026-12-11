"use strict";

(function() {
  var A = window.Avancees, CORPS = document.getElementById("avancees-corps"), VIDE = document.getElementById("avancees-vide");
  if (!A || !CORPS) return;
  function majuscule(t) {
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  A.charger().then(function(d) {
    if (!d) {
      if (VIDE) VIDE.hidden = false;
      return;
    }
    var mois = null, liste = null;
    d.fait.forEach(function(e) {
      var m = A.moisLong(e.date);
      if (m !== mois) {
        mois = m;
        CORPS.appendChild(A.el("h2", "", majuscule(m)));
        liste = A.el("ul", "avances");
        CORPS.appendChild(liste);
      }
      var li = A.el("li");
      li.appendChild(A.el("span", "date", A.dateCourte(e.date)));
      li.appendChild(A.el("strong", "", e.titre));
      li.appendChild(A.el("span", "texte", e.texte));
      if (typeof e.grace_a === "string" && e.grace_a.trim()) li.appendChild(A.el("span", "grace", "Grâce à : " + e.grace_a));
      liste.appendChild(li);
    });
    if (d.en_cours.length) {
      CORPS.appendChild(A.el("h2", "", "En ce moment, nous travaillons sur"));
      var ul = A.el("ul", "avances");
      CORPS.appendChild(ul);
      d.en_cours.forEach(function(e) {
        var li = A.el("li");
        li.appendChild(A.el("strong", "", e.titre));
        li.appendChild(A.el("span", "texte", e.texte));
        ul.appendChild(li);
      });
    }
  });
})();