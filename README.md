<h1 align="center">Beaume</h1>

<p align="center">
  <b>Un assistant de travail local pour l’avocat.</b><br>
  Il lit un dossier, en écrit une première lecture, et montre la preuve de chaque phrase.
</p>

<p align="center">
  <a href="https://github.com/mathieuballotma-sketch/Beaume-/actions/workflows/tests.yml"><img src="https://github.com/mathieuballotma-sketch/Beaume-/actions/workflows/tests.yml/badge.svg" alt="Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-AGPL--3.0-blue" alt="Licence AGPL-3.0"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/lang-English-lightgrey" alt="English overview"></a>
</p>

<p align="center">
  <img src="docs/images/releve-2026-11-29/lecture_et_preuve.png" alt="Une phrase de la lecture et la page de la pièce d'où elle vient, passage surligné" width="920">
</p>

> **Prototype en recherche.** Beaume assiste l’avocat ; il ne le remplace pas. L’avocat conserve l’analyse juridique, vérifie les faits, les sources, la pertinence et l’applicabilité des textes, puis prend les décisions. Ce dépôt contient un prototype et des expériences, **pas une application validée pour les dossiers de clients**.

## En bref

| Principe | Ce que cela veut dire |
| --- | --- |
| **Local** | Le dossier est lu sur l’ordinateur de l’avocat. Pendant l’analyse, l’accès au réseau est fermé par le système. |
| **Tracé** | Chaque phrase renvoie à son passage, puis à la page de la pièce. Une phrase sans preuve est écartée. |
| **Vérifiable** | L’avocat valide, corrige ou retire chaque phrase, et retrouve à la fin un document mis en page. |
| **Mesuré** | Les résultats sont publiés avec leurs conditions, leurs limites et leurs échecs. |

## Comment ça marche

![Le parcours d’un dossier : lire, trier, rédiger, contrôler, montrer, décider](docs/images/fonctionnement/parcours.svg)

**Le programme encadre le modèle.** Le modèle de langue n’écrit que des phrases courtes, à partir de passages que le programme lui donne. Le programme lit, trie, contrôle et montre. L’avocat décide.

Les blocs, ce qui circule entre eux et qui décide de quoi : **[Comment Beaume fonctionne](docs/FONCTIONNEMENT.md)**.

## Ce qui est mesuré

| Mesuré le 29 novembre 2026, sur dossier fictif et décisions publiques | Résultat |
| --- | --- |
| Passages cités retrouvés mot pour mot dans les pièces (dossier de 100 pages) | 200 sur 200 |
| Faits clés d’une grille établie à l’avance, présents dans la lecture | 30 sur 41 |
| Désaccords entre pièces restitués | 6 sur 12 |
| Retrouver un article visé par la Cour de cassation (300 décisions publiques), seuil fixé à 60 % | **non atteint** : 7 % à 49 % selon la méthode |
| Tentatives de sortie vers le réseau depuis l’analyse d’un dossier | 4 sur 4 refusées par le système |

Conditions, méthode et limites : **[relevé de mesures du 29 novembre 2026](docs/RELEVE_2026-11-29.md)**. Ces mesures portent sur des données fictives ou publiques ; elles ne démontrent pas une fiabilité juridique.

## Ce que contient ce dépôt

Deux choses à ne pas confondre :

- **Le prototype de travail**, montré ci-dessus. Son fonctionnement et ses mesures sont publiés ici ; son code ne l’est pas à ce stade.
- **Le code publié**, plus ancien : un parcours d’analyse et des expériences, avec leurs tests.

| Dossier | Contenu |
| --- | --- |
| [`docs/`](docs/README.md) | La documentation : fonctionnement, mesures, état du projet, démarrage |
| [`beaume/`](docs/ARCHITECTURE.md) | Le parcours publié : lecture de PDF, sélection de passages, recherche d'articles, rapport |
| [`laboratoire/`](laboratoire/README.md) | Des expériences séparées du parcours publié, chacune avec ses conditions et ses limites |
| `scripts/` | La démonstration hors ligne, la préparation du corpus officiel, les bancs d'essai |
| `tests/` | Les tests automatisés du code publié |
| `data/` | Des scénarios fictifs pour la démonstration et les tests |

