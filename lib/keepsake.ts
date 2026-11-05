import { getFoodLabel } from "@/lib/food-options"
import { formatDate, formatTime } from "@/lib/format"
import type { ResponseData } from "@/lib/types"

export const LOVE_QUOTES = [
  "In a world full of maybes, you were my yes.",
  "Of all the places I could be, next to you is my favourite.",
  "Two souls, one universe, and finally, one date.",
  "My heart did a little dance the moment you said yes.",
  "I'd choose you in every lifetime, and every table for two.",
  "You're my favourite plan, my sweetest yes, my happy place.",
  "Every moment with you is a memory I want to keep.",
]

const W = 1080
const H = 1350

const COLORS = {
  deep: "#14081a",
  mid: "#2a1031",
  mid2: "#3f1646",
  pink: "#ff4d8d",
  pinkSoft: "#ff9ec7",
  gold: "#ffcba4",
  lilac: "#c49bff",
  cream: "#fff5f9",
  muted: "#ecc9dc",
}

/** next/font exposes hashed family names through CSS variables; reuse them so the image matches the page. */
function fontFamily(varName: string, fallback: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim()
  return value || fallback
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function heartPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number
) {
  ctx.beginPath()
  ctx.moveTo(x, y - s * 0.25)
  ctx.bezierCurveTo(x - s * 0.5, y - s * 0.75, x - s, y - s * 0.33, x - s, y)
  ctx.bezierCurveTo(x - s, y + s * 0.5, x - s * 0.33, y + s * 0.83, x, y + s)
  ctx.bezierCurveTo(x + s * 0.33, y + s * 0.83, x + s, y + s * 0.5, x + s, y)
  ctx.bezierCurveTo(
    x + s,
    y - s * 0.33,
    x + s * 0.5,
    y - s * 0.75,
    x,
    y - s * 0.25
  )
  ctx.closePath()
}

