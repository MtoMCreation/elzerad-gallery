import { getPhotos } from './api/elzeard.js'
import { savePhotos, saveCurrentIndex, findPhotoIndex } from './utils/storage.js'
import InfiniteGrid from './components/InfiniteGrid.js'
import MobileGallery from './components/MobileGallery.js'

function isMobile() {
  // Détection basée sur la largeur ET la présence de touch
  const smallScreen = window.matchMedia('(max-width: 768px)').matches
  const touchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  return smallScreen && touchDevice
}

async function init() {
  const container = document.getElementById('images')
  const loader = document.getElementById('loader')

  try {
    const photos = await getPhotos()
    console.log('Photos chargées:', photos.length)

    savePhotos(photos)

    // Choisir le composant selon le device
    if (isMobile()) {
      document.body.classList.add('is-mobile')
      new MobileGallery({
        el: container,
        photos: photos
      })
    } else {
      new InfiniteGrid({
        el: container,
        photos: photos
      })
    }

    // Cacher le loader
    loader.classList.add('hidden')

  } catch (error) {
    console.error('Erreur:', error)
    loader.querySelector('span').textContent = 'Erreur de chargement'
  }
}

init()
