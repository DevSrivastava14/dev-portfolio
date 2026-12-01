import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ACESFilmicToneMapping, CanvasTexture, SRGBColorSpace } from 'three'
import KineticSculpture from './KineticSculpture.jsx'
import SceneLights from './SceneLights.jsx'
import StudioEnvironment from './StudioEnvironment.jsx'
import SculptureFallback from './SculptureFallback.jsx'

function GroundShadow() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const context = canvas.getContext('2d')
    const gradient = context.createRadialGradient(64, 64, 8, 64, 64, 62)
    gradient.addColorStop(0, 'rgba(0, 0, 0, 0.5)')
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 128, 128)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    return map
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.7, 0]}>
      <planeGeometry args={[2.2, 1.15]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} />
    </mesh>
  )
}

export default function HeroScene({
  active,
  reducedMotion,
  pixelCap,
  powerPreference = 'high-performance',
}) {
  const [lost, setLost] = useState(false)
  const dpr = useMemo(() => Math.min(window.devicePixelRatio || 1, pixelCap), [pixelCap])

  if (lost) return <SculptureFallback />

  return (
    <Canvas
      dpr={dpr}
      frameloop={active && !reducedMotion ? 'always' : 'demand'}
      camera={{ position: [0.06, 0.16, 5.35], fov: 26, near: 0.1, far: 30 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault()
            setLost(true)
          },
          { once: true },
        )
      }}
    >
      <StudioEnvironment />
      <SceneLights />
      <KineticSculpture reducedMotion={reducedMotion || !active} />
      <GroundShadow />
    </Canvas>
  )
}
