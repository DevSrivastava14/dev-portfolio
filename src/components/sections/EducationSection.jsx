import { useEffect, useRef, useState } from 'react'
import { credentials, education } from '../../data/experience.js'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'

const published = credentials.filter((item) => item.file)

function assetHref(file) {
  return file
    .split('/')
    .map((part) => encodeURIComponent(part))
    .join('/')
    .replace(/%2F/g, '/')
}

function cardPreview(item) {
  if (item.preview) {
    return {
      src: item.preview.src,
      width: item.preview.width,
      height: item.preview.height,
      alt: `${item.title} issued by ${item.issuer}`,
    }
  }
  if (item.kind === 'image') {
    return { src: item.file, width: item.width, height: item.height, alt: '' }
  }
  return null
}

export default function EducationSection() {
  const dialogRef = useRef(null)
  const [activeId, setActiveId] = useState(null)
  const wide = useMediaQuery('(min-width: 768px)')
  const active = published.find((item) => item.id === activeId) ?? null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !activeId || dialog.open) return
    dialog.showModal()
  }, [activeId])

  return (
    <section id="education" className="band" aria-labelledby="education-title">
      <div className="band__inner">
        <header className="education-intro">
          <p className="band__kicker">Education</p>
          <h2 id="education-title">{education.school}</h2>
          <p className="education-layout__degree">{education.degree}</p>
          <p className="timeline__period">{education.period}</p>
        </header>
        <div>
          <h3 id="credentials-title">Credentials</h3>
          <ul className="credential-cards">
            {published.map((item) => {
              const preview = cardPreview(item)
              return (
              <li className="credential-card edge-glow" key={item.id}>
                <div className="credential-card__preview">
                  {preview ? (
                    <img
                      src={assetHref(preview.src)}
                      alt={preview.alt}
                      width={preview.width}
                      height={preview.height}
                    />
                  ) : null}
                </div>
                <p className="credential-list__issuer">{item.issuer}</p>
                <h4 className="credential-card__title">{item.title}</h4>
                <dl className="credential-facts">
                  {item.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                </dl>
                {item.note ? <p className="credential-card__note">{item.note}</p> : null}
                <button
                  type="button"
                  className="btn btn--ghost"
                  aria-haspopup="dialog"
                  aria-label={`View ${item.title}`}
                  onClick={() => setActiveId(item.id)}
                >
                  View certificate
                </button>
              </li>
              )
            })}
          </ul>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className="credential-dialog"
        aria-labelledby="credential-dialog-title"
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          dialogRef.current?.close()
        }}
        onClose={() => setActiveId(null)}
      >
        {active ? (
          <>
            <div className="credential-dialog__bar">
              <div>
                <p className="credential-list__issuer">{active.issuer}</p>
                <h2 id="credential-dialog-title">{active.title}</h2>
              </div>
              <button type="button" className="btn btn--ghost" onClick={() => dialogRef.current?.close()}>
                Close
              </button>
            </div>
            <div className="credential-dialog__body">
            {active.kind === 'image' ? (
              <img
                className="credential-dialog__image"
                src={assetHref(active.file)}
                alt={`${active.title} for Dev Srivastava`}
                width={active.width}
                height={active.height}
              />
            ) : (
              <>
                <p className="credential-dialog__narrow">
                  This screen opens the original PDF instead of embedding it.
                </p>
                {wide ? (
                  <iframe className="credential-dialog__frame" src={assetHref(active.file)} title={`${active.title}, original PDF`} />
                ) : null}
              </>
            )}
            <a
              className="btn btn--primary"
              href={assetHref(active.file)}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open the original ${active.kind === 'pdf' ? 'PDF' : 'image'} for ${active.title}, opens in a new tab`}
            >
              {active.kind === 'pdf' ? 'Open original PDF' : 'Open original image'}
            </a>
            </div>
          </>
        ) : null}
      </dialog>
    </section>
  )
}
