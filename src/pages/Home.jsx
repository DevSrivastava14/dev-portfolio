import { useEffect } from 'react'
import { useLocation } from 'react-router'
import Hero from '../components/hero/Hero.jsx'
import AboutSection from '../components/sections/AboutSection.jsx'
import ContactSection from '../components/sections/ContactSection.jsx'
import EducationSection from '../components/sections/EducationSection.jsx'
import EngineeringSection from '../components/sections/EngineeringSection.jsx'
import ExperienceSection from '../components/sections/ExperienceSection.jsx'
import ProjectsSection from '../components/sections/ProjectsSection.jsx'
import SkillsSection from '../components/sections/SkillsSection.jsx'
import '../styles/sections.css'

export default function Home() {
  const { hash } = useLocation()

  useEffect(() => {
    if (!hash) return undefined
    const target = document.querySelector(hash)
    if (!target) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    return undefined
  }, [hash])

  return (
    <main id="main">
      <Hero />
      <AboutSection />
      <ProjectsSection />
      <EngineeringSection />
      <SkillsSection />
      <ExperienceSection />
      <EducationSection />
      <ContactSection />
    </main>
  )
}
