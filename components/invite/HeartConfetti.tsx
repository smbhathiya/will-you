"use client"

import { useEffect, useRef, useState } from "react"

import { readCssRGB } from "@/lib/utils"

const DURATION_MS = 4200
const PIECES = 150

/** One-shot full-screen burst of hearts and confetti; unmounts itself when done. */
export function HeartConfetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const gfx = ctx

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = window.innerWidth
    const H = window.innerHeight
    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = W + "px"
    canvas.style.height = H + "px"
    gfx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const colors = [
      readCssRGB("--pink", [255, 77, 141]),
      readCssRGB("--pink-soft", [255, 158, 199]),
      readCssRGB("--gold", [255, 203, 164]),
      readCssRGB("--lilac", [196, 155, 255]),
      [255, 255, 255] as [number, number, number],
    ].map(([r, g, b]) => `rgb(${r},${g},${b})`)

    // Two side cannons plus a soft centre pop
    const pieces = Array.from({ length: PIECES }, (_, i) => {
      const origin = i % 3
      const x = origin === 0 ? -10 : origin === 1 ? W + 10 : W / 2
      const y = origin === 2 ? H * 0.35 : H * 0.75
      const baseAngle =
        origin === 0
          ? -Math.PI / 3
          : origin === 1
            ? (-2 * Math.PI) / 3
            : -Math.PI / 2
      const spread = origin === 2 ? Math.PI * 1.6 : 0.7
      const angle = baseAngle + (Math.random() - 0.5) * spread
      const speed = (origin === 2 ? 6 : 13) + Math.random() * 7
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 7 + 5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.3,
        flip: Math.random() * Math.PI * 2,
        heart: Math.random() < 0.45,
        color: colors[(Math.random() * colors.length) | 0],
        delay: origin === 2 ? 0 : Math.random() * 250,
      }
    })

    function heart(s: number) {
      gfx.beginPath()
      gfx.moveTo(0, -s * 0.25)
      gfx.bezierCurveTo(-s * 0.5, -s * 0.75, -s, -s * 0.33, -s, 0)
      gfx.bezierCurveTo(-s, s * 0.5, -s * 0.33, s * 0.83, 0, s)
      gfx.bezierCurveTo(s * 0.33, s * 0.83, s, s * 0.5, s, 0)
      gfx.bezierCurveTo(s, -s * 0.33, s * 0.5, -s * 0.75, 0, -s * 0.25)
      gfx.closePath()
      gfx.fill()
    }

    let rafId = 0
    let start = 0
    let last = 0
    function frame(now: number) {
      if (!start) start = last = now
      const elapsed = now - start
      const dt = Math.min(now - last, 50) / 16.667
      last = now
      if (elapsed > DURATION_MS) {
        setDone(true)
        return
      }
      rafId = requestAnimationFrame(frame)
      gfx.clearRect(0, 0, W, H)
      const fadeOut = Math.min(1, (DURATION_MS - elapsed) / 900)

      for (const p of pieces) {
        if (elapsed < p.delay) continue
        p.vy += 0.22 * dt
        p.vx *= Math.pow(0.985, dt)
        p.vy *= Math.pow(0.985, dt)
        p.x += p.vx * dt + Math.sin(p.flip) * 0.6
        p.y += p.vy * dt
        p.rot += p.vr * dt
        p.flip += 0.08 * dt
        if (p.y > H + 30) continue

        gfx.save()
        gfx.globalAlpha = fadeOut
        gfx.translate(p.x, p.y)
        gfx.rotate(p.rot)
        gfx.fillStyle = p.color
        if (p.heart) {
          heart(p.size * 0.9)
        } else {
          // Paper confetti "flips" by squashing its width
          gfx.scale(Math.cos(p.flip), 1)
          gfx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        }
        gfx.restore()
      }
    }
    rafId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafId)
  }, [])

  if (done) return null
  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50"
    />
  )
}
