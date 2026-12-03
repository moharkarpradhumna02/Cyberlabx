import { motion } from 'framer-motion'

export default function LoadingSpinner({ size = 'md', text = 'Loading...', fullScreen = false }) {
  const sizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }

  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <motion.div
          className={`${sizes[size]} rounded-full border-2 border-white/10 border-t-primary`}
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className={`absolute inset-0 ${sizes[size]} rounded-full border-2 border-transparent border-b-secondary/40`}
          animate={{ rotate: -360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      {text && <p className="text-muted text-sm">{text}</p>}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-dark flex items-center justify-center">
        {spinner}
      </div>
    )
  }

  return spinner
}
