"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Decor } from "@/components/Decor";
import { Embleme } from "@/components/Embleme";
import { appeler, memoire } from "@/lib/client/parti";

export default function Presenter() {
  const router = useRouter();
  const [derniere, setDerniere] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  useEffect(() => setDerniere(memoire.lire("hote:derniere")), []);

  const creer = async () => {
    setOccupe(true);
    try {
      const { code, jeton } = await appeler<{ code: string; jeton: string }>("", null, {});
      memoire.ecrire(`hote:${code}`, jeton);
      memoire.ecrire("hote:derniere", code);
      router.push(`/hote/${code}`);
    } catch (e) {
      setErreur((e as Error).message);
      setOccupe(false);
    }
  };

  return (
    <main className="ecran accueil">
      <Decor />
      <Embleme nom="oeil" className="accueil-loup" />
      <h1>Présenter la partie</h1>
      <div className="pile">
        <button className="btn plein" onClick={creer} disabled={occupe}>
          Nouvelle partie
        </button>
        {derniere && (
          <Link className="btn" href={`/hote/${derniere}`}>
            Reprendre la partie {derniere}
          </Link>
        )}
        {erreur && <p className="erreur" role="alert">{erreur}</p>}
      </div>
      <Link href="/" className="lien">
        Je joue
      </Link>
    </main>
  );
}
