# Elzeard Gallery

Galerie photo infinie avec effet parallax, inspirée de [infinite-layers-grid](https://github.com/JorgeCapillo/infinite-layers-grid).

## Fonctionnalités

- **Grille infinie** : Scroll illimité dans toutes les directions (haut, bas, gauche, droite)
- **Layout masonry** : Images conservant leurs proportions originales
- **Effet parallax** : Profondeur au mouvement de la souris
- **Navigation par position de souris** : La souris contrôle la direction et vitesse du scroll
  - Zone morte au centre (40% de l'écran) : pas de déplacement
  - Plus on s'éloigne du centre, plus le scroll est rapide
  - Vitesse normalisée : égale dans toutes les directions quelle que soit la forme de l'écran
- **Navigation alternative** : Drag et molette toujours disponibles
- **Ordre aléatoire** : Photos mélangées à chaque chargement
- **Anti-doublon** : Évite d'afficher la même photo deux fois à l'écran
- **Modal image** : Clic sur une photo pour l'agrandir en plein écran (fermeture par clic ou Escape)
- **Formulaire de contact** : Connecté à l'API Elzeard
- **Page copyright** : Mentions légales
- **Performance** : Pooling DOM pour gérer l'infini efficacement

## Stack technique

| Technologie | Usage |
|-------------|-------|
| Vanilla JS | Logique applicative |
| GSAP | Animations (intro, modal) |
| CSS | Styles |
| Vite | Bundler / Dev server |
| Roboto Mono | Typographie |

## Structure du projet

```
elzeard-galery/
├── index.html              # Page galerie principale
├── photo.html              # Page détail d'une photo
├── contact.html            # Page formulaire de contact
├── copyright.html          # Page mentions légales
├── public/
│   ├── favicon.png         # Favicon
│   └── logo.svg            # Logo Elzeard
├── src/
│   ├── js/
│   │   ├── app.js          # Point d'entrée galerie
│   │   ├── photo.js        # Point d'entrée page détail
│   │   ├── contact.js      # Gestion formulaire contact
│   │   ├── api/
│   │   │   └── elzeard.js  # Client API
│   │   ├── components/
│   │   │   └── InfiniteGrid.js  # Composant grille infinie
│   │   └── utils/
│   │       └── storage.js  # Gestion sessionStorage
│   └── styles/
│       ├── main.css        # Styles galerie
│       ├── photo.css       # Styles page détail
│       ├── contact.css     # Styles page contact
│       └── copyright.css   # Styles page copyright
├── vite.config.js
├── package.json
└── README.md
```

## Composant InfiniteGrid

### Configuration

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
```

### Fonctionnement

1. **Génération procédurale** : Les colonnes et items sont créés dynamiquement selon la position du scroll
2. **Colonnes virtuelles** : Indexées par entiers (positifs et négatifs) pour permettre le scroll infini horizontal
3. **Pooling DOM** : Réutilisation des éléments DOM pour les images hors écran
4. **Distance normalisée** : Le scroll par souris utilise des coordonnées normalisées pour une vitesse égale dans toutes les directions
5. **Modal** : Clic sur une image ouvre un modal avec animation GSAP (zoom depuis la position originale)

## API Elzeard

- **Photos** : `GET https://elzeard.studio/api/v1/photos`
- **Photo détail** : `GET https://elzeard.studio/api/v1/photos/{slug}`
- **Contact** : `POST https://elzeard.studio/api/v1/contact`
- **Authentification** : Header `X-API-Key`
- **Formats d'image** : `small_url`, `thumbnail_url`, `image_url` (original)

## Installation

```bash
npm install
```

## Développement

```bash
npm run dev
```

Ouvre http://localhost:5173

## Build production

```bash
npm run build
```

Le dossier `dist/` généré peut être déployé sur n'importe quel hébergement statique.

## Déploiement

1. Lancer `npm run build`
2. Copier le contenu du dossier `dist/` sur votre serveur

## Design

- Fond clair (#f5f5f5)
- Typographie : Roboto Mono
- Logo en haut à gauche
- Liens copyright / contact en bas à droite
- Style minimaliste
- Curseur grab/grabbing pour le drag
