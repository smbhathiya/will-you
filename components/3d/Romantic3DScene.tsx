"use client"

import { useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Float, Sparkles, MeshWobbleMaterial } from "@react-three/drei"
import * as THREE from "three"

// 3D Heart Geometry Generator
function useHeartGeometry() {
  return useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.bezierCurveTo(0, -3, -6, -3, -6, 2.5)
    shape.bezierCurveTo(-6, 6, -3, 9, 0, 12)
    shape.bezierCurveTo(3, 9, 6, 6, 6, 2.5)
    shape.bezierCurveTo(6, -3, 0, -3, 0, 0)
    
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 2.5,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 2,
      bevelSize: 0.8,
      bevelThickness: 0.8,
      curveSegments: 12,
    })
    geometry.center()
    geometry.scale(0.08, 0.08, 0.08)
    geometry.rotateZ(Math.PI)
    return geometry
  }, [])
}

function HeartMesh({
  position,
  color,
  scale = 1,
  speed = 1.5,
}: {
  position: [number, number, number]
  color: string
  scale?: number
  speed?: number
}) {
  const geometry = useHeartGeometry()
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const [clicked, setClicked] = useState(false)

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (hovered ? 1.5 : 0.4)
      if (clicked) {
        meshRef.current.rotation.z += delta * 4
      }
    }
  })

  return (
    <Float speed={speed} rotationIntensity={0.8} floatIntensity={1.5}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        position={position}
        scale={hovered ? scale * 1.25 : scale}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => {
          setClicked(true)
          setTimeout(() => setClicked(false), 800)
        }}
      >
        <meshStandardMaterial
          color={color}
          roughness={0.2}
          metalness={0.6}
          emissive={color}
          emissiveIntensity={hovered ? 0.4 : 0.15}
        />
      </mesh>
    </Float>
  )
}

function GemDiamond({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.5
      ref.current.rotation.y += delta * 0.7
    }
  })

  return (
    <Float speed={2} rotationIntensity={1.2} floatIntensity={1.2}>
      <mesh ref={ref} position={position} scale={0.45}>
        <octahedronGeometry args={[1, 0]} />
        <MeshWobbleMaterial
          color={color}
          factor={0.2}
          speed={1.5}
          roughness={0.1}
          metalness={0.9}
        />
      </mesh>
    </Float>
  )
}

function GoldenRing({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.3
      ref.current.rotation.z += delta * 0.5
    }
  })

  return (
    <Float speed={1.2} rotationIntensity={0.9} floatIntensity={1}>
      <mesh ref={ref} position={position} scale={0.35}>
        <torusGeometry args={[1, 0.25, 16, 32]} />
        <meshStandardMaterial color="#ffd700" roughness={0.15} metalness={0.95} />
      </mesh>
    </Float>
  )
}

function InteractiveSceneGroup() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (groupRef.current) {
      // Gentle pointer parallax tilt
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        (state.pointer.y * Math.PI) / 40,
        0.03
      )
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        (state.pointer.x * Math.PI) / 40,
        0.03
      )
    }
  })

  return (
    <group ref={groupRef}>
      {/* 3 subtle, non-intrusive peripheral ambient accents */}
      <HeartMesh position={[-5.2, 2.5, -3]} color="#ff2a6d" scale={0.45} speed={1.2} />
      <HeartMesh position={[5.2, -2.2, -3]} color="#ff7597" scale={0.42} speed={1.4} />
      <HeartMesh position={[5.4, 2.8, -4]} color="#ffd700" scale={0.35} speed={1.0} />
    </group>
  )
}

export default function Romantic3DScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 45 }}
      dpr={[1, 1.5]}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={0.9} />
      <pointLight position={[6, 6, 5]} intensity={35} color="#ff7597" />
      <pointLight position={[-6, -6, 3]} intensity={25} color="#ffd700" />
      <directionalLight position={[0, 10, 5]} intensity={1.2} color="#ffffff" />
      <Sparkles count={30} scale={[14, 10, 6]} size={2.5} speed={0.3} color="#ffd700" />
      <InteractiveSceneGroup />
    </Canvas>
  )
}


