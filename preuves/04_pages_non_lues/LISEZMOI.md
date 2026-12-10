# 04 — Les pages sans texte ne sont pas passées sous silence

**Ce que cet essai prouve.** Une page de PDF sans aucun texte (un scan, une photo) ne peut pas être lue comme du texte : elle doit être déclarée « non lue ». Le contrôle compte les pages sans texte des PDF fictifs et vérifie que ce nombre est celui que la sortie de la démonstration déclare.

**La commande** : `pip install pypdfium2`, puis `python3 preuves/04_pages_non_lues/pages_sans_texte.py` ; `python3 preuves/04_pages_non_lues/essais.py` montre les essais rouges.

**Résultat au 10/12/2026** : 41 pages examinées, 0 sans texte, 0 déclarée non lue : cohérent. Essais : un scan fabriqué par l'essai et non déclaré est rejeté, accepté dès qu'il est déclaré ; une page déclarée qui n'existe pas est rejetée.

**Ce qu'il ne prouve pas.** La démonstration ne contient aucune page numérisée : le contrôle n'a donc jamais vu l'application signaler une vraie page-image. Ce que fait l'application sur un dossier réel avec un scan n'est pas prouvable de l'extérieur aujourd'hui : à venir, quand une sortie publique en contiendra un. Une page scannée dont un outil retrouve le texte n'est pas « non lue ».
