"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Cercle } from "@/components/Embleme";
import { appeler, memoire } from "@/lib/client/parti";

export default function Accueil() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [nom, setNom] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);

  useEffect(() => {
    setCode((new URLSearchParams(location.search).get("code") ?? "").toUpperCase());
  }, []);

  const entrer = async (e: React.FormEvent) => {
    e.preventDefault();
    setOccupe(true);
    setErreur(null);
    try {
      const { jeton } = await appeler<{ jeton: string }>(`/${code}/joueurs`, null, { nom });
      memoire.ecrire(`joueur:${code}`, jeton);
      router.push(`/jeu/${code}`);
    } catch (e) {
      setErreur((e as Error).message);
      setOccupe(false);
    }
  };

  return (
    <main className="tel accueil">
      <Cercle />
      <h1>Loup-Garou</h1>
      <form onSubmit={entrer} className="pile">
        <label>
          Code de la partie
          <input className="champ-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))} maxLength={4} minLength={4} autoCapitalize="characters" autoComplete="off" required />
        </label>
        <label>
          Ton prénom
          <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={20} autoComplete="given-name" required />
        </label>
        <button className="btn plein" disabled={occupe}>
          Entrer dans le village
        </button>
        {erreur && <p className="erreur" role="alert">{erreur}</p>}
      </form>
      <nav className="liens-modes">
        <Link href="/presentation" className="lien">
          Présentation
        </Link>
        <Link href="/admin" className="lien">
          Admin
        </Link>
      </nav>
    </main>
  );
}
