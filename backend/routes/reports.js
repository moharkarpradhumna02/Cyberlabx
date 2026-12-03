import express from 'express'
import { authMiddleware, supabaseAdmin } from '../middleware/auth.js'
import { strictLimiter } from '../middleware/rateLimit.js'

const router = express.Router()

// All routes in this file require authentication
router.use(authMiddleware)

/**
 * GET /api/reports
 * Fetch all reports belonging to the authenticated user.
 */
router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('security_reports')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data || [])
  } catch (err) {
    next(err)
  }
})

/**
 * POST /api/reports
 * Create a new security report for the authenticated user.
 * NEVER accepts or stores raw passwords — only scores and findings.
 */
router.post('/', strictLimiter, async (req, res, next) => {
  try {
    const { category, security_score, findings, recommendations } = req.body

    // Validate required fields
    if (!category || typeof category !== 'string') {
      return res.status(400).json({ error: 'Invalid or missing category' })
    }
    if (security_score === undefined || typeof security_score !== 'number' || security_score < 0 || security_score > 100) {
      return res.status(400).json({ error: 'security_score must be a number between 0 and 100' })
    }

    // Reject any payload containing a 'password' field — extra safety measure
    if ('password' in req.body || 'raw_password' in req.body) {
      return res.status(400).json({ error: 'Raw passwords must not be submitted' })
    }

    const { data, error } = await supabaseAdmin
      .from('security_reports')
      .insert({
        user_id: req.user.id,
        category: category.slice(0, 100),
        security_score: Math.round(security_score),
        findings: Array.isArray(findings) ? findings.slice(0, 50) : [],
        recommendations: Array.isArray(recommendations) ? recommendations.slice(0, 50) : [],
        status: 'completed',
      })
      .select()
      .single()

    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    next(err)
  }
})

/**
 * DELETE /api/reports/:id
 * Delete a report owned by the authenticated user only.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params

    // Verify ownership before deleting
    const { data: existing, error: fetchError } = await supabaseAdmin
      .from('security_reports')
      .select('id, user_id')
      .eq('id', id)
      .single()

    if (fetchError || !existing) {
      return res.status(404).json({ error: 'Report not found' })
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You do not have permission to delete this report' })
    }

    const { error } = await supabaseAdmin
      .from('security_reports')
      .delete()
      .eq('id', id)

    if (error) throw error
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

export default router
