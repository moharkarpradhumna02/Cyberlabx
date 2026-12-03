import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Usb, AlertCircle, Info, CheckCircle, XCircle, Plug, PlugZap, Smartphone, ArrowRight } from 'lucide-react'
import GlassCard from '../../components/UI/GlassCard'

function CompatibilityBanner() {
  const hasWebUSB = 'usb' in navigator
  if (hasWebUSB) {
    return (
      <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl px-4 py-3 text-sm">
        <CheckCircle className="w-4 h-4 text-primary shrink-0" />
        <span className="text-white">WebUSB is supported in this browser. HTTPS is required for real devices.</span>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 rounded-xl px-4 py-3 text-sm">
      <AlertCircle className="w-4 h-4 text-orange-400 shrink-0" />
      <span className="text-white/80">WebUSB is not supported in this browser (Firefox/Safari). Use Chrome or Edge.</span>
    </div>
  )
}

const FAKE_DEVICE = {
  vendorId: 0x05ac,
  productId: 0x0217,
  productName: 'USB Keyboard (Simulated)',
  manufacturerName: 'CYBERLAB Demo',
  serialNumber: 'CL-X-2024-0042',
  deviceClass: 0x03,
  deviceSubclass: 0x01,
  deviceProtocol: 0x01,
  deviceVersionMajor: 1,
  deviceVersionMinor: 0,
}

export default function USBLabPage() {
  const navigate = useNavigate()
  const [device, setDevice] = useState(null)
  const [history, setHistory] = useState([])
  const [simMode, setSimMode] = useState(false)
  const [error, setError] = useState('')
  const [connecting, setConnecting] = useState(false)
  const hasWebUSB = 'usb' in navigator

  const connectDevice = async () => {
    if (simMode) {
      setDevice(FAKE_DEVICE)
      setHistory((h) => [{ ...FAKE_DEVICE, connectedAt: new Date().toLocaleTimeString(), simulated: true }, ...h])
      return
    }

    if (!hasWebUSB) {
      setError('WebUSB is not supported in this browser.')
      return
    }

    setError('')
    setConnecting(true)
    try {
      const d = await navigator.usb.requestDevice({ filters: [] })
      const info = {
        vendorId: d.vendorId,
        productId: d.productId,
        productName: d.productName || 'Unknown',
        manufacturerName: d.manufacturerName || 'Unknown',
        serialNumber: d.serialNumber || 'N/A',
      }
      setDevice(info)
      setHistory((h) => [{ ...info, connectedAt: new Date().toLocaleTimeString(), simulated: false }, ...h])
    } catch (err) {
      if (err.name !== 'NotFoundError') {
        setError(err.message || 'Failed to connect to USB device.')
      }
    } finally {
      setConnecting(false)
    }
  }

  const disconnect = () => setDevice(null)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-white">USB Lab</h2>
        <p className="text-muted text-sm mt-1">Interface with USB devices via the WebUSB API and learn about USB security.</p>
      </div>

      {/* Mobile Device Intelligence Callout */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#00FF88]/15 via-[#00D9FF]/10 to-transparent border border-[#00FF88]/30 flex items-center justify-between gap-4 flex-wrap shadow-[0_0_20px_rgba(0,255,136,0.1)]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#00FF88]/20 text-[#00FF88]">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Advanced Mobile Device Intelligence Module</h4>
            <p className="text-xs text-[#94a3b8] mt-0.5">
              USB Type-C Android detection, explicit phone consent companion workflow, authorized contacts & call logs.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/mobile')}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-[#00FF88] text-[#050807] hover:bg-[#00e67a] transition-all flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
        >
          <span>Launch Mobile Intelligence</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <CompatibilityBanner />

      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm">
          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
          <span className="text-red-300">{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Controls */}
        <GlassCard className="md:col-span-2 space-y-5">
          <h3 className="font-semibold text-white">Device Control</h3>

          {/* Sim mode toggle */}
          <div className="flex items-center justify-between p-3 bg-white/3 border border-white/8 rounded-xl">
            <span className="text-sm text-white/80">Simulated device mode</span>
            <div
              onClick={() => setSimMode((s) => !s)}
              className={`relative w-10 h-5 rounded-full cursor-pointer transition-colors ${simMode ? 'bg-secondary' : 'bg-white/10'}`}
            >
              <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-dark transition-transform ${simMode ? 'translate-x-5' : ''}`} />
            </div>
          </div>

          {!device ? (
            <button
              onClick={connectDevice}
              disabled={connecting}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {connecting ? (
                <span className="w-4 h-4 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />
              ) : (
                <Plug className="w-4 h-4" />
              )}
              {simMode ? 'Connect Simulated Device' : 'Connect USB Device'}
            </button>
          ) : (
            <button onClick={disconnect} className="btn-ghost w-full flex items-center justify-center gap-2">
              <PlugZap className="w-4 h-4" />
              Disconnect
            </button>
          )}

          {/* Permission status */}
          <div className="text-sm space-y-2">
            <p className="text-muted text-xs uppercase tracking-wider">Permission Status</p>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${device ? 'bg-primary' : 'bg-muted'}`} />
              <span className="text-white/70">{device ? 'Device connected' : 'No device connected'}</span>
            </div>
          </div>
        </GlassCard>

        {/* Device info */}
        <div className="md:col-span-3 space-y-4">
          <AnimatePresence>
            {device && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <GlassCard glow className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
                      <Usb className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{device.productName}</h3>
                      {device.simulated && <span className="text-xs text-secondary">[Simulated device]</span>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {[
                      ['Vendor ID', `0x${device.vendorId?.toString(16).toUpperCase().padStart(4, '0')}`],
                      ['Product ID', `0x${device.productId?.toString(16).toUpperCase().padStart(4, '0')}`],
                      ['Manufacturer', device.manufacturerName || 'N/A'],
                      ['Serial #', device.serialNumber || 'N/A'],
                    ].map(([k, v]) => (
                      <div key={k} className="bg-black/20 rounded-lg p-2.5">
                        <p className="text-xs text-muted">{k}</p>
                        <p className="font-mono text-white text-xs mt-0.5">{v}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Connection history */}
          <GlassCard>
            <h3 className="font-semibold text-white mb-3">Connection History (Session)</h3>
            {history.length === 0 ? (
              <p className="text-muted text-sm">No devices connected yet</p>
            ) : (
              <div className="space-y-2">
                {history.map((d, i) => (
                  <div key={i} className="flex items-center justify-between p-2.5 bg-white/3 border border-white/5 rounded-xl text-sm">
                    <div>
                      <p className="text-white font-medium">{d.productName}</p>
                      <p className="text-xs text-muted">0x{d.vendorId?.toString(16)} : 0x{d.productId?.toString(16)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted">{d.connectedAt}</p>
                      {d.simulated && <span className="text-xs text-secondary">Simulated</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </div>

      {/* Educational callouts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: Info, color: 'secondary',
            title: 'WebUSB & HTTPS',
            body: 'WebUSB requires a secure origin (HTTPS) and explicit user permission via a browser dialog. No background access is possible.',
          },
          {
            icon: AlertCircle, color: 'orange',
            title: 'Android USB Debugging',
            body: 'Android requires explicit "Allow USB debugging" authorization from the device screen. Apps cannot bypass this permission prompt.',
          },
          {
            icon: XCircle, color: 'red',
            title: 'iPhone Not Supported',
            body: 'iOS/Safari does not implement the WebUSB API. USB communication with iPhones requires native apps through Apple\'s MFi program.',
          },
        ].map(({ icon: Icon, color, title, body }) => (
          <div key={title} className={`bg-${color}-500/5 border border-${color}-500/20 rounded-xl p-4 text-sm`}>
            <p className={`font-semibold text-${color === 'secondary' ? 'secondary' : color === 'orange' ? 'orange-400' : 'red-400'} flex items-center gap-2 mb-2`}>
              <Icon className="w-4 h-4" />
              {title}
            </p>
            <p className="text-white/60">{body}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
