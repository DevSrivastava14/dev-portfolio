import { Link } from 'react-router'
import projects from '../../data/projects/index.js'

export default function ProjectsSection() {
  return (
    <section id="projects" className="band" aria-labelledby="projects-title">
      <div className="band__inner">
        <header className="band__header">
          <h2 id="projects-title">Projects by Dev</h2>
          <p className="band__lede">
            A collection of AI engineering, infrastructure, and software systems built through hands-on experimentation and practical problem-solving.
          </p>
        </header>
        <div className="project-grid">
          {projects.map((project) => (
            <article className="project-card edge-glow" key={project.slug}>
              <p className="project-card__kicker">{project.kicker}</p>
              <h3>{project.name}</h3>
              <p>{project.summary}</p>
              <ul className="tag-list" aria-label={`${project.name} technologies`}>
                {project.technologies.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p className="project-card__highlight">{project.highlight}</p>
              <div className="project-card__actions">
                <Link className="btn btn--primary" to={`/projects/${project.slug}`}>
                  View Case Study
                </Link>
                <a
                  className="btn btn--ghost"
                  href={project.repository}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`GitHub for ${project.name}, opens in a new tab`}
                >
                  GitHub
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
