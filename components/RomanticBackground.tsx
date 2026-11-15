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

type RGB = [number, number, number]

/** Depth layers: far stars are tiny/slow, near stars are bigger, faster and glow. */
const LAYERS = [
  {
    share: 0.55,
    minR: 0.35,
    maxR: 0.75,
    drift: 0.012,
    parallax: 4,
    alpha: 0.55,
  },
  { share: 0.32, minR: 0.7, maxR: 1.2, drift: 0.03, parallax: 10, alpha: 0.75 },
  { share: 0.13, minR: 1.2, maxR: 2.0, drift: 0.06, parallax: 20, alpha: 0.95 },
] as const

/** Soft round glow sprite, pre-rendered once per colour so each star is a cheap drawImage. */
function makeGlowSprite([r, g, b]: RGB) {
  const size = 64
  const c = document.createElement("canvas")
  c.width = c.height = size
  const g2 = c.getContext("2d")!
  const grad = g2.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  )
  grad.addColorStop(0, "rgba(255,255,255,1)")
  grad.addColorStop(0.12, `rgba(${r},${g},${b},0.95)`)
  grad.addColorStop(0.35, `rgba(${r},${g},${b},0.28)`)
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
  g2.fillStyle = grad
  g2.fillRect(0, 0, size, size)
  return c
}

/**
 * Full-bleed romantic backdrop:
 * - drifting colour orbs (what the frosted glass blurs)
 * - a 3-layer parallax starfield with tinted, glowing, twinkling stars
 * - occasional shooting stars and slowly rising hearts
 */
