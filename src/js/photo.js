import { getPhoto } from './api/elzeard.js'
import { getPhotos, getCurrentIndex, saveCurrentIndex } from './utils/storage.js'

class PhotoPage {
  constructor() {
    this.photos = getPhotos()
    this.currentIndex = getCurrentIndex()

    this.elements = {
      loader: document.getElementById('loader'),
      image: document.getElementById('photo-image'),
      title: document.getElementById('photo-title'),
      description: document.getElementById('photo-description'),
      date: document.getElementById('photo-date'),
      location: document.getElementById('photo-location'),
      type: document.getElementById('photo-type'),
      prevBtn: document.getElementById('prev-btn'),
      nextBtn: document.getElementById('next-btn')
    }

    this.init()
  }

  async init() {
    // Récupère le slug depuis l'URL
    const params = new URLSearchParams(window.location.search)
    const slug = params.get('slug')

    if (!slug) {
      window.location.href = '/'
      return
    }

    // Trouve l'index dans la liste
    if (this.photos) {
      this.currentIndex = this.photos.findIndex(p => p.slug === slug)
      if (this.currentIndex === -1) this.currentIndex = 0
    }

    await this.loadPhoto(slug)
    this.addEventListeners()
    this.updateNavButtons()
  }

  async loadPhoto(slug) {
    try {
      const photo = await getPhoto(slug)
      this.displayPhoto(photo)
      this.elements.loader.classList.add('hidden')
    } catch (error) {
      console.error('Erreur lors du chargement de la photo:', error)
      this.elements.loader.querySelector('span').textContent = 'Photo non trouvée'
    }
  }

  displayPhoto(photo) {
    // Image
    this.elements.image.src = photo.image_url
    this.elements.image.alt = photo.title

    // Titre
    this.elements.title.textContent = photo.title
    document.title = `${photo.title} - Elzeard Gallery`

    // Description
    this.elements.description.textContent = photo.description || ''

    // Date
    if (photo.date) {
      const date = new Date(photo.date)
      this.elements.date.textContent = date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    } else {
      this.elements.date.textContent = ''
    }

    // Lieu
    if (photo.location) {
      const parts = [photo.location.city, photo.location.country].filter(Boolean)
      this.elements.location.textContent = parts.join(', ')
    } else {
      this.elements.location.textContent = ''
    }

    // Type
    this.elements.type.textContent = photo.type_label || ''
  }

  updateNavButtons() {
    if (!this.photos || this.photos.length <= 1) {
      this.elements.prevBtn.style.display = 'none'
      this.elements.nextBtn.style.display = 'none'
      return
    }

    // Les boutons sont toujours actifs (navigation circulaire)
    this.elements.prevBtn.disabled = false
    this.elements.nextBtn.disabled = false
  }

  navigate(direction) {
    if (!this.photos || this.photos.length === 0) return

    // Navigation circulaire
    if (direction === 'prev') {
      this.currentIndex = (this.currentIndex - 1 + this.photos.length) % this.photos.length
    } else {
      this.currentIndex = (this.currentIndex + 1) % this.photos.length
    }

    const photo = this.photos[this.currentIndex]
    saveCurrentIndex(this.currentIndex)

    // Update URL sans recharger
    window.history.pushState({}, '', `/photo.html?slug=${photo.slug}`)

    // Recharge la photo
    this.elements.loader.classList.remove('hidden')
    this.loadPhoto(photo.slug)
  }

  onKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      this.navigate('prev')
    } else if (event.key === 'ArrowRight') {
      this.navigate('next')
    } else if (event.key === 'Escape') {
      window.location.href = '/'
    }
  }

  addEventListeners() {
    document.addEventListener('keydown', this.onKeyDown.bind(this))
    this.elements.prevBtn.addEventListener('click', () => this.navigate('prev'))
    this.elements.nextBtn.addEventListener('click', () => this.navigate('next'))
  }
}

new PhotoPage()
