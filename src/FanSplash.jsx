
import { useEffect, useId, useState } from 'react'
import {
    motion,
    animate,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
} from 'motion/react'

import './FanSplash.css'

const CX = 300
const CY = 295
const R = 260
const PANELS = 16
const PANEL_ANGLE = 180 / PANELS

function pointAt(degrees) {
    const radians = ((180 - degrees) * Math.PI) / 180

    return {
        x: CX + R * Math.cos(radians),
        y: CY - R * Math.sin(radians),
    }
}

function panelPath(start, end) {
    const a = pointAt(start)
    const b = pointAt(end)

    return `
    M ${CX} ${CY}
    L ${a.x} ${a.y}
    A ${R} ${R} 0 0 1 ${b.x} ${b.y}
    Z
  `
}

function DottedLettering({ text, reduceMotion }) {
    const [dots, setDots] = useState([])

    useEffect(() => {
        let cancelled = false

        async function generateDots() {
            try {
                await document.fonts.load('160px "Great Vibes"')
            } catch {
                // Use fallback font.
            }

            if (cancelled) return

            const canvas = document.createElement('canvas')
            const ctx = canvas.getContext('2d', {
                willReadFrequently: true,
            })

            if (!ctx) return

            canvas.width = 900
            canvas.height = 260

            ctx.fillStyle = '#ffffff'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.font = '160px "Great Vibes", cursive'
            ctx.fillText(text, 450, 136)

            const pixels = ctx.getImageData(
                0, 0, 900, 260
            ).data

            const result = []
            const spacing = 5

            for (let y = 0; y < 260; y += spacing) {
                for (let x = 0; x < 900; x += spacing) {
                    const index = (y * 900 + x) * 4

                    if (pixels[index + 3] > 105) {
                        result.push({ x, y })
                    }
                }
            }

            if (!cancelled) {
                setDots(result)
            }
        }

        generateDots()

        return () => {
            cancelled = true
        }
    }, [text])

    return (
        <motion.svg
            className="bri-dotted-svg"
            viewBox="0 0 900 260"
            role="img"
            aria-label={text}
            initial={{
                opacity: reduceMotion ? 1 : 0,
                clipPath: reduceMotion
                    ? 'inset(0% 0% 0% 0%)'
                    : 'inset(0% 100% 0% 0%)',
            }}
            animate={{
                opacity: 1,
                clipPath: 'inset(0% 0% 0% 0%)',
            }}
            transition={{
                opacity: {
                    duration: reduceMotion ? 0 : 0.5,
                    delay: reduceMotion ? 0 : 1,
                },
                clipPath: {
                    duration: reduceMotion ? 0 : 3.2,
                    delay: reduceMotion ? 0 : 1,
                    ease: [0.42, 0, 0.2, 1],
                },
            }}
        >
            {dots.map((dot, index) => (
                <circle
                    key={index}
                    cx={dot.x}
                    cy={dot.y}
                    r="1.85"
                    fill="#F5EBDD"
                />
            ))}
        </motion.svg>
    )
}

