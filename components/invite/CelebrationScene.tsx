"use client"

import { useMemo, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { Float } from "@react-three/drei"
import * as THREE from "three"

const HEART_POSITIONS: Array<[number, number, number]> = [
  [-1.4, 0.5, 0],
  [1.3, -0.2, -0.6],
  [0, 1, -1],
  [-0.9, -0.9, 0.3],
  [1.6, 0.7, -0.3],
]

const HEART_COLORS = ["#ff4d8d", "#ff9ec7", "#ffcba4"]

function useHeartGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.bezierCurveTo(0, -3, -6, -3, -6, 2.5)
    shape.bezierCurveTo(-6, 6, -3, 9, 0, 12)
    shape.bezierCurveTo(3, 9, 6, 6, 6, 2.5)
    shape.bezierCurveTo(6, -3, 0, -3, 0, 0)
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 2,
      bevelEnabled: false,
      curveSegments: 6,
    })
    geometry.center()
    geometry.scale(0.06, 0.06, 0.06)
    geometry.rotateZ(Math.PI)
    return geometry
  }, [])
}

function FloatingHeart({
  position,
  color,
}: {
  position: [number, number, number]
  color: string
}) {
  const geometry = useHeartGeometry()
  return (
    <Float speed={1.5} rotationIntensity={0.6} floatIntensity={1.2}>
      <mesh geometry={geometry} position={position}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.45}
          roughness={0.25}
          metalness={0.15}
        />
      </mesh>
    </Float>
  )
}

export default function CelebrationScene() {
  const [narrow] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 500
  )
  const heartCount = narrow ? 3 : HEART_POSITIONS.length

  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.5]}>
      <ambientLight intensity={1.2} />
      <pointLight position={[5, 5, 5]} intensity={60} color="#ffffff" />
      <pointLight position={[-5, -2, 4]} intensity={30} color="#ffcba4" />
      {HEART_POSITIONS.slice(0, heartCount).map((position, index) => (
        <FloatingHeart
          key={index}
          position={position}
          color={HEART_COLORS[index % HEART_COLORS.length]}
        />
      ))}
    </Canvas>
  )
}
