const PHOTOS_KEY = 'elzeard_photos'
const CURRENT_INDEX_KEY = 'elzeard_current_index'

export function savePhotos(photos) {
  sessionStorage.setItem(PHOTOS_KEY, JSON.stringify(photos))
}

export function getPhotos() {
  const data = sessionStorage.getItem(PHOTOS_KEY)
  return data ? JSON.parse(data) : null
}

export function saveCurrentIndex(index) {
  sessionStorage.setItem(CURRENT_INDEX_KEY, index.toString())
}

export function getCurrentIndex() {
  const index = sessionStorage.getItem(CURRENT_INDEX_KEY)
  return index ? parseInt(index, 10) : 0
}

export function findPhotoIndex(photos, slug) {
  return photos.findIndex(p => p.slug === slug)
}
