import gsap from 'gsap'

export default class InfiniteGrid {
  constructor({ el, photos, onPhotoClick }) {
    this.$container = el
    this.photos = photos
    this.onPhotoClick = onPhotoClick
    this.imageDimensions = []

    // Configuration
    this.baseWidth = 400
    this.gap = 50
    this.buffer = 2000

    this.scroll = {
      ease: 0.06,
      current: { x: 0, y: 0 },
      target: { x: 0, y: 0 },
      last: { x: 0, y: 0 }
    }

    this.isDragging = false
    this.drag = { startX: 0, startY: 0, scrollX: 0, scrollY: 0 }

    this.mouse = {
      x: { t: 0.5, c: 0.5 },
      y: { t: 0.5, c: 0.5 },
      press: { t: 0, c: 0 }
    }

    // Colonnes virtuelles indexées (peuvent être négatives)
    this.columns = new Map()

    // Pool d'éléments DOM
    this.pool = []
    this.activeItems = new Map()

    // Compteur d'items unique
    this.itemIdCounter = 0

    // Flag pour l'intro
    this.introPlayed = false
    this.frameCount = 0

    // Configuration scroll par position souris
    this.mouseScroll = {
      deadzone: 0.4,      // Zone morte normalisée (0.4 = 40% de la distance vers le bord)
      maxSpeed: 3         // Vitesse max en pixels/frame
    }

    // Flag pour savoir si la souris est dans la fenêtre
    this.mouseInWindow = true

    // Buffer de photos récentes pour éviter les doublons visibles
    this.recentPhotos = []
    this.recentPhotosMaxSize = 30

    this.onResize = this.onResize.bind(this)
    this.onWheel = this.onWheel.bind(this)
    this.onMouseMove = this.onMouseMove.bind(this)
    this.onMouseDown = this.onMouseDown.bind(this)
    this.onMouseUp = this.onMouseUp.bind(this)
    this.onMouseEnter = this.onMouseEnter.bind(this)
    this.onMouseLeave = this.onMouseLeave.bind(this)
    this.onClick = this.onClick.bind(this)
    this.render = this.render.bind(this)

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

  getRandomPhoto() {
    // Créer une liste de photos disponibles (non présentes dans le buffer récent)
    let availableIndices = []

    for (let i = 0; i < this.photos.length; i++) {
      if (!this.recentPhotos.includes(i)) {
        availableIndices.push(i)
      }
    }

    // Si toutes les photos sont dans le buffer (cas rare avec peu de photos), utiliser toutes
    if (availableIndices.length === 0) {
      availableIndices = Array.from({ length: this.photos.length }, (_, i) => i)
    }

    // Choisir aléatoirement parmi les photos disponibles
    const photoIndex = availableIndices[Math.floor(Math.random() * availableIndices.length)]

    // Ajouter au buffer des photos récentes
    this.recentPhotos.push(photoIndex)

    // Limiter la taille du buffer
    if (this.recentPhotos.length > this.recentPhotosMaxSize) {
      this.recentPhotos.shift()
    }

    return photoIndex
  }

  async init() {
    this.photos = this.shuffleArray(this.photos)
    await this.preloadImages()

    window.addEventListener('resize', this.onResize)
    window.addEventListener('wheel', this.onWheel, { passive: false })
    window.addEventListener('mousemove', this.onMouseMove)
    this.$container.addEventListener('mousedown', this.onMouseDown)
    window.addEventListener('mouseup', this.onMouseUp)
    document.addEventListener('mouseenter', this.onMouseEnter)
    document.addEventListener('mouseleave', this.onMouseLeave)
    this.$container.addEventListener('click', this.onClick)

    this.onResize()
    this.render()
  }

  preloadImages() {
    const promises = this.photos.map((photo, index) => {
      return new Promise((resolve) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          this.imageDimensions[index] = {
            width: img.naturalWidth,
            height: img.naturalHeight,
            ratio: img.naturalWidth / img.naturalHeight
          }
          resolve()
        }
        img.onerror = () => {
          this.imageDimensions[index] = { width: 400, height: 300, ratio: 4/3 }
          resolve()
        }
        img.src = photo.small_url || photo.thumbnail_url || photo.image_url
      })
    })
    return Promise.all(promises)
  }

  createElement() {
    const el = document.createElement('div')
    el.classList.add('item')

    const wrapper = document.createElement('div')
    wrapper.classList.add('item-wrapper')
    el.appendChild(wrapper)

    const itemImage = document.createElement('div')
    itemImage.classList.add('item-image')
    wrapper.appendChild(itemImage)

    const img = new Image()
    img.crossOrigin = 'anonymous'
    itemImage.appendChild(img)

    this.$container.appendChild(el)

    return { el, wrapper, itemImage, img, active: false }
  }

  getPoolElement() {
    let item = this.pool.find(p => !p.active)
    if (!item) {
      item = this.createElement()
      this.pool.push(item)
    }
    item.active = true
    return item
  }

  releaseElement(item) {
    item.active = false
    item.el.style.display = 'none'
  }

  onResize() {
    this.winW = window.innerWidth
    this.winH = window.innerHeight

    // Dimensions des images (indépendantes de la largeur écran)
    this.scaledWidth = 380  // Largeur fixe des images en pixels
    this.scaledGap = 40     // Espacement entre les images
    this.colWidth = this.scaledWidth + this.scaledGap

    // Réinitialiser
    this.columns.clear()
    this.pool.forEach(item => {
      item.active = false
      item.el.style.display = 'none'
    })
    this.activeItems.clear()
    this.introPlayed = false
    this.frameCount = 0
    this.recentPhotos = []

    // Générer les colonnes initiales
    this.expandGrid()
  }

  // Obtenir ou créer une colonne par son index
  getOrCreateColumn(colIndex) {
    if (!this.columns.has(colIndex)) {
      this.columns.set(colIndex, {
        index: colIndex,
        x: colIndex * this.colWidth + this.scaledGap,
        items: [],
        topY: 0,
        bottomY: 0
      })
    }
    return this.columns.get(colIndex)
  }

  // Ajouter un item en bas d'une colonne
  addItemToColumnBottom(column) {
    const photoIndex = this.getRandomPhoto()
    const dim = this.imageDimensions[photoIndex] || { ratio: 4/3 }
    const h = this.scaledWidth / dim.ratio

    // Ajouter le gap avant le premier item ou après les items précédents
    const y = column.bottomY + this.scaledGap

    const item = {
      id: this.itemIdCounter++,
      colIndex: column.index,
      x: column.x,
      y: y,
      w: this.scaledWidth,
      h: h,
      photoIndex: photoIndex,
      ease: 0.5 + Math.random() * 0.5
    }

    column.items.push(item)
    column.bottomY = y + h

    // Si c'est le premier item, initialiser topY à sa position
    if (column.items.length === 1) {
      column.topY = y
    }

    return item
  }

  // Ajouter un item en haut d'une colonne
  addItemToColumnTop(column) {
    const photoIndex = this.getRandomPhoto()
    const dim = this.imageDimensions[photoIndex] || { ratio: 4/3 }
    const h = this.scaledWidth / dim.ratio

    const newY = column.topY - this.scaledGap - h

    const item = {
      id: this.itemIdCounter++,
      colIndex: column.index,
      x: column.x,
      y: newY,
      w: this.scaledWidth,
      h: h,
      photoIndex: photoIndex,
      ease: 0.5 + Math.random() * 0.5
    }

    column.items.unshift(item)
    column.topY = newY

    return item
  }

  expandGrid() {
    const scrollX = this.scroll.current.x
    const scrollY = this.scroll.current.y

    // Zone visible en coordonnées monde
    const viewLeft = -scrollX - this.buffer
    const viewRight = -scrollX + this.winW + this.buffer
    const viewTop = -scrollY - this.buffer
    const viewBottom = -scrollY + this.winH + this.buffer

    // Déterminer quelles colonnes sont nécessaires (commencer à 0 minimum)
    const firstColIndex = Math.floor((viewLeft - this.scaledGap) / this.colWidth)
    const lastColIndex = Math.ceil((viewRight - this.scaledGap) / this.colWidth)

    // Créer/étendre les colonnes nécessaires
    for (let colIndex = firstColIndex; colIndex <= lastColIndex; colIndex++) {
      const column = this.getOrCreateColumn(colIndex)

      // Étendre vers le bas si nécessaire
      while (column.bottomY < viewBottom) {
        this.addItemToColumnBottom(column)
      }

      // Étendre vers le haut si nécessaire
      while (column.topY > viewTop) {
        this.addItemToColumnTop(column)
      }
    }
  }

  intro() {
    const visibleItems = [...this.$container.querySelectorAll('.item')]
      .filter(item => item.style.display !== 'none')

    // Animation de fade in avec scale
    visibleItems.forEach((item, i) => {
      const wrapper = item.querySelector('.item-wrapper')
      gsap.set(wrapper, { opacity: 0, scale: 0.8 })
      gsap.to(wrapper, {
        duration: 0.8,
        ease: 'power2.out',
        opacity: 1,
        scale: 1,
        delay: i * 0.03
      })
    })
  }

  onWheel(e) {
    e.preventDefault()
    this.scroll.target.x -= e.deltaX * 0.5
    this.scroll.target.y -= e.deltaY * 0.5
  }

  onMouseDown(e) {
    e.preventDefault()
    this.isDragging = true
    this.hasMoved = false
    document.documentElement.classList.add('dragging')
    this.mouse.press.t = 1
    this.drag.startX = e.clientX
    this.drag.startY = e.clientY
    this.drag.scrollX = this.scroll.target.x
    this.drag.scrollY = this.scroll.target.y
  }

  onMouseUp() {
    this.isDragging = false
    document.documentElement.classList.remove('dragging')
    this.mouse.press.t = 0
  }

  onMouseMove(e) {
    this.mouse.x.t = e.clientX / this.winW
    this.mouse.y.t = e.clientY / this.winH

    if (this.isDragging) {
      const dx = e.clientX - this.drag.startX
      const dy = e.clientY - this.drag.startY
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        this.hasMoved = true
      }
      this.scroll.target.x = this.drag.scrollX + dx
      this.scroll.target.y = this.drag.scrollY + dy
    }
  }

  onMouseEnter() {
    this.mouseInWindow = true
  }

  onMouseLeave() {
    this.mouseInWindow = false
  }

  onClick(e) {
    if (this.hasMoved) return

    for (const [key, poolItem] of this.activeItems) {
      const rect = poolItem.el.getBoundingClientRect()
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        if (poolItem.photoIndex !== undefined) {
          this.openModal(poolItem, this.photos[poolItem.photoIndex])
        }
        break
      }
    }
  }

  openModal(poolItem, photo) {
    // Stocker la référence pour pouvoir fermer
    this.currentPoolItem = poolItem

    // Récupérer la position actuelle de l'image
    const rect = poolItem.el.getBoundingClientRect()
    const img = poolItem.img
    const imgRatio = rect.width / rect.height

    // Calculer la taille finale (85vh max)
    const maxHeight = this.winH * 0.85
    const maxWidth = this.winW * 0.9

    let finalW, finalH
    if (maxHeight * imgRatio > maxWidth) {
      finalW = maxWidth
      finalH = maxWidth / imgRatio
    } else {
      finalH = maxHeight
      finalW = maxHeight * imgRatio
    }

    const finalX = (this.winW - finalW) / 2
    const finalY = (this.winH - finalH) / 2

    // Créer le backdrop
    this.modalBackdrop = document.createElement('div')
    this.modalBackdrop.classList.add('modal-backdrop')
    document.body.appendChild(this.modalBackdrop)

    // Créer le clone de l'image pour l'animation
    this.modalImage = document.createElement('div')
    this.modalImage.classList.add('modal-image')
    this.modalImage.style.width = `${rect.width}px`
    this.modalImage.style.height = `${rect.height}px`
    this.modalImage.style.left = `${rect.left}px`
    this.modalImage.style.top = `${rect.top}px`

    const cloneImg = new Image()
    cloneImg.src = photo.image_url || img.src
    cloneImg.style.width = '100%'
    cloneImg.style.height = '100%'
    cloneImg.style.objectFit = 'contain'
    this.modalImage.appendChild(cloneImg)
    document.body.appendChild(this.modalImage)

    // Cacher l'original
    poolItem.el.style.visibility = 'hidden'

    // Stocker les dimensions finales pour la fermeture
    this.modalFinal = { w: finalW, h: finalH, x: finalX, y: finalY }
    this.modalStart = { w: rect.width, h: rect.height, x: rect.left, y: rect.top }

    // Timeline GSAP pour ouverture
    gsap.to(this.modalBackdrop, {
      opacity: 1,
      duration: 0.3,
      ease: 'power2.out'
    })

    gsap.to(this.modalImage, {
      width: finalW,
      height: finalH,
      left: finalX,
      top: finalY,
      duration: 0.4,
      ease: 'power3.out'
    })

    // Event listeners pour fermer
    this.boundCloseModal = this.closeModal.bind(this)
    this.modalBackdrop.addEventListener('click', this.boundCloseModal)
    this.modalImage.addEventListener('click', this.boundCloseModal)
    this.boundCloseOnEscape = this.closeOnEscape.bind(this)
    document.addEventListener('keydown', this.boundCloseOnEscape)
  }

  closeOnEscape(e) {
    if (e.key === 'Escape') {
      this.closeModal()
    }
  }

  closeModal() {
    if (!this.modalBackdrop) return

    // Recalculer la position actuelle de l'élément original (peut avoir bougé avec le scroll)
    const rect = this.currentPoolItem.el.getBoundingClientRect()

    // Timeline GSAP pour fermeture
    gsap.to(this.modalBackdrop, {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in'
    })

    gsap.to(this.modalImage, {
      width: rect.width,
      height: rect.height,
      left: rect.left,
      top: rect.top,
      duration: 0.4,
      ease: 'power3.inOut',
      onComplete: () => {
        // Nettoyer
        this.modalBackdrop.remove()
        this.modalImage.remove()
        this.currentPoolItem.el.style.visibility = 'visible'
        this.modalBackdrop = null
        this.modalImage = null
        document.removeEventListener('keydown', this.boundCloseOnEscape)
      }
    })
  }

  render() {
    // Scroll par position de souris (seulement si pas en train de drag et souris dans la fenêtre)
    if (!this.isDragging && this.mouseInWindow) {
      const centerX = this.winW / 2
      const centerY = this.winH / 2
      const mouseX = this.mouse.x.t * this.winW
      const mouseY = this.mouse.y.t * this.winH

      const dx = mouseX - centerX
      const dy = mouseY - centerY

      // Normaliser par les dimensions de l'écran (-1 à 1 sur chaque axe)
      const normalizedDx = dx / centerX
      const normalizedDy = dy / centerY

      // Distance normalisée (1 = au bord, quelle que soit la direction)
      const normalizedDistance = Math.sqrt(normalizedDx * normalizedDx + normalizedDy * normalizedDy)

      if (normalizedDistance > this.mouseScroll.deadzone) {
        // Distance effective au-delà de la zone morte
        const effectiveDistance = normalizedDistance - this.mouseScroll.deadzone
        const maxEffectiveDistance = 1 - this.mouseScroll.deadzone

        // Direction en pixels pour appliquer le scroll
        const pixelDistance = Math.sqrt(dx * dx + dy * dy)
        const dirX = dx / pixelDistance
        const dirY = dy / pixelDistance

        // Calculer la vitesse avec courbe quadratique pour fluidité
        const speedFactor = Math.min(effectiveDistance / maxEffectiveDistance, 1)
        const easedFactor = speedFactor * speedFactor // Courbe quadratique
        const speed = easedFactor * this.mouseScroll.maxSpeed

        // Appliquer au scroll (négatif car on déplace le contenu)
        this.scroll.target.x -= dirX * speed
        this.scroll.target.y -= dirY * speed
      }
    }

    // Interpolation du scroll
    this.scroll.current.x += (this.scroll.target.x - this.scroll.current.x) * this.scroll.ease
    this.scroll.current.y += (this.scroll.target.y - this.scroll.current.y) * this.scroll.ease

    this.mouse.x.c += (this.mouse.x.t - this.mouse.x.c) * 0.04
    this.mouse.y.c += (this.mouse.y.t - this.mouse.y.c) * 0.04
    this.mouse.press.c += (this.mouse.press.t - this.mouse.press.c) * 0.04

    // Étendre la grille si nécessaire
    this.expandGrid()

    const scrollX = this.scroll.current.x
    const scrollY = this.scroll.current.y

    // Zone visible avec buffer réduit pour l'affichage
    const displayBuffer = 500
    const viewLeft = -displayBuffer
    const viewRight = this.winW + displayBuffer
    const viewTop = -displayBuffer
    const viewBottom = this.winH + displayBuffer

    const visibleKeys = new Set()

    // Parcourir toutes les colonnes et leurs items
    for (const [colIndex, column] of this.columns) {
      column.items.forEach(item => {
        const screenX = item.x + scrollX
        const screenY = item.y + scrollY

        // Vérifier si visible
        if (
          screenX + item.w < viewLeft ||
          screenX > viewRight ||
          screenY + item.h < viewTop ||
          screenY > viewBottom
        ) {
          return
        }

        const key = `${item.id}`
        visibleKeys.add(key)

        let poolItem = this.activeItems.get(key)

        if (!poolItem) {
          poolItem = this.getPoolElement()
          this.activeItems.set(key, poolItem)

          // Configurer l'élément
          const photo = this.photos[item.photoIndex]
          poolItem.img.src = photo.small_url || photo.thumbnail_url || photo.image_url
          poolItem.img.alt = photo.title
          poolItem.el.style.width = `${item.w}px`
          poolItem.itemImage.style.width = `${item.w}px`
          poolItem.itemImage.style.height = `${item.h}px`
          poolItem.el.style.display = 'block'
          poolItem.photoIndex = item.photoIndex
        }

        // Effet parallax (utilise la largeur pour les deux axes pour uniformiser)
        const parallaxX = (this.mouse.x.c - 0.5) * item.w * 0.3 * item.ease
        const parallaxY = (this.mouse.y.c - 0.5) * item.w * 0.3 * item.ease

        const finalX = screenX + parallaxX
        const finalY = screenY + parallaxY

        poolItem.el.style.transform = `translate(${finalX}px, ${finalY}px)`
        poolItem.img.style.transform = `scale(${1.15 + 0.1 * this.mouse.press.c * item.ease}) translate(${-this.mouse.x.c * item.ease * 5}%, ${-this.mouse.y.c * item.ease * 5}%)`
      })
    }

    // Libérer les éléments non visibles
    for (const [key, poolItem] of this.activeItems) {
      if (!visibleKeys.has(key)) {
        this.releaseElement(poolItem)
        this.activeItems.delete(key)
      }
    }

    this.scroll.last.x = this.scroll.current.x
    this.scroll.last.y = this.scroll.current.y

    // Lancer l'intro après quelques frames pour s'assurer que les éléments sont rendus
    this.frameCount++
    if (!this.introPlayed && this.frameCount > 5 && this.activeItems.size > 0) {
      this.introPlayed = true
      this.intro()
    }

    requestAnimationFrame(this.render)
  }

  destroy() {
    window.removeEventListener('resize', this.onResize)
    window.removeEventListener('wheel', this.onWheel)
    window.removeEventListener('mousemove', this.onMouseMove)
    this.$container.removeEventListener('mousedown', this.onMouseDown)
    window.removeEventListener('mouseup', this.onMouseUp)
    document.removeEventListener('mouseenter', this.onMouseEnter)
    document.removeEventListener('mouseleave', this.onMouseLeave)
    this.$container.removeEventListener('click', this.onClick)
  }
}
