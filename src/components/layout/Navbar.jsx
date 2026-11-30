import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { Menu, X } from 'lucide-react'
import navigation from '../../data/navigation.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import './Navbar.css'

const DESKTOP_NAV = '(min-width: 840px)'

function scrollToSection(event) {
  const href = event.currentTarget.getAttribute('href')
  if (!href?.startsWith('#')) return
  const target = document.querySelector(href)
  if (!target) return
  event.preventDefault()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState('home')
  const desktop = useMediaQuery(DESKTOP_NAV)
  const { pathname } = useLocation()
  const onHome = pathname === '/'
  const [wasDesktop, setWasDesktop] = useState(desktop)

  if (desktop !== wasDesktop) {
    setWasDesktop(desktop)
    if (desktop) setOpen(false)
  }
  const clusterRef = useRef(null)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)

  useEffect(() => {
    const nodes = navigation
      .map((item) => document.getElementById(item.id))
      .filter(Boolean)
    if (!nodes.length) return undefined

    const ratios = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0)
        })
        const next = [...ratios.entries()].sort((a, b) => b[1] - a[1])[0]
        if (next && next[1] > 0) setActiveId(next[0])
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0, 0.25, 0.6, 1] },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    if (!open) return undefined

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...(menuRef.current?.querySelectorAll('a') ?? [])]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const onPointerDown = (event) => {
      if (!clusterRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    menuRef.current?.querySelector('a')?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const sectionHref = (href) => (onHome ? href : `/${href}`)

  const renderLink = (item) => (
    <a
      key={item.id}
      href={sectionHref(item.href)}
      className="nav__link"
      aria-current={onHome && activeId === item.id ? 'page' : undefined}
      onClick={(event) => {
        scrollToSection(event)
        setOpen(false)
      }}
    >
      {item.label}
    </a>
  )

  return (
    <header className="nav">
      <div className="nav__cluster" ref={clusterRef}>
        <div className="nav__bar">
          <a className="nav__brand" href={sectionHref('#home')} aria-label="Dev Srivastava, home" onClick={scrollToSection}>
            DS
          </a>
          <nav className="nav__links" aria-label="Primary">
            {navigation.map(renderLink)}
          </nav>
          <button
            ref={toggleRef}
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X aria-hidden="true" size={18} /> : <Menu aria-hidden="true" size={18} />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
        {open && !desktop ? (
          <nav id="mobile-nav" className="nav__menu" aria-label="Primary" ref={menuRef}>
            {navigation.map(renderLink)}
          </nav>
        ) : null}
      </div>
    </header>
  )
}
