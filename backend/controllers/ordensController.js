import db from '../db/mysql.js'
import { lerId, texto, dataValida, contem } from '../utils/validacao.js'

const SELECT = `
  SELECT o.id, o.cliente_nome AS clienteNome, o.veiculo, o.placa, o.descricao, o.valor,
         o.data_entrada AS dataEntrada, o.concluida, o.cep, o.endereco,
         o.mecanico_id AS mecanicoId, m.nome AS mecanicoNome
    FROM ordens_servico o
    JOIN mecanicos m ON m.id = o.mecanico_id`

const formatar = (o) => ({ ...o, concluida: Boolean(o.concluida) })

function validar(corpo = {}) {
  const clienteNome = texto(corpo.clienteNome, 3, 100)
  const veiculo = texto(corpo.veiculo, 2, 100)
  const placa = typeof corpo.placa === 'string' ? corpo.placa.replace(/[\s-]/g, '').toUpperCase() : ''
  const descricao = texto(corpo.descricao, 5, 1000)
  const valor = corpo.valor
  const cep = typeof corpo.cep === 'string' ? corpo.cep.replace(/\D/g, '') : ''
  const endereco = typeof corpo.endereco === 'string' ? corpo.endereco.trim() : ''
  const mecanicoId = lerId(corpo.mecanicoId)
  const erros = []

  if (!clienteNome) erros.push('Nome do cliente deve ter de 3 a 100 caracteres')
  if (!veiculo) erros.push('Veículo deve ter de 2 a 100 caracteres')
  if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(placa)) erros.push('Placa inválida (ex.: ABC1D23 ou ABC1234)')
  if (!descricao) erros.push('Descrição deve ter de 5 a 1000 caracteres')
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0 || valor > 99999999.99) {
    erros.push('Valor deve ser um número maior ou igual a zero')
  }
  if (!dataValida(corpo.dataEntrada)) erros.push('Data de entrada inválida')
  if (typeof corpo.concluida !== 'boolean') erros.push('Concluída deve ser verdadeiro ou falso')
  if (cep && cep.length !== 8) erros.push('CEP deve ter 8 dígitos')
  if (endereco.length > 200) erros.push('Endereço deve ter no máximo 200 caracteres')
  if (!mecanicoId) erros.push('Selecione um mecânico')

  return {
    erros,
    mecanicoId,
    valores: [clienteNome, veiculo, placa, descricao, valor, corpo.dataEntrada,
      corpo.concluida, cep || null, endereco || null, mecanicoId]
  }
}

async function mecanicoExiste(id) {
  const [linhas] = await db.query('SELECT id FROM mecanicos WHERE id = ?', [id])
  return linhas.length > 0
}

// GET /ordens?cliente=ana&placa=abc&mecanicoId=1&concluida=false
export async function listar(req, res) {
  try {
    const { cliente, placa, mecanicoId, concluida } = req.query
    const condicoes = []
    const parametros = []

    if (cliente) {
      condicoes.push('o.cliente_nome LIKE ?')
      parametros.push(contem(cliente))
    }
    if (placa) {
      condicoes.push('o.placa LIKE ?')
      parametros.push(contem(String(placa).replace(/[\s-]/g, '')))
    }
    if (mecanicoId) {
      const id = lerId(mecanicoId)
      if (!id) return res.status(400).json({ erro: 'Filtro mecanicoId inválido' })
      condicoes.push('o.mecanico_id = ?')
      parametros.push(id)
    }
    if (concluida !== undefined && concluida !== '') {
      if (!['true', 'false'].includes(concluida)) {
        return res.status(400).json({ erro: 'Filtro concluida deve ser true ou false' })
      }
      condicoes.push('o.concluida = ?')
      parametros.push(concluida === 'true')
    }

    // Só trechos fixos entram no SQL; os valores vão nos parâmetros ?
    const where = condicoes.length ? ` WHERE ${condicoes.join(' AND ')}` : ''
    const [linhas] = await db.query(`${SELECT}${where} ORDER BY o.data_entrada DESC, o.id DESC`, parametros)

    res.json(linhas.map(formatar))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao listar ordens de serviço' })
  }
}

export async function buscar(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido' })

    const [linhas] = await db.query(`${SELECT} WHERE o.id = ?`, [id])
    if (!linhas.length) return res.status(404).json({ erro: 'Ordem de serviço não encontrada' })

    res.json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao buscar ordem de serviço' })
  }
}

export async function cadastrar(req, res) {
  try {
    const { erros, valores, mecanicoId } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: erros.join('. ') })
    if (!(await mecanicoExiste(mecanicoId))) return res.status(400).json({ erro: 'Mecânico não existe' })

    const [resultado] = await db.query(
      `INSERT INTO ordens_servico
         (cliente_nome, veiculo, placa, descricao, valor, data_entrada, concluida, cep, endereco, mecanico_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      valores
    )
    const [linhas] = await db.query(`${SELECT} WHERE o.id = ?`, [resultado.insertId])
    res.status(201).json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao cadastrar ordem de serviço' })
  }
}

export async function atualizar(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido' })

    const { erros, valores, mecanicoId } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: erros.join('. ') })
    if (!(await mecanicoExiste(mecanicoId))) return res.status(400).json({ erro: 'Mecânico não existe' })

    const [resultado] = await db.query(
      `UPDATE ordens_servico SET cliente_nome = ?, veiculo = ?, placa = ?, descricao = ?, valor = ?,
         data_entrada = ?, concluida = ?, cep = ?, endereco = ?, mecanico_id = ?
       WHERE id = ?`,
      [...valores, id]
    )
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Ordem de serviço não encontrada' })

    const [linhas] = await db.query(`${SELECT} WHERE o.id = ?`, [id])
    res.json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao atualizar ordem de serviço' })
  }
}

export async function excluir(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido' })

    const [resultado] = await db.query('DELETE FROM ordens_servico WHERE id = ?', [id])
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Ordem de serviço não encontrada' })

    res.json({ mensagem: 'Ordem de serviço excluída' })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao excluir ordem de serviço' })
  }
}
