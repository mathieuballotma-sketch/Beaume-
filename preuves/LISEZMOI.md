# Preuves que vous pouvez relancer vous-même

Ces essais regardent Beaume **de l'extérieur** : ce qui entre (des pièces fictives) et ce qui sort (ce que la démonstration affiche). Comme un contrôle technique : on vérifie que la voiture freine, sans ouvrir le moteur. Chaque essai est un petit programme indépendant, en Python, qui ne dépend de rien d'autre dans ce dépôt. Chacun a été vu **rouge** sur une sortie volontairement abîmée, puis **vert** sur la vraie.

Il vous faut Python 3 et, pour lire les PDF, `pip install pypdfium2` (bibliothèque ouverte, licences Apache-2.0 et BSD-3). Tout est fictif : aucune pièce ne vient d'un vrai dossier. Ce dossier `preuves/` est sous licence MIT (voir [`LICENSE`](LICENSE)).

| Ce que nous affirmons | Comment le vérifier vous-même | Résultat au 10/12/2026 | Ce que l'essai ne prouve pas |
|---|---|---|---|
| Chaque passage affiché est recopié mot pour mot, à la page annoncée de sa pièce | [`02_mot_pour_mot`](02_mot_pour_mot/LISEZMOI.md) : `python3 preuves/02_mot_pour_mot/verificateur.py` | 120 sur 120 affichés et 427 sur 427 écartés retrouvés à leur page | Que le passage soit pertinent ; que rien d'important manque ; le cas d'un dossier réel |
| Rien n'est perdu sans trace : chaque phrase lue est montrée, ou écartée avec un motif | [`03_bilan`](03_bilan/LISEZMOI.md) : `python3 preuves/03_bilan/bilan.py` | 120 + 427 = 547 phrases lues, motifs conformes au bilan | Que les 547 soient toutes les phrases des pages (le découpage ne se vérifie pas de l'extérieur) |
| Les pages sans texte (scans) sont signalées | [`04_pages_non_lues`](04_pages_non_lues/LISEZMOI.md) : `python3 preuves/04_pages_non_lues/pages_sans_texte.py` | 41 pages, 0 sans texte, 0 déclarée : cohérent | **Partiel.** La démonstration n'a aucun scan : on n'a pas vu l'application signaler une vraie page-image. À venir |
| L'analyse d'un dossier reste sur l'ordinateur | [`01_cage`](01_cage/LISEZMOI.md) : `python3 preuves/01_cage/sonde.py` (Mac) ; puis [`RIEN_NE_SORT.md`](RIEN_NE_SORT.md) pour la vérification indépendante | 6 tentatives de sortie bloquées, canal local fonctionnel | L'écran de l'application (hors cage), les mises à jour des textes de loi, l'ouverture d'un lien Légifrance ; ce n'est pas un audit par un tiers ; cet ordinateur, cet instant |
| Même dossier, même résultat | **À venir** : il faudra une application de test, relançable par un tiers, pour comparer deux sorties | — | Non prouvable de l'extérieur aujourd'hui |
| Les chiffres de réussite (par exemple 35 faits sur 44) | [`RESULTATS.md`](RESULTATS.md) : méthode et empreintes publiées | — | **Non prouvable de l'extérieur aujourd'hui** : les dossiers d'évaluation et le programme restent privés ; ce sont des mesures internes |

Ce que ces essais ne disent pas : ils ne démontrent ni la fiabilité juridique de Beaume, ni son utilité pour un avocat. Beaume est un prototype ; aucun avocat ne l'a encore utilisé.
