import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, ShieldCheck, Key, Zap, Hash, Usb,
  FileText, BookOpen, Settings2, Shield, User,
  HelpCircle, ChevronLeft, ChevronRight, LogOut,
  Target, Layers, Database, Smartphone
} from 'lucide-react'
import useAuthStore from '../../store/authStore'

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/mobile', label: 'Mobile Intelligence', icon: Smartphone },
  { path: '/analyzer', label: 'Campaign / Analyzer', icon: Target },
  { path: '/attack', label: 'Attack Simulator', icon: Zap },
  { path: '/hash', label: 'Hash Lab', icon: Hash },
  { path: '/usb', label: 'USB Hardware Lab', icon: Usb },
  { path: '/reports', label: 'Data & Integrations', icon: Database },
  { path: '/learning', label: 'Learning Center', icon: BookOpen },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { profile, logout, isAdmin } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <motion.aside
      className="relative flex flex-col h-full bg-[#080b09] border-r border-[#19201b] z-20 shrink-0"
      animate={{ width: collapsed ? 76 : 240 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
    >
      {/* Brand Header */}
      <div className="flex items-center gap-3 px-5 py-6">
        {/* Target circular glyph */}
        <div className="relative w-8 h-8 rounded-full border-[2.5px] border-white flex items-center justify-center shrink-0">
          <div className="w-3.5 h-3.5 rounded-full bg-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <span className="text-base font-black tracking-wider text-white">
                CYBERLOCK
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1.5 overflow-y-auto no-scrollbar">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-transparent text-white font-medium'
                  : 'text-[#8b9990] hover:text-white hover:bg-white/5'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                    isActive
                      ? 'border border-[#a3e635] text-[#a3e635] bg-[#a3e635]/10 shadow-[0_0_12px_rgba(163,230,53,0.3)]'
                      : 'text-[#7e8e84]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="text-xs truncate font-medium"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </>
            )}
          </NavLink>
        ))}

        {/* Admin Link */}
        <NavLink
          to="/admin"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 ${
              isActive
                ? 'bg-transparent text-white font-medium'
                : 'text-[#8b9990] hover:text-white hover:bg-white/5'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                  isActive
                    ? 'border border-[#a3e635] text-[#a3e635] bg-[#a3e635]/10 shadow-[0_0_12px_rgba(163,230,53,0.3)]'
                    : 'text-[#7e8e84]'
                }`}
              >
                <Settings2 className="w-4 h-4" />
              </div>
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="text-xs truncate font-medium"
                  >
                    Settings & Admin
                  </motion.span>
                )}
              </AnimatePresence>
            </>
          )}
        </NavLink>
      </nav>

      {/* Bottom Mascot Card */}
      {!collapsed && (
        <div className="p-3">
          <div className="bg-[#141815] border border-[#232b25] rounded-2xl p-4 text-center space-y-3 relative overflow-hidden">
            {/* Cute Avocado/Shield mascot illustration */}
            <div className="w-16 h-16 mx-auto relative flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-[#84cc16] border-2 border-[#bef264] flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform">
                <div className="w-8 h-8 rounded-full bg-[#78350f] border-2 border-[#b45309] flex items-center justify-center">
                  {/* Mascot face */}
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-white flex items-center justify-center">
                      <div className="w-0.5 h-0.5 rounded-full bg-black" />
                    </div>
                    <div className="w-1.5 h-1.5 rounded-full bg-white flex items-center justify-center">
                      <div className="w-0.5 h-0.5 rounded-full bg-black" />
                    </div>
                  </div>
                </div>
              </div>
              {/* Little arms */}
              <div className="absolute -left-1 top-6 w-2 h-1 bg-[#84cc16] rounded-full" />
              <div className="absolute -right-1 top-6 w-2 h-1 bg-[#84cc16] rounded-full" />
            </div>

            <p className="text-xs font-semibold text-white leading-tight">
              We are available on mobile app!
            </p>

            <button
              onClick={() => navigate('/mobile')}
              className="w-full bg-[#a3e635] text-[#050807] hover:bg-[#bef264] font-bold text-xs py-2 px-3 rounded-full transition-all duration-200 shadow-md"
            >
              Learn More!
            </button>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#1b201d] border border-white/10 flex items-center justify-center hover:border-[#a3e635] transition-colors z-30"
      >
        {collapsed ? (
          <ChevronRight className="w-3.5 h-3.5 text-muted" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5 text-muted" />
        )}
      </button>
    </motion.aside>
  )
}
