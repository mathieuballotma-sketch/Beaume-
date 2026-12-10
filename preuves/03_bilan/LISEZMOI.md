# 03 — Rien n'est perdu sans trace

**Ce que cet essai prouve.** Sur la sortie publiée de la démonstration, chaque phrase lue est soit montrée, soit écartée avec un motif : montrées + écartées = phrases lues annoncées, aucune n'est comptée deux fois, aucune écartée n'est sans motif, et le décompte par motif est celui du bilan annoncé.

**La commande** : `python3 preuves/03_bilan/bilan.py` ; `python3 preuves/03_bilan/essais.py` montre les essais rouges.

**Résultat au 10/12/2026** : 120 montrées + 427 écartées = 547 phrases lues annoncées ; écartées par motif : 208, 157, 39, 15, 8, comme annoncé. Essais : une phrase qui disparaît, un motif changé, un motif effacé, une phrase montrée et écartée à la fois, une phrase montrée en moins sont tous détectés.

**Ce qu'il ne prouve pas.** Il vérifie la cohérence de la sortie avec elle-même, pas que les 547 phrases sont toutes celles des pages : le découpage en phrases ne se vérifie pas de l'extérieur. Il ne dit pas si le motif donné est le bon (la recopie à la bonne page des écartées est vérifiée en 02). Les petits fragments comptés à part dans le bilan (19) ne sont pas contrôlés ici.
