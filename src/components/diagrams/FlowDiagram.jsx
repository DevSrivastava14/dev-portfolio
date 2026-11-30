export default function FlowDiagram({ label, stages }) {
  return (
    <figure className="flow edge-glow">
      <figcaption>{label}</figcaption>
      <ol>
        {stages.map((stage, index) => (
          <li key={stage.title}>
            <span className="flow__index" aria-hidden="true">{index + 1}</span>
            <div>
              <p className="flow__title">{stage.title}</p>
              <p className="flow__detail">{stage.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  )
}
