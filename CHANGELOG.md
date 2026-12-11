# Journal des versions publiques

## 11/12/2026 — démonstration et dépôt remis à niveau

- Démonstration : « Avant de commencer » puis « Ce qui a changé » s'affichent aussi quand la page est ouverte depuis un dossier (copie de secours des avancées, `scripts/synchroniser_avancees.py`).
- La page d'accueil du site mène d'abord à « Essayer Beaume » ; l'ancienne démonstration `demo/` porte un bandeau « prototype » et renvoie vers l'avertissement.
- Ajouts : `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, modèles de signalement et de demande de fusion, contrôle `scripts/controler_depot.py`.
- Retrait de `README.en.md` : le dépôt est en français.

## 10/12/2026 — essais relançables, corrections

- **Quatre essais indépendants sont publiés dans [`preuves/`](preuves/LISEZMOI.md)**. Chacun se relance seul, sur des pièces fictives, et a été vu échouer sur une sortie volontairement abîmée avant de réussir sur la vraie :
  - [`01_cage`](preuves/01_cage/LISEZMOI.md) : six tentatives de sortie du réseau bloquées sur un Mac, le canal local passe ; deux règles de la cage se recouvrent, l'essai le dit ;
  - [`02_mot_pour_mot`](preuves/02_mot_pour_mot/LISEZMOI.md) : sur la démonstration « Essayer Beaume », 120 passages affichés sur 120 et 427 passages écartés sur 427 retrouvés à l'identique à la page annoncée (seuls les espaces sont normalisés) ;
  - [`03_bilan`](preuves/03_bilan/LISEZMOI.md) : 120 passages affichés + 427 écartés = 547 phrases lues annoncées, aucune en double, chaque écartée avec un motif ;
  - [`04_pages_non_lues`](preuves/04_pages_non_lues/LISEZMOI.md) : aucune page sans texte dans les 41 pages de la démonstration, cohérent avec zéro page non lue déclarée. **Partiel** : la démonstration n'a aucune page numérisée, le signalement d'une vraie page-image n'est pas encore prouvé de l'extérieur.
- **Ce que ces essais ne prouvent pas** : la pertinence juridique des passages, le comportement sur un dossier réel, ni les chiffres de réussite (mesures internes, non relançables de l'extérieur).
- **Correction** : le chiffre de « 144 passages » affiché pour la démonstration (README, relevés) concernait un autre dossier fictif (L1) et n'était pas vérifiable ici ; il est remplacé par les chiffres de la démonstration actuelle : 120 affichés, 427 écartés. L'essai sur ses propres dossiers n'est plus proposé.
- **Licence** : le dossier `preuves/` est sous licence MIT ; le reste du dépôt reste « tous droits réservés ».

## Décembre 2026 — vitrine de preuves

- **Le dépôt montre désormais des preuves de résultat.** Il contient :
  - les [résultats mesurés et datés](preuves/RESULTATS.md), avec les empreintes des listes de faits scellées ;
  - le contrôle [« rien ne sort »](preuves/RIEN_NE_SORT.md) ;
  - une [démonstration](docs/demo/) qui rejoue une vraie sortie de Beaume sur un dossier fictif.
- **Le programme n'est plus présenté dans l'arborescence.**
  - Le code d'octobre et de novembre 2026 reste dans l'historique du dépôt, sous le repère `archive-octobre-2026`, et sous
    licence AGPL-3.0.
  - Le contenu publié à partir de décembre 2026 est sous « tous droits réservés » (sauf `preuves/`, voir ci-dessus).

## Octobre et novembre 2026 — prototype publié

Ces versions sont consultables dans l'historique du dépôt (repère `archive-octobre-2026`) :

- le prototype ;
- ses tests ;
- ses expériences ;
- le relevé de mesures du 29 novembre 2026.
