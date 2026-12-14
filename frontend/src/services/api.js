import router from '../router'
import { useAuthStore } from '../stores/auth'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function requisitar(metodo, caminho, corpo) {
  const auth = useAuthStore()
  const token = auth.token
  const headers = {}

  if (corpo) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let resposta
  try {
    resposta = await fetch(BASE + caminho, {
      method: metodo,
      headers,
      body: corpo ? JSON.stringify(corpo) : undefined
    })
  } catch {
    throw new Error('Não foi possível conectar à API. O back-end está rodando?')
  }

  const dados = await resposta.json().catch(() => ({}))

  // Token recusado: encerra a sessão e volta ao login
  if (token && (resposta.status === 401 || resposta.status === 403)) {
    auth.logout()
    router.push({ name: 'login' })
    throw new Error('Sessão encerrada. Entre novamente.')
  }

  if (!resposta.ok) throw new Error(dados.erro || 'Erro na requisição')

  return dados
}

export const api = {
  get: (caminho) => requisitar('GET', caminho),
  post: (caminho, corpo) => requisitar('POST', caminho, corpo),
  put: (caminho, corpo) => requisitar('PUT', caminho, corpo),
  delete: (caminho) => requisitar('DELETE', caminho)
}
