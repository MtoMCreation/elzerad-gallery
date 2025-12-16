# Elzeard Gallery

Galerie photo WebGL avec scroll infini automatique, inspirée de [infinite-webl-gallery](https://github.com/bizarro/infinite-webl-gallery).

## Fonctionnalités

- Galerie avec défilement automatique infini et effets WebGL
- Photos récupérées depuis l'API Elzeard
- Photos cliquables menant vers une page de détail
- Navigation entre photos avec les flèches du clavier
- Desktop first, responsive mobile

## Stack technique

| Technologie | Usage |
|-------------|-------|
| Vanilla JS | Logique applicative |
| OGL | Bibliothèque WebGL légère |
| GLSL Shaders | Effets visuels (distorsion, transitions) |
| CSS | Styles |
| Vite | Bundler / Dev server |

## Structure du projet

```
elzeard-galery/
├── index.html              # Page galerie principale
├── photo.html              # Page détail d'une photo
├── src/
│   ├── js/
│   │   ├── app.js          # Point d'entrée galerie
│   │   ├── photo.js        # Point d'entrée page détail
│   │   ├── api/
│   │   │   └── elzeard.js  # Client API
│   │   ├── webgl/
│   │   │   ├── Gallery.js  # Logique galerie WebGL
│   │   │   ├── Media.js    # Gestion des images/textures
│   │   │   └── shaders/
│   │   │       ├── vertex.glsl
│   │   │       └── fragment.glsl
│   │   └── utils/
│   │       └── storage.js  # Gestion sessionStorage pour navigation
│   ├── styles/
│   │   ├── main.css        # Styles galerie
│   │   └── photo.css       # Styles page détail
├── vite.config.js
├── package.json
├── README.md
└── API_DOCUMENTATION.md
```

## API Elzeard

- **Endpoint** : `GET http://elzeard.test/api/v1/photos`
- **Authentification** : Header `X-API-Key`
- **Données** : id, title, slug, image_url, thumbnail_url, date, type, description, location

Voir [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) pour les détails.

## Workflow utilisateur

1. **Galerie** : Arrivée sur la page d'accueil avec scroll automatique infini et effets WebGL
2. **Clic** : Sélection d'une photo pour accéder à sa page dédiée
3. **Détail** : Affichage de l'image en grand avec métadonnées (titre, description, lieu, date, type)
4. **Navigation** : Flèches gauche/droite du clavier pour passer à la photo suivante/précédente
5. **Retour** : Touche Escape ou bouton pour revenir à la galerie

## Effets WebGL

- Distorsion légère au scroll
- Transitions fluides des images
- Effet de parallaxe subtil

## Design

- Fond clair
- Style minimaliste

## Installation

```bash
npm install
```

## Développement

```bash
npm run dev
```

## Build production

```bash
npm run build
```
