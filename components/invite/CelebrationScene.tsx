"use client"

import { useMemo, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { Float, Sparkles } from "@react-three/drei"
import * as THREE from "three"

const HEART_POSITIONS: Array<[number, number, number]> = [
  [-1.4, 0.5, 0],
  [1.3, -0.2, -0.6],
  [0, 1, -1],
  [-0.9, -0.9, 0.3],
  [1.6, 0.7, -0.3],
]

const HEART_COLORS = ["#ff6f91", "#ff9bb3"]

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
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
      </mesh>
    </Float>
  )
}

export default function CelebrationScene() {
  const [narrow] = useState(() => typeof window !== "undefined" && window.innerWidth < 500)
  const particleCount = narrow ? 35 : 80
  const heartCount = narrow ? 3 : HEART_POSITIONS.length

  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.8} />
      <pointLight position={[5, 5, 5]} intensity={40} color="#ff9bb3" />
      <Sparkles count={particleCount} scale={[6, 4, 4]} size={3} speed={0.4} color="#ffd166" />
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
