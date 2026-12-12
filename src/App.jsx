
import { useRef, useState, useEffect } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from 'motion/react'
import './App.css'
import GuestPhotobooth from "./GuestPhotobooth";
import AboutLetter from "./AboutLetter";

const foodPath = '/projects/foodrescue/'
const boothPath = '/photobooth/'

const foodScreens = [
  {
    image: 'dashboard.png',
    title: 'Provider dashboard',
    description: 'Manage donations and see incoming requests.',
    stage: 'Donor',
  },
  {
    image: 'donations.png',
    title: 'Manage donations',
    description: 'Add and manage food listings, portions, and deadlines.',
    stage: 'Donor',
  },
  {
    image: 'browse.png',
    title: 'Discover food',
    description: 'Find available food shared by providers.',
    stage: 'Recipient',
  },
  {
    image: 'details.png',
    title: 'Food details',
    description: 'Review portions, allergens, and pickup information.',
    stage: 'Recipient',
  },
  {
    image: 'reserve.png',
    title: 'Reserve food',
    description: 'Choose portions and send a reservation request.',
    stage: 'Recipient',
  },
  {
    image: 'request.png',
    title: 'Review requests',
    description: 'Providers approve or decline incoming requests.',
    stage: 'Donor',
  },
  {
    image: 'collected.png',
    title: 'Confirm collection',
    description: 'Complete the food-sharing journey.',
    stage: 'Donor',
  },
]

// DOTTED SIGNATURE

function DottedBrii() {
  const [dots, setDots] = useState([])
  const [viewBox, setViewBox] = useState('0 0 900 260')

  useEffect(() => {
    let cancelled = false

    async function createDots() {
      try {
        await document.fonts.load('160px "Great Vibes"')
      } catch {
        // Use fallback font.
      }

      if (cancelled) return

      const canvas = document.createElement('canvas')
      canvas.width = 900
      canvas.height = 260

      const ctx = canvas.getContext('2d', {
        willReadFrequently: true,
      })

      if (!ctx) return

      ctx.fillStyle = '#ffffff'
      ctx.font = '160px "Great Vibes", cursive'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText("Bri", 450, 139)

      const pixels = ctx.getImageData(
        0, 0, 900, 260
      ).data

      const generated = []

      for (let y = 0; y < 260; y += 5) {
        for (let x = 0; x < 900; x += 5) {
          const alpha = pixels[(y * 900 + x) * 4 + 3]

          if (alpha > 115) {
            generated.push([x, y])
          }
        }
      }

      if (!cancelled && generated.length) {
        const xs = generated.map(([x]) => x)
        const ys = generated.map(([, y]) => y)

        const minX = Math.min(...xs) - 8
        const minY = Math.min(...ys) - 8
        const width = Math.max(...xs) - minX + 8
        const height = Math.max(...ys) - minY + 8

        setViewBox(`${minX} ${minY} ${width} ${height}`)
        setDots(generated)
      }
    }

    createDots()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <svg
      className="dotted-brii"
      viewBox={viewBox}
      role="img"
      aria-label="Bri's"
    >
      {dots.map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r="1.85"
          fill="#F5EBDD"
        />
      ))}
    </svg>
  )
}

// BLACK AND WHITE PHOTO STRIP

function PhotoStrip() {
  return (
    <div className="photo-strip">
      {[1, 2, 3, 4].map((number) => (
        <div className="strip-frame" key={number}>
          <img
            src={`${boothPath}photo${number}.png`}
            alt={`Photobooth portrait ${number}`}
          />
        </div>
      ))}
    </div>
  )
}

// REALISTIC PHOTO DISPENSER

