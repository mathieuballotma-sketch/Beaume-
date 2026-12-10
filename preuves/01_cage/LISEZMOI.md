# 01 — L'analyse reste sur l'ordinateur : la cage réseau

**Ce que cet essai prouve.** Sur un Mac, une cage posée par le système (`sandbox-exec`) empêche un programme de sortir : six tentatives sont bloquées (joindre Internet, envoyer sans connexion, joindre l'ordinateur lui-même par le réseau, ouvrir un port, demander l'adresse d'un site, passer par le service des noms du système) et seul le canal local par fichier, celui du moteur local, fonctionne.

**La commande** (Mac, Terminal, hors de tout bac à sable) : `python3 preuves/01_cage/sonde.py` — puis `python3 preuves/01_cage/essais.py` pour voir la sonde rougir quand on affaiblit la cage.

**Résultat au 10/12/2026** : cage tenue, 6 tentatives bloquées (5 refusées par le système, 1 restée sans réponse), canal local fonctionnel. Les essais d'affaiblissement : 5 rouges attendus rouges, 2 verts attendus verts (voir ci-dessous).

**Ce que l'essai montre sur lui-même.** Les règles « entrée » et « port » se recouvrent : en retirer une seule ne change rien à ce que la cage laisse passer, les retirer toutes deux ouvre un port, et la sonde le voit.

**Ce qu'il ne prouve pas.** Il vaut pour cet ordinateur, à cet instant. Il ne couvre ni l'écran de l'application (hors cage), ni les mises à jour des textes de loi, ni l'ouverture d'un lien Légifrance, qui révèle l'article consulté. Ce n'est pas un audit par un tiers. Un outil indépendant de surveillance du réseau reste la preuve la plus solide (voir `preuves/RIEN_NE_SORT.md`).

Attention : avec un profil affaibli, la sonde tente réellement de sortir (adresse de documentation 192.0.2.1 et nom public example.org) ; aucun contenu n'est envoyé.
