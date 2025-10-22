const jwt = require('jsonwebtoken')

function authMiddleware(req, res, next) {
  const cookieName = process.env.COOKIE_NAME || 'token'
  const token = req.cookies && req.cookies[cookieName]
  if (!token) return res.status(401).json({ error: 'Not authenticated' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret')
    req.user = payload
    next()
  } catch (err) {
    console.error('JWT error', err)
    res.status(401).json({ error: 'Invalid token' })
  }
}

module.exports = authMiddleware
