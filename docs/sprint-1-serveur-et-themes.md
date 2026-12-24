# Sprint 1 : serveur et thèmes

**But** : générer un portrait par le serveur, avec un thème au choix, et le sauvegarder sur l'ordinateur.

## Serveur

Un seul processus Node (Express) dans le container actuel. Il sert l'app et l'API. L'état est gardé en mémoire et réécrit dans `portraits/` à chaque changement.

| Route | Rôle |
|---|---|
| `GET /api/themes` | Liste des thèmes |
| `POST /api/portraits` | Le donneur envoie son formulaire et reçoit un jeton personnel |
| `GET /api/portraits/:id` | Le donneur suit son portrait (jeton requis) |
| `POST /api/portraits/:id/reessayer` | Relance, seulement si la génération a échoué |
| `GET /api/evenements` | Changements en direct pour l'écran principal |
| `POST /api/soiree/...` | Choisir le prochain donneur, avancer, retirer un portrait (jeton de l'animateur requis) |

### Tâches

- [ ] Créer une clé OpenAI neuve, réservée à la soirée, dans un projet avec une limite de dépenses. **À faire avant tout le reste**
- [x] Créer `server/` en TypeScript et l'ajouter à la vérification des types et au lint
- [x] Déplacer l'appel OpenAI et les messages d'erreur de `src/` vers le serveur
- [x] Renommer `VITE_OPENAPI_KEY` en `OPENAI_API_KEY` dans `.env`, `.env.example` et le README : Vite expose au navigateur tout ce qui commence par `VITE_`
- [x] Exiger le code de soirée pour participer et plafonner à 20 portraits par soirée, car l'app est accessible par internet et chaque portrait est facturé
- [x] Servir la version compilée de l'app, avec un mode développement séparé
- [x] Limiter à 3 générations en même temps, les autres attendent leur tour
- [x] Sauvegarder chaque portrait dans `portraits/` et tout recharger au démarrage
- [x] Ajouter `portraits/` à `.gitignore` et à `.dockerignore`
- [x] Afficher au démarrage le lien de l'écran principal, avec le jeton de l'animateur

### Points d'attention

- Le nom de la personne pigée ne part jamais vers OpenAI. L'écran principal ne le reçoit qu'au moment de la révélation.
- Une image non révélée n'est accessible qu'à son donneur.
- Un redémarrage pendant une génération doit marquer le portrait comme échoué, pour qu'on puisse le relancer.

## Thèmes

Un seul fichier, `server/themes.ts`. Chaque thème a un identifiant, un nom, un emoji et une consigne pour l'IA. Ajouter un thème revient à ajouter une entrée.

| Thème | Direction pour l'IA |
|---|---|
| 🧝 Elfe de Noël | Atelier du père Noël, costume vert et rouge |
| 🦦 Loutre | Loutre expressive, lumière colorée |
| 🥷 Ninja | Ninja comique dans un décor enneigé |
| 🍪 Pain d'épices | Biscuit décoré de glaçage, cuisine chaleureuse |
| ⛄ Bonhomme de neige | Accessoires qui trahissent la personnalité |
| 👑 Portrait royal | Peinture à l'huile, pose beaucoup trop sérieuse |
| 🏴‍☠️ Pirate | Pont de navire décoré de guirlandes |
| 🛡️ Viking | Grand banquet d'hiver |
| 🦝 Raton laveur | Pris sur le fait dans les restants du réveillon |
| 🔮 Boule à neige | Petite scène enfermée dans le verre |
| 🎨 Pâte à modeler | Figurine d'animation image par image |
| 🧶 Chandail laid | Photo de famille des années 90 |
| 🎲 Surprise | Un des autres thèmes, au hasard |

Consigne commune : portrait carré, un seul personnage, ambiance de Noël, humour bienveillant, **aucun texte dans l'image**.

- [x] Écrire les consignes
- [x] Faire un vrai essai avec au moins trois thèmes et noter le coût dans le tableau de bord OpenAI

## Terminé quand

- [x] Un portrait généré apparaît dans `portraits/`
- [x] Il est toujours là après un redémarrage du container
- [x] La clé est introuvable dans tout ce que le navigateur reçoit
- [x] Sans code de soirée, aucun portrait ne peut être créé
- [x] Les erreurs actuelles (crédits, refus, réseau) ont toujours un message clair
