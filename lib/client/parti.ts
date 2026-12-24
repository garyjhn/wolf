"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Reponse } from "../server/parties";

/** Cadence de rafraîchissement des écrans. */
const PERIODE_MS = 2000;

export const memoire = {
  lire(cle: string): string | null {
    try {
      return localStorage.getItem(`lg:${cle}`);
    } catch {
      return null;
    }
  },
  ecrire(cle: string, valeur: string) {
    try {
      localStorage.setItem(`lg:${cle}`, valeur);
    } catch {
      // Navigation privée : la place sera perdue au rechargement.
    }
  },
};

export async function appeler<T>(chemin: string, jeton: string | null, corps?: unknown): Promise<T> {
  const reponse = await fetch(`/api/parties${chemin}`, {
    method: corps === undefined ? "GET" : "POST",
    headers: { ...(jeton && { "x-jeton": jeton }), ...(corps !== undefined && { "content-type": "application/json" }) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
    cache: "no-store",
  }).catch(() => {
    throw new Error("Connexion perdue.");
  });
  const donnees = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new Error(donnees.erreur ?? "Le serveur ne répond pas.");
  return donnees as T;
}

/**
 * La partie vue depuis cet écran, tenue à jour.
 * `jeton` vaut `undefined` tant qu'il n'a pas été lu sur l'appareil.
 */
export function useParti(code: string, jeton: string | null | undefined) {
  const [vue, setVue] = useState<Reponse | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [occupe, setOccupe] = useState(false);
  const version = useRef(0);
  /** Avance de l'horloge du serveur sur celle de cet appareil. */
  const decalage = useRef(0);

  const appliquer = useCallback((nouvelle: Reponse) => {
    // Une réponse en retard ne doit pas revenir en arrière.
    if (nouvelle.version < version.current) return;
    version.current = nouvelle.version;
    decalage.current = nouvelle.maintenant - Date.now();
    setVue(nouvelle);
  }, []);

  useEffect(() => {
    if (jeton === undefined) return;
    let actif = true;
    let minuteur: ReturnType<typeof setTimeout>;

    const rafraichir = async () => {
      clearTimeout(minuteur);
      try {
        const nouvelle = await appeler<Reponse>(`/${code}`, jeton);
        if (!actif) return;
        appliquer(nouvelle);
        setErreur(null);
      } catch (e) {
        if (actif) setErreur((e as Error).message);
      }
      planifier();
    };
    // Un écran éteint ou en arrière-plan n'interroge pas ; il se remet à jour dès qu'on le reprend.
    const planifier = () => {
      clearTimeout(minuteur);
      if (actif && document.visibilityState === "visible") minuteur = setTimeout(rafraichir, PERIODE_MS);
    };

    const auRetour = () => document.visibilityState === "visible" && void rafraichir();
    document.addEventListener("visibilitychange", auRetour);
    void rafraichir();

    return () => {
      actif = false;
      clearTimeout(minuteur);
      document.removeEventListener("visibilitychange", auRetour);
    };
  }, [code, jeton, appliquer]);

  const envoyer = useCallback(
    async (chemin: "vote" | "actions", corps: unknown) => {
      setOccupe(true);
      try {
        appliquer(await appeler<Reponse>(`/${code}/${chemin}`, jeton ?? null, corps));
        setErreur(null);
      } catch (e) {
        setErreur((e as Error).message);
      } finally {
        setOccupe(false);
      }
    },
    [code, jeton, appliquer],
  );

  return { vue, erreur, occupe, envoyer, decalage };
}
