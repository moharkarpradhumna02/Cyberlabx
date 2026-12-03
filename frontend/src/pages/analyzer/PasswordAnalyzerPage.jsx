import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Eye, EyeOff, AlertTriangle, CheckCircle2, XCircle,
  Info, Shield, Save, Loader2,
} from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'
import StrengthMeter from '../../components/UI/StrengthMeter'
import { analyzePassword, getStrengthLabel, estimateCrackTime } from '../../lib/passwordUtils'
import useAuthStore from '../../store/authStore'
import { supabase } from '../../lib/supabaseClient'

function InfoCard({ icon: Icon, label, value, active, color = 'text-primary' }) {
  return (
    <div className={`flex flex-col gap-1 p-4 rounded-xl border transition-all ${
      active ? 'bg-primary/5 border-primary/20' : 'bg-white/3 border-white/5'
    }`}>
      <div className="flex items-center gap-2">
        <Icon className={`w-4 h-4 ${active ? color : 'text-muted'}`} />
        <span className="text-xs text-muted">{label}</span>
      </div>
      <span className={`text-sm font-semibold ${active ? 'text-white' : 'text-muted'}`}>{value}</span>
    </div>
  )
}

export default function PasswordAnalyzerPage() {
  const { session } = useAuthStore()
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [analysis, setAnalysis] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const debounceRef = useRef(null)

  const runAnalysis = useCallback((val) => {
    if (!val) { setAnalysis(null); return }
    setAnalysis(analyzePassword(val))
  }, [])

  useEffect(() => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => runAnalysis(password), 300)
    return () => clearTimeout(debounceRef.current)
  }, [password, runAnalysis])

  const handleSave = async () => {
    if (!analysis || !session) return
    setSaving(true)
    setSaveMsg('')
    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'
      const res = await fetch(`${apiBase}/api/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        // Never send the raw password — only send score/findings
        body: JSON.stringify({
          category: 'password-analysis',
          security_score: analysis.score,
          findings: analysis.patterns,
          recommendations: analysis.recommendations,
        }),
      })
      if (!res.ok) throw new Error('Failed to save')
      setSaveMsg('Report saved successfully!')
    } catch {
      setSaveMsg('Could not save report. Is the backend running?')
    } finally {
      setSaving(false)
      setTimeout(() => setSaveMsg(''), 3000)
    }
  }

  const charsetSize = (() => {
    if (!analysis) return 0
    let s = 0
    if (analysis.hasLower) s += 26
    if (analysis.hasUpper) s += 26
    if (analysis.hasNumber) s += 10
    if (analysis.hasSymbol) s += 32
    return s
  })()

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Password Analyzer</h2>
        <p className="text-muted text-sm mt-1">
          Analyze password strength in real time. <strong className="text-white/60">No passwords are ever sent to the server.</strong>
        </p>
      </div>

      {/* Input */}
      <GlassCard>
        <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-3 block">
          Enter Password to Analyze
        </label>
        <div className="relative">
          <input
            type={showPass ? 'text' : 'password'}
            placeholder="Type or paste a password..."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field pr-12 font-mono text-lg"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            onClick={() => setShowPass((s) => !s)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
          >
            {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>

        {password && analysis && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-5 space-y-3"
          >
            <StrengthMeter score={analysis.score} />
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">
                Strength: <span className="text-white font-medium">{getStrengthLabel(analysis.score)}</span>
              </span>
              <span className="text-muted">
                Score: <span className="text-primary font-semibold">{analysis.score}/100</span>
              </span>
            </div>
          </motion.div>
        )}
      </GlassCard>

      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-6"
          >
            {/* Info cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <InfoCard icon={Shield} label="Length" value={`${analysis.length} chars`} active={analysis.length >= 12} />
              <InfoCard icon={CheckCircle2} label="Uppercase" value={analysis.hasUpper ? 'Yes' : 'No'} active={analysis.hasUpper} />
              <InfoCard icon={CheckCircle2} label="Numbers" value={analysis.hasNumber ? 'Yes' : 'No'} active={analysis.hasNumber} />
              <InfoCard icon={CheckCircle2} label="Symbols" value={analysis.hasSymbol ? 'Yes' : 'No'} active={analysis.hasSymbol} />
              <InfoCard icon={Info} label="Entropy" value={`${analysis.entropy} bits`} active={analysis.entropy >= 60} />
            </div>

            {/* Entropy section */}
            <GlassCard>
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-secondary" />
                Entropy Analysis
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-black/20 rounded-xl p-4">
                  <p className="text-muted text-xs mb-1">Formula</p>
                  <p className="font-mono text-secondary text-xs">
                    H = log₂(charset^length)
                  </p>
                  <p className="font-mono text-white text-sm mt-1">
                    = log₂({charsetSize}^{analysis.length}) = {analysis.entropy} bits
                  </p>
                </div>
                <div className="bg-black/20 rounded-xl p-4">
                  <p className="text-muted text-xs mb-1">Charset size</p>
                  <p className="text-2xl font-bold text-primary">{charsetSize}</p>
                  <p className="text-xs text-muted">possible characters</p>
                </div>
                <div className="bg-black/20 rounded-xl p-4">
                  <p className="text-muted text-xs mb-1">Estimated crack time</p>
                  <p className="text-sm font-semibold text-white">{estimateCrackTime(analysis.entropy)}</p>
                  <p className="text-xs text-muted">at 10B guesses/sec</p>
                </div>
              </div>
            </GlassCard>

            {/* Pattern warnings */}
            {analysis.patterns.length > 0 && (
              <GlassCard>
                <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-400" />
                  Pattern Warnings
                </h3>
                <ul className="space-y-2">
                  {analysis.patterns.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <XCircle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                      <span className="text-white/80">{p}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            )}

            {/* Recommendations */}
            <GlassCard>
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Recommendations
              </h3>
              <ul className="space-y-2">
                {analysis.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="text-primary mt-0.5">→</span>
                    <span className="text-white/80">{r}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>

            {/* Save report */}
            <div className="flex items-center gap-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary flex items-center gap-2 disabled:opacity-50"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Report
              </button>
              {saveMsg && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`text-sm ${saveMsg.includes('success') ? 'text-primary' : 'text-red-400'}`}
                >
                  {saveMsg}
                </motion.span>
              )}
              <p className="text-xs text-muted">
                Only score and findings are saved — your password is never transmitted.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!password && (
        <div className="text-center py-16">
          <Shield className="w-12 h-12 text-muted mx-auto mb-3 opacity-30" />
          <p className="text-muted">Start typing to see your password analysis</p>
        </div>
      )}
    </div>
  )
}
