import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Lenis from 'lenis'
import { profile, stats, marks, primaryBuilds, garageLab, systems, achievements, comms } from '../data.js'
import { recent } from './recent.js'
import { createStage } from './scene.js'

const CHAPTERS = [
  { id: 'intro', label: 'Intro' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

// newest role first; the armor builds outward from the core to match.
// (Layer names are presentation only; facts come from data.js.)
const ROLES = [...marks].reverse()
const LAYERS = [
  { layer: 'Command frame', parts: 'Chest · spine · collar' },
  { layer: 'Sensors & reach', parts: 'Shoulders · arms · hands' },
  { layer: 'Drivetrain', parts: 'Hips · thighs · knees' },
  { layer: 'Foundation', parts: 'Shins · boots · stance' },
]
const NOW_SHARE = 0.3 // part of the experience chapter given to the 2026 block

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const manual = typeof window !== 'undefined' && new URLSearchParams(location.search).has('still')

// ── text scramble ───────────────────────────────────────────────────────────
const GLYPHS = '▚▞▟▙◢◣◤◥01#/<>=+*'
function Scramble({ text, delay = 0, speed = 28, className, as: Tag = 'span' }) {
  const [out, setOut] = useState(reduceMotion ? text : '')
  useEffect(() => {
    if (reduceMotion) return setOut(text)
    let frame = 0
    let raf
    let start
    const total = text.length + 10
    const tick = (now) => {
      if (start === undefined) start = now + delay
      if (now < start) {
        raf = requestAnimationFrame(tick)
        return
      }
      frame = Math.floor((now - start) / speed)
      let s = ''
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ') s += ' '
        else if (i < frame - 6) s += text[i]
        else if (i < frame) s += GLYPHS[(Math.random() * GLYPHS.length) | 0]
        else s += '\u00a0'
      }
      setOut(s)
      if (frame < total) raf = requestAnimationFrame(tick)
      else setOut(text)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, delay, speed])
  return (
    <Tag className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{out}</span>
    </Tag>
  )
}

function CountUp({ to, suffix = '', run }) {
  const [v, setV] = useState(reduceMotion ? to : 0)
  useEffect(() => {
    if (!run || reduceMotion) return
    let raf
    const t0 = performance.now()
    const tick = (now) => {
      const t = clamp((now - t0) / 1400)
      setV(Math.round(to * (1 - Math.pow(1 - t, 3))))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [to, run])
  return (
    <>
      {v}
      {suffix}
    </>
  )
}

// ── boot overlay ────────────────────────────────────────────────────────────
const bootLines = (total) => [
  'NACRE SYSTEMS · COLD START',
  `plate lattice ............ ${total} segments`,
  'pearl core ............... priming',
  'optics ................... online',
  'pilot .................... H. C. PERLA',
]
function Boot({ done, total }) {
  const BOOT = bootLines(total)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reduceMotion) return
    const id = setInterval(() => setN((x) => Math.min(BOOT.length, x + 1)), 190)
    return () => clearInterval(id)
  }, [])
  return (
    <div className={`boot ${done ? 'boot--done' : ''}`} aria-hidden="true">
      <div className="boot__lines">
        {BOOT.slice(0, n).map((l, i) => (
          <div key={i} className="boot__line">
            <span className="boot__ok">{i === 0 ? '◆' : '›'}</span> {l}
          </div>
        ))}
      </div>
      <div className="boot__bar">
        <span style={{ transform: `scaleX(${n / BOOT.length})` }} />
      </div>
    </div>
  )
}

// ── fixed HUD frame ─────────────────────────────────────────────────────────
function useClock() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return t
}

