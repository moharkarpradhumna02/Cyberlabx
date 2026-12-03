import { motion } from 'framer-motion'
import { getStrengthLabel, getStrengthHex } from '../../lib/passwordUtils'

/**
 * StrengthMeter — animated 5-segment password strength indicator.
 * @param {{ score: number, showLabel?: boolean, className?: string }} props
 */
export default function StrengthMeter({ score = 0, showLabel = true, className = '' }) {
  const label = getStrengthLabel(score)
  const color = getStrengthHex(score)

  // 5 segments, each worth 20 points
  const segments = [0, 1, 2, 3, 4]
  const filled = Math.ceil(score / 20)

  const segmentColors = {
    1: '#EF4444',
    2: '#F97316',
    3: '#FACC15',
    4: '#60A5FA',
    5: '#00FF88',
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Segments */}
      <div className="flex gap-1.5">
        {segments.map((seg) => {
          const isActive = seg < filled
          const segColor = segmentColors[filled] || '#94A3B8'
          return (
            <div key={seg} className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: isActive ? segColor : 'transparent' }}
                initial={{ width: 0 }}
                animate={{ width: isActive ? '100%' : '0%' }}
                transition={{ duration: 0.4, delay: seg * 0.07, ease: 'easeOut' }}
              />
            </div>
          )
        })}
      </div>

      {/* Label row */}
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted">Password Strength</span>
          <motion.span
            key={label}
            className="text-xs font-semibold"
            style={{ color }}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {label}
          </motion.span>
        </div>
      )}
    </div>
  )
}
