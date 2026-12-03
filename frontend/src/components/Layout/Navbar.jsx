import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Settings, LogOut } from 'lucide-react'
import useAuthStore from '../../store/authStore'

export default function Navbar() {
  const { profile, logout } = useAuthStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate('/login')
  }

  return (
    <header className="h-16 flex items-center justify-between px-8 bg-[#090c0a] border-b border-[#181d1a] shrink-0 z-10">
      {/* Left: Welcome! White Pill */}
      <div>
        <div className="bg-white text-[#050807] font-bold text-sm px-6 py-2 rounded-full shadow-sm flex items-center gap-1.5 select-none">
          <span>Welcome!</span>
        </div>
      </div>

      {/* Right: White Control Capsule */}
      <div className="relative" ref={menuRef}>
        <div className="bg-white rounded-full px-2 py-1.5 flex items-center gap-3 shadow-sm">
          {/* Notification bell */}
          <button
            onClick={() => navigate('/reports')}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-black/5 text-[#2d3748] transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4 stroke-[2.2]" />
          </button>

          {/* Settings gear */}
          <button
            onClick={() => navigate('/admin')}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-black/5 text-[#2d3748] transition-colors"
            title="Settings & Admin"
          >
            <Settings className="w-4 h-4 stroke-[2.2]" />
          </button>

          {/* User Avatar Circle */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="w-7 h-7 rounded-full bg-[#fde047] border border-[#ca8a04] flex items-center justify-center overflow-hidden shrink-0 hover:ring-2 hover:ring-[#a3e635] transition-all"
            title="Account Menu"
          >
            <span className="text-[11px] font-extrabold text-[#713f12]">
              {profile?.username ? profile.username.slice(0, 2).toUpperCase() : 'CY'}
            </span>
          </button>
        </div>

        {/* Dropdown Menu */}
        {menuOpen && (
          <div className="absolute right-0 top-full mt-2 w-48 bg-[#151916] border border-[#232b25] rounded-2xl shadow-2xl overflow-hidden z-50 py-1">
            <div className="p-3 border-b border-[#232b25]">
              <p className="text-xs font-semibold text-white truncate">
                {profile?.username || 'Researcher'}
              </p>
              <p className="text-[10px] text-muted truncate">{profile?.email || 'admin@cyberlock.io'}</p>
            </div>
            <button
              onClick={() => { setMenuOpen(false); navigate('/admin') }}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-[#a0aec0] hover:bg-white/5 hover:text-white transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              Settings & Admin
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