function VintagePhotobooth() {
  const sectionRef = useRef(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  const rawMovement = useTransform(
    scrollYProgress,
    [0, 0.08, 0.88, 1],
    ['-100%', '-100%', '0%', '0%']
  )

  const stripMovement = useSpring(rawMovement, {
    stiffness: 85,
    damping: 25,
    mass: 0.6,
  })

  return (
    <section
      className="hero-scroll-stage"
      ref={sectionRef}
      id="home"
    >
      <div className="hero-sticky">
        <div className="hero-inner">

          <div className="photobooth-side">
            <div className="photobooth-machine">

              {/* Layer 1: Metal backing */}

              <img
                className="photomat-back"
                src={`${boothPath}photomat-back.png`}
                alt="Vintage metal photo dispenser"
              />

              {/* Layer 2: Printing photographs */}

              <div className="strip-window">
                <motion.div
                  className="strip-moving"
                  style={{
                    y: reduceMotion ? '0%' : stripMovement,
                  }}
                >
                  <PhotoStrip />
                </motion.div>
              </div>

              {/* Layer 3: Foreground metal */}

              <img
                className="photomat-front"
                src={`${boothPath}photomat-front.png`}
                alt=""
                aria-hidden="true"
              />

            </div>
          </div>

          <div className="hero-copy">

            <DottedBrii />

            <h1>
              Designer.
              <br />
              Developer.
            </h1>

            <p>
              Creating thoughtful digital experiences
              through design and code.
            </p>

            <a href="#work" className="hero-main-button">
              Explore my work <span>↗</span>
            </a>

          </div>
        </div>

        <div className="scroll-cue">
          Scroll to print
          <span>↓</span>
        </div>
      </div>
    </section>
  )
}

// FOODRESCUE CASE STUDY

function FoodRescueShowcase() {
  const [expanded, setExpanded] = useState(false)
  const [journey, setJourney] = useState('all')
  const [screenIndex, setScreenIndex] = useState(0)

  const visibleScreens = foodScreens
    .map((screen, index) => ({ ...screen, index }))
    .filter(
      (screen) => journey === 'all' || screen.stage === journey
    )

  const currentScreen =
    visibleScreens.find(
      (screen) => screen.index === screenIndex
    ) || visibleScreens[0]

  function changeJourney(next) {
    setJourney(next)

    const firstIndex = foodScreens.findIndex(
      (screen) => next === 'all' || screen.stage === next
    )

    setScreenIndex(firstIndex)
  }

  function moveScreen(direction) {
    const position = visibleScreens.findIndex(
      (screen) => screen.index === currentScreen.index
    )

    const next =
      (position + direction + visibleScreens.length) %
      visibleScreens.length

    setScreenIndex(visibleScreens[next].index)
  }

  return (
    <article className="food-feature">

      <div className="food-feature-top">
        <span>01 / FEATURED PROJECT</span>
        <span>2026</span>
      </div>

      <div className="food-feature-layout">

        <div className="food-feature-copy">
          <img
            src={`${foodPath}logo.png`}
            className="food-feature-logo"
            alt="FoodRescue logo"
          />

          <h3>FoodRescue.</h3>

          <p className="food-feature-lead">
            Good food. Second chances.
          </p>

          <p className="food-feature-description">
            A food-sharing mobile application connecting
            providers and recipients, making it easier to
            share surplus food and reduce waste.
          </p>

          <div className="food-tech">
            <span>Flutter</span>
            <span>Dart</span>
            <span>Firebase</span>
            <span>UI/UX</span>
          </div>

          <button
            className="food-explore-button"
            type="button"
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-controls="food-case-study"
          >
            {expanded ? 'Close case study' : 'Explore project'}
            <span>{expanded ? '↑' : '↗'}</span>
          </button>
        </div>

        <div className="food-feature-art">
          <div className="food-phone food-phone-left">
            <img
              src={`${foodPath}browse.png`}
              alt="Food discovery screen"
            />
          </div>

          <div className="food-phone food-phone-center">
            <img
              src={`${foodPath}dashboard.png`}
              alt="Provider dashboard"
            />
          </div>

          <div className="food-phone food-phone-right">
            <img
              src={`${foodPath}donations.png`}
              alt="Donation management screen"
            />
          </div>
        </div>
      </div>

      {expanded && (
        <div className="food-case-study" id="food-case-study">

          <div className="food-case-intro">
            <span className="section-label">THE PROJECT</span>
            <h3>Sharing made simple.</h3>
            <p>
              FoodRescue connects food providers with people
              and organizations looking for available food.
              The experience supports listing, browsing,
              reserving, approving, and collecting donations.
            </p>
          </div>

          <div className="food-case-facts">
            <div>
              <span>PLATFORM</span>
              <strong>Mobile application</strong>
            </div>
            <div>
              <span>BUILT WITH</span>
              <strong>Flutter · Dart · Firebase</strong>
            </div>
            <div>
              <span>FOCUS</span>
              <strong>Food sharing · UI/UX</strong>
            </div>
          </div>

          <div className="food-journey-heading">
            <span className="section-label">APP WALKTHROUGH</span>
            <h3>Explore the experience.</h3>
          </div>

          <div className="food-journey-filters">
            {[
              ['all', 'Full journey'],
              ['Donor', 'Donor'],
              ['Recipient', 'Recipient'],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={journey === value ? 'active' : ''}
                onClick={() => changeJourney(value)}
                aria-pressed={journey === value}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="food-gallery">

            <div className="food-gallery-preview">
              <button
                className="food-gallery-arrow"
                type="button"
                onClick={() => moveScreen(-1)}
                aria-label="Previous screenshot"
              >
                ←
              </button>

              <div className="food-gallery-phone">
                <img
                  src={`${foodPath}${currentScreen.image}`}
                  alt={currentScreen.title}
                  key={currentScreen.image}
                />
              </div>

              <button
                className="food-gallery-arrow"
                type="button"
                onClick={() => moveScreen(1)}
                aria-label="Next screenshot"
              >
                →
              </button>
            </div>

            <div className="food-gallery-info">

              <span className="food-gallery-count">
                {String(
                  visibleScreens.findIndex(
                    (screen) => screen.index === currentScreen.index
                  ) + 1
                ).padStart(2, '0')}
                {' / '}
                {String(visibleScreens.length).padStart(2, '0')}
              </span>

              <span className="food-gallery-role">
                {currentScreen.stage} experience
              </span>

              <h4>{currentScreen.title}</h4>
              <p>{currentScreen.description}</p>

              <div className="food-gallery-dots">
                {visibleScreens.map((screen) => (
                  <button
                    type="button"
                    key={screen.image}
                    className={
                      currentScreen.index === screen.index
                        ? 'active'
                        : ''
                    }
                    onClick={() => setScreenIndex(screen.index)}
                    aria-label={`Show ${screen.title}`}
                    aria-pressed={
                      currentScreen.index === screen.index
                    }
                  />
                ))}
              </div>

            </div>
          </div>

          <div className="food-process">
            <span className="section-label">THE PROCESS</span>

            <div className="food-process-steps">
              {[
                ['01', 'Share', 'List available food.'],
                ['02', 'Discover', 'Browse donations.'],
                ['03', 'Request', 'Reserve portions.'],
                ['04', 'Approve', 'Review the request.'],
                ['05', 'Collect', 'Confirm pickup.'],
              ].map(([number, title, description]) => (
                <div className="food-process-step" key={number}>
                  <span>{number}</span>
                  <h4>{title}</h4>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </article>
  )
}

// MAIN PORTFOLIO

function App() {
  return (
    <div className="site">

      <header className="navbar">
        <nav aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>

        <VintagePhotobooth />

        <section className="work-section" id="work">

          <div className="section-heading">
            <h2>Selected work.</h2>
          </div>

          <FoodRescueShowcase />

          <div className="projects-grid">

            <article className="project-card campus">
              <div className="project-art">
                <div className="art-center">
                  RSU Campus Companion
                </div>
              </div>

              <div className="project-info">
                <div>
                  <span className="project-category">
                    PRODUCT DESIGN · MOBILE APP
                  </span>
                  <h3>RSU Campus Companion</h3>
                  <p>
                    A map-first campus experience for students.
                  </p>
                </div>
              </div>
            </article>

            <article className="project-card playground">
              <div className="project-art">
                <div className="art-center">
                  The Little Playground
                </div>
              </div>

              <div className="project-info">
                <div>
                  <span className="project-category">
                    CREATIVE EXPERIMENTS
                  </span>
                  <h3>The Little Playground</h3>
                  <p>
                    Small experiments in design and code.
                  </p>
                </div>
              </div>
            </article>

          </div>
        </section>

        <AboutLetter
          photo={`${boothPath}photo1.png`}
          name="Bri"
        />
        <GuestPhotobooth />

        <section className="contact-section" id="contact">
          <h2>Let's make something.</h2>

          <a
            href="https://github.com/Techybrii"
            target="_blank"
            rel="noreferrer"
            className="contact-button"
          >
            Visit my GitHub ↗
          </a>
        </section>

      </main>

      <footer>
        <span>Portfolio</span>
        <span>© 2026</span>
      </footer>

    </div>
  )
}

export default App
