import profile from '../../data/profile.js'

export default function ContactSection() {
  return (
    <section id="contact" className="band" aria-labelledby="contact-title">
      <div className="band__inner">
        <div className="contact-layout">
          <p className="band__kicker">Contact</p>
          <h2 id="contact-title">Email and LinkedIn are the direct routes</h2>
          <ul className="contact-links">
            <li>
              <a
                className="btn btn--primary"
                href={profile.gmailCompose}
                target="_blank"
                rel="noreferrer"
                aria-label={`Email ${profile.email} in Gmail (opens in a new tab)`}
              >
                Email {profile.email}
              </a>
            </li>
            <li>
              <a className="btn btn--ghost" href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn, opens in a new tab">
                LinkedIn
              </a>
            </li>
            <li>
              <a className="btn btn--ghost" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub, opens in a new tab">
                GitHub
              </a>
            </li>
            <li>
              <a className="btn btn--ghost" href={profile.x} target="_blank" rel="noreferrer" aria-label="X, opens in a new tab">
                X
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
