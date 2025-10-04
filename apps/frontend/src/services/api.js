import { authService } from './auth'

const API_BASE_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api'

export const api = {
  async register(username, pin) {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, pin })
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Registration failed')
    }

    return response.json()
  },

  async authenticatedFetch(url, options = {}) {
    const headers = {
      ...options.headers,
      ...authService.getAuthHeaders(),
      'Content-Type': 'application/json'
    }

    const response = await fetch(`${API_BASE_URL}${url}`, {
      ...options,
      headers
    })

    if (response.status === 401) {
      authService.clearCredentials()
      window.location.href = '/login'
      throw new Error('Authentication failed')
    }

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Request failed')
    }

    return response.json()
  },

  async createRoom() {
    return this.authenticatedFetch('/rooms/create', { method: 'POST' })
  },

  async joinRoom(code) {
    return this.authenticatedFetch('/rooms/join', {
      method: 'POST',
      body: JSON.stringify({ code })
    })
  },

  async getRoom(code) {
    return this.authenticatedFetch(`/rooms/${code}`)
  }
}
