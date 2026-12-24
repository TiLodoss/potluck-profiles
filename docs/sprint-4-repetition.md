# Sprint 4 : répétition

**But** : zéro surprise pendant la fête. À faire le 25 au matin. **Après 11 h, on ne touche plus au code**, sauf pour un problème bloquant.

## Déjà vérifié automatiquement

- [x] Soirée simulée de 10 donneurs dans Chromium, Firefox et WebKit (le moteur de Safari)
- [x] Connexion coupée puis rétablie pendant l'attente
- [x] Redémarrage du serveur au milieu de la révélation
- [x] Un vrai portrait de bout en bout dans le container : 29 secondes, environ 0,04 $ US
- [x] Relecture indépendante du code, tous les problèmes trouvés sont corrigés

## Répétition avec de vrais appareils

- [ ] Partie complète avec au moins deux vrais téléphones et de vraies générations
- [ ] Couper puis rétablir la connexion d'un téléphone pendant l'attente
- [ ] Redémarrer le container au milieu de la révélation
- [ ] Essayer le dernier recours (`/jouer` sur l'ordinateur)
- [ ] Vérifier les crédits restants et la limite d'images par minute du compte OpenAI
- [ ] Arrêter le container, puis vider `portraits/` des essais (commandes dans le README)

## Une heure avant la fête

- [ ] Brancher l'ordinateur au secteur et désactiver la mise en veille
- [ ] Le connecter à internet sur place
- [ ] Lancer `docker compose up`, puis ouvrir Funnel (voir le [sprint 0](sprint-0-reseau.md))
- [ ] Ouvrir le lien de l'écran principal
- [ ] Scanner le code avec un téléphone et vérifier que la page s'ouvre
- [ ] Tester l'affichage sur la télé

## Pendant la fête

- Inviter tout le monde à remplir le formulaire dès l'arrivée : un portrait peut prendre jusqu'à 2 minutes. Si tous sont prêts d'avance, les tours s'enchaînent sans attente.

| Problème | Solution |
|---|---|
| Aucun téléphone ne se connecte | Vérifier la connexion de l'ordinateur et `tailscale funnel status`, sinon `/jouer` sur l'ordinateur |
| Un seul téléphone ne se connecte pas | Essayer en données cellulaires, sinon `/jouer` sur l'ordinateur |
| « Crédits épuisés » | Ajouter des crédits, puis « Réessayer » |
| Description refusée | La reformuler sur le téléphone |
| L'écran principal est figé | Recharger la page, la partie reprend au même endroit |

## Après la fête

- [ ] Copier `portraits/` en lieu sûr
- [ ] Fermer Funnel : `sudo tailscale funnel reset`
