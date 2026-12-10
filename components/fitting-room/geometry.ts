import { BufferGeometry, Float32BufferAttribute } from "three"
import type { Body, SkirtFit, SkirtLength, Sleeve, TopFit, TopLength, TrouserFit, TrouserLength } from "@/lib/fitting-room"

/*
 * Procedural mannequins and garments. Every shape is a surface of revolution (a "lathe") around
 * the body's vertical axis, or around a limb's axis, so lengths and fits are just numbers and can
 * be animated. The torso and everything worn on it share one deform (depth, bust, seat), which
 * keeps the clothes sitting on the body whatever the settings.
 *
 * Units are metres; y is up, the figure stands on y = 0 and faces +z.
 */

type Profile = [number, number][]

/** Smooth curve through (x, y) points, sorted by x (Catmull-Rom). Clamps outside the range. */
function curve(points: Profile) {
  const p = [...points].sort((a, b) => a[0] - b[0])
  return (x: number) => {
    if (x <= p[0][0]) return p[0][1]
    if (x >= p[p.length - 1][0]) return p[p.length - 1][1]
    let i = 0
    while (x > p[i + 1][0]) i++
    const [x1, y1] = p[i]
    const [x2, y2] = p[i + 1]
    const y0 = (p[i - 1] ?? p[i])[1]
    const y3 = (p[i + 2] ?? p[i + 1])[1]
    const t = (x - x1) / (x2 - x1)
    const t2 = t * t
    const t3 = t2 * t
    return 0.5 * (2 * y1 + (-y0 + y2) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (-y0 + 3 * y1 - 3 * y2 + y3) * t3)
  }
}

const gauss = (x: number, mu: number, sigma: number) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/* ------------------------------------------------------------------ bodies */

export type Limb = { x: number; y: number; angle: number; length: number; radius: (t: number) => number }

export type BodyShape = {
  /** torso half-width by height, crotch to neck base */
  torso: (y: number) => number
  torsoRange: [number, number]
  /** front-to-back scale of the torso by height (shoulders are wide and shallow) */
  depth: (y: number) => number
  bust: { y: number; sigma: number; amount: number }
  seat: { y: number; sigma: number; amount: number }
  waistY: number
  hipY: number
  crotchY: number
  neck: { y0: number; y1: number; r: number }
  head: { y: number; r: [number, number, number] }
  /** arms hang from the shoulder joint, angled out (A-pose); legs from the hip joint */
  arm: Limb
  leg: Limb
  hand: [number, number, number]
  foot: [number, number, number]
}

const female: BodyShape = {
  torso: curve([
    [0.79, 0.05],
    [0.83, 0.14],
    [0.88, 0.172],
    [0.94, 0.182],
    [1.0, 0.163],
    [1.06, 0.133],
    [1.12, 0.137],
    [1.19, 0.148],
    [1.26, 0.152],
    [1.33, 0.157],
    [1.375, 0.163],
    [1.405, 0.156],
    [1.435, 0.136],
    [1.46, 0.105],
    [1.48, 0.072],
    [1.495, 0.052],
  ]),
  torsoRange: [0.79, 1.495],
  depth: curve([
    [0.8, 0.86],
    [0.94, 0.8],
    [1.06, 0.78],
    [1.24, 0.66],
    [1.38, 0.56],
    [1.45, 0.7],
    [1.495, 1],
  ]),
  bust: { y: 1.255, sigma: 0.05, amount: 0.05 },
  seat: { y: 0.9, sigma: 0.06, amount: 0.03 },
  waistY: 1.06,
  hipY: 0.94,
  crotchY: 0.81,
  neck: { y0: 1.46, y1: 1.565, r: 0.046 },
  head: { y: 1.628, r: [0.074, 0.098, 0.088] },
  arm: {
    x: 0.148,
    y: 1.385,
    angle: 0.2,
    length: 0.56,
    radius: curve([
      [0, 0.054],
      [0.12, 0.048],
      [0.45, 0.036],
      [0.62, 0.038],
      [1, 0.025],
    ]),
  },
  leg: {
    x: 0.088,
    y: 0.865,
    angle: -0.016,
    length: 0.78,
    radius: curve([
      [0, 0.096],
      [0.15, 0.087],
      [0.45, 0.058],
      [0.53, 0.051],
      [0.63, 0.057],
      [0.78, 0.047],
      [0.95, 0.032],
      [1, 0.031],
    ]),
  },
  hand: [0.027, 0.08, 0.042],
  foot: [0.042, 0.036, 0.115],
}

