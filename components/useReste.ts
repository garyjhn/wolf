"use client"
import { useEffect, useState } from "react"
import { resteDuTimer, type Timer } from "@/lib/game/partie"

/** Secondes restantes, arrondies vers le haut pour que zéro veuille dire fini. */
export function useReste(timer: Timer | null, decalage: number): number | null {
  const [, tic] = useState(0)
  const tourne = timer?.fin != null
  useEffect(() => {
    if (!tourne) return
    const id = setInterval(() => tic((n) => n + 1), 200)
    return () => clearInterval(id)
  }, [tourne])
  return timer && Math.ceil(resteDuTimer(timer, Date.now() + decalage) / 1000)
}

export const chiffres = (secondes: number) =>
  [Math.floor(secondes / 60), secondes % 60].map((n) => String(n).padStart(2, "0")).join("")
