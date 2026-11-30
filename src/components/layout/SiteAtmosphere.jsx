import { lazy, Suspense, useEffect, useState } from 'react'
import { useMediaQuery } from '../../hooks/useMediaQuery.js'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js'
import { useWebGLAvailable } from '../../hooks/useWebGLAvailable.js'
import WebGLErrorBoundary from '../hero/WebGLErrorBoundary.jsx'
import './SiteAtmosphere.css'

const ShaderBackground = lazy(() => import('../hero/ShaderBackground.jsx'))

const NARROW_QUERY = '(max-width: 767px)'
const SAVE_DATA_QUERY = '(prefers-reduced-data: reduce)'

function useDocumentVisible() {
  const [visible, setVisible] = useState(() => document.visibilityState !== 'hidden')

  useEffect(() => {
    const onChange = () => setVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visible
}

export default function SiteAtmosphere() {
  const narrow = useMediaQuery(NARROW_QUERY)
  const saveDataQuery = useMediaQuery(SAVE_DATA_QUERY)
  const reducedMotion = usePrefersReducedMotion()
  const webgl = useWebGLAvailable()
  const visible = useDocumentVisible()
  const saveData = saveDataQuery || Boolean(navigator.connection?.saveData)
  const showShader = visible && !narrow && webgl && !saveData && !reducedMotion

  return (
    <div className="site-atmosphere" aria-hidden="true">
      <div className="site-atmosphere__still" />
      {showShader ? (
        <Suspense fallback={null}>
          <WebGLErrorBoundary fallback={null}>
            <ShaderBackground />
          </WebGLErrorBoundary>
        </Suspense>
      ) : null}
      <div className="site-atmosphere__scrim" />
    </div>
  )
}
