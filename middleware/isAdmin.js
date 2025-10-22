module.exports = function isAdmin(req, res, next) {
  const user = req.user
  if (!user) return res.status(401).json({ error: 'Not authenticated' })
  if (user.role !== 1) return res.status(403).json({ error: 'Admin only' })
  next()
}
