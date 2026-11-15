import { getDateTime } from "@/lib/calendar"
import { downloadBlob } from "@/lib/download"
import { getFoodLabel } from "@/lib/food-options"
import { formatTime } from "@/lib/format"
import { THEME_STYLES, type ThemeStyle } from "@/lib/templates"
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

export function randomQuote() {
  return LOVE_QUOTES[Math.floor(Math.random() * LOVE_QUOTES.length)]
}

/** Logical size (Instagram portrait); rendered at 2x for crisp phone screens. */
const W = 1080
const H = 1350
const SCALE = 2

function getThemePalette(themeId?: ThemeStyle) {
  const theme =
    themeId && THEME_STYLES[themeId]
      ? THEME_STYLES[themeId]
      : THEME_STYLES.midnight
  return {
    deep: theme.bgDeep,
    mid: theme.bgMid,
    mid2: theme.bgMid2,
    pink: theme.pink,
    pinkSoft: theme.pinkSoft,
    gold: theme.gold,
    lilac: theme.lilac,
    cream: theme.cream,
    muted: theme.mutedText,
  }
}

let C = getThemePalette("midnight")

type Ctx = CanvasRenderingContext2D

// ---------------------------------------------------------------- helpers

/** next/font exposes hashed family names through CSS variables; reuse them so the image matches the page. */
function fontFamily(varName: string, fallback: string) {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim()
  return value || fallback
}

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(w * SCALE)
  canvas.height = Math.round(h * SCALE)
  const ctx = canvas.getContext("2d")!
  ctx.scale(SCALE, SCALE)
  return { canvas, ctx }
}

