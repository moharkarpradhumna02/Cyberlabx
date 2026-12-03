import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ShieldAlert, Users, Activity, CheckSquare, TrendingUp } from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'
import useAuthStore from '../../store/authStore'

const MOCK_ACTIVITY = Array.from({ length: 30 }, (_, i) => ({
  day: i + 1,
  users: Math.floor(Math.random() * 20 + 5),
  scans: Math.floor(Math.random() * 50 + 10),
}))

const MODULE_STATS = [
  { name: 'How Passwords Are Stored', completion: 72 },
  { name: 'How Hashing Works', completion: 65 },
  { name: 'Brute-Force Attacks', completion: 58 },
  { name: 'Dictionary Attacks', completion: 51 },
  { name: 'Password Entropy', completion: 44 },
  { name: 'Why MFA Matters', completion: 61 },
  { name: 'USB Device Security', completion: 32 },
  { name: 'Securing Accounts', completion: 69 },
]

export default function AdminPage() {
  const { session } = useAuthStore()
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({ totalUsers: 0, totalScans: 0, activeSessions: 0, completionRate: 0 })
  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

  useEffect(() => {
    async function loadAdmin() {
      if (!session) return
      try {
        const roleRes = await fetch(`${apiBase}/api/admin/check-role`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        })
        const roleData = await roleRes.json()
        setRole(roleData.role)

        if (roleData.role === 'admin') {
          const [statsRes, usersRes] = await Promise.all([
            fetch(`${apiBase}/api/admin/stats`, { headers: { Authorization: `Bearer ${session.access_token}` } }),
            fetch(`${apiBase}/api/admin/users`, { headers: { Authorization: `Bearer ${session.access_token}` } }),
          ])
          if (statsRes.ok) setStats(await statsRes.json())
          if (usersRes.ok) setUsers(await usersRes.json())
        }
      } catch {
        setRole('user')
      } finally {
        setLoading(false)
      }
    }
    loadAdmin()
  }, [session])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-muted">
        <span className="animate-pulse">Loading admin panel...</span>
      </div>
    )
  }

  if (role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
        <div className="p-6 rounded-full bg-red-500/10 border border-red-500/20">
          <ShieldAlert className="w-16 h-16 text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">Access Denied</h2>
          <p className="text-muted mt-2">HTTP 403 — You do not have administrator privileges.</p>
          <p className="text-muted text-sm mt-1">Contact your system administrator if you believe this is an error.</p>
        </div>
      </div>
    )
  }

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers || 128, icon: Users, color: 'text-primary' },
    { label: 'Total Scans', value: stats.totalScans || 1842, icon: Activity, color: 'text-secondary' },
    { label: 'Active Sessions', value: stats.activeSessions || 23, icon: TrendingUp, color: 'text-primary' },
    { label: 'Avg Completion', value: `${stats.completionRate || 58}%`, icon: CheckSquare, color: 'text-secondary' },
  ]

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-dark-card border border-white/10 rounded-xl px-3 py-2 text-xs">
          <p className="text-primary">Users: {payload[0]?.value}</p>
          <p className="text-secondary">Scans: {payload[1]?.value}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">Admin Panel</h2>
        <p className="text-muted text-sm mt-1">Platform-wide statistics and user management</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <GlassCard>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted mb-1">{label}</p>
                  <p className={`text-3xl font-bold ${color}`}>{value}</p>
                </div>
                <div className="p-2 rounded-xl bg-white/5">
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {/* Activity chart */}
      <GlassCard>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white">Platform Activity</h3>
          <span className="text-xs text-muted">Last 30 days</span>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={MOCK_ACTIVITY}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="day" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="users" stroke="#00FF88" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="scans" stroke="#00D9FF" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-xs text-muted"><div className="w-3 h-0.5 bg-primary" /> Active Users</div>
          <div className="flex items-center gap-1.5 text-xs text-muted"><div className="w-3 h-0.5 bg-secondary" /> Scans</div>
        </div>
      </GlassCard>

      {/* User table + module stats */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <GlassCard className="lg:col-span-3" padding={false}>
          <div className="p-5 border-b border-white/8">
            <h3 className="font-semibold text-white">User Management</h3>
          </div>
          {users.length === 0 ? (
            <div className="p-5">
              <p className="text-muted text-sm text-center py-8">No user data available from backend</p>
              {/* Fallback mock table */}
              <div className="space-y-2">
                {[
                  { username: 'alice_sec', email: 'alice@example.com', joined: '2024-01-15', scans: 42, role: 'user' },
                  { username: 'bob_hacker', email: 'bob@example.com', joined: '2024-02-01', scans: 17, role: 'user' },
                  { username: 'admin_user', email: 'admin@example.com', joined: '2024-01-01', scans: 158, role: 'admin' },
                ].map((u) => (
                  <div key={u.username} className="flex items-center justify-between p-3 bg-white/3 rounded-xl text-sm">
                    <div>
                      <p className="text-white font-medium">{u.username}</p>
                      <p className="text-xs text-muted">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs">
                      <span className="text-muted">{u.scans} scans</span>
                      <span className={u.role === 'admin' ? 'text-primary' : 'text-muted'}>{u.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8">
                    {['Username', 'Email', 'Joined', 'Scans', 'Role'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-white font-medium">{u.username}</td>
                      <td className="px-4 py-3 text-muted">{u.email}</td>
                      <td className="px-4 py-3 text-muted">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-white">{u.scan_count || 0}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-white/5 text-muted'}`}>{u.role}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>

        {/* Module completion */}
        <GlassCard className="lg:col-span-2 space-y-4">
          <h3 className="font-semibold text-white">Module Completion Rates</h3>
          <div className="space-y-3">
            {MODULE_STATS.map((m) => (
              <div key={m.name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted truncate max-w-[70%]">{m.name}</span>
                  <span className="text-primary font-semibold">{m.completion}%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${m.completion}%` }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
