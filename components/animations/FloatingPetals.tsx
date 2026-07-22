"use client"

import { useEffect, useState } from "react"

interface Petal {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  opacity: number
}

export function FloatingPetals() {
  const [petals, setPetals] = useState<Petal[]>([])

  useEffect(() => {
    const generated: Petal[] = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 14 + 10,
      duration: Math.random() * 8 + 7,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.4 + 0.2,
    }))
    setPetals(generated)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {petals.map((petal) => (
        <div
          key={petal.id}
          className="absolute bottom-[-20px] text-[var(--pink)] select-none animate-petal-float"
          style={{
            left: `${petal.left}%`,
            fontSize: `${petal.size}px`,
            opacity: petal.opacity,
            animationDuration: `${petal.duration}s`,
            animationDelay: `${petal.delay}s`,
            animationIterationCount: "infinite",
            animationTimingFunction: "ease-in-out",
          }}
        >
          ♥
        </div>
      ))}
      <style jsx>{`
        @keyframes petal-float {
          0% {
            transform: translateY(0) rotate(0deg) scale(0.8);
            opacity: 0;
          }
          15% {
            opacity: var(--petal-opacity, 0.4);
          }
          85% {
            opacity: var(--petal-opacity, 0.4);
          }
          100% {
            transform: translateY(-105vh) rotate(360deg) scale(1.2);
            opacity: 0;
          }
        }
        .animate-petal-float {
          animation-name: petal-float;
        }
      `}</style>
    </div>
  )
}
