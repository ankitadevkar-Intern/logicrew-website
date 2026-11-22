import { useEffect, useRef, useState } from 'react'

// Counts a stat like "120+", "99.2%" or "1,500" up from 0 when it scrolls into view.
export default function CountUp({ value, duration = 1600 }) {
  const text = String(value)
  const m = text.match(/^(\D*)([\d,.]+)(.*)$/)
  const prefix = m ? m[1] : ''
  const raw = m ? m[2] : ''
  const suffix = m ? m[3] : ''
  const target = m ? parseFloat(raw.replace(/,/g, '')) : 0
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0
  const commas = raw.includes(',')

  const ref = useRef(null)
  const [n, setN] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!m || !el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !('IntersectionObserver' in window)) { setN(target); return }

    let raf
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1)
        setN(target * (1 - Math.pow(1 - p, 3)))
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [value, duration])

  if (!m) return <>{text}</>
  const shown = commas
    ? n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : n.toFixed(decimals)

  return (
    <span ref={ref} aria-label={text} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {prefix}{shown}{suffix}
    </span>
  )
}
