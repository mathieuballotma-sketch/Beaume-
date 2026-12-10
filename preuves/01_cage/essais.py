#!/usr/bin/env python3
"""Essais de la sonde : VERT avec le profil publié, ROUGE chaque fois qu'on AFFAIBLIT la cage (une règle retirée, ou le canal local coupé).

    python3 essais.py            # hors bac à sable, sur un Mac ; aucune donnée en jeu

Attention : avec un profil affaibli, la sonde tente réellement de sortir (une adresse réservée à la documentation, 192.0.2.1,
sur laquelle personne ne répond, et la demande d'adresse du nom public « example.org »). Aucun contenu n'est envoyé.
"""
import sonde

PUBLIE = sonde.PROFIL
R = sonde.REGLES
# Deux règles (entrée et port) interdisent chacune l'ouverture d'un port : en retirer UNE seule ne change rien à ce que la cage
# laisse passer (la sonde reste verte, à juste titre) ; en retirer les DEUX ouvre un port (la sonde rougit).
ESSAIS = [
    ("profil publié", PUBLIE, True),
    ("règle « sortie » retirée", PUBLIE.replace(R["sortie"], ""), False),
    ("règle « noms » retirée", PUBLIE.replace(R["noms"], ""), False),
    ("règles « entree » et « port » retirées toutes deux", PUBLIE.replace(R["entree"], "").replace(R["port"], ""), False),
    ("canal local coupé (tout le réseau interdit)", PUBLIE + "(deny network*)", False),
    ("règle « entree » seule retirée (redondante avec « port »)", PUBLIE.replace(R["entree"], ""), True),
    ("règle « port » seule retirée (redondante avec « entree »)", PUBLIE.replace(R["port"], ""), True),
]

echecs = 0
for nom, profil, attendu_tient in ESSAIS:
    try:
        tient, pb = sonde.lecture(sonde.lancer(profil))
    except RuntimeError as e:
        print("IMPOSSIBLE", nom, ":", e)
        echecs += 1
        continue
    bon = tient == attendu_tient
    echecs += not bon
    print("%s  %-46s attendu %s : %s" % ("VERT " if tient else "ROUGE", nom, "vert" if attendu_tient else "rouge", "conforme" if bon else "NON CONFORME"))
    if pb:
        print("        ->", ", ".join(pb))
print("RÉSULTAT :", "tous les essais sont conformes" if not echecs else "%d essai(s) non conforme(s)" % echecs)
raise SystemExit(1 if echecs else 0)
