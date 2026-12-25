# Avancement

Le plus récent en premier. À relire avant de commencer chaque sprint.

## Méthode

- Une branche par sprint, créée depuis `dev` et mergée dans `dev` une fois validée. `main` n'est pas touchée.
- Avant chaque merge : `yarn test`, `yarn lint`, `yarn build`, puis le parcours dans un navigateur à plusieurs tailles d'écran.
- Les essais se font avec `SIMULATION=1`, sauf quelques vraies générations.

## Ajout du 25 décembre : description sur demande

- À la révélation, seuls le portrait et le thème s'affichent. « Voir la description » (ou la touche ↓) donne l'indice.
- La description apparaît toujours avec le nom, à la fin du tour.

## Sprint 4 : répétition (partie automatique terminée)

Corrigé après une relecture indépendante :

- Un double clic sur « Ouvrir le cadeau » révélait aussi le nom. Il faut maintenant une seconde entre deux étapes.
- Un téléphone pouvait rester bloqué sur l'écran d'erreur après une coupure ou un portrait retiré.
- « zoe » passait la vérification du prénom « Zoé ». Les accents, majuscules et traits d'union sont maintenant ignorés.
- Un formulaire envoyé deux fois ne crée plus qu'un portrait.
- Un problème de disque n'arrête plus le serveur.
- `PUBLIC_URL` est vérifié au démarrage.
- Si OpenAI limite le nombre d'images par minute, le serveur attend et réessaie seul.

**Reste à faire par l'animateur** : ouvrir Funnel (demande `sudo`), essayer avec de vrais téléphones et la télé, puis suivre la liste du [sprint 4](sprint-4-repetition.md).

## Sprint 3 : écran principal (terminé)

- Salon, tour d'un donneur et galerie dans `src/ecran/`. Les téléphones ne téléchargent pas ce code.
- Touches : espace, Entrée, → ou Page suivante pour avancer, ← ou Page précédente pour reculer, Échap pour revenir au salon. Une télécommande de présentation fonctionne.
- Le jeton de l'animateur est retiré de l'adresse dès l'ouverture, pour ne pas apparaître sur la télé.
- Soirée simulée de 10 donneurs, du salon à la galerie, avec une recharge et un redémarrage du serveur en pleine révélation. Aucun nom reçu avant sa révélation.
- Vérifié à 390, 768, 1024, 1280 et 1920 px. À 1280 et 1920, tout tient sans défiler, même avec 10 donneurs et une description de 500 caractères.
- Parcours du téléphone revérifié : aucune régression.

## Sprint 2 : téléphone et nouveau style (terminé)

- L'ancienne interface, Sass et environ 13 Mo d'images sont retirés. Tout reste dans l'historique git. L'app complète pèse maintenant moins de 300 Ko.
- Couleurs et composants partagés dans `src/styles/base.css`, à réutiliser pour l'écran principal.
- Parcours du donneur dans `src/jouer/`. Le brouillon et le portrait survivent à une recharge de la page.
- Vérifié à 360, 390, 768, 844 (paysage) et 1280 px : aucun débordement, aucun problème d'accessibilité détecté par axe.
- Vérifié aussi : nom écrit dans la description, échec puis nouvel essai, connexion coupée, double clic, mauvais code, plusieurs joueurs sur le même appareil.

**Reste à faire par l'animateur** : essayer sur un vrai iPhone et un vrai Android.

## Sprint 1 : serveur et thèmes (terminé)

- Serveur Express lancé directement par Node 24, sans étape de compilation. L'app compilée et l'API partagent le port 5173.
- Les téléphones consultent leur portrait à intervalle régulier. Seul l'écran principal reçoit les changements en direct.
- `yarn test` : 11 tests sur le jeu, les secrets, la sauvegarde et les messages d'erreur.
- Mode `SIMULATION=1` ajouté pour répéter gratuitement.
- Trois vraies générations : environ 25 secondes et 0,04 $ US chacune, en qualité `medium`. Une dizaine de portraits coûte donc moins de 1 $.
- Le champ du formulaire demande un prénom. Si la description contient ce prénom, elle est refusée, pour qu'il ne parte pas vers OpenAI.

**Reste à faire par l'animateur** : remplacer la clé OpenAI dans `.env`.
