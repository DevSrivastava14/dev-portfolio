import { lazy, Suspense, useRef } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import profile from '../../data/profile.js'
import { useInView } from '../../hooks/useInView.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js'
import { useWebGLAvailable } from '../../hooks/useWebGLAvailable.js'
import SculptureFallback from './SculptureFallback.jsx'
import WebGLErrorBoundary from './WebGLErrorBoundary.jsx'
import './Hero.css'

const HeroScene = lazy(() => import('./HeroScene.jsx'))

const NARROW_QUERY = '(max-width: 767px)'
const TABLET_QUERY = '(max-width: 1099px)'
const SAVE_DATA_QUERY = '(prefers-reduced-data: reduce)'

function scrollToSection(event) {
  const href = event.currentTarget.getAttribute('href')
  if (!href?.startsWith('#')) return
  const target = document.querySelector(href)
  if (!target) return
  event.preventDefault()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

export default function Hero() {
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef)
  const narrow = useMediaQuery(NARROW_QUERY)
  const tablet = useMediaQuery(TABLET_QUERY)
  const saveDataQuery = useMediaQuery(SAVE_DATA_QUERY)
  const reducedMotion = usePrefersReducedMotion()
  const webgl = useWebGLAvailable()
  const saveData = saveDataQuery || Boolean(navigator.connection?.saveData)
  const showScene = webgl && !saveData

  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.85, ease: [0.22, 1, 0.36, 1] }

  return (
    <section id="home" className="hero" ref={sectionRef} aria-labelledby="hero-name">
      <div className="hero__vignette" aria-hidden="true" />

      <div className="hero__layout">
        <div className="hero__copy">
          <h1 id="hero-name" className="hero__name">
            <motion.span
              className="hero__name-lines"
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: reducedMotion ? 0 : 0.06 }}
            >
              <span>Dev</span>
              <span>Srivastava</span>
            </motion.span>
            <motion.span
              className="hero__headline"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: reducedMotion ? 0 : 0.14 }}
            >
              {profile.headline}
            </motion.span>
          </h1>
          <motion.p
            className="hero__intro"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: reducedMotion ? 0 : 0.22 }}
          >
            {profile.introduction}
          </motion.p>
          <motion.div
            className="hero__actions"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: reducedMotion ? 0 : 0.3 }}
          >
            <a className="btn btn--primary" href="#projects" onClick={scrollToSection}>
              Explore Projects
            </a>
            <a
              className="btn btn--ghost"
              href={profile.gmailCompose}
              target="_blank"
              rel="noreferrer"
              aria-label="Contact Me in Gmail (opens in a new tab)"
            >
              Contact Me
            </a>
            <a
              className="btn btn--ghost"
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub (opens in a new tab)"
            >
              GitHub
              <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.75} />
            </a>
          </motion.div>
        </div>

        <div className="hero__stage">
          {showScene ? (
            <Suspense fallback={<SculptureFallback />}>
              <WebGLErrorBoundary fallback={<SculptureFallback />}>
                <HeroScene
                  active={inView}
                  reducedMotion={reducedMotion}
                  pixelCap={tablet ? 1.15 : 1.5}
                  powerPreference={narrow ? 'default' : 'high-performance'}
                />
              </WebGLErrorBoundary>
            </Suspense>
          ) : (
            <SculptureFallback />
          )}
        </div>
      </div>
    </section>
  )
}
