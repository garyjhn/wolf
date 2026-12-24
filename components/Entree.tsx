"use client"
import { useState, type FormEvent } from "react"

export function Entree({ ferme }: { ferme: boolean }) {
  const [message, setMessage] = useState("")

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const code = new FormData(e.currentTarget).get("code")
    const reponse = await fetch("/api/entrer", { method: "POST", body: JSON.stringify({ code }) }).catch(() => null)
    if (reponse?.ok) location.reload()
    else setMessage(reponse ? "Ce n'est pas le bon code." : "Pas de réseau. Réessaie.")
  }

  return (
    <main className="entree">
      <h1 className="titre">Maître du jeu</h1>
      {ferme ? (
        <p>Espace fermé. Ajoute la variable CODE_MJ dans Vercel, puis redéploie.</p>
      ) : (
        <form onSubmit={envoyer}>
          <label>
            Code
            <input name="code" type="password" autoComplete="current-password" autoFocus required />
          </label>
          <button className="btn">Entrer au village</button>
          <p role="status">{message}</p>
        </form>
      )}
    </main>
  )
}
