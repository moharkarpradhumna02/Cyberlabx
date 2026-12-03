import React from 'react'

const MONTHS_DATA = [
  { month: 'Nov', year: '2025', high: 30, medHigh: 20, medLow: 25, low: 25 },
  { month: 'Oct', year: '2025', high: 25, medHigh: 25, medLow: 25, low: 25 },
  { month: 'Dec', year: '2025', high: 35, medHigh: 20, medLow: 20, low: 25 },
  { month: 'Jan', year: '2026', high: 30, medHigh: 25, medLow: 20, low: 25 },
  { month: 'Feb', year: '2026', high: 28, medHigh: 22, medLow: 25, low: 25 },
  { month: 'March', year: '2026', high: 32, medHigh: 24, medLow: 20, low: 24 },
  { month: 'April', year: '2026', high: 30, medHigh: 20, medLow: 25, low: 25 },
  { month: 'May', year: '2026', high: 35, medHigh: 22, medLow: 20, low: 23 },
  { month: 'June', year: '2026', high: 30, medHigh: 25, medLow: 25, low: 20 },
  { month: 'July', year: '2026', high: 32, medHigh: 24, medLow: 22, low: 22 },
]

export default function RiskDistributionChart() {
  return (
    <div className="w-full flex items-end justify-between gap-1.5 h-36 pt-2">
      {MONTHS_DATA.map((item, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full group">
          {/* Stacked bar */}
          <div className="w-full max-w-[18px] flex-1 flex flex-col justify-end rounded-sm overflow-hidden bg-black/20">
            {/* Top segment: bright lime */}
            <div
              style={{ height: `${item.high}%` }}
              className="w-full bg-[#34d399] rounded-t-sm transition-all duration-300 group-hover:brightness-110"
              title={`Low Risk: ${item.high}%`}
            />
            {/* Segment 2: pale mint */}
            <div
              style={{ height: `${item.medHigh}%` }}
              className="w-full bg-[#6ee7b7] transition-all duration-300 group-hover:brightness-110"
              title={`Moderate: ${item.medHigh}%`}
            />
            {/* Segment 3: yellow/amber */}
            <div
              style={{ height: `${item.medLow}%` }}
              className="w-full bg-[#fbbf24] transition-all duration-300 group-hover:brightness-110"
              title={`High: ${item.medLow}%`}
            />
            {/* Bottom segment: coral/red */}
            <div
              style={{ height: `${item.low}%` }}
              className="w-full bg-[#f87171] rounded-b-sm transition-all duration-300 group-hover:brightness-110"
              title={`Critical: ${item.low}%`}
            />
          </div>

          {/* Month label */}
          <div className="text-center leading-tight">
            <span className="text-[10px] text-muted block group-hover:text-white transition-colors">
              {item.month}
            </span>
            <span className="text-[8px] text-muted/60 block -mt-0.5">
              {item.year}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
