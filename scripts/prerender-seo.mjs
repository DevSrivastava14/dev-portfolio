import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { SITE_ORIGIN, escapeHtml, publicRoutes, renderRobots, renderSeoBlock, renderSitemap, resolveMeta } from '../src/seo/metadata.js'

const dist = new URL('../dist/', import.meta.url)
const root = new URL('../', import.meta.url)
const marker = /<!--seo:start-->[\s\S]*?<!--seo:end-->/

const shell = readFileSync(new URL('index.html', dist), 'utf8')
if (!marker.test(shell)) {
  throw new Error('dist/index.html is missing the seo markers')
}

function writeRoute(path, meta) {
  const html = shell.replace(marker, `<!--seo:start-->\n    ${renderSeoBlock(meta)}\n    <!--seo:end-->`)
  const file = path === '/'
    ? new URL('index.html', dist)
    : new URL(`${path.slice(1)}/index.html`, dist)
  mkdirSync(new URL('./', file), { recursive: true })
  writeFileSync(file, html)
  return html
}

const written = []
for (const path of publicRoutes) {
  const meta = resolveMeta(path)
  const html = writeRoute(path, meta)
  assertPage(path, html, meta)
  if (meta.image) {
    const asset = new URL(meta.image.url.slice(SITE_ORIGIN.length + 1), dist)
    if (!existsSync(asset)) throw new Error(`missing social image ${meta.image.url}`)
  }
  written.push(path)
}

const notFound = resolveMeta('/not-a-page')
const notFoundHtml = shell.replace(marker, `<!--seo:start-->\n    ${renderSeoBlock(notFound)}\n    <!--seo:end-->`)
writeFileSync(new URL('404.html', dist), notFoundHtml)
assertPage('/404', notFoundHtml, notFound)

const robotsFile = readFileSync(new URL('public/robots.txt', root), 'utf8').replaceAll('\r\n', '\n')
const sitemapFile = readFileSync(new URL('public/sitemap.xml', root), 'utf8').replaceAll('\r\n', '\n')
if (robotsFile !== renderRobots()) throw new Error('public/robots.txt does not match the canonical robots text')
if (sitemapFile !== renderSitemap()) throw new Error('public/sitemap.xml does not match the public routes')
if (!robotsFile.includes('Allow: /') || /Disallow:\s*\//.test(robotsFile)) {
  throw new Error('robots.txt blocks crawling')
}
if (!robotsFile.includes('https://dev-portfolio-three-tan.vercel.app/sitemap.xml')) {
  throw new Error('robots.txt is missing the sitemap URL')
}

const locs = [...sitemapFile.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
const expected = publicRoutes.map((path) => resolveMeta(path).canonical)
if (locs.join('\n') !== expected.join('\n')) {
  throw new Error(`sitemap URLs differ from public routes:\n${locs.join('\n')}`)
}
if (locs.some((loc) => loc.startsWith('http://') || loc.includes('localhost') || loc.endsWith('/404'))) {
  throw new Error('sitemap contains a non-production or non-canonical URL')
}

console.log(`SEO prerender wrote ${written.length} routes plus 404.html`)
for (const path of written) console.log(`  ${resolveMeta(path).canonical}`)

function assertPage(path, html, meta) {
  if (!html.includes(`<title>${escapeHtml(meta.title)}</title>`)) throw new Error(`${path} title mismatch`)
  if (!html.includes(`content="${escapeHtml(meta.description)}"`)) throw new Error(`${path} description mismatch`)
  if (!html.includes(`name="robots" content="${meta.robots}"`)) throw new Error(`${path} robots mismatch`)
  if (meta.canonical && !html.includes(`rel="canonical" href="${meta.canonical}"`)) {
    throw new Error(`${path} canonical mismatch`)
  }
  if (!meta.canonical && html.includes('rel="canonical"')) throw new Error(`${path} should not have a canonical`)
  const jsonMatch = html.match(/<script type="application\/ld\+json" id="site-structured-data">([\s\S]*?)<\/script>/)
  if (meta.jsonLd) {
    if (!jsonMatch) throw new Error(`${path} is missing JSON-LD`)
    const data = JSON.parse(jsonMatch[1])
    if (data['@context'] !== 'https://schema.org' || !Array.isArray(data['@graph'])) {
      throw new Error(`${path} JSON-LD is not a schema.org graph`)
    }
    const person = data['@graph'].find((node) => node['@type'] === 'Person')
    const website = data['@graph'].find((node) => node['@type'] === 'WebSite')
    if (!person || person.name !== 'Dev Srivastava' || person.jobTitle !== 'AI Engineer') {
      throw new Error(`${path} Person schema is incomplete`)
    }
    if (!person.email?.includes('devsrivastava621@gmail.com')) throw new Error(`${path} Person email mismatch`)
    if (!person.sameAs?.includes('https://github.com/DevSrivastava14')) throw new Error(`${path} missing GitHub`)
    if (!person.sameAs?.includes('https://www.linkedin.com/in/dev-srivastava-ba962032b')) {
      throw new Error(`${path} missing LinkedIn`)
    }
    if (person.image) throw new Error(`${path} Person image was not verified`)
    if (!website || website.url !== 'https://dev-portfolio-three-tan.vercel.app/') {
      throw new Error(`${path} WebSite schema is incomplete`)
    }
    if (path.startsWith('/projects/')) {
      const software = data['@graph'].find((node) => node['@type'] === 'SoftwareSourceCode')
      if (!software?.codeRepository?.startsWith('https://github.com/DevSrivastava14/')) {
        throw new Error(`${path} software schema is incomplete`)
      }
    }
  } else if (jsonMatch) {
    throw new Error(`${path} should not include JSON-LD`)
  }
  if (path === '/404' && !html.includes('content="noindex"')) throw new Error('404 is indexable')
}
