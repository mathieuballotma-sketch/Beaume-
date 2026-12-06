(function() {
  "use strict";
  var bulle = null, ouvert = null, epingle = false, numero = 0;
  function creer() {
    if (bulle) return;
    bulle = document.createElement("div");
    bulle.id = "dn-aide-bulle";
    bulle.setAttribute("role", "tooltip");
    bulle.hidden = true;
    document.body.appendChild(bulle);
    document.addEventListener("click", function(ev) {
      if (ouvert && ev.target !== ouvert && !bulle.contains(ev.target)) fermer();
    });
    document.addEventListener("keydown", function(ev) {
      if (ev.key === "Escape" && ouvert) {
        ev.stopPropagation();
        fermer();
      }
    }, true);
    window.addEventListener("scroll", function() {
      if (ouvert) placer();
    }, true);
    window.addEventListener("resize", function() {
      if (ouvert) placer();
    });
  }
  function placer() {
    if (!ouvert || !bulle) return;
    var c = ouvert.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, l = Math.min(320, W - 24);
    bulle.style.width = l + "px";
    var h = bulle.offsetHeight;
    var x = Math.min(Math.max(12, c.left + c.width / 2 - l / 2), W - l - 12), y = c.bottom + 8 + h < H - 8 ? c.bottom + 8 : Math.max(8, c.top - 8 - h);
    bulle.style.left = Math.round(x) + "px";
    bulle.style.top = Math.round(y) + "px";
  }
  function ouvrir(b) {
    creer();
    if (document.body.classList.contains("dn-visite")) return;
    ouvert = b;
    bulle.textContent = b.getAttribute("data-texte");
    bulle.hidden = false;
    b.setAttribute("aria-expanded", "true");
    placer();
  }
  function fermer() {
    if (!bulle) return;
    if (ouvert) ouvert.setAttribute("aria-expanded", "false");
    ouvert = null;
    epingle = false;
    bulle.hidden = true;
  }
  function bouton(texte) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "dn-aide";
    b.textContent = "?";
    b.id = "dn-aide-" + ++numero;
    b.setAttribute("aria-label", "Explication : " + texte);
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("data-texte", texte);
    b.addEventListener("mouseenter", function() {
      if (!epingle) ouvrir(b);
    });
    b.addEventListener("mouseleave", function() {
      if (!epingle && ouvert === b) fermer();
    });
    b.addEventListener("focus", function() {
      if (!epingle) ouvrir(b);
    });
    b.addEventListener("blur", function() {
      if (ouvert === b) fermer();
    });
    b.addEventListener("click", function(ev) {
      ev.stopPropagation();
      ev.preventDefault();
      if (ouvert === b && epingle) fermer(); else {
        ouvrir(b);
        epingle = ouvert === b;
      }
    });
    return b;
  }
  function poser(n, texte, ou, toujours) {
    if (!n || !n.parentNode) return null;
    var voisin = ou === "dans" ? n.lastElementChild : n.nextElementSibling, deja = voisin && voisin.classList && voisin.classList.contains("dn-aide");
    if (!toujours && !n.getClientRects().length) {
      if (deja) voisin.remove();
      return null;
    }
    if (deja) return voisin;
    var b = bouton(texte);
    b.setAttribute("data-ou", ou === "dans" ? "dans" : "apres");
    if (ou === "dans") n.appendChild(b); else n.parentNode.insertBefore(b, n.nextSibling);
    return b;
  }
  function tout() {
    document.querySelectorAll("[data-aide]").forEach(function(n) {
      poser(n, n.getAttribute("data-aide"), n.getAttribute("data-aide-ou") || "dans", true);
    });
  }
  window.BEAUME_AIDE = {
    poser: poser,
    fermer: fermer,
    tout: tout
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tout); else tout();
})();