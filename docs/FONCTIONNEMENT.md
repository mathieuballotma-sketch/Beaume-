# Comment Beaume fonctionne

[Accueil](../README.md) · [Documentation](README.md) · [Relevé de mesures](RELEVE_2026-11-29.md)

Cette page explique le fonctionnement du prototype de travail de Beaume au 29 novembre 2026 : les blocs qui le
composent, ce qui circule entre eux, et qui décide de quoi. Elle décrit la logique ; elle ne contient ni le code
de ce prototype, ni ses réglages, ni les consignes données au modèle. Le code publié dans ce dépôt est décrit dans
[Architecture du dépôt](ARCHITECTURE.md).

## L'idée en une phrase

**Le programme encadre le modèle.** Le modèle de langue n'écrit que des phrases courtes, à partir de passages que
le programme lui donne ; le programme lit, trie, contrôle et montre ; l'avocat décide.

Trois conséquences guident tout le reste :

1. Une phrase qui ne se retrouve pas dans une pièce n'est pas montrée comme établie.
2. Rien d'un dossier ne quitte l'ordinateur, et cela se vérifie.
3. Ce qui n'est pas su est dit : pages non lues, phrases écartées, points à vérifier.

## 1. Le parcours d'un dossier

![Le parcours d'un dossier : lire, trier, rédiger, contrôler, montrer, décider](images/fonctionnement/parcours.svg)

| Étape | Qui | Ce qui se passe |
| --- | --- | --- |
| **1 · Lire** | Programme | Le texte de chaque page est extrait. Une page sans texte est lue par la reconnaissance de caractères du système. Courriels et fichiers Word sont lus aussi. Chaque passage garde son adresse : pièce, page, position. |
| **2 · Trier** | Programme | Le programme repère les passages utiles, les dates, les personnes, les articles de loi cités, et la place de chaque pièce : demande, défense, acte de procédure ou pièce. C'est lui, et non le modèle, qui choisit les passages à rédiger. |
| **3 · Rédiger** | Modèle local | Le modèle reçoit des passages numérotés et écrit, pour chacun, une phrase qui porte le numéro de sa source. Il ne voit jamais le dossier entier et ne décide de rien. |
| **4 · Contrôler** | Programme | Pour chaque phrase, le programme vérifie que la source citée existe et que le passage se retrouve mot pour mot dans la pièce. Sinon, la phrase est écartée et rangée à part, où l'avocat peut la reprendre. |
| **5 · Montrer** | Écran | Une même lecture, plusieurs présentations : le résumé au plan des juristes (faits, procédure, ce que soutient chaque partie, pièces), le fil des dates, la carte des personnes, les textes, les points à vérifier, ce qu'il manque. |
| **6 · Décider** | Avocat | Un clic sur une phrase ouvre son passage, puis la page de la pièce. L'avocat valide, corrige, retire ou signale une erreur ; tout s'annule. À la fin, il emporte un PDF mis en page. |

Chaque phrase affichée porte un état : *appuyée par une pièce*, *propos d'une personne*, *à vérifier* ou
*écartée par le contrôle*. « Appuyée » veut dire que la pièce le dit, mot pour mot ; cela ne dit pas que c'est vrai.

## 2. Ce qui est relié à quoi

![Les blocs de Beaume et ce qui circule entre eux](images/fonctionnement/connexions.svg)

| De | Vers | Ce qui passe | Ce qui ne passe jamais |
| --- | --- | --- | --- |
| Le dossier du client | L'analyse | Les pièces, lues sur place | Rien n'est écrit dans le dossier |
| La sécurité | L'analyse | Un oui ou un non, avant chaque analyse | — |
| L'analyse | Le coffre | La lecture, ses sources, le journal de l'analyse | — |
| Le coffre | L'écran | La lecture à afficher | — |
| L'écran | Le coffre | Les gestes et les préférences de l'avocat | — |
| La bibliothèque | L'analyse et l'écran | Les articles cités, leurs versions datées, des pistes | — |
| Les fichiers officiels | La bibliothèque | Des fichiers publics, téléchargés | Seule l'adresse du fichier part ; rien d'un dossier |
| L'analyse | L'atelier | Des nombres : durées, mémoire, comptes | Aucun texte de pièce, aucun nom |
| L'atelier | L'analyse | Un réglage, après essai | Aucun changement sans mesure |

## 3. Les blocs, un par un

### L'analyse

C'est le parcours de la section 1. Le moteur d'inférence et le modèle sont lancés par Beaume lui-même, sur
l'ordinateur, et lui parlent par un canal local privé : aucun port réseau n'est ouvert, aucun service extérieur
n'est appelé.

### Le coffre

Tout ce que Beaume garde tient dans un seul dossier de l'ordinateur, réservé à son utilisateur : les analyses, les
gestes de l'avocat, ses préférences et le journal de ce qui est sorti. Supprimer ce dossier supprime tout.
Le prototype ne chiffre pas encore ce dossier.

### La bibliothèque des textes

- **Ce qu'elle contient.** Huit codes, issus des fichiers ouverts de l'État, avec pour chaque article toutes ses
  versions et leurs dates : Beaume peut montrer la version en vigueur à une date du dossier. Elle contient aussi
  15 000 décisions publiques de la Cour de cassation.
- **Comment elle se met à jour.** Beaume télécharge les fichiers officiels parus depuis la dernière mise à jour.
  C'est sa seule sortie vers le réseau, et elle est notée.
- **Comment elle propose des textes.** Par trois chemins, tous présentés comme des pistes : les articles que les
  pièces citent ; les articles cités par les décisions publiques qui ressemblent au passage ; les articles le plus
  souvent cités avec ceux du dossier. Le deuxième chemin est mesuré, mais pas encore relié à l'écran.
- **Le lien officiel.** L'adresse de la page officielle d'une version est calculée à partir de son identifiant
  dans la base ; elle n'est ouverte que si l'avocat le demande.

Aucun de ces chemins n'atteint le seuil fixé pour être présenté comme fiable : voir le
[relevé de mesures](RELEVE_2026-11-29.md#4-retrouver-un-texte-de-loi).

### Ce que Beaume retient de l'avocat

Les gestes sont gardés dossier par dossier. Pour les textes, Beaume ne retient que des **numéros d'articles** :
« dans un dossier qui citait tel article, l'avocat a retenu tel autre ». Ce lien est recalculé à partir des
dossiers présents dans le coffre : retirer un dossier retire ce qui en avait été retenu. L'avocat peut refuser ce
fonctionnement. Le modèle de langue n'est pas entraîné sur les dossiers.

### La sécurité

Un programme séparé, lancé à part, autorise ou refuse chaque analyse selon des règles fermées : emplacement du
dossier, emplacement de la sortie, réglages permis. L'analyse ne peut pas modifier ces règles : un composant ne
peut pas lever ses propres limites.

### L'isolation du réseau

- L'analyse d'un dossier tourne dans un enclos du système d'exploitation où toute connexion est refusée.
- Le reste de l'application n'a qu'une porte de sortie, limitée à deux destinations publiques : les fichiers
  officiels des textes, et la page officielle d'un article ouverte à la demande de l'avocat.
- Chaque sortie est notée, et un écran les montre à l'avocat, qui peut refaire lui-même l'essai de l'enclos.

### L'atelier d'amélioration

Nom de travail : « Cortex ». C'est la partie qui fait progresser Beaume sans toucher aux dossiers.

1. **Observer.** Après chaque analyse, il relève des nombres : durées, mémoire, comptes de phrases.
2. **Proposer.** Il en tire une proposition de réglage, pour un bloc précis.
3. **Décider.** Chaque bloc a son responsable, qui accepte ou refuse l'essai. Les choix de méthode et les
   compromis reviennent à l'auteur du projet.
4. **Essayer.** L'essai est décrit à l'avance, avec le résultat attendu et le critère d'échec, puis scellé.
5. **Mesurer.** Une évaluation séparée compare le réglage à la référence, en alternant les passages.
6. **Adopter ou abandonner.** Un réglage tenu est adopté dans le laboratoire, avec retour arrière possible.
   Aucune voie automatique ne mène à une version distribuée.

État au 29 novembre 2026 : cet atelier est construit et vérifié sur des analyses déjà enregistrées. Il n'a pas
encore conduit d'essai complet avec le modèle.

### Le registre

Chaque expérience y est inscrite avant d'être exécutée, puis son résultat y est ajouté. Chaque entrée porte
l'empreinte de la précédente : on ne peut pas réécrire une prédiction après coup sans que cela se voie.

## 4. Qui décide de quoi

| Décision | Qui décide |
| --- | --- |
| Ce qui est vrai, ce qui s'applique, ce qui part au client | L'avocat |
| Quelles phrases sont montrées comme appuyées par une pièce | Le programme, par le contrôle mot pour mot |
| La formulation d'une phrase | Le modèle, sous ce contrôle ; l'avocat peut la corriger |
| Lancer ou refuser une analyse | La sécurité |
| Essayer puis adopter un réglage | L'atelier, après mesure |
| La méthode, les compromis, la distribution | L'auteur du projet |

## 5. Où en est chaque bloc

| Bloc | État au 29 novembre 2026 | Mesure |
| --- | --- | --- |
| Parcours d'analyse | Fonctionne sur dossiers fictifs | [Relevé, section 3](RELEVE_2026-11-29.md#3-lecture-dun-dossier) |
| Écran, gestes, export PDF | Fonctionnent ; essai de bout en bout automatisé | [Relevé, section 6](RELEVE_2026-11-29.md#6-méthode-tests-et-limites) |
| Bibliothèque des textes | À jour au 29 novembre ; recherche sous le seuil fixé | [Relevé, section 4](RELEVE_2026-11-29.md#4-retrouver-un-texte-de-loi) |
| Isolation du réseau | Vérifiée par des tentatives de sortie | [Relevé, section 5](RELEVE_2026-11-29.md#5-confidentialité--ce-qui-a-été-vérifié) |
| Coffre | En place ; non chiffré | — |
| Atelier d'amélioration | Construit ; aucun essai complet avec le modèle | — |
| Détection des désaccords entre pièces | Non faite | — |
| Masque des noms, chiffrement, installation, mises à jour de l'application | Non faits | — |

Aucun avocat n'a encore essayé ce prototype. Aucune de ces étapes ne démontre une fiabilité juridique.
