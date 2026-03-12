import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, Html } from '@react-three/drei'
import * as THREE from 'three'
import { useBodyStore } from '../store/bodyStore'

// Convert circumference to radius
function circumToRadius(circumference: number): number {
  return (circumference / (2 * Math.PI)) * 0.0254 // inches to meters
}

// Convert inches to meters
function inToM(inches: number): number {
  return inches * 0.0254
}

// Create a smooth lathe body segment
function createLatheGeometry(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  bulge: number = 0,
  segments: number = 24
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = []
  const steps = 12

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = t * height
    const baseRadius = radiusTop + (radiusBottom - radiusTop) * t
    // Add bulge in the middle
    const bulgeFactor = Math.sin(t * Math.PI) * bulge
    const r = baseRadius + bulgeFactor
    points.push(new THREE.Vector2(Math.max(r, 0.01), y))
  }

  return new THREE.LatheGeometry(points, segments)
}

interface BodyPartProps {
  position: [number, number, number]
  color: string
}

function HumanBody({ color }: { color: string }) {
  const groupRef = useRef<THREE.Group>(null)
  const { profile } = useBodyStore()
  const m = profile.measurements

  // All dimensions computed from measurements
  const dims = useMemo(() => {
    const totalHeight = inToM(m.height)
    const headRadius = totalHeight * 0.06
    const neckRadius = circumToRadius(m.neck)
    const shoulderHalfWidth = inToM(m.shoulderWidth) / 2
    const chestRadius = circumToRadius(m.chest) * 0.5 // front-back radius
    const chestWidthRadius = circumToRadius(m.chest) * 0.65 // side radius (wider)
    const waistRadius = circumToRadius(m.waist) * 0.5
    const waistWidthRadius = circumToRadius(m.waist) * 0.6
    const hipRadius = circumToRadius(m.hip) * 0.5
    const hipWidthRadius = circumToRadius(m.hip) * 0.65

    // Proportional segment heights
    const headHeight = headRadius * 2
    const neckHeight = totalHeight * 0.03
    const torsoHeight = totalHeight * 0.30
    const pelvisHeight = totalHeight * 0.08
    const legLength = inToM(m.inseam)
    const upperLegLength = legLength * 0.55
    const lowerLegLength = legLength * 0.45
    const armLength = inToM(m.armLength)
    const upperArmLength = armLength * 0.5
    const lowerArmLength = armLength * 0.5

    const thighRadius = circumToRadius(m.thigh) * 0.55
    const upperArmRadius = thighRadius * 0.55
    const kneeRadius = thighRadius * 0.55
    const calfRadius = thighRadius * 0.5
    const ankleRadius = thighRadius * 0.32
    const elbowRadius = upperArmRadius * 0.7
    const wristRadius = upperArmRadius * 0.5
    const footLength = totalHeight * 0.06

    return {
      totalHeight, headRadius, neckRadius,
      shoulderHalfWidth, chestRadius, chestWidthRadius,
      waistRadius, waistWidthRadius, hipRadius, hipWidthRadius,
      headHeight, neckHeight, torsoHeight, pelvisHeight,
      upperLegLength, lowerLegLength, armLength,
      upperArmLength, lowerArmLength,
      thighRadius, upperArmRadius, kneeRadius, calfRadius, ankleRadius,
      elbowRadius, wristRadius, footLength,
    }
  }, [m])

  const material = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.7,
      metalness: 0.0,
    }),
    [color]
  )

  // Calculate vertical positions (bottom-up)
  const footY = 0
  const ankleY = footY + dims.footLength * 0.3
  const lowerLegTopY = ankleY + dims.lowerLegLength
  const upperLegTopY = lowerLegTopY + dims.upperLegLength
  const pelvisTopY = upperLegTopY + dims.pelvisHeight
  const torsoTopY = pelvisTopY + dims.torsoHeight
  const neckTopY = torsoTopY + dims.neckHeight
  const headCenterY = neckTopY + dims.headRadius

  // Center the model vertically
  const offsetY = -dims.totalHeight / 2

  // Hip separation
  const hipSep = dims.hipWidthRadius * 0.6

  return (
    <group ref={groupRef} position={[0, offsetY, 0]}>
      {/* Head */}
      <mesh position={[0, headCenterY, 0]} material={material}>
        <sphereGeometry args={[dims.headRadius, 24, 24]} />
      </mesh>

      {/* Neck */}
      <mesh position={[0, torsoTopY + dims.neckHeight / 2, 0]} material={material}>
        <cylinderGeometry args={[dims.neckRadius, dims.neckRadius * 1.1, dims.neckHeight, 16]} />
      </mesh>

      {/* Torso - built with custom geometry for better shape */}
      <TorsoMesh
        position={[0, pelvisTopY, 0]}
        height={dims.torsoHeight}
        shoulderHalfWidth={dims.shoulderHalfWidth}
        chestRadius={dims.chestRadius}
        chestWidthRadius={dims.chestWidthRadius}
        waistRadius={dims.waistRadius}
        waistWidthRadius={dims.waistWidthRadius}
        neckRadius={dims.neckRadius}
        material={material}
      />

      {/* Pelvis */}
      <PelvisMesh
        position={[0, upperLegTopY, 0]}
        height={dims.pelvisHeight}
        waistRadius={dims.waistRadius}
        waistWidthRadius={dims.waistWidthRadius}
        hipRadius={dims.hipRadius}
        hipWidthRadius={dims.hipWidthRadius}
        material={material}
      />

      {/* LEFT LEG */}
      <group position={[-hipSep, 0, 0]}>
        {/* Upper leg */}
        <mesh position={[0, lowerLegTopY + dims.upperLegLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.thighRadius, dims.kneeRadius, dims.upperLegLength, 16]} />
        </mesh>
        {/* Lower leg */}
        <mesh position={[0, ankleY + dims.lowerLegLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.kneeRadius, dims.ankleRadius, dims.lowerLegLength, 16]} />
        </mesh>
        {/* Foot */}
        <mesh position={[0, footY + dims.footLength * 0.15, dims.footLength * 0.3]} material={material}>
          <boxGeometry args={[dims.ankleRadius * 2, dims.footLength * 0.3, dims.footLength]} />
        </mesh>
      </group>

      {/* RIGHT LEG */}
      <group position={[hipSep, 0, 0]}>
        <mesh position={[0, lowerLegTopY + dims.upperLegLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.thighRadius, dims.kneeRadius, dims.upperLegLength, 16]} />
        </mesh>
        <mesh position={[0, ankleY + dims.lowerLegLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.kneeRadius, dims.ankleRadius, dims.lowerLegLength, 16]} />
        </mesh>
        <mesh position={[0, footY + dims.footLength * 0.15, dims.footLength * 0.3]} material={material}>
          <boxGeometry args={[dims.ankleRadius * 2, dims.footLength * 0.3, dims.footLength]} />
        </mesh>
      </group>

      {/* LEFT ARM */}
      <group position={[-dims.shoulderHalfWidth, torsoTopY - 0.02, 0]}>
        <mesh position={[0, -dims.upperArmLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.upperArmRadius, dims.elbowRadius, dims.upperArmLength, 12]} />
        </mesh>
        <mesh position={[0, -dims.upperArmLength - dims.lowerArmLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.elbowRadius, dims.wristRadius, dims.lowerArmLength, 12]} />
        </mesh>
        {/* Hand */}
        <mesh position={[0, -dims.upperArmLength - dims.lowerArmLength - 0.04, 0]} material={material}>
          <sphereGeometry args={[dims.wristRadius * 1.3, 8, 8]} />
        </mesh>
      </group>

      {/* RIGHT ARM */}
      <group position={[dims.shoulderHalfWidth, torsoTopY - 0.02, 0]}>
        <mesh position={[0, -dims.upperArmLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.upperArmRadius, dims.elbowRadius, dims.upperArmLength, 12]} />
        </mesh>
        <mesh position={[0, -dims.upperArmLength - dims.lowerArmLength / 2, 0]} material={material}>
          <cylinderGeometry args={[dims.elbowRadius, dims.wristRadius, dims.lowerArmLength, 12]} />
        </mesh>
        <mesh position={[0, -dims.upperArmLength - dims.lowerArmLength - 0.04, 0]} material={material}>
          <sphereGeometry args={[dims.wristRadius * 1.3, 8, 8]} />
        </mesh>
      </group>

      {/* Measurement reference lines (toggle-able) */}
    </group>
  )
}

