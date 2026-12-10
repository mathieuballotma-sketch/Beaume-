# 02 — Chaque passage est recopié mot pour mot, à la bonne page

**Ce que cet essai prouve.** Sur la sortie publiée de la démonstration (dossier fictif), chaque passage affiché, et chaque passage écarté, figure à l'identique dans la page annoncée du PDF fictif publié.

**La commande** : `pip install pypdfium2` (lecteur de PDF ouvert, licences Apache-2.0 et BSD-3), puis `python3 preuves/02_mot_pour_mot/verificateur.py` ; `python3 preuves/02_mot_pour_mot/essais.py` montre les essais rouges.

**Résultat au 10/12/2026** : 120 passages affichés sur 120 et 427 passages écartés sur 427 retrouvés à leur page. Essais : un mot changé, une page fausse, un passage inventé et une majuscule changée sont rejetés ; des espaces doublés sont tolérés.

**Règle de comparaison (la seule).** Dans le passage comme dans la page, toute suite d'espaces, de retours à la ligne ou d'espaces insécables compte pour une seule espace. Rien d'autre n'est ignoré : ni majuscules, ni accents, ni ponctuation, ni césures.

**Ce qu'il ne prouve pas.** Il prouve que le texte est dans la page, pas que le passage est pertinent, ni que rien d'important n'a été oublié. Il porte sur un dossier fictif et sa sortie figée, pas sur un dossier réel. L'ancienne démonstration (dossier fictif L1) n'est pas couverte : seuls 12 passages et 11 pages en images y sont publiés, sans les PDF.
