import { useEffect, useRef } from 'react'

const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF'

export default function MatrixBackground({ opacity = 0.15 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const isMobile = window.innerWidth < 768
    const fontSize = isMobile ? 14 : 12
    let columns, drops

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      columns = isMobile
        ? Math.floor(canvas.width / (fontSize * 2))
        : Math.floor(canvas.width / fontSize)
      drops = Array(columns).fill(1)
    }

    resize()
    window.addEventListener('resize', resize)

    let animId
    let lastTime = 0
    const interval = 50 // ms between frames

    function draw(timestamp) {
      if (timestamp - lastTime < interval) {
        animId = requestAnimationFrame(draw)
        return
      }
      lastTime = timestamp

      ctx.fillStyle = 'rgba(5, 8, 7, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.fillStyle = '#00FF88'
      ctx.font = `${fontSize}px JetBrains Mono, monospace`

      for (let i = 0; i < drops.length; i++) {
        const char = CHARS[Math.floor(Math.random() * CHARS.length)]
        const x = i * fontSize
        const y = drops[i] * fontSize

        // Brighter leading character
        ctx.fillStyle = drops[i] * fontSize < 20 ? '#ffffff' : '#00FF88'
        ctx.fillText(char, x, y)

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0
        }
        drops[i]++
      }

      animId = requestAnimationFrame(draw)
    }

    animId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity }}
    />
  )
}
