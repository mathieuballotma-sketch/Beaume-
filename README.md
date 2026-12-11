# Beaume

**Beaume lit le dossier de votre client sur votre ordinateur et vous montre chaque fait recopié mot pour mot, avec sa pièce et sa page.
Rien n'est inventé, et l'analyse du dossier reste sur l'ordinateur.**

<p align="center">
  <img src="docs/images/demo.png" alt="Démonstration de Beaume sur un dossier fictif : à gauche les passages recopiés des pièces, à droite la page de la pièce avec le passage surligné" width="900">
</p>

<p align="center">
  <a href="https://mathieuballotma-sketch.github.io/Beaume-/essayer/"><b>Essayer Beaume : une visite de 5 minutes</b></a> ·
  <a href="preuves/RESULTATS.md">Résultats mesurés</a> ·
  <a href="#comment-cest-prouvé">Comment c'est prouvé</a> ·
  <a href="#contact">Avocat pilote</a>
</p>

> Beaume est un prototype. Aucun avocat ne l'a encore utilisé. Les chiffres ci-dessous sont des mesures internes, faites sur des
> dossiers entièrement fictifs.

## Essayer Beaume : une visite de 5 minutes

**[Ouvrir « Essayer Beaume »](https://mathieuballotma-sketch.github.io/Beaume-/essayer/)** : la première lecture d'un dossier fictif de
licenciement (23 pièces, deux jeux de conclusions, 41 pages), faite par Beaume sur un Mac, sans connexion. Ses réponses sont rejouées
dans votre navigateur. Les passages affichés sont ceux qu'il a retenus, sans retouche, défauts compris.

- Une visite guidée en six étapes, qui se quitte à tout moment, ou une exploration libre.
- La lecture suit le plan d'une note de synthèse. Chaque passage renvoie à sa pièce et à sa page ; la pièce s'ouvre à la bonne page,
  le passage surligné.
- La page dit ce qui a été écarté et pourquoi, et ce que Beaume ne fait pas encore bien.
- Rien à installer et rien à déposer pour cet essai : le dossier est fictif.

La page est aussi dans [`docs/essayer/`](docs/essayer/).

## Pour en savoir plus

Vous lisez cette page sur GitHub, une plateforme publique où des millions de projets informatiques sont présentés et documentés,
utilisée par les développeurs du monde entier. Beaume y a sa page : celle-ci. On y trouve, pour ceux qui le souhaitent, la
présentation du projet, les résultats mesurés et leurs limites, la méthode de preuve, le contrôle des connexions pendant l'analyse et la
démonstration. Où cliquer :

- cette page d'accueil se lit comme un document (on l'appelle le « README ») ;
- le dossier [`preuves`](preuves/) contient les résultats ;
- [« Essayer Beaume »](https://mathieuballotma-sketch.github.io/Beaume-/essayer/) ouvre la démonstration.

Tout cela est facultatif : la visite de 5 minutes suffit pour se faire une idée.

## Le problème

Un dossier contentieux compte souvent plusieurs dizaines de pièces et une centaine de pages : contrats, courriels, attestations,
bulletins de paie, décisions. Les lire, repérer les faits utiles et retrouver la page qui les prouve prend des heures.
Les assistants d'intelligence artificielle courants vont plus vite, mais ils reformulent, ils peuvent inventer, et la plupart
demandent d'envoyer le dossier sur des serveurs extérieurs.

## Ce que fait Beaume

- Il lit toutes les pièces du dossier (PDF, Word, courriels), page par page, sur l'ordinateur de l'avocat.
- Il présente les passages utiles **recopiés tels quels**, chacun avec sa pièce et sa page.
- Un clic ouvre la page de la pièce, le passage surligné.
- Il dit ce qu'il n'a pas lu et ce qui reste à vérifier : le sens, les négations.
- L'avocat vérifie et décide. Beaume est une aide à la lecture, pas un avis juridique.

## Pourquoi c'est différent

| Principe | En pratique |
|---|---|
| **Local** | L'analyse se fait sur l'ordinateur, dans un espace fermé au réseau. Aucun mot du dossier n'est envoyé. |
| **Rien d'inventé** | Beaume ne rédige pas les faits : il les recopie. Sur le dossier de la démonstration « Essayer Beaume », les 120 passages affichés et les 427 passages écartés sont tous retrouvés mot pour mot, à la page annoncée, par un [vérificateur que chacun peut relancer](preuves/02_mot_pour_mot/LISEZMOI.md). |
| **Vérifiable en un geste** | Chaque passage renvoie à sa pièce et à sa page. L'avocat contrôle la source au lieu de faire confiance. |
| **Franc sur ses limites** | Il signale ce qu'il n'a pas lu et n'annonce jamais un résultat « complet ». |

## Résultats mesurés

Combien de **faits clés** d'un dossier (ceux qu'un avocat doit retrouver) Beaume met sous les yeux, avec leur pièce.
Intervalles de confiance à 95 % entre crochets.

| Dossier fictif | Taille | Rôle | Version du 2 décembre 2026 | Version du 4 décembre 2026 |
|---|---|---|---|---|
| L1 | 41 pièces, 88 pages | réglage | 32 / 44 (73 %) | **35 / 44 (80 %)** [65 ; 89] |
| L3 | 35 pièces, 94 pages | réglage | 21 / 67 (31 %) | **24 / 67 (36 %)** [25 ; 48] |
| L2 | 33 pièces, 89 pages | validation | 31 / 78 (40 %) | **36 / 78 (46 %)** [36 ; 57] ¹ |