### Le code publié

Le parcours principal publié sait extraire le texte de PDF textuels, découper et sélectionner des passages, rechercher des articles candidats dans un corpus local et appeler un modèle local via Ollama. Les références sélectionnées sont reconstruites à partir du corpus ; le programme contrôle notamment l’existence de l’article et de sa version à la date de référence, puis produit un rapport Markdown. Ces contrôles dépendent du corpus disponible : ils ne prouvent pas que l’article est pertinent ou applicable au dossier. La démonstration ci-dessous utilise une réponse fixe et des données fictives.

Le [laboratoire](laboratoire/README.md) contient des expériences distinctes du parcours principal : un prototype d’orchestration et d’OCR Apple, un adaptateur de génération utilisant `llama.cpp`, et des [sources Swift expérimentales](laboratoire/inference_swift_experimentale/README.md) pour certaines opérations d’inférence, dont un parcours pour une configuration spécifique de Qwen2. Ces dernières ne forment pas un moteur prêt à l’emploi et ne fournissent pas ici de génération complète reproductible. Les conditions et limites figurent dans chaque dossier.

## Essayer la démonstration

Python 3.11 ou plus récent est nécessaire ; Python 3.12 est recommandé. L’installation des dépendances nécessite une connexion. Une fois installées, la démonstration s’exécute sans réseau, sans modèle et sans corpus externe.

```sh
git clone https://github.com/mathieuballotma-sketch/Beaume-.git
cd Beaume-
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -e '.[dev,corpus]'
python scripts/demo_hors_ligne.py
```

Le rapport est créé dans `data/out/demo_hors_ligne.md`. Pour un essai avec modèle, corpus et PDF textuels, voir le [guide de démarrage](docs/DEMARRAGE.md). Les poids des modèles et les corpus juridiques ne sont pas inclus.

Extrait de la démonstration, entièrement fictive :

```text
Contexte : DEMONSTRATION FICTIVE : dommage à un vélo fictif.
Articles candidats (existence et version vérifiées dans le corpus ; pertinence et applicabilité non vérifiées)
code_civil - Article 9999
Source dans le dossier : exemple.pdf (page 1)
Extrait cité : REGLE FICTIVE DE TEST : dommage au velo fictif.
```

La vérification technique ne démontre pas l’applicabilité juridique.

## Documentation

| Pour… | Lire |
| --- | --- |
| Comprendre le fonctionnement | [Comment Beaume fonctionne](docs/FONCTIONNEMENT.md) |
| Voir les mesures, leurs limites et leurs échecs | [Relevé de mesures du 29 novembre 2026](docs/RELEVE_2026-11-29.md) |
| Savoir ce qui est disponible | [État du projet](docs/ETAT_PROJET.md) |
| Installer et essayer avec un modèle | [Démarrage](docs/DEMARRAGE.md) |
| Lire le code publié | [Architecture du dépôt](docs/ARCHITECTURE.md) |
| Refaire les tests | [Tests](docs/TESTS.md) |
| Suivre les expériences | [Laboratoire](laboratoire/README.md) |
| Proposer une modification | [Contribuer](CONTRIBUTING.md) |

## Limites

**Un passage localisé ne prouve pas qu’il étaye une affirmation.** Les contrôles et les tests ne démontrent ni l’exhaustivité du dossier, ni la fidélité générale d’un résumé, ni la pertinence juridique d’une référence. Le fonctionnement local ne garantit pas à lui seul la confidentialité.

Projet porté par **Mathieu Bellot**, développeur indépendant et non avocat. Merci de ne pas joindre de dossiers clients aux issues ou aux jeux de tests.

## Licence

Le code est publié sous **GNU AGPL version 3 uniquement** : [LICENSE](LICENSE). Les modèles, corpus et contenus tiers gardent leurs propres conditions : [licences des données](docs/LICENCES_DONNEES.md).
