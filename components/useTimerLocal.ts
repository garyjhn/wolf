"use client"
import { useMemo } from "react"
import type { Timer } from "@/lib/game/partie"

/** Le chrono vient du serveur : on ramène son heure de fin à l'horloge de cet appareil. */
export const useTimerLocal = (timer: Timer | null, decalage: number): Timer | null =>
  useMemo(() => timer && { ...timer, finA: timer.finA === null ? null : timer.finA - decalage }, [timer, decalage])
