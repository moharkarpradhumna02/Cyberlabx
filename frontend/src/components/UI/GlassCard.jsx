import { motion } from 'framer-motion'

/**
 * GlassCard — reusable glassmorphism card component.
 * @param {{ children, className?, glow?, glowColor?, onClick?, hover? }} props
 */
export default function GlassCard({
  children,
  className = '',
  glow = false,
  glowColor = 'primary',
  onClick,
  hover = false,
  padding = true,
}) {
  const glowStyles = {
    primary: 'shadow-glow-primary border-primary/20',
    secondary: 'shadow-glow-secondary border-secondary/20',
    none: '',
  }

  const baseClasses = [
    'backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl',
    padding ? 'p-6' : '',
    glow ? glowStyles[glowColor] || glowStyles.primary : '',
    hover ? 'transition-all duration-300 hover:bg-white/8 hover:border-white/20 hover:shadow-card cursor-pointer' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  if (onClick || hover) {
    return (
      <motion.div
        className={baseClasses}
        onClick={onClick}
        whileHover={hover ? { y: -2, scale: 1.01 } : undefined}
        whileTap={onClick ? { scale: 0.98 } : undefined}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    )
  }

  return <div className={baseClasses}>{children}</div>
}