function TorsoMesh({
  position,
  height,
  shoulderHalfWidth,
  chestRadius,
  chestWidthRadius,
  waistRadius,
  waistWidthRadius,
  neckRadius,
  material,
}: {
  position: [number, number, number]
  height: number
  shoulderHalfWidth: number
  chestRadius: number
  chestWidthRadius: number
  waistRadius: number
  waistWidthRadius: number
  neckRadius: number
  material: THREE.Material
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    const segments = 24
    const slices = 12

    // Build as an extruded cross-section that varies along height
    const positions: number[] = []
    const indices: number[] = []
    const normals: number[] = []

    for (let j = 0; j <= slices; j++) {
      const t = j / slices // 0 = bottom (waist), 1 = top (shoulders/neck)
      let rx: number, rz: number

      if (t < 0.3) {
        // Waist to lower chest
        const lt = t / 0.3
        rx = waistWidthRadius + (chestWidthRadius - waistWidthRadius) * lt
        rz = waistRadius + (chestRadius - waistRadius) * lt
      } else if (t < 0.7) {
        // Chest region (fullest)
        rx = chestWidthRadius
        rz = chestRadius
      } else {
        // Upper chest to shoulder/neck
        const lt = (t - 0.7) / 0.3
        rx = chestWidthRadius + (neckRadius * 1.5 - chestWidthRadius) * lt * lt
        rz = chestRadius + (neckRadius - chestRadius) * lt * lt
      }

      // Widen at shoulder level
      if (t > 0.6 && t < 0.95) {
        const shoulderBlend = Math.sin(((t - 0.6) / 0.35) * Math.PI)
        rx = Math.max(rx, rx + (shoulderHalfWidth - rx) * shoulderBlend * 0.4)
      }

      const y = t * height

      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2
        const x = Math.cos(theta) * rx
        const z = Math.sin(theta) * rz

        positions.push(x, y, z)

        // Approximate normal
        const nx = Math.cos(theta) / rx
        const nz = Math.sin(theta) / rz
        const len = Math.sqrt(nx * nx + nz * nz)
        normals.push(nx / len, 0, nz / len)
      }
    }

    // Build faces
    for (let j = 0; j < slices; j++) {
      for (let i = 0; i < segments; i++) {
        const a = j * (segments + 1) + i
        const b = a + 1
        const c = a + segments + 1
        const d = c + 1

        indices.push(a, c, b)
        indices.push(b, c, d)
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return geo
  }, [height, shoulderHalfWidth, chestRadius, chestWidthRadius, waistRadius, waistWidthRadius, neckRadius])

  return <mesh position={position} geometry={geometry} material={material} />
}

