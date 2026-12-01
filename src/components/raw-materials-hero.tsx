import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Animated hero: raw materials of perfumery appear one after another, morph into the next
 * and release a trail of particles, as if the scent were spreading (home page).
 *
 * To use a real video instead, put the file in public/video/ and set HERO_VIDEO to its path.
 */
const HERO_VIDEO: string | null = null

interface Material {
  name: string
  family: string
  /** Particle colour as "r,g,b". */
  rgb: string
  art: React.ReactNode
}

const s = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

const materials: Material[] = [
  {
    name: 'Rosa damascena', family: 'Fiori', rgb: '236,150,170',
    art: (
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} {...s} fill={`rgba(236,150,170,${0.08 + i * 0.04})`} transform={`rotate(${i * 72} 100 100)`} d="M100 100 C 70 70, 80 35, 100 30 C 120 35, 130 70, 100 100 Z" />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={`i${i}`} {...s} transform={`rotate(${i * 90 + 30} 100 100)`} d="M100 100 C 88 88, 92 70, 100 66 C 108 70, 112 88, 100 100 Z" />
        ))}
        <path {...s} d="M100 132 C 100 150, 96 165, 92 178 M 98 150 C 85 145, 76 150, 72 160 C 84 162, 92 158, 98 150" />
      </g>
    ),
  },
  {
    name: 'Bergamotto', family: 'Agrumi', rgb: '240,200,90',
    art: (
      <g>
        <circle cx="100" cy="100" r="62" {...s} fill="rgba(240,200,90,0.10)" />
        <circle cx="100" cy="100" r="54" {...s} />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} {...s} fill="rgba(240,200,90,0.08)" transform={`rotate(${i * 36} 100 100)`} d="M100 100 L 96 52 Q 100 48 104 52 Z" />
        ))}
        <circle cx="100" cy="100" r="5" {...s} />
      </g>
    ),
  },
  {
    name: 'Lavanda', family: 'Erbe aromatiche', rgb: '170,150,230',
    art: (
      <g>
        {[-18, 0, 18].map((dx, k) => (
          <g key={k} transform={`rotate(${dx / 2} 100 175)`}>
            <path {...s} d={`M${100 + dx} 175 C ${100 + dx} 140, ${100 + dx * 0.6} 100, ${100 + dx * 0.4} 40`} />
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse key={i} cx={100 + dx * 0.45 + (i % 2 ? 5 : -5)} cy={46 + i * 7} rx="4.5" ry="3" {...s} fill="rgba(170,150,230,0.18)" />
            ))}
          </g>
        ))}
      </g>
    ),
  },
  {
    name: 'Legno di sandalo', family: 'Legni', rgb: '205,160,120',
    art: (
      <g>
        <ellipse cx="100" cy="100" rx="64" ry="60" {...s} fill="rgba(205,160,120,0.10)" />
        {[50, 40, 31, 23, 15, 8].map((r, i) => (
          <ellipse key={i} cx={100 + i} cy={100 - i * 0.5} rx={r * 1.05} ry={r} {...s} />
        ))}
        <path {...s} d="M100 100 L 150 70 M 100 100 L 140 140" strokeDasharray="2 4" />
      </g>
    ),
  },
  {
    name: 'Olibano', family: 'Resine', rgb: '235,185,95',
    art: (
      <g>
        {[
          [80, 95, 22], [120, 88, 18], [102, 125, 24], [70, 135, 14], [135, 130, 15], [100, 70, 12],
        ].map(([x, y, r], i) => (
          <path key={i} {...s} fill="rgba(235,185,95,0.14)" d={`M${x} ${y - r * 1.4} C ${x + r} ${y - r * 0.4}, ${x + r} ${y + r}, ${x} ${y + r} C ${x - r} ${y + r}, ${x - r} ${y - r * 0.4}, ${x} ${y - r * 1.4} Z`} />
        ))}
      </g>
    ),
  },
  {
    name: 'Vaniglia', family: 'Spezie dolci', rgb: '230,215,180',
    art: (
      <g>
        {[-10, 0, 10].map((o, i) => (
          <path key={i} {...s} fill="rgba(120,80,50,0.12)" d={`M${40 + o} ${160 - o} C 80 ${120 - o}, 120 ${80 - o}, ${165 + o} ${40 - o}`} strokeWidth={5} opacity={0.6} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={`p${i}`} {...s} fill="rgba(230,215,180,0.14)" transform={`rotate(${i * 60} 138 128)`} d="M138 128 C 130 116, 134 104, 138 102 C 142 104, 146 116, 138 128 Z" />
        ))}
      </g>
    ),
  },
  {
    name: 'Iris', family: 'Fiori polverosi', rgb: '150,170,240',
    art: (
      <g>
        {[0, 120, 240].map((r) => (
          <path key={r} {...s} fill="rgba(150,170,240,0.14)" transform={`rotate(${r} 100 95)`} d="M100 95 C 80 70, 82 40, 100 32 C 118 40, 120 70, 100 95 Z" />
        ))}
        {[60, 180, 300].map((r) => (
          <path key={r} {...s} transform={`rotate(${r} 100 95)`} d="M100 95 C 92 80, 94 66, 100 62 C 106 66, 108 80, 100 95 Z" />
        ))}
        <path {...s} d="M100 115 L 100 178 M 100 150 C 115 140, 125 128, 130 112" />
      </g>
    ),
  },
  {
    name: 'Cannella', family: 'Spezie', rgb: '200,110,70',
    art: (
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`rotate(${-28 + i * 14} 100 100) translate(0 ${i * 14 - 14})`}>
            <rect x="40" y="92" width="120" height="16" rx="8" {...s} fill="rgba(200,110,70,0.14)" />
            <path {...s} d="M46 100 C 50 94, 56 94, 58 100 C 56 106, 50 106, 46 100" />
          </g>
        ))}
      </g>
    ),
  },
]

