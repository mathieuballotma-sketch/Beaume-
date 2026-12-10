(function() {
  var CLE_VUS = "beaume.reperes.vus", CLE_AIDE = "beaume.aide";
  function lire(cle) {
    try {
      return window.localStorage.getItem(cle);
    } catch (e) {
      return null;
    }
  }
  function ecrire(cle, v) {
    try {
      if (v === null) window.localStorage.removeItem(cle); else window.localStorage.setItem(cle, v);
    } catch (e) {}
  }
  function vus() {
    try {
      return JSON.parse(lire(CLE_VUS) || "[]");
    } catch (e) {
      return [];
    }
  }
  function masquee() {
    return lire(CLE_AIDE) === "masquee";
  }
  var style = document.createElement("style");
  style.textContent = ".repere-zone { margin:0 0 12px; }" + ".repere { display:flex; gap:12px; align-items:flex-start; justify-content:space-between; padding:9px 12px; background:var(--blanc); border:1px solid var(--trait); border-left:3px solid var(--encre); border-radius:8px; font-size:14px; line-height:1.45; color:var(--encre); }" + ".repere p { margin:0; } .repere strong { font-weight:600; }" + ".repere-ok, .repere-q, .aide-bascule { font:inherit; cursor:pointer; color:var(--encre); background:none; }" + ".repere-ok { flex:none; border:0; padding:2px 0; font-size:13px; text-decoration:underline; text-underline-offset:3px; }" + ".repere-q { display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; padding:0; border:1px solid var(--trait); border-radius:50%; font-size:13px; font-weight:700; line-height:1; }" + '.repere-q:hover, .repere-q[aria-expanded="true"] { border-color:var(--encre); }' + ".repere-zone.replie .repere { display:none; } .repere-zone.replie.rouvert .repere { display:flex; margin-top:6px; }" + ".repere-zone:not(.replie) .repere-q { display:none; }" + "html.aide-masquee .repere-zone { display:none; }" + ".aide-bascule { border:0; padding:4px 0; font-size:14px; text-decoration:underline; text-underline-offset:3px; white-space:nowrap; }";
  document.head.appendChild(style);
  if (masquee()) document.documentElement.classList.add("aide-masquee");
  function vu(id) {
    var v = vus();
    if (v.indexOf(id) < 0) {
      v.push(id);
      ecrire(CLE_VUS, JSON.stringify(v));
    }
    document.querySelectorAll('.repere-zone[data-zone="' + id + '"]').forEach(function(z) {
      z.classList.add("replie");
      z.classList.remove("rouvert");
      var q = z.querySelector(".repere-q");
      if (q) q.setAttribute("aria-expanded", "false");
    });
  }
  function poser(parent, avant, id, lieu, phrase) {
    if (!parent) return null;
    var z = document.createElement("div");
    z.className = "repere-zone";
    z.setAttribute("data-zone", id);
    var r = document.createElement("div");
    r.className = "repere";
    r.setAttribute("data-repere", id);
    r.setAttribute("role", "note");
    var p = document.createElement("p"), b = document.createElement("strong");
    b.textContent = lieu;
    p.append(b, " " + phrase);
    var ok = document.createElement("button");
    ok.type = "button";
    ok.className = "repere-ok";
    ok.textContent = "Compris";
    ok.addEventListener("click", function() {
      vu(id);
    });
    r.append(p, ok);
    var q = document.createElement("button");
    q.type = "button";
    q.className = "repere-q";
    q.setAttribute("data-pour", id);
    q.textContent = "?";
    q.setAttribute("aria-label", "Aide : " + lieu);
    q.setAttribute("aria-expanded", "false");
    q.addEventListener("click", function() {
      var o = z.classList.toggle("rouvert");
      q.setAttribute("aria-expanded", o ? "true" : "false");
    });
    z.append(q, r);
    if (vus().indexOf(id) >= 0) z.classList.add("replie");
    parent.insertBefore(z, avant || null);
    return z;
  }
  function bascule(parent) {
    if (!parent || document.getElementById("aide-bascule")) return null;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "aide-bascule";
    b.className = "aide-bascule";
    function dire() {
      var m = masquee();
      b.textContent = m ? "Afficher l'aide" : "Masquer l'aide";
      b.setAttribute("aria-pressed", m ? "true" : "false");
    }
    b.addEventListener("click", function() {
      ecrire(CLE_AIDE, masquee() ? null : "masquee");
      document.documentElement.classList.toggle("aide-masquee", masquee());
      dire();
    });
    dire();
    parent.appendChild(b);
    return b;
  }
  window.BEAUME_REPERES = {
    poser: poser,
    vu: vu,
    bascule: bascule
  };
})();