function roundRect(
  ctx: Ctx,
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

function heartPath(ctx: Ctx, x: number, y: number, s: number) {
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

/** Four-point twinkle star. */
function sparkle(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  color: string,
  alpha: number
) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = s * 1.5
  ctx.beginPath()
  ctx.moveTo(x, y - s)
  ctx.quadraticCurveTo(x, y, x + s, y)
  ctx.quadraticCurveTo(x, y, x, y + s)
  ctx.quadraticCurveTo(x, y, x - s, y)
  ctx.quadraticCurveTo(x, y, x, y - s)
  ctx.fill()
  ctx.restore()
}

/** Rose petal: a soft teardrop with a gradient. */
function petal(
  ctx: Ctx,
  x: number,
  y: number,
  s: number,
  rot: number,
  alpha: number
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.globalAlpha = alpha
  const g = ctx.createLinearGradient(0, -s, 0, s)
  g.addColorStop(0, C.pinkSoft)
  g.addColorStop(1, C.pink)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(0, -s)
  ctx.bezierCurveTo(s * 0.9, -s * 0.6, s * 0.7, s * 0.7, 0, s)
  ctx.bezierCurveTo(-s * 0.7, s * 0.7, -s * 0.9, -s * 0.6, 0, -s)
  ctx.fill()
  ctx.restore()
}

function orb(
  ctx: Ctx,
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

function wrapLines(ctx: Ctx, text: string, maxWidth: number) {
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

function spaced(ctx: Ctx, px: number) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`
}

/** Shrinks the font until the text fits. */
function fitFont(
  ctx: Ctx,
  text: string,
  weight: string,
  family: string,
  size: number,
  maxWidth: number
) {
  ctx.font = `${weight} ${size}px ${family}`
  while (ctx.measureText(text).width > maxWidth && size > 18) {
    size -= 2
    ctx.font = `${weight} ${size}px ${family}`
  }
}

// ---------------------------------------------------------------- layers

function drawSky(ctx: Ctx) {
  const bg = ctx.createLinearGradient(0, 0, W * 0.3, H)
  bg.addColorStop(0, C.mid2)
  bg.addColorStop(0.5, C.mid)
  bg.addColorStop(1, C.deep)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  orb(ctx, 140, 110, 640, C.pink, 0.6)
  orb(ctx, W + 60, 520, 580, C.lilac, 0.42)
  orb(ctx, 260, H + 80, 640, C.gold, 0.36)
  orb(ctx, W - 120, H - 140, 380, C.pinkSoft, 0.38)
  orb(ctx, W / 2, 620, 420, C.pink, 0.18)

  // Stars
  for (let i = 0; i < 230; i++) {
    const x = Math.random() * W
    const y = Math.random() * H
    const r = Math.random() * 1.2 + 0.35
    const tint = Math.random()
    ctx.fillStyle = tint < 0.7 ? "#ffffff" : tint < 0.87 ? C.pinkSoft : C.gold
    ctx.globalAlpha = Math.random() * 0.5 + 0.3
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  // Bright twinkles
  for (const [x, y, s, c] of [
    [70, 150, 14, "#ffffff"],
    [1010, 120, 10, C.gold],
    [960, 640, 9, "#ffffff"],
    [50, 760, 11, C.pinkSoft],
    [1030, 1000, 13, "#ffffff"],
    [190, 1290, 9, C.gold],
    [870, 1300, 11, C.pinkSoft],
    [520, 60, 8, "#ffffff"],
  ] as const) {
    sparkle(ctx, x, y, s, c, 0.9)
  }

  // Falling petals & hearts around the edges
  for (const [x, y, s, r, a] of [
    [60, 470, 18, 0.6, 0.55],
    [1020, 330, 15, -0.4, 0.5],
    [990, 1130, 20, 1.2, 0.5],
    [95, 1080, 14, -0.9, 0.45],
    [300, 70, 12, 0.3, 0.4],
    [1045, 1250, 13, 2.1, 0.45],
  ] as const) {
    petal(ctx, x, y, s, r, a)
  }
  for (const [x, y, s, c, a] of [
    [150, 330, 15, C.gold, 0.45],
    [940, 230, 20, C.pinkSoft, 0.4],
    [1000, 860, 16, C.pink, 0.4],
    [40, 1220, 22, C.pinkSoft, 0.35],
  ] as const) {
    ctx.globalAlpha = a
    ctx.fillStyle = c
    heartPath(ctx, x, y, s)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function drawGrain(ctx: Ctx) {
  const size = 160
  const n = document.createElement("canvas")
  n.width = n.height = size
  const nctx = n.getContext("2d")!
  const img = nctx.createImageData(size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  nctx.putImageData(img, 0, 0)
  ctx.save()
  ctx.globalAlpha = 0.035
  ctx.globalCompositeOperation = "overlay"
  ctx.fillStyle = ctx.createPattern(n, "repeat")!
  ctx.fillRect(0, 0, W, H)
  ctx.restore()
}

// ---------------------------------------------------------------- render

export async function renderKeepsake(
  response: ResponseData,
  recipientName: string | null | undefined,
  quote: string,
  themeId?: ThemeStyle
): Promise<Blob> {
  C = getThemePalette(themeId || response.themeId)
  const display = fontFamily("--font-display", "Fredoka, sans-serif")
  const body = fontFamily("--font-body", "Outfit, sans-serif")
  await Promise.all([
    document.fonts.load(`700 96px ${display}`),
    document.fonts.load(`600 40px ${display}`),
    document.fonts.load(`500 30px ${body}`),
    document.fonts.load(`600 30px ${body}`),
  ]).catch(() => undefined)

  const when = getDateTime(response)
  const place = getFoodLabel(response.foodChoice)
  const time = formatTime(response.time)
  const daysToGo = when
    ? Math.round(
        (new Date(when).setHours(0, 0, 0, 0) -
          new Date().setHours(0, 0, 0, 0)) /
          86_400_000
      )
    : null

  // Sky on its own layer so the glass card can blur it
  const sky = makeCanvas(W, H)
  drawSky(sky.ctx)

  const { canvas, ctx } = makeCanvas(W, H)
  ctx.textBaseline = "alphabetic"
  ctx.drawImage(sky.canvas, 0, 0, W, H)

  // ---------- Frosted glass card ----------
  const cx = 80
  const cy = 190
  const cw = W - 160
  const ch = 1040
  const cr = 60

  ctx.save()
  ctx.shadowColor = "rgba(10,0,20,0.55)"
  ctx.shadowBlur = 90
  ctx.shadowOffsetY = 34
  roundRect(ctx, cx, cy, cw, ch, cr)
  ctx.fillStyle = "rgba(20,8,26,0.25)"
  ctx.fill()
  ctx.restore()

  ctx.save()
  roundRect(ctx, cx, cy, cw, ch, cr)
  ctx.clip()
  ctx.filter = "blur(30px) saturate(160%)"
  ctx.drawImage(sky.canvas, -40, -40, W + 80, H + 80)
  ctx.filter = "none"
  const glass = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch)
  glass.addColorStop(0, "rgba(255,255,255,0.2)")
  glass.addColorStop(0.5, "rgba(255,255,255,0.08)")
  glass.addColorStop(1, "rgba(255,255,255,0.05)")
  ctx.fillStyle = glass
  ctx.fillRect(cx, cy, cw, ch)
  // Soft inner glow under the badge
  const innerGlow = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, 520)
  innerGlow.addColorStop(0, "rgba(255,77,141,0.28)")
  innerGlow.addColorStop(1, "rgba(255,77,141,0)")
  ctx.fillStyle = innerGlow
  ctx.fillRect(cx, cy, cw, ch)
  ctx.restore()

  roundRect(ctx, cx, cy, cw, ch, cr)
  ctx.strokeStyle = "rgba(255,255,255,0.26)"
  ctx.lineWidth = 2
  ctx.stroke()
  const hl = ctx.createLinearGradient(cx + 70, 0, cx + cw - 70, 0)
  hl.addColorStop(0, "rgba(255,255,255,0)")
  hl.addColorStop(0.5, "rgba(255,255,255,0.85)")
  hl.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = hl
  ctx.fillRect(cx + 70, cy - 1, cw - 140, 2)

  // ---------- Heart badge ----------
  const bx = W / 2
  const by = cy
  const br = 76
  ctx.save()
  ctx.shadowColor = C.pink
  ctx.shadowBlur = 60
  const badge = ctx.createLinearGradient(bx - br, by - br, bx + br, by + br)
  badge.addColorStop(0, C.pink)
  badge.addColorStop(0.55, C.pinkSoft)
  badge.addColorStop(1, C.gold)
  ctx.fillStyle = badge
  ctx.beginPath()
  ctx.arc(bx, by, br, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  // glossy top shine
  ctx.save()
  ctx.beginPath()
  ctx.arc(bx, by, br, 0, Math.PI * 2)
  ctx.clip()
  const shine = ctx.createLinearGradient(0, by - br, 0, by)
  shine.addColorStop(0, "rgba(255,255,255,0.45)")
  shine.addColorStop(1, "rgba(255,255,255,0)")
  ctx.fillStyle = shine
  ctx.fillRect(bx - br, by - br, br * 2, br)
  ctx.restore()
  ctx.strokeStyle = "rgba(255,255,255,0.55)"
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(bx, by, br, 0, Math.PI * 2)
  ctx.stroke()
  ctx.save()
  ctx.shadowColor = "rgba(160,0,60,0.45)"
  ctx.shadowBlur = 12
  ctx.shadowOffsetY = 4
  ctx.fillStyle = "#ffffff"
  heartPath(ctx, bx, by - 8, 34)
  ctx.fill()
  ctx.restore()
  sparkle(ctx, bx + br - 6, by - br + 10, 12, "#ffffff", 0.95)

  // ---------- "Date confirmed" pill ----------
  ctx.textAlign = "center"
  ctx.font = `600 22px ${body}`
  spaced(ctx, 7)
  const pillText = "DATE CONFIRMED"
  const pw = ctx.measureText(pillText).width + 76
  const py = cy + 128
  roundRect(ctx, W / 2 - pw / 2, py, pw, 50, 25)
  ctx.fillStyle = "rgba(255,255,255,0.1)"
  ctx.fill()
  ctx.strokeStyle = "rgba(255,255,255,0.22)"
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.fillStyle = C.pinkSoft
  ctx.fillText(pillText, W / 2 + 4, py + 33)
  spaced(ctx, 0)

  // ---------- Headline ----------
  const headY = py + 170
  ctx.font = `700 110px ${display}`
  const headW = ctx.measureText("It's a date!").width
  const headGrad = ctx.createLinearGradient(
    W / 2 - headW / 2,
    0,
    W / 2 + headW / 2,
    0
  )
  headGrad.addColorStop(0, C.cream)
  headGrad.addColorStop(0.55, C.pinkSoft)
  headGrad.addColorStop(1, C.gold)
  ctx.save()
  ctx.shadowColor = "rgba(255,77,141,0.6)"
  ctx.shadowBlur = 36
  ctx.fillStyle = headGrad
  ctx.fillText("It's a date!", W / 2, headY)
  ctx.restore()

  const subtitle = recipientName
    ? `Can't wait to see you, ${recipientName}`
    : "Can't wait to see you"
  ctx.fillStyle = C.muted
  fitFont(ctx, subtitle, "500", body, 34, cw - 120)
  ctx.fillText(subtitle, W / 2, headY + 62)

  // ---------- Ticket (own layer so notches can be punched out) ----------
  const tx = cx + 60
  const ty = headY + 110
  const tw = cw - 120
  const th = 360
  const stripH = 64
  const perfY = th - 74
  const ticket = makeCanvas(tw, th)
  const t = ticket.ctx
  t.textBaseline = "alphabetic"

  roundRect(t, 0, 0, tw, th, 34)
  t.fillStyle = "rgba(255,255,255,0.1)"
  t.fill()
  t.save()
  roundRect(t, 0, 0, tw, th, 34)
  t.clip()
  const strip = t.createLinearGradient(0, 0, tw, 0)
  strip.addColorStop(0, "rgba(255,77,141,0.45)")
  strip.addColorStop(0.5, "rgba(255,158,199,0.25)")
  strip.addColorStop(1, "rgba(255,203,164,0.35)")
  t.fillStyle = strip
  t.fillRect(0, 0, tw, stripH)
  t.restore()
  roundRect(t, 1, 1, tw - 2, th - 2, 33)
  t.strokeStyle = "rgba(255,255,255,0.24)"
  t.lineWidth = 2
  t.stroke()

  // strip text
  t.font = `600 20px ${body}`
  spaced(t, 6)
  t.fillStyle = C.gold
  t.textAlign = "left"
  t.fillText("ADMIT TWO", 74, 40)
  heartPath(t, 50, 30, 10)
  t.fill()
  t.textAlign = "right"
  t.globalAlpha = 0.75
  t.fillText(`#LOVE-${response.date.replace(/-/g, "").slice(2)}`, tw - 36, 40)
  t.globalAlpha = 1
  spaced(t, 0)

  // calendar block
  const calX = 40
  const calY = stripH + 30
  const calW = 170
  const calH = 182
  t.save()
  t.shadowColor = "rgba(10,0,20,0.35)"
  t.shadowBlur = 20
  t.shadowOffsetY = 8
  roundRect(t, calX, calY, calW, calH, 28)
  t.fillStyle = "rgba(255,255,255,0.14)"
  t.fill()
  t.restore()
  t.save()
  roundRect(t, calX, calY, calW, calH, 28)
  t.clip()
  const calStrip = t.createLinearGradient(calX, 0, calX + calW, 0)
  calStrip.addColorStop(0, C.pink)
  calStrip.addColorStop(1, C.pinkSoft)
  t.fillStyle = calStrip
  t.fillRect(calX, calY, calW, 46)
  t.restore()
  roundRect(t, calX, calY, calW, calH, 28)
  t.strokeStyle = "rgba(255,255,255,0.3)"
  t.lineWidth = 2
  t.stroke()
  t.textAlign = "center"
  t.fillStyle = "#ffffff"
  t.font = `700 22px ${body}`
  spaced(t, 6)
  t.fillText(
    when
      ? when.toLocaleDateString(undefined, { month: "short" }).toUpperCase()
      : "SOON",
    calX + calW / 2 + 3,
    calY + 32
  )
  spaced(t, 0)
  t.fillStyle = C.cream
  t.font = `700 84px ${display}`
  t.fillText(when ? String(when.getDate()) : "♥", calX + calW / 2, calY + 128)
  t.fillStyle = C.muted
  t.font = `600 20px ${body}`
  spaced(t, 5)
  t.fillText(
    when
      ? when.toLocaleDateString(undefined, { weekday: "short" }).toUpperCase()
      : "",
    calX + calW / 2 + 2,
    calY + 162
  )
  spaced(t, 0)

  // detail rows
  const rowX = calX + calW + 44
  const rowRight = tw - 40
  const rows: Array<[string, string, string]> = [
    ["TIME", time, C.gold],
    ["PLACE", place, C.lilac],
  ]
  rows.forEach(([label, value, color], i) => {
    const ry = calY + 52 + i * 92
    t.textAlign = "left"
    t.fillStyle = color
    t.beginPath()
    t.arc(rowX + 6, ry - 8, 6, 0, Math.PI * 2)
    t.fill()
    t.font = `600 21px ${body}`
    spaced(t, 5)
    t.fillStyle = C.muted
    t.fillText(label, rowX + 24, ry)
    spaced(t, 0)
    t.textAlign = "right"
    t.fillStyle = C.cream
    fitFont(t, value, "600", display, 42, rowRight - rowX - 150)
    t.fillText(value, rowRight, ry + 2)
    if (i === 0) {
      t.strokeStyle = "rgba(255,255,255,0.2)"
      t.setLineDash([8, 9])
      t.lineWidth = 2
      t.beginPath()
      t.moveTo(rowX, ry + 40)
      t.lineTo(rowRight, ry + 40)
      t.stroke()
      t.setLineDash([])
    }
  })

  // perforation + punched notches
  t.strokeStyle = "rgba(255,255,255,0.28)"
  t.setLineDash([10, 10])
  t.lineWidth = 2
  t.beginPath()
  t.moveTo(36, perfY)
  t.lineTo(tw - 36, perfY)
  t.stroke()
  t.setLineDash([])
  t.save()
  t.globalCompositeOperation = "destination-out"
  for (const nx of [0, tw]) {
    t.beginPath()
    t.arc(nx, perfY, 20, 0, Math.PI * 2)
    t.fill()
  }
  t.restore()
  t.strokeStyle = "rgba(255,255,255,0.24)"
  t.lineWidth = 2
  t.beginPath()
  t.arc(0, perfY, 20, -Math.PI / 2, Math.PI / 2)
  t.stroke()
  t.beginPath()
  t.arc(tw, perfY, 20, Math.PI / 2, (3 * Math.PI) / 2)
  t.stroke()

  // stub: countdown pill
  t.textAlign = "center"
  t.font = `600 20px ${body}`
  spaced(t, 6)
  const stubY = perfY + 46
  if (daysToGo !== null && daysToGo > 0) {
    const label = daysToGo === 1 ? "TOMORROW" : `${daysToGo} DAYS TO GO`
    const lw = t.measureText(label).width + 56
    roundRect(t, tw / 2 - lw / 2, stubY - 30, lw, 42, 21)
    const pill = t.createLinearGradient(tw / 2 - lw / 2, 0, tw / 2 + lw / 2, 0)
    pill.addColorStop(0, "rgba(255,77,141,0.55)")
    pill.addColorStop(1, "rgba(255,203,164,0.45)")
    t.fillStyle = pill
    t.fill()
    t.fillStyle = "#ffffff"
    t.fillText(label, tw / 2 + 3, stubY - 2)
  } else {
    t.fillStyle = C.muted
    t.fillText(
      daysToGo === 0 ? "TONIGHT'S THE NIGHT" : "VALID FOR ONE PERFECT EVENING",
      tw / 2 + 3,
      stubY - 2
    )
  }
  spaced(t, 0)

  ctx.drawImage(ticket.canvas, tx, ty, tw, th)

  // ---------- Quote ----------
  const qTop = ty + th + 28
  ctx.textAlign = "center"
  ctx.save()
  ctx.globalAlpha = 0.7
  ctx.fillStyle = C.pink
  ctx.font = `700 110px ${display}`
  ctx.fillText("“", W / 2, qTop + 78)
  ctx.restore()

  // Shrink the quote until it fits on two lines
  let quoteSize = 38
  let lines: string[]
  do {
    ctx.font = `italic 500 ${quoteSize}px ${display}`
    lines = wrapLines(ctx, quote, cw - 170)
    quoteSize -= 2
  } while (lines.length > 2 && quoteSize >= 26)
  lines = lines.slice(0, 2)
  const lineH = quoteSize + 16
  ctx.fillStyle = C.cream
  lines.forEach((line, i) => ctx.fillText(line, W / 2, qTop + 108 + i * lineH))

  // little divider of hearts under the quote
  const divY = qTop + 108 + lines.length * lineH + 2
  for (const [dx, s, a] of [
    [-34, 7, 0.5],
    [0, 10, 0.9],
    [34, 7, 0.5],
  ] as const) {
    ctx.globalAlpha = a
    ctx.fillStyle = C.pinkSoft
    heartPath(ctx, W / 2 + dx, divY, s)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  // ---------- Footer ----------
  ctx.fillStyle = C.muted
  ctx.globalAlpha = 0.8
  ctx.font = `500 22px ${body}`
  spaced(ctx, 7)
  ctx.textAlign = "right"
  ctx.fillText("MADE WITH", W / 2 - 30, H - 64)
  ctx.textAlign = "left"
  ctx.fillText("JUST FOR YOU", W / 2 + 32, H - 64)
  spaced(ctx, 0)
  ctx.globalAlpha = 1
  ctx.fillStyle = C.pink
  heartPath(ctx, W / 2, H - 80, 12)
  ctx.fill()

  drawGrain(ctx)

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
  quote: string = randomQuote(),
  themeId?: ThemeStyle
) {
  const blob = await renderKeepsake(
    response,
    recipientName,
    quote,
    themeId || response.themeId
  )
  downloadBlob(blob, `our-date-${response.date || "keepsake"}.png`)
}
