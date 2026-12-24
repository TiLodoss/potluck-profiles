# Plan : Le Miroir aux Mots, édition Secret Santa

**Échéance : 25 décembre 2026, début d'après-midi. Gel du code à 11 h.**

**Participants : une dizaine.**

## Déroulement de la soirée

1. L'écran principal (ordinateur branché à la télé) affiche un code QR.
2. Chaque donneur le scanne et entre son prénom, le nom de la personne pigée, un thème et une description drôle.
3. L'IA génère le portrait, **une seule fois**. S'il est très approximatif, tant mieux : ça fait partie du jeu.
4. Chacun passe à son tour. L'animateur choisit le prochain donneur, le portrait apparaît, tout le monde devine, puis le nom est révélé.
5. À la fin, une galerie montre tous les portraits.

## Décisions

| Sujet | Choix |
|---|---|
| Accès des téléphones | Tailscale Funnel, avec un code de soirée inclus dans le code QR |
| Serveur | Petit serveur Node dans le container Docker, sans base de données |
| Temps réel | Le serveur pousse les changements (Server-Sent Events), les téléphones envoient de simples requêtes |
| Portraits | Un seul par donneur, sans deuxième essai. On ne relance que si la génération a échoué |
| Sauvegarde | Dossier `portraits/` du projet : une image et un fichier JSON par portrait, ignorés par git |
| Clé OpenAI | Lue par le serveur seulement, jamais envoyée au navigateur |
| Secret | Le nom de la personne pigée n'est envoyé ni à OpenAI ni à l'écran principal avant sa révélation |
| Style | Nuit d'hiver : vert sapin, doré, lumières douces |

## Sprints

| Sprint | But | Quand | Indispensable |
|---|---|---|---|
| [0. Réseau](sprint-0-reseau.md) | Un téléphone ouvre une page servie par l'ordinateur | Prêt, essai final après le sprint 1 | Oui |
| [1. Serveur et thèmes](sprint-1-serveur-et-themes.md) | Générer et sauvegarder un portrait par le serveur | 24 déc., après-midi | Oui |
| [2. Téléphone](sprint-2-telephone.md) | Le parcours du donneur, avec le nouveau style | 24 déc., soir | Oui |
| [3. Écran principal](sprint-3-ecran-principal.md) | Code QR, révélation, galerie | 24 déc., soir | Oui |
| [4. Répétition](sprint-4-repetition.md) | Essai complet en conditions réelles | 25 déc., matin | Oui |
| [5. Après Noël](sprint-5-apres-noel.md) | Tout ce qui peut attendre | Plus tard | Non |

## Si le temps manque

Couper dans cet ordre :

1. Les animations (garder un simple fondu)
2. La galerie de fin (les images sont déjà dans `portraits/`)
3. Les thèmes au-delà des six premiers

**Dernier recours** : si les téléphones ne se connectent pas, les donneurs remplissent le même formulaire à tour de rôle sur l'ordinateur, à l'adresse `/jouer`. Le reste du jeu ne change pas.
