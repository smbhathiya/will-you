"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"

import { readCssRGB } from "@/lib/utils"

function subscribeToReducedMotion(callback: () => void) {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)")
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}
function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
function getReducedMotionServerSnapshot() {
  return true
}

/**
 * Full-bleed romantic backdrop: soft drifting colour orbs (what the frosted glass blurs),
 * plus a transparent canvas of twinkling sparkles and slowly rising hearts.
 */
export function RomanticBackground() {
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const gfx = ctx

    let W = 0
    let H = 0
    let rafId = 0
    const pinkRGB = readCssRGB("--pink-soft", [255, 158, 199])
    const goldRGB = readCssRGB("--gold", [255, 203, 164])

    const NS = 90
    const sx = new Float32Array(NS),
      sy = new Float32Array(NS),
      sr = new Float32Array(NS),
      sp = new Float32Array(NS),
      so = new Float32Array(NS)
    function initSparkles() {
      for (let i = 0; i < NS; i++) {
        sx[i] = Math.random() * W
        sy[i] = Math.random() * H
        sr[i] = Math.random() * 1.1 + 0.3
        sp[i] = Math.random() * 0.0015 + 0.0006
        so[i] = Math.random() * 6.28
      }
    }

    const MH = 10
    const hx = new Float32Array(MH),
      hy = new Float32Array(MH),
      hv = new Float32Array(MH),
      hs = new Float32Array(MH),
      ha = new Float32Array(MH),
      hw = new Float32Array(MH),
      hc = new Uint8Array(MH)
    let nextSpawn = 0
    function heart(x: number, y: number, s: number) {
      gfx.beginPath()
      gfx.moveTo(x, y - s * 0.25)
      gfx.bezierCurveTo(
        x - s * 0.5,
        y - s * 0.75,
        x - s,
        y - s * 0.33,
        x - s,
        y
      )
      gfx.bezierCurveTo(
        x - s,
        y + s * 0.5,
        x - s * 0.33,
        y + s * 0.83,
        x,
        y + s
      )
      gfx.bezierCurveTo(
        x + s * 0.33,
        y + s * 0.83,
        x + s,
        y + s * 0.5,
        x + s,
        y
      )
      gfx.bezierCurveTo(
        x + s,
        y - s * 0.33,
        x + s * 0.5,
        y - s * 0.75,
        x,
        y - s * 0.25
      )
      gfx.closePath()
      gfx.fill()
    }

    function render(now: number) {
      rafId = requestAnimationFrame(render)
      gfx.clearRect(0, 0, W, H)

      gfx.fillStyle = "#fff"
      for (let i = 0; i < NS; i++) {
        gfx.globalAlpha = (Math.sin(now * sp[i] + so[i]) * 0.5 + 0.5) * 0.7
        gfx.beginPath()
        gfx.arc(sx[i], sy[i], sr[i], 0, 6.2832)
        gfx.fill()
      }

      if (now > nextSpawn) {
        nextSpawn = now + 1400 + Math.random() * 1800
        for (let i = 0; i < MH; i++) {
          if (ha[i] > 0) continue
          hx[i] = Math.random() * W
          hy[i] = H + 20
          hv[i] = Math.random() * 0.35 + 0.2
          hs[i] = Math.random() * 7 + 5
          ha[i] = 0.55
          hw[i] = Math.random() * 6.28
          hc[i] = Math.random() > 0.4 ? 1 : 0
          break
        }
      }
      for (let i = 0; i < MH; i++) {
        if (ha[i] <= 0) continue
        hy[i] -= hv[i]
        ha[i] -= 0.0009
        if (ha[i] <= 0 || hy[i] < -20) {
          ha[i] = 0
          continue
        }
        const [r, g, b] = hc[i] ? pinkRGB : goldRGB
        gfx.globalAlpha = ha[i]
        gfx.fillStyle = `rgb(${r},${g},${b})`
        heart(hx[i] + Math.sin(now * 0.001 + hw[i]) * 14, hy[i], hs[i])
      }
      gfx.globalAlpha = 1
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      canvas!.width = W * dpr
      canvas!.height = H * dpr
      canvas!.style.width = W + "px"
      canvas!.style.height = H + "px"
      gfx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initSparkles()
    }

    window.addEventListener("resize", resize)
    resize()
    rafId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
    }
  }, [reducedMotion])

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,var(--bg-mid-2)_0%,var(--bg-mid)_45%,var(--bg-deep)_100%)]" />
      <div className="romance-orb -top-[15vmax] -left-[15vmax] size-[55vmax] bg-[var(--pink)]" />
      <div
        className="romance-orb top-[20vh] -right-[18vmax] size-[50vmax] bg-[var(--lilac)]"
        style={{ animationDelay: "-7s", opacity: 0.4 }}
      />
      <div
        className="romance-orb -bottom-[20vmax] left-[10vw] size-[50vmax] bg-[var(--gold)]"
        style={{ animationDelay: "-14s", opacity: 0.35 }}
      />
      <div
        className="romance-orb -right-[10vmax] bottom-[5vh] size-[30vmax] bg-[var(--pink-soft)]"
        style={{ animationDelay: "-3s", opacity: 0.4 }}
      />
      {!reducedMotion && (
        <canvas ref={canvasRef} className="absolute inset-0" />
      )}
    </div>
  )
}
