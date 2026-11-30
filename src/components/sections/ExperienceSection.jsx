import { internships, openSource } from '../../data/experience.js'

export default function ExperienceSection() {
  return (
    <section id="experience" className="band" aria-labelledby="experience-title">
      <div className="band__inner">
        <header className="band__header">
          <p className="band__kicker">Experience and open source</p>
          <h2 id="experience-title">Open-source work, then two internships</h2>
        </header>
        <article className="timeline edge-glow">
          <header>
            <div>
              <h3>{openSource.role}</h3>
              <p>{openSource.context}</p>
            </div>
            <p className="timeline__period">{openSource.period}</p>
          </header>
          <ul className="repo-list">
            {openSource.projects.map((project) => (
              <li key={project.name}>
                <a href={project.href} target="_blank" rel="noreferrer" aria-label={`${project.name}, opens in a new tab`}>
                  {project.name}
                </a>
                <p>{project.summary}</p>
              </li>
            ))}
          </ul>
        </article>
        <div className="timeline-grid">
          {internships.map((item) => (
            <article className="timeline edge-glow" key={item.org}>
              <header>
                <div>
                  <h3>{item.role}</h3>
                  <p>{item.org}</p>
                </div>
                <p className="timeline__period">{item.period}</p>
              </header>
              <p>{item.summary}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
