# Avancement

Le plus récent en premier. À relire avant de commencer chaque sprint.

## Méthode

- Une branche par sprint, créée depuis `dev` et mergée dans `dev` une fois validée. `main` n'est pas touchée.
- Avant chaque merge : `yarn test`, `yarn lint`, `yarn build`, puis le parcours dans un navigateur à plusieurs tailles d'écran.
- Les essais se font avec `SIMULATION=1`, sauf quelques vraies générations.

## Sprint 1 : serveur et thèmes (terminé)

- Serveur Express lancé directement par Node 24, sans étape de compilation. L'app compilée et l'API partagent le port 5173.
- Les téléphones consultent leur portrait à intervalle régulier. Seul l'écran principal reçoit les changements en direct.
- `yarn test` : 11 tests sur le jeu, les secrets, la sauvegarde et les messages d'erreur.
- Mode `SIMULATION=1` ajouté pour répéter gratuitement.
- Trois vraies générations : environ 25 secondes et 0,04 $ US chacune, en qualité `medium`. Une dizaine de portraits coûte donc moins de 1 $.
- Le champ du formulaire demande un prénom. Si la description contient ce prénom, elle est refusée, pour qu'il ne parte pas vers OpenAI.

**Reste à faire par l'animateur** : remplacer la clé OpenAI dans `.env`.
