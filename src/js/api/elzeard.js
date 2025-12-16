const API_BASE_URL = 'https://elzeard.studio/api/v1'
const API_KEY = '645c64541a6eea227e758be7860c375caf8c6a9b1649540bab0b6e14d3ce91db'

const headers = {
  'X-API-Key': API_KEY,
  'Content-Type': 'application/json'
}

export async function getPhotos() {
  const response = await fetch(`${API_BASE_URL}/photos`, { headers })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  const json = await response.json()
  return json.data
}

export async function getPhoto(slug) {
  const response = await fetch(`${API_BASE_URL}/photos/${slug}`, { headers })

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`)
  }

  const json = await response.json()
  return json.data
}

export async function sendContact({ name, email, message }) {
  const response = await fetch(`${API_BASE_URL}/contact`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ name, email, message })
  })

  const json = await response.json()

  if (!response.ok) {
    throw { status: response.status, ...json }
  }

  return json
}
