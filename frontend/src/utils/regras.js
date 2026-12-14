// Regras de validação dos formulários (Vuetify rules)
const semSinais = (v) => String(v || '').replace(/[\s-]/g, '')

export const obrigatorio = (v) =>
  (v !== null && v !== undefined && String(v).trim() !== '') || 'Campo obrigatório'

export const minimo = (n) => (v) =>
  String(v || '').trim().length >= n || `Informe pelo menos ${n} caracteres`

export const email = (v) => /^\S+@\S+\.\S+$/.test(String(v || '').trim()) || 'E-mail inválido'

export const telefone = (v) =>
  (/^[\d\s()+-]+$/.test(v || '') && String(v).replace(/\D/g, '').length >= 8) || 'Telefone inválido'

export const placa = (v) =>
  /^[A-Za-z]{3}\d[A-Za-z0-9]\d{2}$/.test(semSinais(v)) || 'Placa inválida (ex.: ABC1D23)'

export const valorPositivo = (v) =>
  (v !== '' && v !== null && Number(v) >= 0 && Number(v) <= 99999999.99) || 'Informe um valor válido'

export const dataMinima = (v) => (v || '') >= '1900-01-01' || 'Data inválida'

export const cep = (v) => !v || String(v).replace(/\D/g, '').length === 8 || 'CEP deve ter 8 dígitos'
