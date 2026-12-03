import rateLimit from 'express-rate-limit'

/**
 * General rate limiter — 100 requests per 15 minutes per IP.
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
  handler: (req, res, next, options) => {
    res.status(options.statusCode).json(options.message)
  },
})

/**
 * Strict rate limiter — 10 requests per 15 minutes per IP.
 * Use on sensitive endpoints (auth, password resets, etc.)
 */
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many sensitive requests, please try again later.' },
  handler: (req, res, next, options) => {
    res.status(options.statusCode).json(options.message)
  },
})