function PelvisMesh({
  position,
  height,
  waistRadius,
  waistWidthRadius,
  hipRadius,
  hipWidthRadius,
  material,
}: {
  position: [number, number, number]
  height: number
  waistRadius: number
  waistWidthRadius: number
  hipRadius: number
  hipWidthRadius: number
  material: THREE.Material
}) {
  const geometry = useMemo(() => {
    const segments = 24
    const slices = 8
    const positions: number[] = []
    const indices: number[] = []
    const normals: number[] = []

    for (let j = 0; j <= slices; j++) {
      const t = j / slices
      // Interpolate from hip (bottom) to waist (top)
      const rx = hipWidthRadius + (waistWidthRadius - hipWidthRadius) * t
      const rz = hipRadius + (waistRadius - hipRadius) * t
      const y = t * height

      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2
        positions.push(Math.cos(theta) * rx, y, Math.sin(theta) * rz)
        const nx = Math.cos(theta) / rx
        const nz = Math.sin(theta) / rz
        const len = Math.sqrt(nx * nx + nz * nz)
        normals.push(nx / len, 0, nz / len)
      }
    }

    for (let j = 0; j < slices; j++) {
      for (let i = 0; i < segments; i++) {
        const a = j * (segments + 1) + i
        const b = a + 1
        const c = a + segments + 1
        const d = c + 1
        indices.push(a, c, b)
        indices.push(b, c, d)
      }
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    return geo
  }, [height, waistRadius, waistWidthRadius, hipRadius, hipWidthRadius])

  return <mesh position={position} geometry={geometry} material={material} />
}

