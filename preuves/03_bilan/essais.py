#!/usr/bin/env python3
"""Essais du contrôle du bilan : VERT sur la vraie sortie, ROUGE sur une sortie abîmée volontairement.

    python3 essais.py [dossier docs/essayer]
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
DEMO = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "..", "..", "docs", "essayer")
SCRIPT = re.compile(r'(<script type="application/json" id="donnees">)(.*?)(</script>)', re.S)


def lire_js(chemin):
    t = open(chemin, encoding="utf-8").read()
    m = re.search(r"window\.\w+\s*=\s*", t)
    return t[:m.end()], json.loads(t[m.end():].rstrip().rstrip(";"))


def copie(modifier):
    tmp = tempfile.mkdtemp()
    os.makedirs(os.path.join(tmp, "app"))
    html = open(os.path.join(DEMO, "app.html"), encoding="utf-8").read()
    sortie = json.loads(SCRIPT.search(html).group(2))
    entete, ecartees = lire_js(os.path.join(DEMO, "app", "ecartes.js"))
    modifier(sortie, ecartees)
    open(os.path.join(tmp, "app.html"), "w", encoding="utf-8").write(
        SCRIPT.sub(lambda m: m.group(1) + json.dumps(sortie, ensure_ascii=False) + m.group(3), html, count=1))
    open(os.path.join(tmp, "app", "ecartes.js"), "w", encoding="utf-8").write(entete + json.dumps(ecartees, ensure_ascii=False) + ";")
    shutil.copy(os.path.join(DEMO, "app", "demo_donnees.js"), os.path.join(tmp, "app", "demo_donnees.js"))
    return tmp


def retire_un_ecarte(sortie, ecartees):
    ecartees.pop(100)


def motif_change(sortie, ecartees):
    i = next(i for i, e in enumerate(ecartees) if e[4] == 4)
    ecartees[i][4] = 2


def motif_efface(sortie, ecartees):
    ecartees[5][4] = None


def phrase_en_double(sortie, ecartees):
    s = next(iter(sortie["sources"].values()))
    ecartees[7] = [s["f"], s["p"], s["n"], s["t"], ecartees[7][4]]


def phrase_montree_en_moins(sortie, ecartees):
    del sortie["sources"][next(iter(sortie["sources"]))]


ESSAIS = [
    ("vraie sortie", lambda s, e: None, 0),
    ("une phrase écartée disparaît", retire_un_ecarte, 1),
    ("le motif d'une phrase écartée est changé", motif_change, 1),
    ("une phrase écartée perd son motif", motif_efface, 1),
    ("une phrase est à la fois montrée et écartée", phrase_en_double, 1),
    ("une phrase montrée disparaît", phrase_montree_en_moins, 1),
]

if __name__ == "__main__":
    echecs = 0
    for nom, modif, attendu in ESSAIS:
        tmp = copie(modif)
        r = subprocess.run([sys.executable, os.path.join(ICI, "bilan.py"), tmp], capture_output=True, text=True)
        shutil.rmtree(tmp)
        # un rouge ne compte que s'il vient d'une incohérence nommée, pas d'un plantage du contrôle
        bon = r.returncode == attendu and (attendu == 0 or "INCOHÉRENCE" in r.stdout) and "Traceback" not in r.stderr
        echecs += not bon
        print("%s  %-48s attendu %s : %s" % ("VERT " if r.returncode == 0 else "ROUGE", nom, "vert" if attendu == 0 else "rouge",
                                              "conforme" if bon else "NON CONFORME"))
        for l in r.stdout.splitlines():
            if "INCOHÉRENCE" in l and attendu:
                print("       ", l.strip()[:150])
    print("RÉSULTAT :", "tous les essais sont conformes" if not echecs else "%d essai(s) non conforme(s)" % echecs)
    sys.exit(1 if echecs else 0)
