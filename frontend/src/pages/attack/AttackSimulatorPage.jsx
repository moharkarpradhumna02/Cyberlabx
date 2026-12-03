import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, RotateCcw, Zap, BookOpen, Eye, AlertTriangle } from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'

const TABS = ['Brute Force', 'Dictionary', 'Pattern Analysis']

const CHARSET_OPTIONS = {
  'Lowercase (a-z)': 'abcdefghijklmnopqrstuvwxyz',
  'Lowercase + Digits': 'abcdefghijklmnopqrstuvwxyz0123456789',
  'Alphanumeric': 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  'Full ASCII': 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()',
}

const DICTIONARY_PASSWORDS = [
  'password', '123456', 'qwerty', 'letmein', 'dragon',
  'master', 'monkey', 'sunshine', 'princess', 'shadow',
  'superman', 'batman', 'football', 'baseball', 'welcome',
  'hello', 'charlie', 'donald', 'jessica', 'michael',
]

function randomChar(charset) {
  return charset[Math.floor(Math.random() * charset.length)]
}

function generateTarget(length, charset) {
  return Array.from({ length }, () => randomChar(charset)).join('')
}

// ─── Brute Force Tab ──────────────────────────────────────────────────────────
function BruteForceTab() {
  const [targetLength, setTargetLength] = useState(4)
  const [charsetKey, setCharsetKey] = useState('Lowercase (a-z)')
  const [target, setTarget] = useState('')
  const [currentAttempt, setCurrentAttempt] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [running, setRunning] = useState(false)
  const [found, setFound] = useState(false)
  const runRef = useRef(false)
  const charset = CHARSET_OPTIONS[charsetKey]
  const searchSpace = Math.pow(charset.length, targetLength)

  const startSim = () => {
    const t = generateTarget(targetLength, charset)
    setTarget(t)
    setAttempts(0)
    setFound(false)
    setCurrentAttempt('')
    setRunning(true)
    runRef.current = true

    let count = 0
    const MAX = Math.min(searchSpace, 50000) // cap at 50k for performance

    const tick = () => {
      if (!runRef.current) return
      const batch = 80
      for (let i = 0; i < batch; i++) {
        if (count >= MAX) {
          setFound(true)
          setRunning(false)
          runRef.current = false
          return
        }
        const attempt = Array.from({ length: targetLength }, () => randomChar(charset)).join('')
        count++
        if (attempt === t) {
          setCurrentAttempt(attempt)
          setAttempts(count)
          setFound(true)
          setRunning(false)
          runRef.current = false
          return
        }
        if (count % batch === 0) setCurrentAttempt(attempt)
      }
      setAttempts(count)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  const pause = () => { runRef.current = false; setRunning(false) }

  const reset = () => {
    runRef.current = false
    setRunning(false)
    setTarget('')
    setCurrentAttempt('')
    setAttempts(0)
    setFound(false)
  }

  const progress = target ? Math.min((attempts / searchSpace) * 100, 100) : 0

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs text-muted uppercase tracking-wider">Target Length: {targetLength} chars</label>
          <input
            type="range" min={3} max={8} value={targetLength}
            onChange={(e) => setTargetLength(Number(e.target.value))}
            className="w-full accent-primary"
            disabled={running}
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs text-muted uppercase tracking-wider">Character Set</label>
          <select
            value={charsetKey}
            onChange={(e) => setCharsetKey(e.target.value)}
            className="input-field text-sm"
            disabled={running}
          >
            {Object.keys(CHARSET_OPTIONS).map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
      </div>

      {/* Search space */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-white/3 border border-white/5 rounded-xl p-3">
          <p className="text-xs text-muted">Charset size</p>
          <p className="text-xl font-bold text-primary">{charset.length}</p>
        </div>
        <div className="bg-white/3 border border-white/5 rounded-xl p-3">
          <p className="text-xs text-muted">Search space</p>
          <p className="text-xl font-bold text-secondary">{searchSpace.toLocaleString()}</p>
        </div>
        <div className="bg-white/3 border border-white/5 rounded-xl p-3">
          <p className="text-xs text-muted">Attempts</p>
          <p className="text-xl font-bold text-white">{attempts.toLocaleString()}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {!running && !found && (
          <button onClick={startSim} className="btn-primary flex items-center gap-2">
            <Play className="w-4 h-4" /> Start Simulation
          </button>
        )}
        {running && (
          <button onClick={pause} className="btn-ghost flex items-center gap-2">
            <Pause className="w-4 h-4" /> Pause
          </button>
        )}
        {(target || found) && (
          <button onClick={reset} className="btn-ghost flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        )}
      </div>

      {/* Progress */}
      {target && (
        <div className="space-y-3">
          <div className="flex justify-between text-xs text-muted">
            <span>Target: <span className="font-mono text-white">{found ? target : '?'.repeat(targetLength)}</span></span>
            <span>Current: <span className="font-mono text-primary">{currentAttempt || '...'}</span></span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
          {found && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm text-primary font-semibold text-center"
            >
              ✓ Found "{target}" after {attempts.toLocaleString()} attempts!
            </motion.div>
          )}
        </div>
      )}

      {/* Educational callout */}
      <div className="bg-secondary/5 border border-secondary/20 rounded-xl p-4 text-sm space-y-1">
        <p className="font-semibold text-secondary flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Educational Note
        </p>
        <p className="text-white/70">
          This is a 100% local simulation — no real credentials are tested. Notice how increasing length by 1 character
          multiplies the search space by {charset.length}×. This is why longer passwords are exponentially harder to brute-force.
        </p>
      </div>
    </div>
  )
}

// ─── Dictionary Tab ───────────────────────────────────────────────────────────
function DictionaryTab() {
  const [running, setRunning] = useState(false)
  const [index, setIndex] = useState(-1)
  const [matched, setMatched] = useState(null)
  const [target] = useState(() => DICTIONARY_PASSWORDS[Math.floor(Math.random() * 10)])
  const runRef = useRef(false)

  const startSim = () => {
    setIndex(-1)
    setMatched(null)
    setRunning(true)
    runRef.current = true
    let i = 0

    const tick = () => {
      if (!runRef.current) return
      setIndex(i)
      if (DICTIONARY_PASSWORDS[i] === target) {
        setMatched(i)
        setRunning(false)
        runRef.current = false
        return
      }
      i++
      if (i >= DICTIONARY_PASSWORDS.length) {
        setRunning(false)
        runRef.current = false
        return
      }
      setTimeout(tick, 400)
    }
    setTimeout(tick, 400)
  }

  const reset = () => { runRef.current = false; setRunning(false); setIndex(-1); setMatched(null) }

  return (
    <div className="space-y-5">
      <div className="bg-white/3 border border-white/8 rounded-xl p-4 text-sm">
        <p className="text-muted">Hidden target password:</p>
        <p className="font-mono text-white mt-1">{matched !== null ? target : '•'.repeat(target.length)}</p>
      </div>

      <div className="flex gap-3">
        <button onClick={startSim} disabled={running} className="btn-primary flex items-center gap-2 disabled:opacity-50">
          <Play className="w-4 h-4" /> Run Dictionary Attack
        </button>
        <button onClick={reset} className="btn-ghost flex items-center gap-2">
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {DICTIONARY_PASSWORDS.map((p, i) => (
          <div
            key={p}
            className={`font-mono text-xs px-3 py-2 rounded-lg border transition-all ${
              i === matched ? 'bg-primary/20 border-primary/40 text-primary font-bold' :
              i === index && matched === null ? 'bg-secondary/10 border-secondary/30 text-secondary animate-pulse' :
              i < index ? 'bg-white/3 border-white/5 text-muted line-through' :
              'bg-white/3 border-white/5 text-white/60'
            }`}
          >
            {p}
          </div>
        ))}
      </div>

      {matched !== null && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-primary/10 border border-primary/20 rounded-xl p-4">
          <p className="text-primary font-semibold">Password "{target}" found at position #{matched + 1}!</p>
          <p className="text-white/60 text-sm mt-1">
            This shows why common words and patterns are easily cracked by dictionary attacks, even with simple substitutions.
          </p>
        </motion.div>
      )}

      <div className="bg-orange-500/5 border border-orange-500/20 rounded-xl p-4 text-sm">
        <p className="font-semibold text-orange-400 mb-1">Why dictionary attacks are effective:</p>
        <p className="text-white/70">
          Most users choose passwords based on words, names, or patterns they can remember.
          Attackers maintain wordlists of millions of common passwords, making weak passwords trivial to crack in seconds.
        </p>
      </div>
    </div>
  )
}

// ─── Pattern Analysis Tab ─────────────────────────────────────────────────────
function PatternAnalysisTab() {
  const [input, setInput] = useState('')

  const analyze = (pw) => {
    if (!pw) return []
    const segments = []
    const checks = [
      { regex: /[a-z]{3,}/g, label: 'Sequential lowercase', color: 'bg-blue-500/30 text-blue-300 border-blue-500/30' },
      { regex: /[A-Z]{3,}/g, label: 'Sequential uppercase', color: 'bg-purple-500/30 text-purple-300 border-purple-500/30' },
      { regex: /\d{3,}/g, label: 'Sequential digits', color: 'bg-yellow-500/30 text-yellow-300 border-yellow-500/30' },
      { regex: /(.)\1{2,}/g, label: 'Repeated chars', color: 'bg-red-500/30 text-red-300 border-red-500/30' },
      { regex: /(qwerty|asdf|zxcv|qaz|wsx)/gi, label: 'Keyboard walk', color: 'bg-orange-500/30 text-orange-300 border-orange-500/30' },
      { regex: /[@$!3][a-zA-Z]/g, label: 'Leet substitution', color: 'bg-cyan-500/30 text-cyan-300 border-cyan-500/30' },
    ]

    const found = []
    for (const { regex, label, color } of checks) {
      let match
      const r = new RegExp(regex.source, regex.flags)
      while ((match = r.exec(pw)) !== null) {
        found.push({ start: match.index, end: match.index + match[0].length, label, color, text: match[0] })
      }
    }

    // Build character-level coloring
    const charColors = Array(pw.length).fill(null)
    for (const f of found) {
      for (let i = f.start; i < f.end; i++) charColors[i] = f
    }

    return { charColors, findings: [...new Map(found.map((f) => [f.label, f])).values()] }
  }

  const result = input ? analyze(input) : null

  return (
    <div className="space-y-5">
      <div>
        <label className="text-xs text-muted uppercase tracking-wider mb-2 block">Enter a sample password to analyze</label>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. P@ssw0rd123qwerty"
          className="input-field font-mono"
        />
      </div>

      {result && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {/* Visual breakdown */}
          <div className="bg-black/30 rounded-xl p-4">
            <p className="text-xs text-muted mb-2">Character breakdown:</p>
            <div className="flex flex-wrap gap-0.5">
              {input.split('').map((char, i) => {
                const seg = result.charColors[i]
                return (
                  <span
                    key={i}
                    className={`inline-block px-1.5 py-0.5 rounded text-sm font-mono border ${
                      seg ? seg.color : 'bg-white/5 border-white/10 text-white/60'
                    }`}
                    title={seg?.label}
                  >
                    {char}
                  </span>
                )
              })}
            </div>
          </div>

          {/* Legend */}
          {result.findings.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-muted uppercase tracking-wider">Detected patterns:</p>
              {result.findings.map((f) => (
                <div key={f.label} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm ${f.color}`}>
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{f.label}: <code className="font-mono">{f.text}</code></span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-primary text-sm">No common patterns detected — good password structure!</div>
          )}
        </motion.div>
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AttackSimulatorPage() {
  const [activeTab, setActiveTab] = useState(0)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Attack Simulator</h2>
        <p className="text-muted text-sm mt-1">
          Educational simulation of common attack techniques. All processing is local — no real credentials used.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white/5 border border-white/10 rounded-xl w-fit">
        {TABS.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === i
                ? 'bg-primary text-dark shadow-glow-primary-sm'
                : 'text-muted hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <GlassCard>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 0 && <BruteForceTab />}
            {activeTab === 1 && <DictionaryTab />}
            {activeTab === 2 && <PatternAnalysisTab />}
          </motion.div>
        </AnimatePresence>
      </GlassCard>
    </div>
  )
}
