"use client"
import { useEffect } from "react"

/** Montre un secret tant que le doigt appuie. Tout le reste le cache, y compris quitter la page. */
export function Maintenir({ voir, children }: { voir: (visible: boolean) => void; children: string }) {
  useEffect(() => {
    const cacher = () => voir(false)
    const evenements = ["pointerup", "pointercancel", "blur"] as const
    for (const e of evenements) window.addEventListener(e, cacher)
    document.addEventListener("visibilitychange", cacher)
    return () => {
      for (const e of evenements) window.removeEventListener(e, cacher)
      document.removeEventListener("visibilitychange", cacher)
    }
  }, [voir])
  return (
    <button
      className="btn second maintenir"
      onPointerDown={() => voir(true)}
      onKeyDown={(e) => e.key === " " && voir(true)}
      onKeyUp={() => voir(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  )
}
