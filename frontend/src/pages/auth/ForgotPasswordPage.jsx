import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Shield, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import MatrixBackground from '../../components/UI/MatrixBackground'

export default function ForgotPasswordPage() {
  const { resetPassword, loading } = useAuthStore()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email) return setError('Please enter your email address.')

    const result = await resetPassword(email)
    if (result.success) {
      setSent(true)
    } else {
      setError(result.error || 'Failed to send reset email.')
    }
  }

  return (
    <div className="min-h-screen bg-dark flex items-center justify-center p-4 relative">
      <MatrixBackground opacity={0.1} />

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
          <h1 className="text-3xl font-bold text-white">
            CYBER<span className="text-primary">LAB</span> X
          </h1>
        </div>

        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-7 space-y-5">
          {sent ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center space-y-4 py-4"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 border border-primary/30">
                <CheckCircle className="w-7 h-7 text-primary" />
              </div>
              <h2 className="text-lg font-semibold text-white">Reset link sent</h2>
              <p className="text-muted text-sm">
                Check <span className="text-white">{email}</span> for a password reset link.
              </p>
              <Link to="/login" className="btn-ghost inline-flex items-center gap-2 mt-4">
                <ArrowLeft className="w-4 h-4" />
                Back to login
              </Link>
            </motion.div>
          ) : (
            <>
              <div>
                <h2 className="text-lg font-semibold text-white">Reset Password</h2>
                <p className="text-muted text-sm mt-1">
                  Enter your email address and we'll send you a reset link.
                </p>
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
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-10"
                    autoComplete="email"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    'Send Reset Link'
                  )}
                </button>
              </form>

              <Link
                to="/login"
                className="flex items-center justify-center gap-1.5 text-sm text-muted hover:text-white transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to login
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
