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
const smooth = (t: number) => {
  const c = clamp01(t)
  return c * c * (3 - 2 * c)
}
/** 1 between a and b, easing to 0 over `soft` at each end */
const band = (v: number, a: number, b: number, soft: number) => clamp01((v - a) / soft + 0.5) * clamp01((b - v) / soft + 0.5)

/* ------------------------------------------------------------------ bodies */

export type Limb = {
  x: number
  y: number
  angle: number
  length: number
  radius: (t: number) => number
  /** a soft bend forwards (the elbow), centred at `at` along the limb */
  bend?: { at: number; angle: number; width: number }
}

/** Two lobes either side of the middle (bust or chest in front, seat behind). */
type Lobes = {
  x: number
  y: number
  sx: number
  up: number
  down: number
  amount: number
}

export type BodyShape = {
  /** torso half-width by height, crotch to neck base */
  torso: (y: number) => number
  torsoRange: [number, number]
  /** front-to-back scale of the torso by height (shoulders are wide and shallow) */
  depth: (y: number) => number
  bust: Lobes
  seat: Lobes
  /** the fine modelling, carved into the bare figure only (clothes pass over it) */
  sculpt: Body
  waistY: number
  hipY: number
  crotchY: number
  neck: { y0: number; y1: number; r: number }
  head: { y: number; r: [number, number, number] }
  /** arms hang from the shoulder joint, angled out (A-pose); legs from the hip joint */
  arm: Limb
  leg: Limb
  /** hand size, relative to the female hand */
  hand: number
  foot: [number, number, number]
}

const female: BodyShape = {
  torso: curve([
    [0.79, 0.05],
    [0.82, 0.15],
    [0.86, 0.176],
    [0.91, 0.184],
    [0.96, 0.18],
    [1.0, 0.163],
    [1.06, 0.133],
    [1.12, 0.137],
    [1.19, 0.148],
    [1.26, 0.152],
    [1.33, 0.157],
    [1.375, 0.164],
    [1.405, 0.16],
    [1.435, 0.143],
    [1.46, 0.112],
    [1.48, 0.074],
    [1.495, 0.04],
  ]),
  torsoRange: [0.79, 1.495],
  depth: curve([
    [0.8, 0.6],
    [0.87, 0.62],
    [0.95, 0.66],
    [1.06, 0.74],
    [1.24, 0.66],
    [1.38, 0.56],
    [1.45, 0.7],
    [1.495, 1],
  ]),
  bust: { x: 0.068, y: 1.25, sx: 0.046, up: 0.07, down: 0.034, amount: 0.05 },
  seat: { x: 0.064, y: 0.915, sx: 0.062, up: 0.075, down: 0.05, amount: 0.03 },
  sculpt: "female",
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
      [0.1, 0.05],
      [0.3, 0.041],
      [0.46, 0.034],
      [0.6, 0.037],
      [0.85, 0.029],
      [1, 0.025],
    ]),
    bend: { at: 0.47, angle: 0.2, width: 0.16 },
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
  hand: 1,
  foot: [0.041, 0.04, 0.115],
}