// Grid floor
function Floor() {
  return (
    <group>
      <ContactShadows
        position={[0, -0.9, 0]}
        opacity={0.4}
        scale={3}
        blur={2}
        far={2}
      />
      <gridHelper args={[3, 30, '#ddd', '#eee']} position={[0, -0.9, 0]} />
    </group>
  )
}

// Measurement overlay labels
function MeasurementOverlay() {
  const { profile } = useBodyStore()
  const m = profile.measurements
  const totalHeight = inToM(m.height)
  const offsetY = -totalHeight / 2

  const isMetric = profile.unitSystem === 'metric'
  const fmt = (v: number) => isMetric ? `${Math.round(v * 2.54)}cm` : `${v}"`

  const pelvisTop = inToM(m.inseam) + totalHeight * 0.08
  const torsoTop = pelvisTop + totalHeight * 0.30

  return (
    <group position={[0, offsetY, 0]}>
      {/* Height line */}
      <Html position={[0.5, totalHeight / 2, 0]} style={{ pointerEvents: 'none' }}>
        <div className="text-xs bg-white/90 px-1.5 py-0.5 rounded shadow text-gray-700 whitespace-nowrap">
          {isMetric ? `${Math.round(m.height * 2.54)}cm` : `${Math.floor(m.height/12)}'${Math.round(m.height%12)}"`}
        </div>
      </Html>
      {/* Chest */}
      <Html position={[0.25, torsoTop - totalHeight * 0.12, 0]} style={{ pointerEvents: 'none' }}>
        <div className="text-xs bg-green-100/90 px-1.5 py-0.5 rounded shadow text-green-800 whitespace-nowrap">
          Chest: {fmt(m.chest)}
        </div>
      </Html>
      {/* Waist */}
      <Html position={[0.25, pelvisTop + 0.02, 0]} style={{ pointerEvents: 'none' }}>
        <div className="text-xs bg-yellow-100/90 px-1.5 py-0.5 rounded shadow text-yellow-800 whitespace-nowrap">
          Waist: {fmt(m.waist)}
        </div>
      </Html>
      {/* Hips */}
      <Html position={[0.25, pelvisTop - totalHeight * 0.04, 0]} style={{ pointerEvents: 'none' }}>
        <div className="text-xs bg-purple-100/90 px-1.5 py-0.5 rounded shadow text-purple-800 whitespace-nowrap">
          Hips: {fmt(m.hip)}
        </div>
      </Html>
    </group>
  )
}

export default function BodyModelViewer({ showMeasurements }: { showMeasurements: boolean }) {
  const { profile } = useBodyStore()

  return (
    <Canvas
      camera={{ position: [0, 0, 2.2], fov: 45 }}
      shadows
      gl={{ antialias: true }}
      style={{ background: 'linear-gradient(180deg, #f0f2f5 0%, #e4e7eb 100%)' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 3]} intensity={0.8} castShadow />
      <directionalLight position={[-2, 3, -2]} intensity={0.3} />
      {/* Rim light */}
      <pointLight position={[0, 2, -3]} intensity={0.4} color="#b0c4de" />

      <HumanBody color={profile.skinTone} />
      {showMeasurements && <MeasurementOverlay />}
      <Floor />

      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={0.5}
        maxDistance={5}
        target={[0, 0, 0]}
      />
      <Environment preset="studio" />
    </Canvas>
  )
}
