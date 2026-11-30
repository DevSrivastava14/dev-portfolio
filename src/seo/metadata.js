import { education } from '../data/experience.js'
import profile from '../data/profile.js'
import projects from '../data/projects/index.js'

export const SITE_ORIGIN = 'https://dev-portfolio-three-tan.vercel.app'

export const HOME_TITLE = 'Dev Srivastava | AI Engineer & Portfolio'
export const HOME_DESCRIPTION =
  'Dev Srivastava is an AI engineer. This portfolio covers language-model retrieval and agent evaluation, plus distributed jobs and local inference: PaperMind, AgentEval, ComputeGrid, and InferBench.'

const PERSON_ID = `${SITE_ORIGIN}/#person`
const WEBSITE_ID = `${SITE_ORIGIN}/#website`

export function absoluteUrl(path) {
  if (path === '/') return `${SITE_ORIGIN}/`
  return `${SITE_ORIGIN}${path}`
}

export function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/'
  const path = pathname.split('?')[0].split('#')[0].replace(/\/+$/, '')
  return path || '/'
}

function personNode() {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profile.name,
    jobTitle: 'AI Engineer',
    url: absoluteUrl('/'),
    email: `mailto:${profile.email}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Ghaziabad',
      addressCountry: 'IN',
    },
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: education.school,
    },
    sameAs: [profile.github, profile.linkedin, profile.x],
  }
}

function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: profile.name,
    url: absoluteUrl('/'),
    description: HOME_DESCRIPTION,
    inLanguage: 'en',
    author: { '@id': PERSON_ID },
  }
}

function graph(...nodes) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  }
}

function projectImage(project) {
  const shot = project.screenshots?.[0]
  if (!shot?.src) return null
  return {
    url: `${SITE_ORIGIN}${shot.src}`,
    alt: shot.alt,
  }
}

export function resolveMeta(pathname) {
  const path = normalizePath(pathname)
  if (path === '/') {
    return {
      path,
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      robots: 'index, follow',
      canonical: absoluteUrl('/'),
      type: 'website',
      image: null,
      jsonLd: graph(personNode(), websiteNode()),
    }
  }

  const match = path.match(/^\/projects\/([^/]+)$/)
  const project = match ? projects.find((item) => item.slug === match[1]) : null
  if (project) {
    const canonical = absoluteUrl(path)
    return {
      path,
      title: `${project.name} | ${project.kicker} — Dev Srivastava`,
      description: project.summary,
      robots: 'index, follow',
      canonical,
      type: 'website',
      image: projectImage(project),
      jsonLd: graph(personNode(), websiteNode(), {
        '@type': 'SoftwareSourceCode',
        '@id': `${canonical}#software`,
        name: project.name,
        description: project.summary,
        url: canonical,
        codeRepository: project.repository,
        author: { '@id': PERSON_ID },
      }),
    }
  }

  return {
    path,
    title: 'Page not found — Dev Srivastava',
    description: 'This page is not available.',
    robots: 'noindex',
    canonical: null,
    type: 'website',
    image: null,
    jsonLd: null,
  }
}

export const publicRoutes = ['/', ...projects.map((project) => `/projects/${project.slug}`)]

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function metaTag(attribute, name, content) {
  return `<meta ${attribute}="${name}" content="${escapeHtml(content)}" />`
}

export function renderSeoBlock(meta) {
  const lines = [
    `<title>${escapeHtml(meta.title)}</title>`,
    metaTag('name', 'description', meta.description),
    metaTag('name', 'robots', meta.robots),
    metaTag('name', 'author', profile.name),
  ]
  if (meta.canonical) lines.push(`<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`)
  lines.push(
    metaTag('property', 'og:title', meta.title),
    metaTag('property', 'og:description', meta.description),
    metaTag('property', 'og:type', meta.type),
    metaTag('property', 'og:site_name', profile.name),
    metaTag('property', 'og:locale', 'en_IN'),
    metaTag('name', 'twitter:card', 'summary'),
    metaTag('name', 'twitter:title', meta.title),
    metaTag('name', 'twitter:description', meta.description),
  )
  if (meta.canonical) lines.push(metaTag('property', 'og:url', meta.canonical))
  if (meta.image) {
    lines.push(
      metaTag('property', 'og:image', meta.image.url),
      metaTag('property', 'og:image:alt', meta.image.alt),
      metaTag('name', 'twitter:image', meta.image.url),
      metaTag('name', 'twitter:image:alt', meta.image.alt),
    )
  }
  if (meta.jsonLd) {
    const json = JSON.stringify(meta.jsonLd).replaceAll('<', '\\u003c')
    lines.push(`<script type="application/ld+json" id="site-structured-data">${json}</script>`)
  }
  return lines.join('\n    ')
}

export function renderSitemap() {
  const urls = publicRoutes
    .map((path) => `  <url>\n    <loc>${absoluteUrl(path)}</loc>\n  </url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function renderRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`
}
