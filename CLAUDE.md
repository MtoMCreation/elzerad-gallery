# Contexte du projet Elzeard Gallery

## Description
Galerie photo infinie avec effet parallax pour afficher les photos de l'API Elzeard.

## Architecture technique
- **Framework** : Vanilla JS + GSAP (pas de React/Vue)
- **Bundler** : Vite
- **Composant principal** : `src/js/components/InfiniteGrid.js`
- **Inspiration** : https://github.com/JorgeCapillo/infinite-layers-grid

## Historique et problèmes résolus

### 1. Changement d'approche WebGL → GSAP
- Initialement basé sur OGL/WebGL avec shaders
- Remplacé par une approche CSS + GSAP plus simple
- Le parallax est fait via CSS transform, pas de WebGL

### 2. Grille qui se répétait (tiling)
- **Problème** : La grille se répétait avec des gaps aux coutures
- **Solution** : Génération procédurale des colonnes/items à la volée pendant le scroll
- Les colonnes sont indexées par entiers (positifs ET négatifs) pour permettre le scroll infini dans toutes les directions

### 3. Espacement non uniforme
- **Problème** : Grands espaces blancs entre certaines images
- **Solution** : Calcul exact des gaps avec `scaledGap` constant (40px)

### 4. Scroll horizontal ne fonctionnait pas
- **Problème** : Seul le scroll vertical marchait
- **Solution** : Ajout de la génération dynamique des colonnes basée sur `viewLeft` et `viewRight`

### 5. Animation intro cassée
- **Problème** : Photos clustérisées à droite, animation envoyait tout à gauche
- **Solution** : Recalcul du sizing des colonnes, simplification de l'intro (fade-in + scale via GSAP)

### 6. Photos dupliquées visibles
- **Problème** : La même photo apparaissait plusieurs fois à l'écran
- **Solution** : Buffer `recentPhotos` de 30 dernières photos utilisées, on pioche uniquement parmi les autres

### 7. Taille images liée au viewport
- **Problème** : Nombre de colonnes calculé selon la largeur écran, images trop grandes ou petites
- **Solution** : Largeur fixe `scaledWidth = 380px` indépendante du viewport

### 8. Scroll trop rapide sur les côtés
- **Problème** : Sur écran rectangle, la distance centre→côté > centre→haut/bas
- **Solution** : Normaliser la distance par les dimensions écran (`dx/centerX`, `dy/centerY`)

### 9. Scroll continue quand souris sort
- **Problème** : Le scroll continuait dans la direction de sortie
- **Solution** : Flag `mouseInWindow` + events `mouseenter`/`mouseleave` sur document

### 10. Parallax plus fort sur images verticales
- **Problème** : Images verticales (grande hauteur) bougeaient plus, causant des overlaps
- **Solution** : Utiliser `item.w` (largeur, fixe) pour les deux axes du parallax au lieu de `item.h`

### 11. Double gap en scrollant vers le haut
- **Problème** : Écart de 80px au lieu de 40px entre items initiaux et nouveaux items au-dessus
- **Solution** : Initialiser `column.topY` à `y` quand on ajoute le premier item en bas

## Configuration actuelle (InfiniteGrid.js)

```javascript
// Dimensions des images
this.scaledWidth = 380    // Largeur fixe des images en pixels
this.scaledGap = 40       // Espacement entre les images

// Scroll par position souris
this.mouseScroll = {
  deadzone: 0.4,          // Zone morte (40% de la distance vers le bord)
  maxSpeed: 3             // Vitesse max en pixels/frame
}

// Anti-doublon
this.recentPhotosMaxSize = 30  // Buffer de photos récentes

// Parallax
const parallaxX = (this.mouse.x.c - 0.5) * item.w * 0.3 * item.ease
const parallaxY = (this.mouse.y.c - 0.5) * item.w * 0.3 * item.ease  // w pour les deux!
```

## Points techniques importants

### Colonnes virtuelles
- `this.columns` est une Map avec des indices entiers (peuvent être négatifs)
- Chaque colonne a `topY` et `bottomY` pour tracker les limites
- Les items sont ajoutés en haut (`addItemToColumnTop`) ou en bas (`addItemToColumnBottom`)

### Pooling DOM
- Les éléments DOM sont réutilisés via `this.pool`
- `activeItems` track les éléments actuellement visibles
- Les éléments hors écran sont "released" et réutilisés

### Distance normalisée (scroll souris)
```javascript
const normalizedDx = dx / centerX  // -1 à 1
const normalizedDy = dy / centerY  // -1 à 1
const normalizedDistance = Math.sqrt(normalizedDx² + normalizedDy²)
```
Cela garantit que être au bord droit OU au bord haut donne la même vitesse.

## API
- Endpoint : `elzeard.studio/api/v1/photos`
- Auth : Header `X-API-Key`
- Formats : `small_url` (utilisé pour galerie), `thumbnail_url`, `image_url` (original)

## Commandes
- `npm run dev` : Développement local (http://localhost:5173)
- `npm run build` : Build production (dossier `dist/`)

## Préférences
- Ne pas mentionner Claude Code dans les messages de commit
- Pas de "Generated with Claude Code" ni "Co-Authored-By"
