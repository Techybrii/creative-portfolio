import { useEffect, useRef } from 'react'
import './MoonPond.css'

const art = '/pond/'

// left %, bottom %, width %, flipped
const lotuses = [
    [2, 5, 11, false],
    [12, 13, 7, true],
    [30, 31, 3.5, false],
    [57, 35, 3, true],
    [75, 15, 5.5, false],
    [85, 6, 10, true],
]

// a gust swells slowly, peaks, then fades without bouncing
const PEAK = 1.3
const swell = (t) => (t <= 0 ? 0 : (t / PEAK) ** 2 * Math.exp(2 * (1 - t / PEAK)))

// seconds: how fast a flower glides away, and how slowly it returns
const GLIDE_OUT = 0.9
const DRIFT_BACK = 3.2

export default function MoonPond() {
    const pondRef = useRef(null)
    const canvasRef = useRef(null)

    useEffect(() => {
        const pond = pondRef.current
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const floating = [...pond.querySelectorAll('[data-depth]')]
        const trees = [...pond.querySelectorAll('.pond-willow')]
        const ripples = []
        let gusts = []
        const nudges = new Map()
        let lastTouched = null
        let lastRipple = 0
        let raf

        const resize = () => {
            const ratio = window.devicePixelRatio || 1
            canvas.width = canvas.clientWidth * ratio
            canvas.height = canvas.clientHeight * ratio
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        }

        const addGust = (x, power) => {
            const dir = x < window.innerWidth / 2 ? 1 : -1
            gusts.push({ x, power, dir, born: performance.now() })
        }

        // wind reaches things farther from your finger a bit later
        const windAt = (x, now) => {
            const total = gusts.reduce((sum, g) => {
                const t = (now - g.born) / 1000 - Math.abs(x - g.x) / 700
                return sum + g.dir * g.power * swell(t)
            }, 0)
            return Math.max(-1.3, Math.min(1.3, total))
        }

        const ripple = (e, max) => {
            const r = canvas.getBoundingClientRect()
            const y = e.clientY - r.top
            if (y < r.height * 0.4) return // no ripples in the sky
            ripples.push({ x: e.clientX - r.left, y, r: 4, max, alpha: 0.5 })
        }

        // the one flower (or swan) under the pointer, if any
        const touched = (e) =>
            [...floating].reverse().find((el) => {
                const r = el.getBoundingClientRect()
                return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
            })

        // push away from the pointer, starting from wherever the flower is now
        const nudge = (el, e) => {
            const r = el.getBoundingClientRect()
            const dx = r.left + r.width / 2 - e.clientX
            const dy = r.top + r.height / 2 - e.clientY
            const length = Math.hypot(dx, dy) || 1
            const reach = 55 + 45 * Number(el.dataset.depth)
            const at = nudges.get(el) || { x: 0, y: 0 }
            nudges.set(el, {
                fromX: at.x,
                fromY: at.y,
                toX: (dx / length) * reach,
                toY: (dy / length) * reach * 0.4, // flatter, like it's lying on water
                x: at.x,
                y: at.y,
                born: performance.now(),
            })
        }

        const onDown = (e) => {
            ripple(e, 110)
            const el = touched(e)
            lastTouched = el
            if (calm) return
            if (el) nudge(el, e)
            else addGust(e.clientX, 1) // open water: only the willows sway
        }

        const onMove = (e) => {
            const now = performance.now()
            if (now - lastRipple > 160) {
                lastRipple = now
                ripple(e, 45)
            }
            const el = touched(e)
            if (el && el !== lastTouched && !calm) nudge(el, e)
            lastTouched = el
        }

        const draw = (now) => {
            ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
            for (let i = ripples.length - 1; i >= 0; i--) {
                const p = ripples[i]
                p.r += 1.4
                p.alpha -= 0.008
                if (p.alpha <= 0 || p.r >= p.max) {
                    ripples.splice(i, 1)
                    continue
                }
                ctx.beginPath()
                ctx.ellipse(p.x, p.y, p.r, p.r * 0.34, 0, 0, Math.PI * 2)
                ctx.strokeStyle = `rgba(220,236,255,${p.alpha})`
                ctx.stroke()
            }

            if (!calm) {
                gusts = gusts.filter((g) => now - g.born < 10000)
                const width = window.innerWidth
                trees.forEach((el) => {
                    const right = el.classList.contains('right')
                    const breeze = Math.sin(now / 2600 + (right ? 2 : 0)) * 0.35
                    const bend = windAt(right ? width * 0.9 : width * 0.1, now) * 2.4 + breeze
                    // hanging side swings, anchored side stays put
                    el.style.transform = `skewX(${right ? bend : -bend}deg)`
                })
                floating.forEach((el, i) => {
                    const depth = Number(el.dataset.depth)
                    const n = nudges.get(el)
                    if (n) {
                        const t = Math.max(0, now - n.born) / 1000
                        if (t < GLIDE_OUT) {
                            const k = 1 - (1 - t / GLIDE_OUT) ** 3 // quick start, soft stop
                            n.x = n.fromX + (n.toX - n.fromX) * k
                            n.y = n.fromY + (n.toY - n.fromY) * k
                        } else {
                            const k = 0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, (t - GLIDE_OUT) / DRIFT_BACK))
                            n.x = n.toX * k
                            n.y = n.toY * k
                        }
                    }
                    const x = n ? n.x : 0
                    const y = n ? n.y : 0
                    const bob = Math.sin(now / 1700 + i * 1.7) * 2 * depth
                    el.style.translate = `${x}px ${y + bob}px`
                    el.style.rotate = `${x * 0.04}deg`
                })
            }
            raf = requestAnimationFrame(draw)
        }

        resize()
        window.addEventListener('resize', resize)
        pond.addEventListener('pointerdown', onDown)
        pond.addEventListener('pointermove', onMove)
        raf = requestAnimationFrame(draw)

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize', resize)
            pond.removeEventListener('pointerdown', onDown)
            pond.removeEventListener('pointermove', onMove)
        }
    }, [])

    return (
        <section className="moon-pond" ref={pondRef} aria-label="Moonlit lotus pond">
            <img className="pond-moon" src={`${art}moon.webp`} alt="" />
            <img className="pond-water" src={`${art}water.webp`} alt="" />
            <canvas className="pond-ripples" ref={canvasRef} />
            <img className="pond-willow left" src={`${art}willow-left.webp`} alt="" />
            <img className="pond-willow right" src={`${art}willow-right.webp`} alt="" />
            <div className="pond-swan" data-depth="0.6">
                <img src={`${art}swan.webp`} alt="" />
                <img className="mirror" src={`${art}swan.webp`} alt="" />
            </div>
            {lotuses.map(([left, bottom, width, flip]) => (
                <div
                    className="pond-lotus"
                    key={left}
                    data-depth={Math.max(0.3, width / 11)}
                    style={{
                        left: `${left}%`,
                        bottom: `${bottom}%`,
                        width: `max(${width * 6}px, ${width}%)`,
                        filter: `brightness(${0.5 + width / 45}) saturate(0.75)`,
                    }}
                >
                    <img src={`${art}lotus.webp`} alt="" style={{ scale: flip ? '-1 1' : '1' }} />
                    <img className="mirror" src={`${art}lotus.webp`} alt="" style={{ scale: flip ? '-1 -1' : '1 -1' }} />
                </div>
            ))}
            <div className="pond-note">
                <p>Click the water to send a ripple.</p>
            </div>
        </section>
    )
}