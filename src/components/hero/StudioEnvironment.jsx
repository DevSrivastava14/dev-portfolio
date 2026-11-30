import { useLayoutEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { attachRoomEnvironment } from './studioEnvironment.js'

export default function StudioEnvironment() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)

  useLayoutEffect(() => attachRoomEnvironment(gl, scene), [gl, scene])

  return null
}
