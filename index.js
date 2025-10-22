require('dotenv').config();
const express = require('express')
const pool = require('./db')
const cookieParser = require('cookie-parser')
const authRouter = require('./auth')
const authMiddleware = require('./middleware/auth')
const complaintsRouter = require('./complaints')
const adminRouter = require('./admin')
const app = express()
const port = process.env.PORT || 3000

app.use(express.json())
app.use(cookieParser())

app.get('/', (req, res) => {
  res.send('Hello World!')
})

// mount auth routes
app.use('/auth', authRouter)

// complaints (user)
app.use('/complaints', complaintsRouter)

// admin
app.use('/admin', adminRouter)

// protected example route
app.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user })
})

// Example route that queries the `users` table safely
app.get('/users', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name, email FROM users LIMIT 100')
    res.json(rows)
  } catch (err) {
    console.error('DB error', err)
    res.status(500).json({ error: 'Database error' })
  }
})

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
