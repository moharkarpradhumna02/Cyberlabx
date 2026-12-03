import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Hash, Loader2, Copy, Check, Info, AlertTriangle, Eye } from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'
import { hashSHA, getHashSize, safeCompare } from '../../lib/cryptoUtils'

const ALGORITHMS = ['SHA-256', 'SHA-384', 'SHA-512']

function AvalancheDemo() {
  const [input, setInput] = useState('')
  const [hashes, setHashes] = useState({ original: '', modified: '' })
  const [loading, setLoading] = useState(false)

  const run = async () => {
    if (!input) return
    setLoading(true)
    const original = await hashSHA(input)
    const modified = await hashSHA(input + 'x')
    setHashes({ original, modified })
    setLoading(false)
  }

  const diff = hashes.original
    ? [...hashes.original].filter((c, i) => c !== hashes.modified[i]).length
    : 0

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='e.g. "hello"'
          className="input-field flex-1"
        />
        <button onClick={run} disabled={!input || loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Eye className="w-4 h-4" />}
          Demo
        </button>
      </div>
      {hashes.original && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
          <div className="text-xs space-y-1">
            <p className="text-muted">SHA-256 of <code className="text-white">"{input}"</code>:</p>
            <p className="font-mono text-primary break-all bg-black/30 rounded p-2">{hashes.original}</p>
            <p className="text-muted mt-2">SHA-256 of <code className="text-white">"{input}x"</code> (1 char added):</p>
            <p className="font-mono text-secondary break-all bg-black/30 rounded p-2">{hashes.modified}</p>
          </div>
          <p className="text-xs text-orange-400">
            {diff} out of 64 hex characters changed ({Math.round((diff / 64) * 100)}%) — that's the avalanche effect!
          </p>
        </motion.div>
      )}
    </div>
  )
}

export default function HashLabPage() {
  const [input, setInput] = useState('')
  const [algo, setAlgo] = useState('SHA-256')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [compareA, setCompareA] = useState('')
  const [compareB, setCompareB] = useState('')
  const [compareResult, setCompareResult] = useState(null)
  const [history, setHistory] = useState([])

  const generate = async () => {
    if (!input) return
    setLoading(true)
    const hash = await hashSHA(input, algo)
    setResult(hash)
    setLoading(false)
    setHistory((h) => [{ input: input.slice(0, 20) + (input.length > 20 ? '…' : ''), algo, hash }, ...h.slice(0, 9)])
  }

  const copy = async () => {
    await navigator.clipboard.writeText(result)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const hashInfo = getHashSize(algo)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Hash Lab</h2>
        <p className="text-muted text-sm mt-1">Compute cryptographic hashes using the Web Crypto API — entirely in-browser.</p>
      </div>

      {/* Main hash section */}
      <GlassCard className="space-y-4">
        <div className="flex gap-2">
          {ALGORITHMS.map((a) => (
            <button
              key={a}
              onClick={() => { setAlgo(a); setResult('') }}
              className={`px-3 py-1.5 rounded-lg text-sm font-mono transition-all border ${
                algo === a ? 'bg-primary/10 border-primary/30 text-primary' : 'border-white/10 text-muted hover:text-white'
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to hash..."
          rows={3}
          className="input-field resize-none font-mono text-sm"
        />

        <div className="flex items-center gap-3">
          <button onClick={generate} disabled={!input || loading} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Hash className="w-4 h-4" />}
            Generate Hash
          </button>
          <div className="flex gap-3 text-sm text-muted">
            <span>{hashInfo.bits} bits</span>
            <span>/</span>
            <span>{hashInfo.bytes} bytes</span>
            <span>/</span>
            <span>{hashInfo.bytes * 2} hex chars</span>
          </div>
        </div>

        {result && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">Hash output:</span>
              <button onClick={copy} className={`flex items-center gap-1.5 text-xs ${copied ? 'text-primary' : 'text-muted hover:text-white'}`}>
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="font-mono text-sm text-primary break-all bg-black/40 rounded-xl p-4 border border-primary/10">
              {result}
            </div>
          </motion.div>
        )}
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Compare hashes */}
        <GlassCard className="space-y-4">
          <h3 className="font-semibold text-white">Compare Hashes</h3>
          <input
            type="text"
            value={compareA}
            onChange={(e) => setCompareA(e.target.value)}
            placeholder="Hash A..."
            className="input-field font-mono text-xs"
          />
          <input
            type="text"
            value={compareB}
            onChange={(e) => setCompareB(e.target.value)}
            placeholder="Hash B..."
            className="input-field font-mono text-xs"
          />
          <button
            onClick={() => setCompareResult(safeCompare(compareA.trim(), compareB.trim()))}
            disabled={!compareA || !compareB}
            className="btn-ghost w-full disabled:opacity-50"
          >
            Compare
          </button>
          {compareResult !== null && (
            <div className={`text-sm text-center font-semibold py-2 rounded-lg ${compareResult ? 'bg-primary/10 text-primary' : 'bg-red-500/10 text-red-400'}`}>
              {compareResult ? '✓ Hashes match' : '✗ Hashes do not match'}
            </div>
          )}
        </GlassCard>

        {/* History */}
        <GlassCard className="space-y-3">
          <h3 className="font-semibold text-white">Session History</h3>
          {history.length === 0 ? (
            <p className="text-muted text-sm">No hashes generated yet</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {history.map((h, i) => (
                <div key={i} className="bg-black/30 rounded-lg p-2.5 text-xs">
                  <div className="flex justify-between text-muted mb-0.5">
                    <span>"{h.input}"</span>
                    <span className="text-secondary">{h.algo}</span>
                  </div>
                  <span className="font-mono text-white/60 break-all">{h.hash.slice(0, 32)}...</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Educational section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <GlassCard>
          <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
            <Info className="w-4 h-4 text-secondary" />
            Hashing vs Encryption
          </h3>
          <div className="space-y-3 text-sm text-white/70">
            <div>
              <p className="font-semibold text-white">Hashing (one-way)</p>
              <p>Converts data into a fixed-size digest. Cannot be reversed. Used for password storage and integrity verification.</p>
            </div>
            <div>
              <p className="font-semibold text-white">Encryption (two-way)</p>
              <p>Encodes data that can be decoded with a key. Used for data confidentiality in transit or storage.</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            Why bcrypt / Argon2id?
          </h3>
          <div className="text-sm text-white/70 space-y-2">
            <p>SHA-256 is fast — processing billions of hashes per second on GPUs.</p>
            <p>Password hashing algorithms like <strong className="text-white">bcrypt</strong> and <strong className="text-white">Argon2id</strong> are intentionally slow and memory-hard, making brute-force infeasible even with modern hardware.</p>
            <p>They also include a random <strong className="text-white">salt</strong> to prevent rainbow-table attacks.</p>
          </div>
        </GlassCard>
      </div>

      {/* Avalanche demo */}
      <GlassCard>
        <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
          <Hash className="w-4 h-4 text-primary" />
          Avalanche Effect Demo
        </h3>
        <p className="text-sm text-muted mb-4">
          A tiny change in input produces a completely different hash — this is called the avalanche effect.
        </p>
        <AvalancheDemo />
      </GlassCard>
    </div>
  )
}