function HUD({ chapter, stats, go, ready }) {
  const now = useClock()
  const active = Math.min(3, Math.floor(chapter + 0.01))
  return (
    <div className={`hud ${ready ? 'hud--on' : ''} ${(chapter > 1.01 && chapter < 1.29) || (chapter > 2.02 && chapter < 2.97) ? 'hud--reading' : ''}`}>
      <div className="hud__corner hud__corner--tl" />
      <div className="hud__corner hud__corner--tr" />
      <div className="hud__corner hud__corner--bl" />
      <div className="hud__corner hud__corner--br" />
      <a className="hud__brand" href="#intro" onClick={(e) => go(e, 0)}>
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 3 L35 11.5 L35 28.5 L20 37 L5 28.5 L5 11.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M20 10 L26 20 L20 30 L14 20Z" fill="var(--red)" />
        </svg>
        <span>
          <b>NACRE-12</b>
          <i>H. C. Perla</i>
        </span>
      </a>
      <nav className="hud__nav" aria-label="Sections">
        {CHAPTERS.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} className={i === active ? 'is-active' : ''} onClick={(e) => go(e, i)}>
            <em>0{i + 1}</em>
            {c.label}
          </a>
        ))}
      </nav>
      <div className="hud__telemetry" aria-hidden="true">
        <div>
          <span>Plates</span>
          <b>
            {String(stats.plates).padStart(2, '0')}/{stats.total}
          </b>
        </div>
        <div>
          <span>Core</span>
          <b>{stats.core}%</b>
        </div>
        <div className="hud__meter">
          <i style={{ transform: `scaleX(${clamp(chapter / 3)})` }} />
        </div>
      </div>
      <div className="hud__clock" aria-hidden="true">
        {profile.location.toUpperCase()} · {now.toLocaleTimeString('en-US', { hour12: false, timeZone: 'America/Los_Angeles' })}
      </div>
      <div className="hud__ruler" aria-hidden="true" style={{ '--p': chapter / 3 }} />
    </div>
  )
}

// ── sections ────────────────────────────────────────────────────────────────
function Intro({ refEl, p, ready }) {
  const [role, setRole] = useState(0)
  useEffect(() => {
    if (!ready || reduceMotion) return
    const id = setInterval(() => setRole((r) => (r + 1) % profile.roles.length), 3600)
    return () => clearInterval(id)
  }, [ready])
  const fade = 1 - clamp((p - 0.45) / 0.4)
  return (
    <section id="intro" ref={refEl} className="chapter chapter--intro">
      <div className="sticky">
        <div className="intro" style={{ opacity: fade, transform: `translateY(${(1 - fade) * -40}px)` }}>
          {ready && (
            <>
              <p className="kicker">
                <span className="dot" /> Identity verified · {profile.location}
              </p>
              <h1 className="intro__name">
                <Scramble text={profile.firstName} delay={1500} />
                <Scramble text={profile.lastName} delay={1850} className="intro__last" />
              </h1>
              <div className="intro__role">
                <span className="intro__roleLabel">{profile.title} · {profile.company}</span>
                <span className="intro__roleSwap">
                  <Scramble key={role} text={profile.roles[role]} delay={role === 0 ? 1200 : 0} speed={22} />
                </span>
              </div>
              <p className="intro__summary rise" style={{ animationDelay: '2.6s' }}>
                {profile.summary}
              </p>
              <div className="intro__stats">
                {stats.map((s, i) => (
                  <div key={s.label} className="stat rise" style={{ animationDelay: `${2.8 + i * 0.12}s` }}>
                    <b>
                      <CountUp to={s.value} suffix={s.suffix} run={ready} />
                    </b>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="scrollcue" style={{ opacity: ready ? fade : 0 }}>
          <span>Scroll to suit up</span>
          <i />
        </div>
      </div>
    </section>
  )
}

function TiltCard({ children, className }) {
  const ref = useRef(null)
  const onMove = (e) => {
    if (reduceMotion) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    ref.current.style.setProperty('--rx', `${(0.5 - y) * 8}deg`)
    ref.current.style.setProperty('--ry', `${(x - 0.5) * 10}deg`)
    ref.current.style.setProperty('--mx', `${x * 100}%`)
    ref.current.style.setProperty('--my', `${y * 100}%`)
  }
  const onLeave = () => {
    ref.current.style.setProperty('--rx', '0deg')
    ref.current.style.setProperty('--ry', '0deg')
  }
  return (
    <div ref={ref} className={className} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  )
}

function useInView(opts) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.2, ...opts })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const [ref, seen] = useInView()
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'is-in' : ''} ${className}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </Tag>
  )
}

