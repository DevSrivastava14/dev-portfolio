import profile from '../../data/profile.js'
import './Footer.css'

const links = [
  { label: 'Email', href: profile.gmailCompose, external: true },
  { label: 'LinkedIn', href: profile.linkedin, external: true },
  { label: 'GitHub', href: profile.github, external: true },
  { label: 'X', href: profile.x, external: true },
]

const year = new Date().getFullYear()

export default function Footer() {

  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__identity">
          <span>© {year} {profile.name}</span>
          <span className="footer__dot" aria-hidden="true">·</span>
          <span>{profile.location}</span>
        </p>
        <ul className="footer__links">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                {...(link.external
                  ? { target: '_blank', rel: 'noreferrer', 'aria-label': `${link.label} (opens in a new tab)` }
                  : {})}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
