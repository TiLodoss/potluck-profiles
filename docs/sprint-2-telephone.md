# Sprint 2 : téléphone et nouveau style

**But** : un donneur scanne le code et obtient son portrait sans aide.

## Style « Nuit d'hiver »

- **Couleurs** : fond vert sapin très foncé, textes crème, doré pour les actions, rouge baie pour les accents
- **Polices** : Italiana pour les titres, Manrope pour le reste (déjà utilisées)
- **Ambiance** : halos de lumière douce, neige légère, une seule photo de fond à la fois
- Couleurs, espacements et tailles définis une seule fois en variables CSS. Un seul thème sombre, sans dépendre du réglage clair ou foncé de l'appareil.

## Parcours, une étape par écran (`/jouer`)

1. **Bienvenue** : ton prénom et la personne que tu as pigée, avec la mention « Son nom reste secret jusqu'à la révélation »
2. **Thème** : grille de cartes à deux colonnes
3. **Description** : champ de texte, quelques idées à toucher (« son pire talent », « ce qu'il mange toujours »), rappel de ne pas écrire le nom
4. **Attente** : cadeau animé et messages drôles, « jusqu'à 2 minutes, tu peux verrouiller ton téléphone »
5. **C'est prêt** : ton portrait, avec « Garde le secret jusqu'à ton tour ! »

## Tâches

- [ ] Créer les variables de style et les composants de base (bouton, carte, champ, message d'erreur)
- [ ] Construire les cinq étapes
- [ ] Retrouver sa place après une recharge ou un téléphone verrouillé
- [ ] Lire le code de soirée dans le lien du code QR, sans que l'invité ait à le taper
- [ ] Afficher les erreurs avec un bouton « Réessayer », sans perdre le texte
- [ ] Convertir les images conservées en WebP et retirer les autres (environ 13 Mo aujourd'hui)
- [ ] Remplacer l'ancienne page d'accueil et ses styles

## Problèmes actuels à ne pas reproduire

- Description illisible (bleu foncé sur vert foncé) quand l'appareil est en mode clair
- Sapin détaché et coupé en haut de la page à 844 et 1280 px de large
- Branche de sapin par-dessus le texte d'accueil
- Champ de texte qui remplit presque tout l'écran d'un téléphone, loin sous l'accueil
- Carrousel dont les boutons de thème ne réagissent pas

## Terminé quand

- [ ] Le parcours complet passe à 360, 390, 768 et 844 (paysage) px de large, sans défilement horizontal
- [ ] Le bouton principal reste accessible quand le clavier est ouvert
- [ ] Le contraste des textes est d'au moins 4,5:1
- [ ] La première page pèse moins de 500 Ko
- [ ] Essai réussi sur un vrai iPhone et un vrai Android, si possible