const male: BodyShape = {
  torso: curve([
    [0.83, 0.05],
    [0.87, 0.14],
    [0.92, 0.166],
    [0.97, 0.172],
    [1.03, 0.162],
    [1.09, 0.155],
    [1.16, 0.163],
    [1.24, 0.178],
    [1.32, 0.19],
    [1.38, 0.2],
    [1.42, 0.195],
    [1.46, 0.172],
    [1.49, 0.135],
    [1.515, 0.09],
    [1.53, 0.064],
  ]),
  torsoRange: [0.83, 1.53],
  depth: curve([
    [0.84, 0.86],
    [0.97, 0.76],
    [1.09, 0.76],
    [1.26, 0.7],
    [1.42, 0.55],
    [1.49, 0.7],
    [1.53, 1],
  ]),
  bust: { y: 1.31, sigma: 0.055, amount: 0.018 },
  seat: { y: 0.94, sigma: 0.06, amount: 0.018 },
  waistY: 1.09,
  hipY: 0.97,
  crotchY: 0.85,
  neck: { y0: 1.5, y1: 1.615, r: 0.055 },
  head: { y: 1.69, r: [0.08, 0.104, 0.094] },
  arm: {
    x: 0.176,
    y: 1.405,
    angle: 0.18,
    length: 0.6,
    radius: curve([
      [0, 0.064],
      [0.12, 0.057],
      [0.45, 0.043],
      [0.62, 0.045],
      [1, 0.03],
    ]),
  },
  leg: {
    x: 0.094,
    y: 0.905,
    angle: -0.014,
    length: 0.82,
    radius: curve([
      [0, 0.1],
      [0.15, 0.092],
      [0.45, 0.063],
      [0.53, 0.056],
      [0.63, 0.062],
      [0.78, 0.051],
      [0.95, 0.036],
      [1, 0.035],
    ]),
  },
  hand: [0.031, 0.09, 0.048],
  foot: [0.047, 0.04, 0.128],
}

export const shapes: Record<Body, BodyShape> = { female, male }

/* ------------------------------------------------------------ the builder */

type Row = { y: number; r: number }
type Point = { x: number; y: number; z: number }

const SEGMENTS = 72

/**
 * Surface of revolution through `rows` (top to bottom or bottom to top). `radial` scales the
 * radius around the circle (folds); `deform` moves each point afterwards (depth, bust, pose).
 * The seam is shared, so normals stay smooth all the way round.
 */
