require('dotenv').config()
const fs = require('fs')
const path = require('path')
const pool = require('../db')

async function run() {
  const migrationsDir = path.join(__dirname, '..', 'migrations')
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort()
  if (files.length === 0) {
    console.log('No migration files found')
    return
  }

  for (const file of files) {
    const full = path.join(migrationsDir, file)
    console.log('Running', file)
    const sql = fs.readFileSync(full, 'utf8')
    try {
      // split statements by ; and execute non-empty trimmed statements
      const statements = sql.split(/;\s*\n/).map(s => s.trim()).filter(Boolean)
      for (const stmt of statements) {
        await pool.execute(stmt)
      }
      console.log('Applied', file)
    } catch (err) {
      console.error('Failed to apply', file, err)
      process.exitCode = 1
      break
    }
  }

  try { await pool.end() } catch (e) {}
}

if (require.main === module) run()
