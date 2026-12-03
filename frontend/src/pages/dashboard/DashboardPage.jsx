import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, Filter, ChevronDown, MoreVertical,
  Play, Pause, Square, Edit2, Eye, Settings, Plus
} from 'lucide-react'
import SpeedometerGauge from '../../components/UI/SpeedometerGauge'
import RiskDistributionChart from '../../components/UI/RiskDistributionChart'

const AVATAR_COLORS = ['#ec4899', '#3b82f6', '#10b981', '#f59e0b']

function AvatarStack() {
  return (
    <div className="flex items-center -space-x-1.5 overflow-hidden">
      {AVATAR_COLORS.map((bg, idx) => (
        <div
          key={idx}
          style={{ backgroundColor: bg }}
          className="w-5 h-5 rounded-full border border-black/40 flex items-center justify-center text-[8px] font-bold text-white uppercase shadow-sm"
        >
          {String.fromCharCode(65 + idx)}
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [activePlayState, setActivePlayState] = useState({
    card1: false, // false = running (shows Pause), true = paused (shows Start)
    card2: true,
    card3: true,
    card4: true,
  })

  const togglePlay = (cardKey) => {
    setActivePlayState((prev) => ({ ...prev, [cardKey]: !prev[cardKey] }))
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* ─── Search & Filter Row ────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {/* Search Input Pill */}
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b9990]" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#161a18] text-white text-xs pl-11 pr-4 py-2.5 rounded-full border border-[#222924] placeholder-[#6d7b73] focus:outline-none focus:border-[#a3e635] transition-colors"
          />
        </div>

        {/* Filter Capsule */}
        <button className="bg-white text-[#050807] font-semibold text-xs px-4 py-2.5 rounded-full flex items-center gap-2 hover:bg-[#f1f5f2] transition-colors shadow-sm">
          <Filter className="w-3.5 h-3.5" />
          <span>Whole Year</span>
          <ChevronDown className="w-3.5 h-3.5 ml-1" />
        </button>
      </div>

      {/* ─── Top 3 Metrics Row ─────────────────────────────────────────────── */}
      <div className="bg-[#121614] border border-[#202722] rounded-3xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-[#202722]">
          {/* Card 1: Current Score */}
          <div className="space-y-3 md:pr-4">
            <h3 className="text-sm font-semibold text-white/90">Current Score</h3>
            <div className="flex justify-center items-center py-1">
              <SpeedometerGauge value={40} max={100} />
            </div>
          </div>

          {/* Card 2: Top Recipients Group */}
          <div className="space-y-3 pt-4 md:pt-0 md:px-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white/90">Top Recipients Group</h3>
            </div>

            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-white tracking-tight">566/</span>
                <span className="text-xs text-[#8b9990]">Total Recipients</span>
              </div>
              <button
                onClick={() => navigate('/reports')}
                className="text-xs text-[#8b9990] hover:text-[#a3e635] underline transition-colors"
              >
                View all
              </button>
            </div>

            {/* Bullet List with Colored Dots */}
            <div className="space-y-2.5 text-xs text-[#9aa89f] pt-1">
              <div className="flex items-center justify-between">
                <span className="truncate pr-2">Campaign recipient simform 12-02-2022</span>
                <span className="w-2 h-2 rounded-full bg-[#22c55e] shrink-0" />
              </div>
              <div className="flex items-center justify-between">
                <span className="truncate pr-2">Recipient hacker team simform 12-02-2022</span>
                <span className="w-2 h-2 rounded-full bg-[#eab308] shrink-0" />
              </div>
              <div className="flex items-center justify-between">
                <span className="truncate pr-2">Traget templates simform 12-02-2022</span>
                <span className="w-2 h-2 rounded-full bg-[#f97316] shrink-0" />
              </div>
            </div>
          </div>

          {/* Card 3: Risk Distribution */}
          <div className="space-y-2 pt-4 md:pt-0 md:pl-6">
            <h3 className="text-sm font-semibold text-white/90">Risk Distribution</h3>
            <RiskDistributionChart />
          </div>
        </div>
      </div>

      {/* ─── Middle Section Header ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between pt-2">
        <h2 className="text-xl font-bold text-white tracking-wide">Recent Campaigns</h2>
        <button
          onClick={() => navigate('/analyzer')}
          className="bg-black hover:bg-[#1a201c] text-white text-xs font-semibold px-4 py-2 rounded-full border border-[#2b352f] flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create Campaign</span>
        </button>
      </div>

      {/* ─── 2x2 Campaigns Grid ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* ── Card 1: Highlighted Vibrant Lime Green Card ───────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#b4f04c] text-[#070b08] rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4"
        >
          {/* Card Header & Content */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold tracking-tight text-[#080d09]">
                  Campaign Sales 1
                </h3>
                <span className="bg-[#244211] text-[#b4f04c] text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Completed
                </span>
              </div>
              <p className="text-xs text-[#203613] leading-relaxed">
                Scenario - Phishing detection, Malware infections...
              </p>
              <div className="text-[11px] text-[#284218] pt-1 space-y-0.5">
                <p>Created on February 12/02/2022</p>
                <p className="font-medium">Client - 1 &nbsp;&nbsp; Type - Predefiend Leads</p>
              </div>
            </div>

            {/* Right Metric */}
            <div className="flex items-start gap-2 shrink-0">
              <div className="text-right">
                <div className="text-2xl font-black text-[#080d09] leading-none">137</div>
                <div className="text-[10px] text-[#244013] font-semibold mt-0.5">Recipients</div>
                <div className="mt-1 flex justify-end">
                  <AvatarStack />
                </div>
              </div>
              <button
                onClick={() => navigate('/analyzer')}
                className="text-[#1c330f] hover:text-black p-0.5"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2 pt-2 border-t border-black/10">
            {/* Pause / Play Pill */}
            <button
              onClick={() => togglePlay('card1')}
              className="bg-black text-white hover:bg-black/90 font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 transition-transform active:scale-95 shadow-sm"
            >
              {activePlayState.card1 ? (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Start</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 fill-white" />
                  <span>Pause</span>
                </>
              )}
            </button>

            {/* Round action buttons */}
            <button
              onClick={() => navigate('/attack')}
              className="w-8 h-8 rounded-full bg-black/15 hover:bg-black/25 flex items-center justify-center text-[#080d09] transition-colors"
              title="Stop"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
            <button
              onClick={() => navigate('/analyzer')}
              className="w-8 h-8 rounded-full bg-black/15 hover:bg-black/25 flex items-center justify-center text-[#080d09] transition-colors"
              title="Edit Campaign"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/reports')}
              className="w-8 h-8 rounded-full bg-black/15 hover:bg-black/25 flex items-center justify-center text-[#080d09] transition-colors"
              title="View Scan Report"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="w-8 h-8 rounded-full bg-black/15 hover:bg-black/25 flex items-center justify-center text-[#080d09] transition-colors"
              title="Settings"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* ── Card 2: Dark Charcoal Card ───────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-[#161a18] border border-[#232a25] text-white rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white">Marketing Test</h3>
                <span className="bg-[#1b3d22] text-[#86efac] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  Completed
                </span>
              </div>
              <p className="text-xs text-[#8b9990] leading-relaxed">
                Scenario - Phishing detection, Malware infections...
              </p>
              <div className="text-[11px] text-[#718278] pt-1 space-y-0.5">
                <p>Created on February 12/02/2022</p>
                <p>Client - 1 &nbsp;&nbsp; Type - Predefiend Leads</p>
              </div>
            </div>

            <div className="flex items-start gap-2 shrink-0">
              <div className="text-right">
                <div className="text-2xl font-bold text-white leading-none">356</div>
                <div className="text-[10px] text-[#8b9990] mt-0.5">Recipients</div>
                <div className="mt-1 flex justify-end">
                  <AvatarStack />
                </div>
              </div>
              <button
                onClick={() => navigate('/hash')}
                className="text-[#64746b] hover:text-white p-0.5"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[#232a25]">
            <button
              onClick={() => togglePlay('card2')}
              className="bg-white text-[#050807] hover:bg-[#e2e8f0] font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 transition-transform active:scale-95 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start</span>
            </button>
            <button
              onClick={() => navigate('/hash')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/hash')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/reports')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* ── Card 3: Dark Charcoal Card ───────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[#161a18] border border-[#232a25] text-white rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white">Marketing Test</h3>
                <span className="bg-[#1b3d22] text-[#86efac] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  Completed
                </span>
              </div>
              <p className="text-xs text-[#8b9990] leading-relaxed">
                Scenario - Phishing detection, Malware infections...
              </p>
              <div className="text-[11px] text-[#718278] pt-1 space-y-0.5">
                <p>Created on February 12/02/2022</p>
                <p>Client - 1 &nbsp;&nbsp; Type - Predefiend Leads</p>
              </div>
            </div>

            <div className="flex items-start gap-2 shrink-0">
              <div className="text-right">
                <div className="text-2xl font-bold text-white leading-none">356</div>
                <div className="text-[10px] text-[#8b9990] mt-0.5">Recipients</div>
                <div className="mt-1 flex justify-end">
                  <AvatarStack />
                </div>
              </div>
              <button
                onClick={() => navigate('/usb')}
                className="text-[#64746b] hover:text-white p-0.5"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[#232a25]">
            <button
              onClick={() => togglePlay('card3')}
              className="bg-white text-[#050807] hover:bg-[#e2e8f0] font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 transition-transform active:scale-95 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start</span>
            </button>
            <button
              onClick={() => navigate('/usb')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/usb')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/reports')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* ── Card 4: Dark Charcoal Card ───────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-[#161a18] border border-[#232a25] text-white rounded-3xl p-5 shadow-lg flex flex-col justify-between space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white">Marketing Test</h3>
                <span className="bg-[#1b3d22] text-[#86efac] text-[10px] font-semibold px-2 py-0.5 rounded-full">
                  Completed
                </span>
              </div>
              <p className="text-xs text-[#8b9990] leading-relaxed">
                Scenario - Phishing detection, Malware infections...
              </p>
              <div className="text-[11px] text-[#718278] pt-1 space-y-0.5">
                <p>Created on February 12/02/2022</p>
                <p>Client - 1 &nbsp;&nbsp; Type - Predefiend Leads</p>
              </div>
            </div>

            <div className="flex items-start gap-2 shrink-0">
              <div className="text-right">
                <div className="text-2xl font-bold text-white leading-none">356</div>
                <div className="text-[10px] text-[#8b9990] mt-0.5">Recipients</div>
                <div className="mt-1 flex justify-end">
                  <AvatarStack />
                </div>
              </div>
              <button
                onClick={() => navigate('/attack')}
                className="text-[#64746b] hover:text-white p-0.5"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-[#232a25]">
            <button
              onClick={() => togglePlay('card4')}
              className="bg-white text-[#050807] hover:bg-[#e2e8f0] font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 transition-transform active:scale-95 shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Start</span>
            </button>
            <button
              onClick={() => navigate('/attack')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/attack')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/reports')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-[#8b9990] hover:text-white transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
