"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { pointerFx } from "@/lib/motion"

const Cursor = dynamic(() => import("./cursor").then((m) => m.Cursor), { ssr: false })

/** The needle cursor's code is only downloaded for a mouse with motion allowed, never on touch. */
export function LazyCursor() {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => setEnabled(pointerFx()), [])
  return enabled ? <Cursor /> : null
}
