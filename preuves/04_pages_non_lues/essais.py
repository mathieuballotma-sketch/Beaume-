#!/usr/bin/env python3
"""Essais : VERT sur les PDF fictifs de la démonstration, ROUGE sur un PDF « scan » fabriqué puis non déclaré, VERT quand il est déclaré.

    python3 essais.py [dossier docs/essayer]
Le PDF « scan » est fabriqué ici même, octet par octet : une page qui ne contient qu'une image, sans aucun texte.
Rien n'est ajouté au dépôt.
"""
import os
import shutil
import subprocess
import sys
import tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
DEMO = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, "..", "..", "docs", "essayer")
VERIF = os.path.join(ICI, "pages_sans_texte.py")


def lancer(*args):
    r = subprocess.run([sys.executable, "-W", "ignore", VERIF, "--demo", DEMO, *args], capture_output=True, text=True)
    return r.returncode, r.stdout


def pdf_image_seule():
    """Un PDF d'une page qui ne contient qu'une image grise (comme un scan) et aucun texte, écrit à la main."""
    larg, haut = 120, 160
    image = bytes((x * 255 // larg + y) % 256 for y in range(haut) for x in range(larg))
    objets = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 240 320] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /XObject /Subtype /Image /Width %d /Height %d /ColorSpace /DeviceGray /BitsPerComponent 8 /Length %d >>\nstream\n" % (larg, haut, len(image)) + image + b"\nendstream",
        b"<< /Length 31 >>\nstream\nq 240 0 0 320 0 0 cm /Im0 Do Q\nendstream",
    ]
    sortie, positions = b"%PDF-1.4\n", []
    for i, o in enumerate(objets, 1):
        positions.append(len(sortie))
        sortie += b"%d 0 obj\n" % i + o + b"\nendobj\n"
    xref = len(sortie)
    sortie += b"xref\n0 %d\n0000000000 65535 f \n" % (len(objets) + 1)
    for p in positions:
        sortie += b"%010d 00000 n \n" % p
    sortie += b"trailer\n<< /Size %d /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n" % (len(objets) + 1, xref)
    return sortie


def dossier_avec_un_scan():
    tmp = tempfile.mkdtemp()
    shutil.copy(os.path.join(DEMO, "pieces", "piece-01.pdf"), tmp)
    with open(os.path.join(tmp, "scan_fabrique.pdf"), "wb") as f:
        f.write(pdf_image_seule())
    return tmp


if __name__ == "__main__":
    tmp = dossier_avec_un_scan()
    essais = [
        ("PDF fictifs de la démonstration, nombre déclaré par la démonstration", [], 0, None),
        ("un scan est ajouté, la sortie n'en déclare aucun", [tmp], 1, "ÉCART"),
        ("le même scan, déclaré non lu", [tmp, "--declarees", "1"], 0, None),
        ("rien n'est ajouté, mais la sortie déclare une page non lue qui n'existe pas", ["--declarees", "1"], 1, "ÉCART"),
    ]
    echecs = 0
    for nom, args, attendu, motif in essais:
        code, sortie = lancer(*args)
        bon = code == attendu and (motif is None or motif in sortie)
        echecs += not bon
        print("%s  %-76s attendu %s : %s" % ("VERT " if code == 0 else "ROUGE", nom, "vert" if attendu == 0 else "rouge", "conforme" if bon else "NON CONFORME"))
        if attendu:
            print("        ->", next((l.strip() for l in sortie.splitlines() if "ÉCART" in l), ""))
    shutil.rmtree(tmp)
    print("RÉSULTAT :", "tous les essais sont conformes" if not echecs else "%d essai(s) non conforme(s)" % echecs)
    sys.exit(1 if echecs else 0)
