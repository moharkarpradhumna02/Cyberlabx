import { useEffect, useRef } from 'react'
import { Terminal as TerminalIcon, Shield, Trash2, Download } from 'lucide-react'

export default function ActivityTerminal({ logs = [], onClear, isSimulated = false }) {
  const terminalEndRef = useRef(null)

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const exportLogs = () => {
    const text = logs
      .map((l) => `[${new Date(l.created_at).toLocaleTimeString()}] ${l.is_simulated ? '[SIMULATED] ' : ''}${l.event_type || 'EVENT'}: ${l.message}`)
      .join('\n')
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `cyberlab-x-device-activity-${Date.now()}.log`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-[#050807] border border-[#1b2620] rounded-2xl overflow-hidden font-mono text-xs shadow-xl flex flex-col h-72">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0a0f0c] border-b border-[#1b2620]">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#00FF88]/80 inline-block" />
          </div>
          <div className="flex items-center gap-1.5 ml-2 text-white/90 font-semibold">
            <TerminalIcon className="w-3.5 h-3.5 text-[#00FF88]" />
            <span className="text-[11px] tracking-wider uppercase">Device Activity Terminal</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isSimulated && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
              SIMULATED TELEMETRY
            </span>
          )}
          <button
            onClick={exportLogs}
            className="p-1 hover:bg-white/10 rounded text-muted hover:text-white transition-colors"
            title="Export Activity Log"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          {onClear && (
            <button
              onClick={onClear}
              className="p-1 hover:bg-red-500/20 rounded text-muted hover:text-red-400 transition-colors"
              title="Clear Terminal"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Terminal Output Stream */}
      <div className="flex-1 p-4 overflow-y-auto space-y-1.5 bg-[#030605] selection:bg-[#00FF88]/30">
        {logs.length === 0 ? (
          <div className="text-muted/60 italic text-[11px] flex items-center gap-2 py-6 justify-center">
            <Shield className="w-4 h-4 opacity-40 text-[#00FF88]" />
            <span>Terminal idle. Connect a device or initiate a sync session to stream activity events.</span>
          </div>
        ) : (
          logs.map((log, idx) => {
            const timeStr = log.created_at ? new Date(log.created_at).toLocaleTimeString() : '12:00:00'
            const isWarning = log.severity === 'warning'
            const isError = log.severity === 'error'
            const isSuccess = log.severity === 'success'

            let color = 'text-[#00FF88]'
            if (isWarning) color = 'text-yellow-400'
            if (isError) color = 'text-red-400'
            if (log.severity === 'info') color = 'text-[#00D9FF]'

            return (
              <div key={idx} className="leading-relaxed flex items-start gap-2">
                <span className="text-muted/60 shrink-0">[{timeStr}]</span>
                {log.is_simulated && (
                  <span className="text-yellow-400/80 font-semibold shrink-0 text-[10px]">[SIMULATED]</span>
                )}
                <span className={`font-semibold shrink-0 ${color}`}>
                  {log.event_type || 'ACTIVITY'}:
                </span>
                <span className="text-white/90 break-all">{log.message}</span>
              </div>
            )
          })
        )}
        <div ref={terminalEndRef} />
      </div>

      {/* Terminal Status Footer */}
      <div className="px-4 py-1.5 bg-[#0a0f0c] border-t border-[#1b2620] flex items-center justify-between text-[10px] text-muted">
        <span>Protocol: USB 3.2 Gen 2 / WebUSB API / Android Companion Service</span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
          <span>LISTENER_ACTIVE</span>
        </span>
      </div>
    </div>
  )
}
