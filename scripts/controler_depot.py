#!/usr/bin/env python3
"""Contrôle du dépôt : liens relatifs des fichiers Markdown, avancées de secours à jour, fichiers attendus."""
import re, subprocess, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
erreurs = []

for f in subprocess.check_output(["git", "ls-files", "*.md"], cwd=RACINE, text=True).split():
    for m in re.finditer(r"\]\(([^)#\s]+)(#[^)]*)?\)", (RACINE / f).read_text(encoding="utf-8")):
        u = m.group(1)
        if u.startswith(("http", "mailto", "../../issues")):
            continue
        if not (RACINE / f).parent.joinpath(u).exists():
            erreurs.append(f"lien cassé dans {f} : {u}")

r = subprocess.run([sys.executable, str(RACINE / "scripts" / "synchroniser_avancees.py"), "--verifier"], capture_output=True, text=True)
if r.returncode:
    erreurs.append(r.stderr.strip() or r.stdout.strip())

for attendu in ["README.md", "LICENSE", "SECURITY.md", "CONTRIBUTING.md", "CODE_OF_CONDUCT.md", "CHANGELOG.md", "docs/index.html", "docs/essayer/index.html"]:
    if not (RACINE / attendu).exists():
        erreurs.append(f"fichier absent : {attendu}")

if erreurs:
    sys.exit("\n".join(erreurs))
print("dépôt cohérent")
