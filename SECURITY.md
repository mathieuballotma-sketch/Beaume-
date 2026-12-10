# Signaler un problème

Beaume est un prototype (état au 10/12/2026). Aucune version n'est annoncée comme validée pour des données de clients, et aucun audit de sécurité par un tiers n'a été fait.

Pour signaler un problème de sécurité ou de confidentialité, ou une erreur dans les relevés ou les essais de [`preuves/`](preuves/LISEZMOI.md) :

- utilisez le signalement privé de GitHub (onglet « Security ») ;
- ou écrivez à l'adresse indiquée dans le [README](README.md#contact).

Ne publiez dans une demande publique ni dossier réel, ni pièce, ni clé d'accès.

## Ce que les essais publics couvrent, et ce qu'ils ne couvrent pas

Couvert (au 10/12/2026, sur des pièces fictives) : sur un Mac, la cage décrite dans [`preuves/01_cage`](preuves/01_cage/LISEZMOI.md) bloque six tentatives de sortie du réseau et laisse passer le canal local ; le contrôle indépendant décrit dans [`preuves/RIEN_NE_SORT.md`](preuves/RIEN_NE_SORT.md) peut être refait avec un outil de surveillance du réseau.

Non couvert : l'écran de l'application (hors cage), les mises à jour des textes de loi, l'ouverture d'un lien Légifrance (qui révèle l'article consulté), une autre machine que celle où l'essai tourne. Si vous trouvez un moyen de faire sortir un mot d'un dossier pendant l'analyse, décrivez ce que vous avez fait et ce que vous avez observé.
