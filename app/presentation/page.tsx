"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Cercle } from "@/components/Embleme";
import { memoire } from "@/lib/client/parti";

export default function OuvrirPresentation() {
  const router = useRouter();
  const [code, setCode] = useState("");
  useEffect(() => setCode(memoire.lire("admin:derniere") ?? ""), []);

  return (
    <main className="tel accueil">
      <Cercle />
      <h1>Présentation</h1>
      <form
        className="pile"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/presentation/${code}`);
        }}
      >
        <label>
          Code de la partie
          <input className="champ-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))} maxLength={4} minLength={4} autoComplete="off" required />
        </label>
        <button className="btn plein">Afficher sur cet écran</button>
      </form>
    </main>
  );
}
