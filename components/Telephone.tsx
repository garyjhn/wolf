"use client"
import { useEffect, useState } from "react"
import dos from "@/design/scenes/carte-dos.svg"
import loup from "@/design/scenes/carte-loup.svg"
import special from "@/design/scenes/carte-special.svg"
import villageois from "@/design/scenes/carte-village.svg"
import cupidon from "@/design/scenes/role-cupidon.svg"
import petiteFille from "@/design/scenes/role-petite-fille.svg"
import sorciere from "@/design/scenes/role-sorciere.svg"
import voyante from "@/design/scenes/role-voyante.svg"
import type { Carte, VueTelephone } from "@/lib/game/vues"
import { useSuivi } from "./useSuivi"
import { Ombre } from "./Village"

const CLE = "loup-garou:jeton"
const IMAGES: Record<string, { src: string }> = { loup, villageois, cupidon, voyante, sorciere, "petite-fille": petiteFille }

const nouveauJeton = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

/** Gardé par le navigateur : recharger ou verrouiller le téléphone ne fait rien perdre. */
function monJeton() {
  try {
    const connu = localStorage.getItem(CLE)
    if (connu) return connu
    const neuf = nouveauJeton()
    localStorage.setItem(CLE, neuf)
    return neuf
  } catch {
    return nouveauJeton()
  }
}

/** Vite pendant la révélation, puis plus lentement : seule une nouvelle carte peut encore arriver. */
const delai = (vue: VueTelephone | undefined) => (vue?.moi?.tour === "passe" ? 4000 : 1300)

const Ma = ({ place }: { place: number }) => (
  <svg className="ombre moi" viewBox="0 0 200 215" aria-hidden="true">
    <Ombre rang={place} />
  </svg>
)

/** La carte, face cachée. Elle ne se retourne que tant que le doigt appuie. */
function CarteEnMain({ carte, voir, visible }: { carte: Carte | null; voir: (v: boolean) => void; visible: boolean }) {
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
      type="button"
      className="carte-jeu"
      data-visible={visible || undefined}
      data-role={carte?.id}
      aria-label="Maintenir pour voir ta carte"
      onPointerDown={() => voir(true)}
      onKeyDown={(e) => e.key === " " && voir(true)}
      onKeyUp={() => voir(false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="faces">
        <span className="face derriere">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={dos.src} alt="" />
        </span>
        {carte && (
          <span className="face devant">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={(IMAGES[carte.id] ?? special).src} alt="" />
            <span className="nom">{carte.nom}</span>
            <span className="pouvoir">{carte.texte}</span>
          </span>
        )}
      </span>
    </button>
  )
}

export function Telephone() {
  const [jeton, setJeton] = useState("")
  useEffect(() => setJeton(monJeton()), [])
  const { donnees: vue, panne, recevoir } = useSuivi<VueTelephone>("/api/players", jeton, delai)
  const [refus, setRefus] = useState<string | null>(null)
  const [envoi, setEnvoi] = useState(false)
  const [visible, setVisible] = useState(false)
  const moi = vue?.moi
  const assis = Boolean(moi)
  const appele = moi?.tour === "maintenant"

  // L'écran du téléphone reste allumé en attendant son tour.
  useEffect(() => {
    if (!assis) return
    let verrou: { release(): Promise<void> } | undefined
    const garder = () => {
      if (document.visibilityState === "visible") void navigator.wakeLock?.request("screen").then((v) => (verrou = v), () => {})
    }
    garder()
    document.addEventListener("visibilitychange", garder)
    return () => {
      document.removeEventListener("visibilitychange", garder)
      void verrou?.release()
    }
  }, [assis])

  async function agir(action: "prendre" | "pret" | "lacher", joueur?: string) {
    setEnvoi(true)
    const reponse = await fetch("/api/players", { method: "POST", headers: { "x-jeton": jeton }, body: JSON.stringify({ action, joueur }) }).catch(() => null)
    const corps = await reponse?.json().catch(() => null)
    if (reponse?.ok && corps) recevoir(corps)
    setRefus(reponse?.ok ? null : (corps?.message ?? "Pas de réseau. Réessaie."))
    setEnvoi(false)
  }

  const message = refus ?? panne

  return (
    // « The Neighbour Rule » (DESIGN.md) : tous les téléphones sont rouges et pareils, sans son ni vibration.
    <main className="tel" data-lumiere="rouge">
      {message && (
        <p className="alerte" role="status">
          {message}
        </p>
      )}
      {!vue ? (
        <p>Le village arrive…</p>
      ) : !moi ? (
        <>
          <h1>Qui es-tu ?</h1>
          {vue.joueurs.length === 0 && <p>Les prénoms arrivent.</p>}
          <ul className="noms">
            {vue.joueurs.map((j) => (
              <li key={j.id}>
                <button type="button" disabled={!j.libre || envoi} onClick={() => agir("prendre", j.id)}>
                  {j.nom}
                </button>
              </li>
            ))}
          </ul>
          {vue.commencee && <p>La révélation a commencé. Prénom grisé ? Demande aux maîtres du jeu.</p>}
        </>
      ) : moi.tour === "attente" && !moi.pret ? (
        <>
          <Ma place={moi.place} />
          <h1>{moi.nom}</h1>
          <button type="button" className="gros" disabled={envoi} onClick={() => agir("pret")}>
            Je suis prêt
          </button>
          <button type="button" className="discret" onClick={() => agir("lacher")}>
            Ce n’est pas moi
          </button>
        </>
      ) : (
        <>
          <h1>{appele ? "Lève-toi !" : moi.nom}</h1>
          <p className="consigne">
            {moi.tour === "attente"
              ? "Tu es prêt. Attends que ton prénom s’affiche au mur."
              : moi.carte
                ? "Maintiens la carte pour la voir. Cache bien ton écran."
                : "Les rôles ne sont pas encore distribués."}
          </p>
          <CarteEnMain carte={moi.carte} visible={visible} voir={setVisible} />
          {!vue.commencee && (
            <button type="button" className="discret" onClick={() => agir("lacher")}>
              Ce n’est pas moi
            </button>
          )}
        </>
      )}
    </main>
  )
}
