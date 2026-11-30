import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MathUtils, MeshPhysicalMaterial } from 'three'
import { createSculptureGeometry } from './sculptureGeometry.js'

const REST_X = 0.28
const REST_Y = 0.42
const REST_Z = 0
const SPIN_RATE = 0.24

export default function KineticSculpture({ reducedMotion }) {
  const group = useRef(null)
  const pointer = useRef({ x: 0, y: 0 })
  const introTime = useRef(0)
  const motionTime = useRef(0)
  const spin = useRef(0)
  const geometry = useMemo(() => createSculptureGeometry(), [])

  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color('#e8eef6'),
        metalness: 1,
        roughness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        reflectivity: 1,
        envMapIntensity: 1.45,
        ior: 1.45,
      }),
    [],
  )

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (reducedMotion || !finePointer) return undefined

    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reducedMotion])

  useFrame((_, delta) => {
    const mesh = group.current
    if (!mesh) return

    const step = Math.min(delta, 0.05)
    if (!reducedMotion) {
      introTime.current = Math.min(introTime.current + step, 2)
      motionTime.current += step
      spin.current = (spin.current + step * SPIN_RATE) % (Math.PI * 2)
    }

    const intro = reducedMotion ? 1 : Math.min(introTime.current / 1.2, 1)
    const eased = 1 - (1 - intro) ** 3
    const tiltX = reducedMotion ? REST_X : REST_X + pointer.current.y * 0.05
    const tiltZ = reducedMotion ? REST_Z : REST_Z + pointer.current.x * 0.04
    const floatY = reducedMotion ? 0 : Math.sin(motionTime.current * 0.45) * 0.04

    mesh.rotation.x = MathUtils.damp(mesh.rotation.x, tiltX, 2.2, step)
    mesh.rotation.y = REST_Y + spin.current
    mesh.rotation.z = MathUtils.damp(mesh.rotation.z, tiltZ, 2.2, step)
    mesh.position.y = MathUtils.damp(mesh.position.y, floatY, 2, step)
    mesh.scale.setScalar(0.96 + eased * 0.04)
  })

  return (
    <group ref={group} rotation={[REST_X, REST_Y, REST_Z]} scale={0.96}>
      <mesh geometry={geometry} material={material} />
    </group>
  )
}
