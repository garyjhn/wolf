"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Cercle } from "@/components/Embleme";
import { appeler, memoire } from "@/lib/client/parti";

export default function Admin() {
  const router = useRouter();
  const [derniere, setDerniere] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  useEffect(() => setDerniere(memoire.lire("admin:derniere")), []);

  const creer = async () => {
    setOccupe(true);
    try {
      const { code, jeton } = await appeler<{ code: string; jeton: string }>("", null, {});
      memoire.ecrire(`admin:${code}`, jeton);
      memoire.ecrire("admin:derniere", code);
      router.push(`/admin/${code}`);
    } catch (e) {
      setErreur((e as Error).message);
      setOccupe(false);
    }
  };

  return (
    <main className="tel accueil">
      <Cercle />
      <h1>Admin</h1>
      <div className="pile">
        <button className="btn plein" onClick={creer} disabled={occupe}>
          Nouvelle partie
        </button>
        {derniere && (
          <Link className="btn" href={`/admin/${derniere}`}>
            Reprendre la partie {derniere}
          </Link>
        )}
        {erreur && <p className="erreur" role="alert">{erreur}</p>}
      </div>
      <nav className="liens-modes">
        <Link href="/" className="lien">
          Je joue
        </Link>
      </nav>
    </main>
  );
}