export default function FanSplash({ onComplete }) {
    const reduceMotion = useReducedMotion()
    const clipBase = useId().replace(/:/g, '')

    const progress = useMotionValue(reduceMotion ? 1 : 0)

    const [opening, setOpening] = useState(
        reduceMotion ? 1 : 0
    )

    useMotionValueEvent(progress, 'change', (value) => {
        setOpening(Math.max(0, Math.min(1, value)))
    })

    useEffect(() => {
        if (reduceMotion) {
            progress.set(1)
            setOpening(1)
            return
        }

        let cancelled = false
        const controls = []
        const timers = []

        const wait = (ms) =>
            new Promise((resolve) => {
                const timer = setTimeout(resolve, ms)
                timers.push(timer)
            })

        const move = async (target, options) => {
            if (cancelled) return

            const control = animate(progress, target, options)
            controls.push(control)
            await control
        }

        const sequence = async () => {
            // Faster landing: 0.95 seconds.
            await wait(950)
            if (cancelled) return

            // Original unfolding speed.
            await move(1, {
                duration: 1.8,
                ease: [0.42, 0, 0.2, 1],
            })
            if (cancelled) return

            // Gentle recoil.
            await move(0.955, {
                duration: 0.18,
                ease: 'easeOut',
            })
            if (cancelled) return

            // Final bounce.
            await move(1, {
                duration: 0.3,
                ease: 'easeOut',
            })
            if (cancelled) return

            // Wait for lettering to finish.
            await wait(1400)

            if (!cancelled) {
                onComplete?.()
            }
        }

        sequence()

        return () => {
            cancelled = true
            controls.forEach((control) => control.stop())
            timers.forEach(clearTimeout)
        }
    }, [progress, reduceMotion, onComplete])

    return (
        <motion.div
            className="fan-splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
                duration: reduceMotion ? 0 : 0.5,
            }}
        >
            <div className="olive-background">
                <div className="olive-grain" />
            </div>

            <div className="fan-scene">

                {/* LOTUS FAN */}
                <motion.div
                    className="fan-object"
                    initial={{
                        y: reduceMotion ? 0 : -65,
                        rotate: reduceMotion ? 0 : -4,
                        scale: 1,
                    }}
                    animate={{
                        y: reduceMotion
                            ? 0
                            : [-65, 9, -7, 0],
                        rotate: reduceMotion
                            ? 0
                            : [-4, 2, -1, 0],
                        scale: reduceMotion
                            ? 1
                            : [1, 1.025, 0.995, 1],
                    }}
                    transition={{
                        duration: reduceMotion ? 0 : 0.95,
                        times: [0, 0.48, 0.72, 1],
                        ease: 'easeInOut',
                    }}
                >
                    <svg
                        className="fan-svg"
                        viewBox="0 0 600 310"
                        role="img"
                        aria-label="Illustrated lotus fan unfolding"
                    >
                        <defs>
                            {Array.from({ length: PANELS }, (_, i) => (
                                <clipPath
                                    key={i}
                                    id={`${clipBase}-panel-${i}`}
                                >
                                    <path
                                        d={panelPath(
                                            i * PANEL_ANGLE,
                                            (i + 1) * PANEL_ANGLE
                                        )}
                                    />
                                </clipPath>
                            ))}
                        </defs>

                        {Array.from({ length: PANELS }, (_, i) => {
                            const rotation =
                                -(180 - PANEL_ANGLE) *
                                (1 - opening) *
                                (i / (PANELS - 1))

                            return (
                                <g
                                    key={i}
                                    transform={`rotate(${rotation} ${CX} ${CY})`}
                                >
                                    <image
                                        href="/fan.png"
                                        x="0"
                                        y="0"
                                        width="600"
                                        height="310"
                                        preserveAspectRatio="xMidYMid meet"
                                        clipPath={`url(#${clipBase}-panel-${i})`}
                                    />
                                </g>
                            )
                        })}

                        <circle
                            cx={CX}
                            cy={CY}
                            r="5"
                            fill="#A66B45"
                        />

                        <circle
                            cx={CX}
                            cy={CY}
                            r="2"
                            fill="#D9AD77"
                        />
                    </svg>
                </motion.div>

                {/* DOTTED BRI'S + CREATIVE PORTFOLIO */}
                <div className="welcome-lettering">
                    <h1 className="fan-title">

                        <DottedLettering
                            text="Bri's"
                            reduceMotion={reduceMotion}
                        />

                        <motion.span
                            className="creative-script"
                            initial={{
                                opacity: reduceMotion ? 1 : 0,
                                y: reduceMotion ? 0 : 10,
                            }}
                            animate={{
                                opacity: 1,
                                y: 0,
                            }}
                            transition={{
                                duration: reduceMotion ? 0 : 3,
                                delay: reduceMotion ? 0 : 1,
                                ease: 'easeOut',
                            }}
                        >
                            Creative Portfolio
                        </motion.span>

                    </h1>
                </div>

            </div>
        </motion.div>
    )
}
