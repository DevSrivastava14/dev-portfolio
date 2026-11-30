import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { resolveMeta } from '../seo/metadata.js'

function setMeta(name, content, attribute = 'name') {
  const selector = `meta[${attribute}="${name}"]`
  let element = document.head.querySelector(selector)
  if (!content) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setCanonical(href) {
  let element = document.head.querySelector('link[rel="canonical"]')
  if (!href) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

function setJsonLd(data) {
  let element = document.getElementById('site-structured-data')
  if (!data) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('script')
    element.id = 'site-structured-data'
    element.type = 'application/ld+json'
    document.head.appendChild(element)
  }
  element.textContent = JSON.stringify(data)
}

export default function DocumentMeta() {
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = resolveMeta(pathname)
    document.title = meta.title
    setMeta('description', meta.description)
    setMeta('robots', meta.robots)
    setMeta('author', 'Dev Srivastava')
    setCanonical(meta.canonical)
    setMeta('og:title', meta.title, 'property')
    setMeta('og:description', meta.description, 'property')
    setMeta('og:type', meta.type, 'property')
    setMeta('og:site_name', 'Dev Srivastava', 'property')
    setMeta('og:locale', 'en_IN', 'property')
    setMeta('og:url', meta.canonical, 'property')
    setMeta('og:image', meta.image?.url, 'property')
    setMeta('og:image:alt', meta.image?.alt, 'property')
    setMeta('twitter:card', 'summary')
    setMeta('twitter:title', meta.title)
    setMeta('twitter:description', meta.description)
    setMeta('twitter:image', meta.image?.url)
    setMeta('twitter:image:alt', meta.image?.alt)
    setJsonLd(meta.jsonLd)
  }, [pathname])

  return null
}
