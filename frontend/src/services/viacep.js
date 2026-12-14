// API pública externa: https://viacep.com.br
export async function buscarCep(cep) {
  let dados
  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: AbortSignal.timeout(8000)
    })
    if (!resposta.ok) throw new Error()
    dados = await resposta.json()
  } catch {
    throw new Error('Não foi possível consultar o ViaCEP. Digite o endereço manualmente.')
  }

  if (dados.erro) throw new Error('CEP não encontrado')

  return [dados.logradouro, dados.bairro, `${dados.localidade}/${dados.uf}`]
    .filter(Boolean)
    .join(', ')
}