const Recent = memo(function Recent({ refEl }) {
  return (
    <div className="now" ref={refEl}>
      <div className="now__col">
        <Reveal className="now__head">
          <p className="kicker">
            <span className="dot" /> Now · {recent.company} · {recent.year}
          </p>
          <h2 className="display">
            {recent.title[0]}
            <br />
            <span className="grad">{recent.title[1]}</span>
          </h2>
          <p className="now__sum">{recent.summary}</p>
        </Reveal>
        <div className="now__nums">
          {recent.numbers.map((n, i) => (
            <Reveal key={n.label} delay={(i % 2) * 0.08} className="num">
              <b>{n.value}</b>
              <span>{n.label}</span>
              <i>{n.note}</i>
            </Reveal>
          ))}
        </div>
        <ol className="now__work">
          {recent.work.map((w) => (
            <Reveal key={w.name} as="li">
              <em>{w.when}</em>
              <h3>{w.name}</h3>
              <p>{w.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  )
})

function Experience({ refEl, nowRef, rolesRef, p }) {
  const idx = Math.min(3, Math.floor(p * 4))
  const m = ROLES[idx]
  const L = LAYERS[idx]
  const year = m.period.split('—')[0].trim()
  return (
    <section id="experience" ref={refEl} className="chapter">
      <Recent refEl={nowRef} />
      <div className="roles" ref={rolesRef}>
        <div className="sticky">
          <div className="exp">
            <p className="kicker">
              <span className="dot" /> Career · newest first
            </p>
            <div className="exp__year" aria-hidden="true">
              <Scramble key={year} text={year} speed={40} />
            </div>
            <div className="exp__card" key={idx}>
              <div className="exp__layer">
                {L.layer} <span>{L.parts}</span>
              </div>
              <h2 className="exp__company">{m.company}</h2>
              <h3 className="exp__role">{m.role}</h3>
              <p className="exp__period">{m.period}</p>
              <ul className="exp__bullets">
                {m.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="tags">
                {m.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
            <ol className="exp__rail">
              {ROLES.map((mk, i) => (
                <li key={mk.period} className={i < idx ? 'is-done' : i === idx ? 'is-active' : ''}>
                  <i />
                  <span>{mk.period.split('—')[0].trim()}</span>
                  <b>{mk.company}</b>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}

const Projects = memo(function Projects({ refEl }) {
  const toolkit = useMemo(() => systems.flatMap((s) => s.skills.map((k) => k.name)), [])
  return (
    <section id="projects" ref={refEl} className="chapter chapter--proj">
      <div className="proj">
        <Reveal className="proj__head">
          <p className="kicker">
            <span className="dot" /> Projects · powered by the core
          </p>
          <h2 className="display">
            Systems that
            <br />
            <span className="grad">run themselves.</span>
          </h2>
          <p className="lede">Production pipelines and platforms from the day job, then the side builds from the garage.</p>
        </Reveal>
        <div className="proj__grid">
          {primaryBuilds.map((b, i) => (
            <Reveal key={b.name} delay={i * 0.06}>
              <TiltCard className="build">
                <div className="build__top">
                  <span className="build__idx">{b.index}</span>
                  <span className="build__tag">{b.tag}</span>
                </div>
                <h3>{b.name}</h3>
                <p className="build__metric">{b.metric}</p>
                <p className="build__desc">{b.description}</p>
                {b.points && (
                  <ul className="build__points">
                    {b.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
                <div className="tags">
                  {b.stack.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <i className="build__glare" />
              </TiltCard>
            </Reveal>
          ))}
        </div>

        <Reveal className="proj__sub">
          <h3 className="subhead">
            <span>From the garage</span> side builds
          </h3>
        </Reveal>
        <div className="lab">
          {garageLab.map((g, i) => {
            const Inner = (
              <>
                <span className="lab__cat">{g.cat}</span>
                <h4>{g.name}</h4>
                <p>{g.description}</p>
                <div className="lab__stack">{g.stack.join(' · ')}</div>
                {g.url && <span className="lab__link">View on GitHub ↗</span>}
              </>
            )
            return (
              <Reveal key={g.name} delay={(i % 3) * 0.06}>
                {g.url ? (
                  <a className="lab__item" href={g.url} target="_blank" rel="noreferrer">
                    {Inner}
                  </a>
                ) : (
                  <div className="lab__item">{Inner}</div>
                )}
              </Reveal>
            )
          })}
        </div>

        <Reveal className="toolkit">
          <h3 className="subhead">
            <span>Loadout</span> toolkit
          </h3>
          <div className="toolkit__chips">
            {toolkit.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
})

const Contact = memo(function Contact({ refEl }) {
  return (
    <section id="contact" ref={refEl} className="chapter chapter--contact">
      <div className="contact">
        <Reveal>
          <p className="kicker">
            <span className="dot" /> Contact · channel open
          </p>
          <h2 className="display">
            Let’s build
            <br />
            <span className="grad">what’s next.</span>
          </h2>
        </Reveal>
        <div className="comms">
          {comms.map((c, i) => (
            <Reveal key={c.label} delay={i * 0.07}>
              <a className="comm" href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                <span>{c.label}</span>
                <b>{c.value}</b>
                <i>↗</i>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal className="creds">
          {achievements.map((a) => (
            <div key={a.title} className="cred">
              <span>{a.kicker}</span>
              <b>{a.title}</b>
              <i>{a.sub}</i>
            </div>
          ))}
        </Reveal>
        <footer className="foot">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <a href="../">Classic site ↗</a>
        </footer>
      </div>
    </section>
  )
})

// ── app ─────────────────────────────────────────────────────────────────────
export default function App() {
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const lenisRef = useRef(null)
  const refs = [useRef(null), useRef(null), useRef(null), useRef(null)]
  const nowRef = useRef(null)
  const rolesRef = useRef(null)
  const [chapter, setChapter] = useState(0)
  const [prog, setProg] = useState([0, 0, 0, 0])
  const [stats, setStats] = useState({ plates: 0, total: 0, core: 0 })
  const [booted, setBooted] = useState(reduceMotion || manual)

  useLayoutEffect(() => {
    let stage
    try {
      stage = createStage(canvasRef.current, { reduce: reduceMotion, manual })
    } catch (err) {
      // no WebGL: the page still works as a plain light layout
      console.warn('3D stage unavailable', err)
      setBooted(true)
      return
    }
    stageRef.current = stage
    stage.startBoot()
    setStats({ ...stage.state.stats })
    const t = setTimeout(() => setBooted(true), reduceMotion ? 0 : 1250)
    const id = setInterval(() => {
      const next = stage.state.stats
      setStats((cur) => (cur.plates === next.plates && cur.core === next.core ? cur : { ...next }))
    }, 120)
    return () => {
      clearTimeout(t)
      clearInterval(id)
      stage.destroy()
    }
  }, [])

  useEffect(() => {
    if (!reduceMotion && !manual) {
      const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 })
      lenisRef.current = lenis
      let raf
      const loop = (t) => {
        lenis.raf(t)
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
      return () => {
        cancelAnimationFrame(raf)
        lenis.destroy()
      }
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const vh = window.innerHeight
      const ps = refs.map((r) => {
        const el = r.current
        const span = Math.max(1, el.offsetHeight - vh)
        return clamp((y - el.offsetTop) / span)
      })
      // experience = the 2026 block, then the pinned roles
      const top = refs[1].current.offsetTop
      const rolesTop = top + nowRef.current.offsetHeight
      const pNow = clamp((y - top) / (rolesTop - top))
      const pRoles = clamp((y - rolesTop) / Math.max(1, rolesRef.current.offsetHeight - vh))
      ps[1] = pRoles
      const pExp = pNow * NOW_SHARE + pRoles * (1 - NOW_SHARE)
      let c = 0
      for (let i = 0; i < 4; i++) if (y >= refs[i].current.offsetTop - 1) c = i + [ps[0], pExp, ps[2], 0][i]
      // projects hand over to contact when contact reaches the top (or the page ends)
      const maxY = document.documentElement.scrollHeight - vh
      const projEl = refs[2].current
      if (y >= projEl.offsetTop) c = 2 + clamp((y - projEl.offsetTop) / Math.max(1, Math.min(maxY, refs[3].current.offsetTop) - projEl.offsetTop))
      setProg(ps)
      setChapter(c)
      stageRef.current?.setChapter(c)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const go = (e, i) => {
    e.preventDefault()
    const el = refs[i].current
    const y = el.offsetTop
    if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.8 })
    else window.scrollTo(0, y)
  }

  return (
    <>
      <canvas ref={canvasRef} className="stage" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      {!manual && <Boot done={booted} total={stats.total} />}
      <HUD chapter={chapter} stats={stats} go={go} ready={booted} />
      <main>
        <Intro refEl={refs[0]} p={prog[0]} ready={booted} />
        <Experience refEl={refs[1]} nowRef={nowRef} rolesRef={rolesRef} p={prog[1]} />
        <Projects refEl={refs[2]} />
        <Contact refEl={refs[3]} />
      </main>
    </>
  )
}
