import { useState } from 'react'
import networks from '../../data/skills.js'
import SkillNetwork from './SkillNetwork.jsx'

export default function SkillsSection() {
  const [active, setActive] = useState('all')
  const visible = active === 'all' ? networks : networks.filter((network) => network.id === active)

  return (
    <section id="skills" className="band" aria-labelledby="skills-title">
      <div className="band__inner">
        <header className="band__header">
          <p className="band__kicker">Technical skills</p>
          <h2 id="skills-title">What the projects actually exercise</h2>
          <p className="band__lede">
            Each network is a skill area the case studies use. Core means a flagship project depends on it. Hands-on means it is used, with a narrower scope.
          </p>
        </header>
        <div className="filters skill-filters" role="group" aria-label="Show a skill network">
          <button type="button" aria-pressed={active === 'all'} onClick={() => setActive('all')}>
            All
          </button>
          {networks.map((network) => (
            <button
              key={network.id}
              type="button"
              aria-pressed={active === network.id}
              onClick={() => setActive(network.id)}
            >
              {network.label}
            </button>
          ))}
        </div>
        <p className="skill-note">Select a technology by pointer, tap, or keyboard. Escape or Clear selection dismisses it.</p>
        <div className={`skill-networks${active === 'all' ? '' : ' is-single'}`}>
          {visible.map((network) => (
            <SkillNetwork key={network.id} network={network} wide={network.nodes.length > 6} />
          ))}
        </div>
      </div>
    </section>
  )
}
