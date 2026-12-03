import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, RefreshCw, Check, Key, Info } from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'
import StrengthMeter from '../../components/UI/StrengthMeter'
import { generateSecurePassword } from '../../lib/cryptoUtils'
import { analyzePassword } from '../../lib/passwordUtils'

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-white/80">{label}</span>
      <div
        className={`relative w-10 h-5 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-white/10'}`}
        onClick={() => onChange(!checked)}
      >
        <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-dark transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </div>
    </label>
  )
}

function PasswordRow({ password, index }) {
  const [copied, setCopied] = useState(false)
  const analysis = analyzePassword(password)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      key={password}
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.06 }}
      className="bg-black/30 border border-white/8 rounded-xl p-4 space-y-2"
    >
      <div className="flex items-center gap-3">
        <span className="font-mono text-sm text-white flex-1 break-all">{password}</span>
        <button
          onClick={handleCopy}
          className={`shrink-0 p-1.5 rounded-lg transition-all ${
            copied ? 'bg-primary/20 text-primary' : 'bg-white/5 text-muted hover:text-white hover:bg-white/10'
          }`}
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
      <StrengthMeter score={analysis.score} showLabel={false} />
    </motion.div>
  )
}

const TIPS = [
  'Use a passphrase of 4+ random words for memorable yet strong passwords.',
  'Never reuse passwords across different accounts.',
  'Enable two-factor authentication wherever possible.',
  'Use a reputable password manager to store generated passwords.',
  'The longer the password, the exponentially harder it is to crack.',
]

export default function PasswordGeneratorPage() {
  const [length, setLength] = useState(16)
  const [options, setOptions] = useState({ uppercase: true, lowercase: true, numbers: true, symbols: true })
  const [passwords, setPasswords] = useState([])

  const generateAll = useCallback(() => {
    const generated = Array.from({ length: 5 }, () => generateSecurePassword(length, options))
    setPasswords(generated)
  }, [length, options])

  const opt = (key) => (val) => setOptions((o) => ({ ...o, [key]: val }))

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Password Generator</h2>
        <p className="text-muted text-sm mt-1">
          Generate cryptographically secure passwords using <code className="text-secondary text-xs">crypto.getRandomValues</code>.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Controls */}
        <GlassCard className="md:col-span-2 space-y-5">
          <h3 className="font-semibold text-white">Configuration</h3>

          {/* Length slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Length</span>
              <span className="text-primary font-semibold">{length}</span>
            </div>
            <input
              type="range"
              min={8}
              max={128}
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted">
              <span>8</span>
              <span>128</span>
            </div>
          </div>

          {/* Character set toggles */}
          <div className="space-y-3">
            <Toggle label="Uppercase (A–Z)" checked={options.uppercase} onChange={opt('uppercase')} />
            <Toggle label="Lowercase (a–z)" checked={options.lowercase} onChange={opt('lowercase')} />
            <Toggle label="Numbers (0–9)" checked={options.numbers} onChange={opt('numbers')} />
            <Toggle label="Symbols (!@#...)" checked={options.symbols} onChange={opt('symbols')} />
          </div>

          {/* Generate button */}
          <button onClick={generateAll} className="btn-primary w-full flex items-center justify-center gap-2">
            <Key className="w-4 h-4" />
            Generate Passwords
          </button>

          {passwords.length > 0 && (
            <button onClick={generateAll} className="btn-ghost w-full flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Regenerate All
            </button>
          )}
        </GlassCard>

        {/* Generated passwords */}
        <div className="md:col-span-3 space-y-4">
          {passwords.length === 0 ? (
            <GlassCard className="flex flex-col items-center justify-center py-16">
              <Key className="w-10 h-10 text-muted opacity-30 mb-3" />
              <p className="text-muted text-sm">Configure settings and click Generate</p>
            </GlassCard>
          ) : (
            <GlassCard className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">Generated Passwords</h3>
                <span className="text-xs text-muted">Click to copy</span>
              </div>
              <AnimatePresence mode="wait">
                <div key={passwords.join('')} className="space-y-2">
                  {passwords.map((p, i) => (
                    <PasswordRow key={`${p}-${i}`} password={p} index={i} />
                  ))}
                </div>
              </AnimatePresence>
            </GlassCard>
          )}

          {/* Tips */}
          <GlassCard>
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-secondary" />
              Security Tips
            </h3>
            <ul className="space-y-2">
              {TIPS.map((tip, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="text-secondary shrink-0 mt-0.5">•</span>
                  <span className="text-white/70">{tip}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
