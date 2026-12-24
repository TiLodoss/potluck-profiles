# Le Miroir aux Mots

Une app qui transforme une description drôle en portrait généré par IA.

En gros:
- Tu décris la personne pigée (avec amour, un peu de chaos, et une touche d'exagération).
- L'app envoie le prompt à un modèle d'image.
- Tu obtiens un portrait de style festif.
- Tout le monde essaie de deviner de qui il s'agit.

Parfait pour:
- une pige de cadeaux de Noel,
- un icebreaker d'equipe,
- ou simplement prouver que ton oncle peut vraiment ressembler a un elfe cosmique.

## Le jeu

1. L'écran principal affiche un code QR.
2. Chaque donneur le scanne, choisit un thème et décrit la personne qu'il a pigée.
3. L'IA crée un portrait.
4. Chacun passe à son tour : le portrait apparaît, tout le monde devine, puis le nom est révélé.

## Mise en route

### 1) Configurer

Copier `.env.example` vers `.env`, puis remplir :

- `OPENAI_API_KEY` : la clé OpenAI, lue par le serveur seulement
- `PUBLIC_URL` : l'adresse que les téléphones utilisent (Tailscale Funnel)

### 2) Lancer

```bash
docker compose up --build
```

Le terminal affiche le lien de l'écran principal (animateur) et celui des téléphones.

Pour ouvrir l'accès aux téléphones, puis le fermer après la soirée :

```bash
sudo tailscale funnel --bg 5173
sudo tailscale funnel reset
```

### Répéter gratuitement

Ce mode utilise de faux portraits, sans appeler OpenAI, et les garde à part dans `portraits/simulation/` :

```bash
SIMULATION=1 docker compose up --build
```

### Les portraits

Ils sont sauvegardés dans `portraits/`, avec toute la partie : un redémarrage reprend au même endroit. Pour commencer une nouvelle soirée, arrêter le container puis archiver le contenu :

```bash
docker compose down
mkdir -p archives/noel && mv portraits/* archives/noel/
```

## Développement

Avec Node 24 et Yarn, dans deux terminaux :

```bash
yarn dev:server   # API sur http://localhost:5173 (SIMULATION=1 pour les faux portraits)
yarn dev          # interface avec hot reload sur http://localhost:5174
```

Vérifications :

```bash
yarn test    # tests du serveur
yarn lint
yarn build
```

### Structure

- `src/` : interface (React, Vite)
- `server/` : serveur (Express) : partie, sauvegarde, appels OpenAI
- `server/themes.ts` : les thèmes et leurs consignes, faciles à modifier
- `shared/types.ts` : types partagés entre les deux
- `docs/` : plan des sprints et avancement
