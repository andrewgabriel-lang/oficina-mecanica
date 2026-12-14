import db from '../db/mysql.js'
import { lerId, texto } from '../utils/validacao.js'

const formatar = (m) => ({ ...m, ativo: Boolean(m.ativo) })

function validar(corpo = {}) {
  const nome = texto(corpo.nome, 3, 100)
  const especialidade = texto(corpo.especialidade, 2, 80)
  const telefone = texto(corpo.telefone, 8, 20)
  const erros = []

  if (!nome) erros.push('Nome deve ter de 3 a 100 caracteres')
  if (!especialidade) erros.push('Especialidade deve ter de 2 a 80 caracteres')
  if (!telefone || !/^[\d\s()+-]+$/.test(telefone) || telefone.replace(/\D/g, '').length < 8) {
    erros.push('Telefone inválido')
  }
  if (typeof corpo.ativo !== 'boolean') erros.push('Ativo deve ser verdadeiro ou falso')

  return { erros, valores: [nome, especialidade, telefone, corpo.ativo] }
}

export async function listar(req, res) {
  try {
    const [linhas] = await db.query('SELECT * FROM mecanicos ORDER BY nome')
    res.json(linhas.map(formatar))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao listar mecânicos' })
  }
}

export async function buscar(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido' })

    const [linhas] = await db.query('SELECT * FROM mecanicos WHERE id = ?', [id])
    if (!linhas.length) return res.status(404).json({ erro: 'Mecânico não encontrado' })

    res.json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao buscar mecânico' })
  }
}

export async function cadastrar(req, res) {
  try {
    const { erros, valores } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: erros.join('. ') })

    const [resultado] = await db.query(
      'INSERT INTO mecanicos (nome, especialidade, telefone, ativo) VALUES (?, ?, ?, ?)',
      valores
    )
    const [linhas] = await db.query('SELECT * FROM mecanicos WHERE id = ?', [resultado.insertId])
    res.status(201).json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao cadastrar mecânico' })
  }
}

export async function atualizar(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido' })

    const { erros, valores } = validar(req.body)
    if (erros.length) return res.status(400).json({ erro: erros.join('. ') })

    const [resultado] = await db.query(
      'UPDATE mecanicos SET nome = ?, especialidade = ?, telefone = ?, ativo = ? WHERE id = ?',
      [...valores, id]
    )
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Mecânico não encontrado' })

    const [linhas] = await db.query('SELECT * FROM mecanicos WHERE id = ?', [id])
    res.json(formatar(linhas[0]))
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao atualizar mecânico' })
  }
}

export async function excluir(req, res) {
  try {
    const id = lerId(req.params.id)
    if (!id) return res.status(400).json({ erro: 'Id inválido' })

    const [resultado] = await db.query('DELETE FROM mecanicos WHERE id = ?', [id])
    if (!resultado.affectedRows) return res.status(404).json({ erro: 'Mecânico não encontrado' })

    res.json({ mensagem: 'Mecânico excluído' })
  } catch (erro) {
    // Chave estrangeira: há ordens de serviço ligadas a este mecânico
    if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ erro: 'Este mecânico possui ordens de serviço e não pode ser excluído' })
    }
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao excluir mecânico' })
  }
}
