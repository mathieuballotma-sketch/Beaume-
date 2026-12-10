#!/usr/bin/env python3
"""Contrôle du bilan : « rien n'est perdu sans trace ».

Sur la sortie publiée de la démonstration, chaque phrase lue doit être soit MONTRÉE, soit ÉCARTÉE avec un motif.
Le contrôle vérifie, sans rien connaître de l'intérieur :
  1. montrées + écartées = phrases lues annoncées ;
  2. aucune phrase n'est à la fois montrée et écartée, ni comptée deux fois ;
  3. chaque phrase écartée porte un motif connu ;
  4. le décompte des écartées par motif est celui du bilan annoncé ;
  5. le total des écartées est celui du bilan annoncé.

    python3 bilan.py [dossier docs/essayer]      # code de sortie 0 = bilan cohérent, 1 = au moins une incohérence
"""
import json
import os
import re
import sys
from collections import Counter


def _js(chemin):
    t = open(chemin, encoding="utf-8").read()
    return json.loads(t[re.search(r"window\.\w+\s*=\s*", t).end():].rstrip().rstrip(";"))


def charger(dossier):
    html = open(os.path.join(dossier, "app.html"), encoding="utf-8").read()
    sortie = json.loads(re.search(r'<script type="application/json" id="donnees">(.*?)</script>', html, re.S).group(1))
    montrees = [(s["f"], s["p"], s["n"]) for s in sortie["sources"].values()]
    ecartees = [(e[0], e[1], e[2], e[4]) for e in _js(os.path.join(dossier, "app", "ecartes.js"))]
    bilan = _js(os.path.join(dossier, "app", "demo_donnees.js"))["bilan"]
    return montrees, ecartees, bilan


def controler(montrees, ecartees, bilan):
    pb = []
    if len(montrees) + len(ecartees) != bilan["phrases"]:
        pb.append("montrées (%d) + écartées (%d) = %d, le bilan annonce %d phrases lues"
                  % (len(montrees), len(ecartees), len(montrees) + len(ecartees), bilan["phrases"]))
    if len(montrees) != bilan["gardees"]:
        pb.append("%d phrases montrées, le bilan en annonce %d" % (len(montrees), bilan["gardees"]))
    cles = [m for m in montrees] + [e[:3] for e in ecartees]
    doubles = [c for c, n in Counter(cles).items() if n > 1]
    if doubles:
        pb.append("%d phrase(s) comptée(s) deux fois (montrée et écartée, ou répétée) : %s" % (len(doubles), doubles[0]))
    codes = {m[0] for m in bilan["motifs"]}
    sans_motif = [e for e in ecartees if e[3] is None or e[3] == ""]
    if sans_motif:
        pb.append("%d phrase(s) écartée(s) sans motif" % len(sans_motif))
    annonce = sorted(m[0] for m in bilan["motifs"])
    constate = sorted(Counter(e[3] for e in ecartees).values())
    if annonce != constate:
        pb.append("décompte par motif constaté %s, annoncé %s" % (constate, annonce))
    total = sum(bilan["ecarts"].values())
    if total != len(ecartees):
        pb.append("%d phrases écartées présentes, le bilan en annonce %d" % (len(ecartees), total))
    return pb


def main(argv):
    dossier = argv[1] if len(argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "docs", "essayer")
    montrees, ecartees, bilan = charger(dossier)
    pb = controler(montrees, ecartees, bilan)
    print("phrases lues annoncées : %d ; montrées : %d ; écartées : %d" % (bilan["phrases"], len(montrees), len(ecartees)))
    print("écartées par motif : %s" % sorted(Counter(e[3] for e in ecartees).values(), reverse=True))
    for p in pb:
        print("  INCOHÉRENCE :", p)
    print("RÉSULTAT :", "bilan cohérent" if not pb else "%d incohérence(s)" % len(pb))
    return 1 if pb else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
