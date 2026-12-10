#!/usr/bin/env python3
"""Vérificateur indépendant : chaque passage affiché figure-t-il, mot pour mot, à la page annoncée de sa pièce ?

Il ne regarde que deux choses : la sortie publiée de la démonstration et les PDF fictifs publiés.
Python standard + pypdfium2 (https://pypi.org/project/pypdfium2/, licences Apache-2.0 et BSD-3) pour lire le texte des PDF.

    python3 verificateur.py [dossier docs/essayer]      # code de sortie 0 = tout est retrouvé, 1 = au moins un écart

RÈGLE DE NORMALISATION (la seule) : dans le passage comme dans la page, toute suite d'espaces, de retours à la ligne
ou d'espaces insécables est remplacée par une seule espace. Rien d'autre : ni majuscules, ni accents, ni ponctuation,
ni césures. Un mot changé ou une page fausse est donc un écart.
"""
import json
import os
import re
import sys


def normaliser(texte):
    return " ".join(texte.split())


def _js(chemin):
    t = open(chemin, encoding="utf-8").read()
    return json.loads(t[re.match(r"window\.\w+\s*=\s*", t).end():].rstrip().rstrip(";"))


def charger(dossier):
    html = open(os.path.join(dossier, "app.html"), encoding="utf-8").read()
    sortie = json.loads(re.search(r'<script type="application/json" id="donnees">(.*?)</script>', html, re.S).group(1))
    fichiers = _js(os.path.join(dossier, "app", "donnees.js"))["fichiers"]
    ecartes = _js(os.path.join(dossier, "app", "ecartes.js"))
    montres = [(s["f"], s["p"], s["t"], "montré") for s in sortie["sources"].values()]
    ecartes = [(e[0], e[1], e[3], "écarté") for e in ecartes]
    return montres + ecartes, fichiers


def verifier(passages, fichiers, dossier):
    import pypdfium2
    ouverts, ecarts = {}, []
    for fichier, page, texte, genre in passages:
        chemin = fichiers.get(fichier)
        if not chemin or not os.path.exists(os.path.join(dossier, chemin)):
            ecarts.append((genre, fichier, page, "pièce introuvable", texte[:60]))
            continue
        doc = ouverts.setdefault(chemin, pypdfium2.PdfDocument(os.path.join(dossier, chemin)))
        if not 1 <= page <= len(doc):
            ecarts.append((genre, fichier, page, "page inexistante", texte[:60]))
        elif normaliser(texte) not in normaliser(doc[page - 1].get_textpage().get_text_range()):
            ecarts.append((genre, fichier, page, "absent de cette page", texte[:60]))
    return ecarts


def main(argv):
    dossier = argv[1] if len(argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "essayer")
    passages, fichiers = charger(dossier)
    ecarts = verifier(passages, fichiers, dossier)
    for genre in ("montré", "écarté"):
        total = sum(1 for p in passages if p[3] == genre)
        mauvais = sum(1 for e in ecarts if e[0] == genre)
        print("passages %ss : %d sur %d retrouvés à la page annoncée" % (genre, total - mauvais, total))
    for e in ecarts:
        print("  ÉCART (%s) %s, page %s : %s : « %s… »" % e)
    print("RÉSULTAT :", "tout est retrouvé" if not ecarts else "%d écart(s)" % len(ecarts))
    return 1 if ecarts else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
