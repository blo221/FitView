import express from 'express'
import cors from 'cors'
import Database from 'better-sqlite3'
import path from 'path'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

// Initialize database
const dbPath = path.join(__dirname, '..', 'fitview.db')
const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT DEFAULT '',
    body_type TEXT DEFAULT 'male',
    body_shape TEXT DEFAULT 'average',
    skin_tone TEXT DEFAULT '#c68642',
    unit_system TEXT DEFAULT 'imperial',
    height REAL DEFAULT 70,
    weight REAL DEFAULT 170,
    neck REAL DEFAULT 15,
    shoulder_width REAL DEFAULT 18,
    chest REAL DEFAULT 40,
    waist REAL DEFAULT 34,
    hip REAL DEFAULT 38,
    inseam REAL DEFAULT 32,
    arm_length REAL DEFAULT 25,
    thigh REAL DEFAULT 22,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`)

// Get profile
app.get('/api/profile/:id', (req, res) => {
  const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(req.params.id)
  if (!profile) {
    return res.status(404).json({ error: 'Profile not found' })
  }
  res.json(profile)
})

// Get latest profile
app.get('/api/profile', (_req, res) => {
  const profile = db.prepare('SELECT * FROM profiles ORDER BY updated_at DESC LIMIT 1').get()
  res.json(profile || null)
})

// Create or update profile
app.post('/api/profile', (req, res) => {
  const b = req.body
  const existing = db.prepare('SELECT id FROM profiles ORDER BY updated_at DESC LIMIT 1').get() as any

  if (existing) {
    db.prepare(`
      UPDATE profiles SET
        name=?, body_type=?, body_shape=?, skin_tone=?, unit_system=?,
        height=?, weight=?, neck=?, shoulder_width=?, chest=?,
        waist=?, hip=?, inseam=?, arm_length=?, thigh=?,
        updated_at=datetime('now')
      WHERE id=?
    `).run(
      b.name, b.bodyType, b.bodyShape, b.skinTone, b.unitSystem,
      b.measurements.height, b.measurements.weight, b.measurements.neck,
      b.measurements.shoulderWidth, b.measurements.chest,
      b.measurements.waist, b.measurements.hip, b.measurements.inseam,
      b.measurements.armLength, b.measurements.thigh,
      existing.id
    )
    res.json({ id: existing.id, updated: true })
  } else {
    const result = db.prepare(`
      INSERT INTO profiles (name, body_type, body_shape, skin_tone, unit_system,
        height, weight, neck, shoulder_width, chest, waist, hip, inseam, arm_length, thigh)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      b.name, b.bodyType, b.bodyShape, b.skinTone, b.unitSystem,
      b.measurements.height, b.measurements.weight, b.measurements.neck,
      b.measurements.shoulderWidth, b.measurements.chest,
      b.measurements.waist, b.measurements.hip, b.measurements.inseam,
      b.measurements.armLength, b.measurements.thigh
    )
    res.json({ id: result.lastInsertRowid, created: true })
  }
})

app.listen(PORT, () => {
  console.log(`FitView server running on http://localhost:${PORT}`)
})
