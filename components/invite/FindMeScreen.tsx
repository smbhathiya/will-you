"use client"

import { useEffect, useRef } from "react"
import { Hand, Heart, Sparkles } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn, readCssRGB } from "@/lib/utils"

interface Soul {
  x: number
  y: number
  tx: number
  ty: number
  radius: number
  isDragging: boolean
  pointerId: number | null
  rgb: [number, number, number]
  scaredVx: number
  scaredVy: number
  scared: boolean
}

/** Vertical position (fraction of screen height) where the finale heart settles. */
const HEART_Y = 0.36

export function FindMeScreen({ onContinue }: { onContinue: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const hintRef = useRef<HTMLParagraphElement | null>(null)
  const titleRef = useRef<HTMLDivElement | null>(null)
  const finaleRef = useRef<HTMLDivElement | null>(null)
  const continueRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const hintEl = hintRef.current
    const titleEl = titleRef.current
    const finaleEl = finaleRef.current
    const continueBtn = continueRef.current
    if (!canvas || !hintEl || !titleEl || !finaleEl || !continueBtn) return

    const ctx = canvas.getContext("2d", { alpha: false })
    if (!ctx) return
    const gfx = ctx
    const titleText = titleEl
    const hintText = hintEl
    const finaleBox = finaleEl
    const continueButton = continueBtn

    let W = 0,
      H = 0,
      dpr = 1
    let rafId = 0
    let merged = false
    let mergeTime = 0
    let lastBeatT = 0
    let lastInteract = 0
    const mergeLock = { x: 0, y: 0 }
    let heartProgress = 0
    let heartScale = 0

    const pinkRGB = readCssRGB("--pink", [255, 42, 109])
    const goldRGB = readCssRGB("--lilac", [196, 155, 255])

    const soulA: Soul = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      radius: 20,
      isDragging: false,
      pointerId: null,
      rgb: goldRGB,
      scaredVx: 0,
      scaredVy: 0,
      scared: false,
    }
    const soulB: Soul = {
      x: 0,
      y: 0,
      tx: 0,
      ty: 0,
      radius: 20,
      isDragging: false,
      pointerId: null,
      rgb: pinkRGB,
      scaredVx: 0,
      scaredVy: 0,
      scared: false,
    }

    const HEART_RES = 256
    const hpx = new Float32Array(HEART_RES)
    const hpy = new Float32Array(HEART_RES)
    function buildHeartPts() {
      for (let i = 0; i < HEART_RES; i++) {
        const t = (i / HEART_RES) * Math.PI * 2
        hpx[i] = 16 * Math.pow(Math.sin(t), 3)
        hpy[i] = -(
          13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)
        )
      }
    }
    function computeHeartScale(now: number) {
      const base = (Math.min(W, H) * 0.38) / 32
      const cycle = (now * 0.0013) % 1
      let pulse = 0
      if (cycle < 0.12) pulse = Math.sin((cycle / 0.12) * Math.PI)
      else if (cycle > 0.18 && cycle < 0.35)
        pulse = 0.5 * Math.sin(((cycle - 0.18) / 0.17) * Math.PI)
      return base * (1 + pulse * 0.12)
    }

    const NS = 160
    const stX = new Float32Array(NS),
      stY = new Float32Array(NS),
      stR = new Float32Array(NS),
      stSp = new Float32Array(NS),
      stOf = new Float32Array(NS)
    function initStars() {
      for (let i = 0; i < NS; i++) {
        stX[i] = Math.random() * W
        stY[i] = Math.random() * H
        stR[i] = Math.random() * 0.9 + 0.2
        stSp[i] = Math.random() * 0.01 + 0.003
        stOf[i] = Math.random() * 6.28
      }
    }
    function drawStars(t: number) {
      gfx.fillStyle = "#fff"
      gfx.globalAlpha = 0.55
      gfx.beginPath()
      for (let i = 0; i < NS; i++) {
        const tw = Math.sin(t * stSp[i] * 60 + stOf[i]) * 0.22 + 0.78
        const rr = stR[i] * tw
        gfx.moveTo(stX[i] + rr, stY[i])
        gfx.arc(stX[i], stY[i], rr, 0, 6.2832)
      }
      gfx.fill()
      gfx.globalAlpha = 1
    }

    const N = 300,
      F = 10
    const pA = new Float32Array(N * F),
      pB = new Float32Array(N * F)
    const ptBuf = new Float32Array(N * 3)
    function resetP(arr: Float32Array, i: number, ox: number, oy: number) {
      const o = i * F,
        a = Math.random() * 6.2832,
        r = Math.random() * 38 + 8
      arr[o] = ox + Math.cos(a) * r
      arr[o + 1] = oy + Math.sin(a) * r
      arr[o + 2] = (Math.random() - 0.5) * 0.55
      arr[o + 3] = (Math.random() - 0.5) * 0.55
      arr[o + 4] = Math.random() * 0.5 + 0.5
      arr[o + 5] = Math.random() * 0.0038 + 0.002
      arr[o + 6] = Math.random() * 1.3 + 0.35
      arr[o + 7] = Math.random() * 6.2832
      arr[o + 8] = Math.random() * 36 + 8
      arr[o + 9] = (Math.random() - 0.5) * 0.013
    }
    function initParticles() {
      for (let i = 0; i < N; i++) {
        resetP(pA, i, soulA.x, soulA.y)
        resetP(pB, i, soulB.x, soulB.y)
      }
    }
    function updateDrawParticles(
      heartActive: boolean,
      cx: number,
      cy: number,
      hs: number
    ) {
      gfx.globalCompositeOperation = "screen"
      for (const [arr, soul, hiOffset, color] of [
        [pA, soulA, 0, `rgba(${goldRGB.join(",")},.72)`],
        [pB, soulB, 128, `rgba(${pinkRGB.join(",")},.72)`],
      ] as const) {
        let c = 0
        for (let i = 0; i < N; i++) {
          const o = i * F
          let vx = arr[o + 2],
            vy = arr[o + 3]
          if (heartActive) {
            const hi = ((i + hiOffset) * 7) & (HEART_RES - 1)
            vx += (cx + hpx[hi] * hs - arr[o]) * 0.009
            vy += (cy + hpy[hi] * hs - arr[o + 1]) * 0.009
          } else {
            arr[o + 7] += arr[o + 9]
            vx += (soul.x + Math.cos(arr[o + 7]) * arr[o + 8] - arr[o]) * 0.04
            vy +=
              (soul.y + Math.sin(arr[o + 7]) * arr[o + 8] - arr[o + 1]) * 0.04
          }
          arr[o + 2] = vx * 0.88
          arr[o + 3] = vy * 0.88
          arr[o] += arr[o + 2]
          arr[o + 1] += arr[o + 3]
          arr[o + 4] -= arr[o + 5]
          if (arr[o + 4] <= 0) {
            resetP(arr, i, soul.x, soul.y)
            continue
          }
          ptBuf[c * 3] = arr[o]
          ptBuf[c * 3 + 1] = arr[o + 1]
          ptBuf[c * 3 + 2] = arr[o + 6]
          c++
        }
        gfx.fillStyle = color
        gfx.beginPath()
        for (let i = 0; i < c; i++) {
          const r = ptBuf[i * 3 + 2]
          gfx.moveTo(ptBuf[i * 3] + r, ptBuf[i * 3 + 1])
          gfx.arc(ptBuf[i * 3], ptBuf[i * 3 + 1], r, 0, 6.2832)
        }
        gfx.fill()
      }
      gfx.globalCompositeOperation = "source-over"
    }

    const MN = 14
    const nX = new Float32Array(MN),
      nY = new Float32Array(MN),
      nVX = new Float32Array(MN),
      nVY = new Float32Array(MN),
      nR = new Float32Array(MN),
      nAl = new Float32Array(MN),
      nD = new Float32Array(MN),
      nHue = new Uint8Array(MN)
    let nebN = 0
    function spawnNebulas(x: number, y: number) {
      for (let i = 0; i < MN; i++) {
        nX[i] = x
        nY[i] = y
        nVX[i] = (Math.random() - 0.5) * 3
        nVY[i] = (Math.random() - 0.5) * 3 - 1
        nR[i] = Math.random() * 50 + 20
        nAl[i] = 0.22
        nD[i] = Math.random() * 0.004 + 0.002
        nHue[i] = Math.random() > 0.5 ? 1 : 0
      }
      nebN = MN
    }
    function drawNebulas() {
      if (!nebN) return
      gfx.globalCompositeOperation = "screen"
      let alive = 0
      for (let i = 0; i < nebN; i++) {
        nX[i] += nVX[i]
        nY[i] += nVY[i]
        nVX[i] *= 0.99
        nVY[i] *= 0.99
        nR[i] += 0.35
        nAl[i] -= nD[i]
        if (nAl[i] <= 0) continue
        if (alive < i) {
          nX[alive] = nX[i]
          nY[alive] = nY[i]
          nVX[alive] = nVX[i]
          nVY[alive] = nVY[i]
          nR[alive] = nR[i]
          nAl[alive] = nAl[i]
          nD[alive] = nD[i]
          nHue[alive] = nHue[i]
        }
        const g = gfx.createRadialGradient(
          nX[alive],
          nY[alive],
          0,
          nX[alive],
          nY[alive],
          nR[alive]
        )
        const [hr, hg, hb] = nHue[alive] ? pinkRGB : goldRGB
        g.addColorStop(0, `rgba(${hr},${hg},${hb},${nAl[alive].toFixed(3)})`)
        g.addColorStop(1, "rgba(0,0,0,0)")
        gfx.beginPath()
        gfx.arc(nX[alive], nY[alive], nR[alive], 0, 6.2832)
        gfx.fillStyle = g
        gfx.fill()
        alive++
      }
      nebN = alive
      gfx.globalCompositeOperation = "source-over"
    }

    const MFH = 40
    const fX = new Float32Array(MFH),
      fY = new Float32Array(MFH),
      fVX = new Float32Array(MFH),
      fVY = new Float32Array(MFH),
      fS = new Float32Array(MFH),
      fA = new Float32Array(MFH),
      fD = new Float32Array(MFH),
      fC = new Uint8Array(MFH)
    let fhN = 0
    function spawnFH(x: number, y: number, count: number) {
      for (let i = 0; i < count && fhN < MFH; i++, fhN++) {
        fX[fhN] = x
        fY[fhN] = y
        fVX[fhN] = (Math.random() - 0.5) * 4
        fVY[fhN] = -Math.random() * 5 - 1.5
        fS[fhN] = Math.random() * 9 + 4
        fA[fhN] = 1
        fD[fhN] = Math.random() * 0.013 + 0.007
        fC[fhN] = Math.random() > 0.5 ? 1 : 0
      }
    }
    function drawHeartShape(x: number, y: number, s: number, col: string) {
      gfx.fillStyle = col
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
    function drawFH() {
      let alive = 0
      for (let i = 0; i < fhN; i++) {
        fX[i] += fVX[i]
        fY[i] += fVY[i]
        fVX[i] *= 0.96
        fVY[i] *= 0.97
        fA[i] -= fD[i]
        if (fA[i] <= 0) continue
        if (alive < i) {
          fX[alive] = fX[i]
          fY[alive] = fY[i]
          fVX[alive] = fVX[i]
          fVY[alive] = fVY[i]
          fS[alive] = fS[i]
          fA[alive] = fA[i]
          fD[alive] = fD[i]
          fC[alive] = fC[i]
        }
        gfx.globalAlpha = fA[alive]
        const [r, g, b] = fC[alive] ? pinkRGB : goldRGB
        drawHeartShape(fX[alive], fY[alive], fS[alive], `rgb(${r},${g},${b})`)
        alive++
      }
      fhN = alive
      gfx.globalAlpha = 1
    }

    const MSW = 3
    const swX = new Float32Array(MSW),
      swY = new Float32Array(MSW),
      swR = new Float32Array(MSW),
      swA = new Float32Array(MSW),
      swMR = new Float32Array(MSW)
    let swN = 0
    function spawnSW(x: number, y: number, maxR: number, a: number) {
      if (swN >= MSW) return
      swX[swN] = x
      swY[swN] = y
      swR[swN] = 0
      swA[swN] = a
      swMR[swN] = maxR
      swN++
    }
    function drawSW() {
      if (!swN) return
      let alive = 0
      for (let i = 0; i < swN; i++) {
        swR[i] += swMR[i] * 0.043
        swA[i] -= 0.025
        if (swA[i] <= 0) continue
        if (alive < i) {
          swX[alive] = swX[i]
          swY[alive] = swY[i]
          swR[alive] = swR[i]
          swA[alive] = swA[i]
          swMR[alive] = swMR[i]
        }
        gfx.beginPath()
        gfx.arc(swX[alive], swY[alive], swR[alive], 0, 6.2832)
        gfx.strokeStyle = `rgba(255,240,250,${swA[alive].toFixed(3)})`
        gfx.lineWidth = 2
        gfx.stroke()
        alive++
      }
      swN = alive
    }

    function drawBigHeart(
      cx: number,
      cy: number,
      hs: number,
      progress: number,
      now: number
    ) {
      if (progress <= 0) return
      // Fit the heart in the upper part of the screen so the finale text sits below it
      const maxMult = Math.min((W * 0.78) / 32, (H * 0.44) / 29) / hs
      const BM = Math.min(1.9, maxMult)
      const s = hs * BM
      const pts = Math.min(HEART_RES, (progress * HEART_RES + 1) | 0)

      gfx.save()
      gfx.translate(cx, cy)
      gfx.beginPath()
      gfx.moveTo(hpx[0] * s, hpy[0] * s)
      for (let i = 1; i < pts; i++) gfx.lineTo(hpx[i] * s, hpy[i] * s)
      if (progress >= 0.99) gfx.closePath()

      const strokeAlpha =
        progress >= 0.99 ? 0.55 + Math.sin(now * 0.002) * 0.2 : 0.7
      gfx.strokeStyle = `rgba(255,255,255,${strokeAlpha.toFixed(3)})`
      gfx.lineWidth = 2.5
      gfx.shadowColor = `rgba(${pinkRGB.join(",")},1)`
      gfx.shadowBlur = 18
      gfx.stroke()

      gfx.beginPath()
      gfx.moveTo(hpx[0] * s, hpy[0] * s)
      for (let i = 1; i < pts; i++) gfx.lineTo(hpx[i] * s, hpy[i] * s)
      if (progress >= 0.99) gfx.closePath()
      const glowGrad = gfx.createLinearGradient(-s * 16, 0, s * 16, 0)
      glowGrad.addColorStop(0, `rgba(${goldRGB.join(",")},.5)`)
      glowGrad.addColorStop(0.5, `rgba(${pinkRGB.join(",")},.5)`)
      glowGrad.addColorStop(1, `rgba(${goldRGB.join(",")},.5)`)
      gfx.strokeStyle = glowGrad
      gfx.lineWidth = 1
      gfx.shadowColor = "transparent"
      gfx.shadowBlur = 0
      gfx.stroke()
      gfx.restore()
    }

    function drawSoul(s: Soul, now: number) {
      const pulse = Math.sin(now * 0.002) * 0.1 + 0.9
      const [r, g, b] = s.rgb
      const g1 = gfx.createRadialGradient(
        s.x,
        s.y,
        0,
        s.x,
        s.y,
        s.radius * 4 * pulse
      )
      g1.addColorStop(0, `rgba(${r},${g},${b},.15)`)
      g1.addColorStop(1, `rgba(${r},${g},${b},0)`)
      gfx.beginPath()
      gfx.arc(s.x, s.y, s.radius * 4 * pulse, 0, 6.2832)
      gfx.fillStyle = g1
      gfx.fill()
      const g2 = gfx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius * 1.6)
      g2.addColorStop(0, "rgba(255,255,255,.95)")
      g2.addColorStop(0.35, `rgba(${r},${g},${b},1)`)
      g2.addColorStop(1, `rgba(${r},${g},${b},0)`)
      gfx.beginPath()
      gfx.arc(s.x, s.y, s.radius * 1.6, 0, 6.2832)
      gfx.fillStyle = g2
      gfx.fill()
      gfx.beginPath()
      gfx.arc(s.x, s.y, s.radius * 0.42, 0, 6.2832)
      gfx.fillStyle = "#fff"
      gfx.fill()
    }

    function drawThread(now: number, dist: number, thr: number) {
      const op = Math.min(1, (thr - dist) / 60) * 0.4
      if (op <= 0) return
      gfx.beginPath()
      gfx.moveTo(soulA.x, soulA.y)
      const mx = (soulA.x + soulB.x) / 2 + Math.sin(now * 0.003) * 10
      const my = (soulA.y + soulB.y) / 2 + Math.cos(now * 0.003) * 10
      gfx.quadraticCurveTo(mx, my, soulB.x, soulB.y)
      gfx.strokeStyle = `rgba(255,255,255,${op.toFixed(3)})`
      gfx.lineWidth = 1.4
      gfx.stroke()
    }

    function placeSouls() {
      if (W < H) {
        soulA.x = W * 0.5
        soulA.y = H * 0.28
        soulB.x = W * 0.5
        soulB.y = H * 0.72
      } else {
        soulA.x = W * 0.28
        soulA.y = H * 0.5
        soulB.x = W * 0.72
        soulB.y = H * 0.5
      }
      soulA.tx = soulA.x
      soulA.ty = soulA.y
      soulB.tx = soulB.x
      soulB.ty = soulB.y
      soulA.scaredVx = 0
      soulA.scaredVy = 0
      soulA.scared = false
      soulB.scaredVx = 0
      soulB.scaredVy = 0
      soulB.scared = false
    }

    function render(now: number) {
      rafId = requestAnimationFrame(render)
      gfx.fillStyle = "rgba(16,4,22,.15)"
      gfx.fillRect(0, 0, W, H)
      drawStars(now)
      heartScale = computeHeartScale(now)

      const idle = now - lastInteract
      if (idle > 2000 && !soulA.isDragging && !soulB.isDragging && !merged) {
        const t = now * 0.001
        if (W < H) {
          soulA.tx = W * 0.5 + Math.cos(t * 0.9) * 24
          soulA.ty = H * 0.28 + Math.sin(t * 1.1) * 18
          soulB.tx = W * 0.5 - Math.cos(t * 0.9) * 24
          soulB.ty = H * 0.72 + Math.cos(t * 1.1) * 18
        } else {
          soulA.tx = W * 0.28 + Math.cos(t * 1.1) * 24
          soulA.ty = H * 0.5 + Math.sin(t * 0.9) * 18
          soulB.tx = W * 0.72 - Math.cos(t * 1.1) * 24
          soulB.ty = H * 0.5 - Math.sin(t * 0.9) * 18
        }
      }

      if (!merged) {
        for (const s of [soulA, soulB]) {
          if (!s.isDragging) {
            s.scaredVx *= 0.85
            s.scaredVy *= 0.85
            if (!s.scared) {
              s.tx += s.scaredVx * 0.3
              s.ty += s.scaredVy * 0.3
            }
          }
        }
      }

      if (merged) {
        if (soulA.isDragging) {
          mergeLock.x = soulA.tx
          mergeLock.y = soulA.ty
        } else if (soulB.isDragging) {
          mergeLock.x = soulB.tx
          mergeLock.y = soulB.ty
        }
        const dragging = soulA.isDragging || soulB.isDragging
        const lf = dragging ? 0.35 : 0.07
        soulA.x += (mergeLock.x - soulA.x) * lf
        soulA.y += (mergeLock.y - soulA.y) * lf
        soulB.x += (mergeLock.x - soulB.x) * lf
        soulB.y += (mergeLock.y - soulB.y) * lf
      } else {
        const lf = 0.07
        soulA.x += (soulA.tx - soulA.x) * lf
        soulA.y += (soulA.ty - soulA.y) * lf
        soulB.x += (soulB.tx - soulB.x) * lf
        soulB.y += (soulB.ty - soulB.y) * lf
      }

      const dist = Math.hypot(soulB.x - soulA.x, soulB.y - soulA.y)
      const THR = W < H ? 200 : 210
      const heartActive = dist < THR
      const cx = (soulA.x + soulB.x) / 2,
        cy = (soulA.y + soulB.y) / 2

      const tdist = Math.hypot(soulB.tx - soulA.tx, soulB.ty - soulA.ty)
      if (!merged && tdist < 50) {
        merged = true
        mergeTime = now
        // Glide the merged souls (and the heart) to the upper centre, above the finale text
        mergeLock.x = W / 2
        mergeLock.y = H * HEART_Y
        soulA.tx = soulB.tx = mergeLock.x
        soulA.ty = soulB.ty = mergeLock.y
        soulA.isDragging = soulB.isDragging = false
        soulA.pointerId = soulB.pointerId = null
        spawnNebulas(cx, cy)
        spawnFH(cx, cy, 22)
        spawnSW(cx, cy, Math.max(W, H) * 0.72, 0.82)
        spawnSW(cx, cy, Math.max(W, H) * 0.46, 0.42)
        titleText.style.opacity = "0"
        hintText.style.opacity = "0"
        setTimeout(() => {
          finaleBox.classList.add("visible")
          continueButton.classList.add("visible")
        }, 900)
      }

      if (merged) {
        const el = now - mergeTime
        if (el > 400) heartProgress = Math.min(1, (el - 400) / 1500)
      }
      if (merged && heartProgress > 0)
        drawBigHeart(cx, cy, heartScale, heartProgress, now)

      drawSW()
      if (heartActive && !merged) drawThread(now, dist, THR)
      drawNebulas()
      updateDrawParticles(heartActive, cx, cy, heartScale)
      drawFH()

      if (merged && now - lastBeatT > 700) {
        lastBeatT = now
        spawnFH(cx, cy, 2)
      }

      gfx.globalCompositeOperation = "screen"
      drawSoul(soulA, now)
      drawSoul(soulB, now)
      gfx.globalCompositeOperation = "source-over"

      if (!merged) {
        const fs = Math.max(12, Math.min(16, W * 0.038))
        gfx.save()
        gfx.font = `500 ${fs}px Fredoka, sans-serif`
        gfx.textAlign = "center"
        gfx.textBaseline = "bottom"
        const yOff = soulA.radius + fs + 6
        gfx.shadowColor = `rgba(${goldRGB.join(",")},1)`
        gfx.shadowBlur = 12
        gfx.fillStyle = `rgba(${goldRGB.join(",")},.95)`
        gfx.fillText("YOU", soulA.x, soulA.y - yOff)
        const mOff = soulB.radius + fs + 6
        gfx.shadowColor = `rgba(${pinkRGB.join(",")},1)`
        gfx.shadowBlur = 12
        gfx.fillStyle = `rgba(${pinkRGB.join(",")},.95)`
        gfx.fillText("ME", soulB.x, soulB.y - mOff)
        gfx.restore()
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth
      H = window.innerHeight
      canvas!.width = W * dpr
      canvas!.height = H * dpr
      canvas!.style.width = W + "px"
      canvas!.style.height = H + "px"
      gfx.setTransform(dpr, 0, 0, dpr, 0, 0)
      gfx.fillStyle = "#13071a"
      gfx.fillRect(0, 0, W, H)
      buildHeartPts()
      initStars()
      if (!merged) {
        placeSouls()
        initParticles()
      } else {
        mergeLock.x = W / 2
        mergeLock.y = H * HEART_Y
      }
    }

    function shy(s: Soul, px: number, py: number) {
      if (merged) return
      const d = Math.hypot(s.x - px, s.y - py)
      if (d < 80) {
        const a = Math.atan2(s.y - py, s.x - px)
        s.scaredVx += Math.cos(a) * 0.8
        s.scaredVy += Math.sin(a) * 0.8
        s.scared = true
      } else s.scared = false
    }

    const LIFT = -44
    function nearestFreeSoul(px: number, py: number): Soul | null {
      if (merged) return null
      const dA = Math.hypot(soulA.x - px, soulA.y - py),
        dB = Math.hypot(soulB.x - px, soulB.y - py)
      const order = dA < dB ? [soulA, soulB] : [soulB, soulA]
      for (const s of order)
        if (
          s.pointerId === null &&
          (merged || Math.hypot(s.x - px, s.y - py) < 90)
        )
          return s
      return null
    }

    function onPointerDown(e: PointerEvent) {
      lastInteract = performance.now()
      const rect = canvas!.getBoundingClientRect()
      const px = e.clientX - rect.left,
        py = e.clientY - rect.top
      const s = nearestFreeSoul(px, py)
      if (!s) return
      s.isDragging = true
      s.pointerId = e.pointerId
      s.tx = px
      s.ty = py + LIFT
      if (merged) {
        soulA.tx = px
        soulA.ty = py + LIFT
        soulB.tx = px
        soulB.ty = py + LIFT
        mergeLock.x = px
        mergeLock.y = py + LIFT
      }
      canvas!.setPointerCapture(e.pointerId)
    }
    function onPointerMove(e: PointerEvent) {
      lastInteract = performance.now()
      const rect = canvas!.getBoundingClientRect()
      const px = e.clientX - rect.left,
        py = e.clientY - rect.top
      if (soulA.isDragging && soulA.pointerId === e.pointerId) {
        soulA.tx = px
        soulA.ty = py + LIFT
        if (merged) {
          soulB.tx = px
          soulB.ty = py + LIFT
          mergeLock.x = px
          mergeLock.y = py + LIFT
        }
      } else if (soulB.isDragging && soulB.pointerId === e.pointerId) {
        soulB.tx = px
        soulB.ty = py + LIFT
        if (merged) {
          soulA.tx = px
          soulA.ty = py + LIFT
          mergeLock.x = px
          mergeLock.y = py + LIFT
        }
      } else if (!soulA.isDragging && !soulB.isDragging) {
        shy(soulA, px, py)
        shy(soulB, px, py)
      }
    }
    function onPointerUp(e: PointerEvent) {
      if (soulA.pointerId === e.pointerId) {
        soulA.isDragging = false
        soulA.pointerId = null
      }
      if (soulB.pointerId === e.pointerId) {
        soulB.isDragging = false
        soulB.pointerId = null
      }
    }

    canvas.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("resize", resize)

    resize()
    rafId = requestAnimationFrame(render)

    function handleContinueClick() {
      onContinue()
    }
    continueBtn.addEventListener("click", handleContinueClick)

    return () => {
      cancelAnimationFrame(rafId)
      canvas.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("resize", resize)
      continueBtn.removeEventListener("click", handleContinueClick)
    }
  }, [onContinue])

  return (
    <div className="fixed inset-0 z-30 touch-none overflow-hidden bg-[#13071a]">
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Romantic colour glow + vignette over the starfield */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] mix-blend-screen"
      >
        <div
          className="romance-orb -top-[20vmax] -left-[15vmax] size-[50vmax] bg-[var(--pink)]"
          style={{ opacity: 0.22 }}
        />
        <div
          className="romance-orb -right-[18vmax] -bottom-[18vmax] size-[50vmax] bg-[var(--lilac)]"
          style={{ opacity: 0.18, animationDelay: "-9s" }}
        />
        <div
          className="romance-orb top-[35vh] left-[35vw] size-[30vmax] bg-[var(--pink-soft)]"
          style={{ opacity: 0.08, animationDelay: "-4s" }}
        />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(8,2,12,0.6)_100%)]"
      />

      <div className="pointer-events-none fixed inset-x-0 top-0 z-10 flex justify-center px-20 pt-[max(clamp(64px,10vh,96px),env(safe-area-inset-top))] sm:px-24">
        <div
          ref={titleRef}
          className="intro-rise flex flex-col items-center gap-2 text-center transition-opacity duration-1000"
        >
          <span className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.45em] text-[var(--pink-soft)]/80 uppercase">
            <Sparkles className="size-3" /> a little magic first{" "}
            <Sparkles className="size-3" />
          </span>
          <h1 className="bg-gradient-to-r from-[var(--lilac)] via-[var(--cream)] to-[var(--pink-soft)] bg-clip-text font-display text-[clamp(1.5rem,5.5vw,2.4rem)] font-semibold tracking-[0.06em] text-transparent italic drop-shadow-[0_0_24px_rgba(255,77,141,0.55)]">
            two souls. one universe.
          </h1>
        </div>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex justify-center px-4 pb-[max(clamp(24px,5vh,48px),env(safe-area-inset-bottom))]">
        <p
          ref={hintRef}
          className="intro-rise flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[11px] font-semibold tracking-[0.25em] text-[var(--cream)] uppercase glass transition-opacity duration-1000 sm:text-xs"
          style={{ animationDelay: "0.6s" }}
        >
          <Hand className="intro-nudge size-4 text-[var(--pink-soft)]" />
          drag the souls together
        </p>
      </div>

      <div
        ref={finaleRef}
        className="finale-group pointer-events-none fixed inset-x-0 bottom-0 z-20 flex flex-col items-center gap-3 px-6 pb-[max(clamp(28px,6vh,64px),env(safe-area-inset-bottom))] text-center opacity-0 transition-opacity duration-[2000ms]"
      >
        <p className="font-body text-[clamp(.72rem,2.2vw,.9rem)] font-medium tracking-[.45em] text-[var(--pink-soft)] uppercase [text-shadow:0_1px_6px_rgba(0,0,0,1)]">
          In 8 billion people
        </p>
        <h2 className="bg-gradient-to-r from-[var(--cream)] via-[var(--pink-soft)] to-[var(--gold)] bg-clip-text px-2 font-display text-[clamp(2.2rem,8vw,4.6rem)] leading-tight font-bold text-transparent italic drop-shadow-[0_0_30px_rgba(255,77,141,0.7)]">
          &ldquo;...you found me.&rdquo;
        </h2>
        <p className="font-body text-[clamp(.7rem,2vw,.88rem)] font-light tracking-[.3em] text-[var(--cream)]/75 uppercase [text-shadow:0_1px_6px_rgba(0,0,0,1)]">
          Some things are written in the stars
        </p>

        <button
          ref={continueRef}
          type="button"
          className={cn(
            buttonVariants({ variant: "default" }),
            "continue-btn pointer-events-none mt-4 h-14 gap-2 rounded-full border-none btn-romance px-9 font-display text-base font-bold opacity-0 transition-opacity duration-1000"
          )}
        >
          <span>Continue</span>
          <Heart className="size-4 animate-pulse fill-[var(--bg-deep)] text-[var(--bg-deep)]" />
        </button>
      </div>

      <style jsx>{`
        .finale-group :global(.visible) {
          opacity: 1;
        }
        :global(.finale-group.visible) {
          opacity: 1;
        }
        .continue-btn:global(.visible) {
          opacity: 1;
          pointer-events: auto;
        }
      `}</style>
    </div>
  )
}
