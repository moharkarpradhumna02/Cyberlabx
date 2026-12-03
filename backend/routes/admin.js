import express from 'express'
import { authMiddleware, supabaseAdmin } from '../middleware/auth.js'
import { strictLimiter } from '../middleware/rateLimit.js'

const router = express.Router()

router.use(authMiddleware)

/**
 * Helper: verify the requesting user has the 'admin' role.
 */
async function requireAdmin(req, res, next) {
  try {
    const { data: profile, error } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', req.user.id)
      .single()

    if (error || !profile) {
      return res.status(403).json({ error: 'Could not verify role' })
    }
    if (profile.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' })
    }
    req.userRole = profile.role
    next()
  } catch (err) {
    next(err)
  }
}

/**
 * GET /api/admin/check-role
 * Returns the role of the authenticated user.
 */
router.get('/check-role', async (req, res, next) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', req.user.id)
      .single()

    if (error) throw error
    res.json({ role: data?.role || 'user' })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/admin/stats
 * Aggregate platform statistics — admin only.
 */
router.get('/stats', strictLimiter, requireAdmin, async (req, res, next) => {
  try {
    const [
      { count: totalUsers },
      { count: totalScans },
      { data: progressData },
    ] = await Promise.all([
      supabaseAdmin.from('profiles').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('scan_history').select('*', { count: 'exact', head: true }),
      supabaseAdmin.from('learning_progress').select('completion_status'),
    ])

    const completionRate = progressData?.length
      ? Math.round(progressData.reduce((sum, p) => sum + (p.completion_status || 0), 0) / progressData.length)
      : 0

    res.json({
      totalUsers: totalUsers || 0,
      totalScans: totalScans || 0,
      activeSessions: 0, // Supabase does not expose active session count via REST
      completionRate,
    })
  } catch (err) {
    next(err)
  }
})

/**
 * GET /api/admin/users
 * Paginated list of all users — admin only.
 * Query params: page (default 0), limit (default 20, max 100)
 */
router.get('/users', strictLimiter, requireAdmin, async (req, res, next) => {
  try {
    const page = Math.max(0, parseInt(req.query.page) || 0)
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20))
    const from = page * limit
    const to = from + limit - 1

    const { data: profiles, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('id, username, email, role, created_at')
      .range(from, to)
      .order('created_at', { ascending: false })

    if (profileError) throw profileError

    // Augment with scan counts
    const userIds = (profiles || []).map((p) => p.id)
    const { data: scanCounts } = await supabaseAdmin
      .from('scan_history')
      .select('user_id')
      .in('user_id', userIds)

    const countMap = {}
    for (const sc of scanCounts || []) {
      countMap[sc.user_id] = (countMap[sc.user_id] || 0) + 1
    }

    const enriched = (profiles || []).map((p) => ({
      ...p,
      scan_count: countMap[p.id] || 0,
    }))

    res.json(enriched)
  } catch (err) {
    next(err)
  }
})

export default router