const male: BodyShape = {
  torso: curve([
    [0.83, 0.05],
    [0.86, 0.15],
    [0.9, 0.174],
    [0.95, 0.176],
    [1.01, 0.163],
    [1.09, 0.157],
    [1.16, 0.165],
    [1.24, 0.184],
    [1.32, 0.198],
    [1.38, 0.21],
    [1.42, 0.206],
    [1.46, 0.18],
    [1.49, 0.14],
    [1.515, 0.09],
    [1.53, 0.05],
  ]),
  torsoRange: [0.83, 1.53],
  depth: curve([
    [0.84, 0.62],
    [0.9, 0.64],
    [0.97, 0.7],
    [1.09, 0.76],
    [1.26, 0.7],
    [1.42, 0.55],
    [1.49, 0.7],
    [1.53, 1],
  ]),
  bust: { x: 0.084, y: 1.335, sx: 0.058, up: 0.085, down: 0.032, amount: 0.022 },
  seat: { x: 0.066, y: 0.94, sx: 0.06, up: 0.07, down: 0.045, amount: 0.024 },
  sculpt: "male",
  waistY: 1.09,
  hipY: 0.97,
  crotchY: 0.85,
  neck: { y0: 1.5, y1: 1.615, r: 0.062 },
  head: { y: 1.69, r: [0.08, 0.104, 0.094] },
  arm: {
    x: 0.182,
    y: 1.41,
    angle: 0.18,
    length: 0.6,
    // shoulder, biceps, elbow, forearm, wrist
    radius: curve([
      [0, 0.065],
      [0.08, 0.064],
      [0.2, 0.054],
      [0.32, 0.051],
      [0.46, 0.041],
      [0.58, 0.047],
      [0.78, 0.037],
      [1, 0.03],
    ]),
    bend: { at: 0.46, angle: 0.15, width: 0.16 },
  },
  leg: {
    x: 0.089,
    y: 0.905,
    angle: -0.014,
    length: 0.82,
    radius: curve([
      [0, 0.096],
      [0.15, 0.09],
      [0.45, 0.063],
      [0.53, 0.056],
      [0.63, 0.062],
      [0.78, 0.051],
      [0.95, 0.036],
      [1, 0.035],
    ]),
  },
  hand: 1.13,
  foot: [0.046, 0.044, 0.128],
}

export const shapes: Record<Body, BodyShape> = { female, male }

/* ------------------------------------------------------------ the builder */

type Row = { y: number; r: number }
type Point = { x: number; y: number; z: number }
type Vec = [number, number, number]

const SEGMENTS = 72
/** the rounded top of the arm, relative to the arm's radius there */
const SHOULDER = 1

/**
 * Surface of revolution through `rows`, listed top to bottom (so the faces point outwards).
 * `radial` scales the radius around the circle (folds); `deform` moves each point afterwards
 * (depth, bust, pose). The seam is shared, so normals stay smooth all the way round. `flip`
 * turns the faces round, for a part that has been mirrored.
 */
