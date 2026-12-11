# Contribuer à Beaume

Beaume est un prototype, développé avec les avocats qui l'essaient. Ce dépôt publie la démonstration, les preuves et les mesures ; le
code du prototype n'y est pas publié à ce stade (voir [CHANGELOG](CHANGELOG.md)). Les contributions utiles aujourd'hui sont donc
surtout des **retours** :

- une erreur ou un passage inutile dans la démonstration : [ouvrir un signalement](../../issues/new/choose) ;
- une faille de sécurité ou de confidentialité : suivre [SECURITY.md](SECURITY.md), pas de ticket public ;
- un essai ou un relevé de `preuves/` qui ne se refait pas chez vous : le signaler avec votre système et la sortie complète.

N'envoyez jamais de dossier réel, de pièce ni de clé d'accès.

## Proposer une modification

1. Créez une branche, puis une demande de fusion décrivant **ce qui change et pourquoi**.
2. Chaque chiffre cité doit renvoyer à `preuves/RESULTATS.md` ou à un essai de `preuves/`. Pas de chiffre sans source.
3. Dites toujours ce qui n'est pas démontré. Beaume assiste l'avocat, il ne le remplace pas : ne rien écrire qui laisse croire le contraire.
4. Avant de proposer : `python3 scripts/controler_depot.py` (liens, cohérence des avancées) et, si vous touchez `preuves/`,
   `python3 preuves/02_mot_pour_mot/verificateur.py`.

## Licences

Les contenus sont sous « tous droits réservés » (voir [LICENSE](LICENSE)), sauf `preuves/` sous MIT. En proposant une modification de
`preuves/`, vous acceptez qu'elle soit publiée sous MIT.
