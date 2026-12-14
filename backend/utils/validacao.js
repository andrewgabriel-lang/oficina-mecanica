// Funções de validação usadas pelos controllers

export function lerId(valor) {
  const id = Number(valor)
  return /^\d+$/.test(String(valor)) && id > 0 && id <= 2147483647 ? id : null
}

export function texto(valor, min, max) {
  if (typeof valor !== 'string') return null
  const limpo = valor.trim()
  return limpo.length >= min && limpo.length <= max ? limpo : null
}

export function dataValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const data = new Date(`${valor}T00:00:00Z`)
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(valor) && valor >= '1900-01-01'
}

// Escapa % e _ para a busca tratar esses caracteres como texto comum
export function contem(valor) {
  return `%${String(valor).replace(/[\\%_]/g, '\\$&')}%`
}