function revolve(rows: Row[], radial?: (theta: number, row: number) => number, deform?: (p: Point, theta: number, row: number) => void) {
  const positions: number[] = []
  const indices: number[] = []
  rows.forEach((row, j) => {
    for (let i = 0; i < SEGMENTS; i++) {
      const theta = (i / SEGMENTS) * Math.PI * 2
      const r = row.r * (radial ? radial(theta, j) : 1)
      // theta 0 faces the front (+z)
      const p = { x: r * Math.sin(theta), y: row.y, z: r * Math.cos(theta) }
      deform?.(p, theta, j)
      positions.push(p.x, p.y, p.z)
    }
  })
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < SEGMENTS; i++) {
      const a = j * SEGMENTS + i
      const b = j * SEGMENTS + ((i + 1) % SEGMENTS)
      const c = (j + 1) * SEGMENTS + i
      const d = (j + 1) * SEGMENTS + ((i + 1) % SEGMENTS)
      indices.push(a, c, b, b, c, d)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute("position", new Float32BufferAttribute(positions, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

const sample = (from: number, to: number, n: number) => Array.from({ length: n }, (_, k) => lerp(from, to, k / (n - 1)))

/**
 * The torso's deform: depth, plus the bust (forward) and seat (back). `hold` keeps a garment
 * hanging from the bust (and seat) instead of following the body back in beneath it.
 */
function torsoDeform(s: BodyShape, holdBust = 0, holdSeat = 0) {
  const bust = (y: number) => {
    const g = gauss(y, s.bust.y, s.bust.sigma)
    if (y >= s.bust.y || !holdBust) return g * s.bust.amount
    return Math.max(g, holdBust * Math.exp(-(s.bust.y - y) / 0.3)) * s.bust.amount
  }
  const seat = (y: number) => {
    const g = gauss(y, s.seat.y, s.seat.sigma)
    if (y >= s.seat.y || !holdSeat) return g * s.seat.amount
    return Math.max(g, holdSeat * Math.exp(-(s.seat.y - y) / 0.5)) * s.seat.amount
  }
  return (p: Point, theta: number) => {
    const c = Math.cos(theta)
    p.z *= s.depth(p.y)
    if (c > 0) p.z += bust(p.y) * c * c * (0.75 + 0.25 * Math.abs(Math.sin(theta * 2)))
    else p.z -= seat(p.y) * c * c
  }
}

/** Moves a part built along -y from the origin onto a limb: angled out, then placed at its joint. */
function placeOnLimb(limb: Limb, side: 1 | -1) {
  const a = limb.angle * side
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return (p: Point) => {
    const x = p.x * cos - p.y * sin
    const y = p.x * sin + p.y * cos
    p.x = x + limb.x * side
    p.y = y + limb.y
  }
}

/** A point along a limb (t = 0 at the joint, 1 at the end), in body space. */
export function limbPoint(limb: Limb, side: 1 | -1, t: number) {
  const p = { x: 0, y: -t * limb.length, z: 0 }
  placeOnLimb(limb, side)(p)
  return p
}

/** A tube along a limb from t0 to t1, with radius r(t) (and optional folds around it). */
function limbTube(limb: Limb, side: 1 | -1, t0: number, t1: number, r: (t: number) => number, rows = 40, radial?: (theta: number, row: number) => number) {
  const ts = sample(t0, t1, rows)
  const place = placeOnLimb(limb, side)
  return revolve(
    ts.map((t) => ({ y: -t * limb.length, r: r(t) })),
    radial,
    (p) => place(p),
  )
}

/** A sphere built like everything else, so a garment can include it in its parts. */
function ball(cx: number, cy: number, r: number) {
  const rows = sample(0, Math.PI, 18).map((phi) => ({ y: cy + Math.cos(phi) * r, r: Math.max(1e-5, Math.sin(phi) * r) }))
  return revolve(rows, undefined, (p) => void (p.x += cx))
}

/* -------------------------------------------------------------- mannequin */

export function mannequinParts(body: Body) {
  const s = shapes[body]
  const [y0, y1] = s.torsoRange
  const torso = revolve(
    sample(y0, y1, 90).map((y) => ({ y, r: s.torso(y) })),
    undefined,
    torsoDeform(s),
  )
  const neck = revolve(
    sample(s.neck.y0, s.neck.y1, 8).map((y) => ({ y, r: s.neck.r * (1 - (y - s.neck.y0) * 0.4) })),
  )
  const limbs = ([1, -1] as const).flatMap((side) => [
    limbTube(s.arm, side, 0, 1, s.arm.radius, 46),
    limbTube(s.leg, side, -0.04, 1, s.leg.radius, 56),
    // a rounded shoulder over the top of the arm
    ball(s.arm.x * side, s.arm.y, s.arm.radius(0) * 0.94),
  ])
  const wrist = (side: 1 | -1) => limbPoint(s.arm, side, 1 + s.hand[1] / s.arm.length * 0.85)
  const ankle = (side: 1 | -1) => limbPoint(s.leg, side, 1)
  return {
    meshes: [torso, neck, ...limbs],
    head: { position: [0, s.head.y, 0.004] as const, scale: s.head.r },
    hands: ([1, -1] as const).map((side) => ({ position: wrist(side), rotation: s.arm.angle * side, scale: s.hand })),
    feet: ([1, -1] as const).map((side) => {
      const a = ankle(side)
      return { position: { x: a.x, y: s.foot[1], z: s.foot[2] * 0.42 }, scale: s.foot }
    }),
  }
}

/* --------------------------------------------------------------- garments */

/** Numbers a garment is drawn from; options map to these and they animate between settings. */
export type TopParams = { hemY: number; ease: number; hang: number; sleeveEnd: number; sleeveEase: number; reveal: number }
export type SkirtParams = { hemY: number; ease: number; flare: number; folds: number; taper: number; reveal: number }
export type TrouserParams = { hemT: number; ease: number; straight: number; width: number; reveal: number }

export function topParams(body: Body, length: TopLength, fit: TopFit, sleeve: Sleeve): TopParams {
  const s = shapes[body]
  const hem = { crop: s.waistY + 0.08, waist: s.waistY - 0.035, hip: s.hipY - 0.07, tunic: s.crotchY - 0.1 }[length]
  const ease = { fitted: 0.007, regular: 0.016, relaxed: 0.032 }[fit]
  const hang = { fitted: 0, regular: 0.55, relaxed: 1 }[fit]
  // "none" leaves a sliver inside the shoulder, out of sight
  const sleeveEnd = { none: 0.035, short: 0.24, elbow: 0.48, long: 0.97 }[sleeve]
  const sleeveEase = { fitted: 0.006, regular: 0.013, relaxed: 0.026 }[fit]
  return { hemY: hem, ease, hang, sleeveEnd, sleeveEase, reveal: 1 }
}

export function skirtParams(body: Body, length: SkirtLength, fit: SkirtFit): SkirtParams {
  const s = shapes[body]
  const hem = { mini: s.crotchY - 0.12, knee: 0.5, midi: 0.31, maxi: 0.07 }[length]
  return {
    hemY: hem,
    ease: 0.012,
    flare: { pencil: 0, "a-line": 0.3, flared: 0.62 }[fit],
    folds: { pencil: 0, "a-line": 0.022, flared: 0.07 }[fit],
    taper: fit === "pencil" ? 0.09 : 0,
    reveal: 1,
  }
}

export function trouserParams(length: TrouserLength, fit: TrouserFit): TrouserParams {
  return {
    hemT: { shorts: 0.4, cropped: 0.86, full: 0.985 }[length],
    ease: { slim: 0.009, regular: 0.016, wide: 0.024 }[fit],
    straight: { slim: 0, regular: 0.55, wide: 1 }[fit],
    width: { slim: 0, regular: 0.008, wide: 0.034 }[fit],
    reveal: 1,
  }
}

/** Running maximum from the top of `rows` down, so cloth hangs over the widest point above. */
function hangFrom(rows: Row[], from: number, amount: number) {
  let max = 0
  return rows.map((row) => {
    if (row.y <= from) max = Math.max(max, row.r)
    return row.y > from ? row : { y: row.y, r: lerp(row.r, Math.max(row.r, max), amount) }
  })
}

export function topGeometry(body: Body, p: TopParams) {
  const s = shapes[body]
  const top = s.torsoRange[1] - 0.006
  // `reveal` unrolls the top downwards from the shoulders
  const hem = lerp(top - 0.01, p.hemY, p.reveal)
  // top to bottom, so `hangFrom` can carry the widest point down
  const rows = sample(top, hem, 70).map((y) => {
    const collar = clamp01((y - (top - 0.03)) / 0.03) * 0.01
    return { y, r: s.torso(Math.max(y, s.torsoRange[0] + 0.03)) + p.ease + collar }
  })
  const hung = hangFrom(rows, s.bust.y, p.hang)
  // relaxed tops ease out a little more at the hem
  const flared = hung.map((row) => ({ y: row.y, r: row.r + (p.hang * 0.012 * clamp01((s.waistY - row.y) / 0.25)) }))
  const torso = revolve(flared, undefined, torsoDeform(s, p.hang, p.hang))

  // sleeves: a tube down the arm and a rounded head over the shoulder; sleeveless shrinks both away
  const end = p.sleeveEnd * p.reveal
  const present = clamp01((end - 0.035) / 0.08)
  const sleeves = ([1, -1] as const).flatMap((side) => [
    limbTube(s.arm, side, 0, Math.max(0.04, end), (t) => (s.arm.radius(t) + p.sleeveEase) * present + 1e-4, 30),
    ball(s.arm.x * side, s.arm.y, (s.arm.radius(0) * 0.94 + p.sleeveEase) * present + 1e-4),
  ])
  return [torso, ...sleeves]
}

export function skirtGeometry(body: Body, p: SkirtParams) {
  const s = shapes[body]
  const waist = s.waistY + 0.012
  const hem = lerp(waist - 0.01, p.hemY, p.reveal)
  const rows = sample(waist, hem, 80).map((y) => ({ y, r: s.torso(Math.max(y, s.torsoRange[0] + 0.04)) + p.ease }))
  // over the hips, then out (or in, for a pencil) below them; never inside the legs
  let hipR = 0
  const shaped = rows.map((row) => {
    if (row.y >= s.hipY) {
      hipR = Math.max(hipR, row.r)
      return row
    }
    hipR = Math.max(hipR, row.r)
    const d = s.hipY - row.y
    const legT = clamp01((s.leg.y - row.y) / s.leg.length)
    const legClear = Math.abs(limbPoint(s.leg, 1, legT).x) + s.leg.radius(legT) + 0.016
    return { y: row.y, r: Math.max(hipR + p.flare * d - p.taper * d, legClear) }
  })
  const depth = torsoDeform(s, 0, 1)
  const hipDepth = s.depth(s.hipY)
  return [
    revolve(
      shaped,
      // folds grow towards the hem
      (theta, j) => {
        const d = Math.max(0, s.hipY - shaped[j].y)
        return 1 + p.folds * clamp01(d / 0.35) * Math.sin(theta * 9 + 0.6)
      },
      (pt, theta, j) => {
        // a flared skirt rounds out: it no longer follows the body's depth
        const row = shaped[j]
        if (row.y < s.hipY) {
          const round = clamp01((row.r - hipR * 0.98) / 0.12)
          const scale = lerp(hipDepth, 1, round)
          const seat = s.seat.amount * Math.max(0, -Math.cos(theta)) ** 2
          pt.z = pt.z * scale - (Math.cos(theta) < 0 ? seat : 0)
        } else depth(pt, theta)
      },
    ),
  ]
}

export function trouserGeometry(body: Body, p: TrouserParams) {
  const s = shapes[body]
  const waist = s.waistY + 0.012
  // seat and hips, down to just below the crotch
  const pelvisRows = sample(waist, s.crotchY - 0.01, 40).map((y) => ({ y, r: s.torso(Math.max(y, s.torsoRange[0] + 0.035)) + p.ease }))
  const pelvis = revolve(hangFrom(pelvisRows, s.hipY, 1), undefined, torsoDeform(s, 0, 1))
  const end = lerp(0.1, p.hemT, p.reveal)
  const thigh = s.leg.radius(0.12)
  const legs = ([1, -1] as const).map((side) =>
    limbTube(
      s.leg,
      side,
      -0.05,
      end,
      (t) => {
        const body = s.leg.radius(Math.max(0, t)) + p.ease
        // straighter legs hold the thigh's width down to the hem
        const straight = lerp(thigh * 0.92, thigh * 0.78, clamp01((t - 0.15) / 0.85)) + p.width * clamp01((t - 0.2) / 0.8)
        return Math.max(body, lerp(body, straight, p.straight))
      },
      48,
    ),
  )
  return [pelvis, ...legs]
}
