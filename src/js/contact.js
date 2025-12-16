import { sendContact } from './api/elzeard.js'

const form = document.getElementById('contact-form')
const message = document.getElementById('form-message')

form.addEventListener('submit', async (e) => {
  e.preventDefault()

  // État loading
  form.classList.add('loading')
  message.textContent = ''
  message.className = 'form-message'

  const data = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    message: form.message.value.trim()
  }

  try {
    const response = await sendContact(data)
    message.textContent = response.message || 'Message envoyé avec succès.'
    message.classList.add('success')
    form.reset()
  } catch (error) {
    if (error.errors) {
      const firstError = Object.values(error.errors)[0][0]
      message.textContent = firstError
    } else {
      message.textContent = error.message || 'Une erreur est survenue.'
    }
    message.classList.add('error')
  } finally {
    form.classList.remove('loading')
  }
})
