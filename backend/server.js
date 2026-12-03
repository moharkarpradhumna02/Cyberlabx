import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { generalLimiter } from './middleware/rateLimit.js'
import reportsRouter from './routes/reports.js'
import scansRouter from './routes/scans.js'
import adminRouter from './routes/admin.js'
import mobileRouter from './routes/mobile.js'

const app = express()
const PORT = process.env.PORT || 3001
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'

// ─── Security headers ────────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // disabled so API responses don't interfere
}))

// ─── CORS ────────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [FRONTEND_ORIGIN, 'http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}))

// ─── Body parser ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

// ─── Rate limiting ───────────────────────────────────────────────────────────
app.use(generalLimiter)

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'cyberlab-x-backend' })
})

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/reports', reportsRouter)
app.use('/api/scans', scansRouter)
app.use('/api/admin', adminRouter)
app.use('/api/mobile', mobileRouter)

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// ─── Error handler ───────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.message)
  const status = err.status || err.statusCode || 500
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
  })
})

// ─── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\x1b[32m[CYBERLAB X]\x1b[0m Backend running on http://localhost:${PORT}`)
  console.log(`\x1b[36m[CORS]\x1b[0m Allowed origin: ${FRONTEND_ORIGIN}`)
})
