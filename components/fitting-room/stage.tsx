"use client"

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { ContactShadows, Environment, Lightformer } from "@react-three/drei"
import { CanvasTexture, Color, DoubleSide, MeshPhysicalMaterial, type BufferGeometry, type Group, type Mesh } from "three"
import { bottomFor, type Body, type Outfit } from "@/lib/fitting-room"
import {
  mannequinParts,
  skirtGeometry,
  skirtParams,
  topGeometry,
  topParams,
  trouserGeometry,
  trouserParams,
  type SkirtParams,
  type TopParams,
  type TrouserParams,
} from "./geometry"

/*
 * The 3D fitting room: a faceless matte black mannequin on a metal plate, dressed from `outfit`. Garments
 * animate between settings (they unroll when put on and roll up when taken off), colours blend,
 * and the figure turns on a turntable: drag to spin, it drifts on its own while idle, and
 * `view()` turns it to face a given way.
 */

export type StageHandle = { view: (angle: number) => void }

type Drag = {
  active: boolean
  pending: number
  velocity: number
  lastMove: number
}

/* ------------------------------------------------------------ garments */

type Numbers = Record<string, number>

/**
 * A garment whose shape eases to new settings. Its geometry is rebuilt in place each frame
 * while anything is still moving, without re-rendering React.
 */
function Garment<P extends Numbers & { reveal: number }>({ on, params, build, colour }: { on: boolean; params: P; build: (p: P) => BufferGeometry[]; colour: string }) {
  const [mounted, setMounted] = useState(on)
  // starts rolled up, so it unrolls into place
  const current = useRef<P>({ ...params, reveal: 0 })
  const goal = { ...params, reveal: on ? 1 : 0 }
  const goalRef = useRef(goal)
  goalRef.current = goal

  const initial = useMemo(() => build(current.current), [build])
  const meshes = useRef<(Mesh | null)[]>([])

  const material = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: colour,
        roughness: 0.8,
        sheen: 1,
        sheenRoughness: 0.55,
        side: DoubleSide,
      }),
    // the colour is blended in each frame, not recreated
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
  const tint = useMemo(() => new Color(colour), [colour])
  useEffect(() => () => material.dispose(), [material])

  useEffect(() => {
    if (on) setMounted(true)
  }, [on])

  useFrame((_, rawDt) => {
    if (!mounted) return
    const dt = Math.min(rawDt, 0.1)
    material.color.lerp(tint, 1 - Math.exp(-8 * dt))
    material.sheenColor.copy(material.color).offsetHSL(0, 0, 0.18)

    let moved = false
    const k = 1 - Math.exp(-9 * dt)
    const cur = current.current as Numbers
    for (const key in goalRef.current) {
      const a = cur[key]
      const b = goalRef.current[key]
      if (a === b) continue
      cur[key] = Math.abs(a - b) < 1e-4 ? b : a + (b - a) * k
      moved = true
    }
    if (moved) {
      build(current.current).forEach((g, i) => {
        const mesh = meshes.current[i]
        if (!mesh) return g.dispose()
        mesh.geometry.dispose()
        mesh.geometry = g
      })
    }
    // gone once it has rolled (nearly) all the way up
    if (!on && cur.reveal < 0.03) {
      cur.reveal = 0
      setMounted(false)
    }
  })

  useEffect(() => () => meshes.current.forEach((m) => m?.geometry.dispose()), [])

  if (!mounted) return null
  return (
    <group>
      {initial.map((g, i) => (
        <mesh key={i} ref={(m) => void (meshes.current[i] = m)} geometry={g} material={material} />
      ))}
    </group>
  )
}

/* ------------------------------------------------------------- mannequin */

function Mannequin({ body }: { body: Body }) {
  const parts = useMemo(() => mannequinParts(body), [body])
  // matte black with a faint satin sheen, like a painted display figure
  const skin = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: "#121110",
        roughness: 0.62,
        metalness: 0,
        clearcoat: 0.35,
        clearcoatRoughness: 0.55,
      }),
    [],
  )
  useEffect(() => () => parts.forEach((g) => g.dispose()), [parts])
  useEffect(() => () => skin.dispose(), [skin])
  return (
    <group>
      {parts.map((g, i) => (
        <mesh key={i} geometry={g} material={skin} />
      ))}
    </group>
  )
}

