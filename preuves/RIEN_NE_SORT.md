# Pendant l'analyse, rien ne sort de l'ordinateur : ce qui est vérifié, et comment le vérifier soi-même

Relevé du 5 décembre 2026. La méthode est décrite ici en mots ; les programmes de contrôle restent privés.

## La promesse

Aucun mot du dossier ne quitte l'ordinateur de l'avocat : ni les pièces, ni les passages, ni les noms, ni les dates.

Beaume ne se connecte à Internet que dans deux cas, et sans rien du dossier :

- pour mettre à jour les textes de loi depuis les fichiers publics de l'État (DILA) ;
- pour ouvrir une page de Légifrance quand l'avocat clique sur un article.

Ce qui part est alors une adresse publique, avec l'identifiant de l'article.

## Ce qui est vérifié

1. **L'analyse se fait dans un espace fermé au réseau.** Le système de l'ordinateur refuse toute connexion à l'analyse d'un dossier.
   Le contrôle reproduit cet espace et tente d'en sortir de six façons :
   - joindre Internet ;
   - envoyer sans connexion ;
   - joindre l'ordinateur lui-même par le réseau ;
   - ouvrir un port ;
   - demander l'adresse d'un site ;
   - passer par le service des noms du système, qui traduit le nom d'un site en adresse.

   Toutes doivent être bloquées. Le seul canal permis relie l'analyse au moteur d'intelligence artificielle de Beaume, à l'intérieur
   de l'ordinateur, sans réseau.
2. **Chaque sortie de l'application est notée.** Le contrôle relit ce relevé et signale toute destination autre que les deux
   ci-dessus.
3. **Le programme est passé en revue.** Le contrôle cherche dans le programme tout outil capable d'ouvrir une connexion. Chacun doit
   avoir une raison connue.
4. **Aucune phrase de pièce n'apparaît dans les journaux de marche.** Le contrôle cherche les phrases des pièces, de 40 caractères ou
   plus, dans tous les journaux que Beaume écrit.

**Dernier passage consigné** : 2 décembre 2026, 8 h 06, sur l'ordinateur de développement, avec des dossiers fictifs.

- L'espace fermé a tenu : 6 tentatives de sortie, toutes bloquées (5 refusées par le système, 1 restée sans réponse) ; le canal local entre Beaume et son moteur fonctionne.
- 50 sorties ont été notées, toutes vers les fichiers publics des textes de loi.
- 9 analyses ont été relues contre 16 journaux : aucune phrase de pièce n'y figure.
- Verdict : rien d'anormal.

## Le vérifier soi-même, sans nous faire confiance

Le contrôle ci-dessus vient de nous. Pour une preuve indépendante, un avocat pilote peut, pendant une analyse :

1. **Couper le réseau.** Wi-Fi coupé, câble débranché : l'analyse d'un dossier doit aller jusqu'au bout et donner le même
   résultat qu'avec le réseau.
2. **Surveiller le réseau avec un outil indépendant de Beaume.** Un pare-feu applicatif qui montre chaque connexion, par exemple
   LuLu (gratuit, à code ouvert) ou Little Snitch, ou une capture réseau avec `tcpdump`. Pendant l'analyse, aucune connexion de Beaume
   ne doit apparaître.
3. **Regarder le moniteur du système.** Sur Mac : Moniteur d'activité, onglet Réseau, ou la commande `nettop` dans le Terminal. Les
   données envoyées par Beaume doivent rester à zéro pendant l'analyse.

La vidéo de démonstration sera tournée ainsi : ordinateur hors réseau, moniteur réseau ouvert à l'écran.

## Ce que ce contrôle ne prouve pas

- Il prouve ce qu'il essaie, sur l'ordinateur où il tourne, au moment où il tourne. Une autre machine se vérifie en le refaisant
  sur elle.
- Il ne surveille pas le système lui-même (mises à jour, sauvegardes, services en ligne du fabricant). Pour cela, un outil
  indépendant (point 2 ci-dessus) est nécessaire.
- Il ne vérifie pas le chiffrement du disque. La protection des fichiers au repos repose aujourd'hui sur le chiffrement du système
  (FileVault sur Mac).
- Ce n'est pas un audit de sécurité par un tiers. Aucun audit de ce genre n'a encore été fait.
