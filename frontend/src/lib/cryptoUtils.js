/**
 * cryptoUtils.js
 * Cryptographic utility functions using the Web Crypto API.
 * All operations are performed client-side — no data leaves the browser.
 */

/**
 * Hash text using the Web Crypto API.
 * @param {string} text - The input string to hash.
 * @param {'SHA-1'|'SHA-256'|'SHA-384'|'SHA-512'} algo - Hashing algorithm.
 * @returns {Promise<string>} Lowercase hex string of the hash digest.
 */
export async function hashSHA(text, algo = 'SHA-256') {
  const encoder = new TextEncoder()
  const data = encoder.encode(text)
  const hashBuffer = await crypto.subtle.digest(algo, data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

/**
 * Generate a cryptographically secure random password.
 * @param {number} length - Desired password length (8–128).
 * @param {{ uppercase?: boolean, lowercase?: boolean, numbers?: boolean, symbols?: boolean }} options
 * @returns {string} The generated password.
 */
export function generateSecurePassword(length = 16, options = {}) {
  const {
    uppercase = true,
    lowercase = true,
    numbers = true,
    symbols = true,
  } = options

  const charsets = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  }

  let charset = ''
  const required = []

  if (uppercase) {
    charset += charsets.uppercase
    required.push(randomChar(charsets.uppercase))
  }
  if (lowercase) {
    charset += charsets.lowercase
    required.push(randomChar(charsets.lowercase))
  }
  if (numbers) {
    charset += charsets.numbers
    required.push(randomChar(charsets.numbers))
  }
  if (symbols) {
    charset += charsets.symbols
    required.push(randomChar(charsets.symbols))
  }

  if (!charset) {
    charset = charsets.lowercase
    required.push(randomChar(charsets.lowercase))
  }

  const remaining = length - required.length
  const password = []

  for (let i = 0; i < remaining; i++) {
    password.push(randomChar(charset))
  }

  // Merge and shuffle
  const combined = [...required, ...password]
  return shuffleArray(combined).join('')
}

/**
 * Pick a random character from a string using crypto.getRandomValues.
 * @param {string} str
 * @returns {string}
 */
function randomChar(str) {
  const array = new Uint32Array(1)
  crypto.getRandomValues(array)
  return str[array[0] % str.length]
}

/**
 * Shuffle an array using Fisher-Yates with crypto.getRandomValues.
 * @param {Array} array
 * @returns {Array}
 */
function shuffleArray(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const randomValues = new Uint32Array(1)
    crypto.getRandomValues(randomValues)
    const j = randomValues[0] % (i + 1)
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * Generate a random byte array of the given length.
 * @param {number} byteLength
 * @returns {Uint8Array}
 */
export function getRandomBytes(byteLength) {
  const array = new Uint8Array(byteLength)
  crypto.getRandomValues(array)
  return array
}

/**
 * Convert a Uint8Array to a hex string.
 * @param {Uint8Array} bytes
 * @returns {string}
 */
export function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Timing-safe string comparison (visual only — not constant-time in JS).
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function safeCompare(a, b) {
  if (a.length !== b.length) return false
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return result === 0
}

/**
 * Compute bit-length for a given algorithm name.
 * @param {'SHA-1'|'SHA-256'|'SHA-384'|'SHA-512'} algo
 * @returns {{ bits: number, bytes: number }}
 */
export function getHashSize(algo) {
  const sizes = {
    'SHA-1': { bits: 160, bytes: 20 },
    'SHA-256': { bits: 256, bytes: 32 },
    'SHA-384': { bits: 384, bytes: 48 },
    'SHA-512': { bits: 512, bytes: 64 },
  }
  return sizes[algo] || { bits: 256, bytes: 32 }
}
