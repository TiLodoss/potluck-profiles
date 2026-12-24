# Le Miroir aux Mots

Une app qui transforme une description drôle en portrait généré par IA.

En gros:
- Tu décris la personne pigée (avec amour, un peu de chaos, et une touche d'exagération).
- L'app envoie le prompt à un modèle d'image.
- Tu obtiens un portrait de style festif.
- Tu peux enchaîner plusieurs portraits pour constituer une mini galerie.

Parfait pour:
- une pige de cadeaux de Noel,
- un icebreaker d'equipe,
- ou simplement prouver que ton oncle peut vraiment ressembler a un elfe cosmique.

## Fonctionnalites

- Landing page illustree avec carousel d'exemples.
- Zone de prompt en francais.
- Generation d'image via OpenAI (gpt-image-2.6-sunburst).
- Etat de chargement avec animation cadeau.
- Galerie des resultats deja generes dans la session.

## Mise en route

### 1) Installer les dependances

```bash
yarn install
```

### 2) Configurer la cle API

Creer un fichier .env a la racine du projet avec:

```env
VITE_OPENAPI_KEY=ta_cle_openai
```

Note: le code lit actuellement la variable VITE_OPENAPI_KEY.

### 3) Lancer en local

```bash
yarn dev
```

Puis ouvrir l'URL affichee dans le terminal (souvent http://localhost:5173).

### Avec Docker

Le fichier .env doit exister (etape 2). Pas besoin de Node ni de Yarn sur la machine.

```bash
docker compose up
```

Puis ouvrir http://localhost:5173. Les changements dans le code sont appliques a chaud.

Apres un changement dans package.json ou yarn.lock:

```bash
docker compose up --build -V
```

## Section Tech

### Stack

- React 18 + TypeScript
- Vite 5
- Sass (sass-embedded)
- OpenAI SDK (generation d'images)
- ESLint 9

### Scripts

```bash
yarn dev      # serveur de dev Vite
yarn build    # build TypeScript + Vite
yarn preview  # previsualiser le build
yarn lint     # lint du projet
```

### Structure rapide

- src/App.tsx: page d'accueil et transition vers la zone de prompt.
- src/imageGenerator.tsx: gestion du prompt, appel API OpenAI, affichage du resultat.
- src/imageError.ts: messages d'erreur affiches quand la generation echoue.
- src/imageGallery.tsx: galerie des generations de la session.
- src/gift.tsx: animation cadeau pendant le chargement.
- styles/: styles Sass par section/composant.

## Notes

- Design inspire de: https://dribbble.com/shots/24175820-Landing-Page-for-Construction-Company
- Cette app est orientee demo/prototype (cle API exposee cote navigateur via Vite).