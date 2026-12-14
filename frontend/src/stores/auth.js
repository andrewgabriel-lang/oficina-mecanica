import { defineStore } from 'pinia'
import { api } from '../services/api'

// Lê a data de expiração gravada dentro do JWT
function expirou(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64)).exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

function lerUsuario() {
  try {
    return JSON.parse(localStorage.getItem('usuario'))
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  // O localStorage mantém a sessão depois do F5
  state: () => ({
    token: localStorage.getItem('token'),
    usuario: lerUsuario()
  }),
  getters: {
    autenticado: (state) => Boolean(state.token)
  },
  actions: {
    async login(email, senha) {
      const dados = await api.post('/login', { email, senha })
      this.token = dados.token
      this.usuario = dados.usuario
      localStorage.setItem('token', dados.token)
      localStorage.setItem('usuario', JSON.stringify(dados.usuario))
    },
    logout() {
      this.token = null
      this.usuario = null
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
    },
    tokenValido() {
      return Boolean(this.token) && !expirou(this.token)
    }
  }
})