function orb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, "rgba(0,0,0,0)")
  ctx.globalAlpha = alpha
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
  ctx.globalAlpha = 1
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) {
  const words = text.split(" ")
  const lines: string[] = []
  let line = ""
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function spaced(ctx: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`
}

export async function renderKeepsake(
  response: ResponseData,
  recipientName: string | null | undefined,
  quote: string
): Promise<Blob> {
  const display = fontFamily("--font-display", "Fredoka, sans-serif")
  const body = fontFamily("--font-body", "Outfit, sans-serif")
  // Make sure the web fonts are ready before drawing text
  await Promise.all([
    document.fonts.load(`700 96px ${display}`),
    document.fonts.load(`600 40px ${display}`),
    document.fonts.load(`500 30px ${body}`),
  ]).catch(() => undefined)

  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  ctx.textAlign = "center"
  ctx.textBaseline = "alphabetic"

  // ---------- Background ----------
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, COLORS.mid2)
  bg.addColorStop(0.5, COLORS.mid)
  bg.addColorStop(1, COLORS.deep)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  orb(ctx, 120, 120, 620, COLORS.pink, 0.55)
  orb(ctx, W + 40, 560, 560, COLORS.lilac, 0.35)
  orb(ctx, 280, H + 60, 620, COLORS.gold, 0.32)
  orb(ctx, W - 120, H - 160, 360, COLORS.pinkSoft, 0.35)

  // Stars
  for (let i = 0; i < 170; i++) {
    const x = Math.random() * W
    const y = Math.random() * H
    const r =
      Math.random() < 0.12
        ? Math.random() * 1.6 + 1.4
        : Math.random() * 1.1 + 0.4
    const tint = Math.random()
    ctx.fillStyle =
      tint < 0.7 ? "#ffffff" : tint < 0.87 ? COLORS.pinkSoft : COLORS.gold
    ctx.globalAlpha = Math.random() * 0.55 + 0.3
    if (r > 1.4) {
      ctx.shadowColor = ctx.fillStyle
      ctx.shadowBlur = 10
    }
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0
  }
  ctx.globalAlpha = 1

  // Floating hearts
  for (const [x, y, s, c, a] of [
    [110, 1060, 26, COLORS.pinkSoft, 0.45],
    [980, 300, 20, COLORS.gold, 0.4],
    [940, 1150, 32, COLORS.pink, 0.35],
    [150, 360, 16, COLORS.gold, 0.4],
  ] as const) {
    ctx.globalAlpha = a
    ctx.fillStyle = c
    heartPath(ctx, x, y, s)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  // ---------- Frosted glass card ----------
  const cx = 90
  const cy = 200
  const cw = W - 180
  const ch = 1020
  ctx.save()
  ctx.shadowColor = "rgba(10,0,20,0.6)"
  ctx.shadowBlur = 80
  ctx.shadowOffsetY = 30
  roundRect(ctx, cx, cy, cw, ch, 56)
  const glass = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch)
  glass.addColorStop(0, "rgba(255,255,255,0.18)")
  glass.addColorStop(1, "rgba(255,255,255,0.06)")
  ctx.fillStyle = glass
  ctx.fill()
  ctx.restore()
  roundRect(ctx, cx, cy, cw, ch, 56)
  ctx.strokeStyle = "rgba(255,255,255,0.24)"
  ctx.lineWidth = 2
  ctx.stroke()
  // top highlight
  const hl = ctx.createLinearGradient(cx + 60, 0, cx + cw - 60, 0)
  hl.addColorStop(0, "rgba(255,255,255,0)")
  hl.addColorStop(0.5, "rgba(255,255,255,0.75)")
  hl.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = hl
  ctx.fillRect(cx + 60, cy, cw - 120, 2)

  // ---------- Heart badge ----------
  const bx = W / 2
  const by = cy
  ctx.save()
  ctx.shadowColor = COLORS.pink
  ctx.shadowBlur = 50
  const badge = ctx.createLinearGradient(bx - 72, by - 72, bx + 72, by + 72)
  badge.addColorStop(0, COLORS.pink)
  badge.addColorStop(0.55, COLORS.pinkSoft)
  badge.addColorStop(1, COLORS.gold)
  ctx.fillStyle = badge
  ctx.beginPath()
  ctx.arc(bx, by, 72, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = "rgba(255,255,255,0.45)"
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(bx, by, 72, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = "#ffffff"
  heartPath(ctx, bx, by - 6, 32)
  ctx.fill()

  // ---------- Heading ----------
  let y = cy + 160
  ctx.fillStyle = COLORS.pinkSoft
  ctx.font = `600 26px ${body}`
  spaced(ctx, 8)
  ctx.fillText("DATE CONFIRMED", W / 2, y)
  spaced(ctx, 0)

  y += 105
  ctx.save()
  ctx.shadowColor = "rgba(255,77,141,0.55)"
  ctx.shadowBlur = 30
  ctx.fillStyle = COLORS.cream
  ctx.font = `700 100px ${display}`
  ctx.fillText("It's a date!", W / 2, y)
  ctx.restore()

  y += 64
  ctx.fillStyle = COLORS.muted
  ctx.font = `500 34px ${body}`
  ctx.fillText(
    recipientName
      ? `Can't wait to see you, ${recipientName}`
      : "Can't wait to see you",
    W / 2,
    y
  )

  // ---------- Ticket details ----------
  const tx = cx + 70
  const tw = cw - 140
  const ty = y + 56
  const th = 330
  roundRect(ctx, tx, ty, tw, th, 34)
  ctx.fillStyle = "rgba(255,255,255,0.08)"
  ctx.fill()
  ctx.strokeStyle = "rgba(255,255,255,0.18)"
  ctx.lineWidth = 2
  ctx.stroke()

  const rows: Array<[string, string, string]> = [
    ["DATE", formatDate(response.date), COLORS.pinkSoft],
    ["TIME", formatTime(response.time), COLORS.gold],
    ["PLACE", getFoodLabel(response.foodChoice), COLORS.lilac],
  ]
  rows.forEach(([label, value, color], i) => {
    const rowY = ty + 78 + i * 95
    ctx.textAlign = "left"
    ctx.fillStyle = color
    ctx.font = `600 24px ${body}`
    spaced(ctx, 5)
    ctx.fillText(label, tx + 48, rowY)
    spaced(ctx, 0)
    ctx.textAlign = "right"
    ctx.fillStyle = COLORS.cream
    let size = 38
    ctx.font = `600 ${size}px ${display}`
    while (ctx.measureText(value).width > tw - 230 && size > 24) {
      size -= 2
      ctx.font = `600 ${size}px ${display}`
    }
    ctx.fillText(value, tx + tw - 48, rowY)
    if (i < rows.length - 1) {
      ctx.strokeStyle = "rgba(255,255,255,0.2)"
      ctx.setLineDash([10, 10])
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(tx + 40, rowY + 38)
      ctx.lineTo(tx + tw - 40, rowY + 38)
      ctx.stroke()
      ctx.setLineDash([])
    }
  })
  ctx.textAlign = "center"

  // ---------- Quote ----------
  const qTop = ty + th + 60
  ctx.fillStyle = COLORS.pink
  ctx.globalAlpha = 0.5
  ctx.font = `700 120px ${display}`
  ctx.fillText("“", W / 2, qTop + 60)
  ctx.globalAlpha = 1

  ctx.fillStyle = COLORS.cream
  ctx.font = `italic 500 38px ${display}`
  const lines = wrapLines(ctx, quote, cw - 180).slice(0, 3)
  lines.forEach((line, i) => ctx.fillText(line, W / 2, qTop + 100 + i * 52))

  // ---------- Footer ----------
  ctx.fillStyle = COLORS.muted
  ctx.globalAlpha = 0.75
  ctx.font = `500 24px ${body}`
  spaced(ctx, 6)
  ctx.textAlign = "right"
  ctx.fillText("MADE WITH", W / 2 - 30, H - 70)
  ctx.textAlign = "left"
  ctx.fillText("JUST FOR YOU", W / 2 + 30, H - 70)
  ctx.textAlign = "center"
  spaced(ctx, 0)
  ctx.globalAlpha = 1
  ctx.fillStyle = COLORS.pink
  heartPath(ctx, W / 2, H - 86, 12)
  ctx.fill()

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not render image")),
      "image/png"
    )
  )
}

/** Renders the keepsake card and triggers a PNG download. */
export async function downloadKeepsake(
  response: ResponseData,
  recipientName?: string | null,
  quote: string = LOVE_QUOTES[Math.floor(Math.random() * LOVE_QUOTES.length)]
) {
  const blob = await renderKeepsake(response, recipientName, quote)
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `our-date-${response.date || "keepsake"}.png`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
