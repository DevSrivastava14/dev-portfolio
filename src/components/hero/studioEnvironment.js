import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

function disposeObject(object) {
  object.traverse((child) => {
    child.geometry?.dispose?.()
    const materials = child.material
      ? (Array.isArray(child.material) ? child.material : [child.material])
      : []
    materials.forEach((material) => material.dispose?.())
  })
}

export function attachRoomEnvironment(gl, scene) {
  const pmrem = new PMREMGenerator(gl)
  const room = new RoomEnvironment()
  const envMap = pmrem.fromScene(room, 0.03).texture
  scene.environment = envMap
  scene.environmentIntensity = 1.28
  pmrem.dispose()

  return () => {
    if (scene.environment === envMap) scene.environment = null
    envMap.dispose()
    disposeObject(room)
  }
}
