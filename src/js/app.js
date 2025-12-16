import { getPhotos } from './api/elzeard.js'
import { savePhotos, saveCurrentIndex, findPhotoIndex } from './utils/storage.js'
import InfiniteGrid from './components/InfiniteGrid.js'

async function init() {
  const container = document.getElementById('images')
  const loader = document.getElementById('loader')

  try {
    const photos = await getPhotos()
    console.log('Photos chargées:', photos.length)

    savePhotos(photos)

    // Initialiser la grille infinie
    new InfiniteGrid({
      el: container,
      photos: photos,
      onPhotoClick: (photo) => {
        const index = findPhotoIndex(photos, photo.slug)
        saveCurrentIndex(index)
        window.location.href = `/photo.html?slug=${photo.slug}`
      }
    })

    // Cacher le loader
    loader.classList.add('hidden')

  } catch (error) {
    console.error('Erreur:', error)
    loader.querySelector('span').textContent = 'Erreur de chargement'
  }
}

init()