/** The square metal plate the figure stands on, and a soft shadow on the floor around it. */
const PLATE = { size: 0.56, height: 0.022 }

function Plate({ dark }: { dark: boolean }) {
  return (
    <mesh position={[0, PLATE.height / 2, 0]}>
      <boxGeometry args={[PLATE.size, PLATE.height, PLATE.size]} />
      <meshStandardMaterial color={dark ? "#A29D96" : "#C9C4BC"} metalness={0.85} roughness={0.38} envMapIntensity={1.4} />
    </mesh>
  )
}

function FloorShadow({ dark }: { dark: boolean }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = 128
    const ctx = canvas.getContext("2d")!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, "rgba(0,0,0,0.55)")
    g.addColorStop(0.5, "rgba(0,0,0,0.3)")
    g.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new CanvasTexture(canvas)
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.0005, 0]}>
      <planeGeometry args={[1.1, 1.1]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} opacity={dark ? 1 : 0.7} />
    </mesh>
  )
}

/* ---------------------------------------------------------------- figure */

const Figure = forwardRef<
  StageHandle,
  {
    outfit: Outfit
    motion: boolean
    dark: boolean
    drag: React.RefObject<Drag>
  }
>(function Figure({ outfit, motion, dark, drag }, ref) {
  const group = useRef<Group>(null)
  const figure = useRef<Group>(null)
  const spin = useRef({ angle: 0.45, target: null as number | null, idle: 0 })
  // switching figure: a quick turn, and the bodies change over halfway through it
  const [body, setBody] = useState(outfit.body)
  const swap = useRef<{ to: Body; t: number } | null>(null)

  useEffect(() => {
    if (outfit.body === body && !swap.current) return
    if (!motion) {
      setBody(outfit.body)
      return
    }
    if (swap.current) swap.current.to = outfit.body
    else if (outfit.body !== body) swap.current = { to: outfit.body, t: 0 }
  }, [outfit.body, body, motion])

  useImperativeHandle(ref, () => ({
    view: (angle: number) => {
      const s = spin.current
      // the nearest equivalent of the requested angle, so it never spins the long way
      const turns = Math.round((s.angle - angle) / (Math.PI * 2))
      s.target = angle + turns * Math.PI * 2
      s.idle = 0
      drag.current.velocity = 0
    },
  }))

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const s = spin.current
    const g = group.current
    const d = drag.current
    if (!g) return

    if (d.pending) {
      s.angle += d.pending
      d.pending = 0
      s.target = null
      s.idle = 0
    } else if (!d.active && Math.abs(d.velocity) > 0.02) {
      // fling, slowing down
      s.angle += d.velocity * dt
      d.velocity *= Math.pow(0.03, dt)
      s.idle = 0
    } else if (s.target !== null) {
      s.angle += (s.target - s.angle) * (1 - Math.exp(-6 * dt))
      if (Math.abs(s.target - s.angle) < 0.002) s.target = null
    } else if (motion && !d.active) {
      // drift after a few seconds at rest
      s.idle += dt
      if (s.idle > 3) s.angle += dt * 0.22 * Math.min(1, (s.idle - 3) / 2)
    }

    let squash = 1
    const w = swap.current
    if (w) {
      w.t = Math.min(1, w.t + dt / 0.9)
      if (w.t >= 0.5 && body !== w.to) setBody(w.to)
      s.angle += dt * Math.PI * 2 * 1.55 * Math.sin(Math.PI * w.t)
      squash = 1 - 0.07 * Math.sin(Math.PI * w.t)
      if (w.t >= 1) swap.current = null
    }
    g.rotation.y = s.angle
    figure.current?.scale.set(squash, 1 / squash, squash)
  })

  const bottom = bottomFor(body)
  const buildTop = useMemo(() => (p: TopParams) => topGeometry(body, p), [body])
  const buildSkirt = useMemo(() => (p: SkirtParams) => skirtGeometry(body, p), [body])
  const buildTrousers = useMemo(() => (p: TrouserParams) => trouserGeometry(body, p), [body])

  return (
    // the plate turns with the figure
    <group ref={group}>
      <Plate dark={dark} />
      <group ref={figure} position={[0, PLATE.height, 0]}>
        <Mannequin body={body} />
        {/* keyed by body: after a swap the clothes dress the new figure from scratch */}
        <Garment
          key={`top-${body}`}
          on={outfit.top.on}
          params={topParams(body, outfit.top.length, outfit.top.fit, outfit.top.sleeve)}
          build={buildTop}
          colour={outfit.top.colour}
        />
        {bottom === "skirt" ? (
          <Garment key="skirt" on={outfit.skirt.on} params={skirtParams(body, outfit.skirt.length, outfit.skirt.fit)} build={buildSkirt} colour={outfit.skirt.colour} />
        ) : (
          <Garment
            key="trousers"
            on={outfit.trousers.on}
            params={trouserParams(outfit.trousers.length, outfit.trousers.fit)}
            build={buildTrousers}
            colour={outfit.trousers.colour}
          />
        )}
      </group>
    </group>
  )
})

