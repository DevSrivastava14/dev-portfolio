import { Link, useParams } from 'react-router'

const SHOT_SIZE = {
  '/evidence/agenteval/overview.png': [1280, 1600],
  '/evidence/agenteval/run-summary.png': [1280, 1600],
  '/evidence/agenteval/metrics.png': [1280, 1600],
  '/evidence/agenteval/failures.png': [1280, 1600],
  '/evidence/agenteval/trace.png': [1280, 1600],
  '/evidence/inferbench/image_overview.png': [1901, 903],
  '/evidence/inferbench/Benchmark.png': [1901, 908],
  '/evidence/inferbench/History.png': [1901, 908],
  '/evidence/inferbench/Results.png': [1901, 912],
  '/evidence/inferbench/Comparisons.png': [1917, 908],
  '/evidence/inferbench/Routing.png': [1901, 911],
  '/evidence/papermind/ui.png': [1917, 906],
  '/evidence/papermind/answers.png': [1917, 905],
  '/evidence/papermind/evalQ.png': [1917, 713],
  '/evidence/papermind/observability.png': [1907, 917],
  '/evidence/computegrid/ui.png': [1901, 901],
  '/evidence/computegrid/ui2.png': [1901, 903],
  '/evidence/computegrid/results.png': [1897, 906],
}
import FlowDiagram from '../components/diagrams/FlowDiagram.jsx'
import TechGraph from '../components/diagrams/TechGraph.jsx'
import { getProject } from '../data/projects/index.js'
import techGraphs from '../data/projects/techGraphs.js'
import NotFound from './NotFound.jsx'
import '../styles/sections.css'

function Block({ title, children }) {
  return (
    <section className="study__block">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = getProject(slug)
  if (!project) return <NotFound />

  return (
    <main id="main" className="study">
      <article className="study__inner">
        <p className="study__back">
          <Link to="/#projects">Back to projects</Link>
        </p>
        <header className="study__hero">
          <p className="band__kicker">{project.kicker}</p>
          <h1>{project.name}</h1>
          <p className="band__lede">{project.overview}</p>
          <div className="project-card__actions">
            <a
              className="btn btn--primary"
              href={project.repository}
              target="_blank"
              rel="noreferrer"
              aria-label={`Repository for ${project.name}, opens in a new tab`}
            >
              Repository
            </a>
          </div>
        </header>

        <Block title="Problem and motivation">
          <ul>{project.problem.map((item) => <li key={item}>{item}</li>)}</ul>
        </Block>

        <Block title="Engineering goals">
          <ul>{project.goals.map((item) => <li key={item}>{item}</li>)}</ul>
        </Block>

        <Block title="System architecture">
          <FlowDiagram label={project.diagramLabel} stages={project.stages} />
        </Block>

        <Block title="Technology stack">
          <TechGraph graph={techGraphs[project.slug]} name={project.name} />
        </Block>

        <Block title="Implementation decisions">
          <ul>{project.decisions.map((item) => <li key={item}>{item}</li>)}</ul>
        </Block>

        <Block title="Core workflow">
          <ol className="study__steps">{project.workflow.map((item) => <li key={item}>{item}</li>)}</ol>
        </Block>

        <Block title="Testing and validation">
          <p>{project.testing}</p>
        </Block>

        <Block title="Verified results">
          <ul className="result-list">
            {project.results.map((item) => (
              <li key={item.label}>
                <p className="result-list__value">{item.value}</p>
                <p className="result-list__label">{item.label}</p>
                <p>{item.note}</p>
              </li>
            ))}
          </ul>
        </Block>

        <Block title="Trade-offs and limitations">
          <ul>{project.limitations.map((item) => <li key={item}>{item}</li>)}</ul>
        </Block>

        <Block title="Future improvements">
          <ul>{project.future.map((item) => <li key={item}>{item}</li>)}</ul>
        </Block>

        {project.screenshots.length ? (
          <Block title="Repository screenshots">
            <div className="shot-grid">
              {project.screenshots.map((shot) => {
                const [width, height] = SHOT_SIZE[shot.src] ?? []
                return (
                  <figure className="edge-glow" key={shot.src}>
                    <img
                      src={shot.src}
                      alt={shot.alt}
                      width={width}
                      height={height}
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption>{shot.caption}</figcaption>
                  </figure>
                )
              })}
            </div>
          </Block>
        ) : null}

        {project.screenshotNote ? (
          <Block title="Interface evidence">
            <p>{project.screenshotNote}</p>
          </Block>
        ) : null}

        <Block title="Repository">
          <p>
            <a
              href={project.repository}
              target="_blank"
              rel="noreferrer"
              aria-label={`${project.repository.replace('https://', '')}, opens in a new tab`}
            >
              {project.repository.replace('https://', '')}
            </a>
          </p>
          <p>No public deployed demo was verified for this project, so none is linked.</p>
        </Block>
      </article>
    </main>
  )
}
