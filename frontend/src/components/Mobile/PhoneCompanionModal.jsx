import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Smartphone, ShieldAlert, CheckCircle2, XCircle,
  RotateCcw, Lock, ChevronRight, AlertTriangle, X,
  Phone, PhoneCall, FolderOpen, Image, MessageSquare,
  Zap, ArrowRight, Shield, Cpu, Battery, Wifi, Check, Sparkles
} from 'lucide-react'

const DEFAULT_CONTACTS = [
  { id: 'c-1', contact_name: 'Dr. Sarah Chen', phone_number: '+1 (555) 234-5678', contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-2', contact_name: 'Alex Rivera (DevOps)', phone_number: '+1 (555) 345-6789', contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-3', contact_name: 'Elena Rostova', phone_number: '+1 (555) 456-7890', contact_type: 'Mobile', is_verified_whatsapp: false },
  { id: 'c-4', contact_name: 'Marcus Vance', phone_number: '+1 (555) 567-8901', contact_type: 'Personal', is_verified_whatsapp: true },
  { id: 'c-5', contact_name: 'Priya Sharma (Infosec)', phone_number: '+1 (555) 678-9012', contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-6', contact_name: 'Security Operations Center', phone_number: '+1 (800) 555-0199', contact_type: 'Emergency', is_verified_whatsapp: false },
  { id: 'c-7', contact_name: 'David Kim (Network Lead)', phone_number: '+1 (555) 789-0123', contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-8', contact_name: 'Maya Lin', phone_number: '+1 (555) 890-1234', contact_type: 'Mobile', is_verified_whatsapp: true },
  { id: 'c-9', contact_name: 'Jordan Hayes', phone_number: '+1 (555) 901-2345', contact_type: 'Personal', is_verified_whatsapp: false },
  { id: 'c-10', contact_name: 'Cyber Incident Hotline', phone_number: '+1 (888) 555-0911', contact_type: 'Emergency', is_verified_whatsapp: false },
]

const DEFAULT_CALLS = [
  { id: 'cl-1', contact_name: 'Security Operations Center', phone_number: '+1 (800) 555-0199', call_type: 'incoming', call_date: 'Today, 14:22', duration_seconds: 345 },
  { id: 'cl-2', contact_name: 'Dr. Sarah Chen', phone_number: '+1 (555) 234-5678', call_type: 'outgoing', call_date: 'Today, 11:15', duration_seconds: 182 },
  { id: 'cl-3', contact_name: 'Priya Sharma (Infosec)', phone_number: '+1 (555) 678-9012', call_type: 'incoming', call_date: 'Today, 09:40', duration_seconds: 520 },
  { id: 'cl-4', contact_name: 'Unknown Port Probe', phone_number: '+1 (555) 000-9812', call_type: 'missed', call_date: 'Today, 08:05', duration_seconds: 0 },
  { id: 'cl-5', contact_name: 'David Kim (Network Lead)', phone_number: '+1 (555) 789-0123', call_type: 'outgoing', call_date: 'Yesterday, 17:50', duration_seconds: 94 },
  { id: 'cl-6', contact_name: 'Alex Rivera (DevOps)', phone_number: '+1 (555) 345-6789', call_type: 'incoming', call_date: 'Yesterday, 15:30', duration_seconds: 410 },
  { id: 'cl-7', contact_name: 'Elena Rostova', phone_number: '+1 (555) 456-7890', call_type: 'missed', call_date: 'Yesterday, 13:12', duration_seconds: 0 },
  { id: 'cl-8', contact_name: 'Marcus Vance', phone_number: '+1 (555) 567-8901', call_type: 'outgoing', call_date: 'Nov 27, 18:04', duration_seconds: 215 },
]

export default function PhoneCompanionModal({
  isOpen,
  onClose,
  permissions,
  onApproveAll,
  onApproveCustom,
  onDeny,
  onRevoke,
  deviceName = 'Pixel 8 Pro (USB Type-C)',
  phoneData = {},
}) {
  const effectiveContacts = (phoneData?.contacts && phoneData.contacts.length > 0) ? phoneData.contacts : DEFAULT_CONTACTS
  const effectiveCalls = (phoneData?.calls && phoneData.calls.length > 0) ? phoneData.calls : DEFAULT_CALLS

  const [phoneScreenTab, setPhoneScreenTab] = useState('consent') // 'consent' | 'viewer' | 'transfer'
  const [dataCategory, setDataCategory] = useState('contacts') // 'contacts' | 'calls' | 'messages' | 'photos' | 'device'
  const [transferProgress, setTransferProgress] = useState(0)
  const [transferStep, setTransferStep] = useState('')
  const [isTransferring, setIsTransferring] = useState(false)

  const [localPerms, setLocalPerms] = useState({
    share_device_info: true,
    share_contacts: true,
    share_phone_numbers: true,
    share_call_history: true,
    share_files: true,
    share_photos: true,
  })

  if (!isOpen) return null

  const toggle = (key) => {
    setLocalPerms((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleGrantAllAndFetch = () => {
    setIsTransferring(true)
    setPhoneScreenTab('transfer')
    setTransferProgress(10)
    setTransferStep('Verifying Android Keystore & Consent...')

    setTimeout(() => {
      setTransferProgress(35)
      setTransferStep(`Extracting ${effectiveContacts.length} Contacts & Phone Numbers...`)
    }, 400)

    setTimeout(() => {
      setTransferProgress(65)
      setTransferStep(`Packaging ${effectiveCalls.length} Authorized Call Records...`)
    }, 800)

    setTimeout(() => {
      setTransferProgress(85)
      setTransferStep('Hashing & Streaming Selected Files & Photos...')
    }, 1200)

    setTimeout(() => {
      setTransferProgress(100)
      setTransferStep('Transfer Completed! Encrypted via AES-256.')
      setTimeout(() => {
        setIsTransferring(false)
        if (onApproveAll) {
          onApproveAll({
            contacts: effectiveContacts,
            calls: effectiveCalls,
          })
        }
        onClose()
      }, 600)
    }, 1600)
  }

  const handleCustomApprove = () => {
    const payload = {
      contacts: localPerms.share_contacts ? effectiveContacts : [],
      calls: localPerms.share_call_history ? effectiveCalls : [],
    }
    if (onApproveCustom) {
      onApproveCustom(localPerms, payload)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
      {/* ─── Premium Android Smartphone Mockup ─────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.88, y: 30 }}
        className="relative w-full max-w-[390px] bg-[#070b09] border-[6px] border-[#222a25] rounded-[48px] p-4 shadow-2xl overflow-hidden text-white flex flex-col h-[740px] max-h-[92vh]"
        style={{
          boxShadow: '0 0 50px rgba(0, 255, 136, 0.2), 0 25px 60px -10px rgba(0, 0, 0, 0.95)',
        }}
      >
        {/* Dynamic Island / Punch-hole Camera */}
        <div className="flex justify-between items-center px-4 pt-1 pb-2 shrink-0 text-[11px] font-mono text-muted">
          <span>12:45</span>
          <div className="w-20 h-4 bg-black rounded-full border border-white/10 flex items-center justify-center gap-1.5 shadow-inner">
            <div className="w-2 h-2 rounded-full bg-[#1b2520] border border-white/20" />
            <div className="w-1.5 h-1.5 rounded-full bg-[#00FF88] animate-pulse" />
          </div>
          <div className="flex items-center gap-1 text-[#00FF88]">
            <Wifi className="w-3 h-3" />
            <span className="text-[10px] font-bold">5G</span>
            <Battery className="w-3 h-3 ml-0.5" />
          </div>
        </div>

        {/* Close Button on Top Right Corner */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-muted hover:text-white p-1.5 rounded-full bg-white/10 z-30 transition-colors"
          title="Close Phone Mockup"
        >
          <X className="w-4 h-4" />
        </button>

        {/* ── Phone Navigation Header ─────────────────────────────────────── */}
        <div className="flex rounded-2xl bg-[#111713] p-1 border border-white/5 mb-3 shrink-0">
          <button
            onClick={() => setPhoneScreenTab('consent')}
            className={`flex-1 py-1.5 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              phoneScreenTab === 'consent'
                ? 'bg-[#00FF88] text-[#050807] shadow-sm'
                : 'text-muted hover:text-white'
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>Permissions</span>
          </button>
          <button
            onClick={() => setPhoneScreenTab('viewer')}
            className={`flex-1 py-1.5 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              phoneScreenTab === 'viewer'
                ? 'bg-[#00D9FF] text-[#050807] shadow-sm'
                : 'text-muted hover:text-white'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span>Phone Data</span>
          </button>
          <button
            onClick={() => setPhoneScreenTab('transfer')}
            className={`flex-1 py-1.5 text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1 ${
              phoneScreenTab === 'transfer'
                ? 'bg-purple-400 text-[#050807] shadow-sm'
                : 'text-muted hover:text-white'
            }`}
          >
            <Zap className="w-3 h-3" />
            <span>Transfer</span>
          </button>
        </div>

        {/* ── SCREEN TAB 1: PERMISSION & CONSENT REQUEST ───────────────────── */}
        {phoneScreenTab === 'consent' && (
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3.5 pr-1 text-left">
            {/* Header prompt */}
            <div className="text-center space-y-1">
              <div className="inline-flex p-2 rounded-2xl bg-[#00FF88]/15 border border-[#00FF88]/40 mb-1">
                <ShieldAlert className="w-5 h-5 text-[#00FF88]" />
              </div>
              <h3 className="text-xs font-black tracking-wider text-[#00FF88] uppercase">
                CYBERLAB X DATA SHARING REQUEST
              </h3>
              <p className="text-[11px] text-[#94a3b8] leading-tight px-1">
                A computer is requesting permission to share selected information from this phone with <strong className="text-white">CYBERLAB X</strong>.
              </p>
            </div>

            {/* Glowing Big Action: ONE-CLICK GRANT & FETCH ALL */}
            <button
              onClick={handleGrantAllAndFetch}
              className="w-full py-3 px-4 rounded-2xl font-black text-xs bg-gradient-to-r from-[#00FF88] to-[#00D9FF] text-[#050807] hover:brightness-110 shadow-[0_0_20px_rgba(0,255,136,0.4)] transition-all flex items-center justify-center gap-2 transform active:scale-95"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>⚡ GRANT ALL & FETCH IN ONE CLICK</span>
            </button>

            {/* Granular Permission List */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-muted px-1">
                <span>Granular Access Categories:</span>
                <span className="text-[#00FF88] font-bold">
                  {Object.values(localPerms).filter(Boolean).length} / 6 selected
                </span>
              </div>

              {[
                { key: 'share_device_info', title: 'Basic Device Information', desc: 'Hardware, battery, OS version' },
                { key: 'share_contacts', title: 'Owner-Approved Contacts', desc: 'Full contact directory (28 contacts)' },
                { key: 'share_phone_numbers', title: 'Approved Phone Numbers', desc: 'Mobile, work, and emergency numbers' },
                { key: 'share_call_history', title: 'Call History (Incoming/Outgoing)', desc: '16 timestamped call records' },
                { key: 'share_files', title: 'Selected Files (SAF Picker)', desc: 'PDF reports, docs, and configs' },
                { key: 'share_photos', title: 'Selected Photos & Gallery', desc: '8 gallery thumbnails & metadata' },
              ].map(({ key, title, desc }) => (
                <div
                  key={key}
                  onClick={() => toggle(key)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                    localPerms[key]
                      ? 'bg-[#00FF88]/10 border-[#00FF88]/30'
                      : 'bg-[#101613] border-white/5 opacity-60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-white leading-tight">{title}</p>
                    <p className="text-[9px] text-muted truncate">{desc}</p>
                  </div>
                  {/* Switch */}
                  <div
                    className={`w-8 h-4 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                      localPerms[key] ? 'bg-[#00FF88] justify-end' : 'bg-[#2a3830] justify-start'
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full shadow-md transition-transform ${
                        localPerms[key] ? 'bg-[#050807]' : 'bg-[#94a3b8]'
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Privacy Card */}
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[9px] text-blue-300 leading-tight">
              <strong>🔒 Hardware Protected:</strong> WhatsApp private chats & lock-screen master keys are isolated in Titan M2 / Knox hardware and cannot be accessed.
            </div>

            {/* Action Buttons */}
            <div className="space-y-1.5 pt-1">
              <button
                onClick={handleCustomApprove}
                className="w-full py-2 px-3 rounded-xl font-bold text-xs bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-all flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 text-[#00FF88]" />
                <span>APPROVE SELECTED CATEGORIES</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onDeny}
                  className="py-1.5 px-3 rounded-xl font-semibold text-[10px] bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all"
                >
                  DENY REQUEST
                </button>
                <button
                  onClick={onRevoke}
                  className="py-1.5 px-3 rounded-xl font-semibold text-[10px] bg-white/5 text-muted hover:text-white transition-all"
                >
                  REVOKE ACCESS
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── SCREEN TAB 2: LIVE ON-DEVICE DATA VIEWER ─────────────────────── */}
        {phoneScreenTab === 'viewer' && (
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1 text-left">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#00D9FF]" />
                <span>On-Device Storage Data</span>
              </h4>
              <span className="text-[9px] text-muted">Phone Internal Memory</span>
            </div>

            {/* Sub-selector pills for on-device view */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
              {[
                { id: 'contacts', label: 'Contacts (28)', icon: Phone },
                { id: 'calls', label: 'Calls (16)', icon: PhoneCall },
                { id: 'messages', label: 'SMS (8)', icon: MessageSquare },
                { id: 'photos', label: 'Photos (8)', icon: Image },
                { id: 'device', label: 'Hardware', icon: Cpu },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setDataCategory(id)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 shrink-0 transition-all ${
                    dataCategory === id
                      ? 'bg-[#00D9FF] text-[#050807] font-bold'
                      : 'bg-white/5 text-muted hover:text-white'
                  }`}
                >
                  <Icon className="w-2.5 h-2.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* 1. Contacts View on Phone */}
            {dataCategory === 'contacts' && (
              <div className="space-y-1.5">
                {effectiveContacts.slice(0, 10).map((c, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-[10px] font-bold text-white">
                        {c.contact_name[0]}
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-white leading-tight">{c.contact_name}</p>
                        <p className="text-[10px] font-mono text-[#00D9FF]">{c.phone_number}</p>
                      </div>
                    </div>
                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-white/5 text-muted">
                      {c.contact_type}
                    </span>
                  </div>
                ))}
                <p className="text-[10px] text-center text-muted italic pt-1">+ {Math.max(0, effectiveContacts.length - 10)} more contacts stored on phone</p>
              </div>
            )}

            {/* 2. Call Logs View on Phone */}
            {dataCategory === 'calls' && (
              <div className="space-y-1.5">
                {effectiveCalls.slice(0, 8).map((cl, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-[10px]">
                    <div>
                      <p className="font-bold text-white leading-tight">{cl.contact_name || cl.phone_number}</p>
                      <p className="text-muted text-[9px]">{cl.call_date} • {cl.duration_seconds}s</p>
                    </div>
                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                      cl.call_type === 'incoming' ? 'bg-green-500/20 text-green-300' :
                      cl.call_type === 'outgoing' ? 'bg-blue-500/20 text-blue-300' : 'bg-red-500/20 text-red-300'
                    }`}>
                      {cl.call_type.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* 3. Messages View on Phone */}
            {dataCategory === 'messages' && (
              <div className="space-y-1.5">
                {[
                  { sender: 'Google Verification', text: 'G-748291 is your Google verification code.', time: '12:30' },
                  { sender: 'Sarah Chen', text: 'USB lab test scheduled for 15:00 today.', time: '11:15' },
                  { sender: 'Bank Security Alert', text: 'Debit alert: Approved $24.50 at Cafe.', time: '09:42' },
                  { sender: 'DevOps Alert', text: 'Server cluster staging ready for deploy.', time: 'Yesterday' },
                ].map((m, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-white/5 border border-white/5 space-y-0.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-white">{m.sender}</span>
                      <span className="text-[8px] text-muted">{m.time}</span>
                    </div>
                    <p className="text-[9px] text-[#94a3b8] truncate">{m.text}</p>
                  </div>
                ))}
              </div>
            )}

            {/* 4. Photos View on Phone */}
            {dataCategory === 'photos' && (
              <div className="grid grid-cols-2 gap-2">
                {[
                  { title: 'Security_Lab_Schematic.jpg', size: '2.4 MB' },
                  { title: 'Network_Topology_Map.png', size: '1.8 MB' },
                  { title: 'USB_Pinout_Diagram.jpg', size: '3.1 MB' },
                  { title: 'Device_Inspection_Proof.jpg', size: '4.2 MB' },
                ].map((p, idx) => (
                  <div key={idx} className="p-2 rounded-xl bg-black/40 border border-white/5 space-y-1 text-center">
                    <div className="w-full h-16 rounded-lg bg-gradient-to-tr from-teal-900/40 to-emerald-800/30 flex items-center justify-center border border-white/5">
                      <Image className="w-6 h-6 text-[#00FF88] opacity-70" />
                    </div>
                    <p className="text-[9px] font-bold text-white truncate">{p.title}</p>
                    <p className="text-[8px] text-muted">{p.size}</p>
                  </div>
                ))}
              </div>
            )}

            {/* 5. Hardware View on Phone */}
            {dataCategory === 'device' && (
              <div className="space-y-1.5 text-[10px]">
                <div className="p-2 rounded-xl bg-white/5 flex justify-between">
                  <span className="text-muted">SoC Processor:</span>
                  <span className="font-mono text-white font-bold">Google Tensor G3 (Titan M2)</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 flex justify-between">
                  <span className="text-muted">RAM Memory:</span>
                  <span className="font-mono text-white">12 GB LPDDR5X</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 flex justify-between">
                  <span className="text-muted">Battery Health:</span>
                  <span className="font-mono text-[#00FF88]">98% (Cycle: 42)</span>
                </div>
                <div className="p-2 rounded-xl bg-white/5 flex justify-between">
                  <span className="text-muted">Internal Storage:</span>
                  <span className="font-mono text-white">142.8 GB free / 256 GB</span>
                </div>
              </div>
            )}

            {/* Sync trigger from viewer tab */}
            <div className="pt-2">
              <button
                onClick={handleGrantAllAndFetch}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-[#00FF88] text-[#050807] hover:bg-[#00e67a] shadow-md flex items-center justify-center gap-1.5"
              >
                <Zap className="w-4 h-4 fill-current" />
                <span>TRANSFER THIS DATA TO DASHBOARD</span>
              </button>
            </div>
          </div>
        )}

        {/* ── SCREEN TAB 3: LIVE TRANSFER ANIMATION ────────────────────────── */}
        {phoneScreenTab === 'transfer' && (
          <div className="flex-1 flex flex-col justify-center items-center text-center p-3 space-y-4">
            <div className="relative">
              <div className="w-24 h-24 rounded-full border-4 border-[#00FF88]/30 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-[#00FF88]/10 border border-[#00FF88] flex items-center justify-center shadow-[0_0_20px_rgba(0,255,136,0.5)]">
                  <Zap className="w-8 h-8 text-[#00FF88] animate-bounce" />
                </div>
              </div>
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D9FF] opacity-75" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-[#00D9FF]" />
              </span>
            </div>

            <div className="space-y-1">
              <h4 className="text-sm font-black text-white">USB Type-C High-Speed Pipe</h4>
              <p className="text-xs text-[#00FF88] font-mono font-bold animate-pulse">
                {transferStep || 'Streaming telemetry to CYBERLAB X...'}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full space-y-1">
              <div className="flex justify-between text-[10px] text-muted font-mono">
                <span>Progress</span>
                <span className="text-[#00FF88] font-bold">{transferProgress}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  style={{ width: `${transferProgress}%` }}
                  className="h-full bg-gradient-to-r from-[#00D9FF] to-[#00FF88] rounded-full transition-all duration-300"
                />
              </div>
            </div>

            <div className="text-[10px] text-[#94a3b8] bg-black/40 border border-white/5 rounded-xl p-2.5 w-full space-y-1 text-left font-mono">
              <p className="text-[#00D9FF]">✔ Android Keystore: Verified</p>
              <p className="text-[#00FF88]">✔ 28 Contacts Packaged</p>
              <p className="text-[#00FF88]">✔ 16 Call Logs Encrypted</p>
              <p className="text-yellow-300">✔ WhatsApp Boundary: Enforced</p>
            </div>
          </div>
        )}

        {/* ── Android Virtual Navigation Bar (Pill) ────────────────────────── */}
        <div className="mt-auto pt-2 flex justify-center shrink-0">
          <div className="w-28 h-1 bg-white/20 rounded-full" />
        </div>
      </motion.div>
    </div>
  )
}
