import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import mecanicosRoutes from './routes/mecanicos.js'
import ordensRoutes from './routes/ordens.js'
import { verifyToken } from './middlewares/verifyToken.js'

const app = express()

app.use(cors())
app.use(express.json())

// Rota pública
app.use('/login', authRoutes)

// Rotas protegidas: todas exigem token válido
app.use('/mecanicos', verifyToken, mecanicosRoutes)
app.use('/ordens', verifyToken, ordensRoutes)

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada' }))

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido' })
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ erro: 'Requisição inválida' })
  }
  console.error(err)
  res.status(500).json({ erro: 'Erro interno do servidor' })
})

export default app
