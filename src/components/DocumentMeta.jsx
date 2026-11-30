import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { getProject } from '../data/projects/index.js'

const HOME_TITLE = 'Dev Srivastava — AI Engineer'
const HOME_DESCRIPTION =
  'Dev Srivastava builds practical AI systems across multimodal retrieval, reliable agents, distributed infrastructure and inference optimization.'

function setMeta(name, content, attribute = 'name') {
  const selector = `meta[${attribute}="${name}"]`
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

export default function DocumentMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const slug = pathname.startsWith('/projects/') ? pathname.split('/')[2] : ''
    const project = slug ? getProject(decodeURIComponent(slug)) : null
    const missing = pathname !== '/' && !project

    const title = project
      ? `${project.name} — Dev Srivastava`
      : missing
        ? 'Page not found — Dev Srivastava'
        : HOME_TITLE
    const description = project
      ? project.summary
      : missing
        ? 'This page is not available.'
        : HOME_DESCRIPTION

    document.title = title
    setMeta('description', description)
    setMeta('og:title', title, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:type', pathname === '/' ? 'website' : 'article', 'property')
    setMeta('twitter:card', 'summary')
    setMeta('twitter:title', title)
    setMeta('twitter:description', description)
  }, [pathname])

  return null
}
