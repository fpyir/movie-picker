const STORAGE_KEYS = {
  USERNAME: 'movie_picker_username',
  PIN: 'movie_picker_pin'
}

export const authService = {
  getCredentials() {
    const username = localStorage.getItem(STORAGE_KEYS.USERNAME)
    const pin = localStorage.getItem(STORAGE_KEYS.PIN)
    return { username, pin }
  },

  setCredentials(username, pin) {
    localStorage.setItem(STORAGE_KEYS.USERNAME, username)
    localStorage.setItem(STORAGE_KEYS.PIN, pin)
  },

  clearCredentials() {
    localStorage.removeItem(STORAGE_KEYS.USERNAME)
    localStorage.removeItem(STORAGE_KEYS.PIN)
  },

  isAuthenticated() {
    const { username, pin } = this.getCredentials()
    return !!(username && pin)
  },

  getAuthHeaders() {
    const { username, pin } = this.getCredentials()
    return {
      'x-username': username || '',
      'x-pin': pin || ''
    }
  }
}
