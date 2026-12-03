import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FileText, Download, Trash2, ChevronDown, ChevronUp, Filter, X, FileX } from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'
import useAuthStore from '../../store/authStore'

const CATEGORIES = ['all', 'password-analysis', 'hash', 'usb', 'scan']
const PAGE_SIZE = 10

function StatusBadge({ status }) {
  const colors = { completed: 'bg-primary/10 text-primary', pending: 'bg-yellow-500/10 text-yellow-400', failed: 'bg-red-500/10 text-red-400' }
  return <span className={`text-xs px-2 py-0.5 rounded-full ${colors[status] || colors.completed}`}>{status}</span>
}

function ScoreBadge({ score }) {
  const color = score >= 80 ? 'text-primary' : score >= 60 ? 'text-blue-400' : score >= 40 ? 'text-yellow-400' : 'text-red-400'
  return <span className={`font-semibold text-sm ${color}`}>{score}%</span>
}

function ReportModal({ report, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-dark-card border border-white/10 rounded-2xl p-6 max-w-lg w-full space-y-4 max-h-[80vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-white capitalize">{report.category} Report</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-4 h-4 text-muted" />
          </button>
        </div>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/3 rounded-xl p-3">
              <p className="text-muted text-xs">Score</p>
              <ScoreBadge score={report.security_score} />
            </div>
            <div className="bg-white/3 rounded-xl p-3">
              <p className="text-muted text-xs">Date</p>
              <p className="text-white">{new Date(report.created_at).toLocaleDateString()}</p>
            </div>
          </div>
          {report.findings?.length > 0 && (
            <div>
              <p className="text-muted text-xs uppercase tracking-wider mb-2">Findings</p>
              <ul className="space-y-1">
                {report.findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-white/70">
                    <span className="text-orange-400 shrink-0">!</span>{f}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {report.recommendations?.length > 0 && (
            <div>
              <p className="text-muted text-xs uppercase tracking-wider mb-2">Recommendations</p>
              <ul className="space-y-1">
                {report.recommendations.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-white/70">
                    <span className="text-primary shrink-0">→</span>{r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default function ReportsPage() {
  const { session } = useAuthStore()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

  const fetchReports = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${apiBase}/api/reports`, {
        headers: { Authorization: `Bearer ${session?.access_token}` },
      })
      const data = await res.json()
      setReports(Array.isArray(data) ? data : [])
    } catch {
      setReports([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchReports() }, [])

  const filtered = category === 'all' ? reports : reports.filter((r) => r.category === category)
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)

  const handleDelete = async (id) => {
    setDeleting(id)
    try {
      await fetch(`${apiBase}/api/reports/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${session?.access_token}` },
      })
      setReports((r) => r.filter((x) => x.id !== id))
    } catch {}
    setDeleting(null)
  }

  const exportPDF = async () => {
    const { jsPDF } = await import('jspdf')
    const autoTable = (await import('jspdf-autotable')).default
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('CYBERLAB X — Security Reports', 14, 16)
    doc.setFontSize(10)
    doc.text(`Exported: ${new Date().toLocaleString()}`, 14, 24)

    const rows = filtered.map((r) => [
      r.id.slice(0, 8) + '...',
      new Date(r.created_at).toLocaleDateString(),
      r.category,
      r.security_score + '%',
      r.status,
    ])
    autoTable(doc, {
      head: [['ID', 'Date', 'Category', 'Score', 'Status']],
      body: rows,
      startY: 32,
      theme: 'grid',
      headStyles: { fillColor: [0, 255, 136], textColor: [5, 8, 7] },
      alternateRowStyles: { fillColor: [240, 240, 240] },
    })
    doc.save('cyberlab-x-reports.pdf')
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-white">Security Reports</h2>
          <p className="text-muted text-sm mt-1">{reports.length} total reports</p>
        </div>
        <button onClick={exportPDF} disabled={reports.length === 0} className="btn-ghost flex items-center gap-2 disabled:opacity-40">
          <Download className="w-4 h-4" />
          Export PDF
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-muted self-center" />
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => { setCategory(c); setPage(0) }}
            className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all capitalize ${
              category === c ? 'bg-primary/10 border-primary/30 text-primary' : 'border-white/10 text-muted hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <GlassCard padding={false}>
        {loading ? (
          <div className="text-center py-16 text-muted">Loading reports...</div>
        ) : paged.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <FileX className="w-10 h-10 text-muted opacity-30 mx-auto" />
            <p className="text-muted">No reports found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8">
                  {['ID', 'Date', 'Category', 'Score', 'Status', ''].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-muted uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.map((r, i) => (
                  <motion.tr
                    key={r.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-b border-white/5 hover:bg-white/3 cursor-pointer transition-colors"
                    onClick={() => setSelected(r)}
                  >
                    <td className="px-5 py-3 font-mono text-xs text-muted">{r.id.slice(0, 8)}...</td>
                    <td className="px-5 py-3 text-white/70">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-3 text-white capitalize">{r.category}</td>
                    <td className="px-5 py-3"><ScoreBadge score={r.security_score} /></td>
                    <td className="px-5 py-3"><StatusBadge status={r.status} /></td>
                    <td className="px-5 py-3">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(r.id) }}
                        disabled={deleting === r.id}
                        className="p-1.5 text-muted hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/8">
            <span className="text-xs text-muted">
              Page {page + 1} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => p - 1)} disabled={page === 0} className="btn-ghost py-1 px-3 text-xs disabled:opacity-30">← Prev</button>
              <button onClick={() => setPage((p) => p + 1)} disabled={page >= totalPages - 1} className="btn-ghost py-1 px-3 text-xs disabled:opacity-30">Next →</button>
            </div>
          </div>
        )}
      </GlassCard>

      <AnimatePresence>
        {selected && <ReportModal report={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </div>
  )
}
