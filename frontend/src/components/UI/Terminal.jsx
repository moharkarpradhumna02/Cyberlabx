import { useEffect, useRef, useState } from 'react'

/**
 * Terminal — animated typewriter component.
 * @param {{ lines: string[], typingSpeed?: number, className?: string }} props
 */
export default function Terminal({ lines = [], typingSpeed = 40, className = '' }) {
  const [displayedLines, setDisplayedLines] = useState([])
  const [currentLine, setCurrentLine] = useState(0)
  const [currentChar, setCurrentChar] = useState(0)
  const [done, setDone] = useState(false)
  const timeoutRef = useRef(null)

  useEffect(() => {
    setDisplayedLines([])
    setCurrentLine(0)
    setCurrentChar(0)
    setDone(false)
  }, [lines])

  useEffect(() => {
    if (currentLine >= lines.length) {
      setDone(true)
      return
    }

    const line = lines[currentLine]

    if (currentChar < line.length) {
      timeoutRef.current = setTimeout(() => {
        setDisplayedLines((prev) => {
          const updated = [...prev]
          if (!updated[currentLine]) updated[currentLine] = ''
          updated[currentLine] = line.slice(0, currentChar + 1)
          return updated
        })
        setCurrentChar((c) => c + 1)
      }, typingSpeed)
    } else {
      // Line complete — pause before next line
      timeoutRef.current = setTimeout(() => {
        setCurrentLine((l) => l + 1)
        setCurrentChar(0)
      }, 400)
    }

    return () => clearTimeout(timeoutRef.current)
  }, [currentLine, currentChar, lines, typingSpeed])

  const getLinePrefix = (line) => {
    if (line.startsWith('> ')) return { prefix: '> ', rest: line.slice(2), color: '#00FF88' }
    if (line.startsWith('$ ')) return { prefix: '$ ', rest: line.slice(2), color: '#00D9FF' }
    if (line.startsWith('[!] ')) return { prefix: '[!] ', rest: line.slice(4), color: '#F97316' }
    if (line.startsWith('[+] ')) return { prefix: '[+] ', rest: line.slice(4), color: '#00FF88' }
    if (line.startsWith('[*] ')) return { prefix: '[*] ', rest: line.slice(4), color: '#94A3B8' }
    return { prefix: '', rest: line, color: '#94A3B8' }
  }

  return (
    <div
      className={`bg-black/60 border border-white/10 rounded-xl p-4 font-mono text-sm ${className}`}
      style={{ backdropFilter: 'blur(8px)' }}
    >
      {/* Terminal header bar */}
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
        <div className="w-3 h-3 rounded-full bg-red-500/70" />
        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
        <div className="w-3 h-3 rounded-full bg-green-500/70" />
        <span className="text-xs text-white/30 ml-2 font-mono">cyberlab-x — terminal</span>
      </div>

      <div className="space-y-1 min-h-[80px]">
        {displayedLines.map((line, i) => {
          if (!line) return null
          const { prefix, rest, color } = getLinePrefix(line)
          return (
            <div key={i} className="flex">
              <span style={{ color }} className="shrink-0">
                {prefix}
              </span>
              <span className="text-white/80">{rest}</span>
            </div>
          )
        })}

        {/* Cursor on the active line */}
        {!done && (
          <div className="flex">
            <span style={{ color: '#00FF88' }}>{'> '}</span>
            <span className="terminal-cursor" />
          </div>
        )}
        {done && (
          <div className="flex">
            <span style={{ color: '#00FF88' }}>{'> '}</span>
            <span className="terminal-cursor" />
          </div>
        )}
      </div>
    </div>
  )
}
