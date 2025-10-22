const express = require('express')
const router = express.Router()
const pool = require('./db')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const COOKIE_NAME = process.env.COOKIE_NAME || 'token'

// Register: POST /auth/register
// Body: { username, password, role, email }
router.post('/register', async (req, res) => {
  const { username, password, role, email } = req.body || {}
  if (!username || !password || !email) return res.status(400).json({ error: 'username, password and email required' })

  // basic email validation
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRe.test(email)) return res.status(400).json({ error: 'invalid email' })

  try {
    // ensure username or email is unique
    const [existing] = await pool.execute('SELECT id, username, email FROM users WHERE username = ? OR email = ? LIMIT 1', [username, email])
    if (existing && existing.length > 0) {
      const e = existing[0]
      if (e.username === username) return res.status(409).json({ error: 'username already taken' })
      if (e.email === email) return res.status(409).json({ error: 'email already registered' })
    }

    const hashed = await bcrypt.hash(password, 10)
    const [result] = await pool.execute(
      'INSERT INTO users (username, password, role, email) VALUES (?, ?, ?, ?)',
      [username, hashed, role || 2, email]
    )
    res.status(201).json({ id: result.insertId, username, email })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Registration failed' })
  }
})

// Login: POST /auth/login
// Body: { username, password }
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) return res.status(400).json({ error: 'username and password required' })
  try {
    const [rows] = await pool.execute('SELECT id, username, password, role FROM users WHERE username = ? LIMIT 1', [username])
    if (!rows || rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' })
    const user = rows[0]
    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(401).json({ error: 'Invalid credentials' })

    const payload = { id: user.id, username: user.username, role: user.role }
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'change_this_secret', { expiresIn: '7d' })

    // set httpOnly cookie
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json({ id: user.id, username: user.username, role: user.role })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Login failed' })
  }
})

// Logout: POST /auth/logout

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME)
  res.json({ ok: true })
})

module.exports = router
