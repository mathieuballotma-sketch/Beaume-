"use strict";
// Copie de ../avancees.json, utilisée quand le navigateur refuse de charger le JSON (page ouverte depuis un dossier, hors site).
// À régénérer avec : python3 scripts/synchroniser_avancees.py
window.AVANCEES_SECOURS = {
  "fait": [
    {
      "date": "2026-12-10",
      "titre": "Des vérifications que chacun peut refaire",
      "texte": "Quatre petits programmes publiés permettent à n'importe qui de vérifier, sur le dossier de cette démonstration, que chaque passage est recopié mot pour mot à la bonne page, que rien n'est écarté sans motif et que les pages sans texte sont signalées."
    },
    {
      "date": "2026-12-10",
      "titre": "Un chiffre corrigé",
      "texte": "La page annonçait 144 passages : ce chiffre venait d'un autre dossier d'essai. Il est remplacé par les chiffres de cette démonstration : 120 passages montrés, 427 écartés, chacun avec son motif."
    },
    {
      "date": "2026-12-10",
      "titre": "Un avertissement avant d'entrer",
      "texte": "Avant la démonstration, une fenêtre rappelle que Beaume est un prototype, pas encore fiable sur le plan juridique, et que vos remarques décident de la suite."
    }
  ],
  "en_cours": [
    {
      "titre": "Mieux choisir les passages importants.",
      "texte": "Beaume montre encore des passages secondaires et en oublie d'importants. C'est notre priorité."
    },
    {
      "titre": "Séparer l'en-tête d'une lettre de son contenu.",
      "texte": "Dans une lettre ou un courriel, l'adresse, la date et l'objet sont parfois collés à la première phrase. Beaume apprend à les séparer."
    },
    {
      "titre": "Signaler à coup sûr une page scannée illisible.",
      "texte": "Une page que Beaume ne sait pas lire doit toujours vous être signalée, jamais passée sous silence."
    }
  ]
};
