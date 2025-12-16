# API Elzeard

## Authentification

Header requis sur toutes les requêtes :
```
X-API-Key: 645c64541a6eea227e758be7860c375caf8c6a9b1649540bab0b6e14d3ce91db
```

## Endpoints

### Liste de toutes les photos
```
GET https://elzeard.studio/api/v1/photos
```

### Détail d'une photo
```
GET https://elzeard.studio/api/v1/photos/{slug}
```

## Format de réponse

```json
{
  "data": [{
    "id": 1,
    "title": "Coucher de soleil",
    "slug": "coucher-de-soleil",
    "image_url": "https://elzeard.studio/storage/photos/xxx_original.avif",
    "thumbnail_url": "https://elzeard.studio/storage/photos/xxx_thumb.avif",
    "date": "2024-06-15T00:00:00+00:00",
    "type": "analog",
    "type_label": "Argentique",
    "description": "Description...",
    "location": { "country": "France", "city": "Paris", "info": null },
    "created_at": "2024-12-15T15:03:16+00:00"
  }]
}
```

## Notes
- Photos triées par date décroissante
- `type` : `analog` ou `digital` (nullable)
- Tous les champs sauf `id`, `title`, `slug`, `created_at` peuvent être null
- CORS activé pour tous les domaines
