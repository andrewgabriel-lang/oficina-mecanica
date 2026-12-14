import 'dotenv/config'
import app from './index.js'

if (!process.env.JWT_SECRET) {
  console.error('Defina JWT_SECRET no arquivo .env (veja .env.example).')
  process.exit(1)
}

const porta = process.env.PORT || 3000
app.listen(porta, () => console.log(`API em http://localhost:${porta}`))
