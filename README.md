# RECONSTRUCT AI — prototype industriel sombre

Statut : implémentation disponible ; revue visuelle finale bloquée par la limite d’usage du navigateur Codex. Ne pas présenter cette version comme intégralement vérifiée.

## Utilisation locale
Node.js et npm requis.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 4175
```

```sh
npm test
npm run build
```

Le serveur de cette session est déjà lancé sur http://localhost:4175/.

## Écrans
- Acquisition : dossier, matériau, photos temporaires, dimensions.
- Analyse : exemple guidé explicitement synthétique, caractéristiques et informations manquantes.
- Reconstruction : géométrie 3D illustrative et paramètres ; sélection originale/allégée/nervurée.
- Vérification : calcul des jeux extrêmes sur X et Y ; erreurs et verdict explicites.
- Optimisation : intervalle admissible et cote sur grille ; absence de solution et priorité de remesure.
- Comparaison : coûts et masses indicatifs avec hypothèses modifiables.
- Export : diagnostic JSON, mesures CSV et synthèse texte ; export CAO indisponible clairement identifié.
- Projet, informations et explication des calculs dans des dialogues accessibles.

## Vérifié avant le blocage navigateur
- Navigation dans toutes les étapes principales.
- Scène WebGL affichée sur ordinateur et mobile.
- Analyse guidée : chargement puis caractéristiques.
- Optimisation X 29,700 -> 29,500 ; jeu 0,100 à 0,900 mm.
- Valeur vide : message d’erreur et action bloquée.
- Téléchargement JSON réel et lecture du fichier téléchargé.
- Page mobile : pas de débordement horizontal global.
- Console initiale : aucune erreur ou alerte.

Les derniers ajustements de caméra, éclairage et navigation mobile n’ont pas pu être revérifiés visuellement. Voir design-qa.md.

## Limites
- Interface web responsive, pas une application mobile native.
- Données temporaires en mémoire : un rechargement réinitialise le projet. Les photos ne sont pas envoyées à un serveur.
- La scène est une géométrie illustrative ; logement et écarts visuels ne constituent pas une simulation métrologique.
- Pas de vision automatique, noyau CAO, export STEP/STL, résistance mécanique, authentification ou base de données.
- Les coûts, facteurs de masse et délais sont des hypothèses de démonstration.
- Les calculs de compatibilité sont limités à deux axes indépendants.

## Architecture
React / Vite / Three.js / Phosphor Icons.
- src/App.jsx : écrans et état de l’interface.
- src/components/Viewer.jsx : visualisation 3D.
- src/engine.js : calculs par intervalles et recherche sur grille.
- src/styles.css : système visuel et responsive.
- tests/engine.test.mjs : tests numériques.

Design choisi : deuxième image de la série RECONSTRUCT AI, poste industriel sombre, accents menthe et avertissements ambre.
