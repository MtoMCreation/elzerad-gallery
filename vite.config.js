import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        photo: 'photo.html',
        contact: 'contact.html',
        copyright: 'copyright.html'
      }
    }
  }
})
