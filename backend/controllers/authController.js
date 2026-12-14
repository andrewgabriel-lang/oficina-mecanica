import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db/mysql.js'

export async function login(req, res) {
  try {
    const { email, senha } = req.body || {}
    if (typeof email !== 'string' || typeof senha !== 'string' || !email.trim() || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha' })
    }

    const [linhas] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email.trim()])
    const usuario = linhas[0]

    if (!usuario || !(await bcrypt.compare(senha, usuario.senha_hash))) {
      return res.status(401).json({ erro: 'E-mail ou senha incorretos' })
    }

    const dados = { id: usuario.id, nome: usuario.nome, email: usuario.email }
    const token = jwt.sign(dados, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    })

    res.status(200).json({ token, usuario: dados })
  } catch (erro) {
    console.error(erro)
    res.status(500).json({ erro: 'Erro ao fazer login' })
  }
}
