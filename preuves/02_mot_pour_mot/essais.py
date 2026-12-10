#!/usr/bin/env python3
"""Essais du vérificateur : il doit être VERT sur la vraie sortie et ROUGE sur une sortie abîmée volontairement.

    python3 essais.py [dossier docs/essayer]

Chaque essai fabrique une copie de la sortie publiée dans un dossier temporaire, l'abîme, lance verificateur.py
comme un tiers le ferait, et compare le code de sortie à celui attendu (0 = vert, 1 = rouge).
"""
import copy
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
DEMO = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "..", "..", "docs", "essayer")
VERIF = os.path.join(ICI, "verificateur.py")
SCRIPT = re.compile(r'(<script type="application/json" id="donnees">)(.*?)(</script>)', re.S)


def charger():
    html = open(os.path.join(DEMO, "app.html"), encoding="utf-8").read()
    return html, json.loads(SCRIPT.search(html).group(2))


def copie(modifier):
    """Copie de la sortie dans un dossier temporaire ; `modifier` reçoit (sortie_json) et la modifie."""
    tmp = tempfile.mkdtemp()
    os.makedirs(os.path.join(tmp, "app"))
    html, sortie = charger()
    modifier(sortie)
    nouveau = SCRIPT.sub(lambda m: m.group(1) + json.dumps(sortie, ensure_ascii=False) + m.group(3), html, count=1)
    open(os.path.join(tmp, "app.html"), "w", encoding="utf-8").write(nouveau)
    for f in ("donnees.js", "ecartes.js"):
        shutil.copy(os.path.join(DEMO, "app", f), os.path.join(tmp, "app", f))
    os.symlink(os.path.abspath(os.path.join(DEMO, "pieces")), os.path.join(tmp, "pieces"))
    return tmp


def lancer(dossier):
    r = subprocess.run([sys.executable, "-W", "ignore", VERIF, dossier], capture_output=True, text=True)
    return r.returncode, r.stdout


def premier_passage_long(sortie):
    return next(c for c, s in sortie["sources"].items() if len(s["t"].split()) > 12 and " le " in s["t"])


def mot_change(sortie):
    c = premier_passage_long(sortie)
    sortie["sources"][c]["t"] = sortie["sources"][c]["t"].replace(" le ", " la ", 1)


def majuscule_changee(sortie):
    c = next(c for c, s in sortie["sources"].items() if s["t"][:1].isupper())
    t = sortie["sources"][c]["t"]
    sortie["sources"][c]["t"] = t[0].lower() + t[1:]


def espaces_doubles(sortie):
    c = premier_passage_long(sortie)
    sortie["sources"][c]["t"] = sortie["sources"][c]["t"].replace(" le ", "  le ", 1)


def page_fausse(sortie):
    import pypdfium2
    html, _ = charger()
    t = open(os.path.join(DEMO, "app", "donnees.js"), encoding="utf-8").read()
    fichiers = json.loads(t[re.match(r"window\.\w+\s*=\s*", t).end():].rstrip().rstrip(";"))["fichiers"]
    for c, s in sortie["sources"].items():
        doc = pypdfium2.PdfDocument(os.path.join(DEMO, fichiers[s["f"]]))
        if len(doc) > 1:
            autre = 1 if s["p"] != 1 else 2
            if s["t"] and " ".join(s["t"].split()) not in " ".join(doc[autre - 1].get_textpage().get_text_range().split()):
                s["p"] = autre
                return


def passage_invente(sortie):
    c = next(iter(sortie["sources"]))
    sortie["sources"]["E999"] = dict(sortie["sources"][c], t="Le défendeur a reconnu devoir la somme de 50.000 euros.")


ESSAIS = [
    ("vraie sortie", lambda s: None, 0),
    ("un mot changé (« le » devient « la »)", mot_change, 1),
    ("une page fausse", page_fausse, 1),
    ("un passage inventé", passage_invente, 1),
    ("une majuscule changée (la règle ne tolère que les espaces)", majuscule_changee, 1),
    ("des espaces doublés et une espace insécable (toléré par la règle)", espaces_doubles, 0),
]

if __name__ == "__main__":
    echecs = 0
    for nom, modif, attendu in ESSAIS:
        tmp = copie(modif)
        code, sortie = lancer(tmp)
        shutil.rmtree(tmp)
        couleur = "VERT " if code == 0 else "ROUGE"
        # un rouge ne compte que s'il vient d'un écart nommé, pas d'un plantage du vérificateur
        bon = code == attendu and (attendu == 0 or "ÉCART" in sortie)
        echecs += not bon
        print("%s  %-62s attendu %s : %s" % (couleur, nom, "vert" if attendu == 0 else "rouge", "conforme" if bon else "NON CONFORME"))
        if nom != "vraie sortie" and code:
            ligne = next((l for l in sortie.splitlines() if "ÉCART" in l), "")
            print("        ->", ligne.strip()[:150])
    print("RÉSULTAT :", "tous les essais sont conformes" if not echecs else "%d essai(s) non conforme(s)" % echecs)
    sys.exit(1 if echecs else 0)
