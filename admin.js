const express = require('express')
const router = express.Router()
const pool = require('./db')
const auth = require('./middleware/auth')
const isAdmin = require('./middleware/isAdmin')

// List all complaints: GET /admin/complaints
router.get('/complaints', auth, isAdmin, async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT c.id, c.user_id, u.username, c.category, c.description, c.status, c.admin_response, c.created_at, c.reviewed_at FROM complaints c JOIN users u ON u.id = c.user_id ORDER BY c.created_at DESC')
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not fetch complaints' })
  }
})

// Admin respond to complaint: POST /admin/complaints/:id/respond
// Body: { admin_response }
router.post('/complaints/:id/respond', auth, isAdmin, async (req, res) => {
  const id = req.params.id
  const { admin_response } = req.body || {}
  if (!admin_response) return res.status(400).json({ error: 'admin_response required' })
  try {
    const [result] = await pool.execute('UPDATE complaints SET admin_response = ?, status = ?, reviewed_at = NOW() WHERE id = ?', [admin_response, 'reviewed', id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Complaint not found' })
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Could not respond to complaint' })
  }
})

module.exports = router