export function RomanticBackground() {
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const gfx = ctx

    let W = 0
    let H = 0
    let rafId = 0
    let last = 0

    const white: RGB = [255, 250, 252]
    const pinkRGB = readCssRGB("--pink-soft", [255, 158, 199])
    const goldRGB = readCssRGB("--gold", [255, 203, 164])
    const palette = [white, pinkRGB, goldRGB]
    const sprites = palette.map(makeGlowSprite)

    // ---------- Stars ----------
    const MAX_STARS = 340
    const sx = new Float32Array(MAX_STARS),
      sy = new Float32Array(MAX_STARS),
      sr = new Float32Array(MAX_STARS),
      sp = new Float32Array(MAX_STARS),
      so = new Float32Array(MAX_STARS),
      sl = new Uint8Array(MAX_STARS),
      sc = new Uint8Array(MAX_STARS),
      sf = new Uint8Array(MAX_STARS)
    let starCount = 0

    function initStars() {
      starCount = Math.round(Math.min(MAX_STARS, Math.max(140, (W * H) / 4200)))
      let i = 0
      LAYERS.forEach((layer, li) => {
        const n =
          li === LAYERS.length - 1
            ? starCount - i
            : Math.round(starCount * layer.share)
        for (let k = 0; k < n; k++, i++) {
          sx[i] = Math.random() * W
          sy[i] = Math.random() * H
          sr[i] = layer.minR + Math.random() * (layer.maxR - layer.minR)
          sp[i] = Math.random() * 0.0016 + 0.0005
          so[i] = Math.random() * 6.2832
          sl[i] = li
          const roll = Math.random()
          sc[i] = roll < 0.68 ? 0 : roll < 0.86 ? 1 : 2
          // A few of the nearest stars get a cross-shaped flare when they peak
          sf[i] = li === 2 && Math.random() < 0.45 ? 1 : 0
        }
      })
    }

    // ---------- Parallax (pointer) ----------
    let px = 0,
      py = 0,
      tpx = 0,
      tpy = 0
    function onPointerMove(e: PointerEvent) {
      tpx = (e.clientX / W) * 2 - 1
      tpy = (e.clientY / H) * 2 - 1
    }

    function drawStars(now: number, dt: number, animate: boolean) {
      for (let i = 0; i < starCount; i++) {
        const layer = LAYERS[sl[i]]
        if (animate) {
          // Slow diagonal drift, wrapping around the edges
          sx[i] -= layer.drift * dt
          sy[i] -= layer.drift * 0.35 * dt
          if (sx[i] < -10) sx[i] += W + 20
          if (sy[i] < -10) sy[i] += H + 20
        }
        const tw = animate ? Math.sin(now * sp[i] + so[i]) * 0.5 + 0.5 : 0.7
        const a = layer.alpha * (0.35 + tw * 0.65)
        const x = sx[i] - px * layer.parallax
        const y = sy[i] - py * layer.parallax
        const r = sr[i] * (0.85 + tw * 0.3)

        gfx.globalAlpha = a
        const size = r * (sl[i] === 2 ? 9 : 6)
        gfx.drawImage(sprites[sc[i]], x - size / 2, y - size / 2, size, size)

        if (sf[i] && tw > 0.82) {
          const f = (tw - 0.82) / 0.18
          const len = r * 9 * f
          const [cr, cg, cb] = palette[sc[i]]
          gfx.globalAlpha = a * f * 0.8
          gfx.strokeStyle = `rgb(${cr},${cg},${cb})`
          gfx.lineWidth = 0.8
          gfx.beginPath()
          gfx.moveTo(x - len, y)
          gfx.lineTo(x + len, y)
          gfx.moveTo(x, y - len)
          gfx.lineTo(x, y + len)
          gfx.stroke()
        }
      }
      gfx.globalAlpha = 1
    }

    // ---------- Shooting stars ----------
    const shoot = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0,
      len: 0,
      color: 0,
    }
    let nextShoot = 2500 + Math.random() * 4000
    function updateShootingStar(now: number, dt: number) {
      if (!shoot.active && now > nextShoot) {
        const speed = 9 + Math.random() * 5
        const angle = (Math.PI / 180) * (25 + Math.random() * 20) // heading down-left
        shoot.active = true
        shoot.x = W * (0.35 + Math.random() * 0.65)
        shoot.y = Math.random() * H * 0.35
        shoot.vx = -Math.cos(angle) * speed
        shoot.vy = Math.sin(angle) * speed
        shoot.life = 0
        shoot.maxLife = 50 + Math.random() * 25
        shoot.len = 110 + Math.random() * 110
        shoot.color = Math.random() < 0.5 ? 0 : 1
      }
      if (!shoot.active) return

      shoot.x += shoot.vx * dt
      shoot.y += shoot.vy * dt
      shoot.life += dt
      const p = shoot.life / shoot.maxLife
      if (p >= 1) {
        shoot.active = false
        nextShoot = now + 6000 + Math.random() * 7000
        return
      }
      const fade = Math.sin(p * Math.PI) // ease in & out
      const speed = Math.hypot(shoot.vx, shoot.vy)
      const tx = shoot.x - (shoot.vx / speed) * shoot.len
      const ty = shoot.y - (shoot.vy / speed) * shoot.len
      const [r, g, b] = palette[shoot.color]
      const grad = gfx.createLinearGradient(shoot.x, shoot.y, tx, ty)
      grad.addColorStop(0, `rgba(255,255,255,${0.95 * fade})`)
      grad.addColorStop(0.2, `rgba(${r},${g},${b},${0.55 * fade})`)
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`)
      gfx.strokeStyle = grad
      gfx.lineWidth = 1.6
      gfx.lineCap = "round"
      gfx.beginPath()
      gfx.moveTo(shoot.x, shoot.y)
      gfx.lineTo(tx, ty)
      gfx.stroke()
      gfx.globalAlpha = fade
      gfx.drawImage(sprites[shoot.color], shoot.x - 9, shoot.y - 9, 18, 18)
      gfx.globalAlpha = 1
    }

    // ---------- Rising hearts ----------
    const MH = 10
    const hx = new Float32Array(MH),
      hy = new Float32Array(MH),
      hv = new Float32Array(MH),
      hs = new Float32Array(MH),
      ha = new Float32Array(MH),
      hw = new Float32Array(MH),
      hc = new Uint8Array(MH)
    let nextHeart = 0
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
    function updateHearts(now: number, dt: number) {
      if (now > nextHeart) {
        nextHeart = now + 1600 + Math.random() * 2000
        for (let i = 0; i < MH; i++) {
          if (ha[i] > 0) continue
          hx[i] = Math.random() * W
          hy[i] = H + 20
          hv[i] = Math.random() * 0.35 + 0.2
          hs[i] = Math.random() * 7 + 5
          ha[i] = 0.5
          hw[i] = Math.random() * 6.28
          hc[i] = Math.random() > 0.4 ? 1 : 2
          break
        }
      }
      for (let i = 0; i < MH; i++) {
        if (ha[i] <= 0) continue
        hy[i] -= hv[i] * dt
        ha[i] -= 0.0009 * dt
        if (ha[i] <= 0 || hy[i] < -20) {
          ha[i] = 0
          continue
        }
        const [r, g, b] = palette[hc[i]]
        gfx.globalAlpha = ha[i]
        gfx.fillStyle = `rgb(${r},${g},${b})`
        heart(
          hx[i] + Math.sin(now * 0.001 + hw[i]) * 14 - px * 14,
          hy[i] - py * 14,
          hs[i]
        )
      }
      gfx.globalAlpha = 1
    }

    function render(now: number) {
      rafId = requestAnimationFrame(render)
      const dt = last ? Math.min(now - last, 50) / 16.667 : 1
      last = now
      px += (tpx - px) * 0.04 * dt
      py += (tpy - py) * 0.04 * dt

      gfx.clearRect(0, 0, W, H)
      drawStars(now, dt, true)
      updateShootingStar(now, dt)
      updateHearts(now, dt)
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
      initStars()
      if (reducedMotion) {
        // Still show the starfield, just without any movement
        gfx.clearRect(0, 0, W, H)
        drawStars(0, 0, false)
      }
    }

    window.addEventListener("resize", resize)
    resize()
    if (!reducedMotion) {
      window.addEventListener("pointermove", onPointerMove)
      rafId = requestAnimationFrame(render)
    }
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onPointerMove)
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
      {/* Darken slightly toward the edges so stars read clearly over the glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(10,2,14,0.55)_100%)]" />
      <canvas ref={canvasRef} className="absolute inset-0" />
    </div>
  )
}
