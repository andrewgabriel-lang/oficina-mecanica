import jwt from 'jsonwebtoken'

export function verifyToken(req, res, next) {
  const [tipo, token, ...resto] = (req.headers.authorization || '').split(' ')

  if (tipo !== 'Bearer' || !token || resto.length > 0) {
    return res.status(401).json({ erro: 'Token ausente ou mal formado' })
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    next()
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado' })
  }
}
