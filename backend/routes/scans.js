import express from 'express'
import { authMiddleware, supabaseAdmin } from '../middleware/auth.js'

const router = express.Router()

router.use(authMiddleware)

/**
 * GET /api/scans
 * Fetch scan history for the authenticated user.
 */
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('scan_history')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) throw error
    res.json(data || [])
  } catch (err) {
    next(err)
  }
})

/**
 * POST /api/scans
 * Log a new scan event for the authenticated user.
 * Accepted scan types: 'password' | 'hash' | 'usb' | 'attack'
 */
router.post('/', async (req, res, next) => {
  try {
    const { scan_type, status, metadata } = req.body

    const allowedTypes = ['password', 'hash', 'usb', 'attack', 'learning']
    if (!scan_type || !allowedTypes.includes(scan_type)) {
      return res.status(400).json({ error: `scan_type must be one of: ${allowedTypes.join(', ')}` })
    }

    // Strip any sensitive data from metadata
    const safeMetadata = metadata && typeof metadata === 'object'
      ? Object.fromEntries(
          Object.entries(metadata).filter(([k]) => !['password', 'raw', 'secret', 'key'].includes(k.toLowerCase()))
        )
      : {}

    const { data, error } = await supabaseAdmin
      .from('scan_history')
      .insert({
        user_id: req.user.id,
        scan_type,
        status: status || 'completed',
        metadata: safeMetadata,
      })
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    next(err)
  }
})

export default router