function revolve(
  rows: Row[],
  radial?: (theta: number, row: number) => number,
  deform?: (p: Point, theta: number, row: number) => void,
  segments = SEGMENTS,
  flip = false,
) {
  const positions: number[] = []
  const indices: number[] = []
  rows.forEach((row, j) => {
    for (let i = 0; i < segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      const r = row.r * (radial ? radial(theta, j) : 1)
      // theta 0 faces the front (+z)
      const p = { x: r * Math.sin(theta), y: row.y, z: r * Math.cos(theta) }
      deform?.(p, theta, j)
      positions.push(p.x, p.y, p.z)
    }
  })
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < segments; i++) {
      const a = j * segments + i
      const b = j * segments + ((i + 1) % segments)
      const c = (j + 1) * segments + i
      const d = (j + 1) * segments + ((i + 1) % segments)
      if (flip) indices.push(a, b, c, b, d, c)
      else indices.push(a, c, b, b, c, d)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute("position", new Float32BufferAttribute(positions, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

const sample = (from: number, to: number, n: number) => Array.from({ length: n }, (_, k) => lerp(from, to, k / (n - 1)))

/** Bust or seat height at y; below the centre, `hold` keeps cloth hanging from it instead of following the body in. */
function lobeHeight(l: Lobes, y: number, hold: number, fall: number) {
  if (y >= l.y) return gauss(y, l.y, l.up)
  const g = gauss(y, l.y, l.down)
  return hold ? Math.max(g, hold * Math.exp(-(l.y - y) / fall)) : g
}

/** Across the body: two lobes; `bridge` spans the hollow between them, as cloth does. */
function lobeWidth(l: Lobes, x: number, bridge: boolean) {
  const d = Math.abs(x) - l.x
  return bridge && d < 0 ? 1 : gauss(d, 0, l.sx)
}

/** Distance from (px, py) to the segment a-b. */
function segmentDistance(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax
  const dy = by - ay
  const t = clamp01(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))
  return Math.hypot(px - ax - dx * t, py - ay - dy * t)
}

/** The lines carved into the bare figure (front and back), in metres deep. */
function carving(s: BodyShape, x: number, y: number) {
  const ax = Math.abs(x)
  let front = 0
  let back = 0
  // the spine, and the cleft of the seat
  back += band(y, s.waistY - 0.06, s.torsoRange[1] - 0.09, 0.07) * gauss(x, 0, 0.011) * 0.0045
  back += band(y, s.crotchY - 0.02, s.seat.y + 0.07, 0.04) * gauss(x, 0, 0.007) * 0.009
  // the navel
  front += gauss(x, 0, 0.006) * gauss(y, s.waistY - 0.03, 0.007) * 0.006
  if (s.sculpt === "male") {
    // down the middle, across the abdomen in three rows, and the V over the hips
    front += band(y, s.waistY - 0.07, s.bust.y - 0.05, 0.03) * gauss(x, 0, 0.007) * 0.0045
    for (const row of [0.085, 0.15, 0.215]) front += gauss(y, s.bust.y - row, 0.0065) * clamp01((0.07 - ax) / 0.016) * 0.0032
    front += gauss(segmentDistance(ax, y, 0.108, s.waistY - 0.02, 0.036, s.crotchY + 0.06), 0, 0.007) * 0.0042
    // between the pecs
    front += band(y, s.bust.y - 0.03, s.bust.y + 0.08, 0.04) * gauss(x, 0, 0.01) * 0.003
  } else {
    front += band(y, s.waistY - 0.05, s.bust.y - 0.07, 0.04) * gauss(x, 0, 0.01) * 0.0015
  }
  return { front, back }
}

/**
 * The torso's deform: depth, plus the bust or chest (forward) and seat (back). `hold` keeps a
 * garment hanging from the bust (and seat) instead of following the body back in beneath it.
 * Clothes span the hollows between the lobes; only the bare figure (`bare`) is carved.
 */
function torsoDeform(s: BodyShape, holdBust = 0, holdSeat = 0, bare = false) {
  return (p: Point, theta: number) => {
    const c = Math.cos(theta)
    const front = smooth(c * 1.8)
    const behind = smooth(-c * 1.8)
    p.z *= s.depth(p.y)
    if (c > 0) p.z += s.bust.amount * lobeHeight(s.bust, p.y, holdBust, 0.3) * lobeWidth(s.bust, p.x, !bare) * front
    else p.z -= s.seat.amount * lobeHeight(s.seat, p.y, holdSeat, 0.5) * lobeWidth(s.seat, p.x, !bare) * behind
    if (bare) {
      const cut = carving(s, p.x, p.y)
      p.z += cut.back * behind - cut.front * front
    }
  }
}

type Frame = { c: Point; n: Vec; t: Vec; b: Vec }

/**
 * Where a limb is at t (0 at the joint, 1 at the end): its centre, and three directions. `n`
 * points out to the side (as +x does on the right), `t` along the limb and `b` to its front.
 * Arms hang angled out (A-pose) and bend forwards a little at the elbow.
 */
function limbFrames(limb: Limb, side: 1 | -1) {
  const a = limb.angle * side
  const down: Vec = [Math.sin(a), -Math.cos(a), 0]
  const n: Vec = [Math.cos(a), Math.sin(a), 0]
  const bend = limb.bend
  const phi = (t: number) => (bend ? bend.angle * smooth((t - bend.at) / bend.width + 0.5) : 0)
  return (t: number): Frame => {
    // integrate the direction along the limb
    let along = t
    let forward = 0
    if (bend) {
      along = 0
      const steps = 40
      const h = t / steps
      for (let k = 0; k < steps; k++) {
        const f = phi((k + 0.5) * h)
        along += Math.cos(f) * h
        forward += Math.sin(f) * h
      }
    }
    const f = phi(t)
    const cos = Math.cos(f)
    const sin = Math.sin(f)
    const L = limb.length
    return {
      c: {
        x: limb.x * side + down[0] * along * L,
        y: limb.y + down[1] * along * L,
        z: forward * L,
      },
      n,
      t: [down[0] * cos, down[1] * cos, sin],
      b: [-down[0] * sin, -down[1] * sin, cos],
    }
  }
}

/** Moves a local point (x across, y along, z to the front) into a limb's frame. */
function toFrame(f: Frame, p: Point, x: number, y: number, z: number) {
  p.x = f.c.x + x * f.n[0] + y * f.t[0] + z * f.b[0]
  p.y = f.c.y + x * f.n[1] + y * f.t[1] + z * f.b[1]
  p.z = f.c.z + x * f.n[2] + y * f.t[2] + z * f.b[2]
}

/** A point along a limb (t = 0 at the joint, 1 at the end), in body space. */
export function limbPoint(limb: Limb, side: 1 | -1, t: number) {
  return limbFrames(limb, side)(t).c
}

/** A tube along a limb from t0 to t1, with radius r(t) (and optional folds around it). */
function limbTube(limb: Limb, side: 1 | -1, t0: number, t1: number, r: (t: number) => number, rows = 40, radial?: (theta: number, row: number) => number) {
  const ts = sample(t0, t1, rows)
  const frame = limbFrames(limb, side)
  const frames = ts.map(frame)
  return revolve(
    ts.map((t) => ({ y: 0, r: r(t) })),
    radial,
    (p, _theta, j) => toFrame(frames[j], p, p.x, 0, p.z),
  )
}

/** A sphere built like everything else, so a garment can include it in its parts. */
function ball(cx: number, cy: number, r: number, cz = 0) {
  const rows = sample(0, Math.PI, 18).map((phi) => ({
    y: cy + Math.cos(phi) * r,
    r: Math.max(1e-5, Math.sin(phi) * r),
  }))
  return revolve(rows, undefined, (p) => {
    p.x += cx
    p.z += cz
  })
}

/** A unit sphere stretched to `radii`, then moved by `place`. */
function ellipsoid(radii: Vec, place: (p: Point) => void, segments = 32, flip = false) {
  const rows = sample(0, Math.PI, Math.round(segments / 2) + 2).map((phi) => ({
    y: Math.cos(phi),
    r: Math.max(1e-5, Math.sin(phi)),
  }))
  return revolve(
    rows,
    undefined,
    (p) => {
      p.x *= radii[0]
      p.y *= radii[1]
      p.z *= radii[2]
      place(p)
    },
    segments,
    flip,
  )
}

/** Turns p by `across` (its lower end inwards) and `forward` (its lower end forwards), about the origin. */
function tilt(p: Point, across: number, forward: number) {
  const x = p.x * Math.cos(across) + p.y * Math.sin(across)
  const y = -p.x * Math.sin(across) + p.y * Math.cos(across)
  p.x = x
  p.y = y * Math.cos(forward) + p.z * Math.sin(forward)
  p.z = -y * Math.sin(forward) + p.z * Math.cos(forward)
}

/* -------------------------------------------------------------- mannequin */

/**
 * The display figure: a sculpted torso, egg head, arms with a soft bend and relaxed hands,
 * and feet turned out a little. Built once per body; the clothes are drawn over it.
 */
export function mannequinParts(body: Body) {
  const s = shapes[body]
  const [y0, y1] = s.torsoRange
  // fine enough to hold the carving
  const torso = revolve(
    sample(y1, y0, 220).map((y) => ({ y, r: s.torso(y) })),
    undefined,
    torsoDeform(s, 0, 0, true),
    192,
  )

  // the neck leans forward a little, carrying the head with it
  const lean = 0.12
  // it flares where it meets the shoulders, so the two run together
  const neckTop = y1 + 0.015
  const neck = revolve(
    sample(s.neck.y1, s.neck.y0, 16).map((y) => ({ y, r: s.neck.r * (1 - (y - s.neck.y0) * 0.4) + 0.028 * smooth((neckTop - y) / 0.045) })),
    undefined,
    (p) => void (p.z += (p.y - s.neck.y0) * lean),
    48,
  )

  // an egg: fuller at the crown and the back of the skull, narrowing to the chin, which tips forward
  const [hx, hy, hz] = s.head.r
  const headZ = (s.head.y - s.neck.y0) * lean
  const head = revolve(
    sample(0, Math.PI, 40).map((phi) => {
      const u = Math.cos(phi)
      return { y: u, r: Math.max(1e-5, Math.sin(phi) * (1 + 0.09 * u)) }
    }),
    undefined,
    (p) => {
      p.x *= hx
      p.y *= hy
      p.z *= hz * (1 + 0.07 * smooth(-p.z / 0.6))
      tilt(p, 0, 0.12)
      p.y += s.head.y
      p.z += headZ
    },
    64,
  )

  const limbs = ([1, -1] as const).flatMap((side) => [
    limbTube(s.arm, side, 0, 1, s.arm.radius, 56),
    limbTube(s.leg, side, -0.16, 1, (t) => s.leg.radius(t) * (t < 0 ? 1 - 0.45 * (t / -0.16) ** 2 : 1), 64),
    // a rounded shoulder over the top of the arm, a closed wrist and ankle
    ball(limbPoint(s.arm, side, 1).x, limbPoint(s.arm, side, 1).y, s.arm.radius(1), limbPoint(s.arm, side, 1).z),
    ball(s.arm.x * side, s.arm.y, s.arm.radius(0) * SHOULDER),
    ball(limbPoint(s.leg, side, 1).x, limbPoint(s.leg, side, 1).y, s.leg.radius(1)),
  ])

  // relaxed hands, palms to the thighs: palm, fingers curling in, and the thumb in front
  const hands = ([1, -1] as const).flatMap((side) => {
    const wrist = limbFrames(s.arm, side)(1)
    const k = s.hand
    // built as the right hand: x outwards, y down the hand, z to the front. The arm's frame runs
    // down its length, which mirrors a part; the left hand is mirrored back, so only the right's
    // faces need turning.
    const part = (radii: Vec, at: Vec, across: number, forward: number) =>
      ellipsoid(
        [radii[0] * k, radii[1] * k, radii[2] * k],
        (p) => {
          // y runs downwards here, so the tilts are the other way round
          tilt(p, -across, -forward)
          toFrame(wrist, p, side * (p.x + at[0] * k), p.y + at[1] * k, p.z + at[2] * k)
        },
        28,
        side === 1,
      )
    return [
      part([0.016, 0.046, 0.034], [0, 0.04, 0.002], 0.04, 0),
      part([0.0128, 0.042, 0.029], [-0.007, 0.1, -0.002], 0.26, -0.05),
      part([0.0105, 0.03, 0.0115], [-0.012, 0.052, 0.03], 0.22, 0.38),
    ]
  })

  // feet with a flat sole, a higher instep and narrower toes, turned out slightly
  const feet = ([1, -1] as const).map((side) => {
    const ankle = limbPoint(s.leg, side, 1)
    const [fx, fy, fz] = s.foot
    const yaw = 0.09 * side
    return ellipsoid(
      [1, 1, 1],
      (p) => {
        const along = p.z
        const x = p.x * fx * (1 - 0.28 * smooth(along) ** 2 - 0.12 * smooth(-along))
        const y = p.y * fy * (p.y < 0 ? 0.5 : 1 - 0.45 * smooth(along))
        const z = along * fz
        p.x = ankle.x + x * Math.cos(yaw) + z * Math.sin(yaw)
        p.z = fz * 0.45 - x * Math.sin(yaw) + z * Math.cos(yaw)
        p.y = Math.max(0.001, fy * 0.5 + y)
      },
      40,
    )
  })

  return [torso, neck, head, ...limbs, ...hands, ...feet]
}

/* --------------------------------------------------------------- garments */

/** Numbers a garment is drawn from; options map to these and they animate between settings. */
export type TopParams = {
  hemY: number
  ease: number
  hang: number
  sleeveEnd: number
  sleeveEase: number
  reveal: number
}
export type SkirtParams = {
  hemY: number
  ease: number
  flare: number
  folds: number
  taper: number
  reveal: number
}
export type TrouserParams = {
  hemT: number
  ease: number
  straight: number
  width: number
  reveal: number
}

export function topParams(body: Body, length: TopLength, fit: TopFit, sleeve: Sleeve): TopParams {
  const s = shapes[body]
  const hem = {
    crop: s.waistY + 0.08,
    waist: s.waistY - 0.035,
    hip: s.hipY - 0.07,
    tunic: s.crotchY - 0.1,
  }[length]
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
    return {
      y,
      r: s.torso(Math.max(y, s.torsoRange[0] + 0.03)) + p.ease + collar,
    }
  })
  const hung = hangFrom(rows, s.bust.y, p.hang)
  // relaxed tops ease out a little more at the hem
  const flared = hung.map((row) => ({
    y: row.y,
    r: row.r + p.hang * 0.012 * clamp01((s.waistY - row.y) / 0.25),
  }))
  const torso = revolve(flared, undefined, torsoDeform(s, p.hang, p.hang))

  // sleeves: a tube down the arm and a rounded head over the shoulder; sleeveless shrinks both away
  const end = p.sleeveEnd * p.reveal
  const present = clamp01((end - 0.035) / 0.08)
  const sleeves = ([1, -1] as const).flatMap((side) => [
    limbTube(s.arm, side, 0, Math.max(0.04, end), (t) => (s.arm.radius(t) + p.sleeveEase) * present + 1e-4, 30),
    ball(s.arm.x * side, s.arm.y, (s.arm.radius(0) * SHOULDER + p.sleeveEase) * present + 1e-4),
  ])
  return [torso, ...sleeves]
}

