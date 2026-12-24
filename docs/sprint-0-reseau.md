# Sprint 0 : réseau

**But** : ouvrir sur un téléphone une page servie par l'ordinateur.

## Choix : Tailscale Funnel

Funnel donne à l'app une adresse HTTPS publique et stable. Les invités n'ont rien à installer, et ça fonctionne sur n'importe quel Wi-Fi ou en données cellulaires. Approche déjà éprouvée sur un autre projet.

```bash
sudo tailscale funnel --bg 5173   # ouvrir
tailscale funnel status           # voir l'adresse
sudo tailscale funnel reset       # fermer après la fête
```

Le port Docker reste limité à `127.0.0.1` : Funnel relaie la connexion depuis l'ordinateur. L'animateur ouvre l'écran principal directement sur `http://localhost:5173`.

## Vérifié le 24 décembre

- [x] Tailscale est connecté dans WSL
- [x] HTTPS et Funnel sont autorisés pour cette machine
- [x] Aucun autre partage n'est actif

## Ce que ça implique

L'app devient accessible à tout internet pendant que Funnel est ouvert. Donc :

- **Ne pas ouvrir Funnel avant la fin du sprint 1** : la clé OpenAI est encore dans la page.
- Un code de soirée, inclus dans le code QR, est requis pour participer (sprint 1).
- Funnel sert la version compilée de l'app, jamais le serveur de développement Vite, qui donne accès au code source.
- L'adresse réelle va dans `.env` (`PUBLIC_URL`), pas dans le dépôt, qui est public.

## À faire à la fin du sprint 1

- [ ] Ouvrir Funnel et mettre l'adresse dans `PUBLIC_URL`
- [ ] Ouvrir l'app sur un téléphone, en Wi-Fi puis en données cellulaires
- [ ] Confirmer que le compte OpenAI a assez de crédits pour 10 portraits, plus les tests
