"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"

import { readThemeRGB } from "@/lib/themes"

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

/** Full-bleed starfield + drifting nebula glow — the same cosmic backdrop as the "Find Me" intro. */
export function CosmicBackground() {
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) return
    const gfx = ctx

    let W = 0, H = 0
    let rafId = 0

    const pinkRGB = readThemeRGB("--pink", [255, 42, 109])
    const goldRGB = readThemeRGB("--gold", [255, 215, 0])

    const NS = 140
    const stX = new Float32Array(NS), stY = new Float32Array(NS),
      stR = new Float32Array(NS), stSp = new Float32Array(NS), stOf = new Float32Array(NS)
    function initStars() {
      for (let i = 0; i < NS; i++) {
        stX[i] = Math.random() * W; stY[i] = Math.random() * H
        stR[i] = Math.random() * 0.9 + 0.2; stSp[i] = Math.random() * 0.01 + 0.003
        stOf[i] = Math.random() * 6.28
      }
    }
    function drawStars(t: number) {
      gfx.fillStyle = "#fff"; gfx.globalAlpha = 0.5; gfx.beginPath()
      for (let i = 0; i < NS; i++) {
        const tw = Math.sin(t * stSp[i] * 60 + stOf[i]) * 0.22 + 0.78
        const rr = stR[i] * tw
        gfx.moveTo(stX[i] + rr, stY[i]); gfx.arc(stX[i], stY[i], rr, 0, 6.2832)
      }
      gfx.fill(); gfx.globalAlpha = 1
    }

    const NN = 3
    const nX = new Float32Array(NN), nY = new Float32Array(NN),
      nR = new Float32Array(NN), nVX = new Float32Array(NN), nVY = new Float32Array(NN),
      nHue = new Uint8Array(NN)
    function initNebulas() {
      for (let i = 0; i < NN; i++) {
        nX[i] = Math.random() * W; nY[i] = Math.random() * H
        nR[i] = Math.min(W, H) * (Math.random() * 0.18 + 0.22)
        nVX[i] = (Math.random() - 0.5) * 0.12; nVY[i] = (Math.random() - 0.5) * 0.12
        nHue[i] = i % 2
      }
    }
    function drawNebulas() {
      gfx.globalCompositeOperation = "screen"
      for (let i = 0; i < NN; i++) {
        nX[i] += nVX[i]; nY[i] += nVY[i]
        if (nX[i] < -nR[i]) nX[i] = W + nR[i]
        if (nX[i] > W + nR[i]) nX[i] = -nR[i]
        if (nY[i] < -nR[i]) nY[i] = H + nR[i]
        if (nY[i] > H + nR[i]) nY[i] = -nR[i]
        const [r, g, b] = nHue[i] ? pinkRGB : goldRGB
        const grad = gfx.createRadialGradient(nX[i], nY[i], 0, nX[i], nY[i], nR[i])
        grad.addColorStop(0, `rgba(${r},${g},${b},.08)`)
        grad.addColorStop(1, "rgba(0,0,0,0)")
        gfx.beginPath(); gfx.arc(nX[i], nY[i], nR[i], 0, 6.2832)
        gfx.fillStyle = grad; gfx.fill()
      }
      gfx.globalCompositeOperation = "source-over"
    }

    const MH = 6
    const hX = new Float32Array(MH), hY = new Float32Array(MH),
      hVY = new Float32Array(MH), hS = new Float32Array(MH),
      hA = new Float32Array(MH), hC = new Uint8Array(MH)
    let nextSpawn = 0
    function drawHeartShape(x: number, y: number, s: number, col: string) {
      gfx.fillStyle = col; gfx.beginPath()
      gfx.moveTo(x, y - s * 0.25)
      gfx.bezierCurveTo(x - s * 0.5, y - s * 0.75, x - s, y - s * 0.33, x - s, y)
      gfx.bezierCurveTo(x - s, y + s * 0.5, x - s * 0.33, y + s * 0.83, x, y + s)
      gfx.bezierCurveTo(x + s * 0.33, y + s * 0.83, x + s, y + s * 0.5, x + s, y)
      gfx.bezierCurveTo(x + s, y - s * 0.33, x + s * 0.5, y - s * 0.75, x, y - s * 0.25)
      gfx.closePath(); gfx.fill()
    }
    function updateHearts(now: number) {
      if (now > nextSpawn) {
        nextSpawn = now + 2600 + Math.random() * 2600
        for (let i = 0; i < MH; i++) {
          if (hA[i] <= 0) {
            hX[i] = Math.random() * W; hY[i] = H + 20
            hVY[i] = -(Math.random() * 0.25 + 0.15)
            hS[i] = Math.random() * 5 + 5
            hA[i] = 0.5
            hC[i] = Math.random() > 0.5 ? 1 : 0
            break
          }
        }
      }
      for (let i = 0; i < MH; i++) {
        if (hA[i] <= 0) continue
        hY[i] += hVY[i]; hA[i] -= 0.0011
        if (hA[i] <= 0) continue
        gfx.globalAlpha = hA[i]
        const [r, g, b] = hC[i] ? pinkRGB : goldRGB
        drawHeartShape(hX[i], hY[i], hS[i], `rgb(${r},${g},${b})`)
      }
      gfx.globalAlpha = 1
    }

    function render(now: number) {
      rafId = requestAnimationFrame(render)
      gfx.fillStyle = "#00000f"
      gfx.fillRect(0, 0, W, H)
      drawNebulas()
      drawStars(now)
      updateHearts(now)
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth; H = window.innerHeight
      canvas!.width = W * dpr; canvas!.height = H * dpr
      canvas!.style.width = W + "px"; canvas!.style.height = H + "px"
      gfx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initStars(); initNebulas()
    }

    window.addEventListener("resize", resize)
    resize()
    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
    }
  }, [reducedMotion])

  if (reducedMotion) {
    return (
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#00000f]">
        <div className="absolute inset-0 opacity-60 bg-gradient-to-br from-[var(--pink)]/20 via-transparent to-[var(--gold)]/20" />
      </div>
    )
  }

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />
}
