#!/usr/bin/env python3
"""Contrôle : aucune page numérisée (sans texte lisible) n'est passée sous silence.

Pour chaque PDF d'un dossier, on repère les pages qui n'ont AUCUN texte extractible (une photo ou un scan de page).
Ces pages-là ne peuvent pas être lues comme du texte : la sortie doit donc les déclarer « non lues ».
Le contrôle compare le nombre de pages sans texte trouvées au nombre de pages non lues DÉCLARÉ.

    python3 pages_sans_texte.py [dossier de PDF] [--demo docs/essayer] [--declarees N]
    # sans argument : les PDF fictifs de la démonstration, et le nombre déclaré par la sortie de la démonstration
    # code de sortie 0 = trouvées = déclarées, 1 = écart (page sans texte non déclarée, ou déclarée sans exister)

Python standard + pypdfium2 (https://pypi.org/project/pypdfium2/, licences Apache-2.0 et BSD-3) pour lire les PDF.
"""
import glob
import json
import os
import re
import sys


def declarees_par_la_demo(demo):
    html = open(os.path.join(demo, "app.html"), encoding="utf-8").read()
    sortie = json.loads(re.search(r'<script type="application/json" id="donnees">(.*?)</script>', html, re.S).group(1))
    return sortie["manques"]["pages_non_lues"]


def pages_sans_texte(dossier):
    import pypdfium2
    trouvees, total = [], 0
    for chemin in sorted(glob.glob(os.path.join(dossier, "*.pdf"))):
        doc = pypdfium2.PdfDocument(chemin)
        for i, page in enumerate(doc):
            total += 1
            if not page.get_textpage().get_text_range().strip():
                trouvees.append((os.path.basename(chemin), i + 1))
    return trouvees, total


def main(argv):
    import argparse
    ici = os.path.dirname(os.path.abspath(__file__))
    ap = argparse.ArgumentParser()
    ap.add_argument("dossier", nargs="?", help="dossier de PDF (défaut : les PDF fictifs de la démonstration)")
    ap.add_argument("--demo", default=os.path.join(ici, "..", "..", "docs", "essayer"), help="dossier docs/essayer")
    ap.add_argument("--declarees", type=int, help="nombre de pages non lues déclarées (défaut : celui de la démonstration)")
    a = ap.parse_args(argv[1:])
    dossier = a.dossier or os.path.join(a.demo, "pieces")
    declarees = a.declarees if a.declarees is not None else declarees_par_la_demo(a.demo)
    trouvees, total = pages_sans_texte(dossier)
    print("%d pages examinées ; %d sans aucun texte ; %d déclarée(s) non lue(s)" % (total, len(trouvees), declarees))
    for f, p in trouvees:
        print("  page sans texte : %s, page %d" % (f, p))
    if len(trouvees) != declarees:
        print("  ÉCART : %d page(s) sans texte, %d déclarée(s)" % (len(trouvees), declarees))
        print("RÉSULTAT : écart")
        return 1
    print("RÉSULTAT : pages sans texte = pages déclarées non lues")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
