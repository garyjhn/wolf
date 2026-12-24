"use client";

import { useEffect, useRef, useState } from "react";

interface Lecteur {
  loadVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  seekTo(secondes: number): void;
  setVolume(volume: number): void;
}
type FenetreYT = Window & {
  YT?: { Player: new (cible: HTMLElement, options: object) => Lecteur };
  onYouTubeIframeAPIReady?: () => void;
};

/**
 * Lecteur YouTube de la présentation. Il n'est monté qu'après un clic (les navigateurs bloquent le son
 * sans geste) et reste visible, comme YouTube l'exige. S'il ne charge pas, la soirée continue sans lui.
 */
export function Musique({ morceau, actif, doux }: { morceau: string; actif: boolean; doux: boolean }) {
  const boite = useRef<HTMLDivElement>(null);
  const [lecteur, setLecteur] = useState<Lecteur | null>(null);
  const charge = useRef("");

  useEffect(() => {
    const w = window as FenetreYT;
    let annule = false;
    const creer = () => {
      if (annule || !boite.current || !w.YT) return;
      const cible = boite.current.appendChild(document.createElement("div"));
      const l: Lecteur = new w.YT.Player(cible, {
        width: 200,
        height: 200,
        playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: () => !annule && setLecteur(l),
          // Les morceaux sont courts : on reboucle tant que la phase dure.
          onStateChange: (e: { data: number }) => {
            if (e.data === 0) {
              l.seekTo(0);
              l.playVideo();
            }
          },
        },
      });
    };
    if (w.YT) creer();
    else {
      w.onYouTubeIframeAPIReady = creer;
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
    return () => {
      annule = true;
    };
  }, []);

  useEffect(() => {
    if (!lecteur) return;
    // Ne rien renvoyer ici : React prendrait la réponse du lecteur pour une fonction de nettoyage.
    if (!actif) {
      lecteur.pauseVideo();
      return;
    }
    if (charge.current !== morceau) {
      charge.current = morceau;
      lecteur.loadVideoById(morceau);
    } else lecteur.playVideo();
  }, [lecteur, morceau, actif]);

  useEffect(() => {
    lecteur?.setVolume(doux ? 40 : 100);
  }, [lecteur, doux, morceau]);

  return <div className="sono" ref={boite} hidden={!actif} />;
}
