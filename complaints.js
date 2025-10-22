const express = require('express')
const router = express.Router()
const pool = require('./db')
const auth = require('./middleware/auth')

// Create complaint: POST /complaints
// Body: { category, description }
router.post('/', auth, async (req, res) => {
  const { category, description } = req.body || {}
  const userId = req.user && req.user.id
  if (!userId) return res.status(401).json({ error: 'Not authenticated' })
  if (!category || !description) return res.status(400).json({ error: 'category and description required' })
  try {
    const [result] = await pool.execute(
      'INSERT INTO complaints (user_id, category, description) VALUES (?, ?, ?)',
      [userId, category, description]
    )
    res.status(201).json({ id: result.insertId })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not create complaint' })
  }
})

// User history: GET /complaints/me
router.get('/me', auth, async (req, res) => {
  const userId = req.user && req.user.id
  try {
    const [rows] = await pool.execute('SELECT id, category, description, status, admin_response, created_at, reviewed_at FROM complaints WHERE user_id = ? ORDER BY created_at DESC', [userId])
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not fetch history' })
  }
})

module.exports = router