export function skirtGeometry(body: Body, p: SkirtParams) {
  const s = shapes[body]
  const waist = s.waistY + 0.012
  const hem = lerp(waist - 0.01, p.hemY, p.reveal)
  const rows = sample(waist, hem, 80).map((y) => ({
    y,
    r: s.torso(Math.max(y, s.torsoRange[0] + 0.04)) + p.ease,
  }))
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
    return {
      y: row.y,
      r: Math.max(hipR + p.flare * d - p.taper * d, legClear),
    }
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
  // seat and hips, down to just below the crotch: hanging over the hips, then following the body
  // in between the legs, so its lower edge stays inside the trouser legs
  const pelvisRows = sample(waist, s.crotchY - 0.01, 40).map((y) => ({
    y,
    r: s.torso(Math.max(y, s.torsoRange[0] + 0.035)) + p.ease,
  }))
  const pelvis = revolve(
    hangFrom(pelvisRows, s.hipY, 1).map((row, j) => ({ y: row.y, r: lerp(row.r, pelvisRows[j].r, smooth((s.hipY - 0.03 - row.y) / 0.07)) })),
    undefined,
    torsoDeform(s, 0, 0.5),
  )
  const end = lerp(0.1, p.hemT, p.reveal)
  const thigh = s.leg.radius(0.12)
  const legs = ([1, -1] as const).map((side) =>
    limbTube(
      s.leg,
      side,
      -0.12,
      end,
      (t) => {
        const body = s.leg.radius(Math.max(0, t)) + p.ease
        // straighter legs hold the thigh's width down to the hem
        const straight = lerp(thigh * 0.92, thigh * 0.78, clamp01((t - 0.15) / 0.85)) + p.width * clamp01((t - 0.2) / 0.8)
        // the top narrows inside the hips, out of sight
        const top = t < 0 ? 1 - 0.3 * (t / -0.12) ** 2 : 1
        return Math.max(body, lerp(body, straight, p.straight)) * top
      },
      48,
    ),
  )
  return [pelvis, ...legs]
}
