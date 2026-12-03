import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Shield, AlertCircle, Zap, Loader2, ArrowRight } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import MatrixBackground from '../../components/UI/MatrixBackground'
import Terminal from '../../components/UI/Terminal'

const TERMINAL_LINES = [
  '[*] CYBERLAB X — Advanced Security Platform',
  '[+] Initializing secure connection...',
  '[+] Encryption layer: AES-256-GCM active',
  '[*] Authenticating credentials...',
  '[+] Welcome, security researcher.',
]

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, loginDemo, loading } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) {
      setError('Please fill in all fields.')
      return
    }
    setSubmitting(true)
    try {
      const result = await login(form.email, form.password)
      if (result.success) {
        navigate('/', { replace: true })
      } else {
        setError(result.error || 'Invalid email or password.')
      }
    } catch (err) {
      setError(err.message || 'Login failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleQuickDemo = () => {
    loginDemo('admin')
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4 relative">
      <MatrixBackground opacity={0.12} />

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md space-y-6"
      >
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-wider">
            CYBER<span className="text-primary">LAB</span> X
          </h1>
          <p className="text-muted text-sm mt-1">Advanced Cybersecurity Learning Platform</p>
        </div>

        {/* Terminal */}
        <Terminal lines={TERMINAL_LINES} typingSpeed={30} />

        {/* Login card */}
        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Sign In</h2>
            <button
              type="button"
              onClick={handleQuickDemo}
              className="text-xs text-primary hover:text-white flex items-center gap-1.5 transition-colors py-1 px-2.5 rounded-lg bg-primary/10 border border-primary/20"
            >
              <Zap className="w-3.5 h-3.5" />
              Instant Demo Access
            </button>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span className="text-sm text-red-400">{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-field pl-10"
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="input-field pl-10 pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <Link to="/forgot-password" className="text-muted hover:text-white transition-colors">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting || loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting || loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-muted">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary hover:underline font-medium">
              Create Account
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
