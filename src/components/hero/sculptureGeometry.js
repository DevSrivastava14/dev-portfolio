import { BufferAttribute, BufferGeometry, Vector3 } from 'three'

const LOOP_X = 1
const LOOP_Y = 1.55
const LOOP_Z = 0.72
const BAND_WIDTH = 0.2
const BAND_THICKNESS = 0.052
const BAND_RADIUS = 0.03
const TUBULAR_SEGMENTS = 280
const CORNER_STEPS = 4
const FIT = 1.32

function roundedRectProfile(width, thickness, radius) {
  const halfWidth = width / 2
  const halfThickness = thickness / 2
  const corner = Math.min(radius, halfWidth, halfThickness)
  const corners = [
    [halfWidth - corner, halfThickness - corner, 0, Math.PI / 2],
    [-halfWidth + corner, halfThickness - corner, Math.PI / 2, Math.PI],
    [-halfWidth + corner, -halfThickness + corner, Math.PI, Math.PI * 1.5],
    [halfWidth - corner, -halfThickness + corner, Math.PI * 1.5, Math.PI * 2],
  ]
  const profile = []

  corners.forEach(([centerX, centerY, start, end]) => {
    for (let step = 0; step < CORNER_STEPS; step += 1) {
      const angle = start + ((end - start) * step) / CORNER_STEPS
      profile.push([
        centerX + Math.cos(angle) * corner,
        centerY + Math.sin(angle) * corner,
      ])
    }
  })

  return profile
}

function curvePoint(t) {
  const angle = t * Math.PI * 2
  const sine = Math.sin(angle)
  const cosine = Math.cos(angle)
  return new Vector3(
    cosine * LOOP_X,
    sine * cosine * LOOP_Y,
    sine * LOOP_Z,
  )
}

function curveTangent(t) {
  const angle = t * Math.PI * 2
  const sine = Math.sin(angle)
  const cosine = Math.cos(angle)
  const doubleAngle = cosine * cosine - sine * sine
  return new Vector3(
    -sine * LOOP_X,
    doubleAngle * LOOP_Y,
    cosine * LOOP_Z,
  ).normalize()
}

function transportFrames(samples) {
  const points = []
  const tangents = []

  for (let index = 0; index <= samples; index += 1) {
    const t = index / samples
    points.push(curvePoint(t))
    tangents.push(curveTangent(t))
  }

  points[samples].copy(points[0])
  tangents[samples].copy(tangents[0])

  const normal = new Vector3()
  if (Math.abs(tangents[0].y) < 0.9) normal.crossVectors(tangents[0], new Vector3(0, 1, 0))
  else normal.crossVectors(tangents[0], new Vector3(1, 0, 0))
  normal.normalize()

  const normals = [normal.clone()]
  const binormals = [new Vector3().crossVectors(tangents[0], normal).normalize()]

  for (let index = 1; index <= samples; index += 1) {
    const axis = new Vector3().crossVectors(tangents[index - 1], tangents[index])
    if (axis.lengthSq() > 1e-12) {
      const turn = Math.acos(Math.min(1, Math.max(-1, tangents[index - 1].dot(tangents[index]))))
      normal.applyAxisAngle(axis.normalize(), turn)
    }
    normal.addScaledVector(tangents[index], -normal.dot(tangents[index])).normalize()
    const binormal = new Vector3().crossVectors(tangents[index], normal).normalize()
    normal.crossVectors(binormal, tangents[index]).normalize()
    normals.push(normal.clone())
    binormals.push(binormal)
  }

  const closure = new Vector3().crossVectors(normals[0], normals[samples])
  const holonomy = Math.atan2(closure.dot(tangents[0]), normals[0].dot(normals[samples]))

  return { points, normals, binormals, holonomy }
}

function createClosedRibbon() {
  const profile = roundedRectProfile(BAND_WIDTH, BAND_THICKNESS, BAND_RADIUS)
  const radial = profile.length
  const { points, normals, binormals, holonomy } = transportFrames(TUBULAR_SEGMENTS)
  const positions = new Float32Array(TUBULAR_SEGMENTS * radial * 3)
  const twistedNormal = new Vector3()
  const twistedBinormal = new Vector3()
  let offset = 0

  for (let index = 0; index < TUBULAR_SEGMENTS; index += 1) {
    const t = index / TUBULAR_SEGMENTS
    const twist = t * -holonomy
    const cosine = Math.cos(twist)
    const sine = Math.sin(twist)
    const normal = normals[index]
    const binormal = binormals[index]

    twistedNormal.set(
      normal.x * cosine + binormal.x * sine,
      normal.y * cosine + binormal.y * sine,
      normal.z * cosine + binormal.z * sine,
    )
    twistedBinormal.set(
      -normal.x * sine + binormal.x * cosine,
      -normal.y * sine + binormal.y * cosine,
      -normal.z * sine + binormal.z * cosine,
    )

    const center = points[index]
    profile.forEach(([localX, localY]) => {
      positions[offset] = center.x + twistedNormal.x * localX + twistedBinormal.x * localY
      positions[offset + 1] = center.y + twistedNormal.y * localX + twistedBinormal.y * localY
      positions[offset + 2] = center.z + twistedNormal.z * localX + twistedBinormal.z * localY
      offset += 3
    })
  }

  const indices = []
  for (let index = 0; index < TUBULAR_SEGMENTS; index += 1) {
    const nextRing = (index + 1) % TUBULAR_SEGMENTS
    for (let corner = 0; corner < radial; corner += 1) {
      const nextCorner = (corner + 1) % radial
      const a = index * radial + corner
      const b = nextRing * radial + corner
      const c = nextRing * radial + nextCorner
      const d = index * radial + nextCorner
      indices.push(a, b, d, b, c, d)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.center()

  const size = new Vector3()
  geometry.boundingBox.getSize(size)
  const scale = FIT / Math.max(size.x, size.y, size.z)
  geometry.scale(scale, scale, scale)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

export function createSculptureGeometry() {
  return createClosedRibbon()
}
