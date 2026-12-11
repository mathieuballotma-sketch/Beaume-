#!/usr/bin/env python3
"""Regénère docs/essayer/app/avancees_secours.js à partir de docs/essayer/avancees.json.
Avec --verifier, ne modifie rien et échoue si les deux fichiers ne correspondent plus."""
import json, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent / "docs" / "essayer"
source = json.loads((RACINE / "avancees.json").read_text(encoding="utf-8"))
cible = RACINE / "app" / "avancees_secours.js"
texte = ('"use strict";\n// Copie de ../avancees.json, utilisée quand le navigateur refuse de charger le JSON (page ouverte depuis un dossier, hors site).\n'
         '// À régénérer avec : python3 scripts/synchroniser_avancees.py\n'
         'window.AVANCEES_SECOURS = ' + json.dumps(source, ensure_ascii=False, indent=2) + ';\n')
if "--verifier" in sys.argv:
    if cible.read_text(encoding="utf-8") != texte:
        sys.exit("avancees_secours.js n'est plus à jour : lancer python3 scripts/synchroniser_avancees.py")
    print("avancees_secours.js à jour")
else:
    cible.write_text(texte, encoding="utf-8"); print("écrit", cible)
