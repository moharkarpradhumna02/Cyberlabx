import React from 'react'

export default function SpeedometerGauge({ value = 40, max = 100 }) {
  const percentage = Math.min(Math.max(value / max, 0), 1)
  // Semi-circle from -180 deg to 0 deg
  const radius = 70
  const strokeWidth = 18
  const cx = 95
  const cy = 90
  const circumference = Math.PI * radius
  const strokeDashoffset = circumference * (1 - percentage)

  // Calculate needle/dot position
  const angle = Math.PI * (1 - percentage)
  const dotX = cx - radius * Math.cos(angle)
  const dotY = cy - radius * Math.sin(angle)

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg width="190" height="110" viewBox="0 0 190 110" className="overflow-visible">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#facc15" />
            <stop offset="60%" stopColor="#a3e635" />
            <stop offset="100%" stopColor="#22c55e" />
          </linearGradient>
        </defs>

        {/* Background track (semi circle arc) */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="#262c28"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Value arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-700 ease-out"
        />

        {/* Pointer circle dot */}
        <circle
          cx={dotX}
          cy={dotY}
          r="6"
          fill="#ffffff"
          stroke="#1b201d"
          strokeWidth="3"
          className="drop-shadow-md transition-all duration-700 ease-out"
        />
      </svg>

      {/* Center value */}
      <div className="absolute top-[52px] flex flex-col items-center">
        <span className="text-4xl font-extrabold text-white tracking-tight">{value}</span>
      </div>
    </div>
  )
}
