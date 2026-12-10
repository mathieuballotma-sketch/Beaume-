(function() {
  var V = document.getElementById("v-vue"), TO = document.getElementById("f-toile"), CAM = document.getElementById("f-camera");
  if (!V || !TO || !CAM) return;
  var P = document.getElementById("v-pause"), DIT = document.getElementById("v-dit");
  var reduit = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var plans = {};
  Array.prototype.forEach.call(CAM.querySelectorAll(".f-plan"), function(im) {
    plans[im.getAttribute("data-p")] = im;
  });
  function plan(nom) {
    for (var k in plans) plans[k].classList.toggle("vu", k === nom);
  }
  var etroit = false, VW = 1280, VH = 800, cam = [ 640, 400, 1, 1.3 ];
  function camera(cx, cy, zl, ze, sec) {
    cam = [ cx, cy, zl, ze ];
    var z = etroit ? ze : zl, tx = VW / 2 - cx * z, ty = VH / 2 - cy * z;
    tx = Math.min(0, Math.max(VW - 1280 * z, tx));
    ty = Math.min(0, Math.max(VH - 800 * z, ty));
    if (sec) CAM.style.transition = "none";
    CAM.style.transform = "translate(" + Math.round(tx) + "px," + Math.round(ty) + "px) scale(" + z + ")";
    if (sec) {
      void CAM.offsetWidth;
      CAM.style.transition = "";
    }
  }
  function mesurer() {
    etroit = V.clientWidth < 600;
    VW = etroit ? 800 : 1280;
    VH = 800;
    V.style.aspectRatio = etroit ? "1 / 1" : "1280 / 800";
    TO.style.width = VW + "px";
    TO.style.height = VH + "px";
    TO.style.transform = "scale(" + V.clientWidth / VW + ")";
    camera(cam[0], cam[1], cam[2], cam[3], true);
  }
  var CUR = document.createElement("div");
  CUR.className = "f-curseur";
  CUR.setAttribute("aria-hidden", "true");
  CUR.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 2.5v17.2l4.3-4.1 2.9 6.6 3-1.3-2.9-6.5h6.1z" fill="#201f1c" stroke="#fffefb" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  CAM.appendChild(CUR);
  function curseur(x, y, montre) {
    CUR.style.transform = "translate(" + x + "px," + y + "px)";
    if (montre !== undefined) CUR.classList.toggle("vu", !!montre);
  }
  function clic() {
    CUR.classList.remove("clic");
    void CUR.offsetWidth;
    CUR.classList.add("clic");
  }
  var FICHIERS = [ "Conclusions de la défenderesse - SAS Brévalis Logistique.pdf", "Conclusions du demandeur - M. Ferrandou.pdf", "Pièce 01 - Contrat de travail.pdf", "Pièce 02 - Avenant au contrat de travail.pdf", "Pièce 03 - Bulletins de paie octobre 2024 à janvier 2025.pdf", "Pièce 04 - Relevé des heures de travail.pdf", "Pièce 05 - Courriel du 18 novembre 2024.pdf", "Pièce 06 - Courriel du 28 janvier 2025.pdf", "Pièce 07 - Convocation à entretien préalable.pdf", "Pièce 08 - Compte rendu de l'entretien préalable.pdf", "Pièce 09 - Lettre de licenciement.pdf", "Pièce 10 - Avis de réception.pdf", "Pièce 11 - Attestation de M. Albaret.pdf", "Pièce 12 - Attestation de Mme Lachaux.pdf", "Pièce 13 - Certificat de travail et attestation France Travail.pdf", "Pièce adverse 01 - Organigramme du site.pdf", "Pièce adverse 02 - Fiche de poste chef d'équipe.pdf", "Pièce adverse 03 - Avertissement du 12 novembre 2024.pdf", "Pièce adverse 04 - Planning de l'équipe du matin.pdf", "Pièce adverse 05 - Rapport d'incident du 3 février 2025.pdf", "Pièce adverse 06 - Attestation de M. Brunerie.pdf", "Pièce adverse 07 - Attestation de Mme Tardieu.pdf", "Pièce adverse 08 - Compte rendu de la réunion sécurité.pdf", "Pièce adverse 10 - Contrat de mise à disposition.pdf", "Pièce adverse 11 - Extrait du règlement intérieur.pdf" ];
  var ETQ = document.createElement("div");
  ETQ.className = "f-mac-etiquette";
  ETQ.textContent = "Illustration : la fenêtre du Mac pour choisir les pièces";
  var MAC = document.createElement("div");
  MAC.className = "f-mac";
  MAC.setAttribute("aria-hidden", "true");
  MAC.innerHTML = '<div class="f-mac-barre"><i></i><i></i><i></i><span>Choisir des pièces</span></div>' + '<div class="f-mac-chemin"><b class="f-dossier"></b>Dossier Ferrandou (fictif)</div><div class="f-mac-liste"><ol></ol></div>' + '<div class="f-mac-pied"><span class="f-mac-compte"></span><span class="f-mac-bouton">Annuler</span><span class="f-mac-bouton ouvrir">Ouvrir</span></div>';
  var OL = MAC.querySelector("ol"), COMPTE = MAC.querySelector(".f-mac-compte");
  FICHIERS.forEach(function(f, i) {
    var li = document.createElement("li");
    li.style.setProperty("--i", i);
    li.innerHTML = '<b class="f-pdf"></b>';
    li.appendChild(document.createTextNode(f));
    OL.appendChild(li);
  });
  CAM.insertBefore(MAC, CUR);
  CAM.insertBefore(ETQ, CUR);
  function mac(montre) {
    MAC.classList.toggle("vu", montre);
    ETQ.classList.toggle("vu", montre);
  }
  function selection(on) {
    MAC.classList.toggle("tout", on);
    COMPTE.textContent = on ? FICHIERS.length + " éléments sélectionnés" : "";
  }
  function defiler(on) {
    MAC.classList.toggle("bas", on);
  }
  var VOLS = [ [ 560, 330 ], [ 610, 380 ], [ 660, 350 ], [ 700, 410 ], [ 600, 440 ], [ 680, 300 ], [ 640, 470 ] ].map(function(d) {
    var v = document.createElement("div");
    v.className = "f-vol";
    v.setAttribute("aria-hidden", "true");
    v.depart = d;
    CAM.insertBefore(v, CUR);
    return v;
  });
  function vols(partis) {
    VOLS.forEach(function(v, i) {
      v.style.transitionDelay = partis ? i * 70 + "ms" : "0ms";
      v.style.animationDelay = v.style.transitionDelay;
      v.classList.toggle("part", partis);
      v.style.transform = partis ? "translate(623px,252px) scale(.4)" : "translate(" + v.depart[0] + "px," + v.depart[1] + "px)";
    });
  }
  function reinit() {
    mac(false);
    selection(false);
    defiler(false);
    vols(false);
  }
  function etape(n, dit) {
    if (DIT && DIT.textContent !== dit) DIT.textContent = dit;
  }
  var DIT_REEL = "Sortie réelle de cette lecture, sans retouche.";
  var DUREE = 26600;
  var T = [ [ 0, function() {
    reinit();
    etape(1, "Écran réel de Beaume ; le choix des pièces sur le Mac est illustré.");
    plan("vide");
    camera(640, 380, 1, 1.25);
    curseur(760, 620, false);
  } ], [ 300, function() {
    curseur(380, 268, true);
    camera(380, 290, 1, 1.8);
  } ], [ 1400, clic ], [ 1700, function() {
    mac(true);
    camera(640, 390, 1, 1.2);
  } ], [ 2300, function() {
    curseur(430, 238);
  } ], [ 3e3, clic ], [ 3150, function() {
    selection(true);
  } ], [ 4300, function() {
    defiler(true);
  } ], [ 4800, function() {
    curseur(890, 601);
  } ], [ 5600, clic ], [ 5900, function() {
    mac(false);
    vols(true);
  } ], [ 6500, function() {
    plan("pretes");
    camera(560, 210, 1, 1.45);
  } ], [ 7300, function() {
    curseur(899, 268);
    camera(899, 290, 1, 1.8);
  } ], [ 8050, clic ], [ 8400, function() {
    reinit();
    etape(2, "Lecture réelle du 5 décembre 2026, ici accélérée (58 s en réalité).");
    curseur(899, 268, false);
    plan("l1");
    camera(370, 260, 1.6, 1.7);
  } ], [ 9900, function() {
    plan("l2");
  } ], [ 11400, function() {
    plan("l3");
  } ], [ 13200, function() {
    reinit();
    etape(3, DIT_REEL);
    plan("classement");
    camera(560, 380, 1.1, 1.8);
    curseur(760, 640, true);
  } ], [ 13800, function() {
    curseur(470, 362);
    camera(470, 380, 1.1, 1.8);
  } ], [ 14900, clic ], [ 15200, function() {
    plan("carte");
    camera(900, 440, 1, 1.6);
  } ], [ 15800, function() {
    curseur(1040, 458);
    camera(1040, 450, 1, 1.8);
  } ], [ 16900, clic ], [ 17200, function() {
    plan("piece");
    curseur(1040, 458, false);
    camera(850, 470, 1, 1.6);
  } ], [ 17900, function() {
    camera(850, 472, 1.9, 2);
  } ], [ 20800, function() {
    reinit();
    etape(4, DIT_REEL);
    plan("carte");
    camera(980, 520, 1, 1.8);
    curseur(1040, 458, true);
  } ], [ 21300, function() {
    curseur(930, 567);
  } ], [ 22300, clic ], [ 22600, function() {
    plan("valide");
    camera(725, 640, 1, 1);
  } ], [ 25800, function() {
    curseur(930, 567, false);
  } ] ];
  var temps = 0, k = 0, actif = false, enPause = false, visible = true, dernier = null;
  function aller(t) {
    temps = t;
    k = 0;
    while (k < T.length && T[k][0] < t) k++;
    if (k < T.length) {
      T[k][1]();
      k++;
    }
  }
  function boucle(maintenant) {
    if (dernier === null) dernier = maintenant;
    var dt = Math.min(100, maintenant - dernier);
    dernier = maintenant;
    if (actif && !enPause && visible) {
      temps += dt;
      while (k < T.length && T[k][0] <= temps) {
        T[k][1]();
        k++;
      }
      if (temps >= DUREE) aller(0);
    }
    window.requestAnimationFrame(boucle);
  }
  function direPause() {
    P.textContent = enPause ? "Reprendre" : "Pause";
    P.setAttribute("aria-pressed", enPause ? "true" : "false");
  }
  var FIXES = {
    1: [ "pretes", [ 640, 290, 1, 1.6 ] ],
    2: [ "l3", [ 370, 260, 1.6, 1.7 ] ],
    3: [ "piece", [ 850, 472, 1.9, 2 ] ],
    4: [ "valide", [ 725, 640, 1, 1 ] ]
  };
  var DITS = {
    1: "Écran réel de Beaume : le dossier et ses 25 pièces.",
    2: "Lecture réelle du 5 décembre 2026.",
    3: DIT_REEL,
    4: DIT_REEL
  };
  function fixe(n) {
    reinit();
    var f = FIXES[n];
    plan(f[0]);
    camera(f[1][0], f[1][1], f[1][2], f[1][3], true);
    etape(n, DITS[n]);
  }
  P.addEventListener("click", function() {
    enPause = !enPause;
    direPause();
  });
  mesurer();
  if ("ResizeObserver" in window) new ResizeObserver(mesurer).observe(V); else window.addEventListener("resize", mesurer);
  if ("IntersectionObserver" in window) new IntersectionObserver(function(e) {
    visible = e.some(function(x) {
      return x.isIntersecting;
    });
  }, {
    threshold: .15
  }).observe(V);
  if (reduit) {
    TO.classList.add("f-fixe");
    fixe(3);
    return;
  }
  var images = Array.prototype.slice.call(CAM.querySelectorAll(".f-plan"));
  var pretes = Promise.all(images.map(function(i) {
    return i.decode ? i.decode().catch(function() {}) : null;
  }));
  Promise.race([ pretes, new Promise(function(ok) {
    setTimeout(ok, 3e3);
  }) ]).then(function() {
    actif = true;
    P.hidden = false;
    aller(0);
    window.requestAnimationFrame(boucle);
  });
})();