"use client"

import { useSyncExternalStore } from "react"
import dynamic from "next/dynamic"

const Romantic3DScene = dynamic(() => import("@/components/3d/Romantic3DScene"), {
  ssr: false,
  loading: () => null,
})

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

export function Background3DCanvas() {
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  )

  if (reducedMotion) return null

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden opacity-80">
      <Romantic3DScene />
    </div>
  )
}
