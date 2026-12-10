# Résultats mesurés

Relevé du 5 décembre 2026. Tous les dossiers sont fictifs. Toutes les mesures sont **internes** : la liste des faits clés a été
écrite par une autre session d'intelligence artificielle, pas par un avocat.

## Ce qui est mesuré

Pour chaque dossier, une liste de **faits clés** (ceux qu'un avocat doit retrouver) est écrite et scellée avant le premier passage.
Après le passage, un vérificateur indépendant compte les faits clés que Beaume met sous les yeux de l'avocat avec leur pièce.
Il ne rend que des nombres.

Les intervalles sont des intervalles de confiance à 95 % (méthode de Wilson).

## Résultats par dossier

| Dossier | Taille | Rôle | Version du 2 décembre 2026 | Version en service le 4 décembre 2026 | Faits gagnés | Faits perdus |
|---|---|---|---|---|---|---|
| L1 | 41 pièces, 88 pages | réglage | 32 / 44 = 72,7 % [58,2 ; 83,7] | 35 / 44 = 79,5 % [65,5 ; 88,8] | 3 | 0 |
| L3 | 35 pièces, 94 pages | réglage | 21 / 67 = 31,3 % [21,5 ; 43,2] | 24 / 67 = 35,8 % [25,4 ; 47,8] | 3 | 0 |
| L2 | 33 pièces, 89 pages | validation | 31 / 78 = 39,7 % [29,6 ; 50,8] | 36 / 78 = 46,2 % [35,5 ; 57,1] ¹ | 5 | 0 |

Dates des mesures :

- L1 et L3 : le 4 décembre 2026 au soir ;
- L2 : le 3 décembre 2026 vers 19 h.

¹ L2 a été mesuré avec l'avant-dernière version. Les deux réglages ajoutés le 4 décembre n'y ont pas encore été mesurés :
la sécurité des informations uniques et les lignes de tableau.

**Lecture honnête**

- Le gain est du même sens sur les trois dossiers, et aucun fait n'est perdu.
- Les intervalles se recouvrent : le gain n'est démontré sur aucun dossier pris seul.
- L1 et L3 ont servi à régler Beaume, ce qui rend leurs chiffres optimistes. L2 est le dossier de contrôle.

## Par catégorie de faits (version en service)

| Catégorie | L1 | L3 | L2 ² |
|---|---|---|---|
| Faits sans date ni montant | 7 / 10 (version du 2 déc. : 5) | 2 / 16 (2) | 6 / 24 (1) |
| Faits dans une ligne de tableau | 7 / 10 (6) | 3 / 12 (2) | non relevé |
| Faits dans une pièce longue | 7 / 10 (7) | 14 / 31 (13) | non relevé |
| Désaccords entre pièces restitués en entier | 0 / 10 (0) | 0 / 15 (0) | non relevé |

² Version du 3 décembre, comme ci-dessus.

Les **points faibles** sont là :

- les faits sans date ni montant (L3) ;
- les lignes de tableau (L3) ;
- surtout les désaccords entre pièces : aucun n'est encore restitué en entier, avec ses deux versions côte à côte.

**Sécurité** : à chaque analyse, un contrôle automatique vérifie qu'aucun passage daté ou chiffré dont l'information n'existe qu'à un
seul endroit du dossier n'est écarté. Résultat : 0 sur L1 et sur L3, le 4 décembre 2026.

## Exactitude des passages

Sur la sortie de la démonstration « Essayer Beaume » (dossier fictif de licenciement, analyse du 5 décembre 2026), les 120 passages
affichés et les 427 passages écartés sont retrouvés mot pour mot dans leur pièce, à la page indiquée. 120 + 427 = 547 phrases lues,
chacune montrée ou écartée avec un motif. Les 41 pages de ce dossier contiennent toutes du texte (aucune page-image). Ces trois contrôles
se relancent soi-même : [mot pour mot](02_mot_pour_mot/LISEZMOI.md), [bilan](03_bilan/LISEZMOI.md), [pages sans texte](04_pages_non_lues/LISEZMOI.md).
Ils portent sur ce dossier fictif et sa sortie figée ; ils ne prouvent pas la pertinence des passages.

## Durée (indication)

Du lancement à la fin de l'analyse, le 4 décembre 2026, sur un MacBook Air à puce Apple M4 (24 Go de mémoire) :

- L1 (88 pages) : 59 à 76 secondes, sur 7 passages ;
- L3 (94 pages) : 66 à 76 secondes, sur 7 passages.

Ce sont des indications. Notre protocole exige, pour une durée, l'ordinateur sur secteur, une batterie au-dessus de 80 % et la
médiane de 5 passages. Ce jour-là, la batterie était entre 10 et 29 %.

## Empreintes

Chaque liste de faits clés est scellée par son empreinte SHA-256 avant le premier passage de Beaume sur le dossier. Si la liste
était modifiée, même d'une lettre, son empreinte changerait.

| Dossier | Fichier scellé | Empreinte SHA-256 | Scellé le | Premier passage de Beaume consigné |
|---|---|---|---|---|
| L1 | liste des faits clés | `efafd4cde949fa1a08e9f792a4d633c5105d5ca0a641dfb2458ad1210c86b2b9` | 3 déc. 2026, 7 h 04 | 3 déc. 2026, 7 h 38 |
| L1 | complément de la liste | `ccdbca81d5e11cf3906102fa814c8c5723d68885c49bdb169eeb31951f574874` | 3 déc. 2026, 7 h 04 | 3 déc. 2026, 7 h 38 |
| L2 | liste des faits clés | `59230926004125ad6d2da0d991a902377edb5ac8eaee2f05919eb1adea934d76` | 3 déc. 2026, 10 h 07 | 3 déc. 2026, 10 h 15 |
| L3 | liste des faits clés | `f7295aea37db7417fe333a9c702c505d25b8094a4cf13f21a3eed6a24b0c7017` | 4 déc. 2026, 2 h 01 | 4 déc. 2026, 7 h 11 |

**Registre des essais** : 256 inscriptions, du 30 novembre 2026 (21 h 34) au 5 décembre 2026 (8 h 37). Chacune contient
l'empreinte SHA-256 de la précédente (vérifié le 5 décembre 2026 : 255 liens sur 255). Empreinte de la dernière inscription
à cette date :
`38f9c5646096c88718c3aa7af45d1aad2228e963f9db784679a15041774e788b`.

**Ce que ces empreintes prouvent et ce qu'elles ne prouvent pas**

- À partir de leur publication ici, personne ne peut changer une liste de faits clés ou réécrire le registre sans que l'empreinte
  le révèle, le jour où un auditeur les compare.
- Les heures de scellement viennent de l'horloge de l'ordinateur, pas d'un tiers de confiance.
- Pour les prochains dossiers, l'empreinte sera publiée **avant** le passage.

## Ce que ces chiffres ne disent pas

- Aucun avocat n'a encore utilisé Beaume, ni écrit la liste des faits clés d'un dossier.
- Les dossiers sont fictifs. Ils sont fabriqués pour ressembler à de vrais dossiers, mais ce n'en sont pas.
- Il n'y a pas de comparaison avec d'autres outils.
- Le programme et les dossiers d'évaluation restent privés : un tiers ne peut pas refaire ces mesures aujourd'hui.