¹ L2 a été mesuré le 3 décembre avec l'avant-dernière version, pas encore avec celle du 4 décembre.

- **Aucun fait perdu** : chaque fait trouvé par la version du 2 décembre l'est encore par la suivante, sur les trois dossiers.
- **Un gain régulier mais pas encore démontré** : 3 à 5 faits de plus sur chaque dossier, mais les intervalles se recouvrent.
- **Points faibles**, chiffrés dans [RESULTATS](preuves/RESULTATS.md) :
  - faits sans date ni montant : 2 sur 16 sur L3 ;
  - lignes de tableau : 3 sur 12 sur L3 ;
  - désaccords entre pièces restitués en entier : 0 sur 10 sur L1, 0 sur 15 sur L3.
- **Durée** : environ une minute pour un dossier de 90 pages, sur un ordinateur portable récent. C'est une indication, pas une mesure
  au protocole.

## Comment c'est prouvé

1. **Des dossiers 100 % fictifs**, fabriqués pour l'épreuve : contrats, courriels, attestations, tableaux, décisions.
2. **La réponse est écrite avant.** Une séance de travail séparée écrit la liste des faits clés de chaque dossier. Elle la scelle
   par son empreinte SHA-256 **avant** le premier passage de Beaume. Les empreintes sont [publiées](preuves/RESULTATS.md#empreintes).
3. **Le critère est écrit avant.** Chaque essai est inscrit au registre avant la mesure : ce qui est attendu et ce qui le
   réfuterait. Chaque inscription contient l'empreinte de la précédente : le passé ne peut pas être réécrit sans que cela se voie.
4. **Un vérificateur indépendant** compare ce que Beaume affiche à la liste scellée. Il ne rend que des nombres.
5. **Rien ne sort pendant l'analyse** : un contrôle décrit dans [RIEN_NE_SORT](preuves/RIEN_NE_SORT.md), que chacun peut compléter avec ses propres
   outils de surveillance du réseau.
6. **Des essais que vous pouvez relancer vous-même**, sur des pièces fictives, sans rien connaître de l'intérieur de Beaume : [`preuves/`](preuves/LISEZMOI.md). Chacun est vu échouer sur une sortie abîmée volontairement, puis réussir sur la vraie. Ils ne prouvent ni la pertinence juridique, ni le comportement sur un dossier réel.

Ce que ces preuves ne disent pas encore :

- La liste des faits clés a été écrite par une autre session d'intelligence artificielle, pas par un avocat. D'où la mention
  « mesure interne ».
- L1 et L3 ont servi au réglage. Seul L2 sert de contrôle.
- Le programme et les dossiers d'évaluation restent privés : personne d'extérieur ne peut refaire ces mesures.

## Autres démonstrations

- **[Essayer Beaume : une visite de 5 minutes](https://mathieuballotma-sketch.github.io/Beaume-/essayer/)** : voir plus haut.
- **[La démonstration en ligne](https://mathieuballotma-sketch.github.io/Beaume-/demo/)** montre l'écran de Beaume lui-même, figé
  sur une vraie analyse du dossier fictif L1. Un clic ouvre le passage, puis la page de la pièce, le passage surligné.
  Rien à installer. La même page est dans [`docs/demo/`](docs/demo/).
- **Un extrait lisible ici** : [`demo/`](demo/README.md). Une vidéo tournée sur un ordinateur hors réseau viendra s'y ajouter.
- **Vous êtes avocat ?** Devenez avocat pilote : voir [Contact](#contact).

Le programme n'est pas distribué à ce stade.

## Feuille de route

- **Fait (décembre 2026)** :
  - lecture de tout le dossier ;
  - passages recopiés avec leur pièce et leur page ;
  - page de la pièce ouverte en un clic ;
  - contrôle des connexions pendant l'analyse ;
  - preuves scellées.
- **En cours** : les faits sans date ni montant, les lignes de tableau, les désaccords entre pièces.
- **Ensuite** :
  - un dossier d'évaluation jamais vu, avec des faits clés écrits par des avocats ;
  - les premiers essais avec des avocats pilotes ;
  - les textes de loi à examiner, dans leur version à la date des faits, avec un lien vers Légifrance ;
  - une version pour Windows.

## Contact

Avocat pilote, question sur les preuves, remarque sur la démonstration :
**[mathieu.ballotma@gmail.com](mailto:mathieu.ballotma@gmail.com?subject=Beaume)**.

Merci de n'envoyer aucun dossier réel. Pour contribuer : [CONTRIBUTING](CONTRIBUTING.md), [code de conduite](CODE_OF_CONDUCT.md), [sécurité](SECURITY.md).

## Licence

Contenu publié à partir de décembre 2026 : tous droits réservés (voir [LICENSE](LICENSE)), sauf le dossier [`preuves/`](preuves/), sous licence MIT (voir [`preuves/LICENSE`](preuves/LICENSE)). Les versions publiées jusqu'au
29 novembre 2026 restent sous licence AGPL-3.0, dans l'historique du dépôt (repère `archive-octobre-2026`).
