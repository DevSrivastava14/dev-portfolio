import { useEffect, useState } from 'react'

export function useInView(ref) {
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined

    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.08 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])

  return inView
}
