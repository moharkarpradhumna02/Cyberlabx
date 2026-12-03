/**
 * passwordUtils.js
 * Pure functions for password analysis — no network calls, no state.
 */

const SEQUENTIAL_PATTERNS = [
  'abcdefghijklmnopqrstuvwxyz',
  'qwertyuiopasdfghjklzxcvbnm',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '01234567890',
]

const COMMON_SUBSTITUTIONS = {
  '@': 'a', '3': 'e', '1': 'i', '0': 'o', '5': 's',
  '7': 't', '4': 'a', '$': 's', '!': 'i',
}

const COMMON_PATTERNS = [
  'password', 'passw0rd', 'p@ssword', 'p@ssw0rd',
  'qwerty', 'admin', 'letmein', 'welcome', 'monkey',
  '123456', 'dragon', 'master', 'sunshine', 'princess',
]

/**
 * Compute Shannon entropy for a password.
 * @param {string} password
 * @returns {number} Entropy in bits.
 */
export function calculateEntropy(password) {
  if (!password) return 0
  const len = password.length
  let charsetSize = 0
  if (/[a-z]/.test(password)) charsetSize += 26
  if (/[A-Z]/.test(password)) charsetSize += 26
  if (/[0-9]/.test(password)) charsetSize += 10
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32
  if (charsetSize === 0) return 0
  return Math.floor(len * Math.log2(charsetSize))
}

/**
 * Detect sequential character patterns.
 * @param {string} password
 * @returns {string[]}
 */
function detectSequential(password) {
  const found = []
  const lower = password.toLowerCase()
  for (const seq of SEQUENTIAL_PATTERNS) {
    for (let i = 0; i <= seq.length - 3; i++) {
      const chunk = seq.slice(i, i + 3)
      if (lower.includes(chunk)) {
        found.push(`Sequential characters detected: "${chunk}"`)
      }
    }
  }
  return [...new Set(found)]
}

/**
 * Detect repeated character sequences.
 * @param {string} password
 * @returns {string[]}
 */
function detectRepeated(password) {
  const found = []
  const repeatMatch = password.match(/(.)\1{2,}/g)
  if (repeatMatch) {
    repeatMatch.forEach((m) => {
      found.push(`Repeated characters: "${m}"`)
    })
  }
  return found
}

/**
 * Detect leet-speak substitutions that make common words.
 * @param {string} password
 * @returns {string[]}
 */
function detectSubstitutions(password) {
  let normalized = password.toLowerCase()
  for (const [sub, real] of Object.entries(COMMON_SUBSTITUTIONS)) {
    normalized = normalized.split(sub).join(real)
  }
  for (const common of COMMON_PATTERNS) {
    if (normalized.includes(common)) {
      return [`Common word after substitution: "${common}"`]
    }
  }
  return []
}

/**
 * Detect common patterns.
 * @param {string} password
 * @returns {string[]}
 */
function detectCommonPatterns(password) {
  const lower = password.toLowerCase()
  return COMMON_PATTERNS.filter((p) => lower.includes(p)).map(
    (p) => `Common pattern detected: "${p}"`
  )
}

/**
 * Analyze a password and return a detailed report.
 * @param {string} password
 * @returns {{
 *   score: number,
 *   entropy: number,
 *   length: number,
 *   hasUpper: boolean,
 *   hasLower: boolean,
 *   hasNumber: boolean,
 *   hasSymbol: boolean,
 *   patterns: string[],
 *   recommendations: string[],
 * }}
 */
export function analyzePassword(password) {
  if (!password) {
    return {
      score: 0, entropy: 0, length: 0,
      hasUpper: false, hasLower: false, hasNumber: false, hasSymbol: false,
      patterns: [], recommendations: [],
    }
  }

  const hasUpper = /[A-Z]/.test(password)
  const hasLower = /[a-z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasSymbol = /[^a-zA-Z0-9]/.test(password)
  const length = password.length
  const entropy = calculateEntropy(password)

  const patterns = [
    ...detectSequential(password),
    ...detectRepeated(password),
    ...detectSubstitutions(password),
    ...detectCommonPatterns(password),
  ]

  // Score (0–100)
  let score = 0
  if (length >= 8) score += 10
  if (length >= 12) score += 15
  if (length >= 16) score += 15
  if (length >= 20) score += 10
  if (hasUpper) score += 10
  if (hasLower) score += 10
  if (hasNumber) score += 10
  if (hasSymbol) score += 15
  if (entropy >= 60) score += 15
  else if (entropy >= 40) score += 10
  else if (entropy >= 25) score += 5

  // Deduct for patterns
  score -= patterns.length * 8

  score = Math.min(100, Math.max(0, score))

  const recommendations = []
  if (length < 12) recommendations.push('Use at least 12 characters')
  if (length < 16) recommendations.push('Aim for 16+ characters for stronger security')
  if (!hasUpper) recommendations.push('Add uppercase letters (A–Z)')
  if (!hasLower) recommendations.push('Add lowercase letters (a–z)')
  if (!hasNumber) recommendations.push('Add numbers (0–9)')
  if (!hasSymbol) recommendations.push('Add special characters (!@#$%^&*)')
  if (patterns.length > 0) recommendations.push('Avoid predictable patterns and common words')
  if (entropy < 50) recommendations.push('Increase character variety to raise entropy')
  if (recommendations.length === 0) recommendations.push('Great password! Store it securely using a password manager.')

  return { score, entropy, length, hasUpper, hasLower, hasNumber, hasSymbol, patterns, recommendations }
}

/**
 * Map score to a human-readable label.
 * @param {number} score
 * @returns {'Very Weak'|'Weak'|'Medium'|'Strong'|'Very Strong'}
 */
export function getStrengthLabel(score) {
  if (score < 20) return 'Very Weak'
  if (score < 40) return 'Weak'
  if (score < 60) return 'Medium'
  if (score < 80) return 'Strong'
  return 'Very Strong'
}

/**
 * Map score to a Tailwind color class.
 * @param {number} score
 * @returns {string}
 */
export function getStrengthColor(score) {
  if (score < 20) return 'text-red-500'
  if (score < 40) return 'text-orange-500'
  if (score < 60) return 'text-yellow-400'
  if (score < 80) return 'text-blue-400'
  return 'text-primary'
}

/**
 * Map score to a hex color for use in non-Tailwind contexts.
 * @param {number} score
 * @returns {string}
 */
export function getStrengthHex(score) {
  if (score < 20) return '#EF4444'
  if (score < 40) return '#F97316'
  if (score < 60) return '#FACC15'
  if (score < 80) return '#60A5FA'
  return '#00FF88'
}

/**
 * Estimate crack time based on entropy.
 * @param {number} entropy - Entropy in bits.
 * @returns {string} Human-readable estimate.
 */
export function estimateCrackTime(entropy) {
  // Assuming 10 billion guesses/second (modern GPU cluster)
  const guessesPerSecond = 1e10
  const combinations = Math.pow(2, entropy)
  const seconds = combinations / guessesPerSecond / 2 // average

  if (seconds < 1) return 'Instantly'
  if (seconds < 60) return `${Math.round(seconds)} seconds`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
  if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`
  if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`
  if (seconds < 3.154e9) return `${Math.round(seconds / 31536000)} years`
  return 'Centuries'
}
