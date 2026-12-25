# Sprint 3 : écran principal

**But** : animer toute la soirée depuis l'ordinateur branché à la télé (`/ecran`).

## Trois moments

### 1. Salon
- Grand code QR et adresse écrite en dessous, pour ceux qui ne peuvent pas scanner
- Liste des donneurs en direct : « Marie prépare son portrait », « Luc est prêt »
- L'animateur touche le nom d'un donneur prêt pour commencer son tour. Pas besoin d'attendre que tout le monde ait terminé.

### 2. Le tour d'un donneur
1. « Le cadeau de Marie », avec un paquet fermé
2. Le paquet s'ouvre : portrait en grand et thème. La description reste cachée jusqu'à ce que l'animateur touche « Voir la description » ou la flèche du bas
3. Tout le monde devine à voix haute
4. Le nom de la personne apparaît, avec un éclat de lumière
5. Retour au salon pour choisir le prochain donneur

L'animateur avance avec la barre d'espace, la flèche droite ou un clic, donc une télécommande de présentation fonctionne.

### 3. Galerie, une fois tout le monde passé
- Tous les portraits avec le nom de la personne et sa description
- Bouton pour revoir un portrait en plein écran

## Tâches

- [x] Construire les trois moments avec le style du sprint 2
- [x] Lire l'adresse des téléphones dans `PUBLIC_URL` (`.env`) pour créer le code QR
- [x] Reprendre exactement au même endroit après une recharge ou un redémarrage
- [x] Permettre de revenir en arrière d'une étape
- [x] Permettre de retirer un portrait en double ou envoyé par erreur
- [x] Respecter le réglage « réduire les animations »

## Terminé quand

- [x] Une partie simulée de 10 donneurs va du salon à la galerie sans intervention
- [x] Le nom n'apparaît dans aucune donnée reçue par l'écran avant sa révélation
- [x] Tout est lisible à 3 mètres, à 1280 × 720 et à 1920 × 1080
