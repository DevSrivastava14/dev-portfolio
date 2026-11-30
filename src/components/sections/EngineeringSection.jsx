import { engineeringPrinciples } from '../../data/experience.js'

export default function EngineeringSection() {
  return (
    <section id="engineering" className="band" aria-labelledby="engineering-title">
      <div className="band__inner">
        <header className="band__header">
          <p className="band__kicker">Engineering approach</p>
          <h2 id="engineering-title">Decide from the constraint in front of the code</h2>
        </header>
        <div className="principle-grid">
          {engineeringPrinciples.map((item) => (
            <article className="edge-glow" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