/* ----------------------------------------------------------------- stage */

type Props = {
  outfit: Outfit
  dark: boolean
  motion: boolean
  active: boolean
}

export const Stage = forwardRef<StageHandle, Props>(function Stage({ outfit, dark, motion, active }, ref) {
  const wrap = useRef<HTMLDivElement>(null)
  const drag = useRef<Drag>({
    active: false,
    pending: 0,
    velocity: 0,
    lastMove: 0,
  })

  // Drag to turn. Horizontal only (touch-action: pan-y), so a vertical swipe still scrolls the page.
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    let lastX = 0
    const d = drag.current
    const down = (e: PointerEvent) => {
      d.active = true
      d.velocity = 0
      lastX = e.clientX
      d.lastMove = performance.now()
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!d.active) return
      const now = performance.now()
      const delta = ((e.clientX - lastX) / Math.max(1, el.clientWidth)) * Math.PI * 2.2
      const secs = Math.max(0.008, (now - d.lastMove) / 1000)
      d.pending += delta
      d.velocity = d.velocity * 0.6 + (delta / secs) * 0.4
      lastX = e.clientX
      d.lastMove = now
    }
    const up = (e: PointerEvent) => {
      d.active = false
      // no fling if the pointer had come to rest before letting go
      if (performance.now() - d.lastMove > 90) d.velocity = 0
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    }
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    return () => {
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
    }
  }, [])

  return (
    <div ref={wrap} className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing">
      <Canvas
        // off screen it only redraws when asked (e.g. on resize), so it never sits blank
        frameloop={active ? "always" : "demand"}
        dpr={[1, 2]}
        camera={{ position: [0, 1.02, 4.9], fov: 25, near: 0.1, far: 30 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ camera }) => camera.lookAt(0, 0.93, 0)}
        fallback={<p className="grid h-full place-items-center p-8 text-center text-sm text-mute">Your browser can&apos;t show 3D here.</p>}
      >
        <ambientLight intensity={dark ? 0.35 : 0.6} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.7} />
        <directionalLight position={[-3, 2.5, 1.5]} intensity={0.6} />
        {/* warm rim lights trace the black figure's edges */}
        <directionalLight position={[-2.5, 2.2, -3]} intensity={dark ? 2.6 : 1.7} color="#E7C9A0" />
        <directionalLight position={[2.8, 1.4, -2.5]} intensity={dark ? 2 : 1.2} color="#D9BE97" />
        {/* soft boxes, made in the scene (nothing downloaded), for the satin sheen and the metal plate */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.2} position={[0, 2, 4]} scale={[3, 1.2, 1]} />
          <Lightformer form="rect" intensity={1.6} position={[-4, 1.2, 0]} rotation-y={Math.PI / 2} scale={[1, 3, 1]} />
          <Lightformer form="rect" intensity={1.2} color="#E7C9A0" position={[4, 1.2, -1]} rotation-y={-Math.PI / 2} scale={[1, 3, 1]} />
          {/* a wide soft box behind, which the metal plate picks up */}
          <Lightformer form="rect" intensity={1.4} position={[0, 0.6, -4]} scale={[6, 1.6, 1]} />
          <Lightformer form="ring" intensity={0.8} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={2} />
        </Environment>

        <Figure ref={ref} outfit={outfit} motion={motion} dark={dark} drag={drag} />

        <FloorShadow dark={dark} />
        <ContactShadows position={[0, PLATE.height + 0.0005, 0]} opacity={0.6} scale={1.2} blur={2.2} far={0.6} resolution={512} />
      </Canvas>
    </div>
  )
})
