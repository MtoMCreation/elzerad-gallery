export default class MobileGallery {
  constructor({ el, photos }) {
    this.$container = el
    this.photos = this.shuffleArray(photos)

    this.init()
  }

  shuffleArray(array) {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  init() {
    // Créer le conteneur scrollable
    this.$container.innerHTML = ''
    this.$container.classList.add('mobile-gallery')

    // Créer la liste d'images
    this.photos.forEach((photo, index) => {
      const item = document.createElement('div')
      item.classList.add('mobile-item')

      const img = document.createElement('img')
      img.dataset.src = photo.small_url || photo.thumbnail_url || photo.image_url
      img.alt = photo.title || ''
      img.classList.add('mobile-image')

      item.appendChild(img)
      this.$container.appendChild(item)

      // Click handler pour le modal
      item.addEventListener('click', () => this.openModal(photo, img))
    })

    // Lazy loading avec Intersection Observer
    this.setupLazyLoading()
  }

  setupLazyLoading() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target
          if (img.dataset.src) {
            img.src = img.dataset.src
            img.removeAttribute('data-src')
            observer.unobserve(img)
          }
        }
      })
    }, {
      rootMargin: '200px 0px' // Précharger 200px avant
    })

    document.querySelectorAll('.mobile-image[data-src]').forEach(img => {
      observer.observe(img)
    })
  }

  openModal(photo, imgElement) {
    // Créer le backdrop
    this.modalBackdrop = document.createElement('div')
    this.modalBackdrop.classList.add('mobile-modal-backdrop')
    document.body.appendChild(this.modalBackdrop)

    // Créer l'image du modal
    this.modalImage = document.createElement('img')
    this.modalImage.classList.add('mobile-modal-image')
    this.modalImage.src = photo.image_url || imgElement.src
    this.modalImage.alt = photo.title || ''
    document.body.appendChild(this.modalImage)

    // Empêcher le scroll du body
    document.body.style.overflow = 'hidden'

    // Animation d'entrée
    requestAnimationFrame(() => {
      this.modalBackdrop.classList.add('active')
      this.modalImage.classList.add('active')
    })

    // Fermer au tap
    this.boundCloseModal = this.closeModal.bind(this)
    this.modalBackdrop.addEventListener('click', this.boundCloseModal)
    this.modalImage.addEventListener('click', this.boundCloseModal)
  }

  closeModal() {
    if (!this.modalBackdrop) return

    // Animation de sortie
    this.modalBackdrop.classList.remove('active')
    this.modalImage.classList.remove('active')

    // Nettoyer après l'animation
    setTimeout(() => {
      this.modalBackdrop.remove()
      this.modalImage.remove()
      this.modalBackdrop = null
      this.modalImage = null
      document.body.style.overflow = ''
    }, 300)
  }
}