export function RawMaterialsHero({ className, children }: { className?: string; children?: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [index, setIndex] = useState(0)
  const indexRef = useRef(0)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setInterval(() => {
      indexRef.current = (indexRef.current + 1) % materials.length
      setIndex(indexRef.current)
    }, reduce ? 6000 : 4200)

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || reduce) return () => window.clearInterval(timer)

    let w = 0
    let h = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; rgb: string }
    const ps: P[] = []
    let t = 0
    let raf = 0
    const tick = () => {
      t += 0.008
      const cx = w * 0.72
      const cy = h * 0.5
      const rgb = materials[indexRef.current].rgb
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * Math.PI * 2
        const d = Math.random() * Math.min(w, h) * 0.12
        ps.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: (Math.random() - 0.5) * 0.4, vy: -0.2 - Math.random() * 0.5, life: 0, max: 220 + Math.random() * 200, r: 0.6 + Math.random() * 1.8, rgb })
      }
      ctx.clearRect(0, 0, w, h)
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]
        // A smooth swirling flow field: the "trail" of the scent.
        const ang = Math.sin(p.y * 0.006 + t) * 1.6 + Math.cos(p.x * 0.005 - t * 0.7) * 1.2
        p.vx += Math.cos(ang) * 0.03 - 0.012
        p.vy += Math.sin(ang) * 0.02 - 0.004
        p.vx *= 0.985
        p.vy *= 0.985
        p.x += p.vx
        p.y += p.vy
        p.life++
        const k = p.life / p.max
        const alpha = Math.sin(Math.PI * Math.min(k, 1)) * 0.55
        ctx.beginPath()
        ctx.fillStyle = `rgba(${p.rgb},${alpha})`
        ctx.arc(p.x, p.y, p.r * (1 + k * 1.5), 0, Math.PI * 2)
        ctx.fill()
        if (p.life >= p.max || p.x < -20 || p.y < -20) ps.splice(i, 1)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(raf)
    }
  }, [])

  const m = materials[index]

  return (
    <div className={cn('relative isolate overflow-hidden bg-card', className)}>
      {HERO_VIDEO ? (
        <video src={HERO_VIDEO} autoPlay muted loop playsInline className="absolute inset-0 -z-10 size-full object-cover opacity-70" />
      ) : (
        <>
          <div className="pointer-events-none absolute inset-0 -z-10 transition-[background] duration-[2000ms] motion-reduce:transition-none" style={{ background: `radial-gradient(60% 70% at 72% 50%, rgba(${m.rgb},0.16), transparent 70%)` }} />
          <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 -z-10 size-full" aria-hidden />
          <div className="pointer-events-none absolute inset-0 -z-10 flex items-start justify-end opacity-25 md:inset-y-0 md:right-0 md:left-auto md:w-1/2 md:items-center md:justify-center md:opacity-100" aria-hidden>
            {materials.map((mat, i) => (
              <svg
                key={mat.name}
                viewBox="0 0 200 200"
                className={cn(
                  'absolute -top-6 -right-10 size-72 text-foreground/80 transition-all md:top-auto md:right-auto md:size-[min(30rem,80%)] duration-[1600ms] ease-out motion-reduce:transition-none',
                  i === index ? 'scale-100 rotate-0 opacity-100 blur-0' : 'scale-75 -rotate-12 opacity-0 blur-md',
                )}
              >
                {mat.art}
              </svg>
            ))}
          </div>
          <div className="absolute right-6 bottom-6 hidden text-right md:block" aria-live="polite">
            <p className="eyebrow text-muted-foreground">Materia prima</p>
            <p key={m.name} className="font-display animate-in fade-in slide-in-from-bottom-2 text-2xl duration-700 motion-reduce:animate-none">{m.name}</p>
            <p className="text-xs text-muted-foreground">{m.family}</p>
          </div>
          <div className="absolute top-5 right-5 flex gap-1.5 md:top-auto md:right-6 md:bottom-24" aria-hidden>
            {materials.map((mat, i) => (
              <span key={mat.name} className={cn('h-0.5 w-5 transition-colors', i === index ? 'bg-bronze' : 'bg-border')} />
            ))}
          </div>
        </>
      )}
      {children}
    </div>
  )
}
