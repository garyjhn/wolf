"use client";

import { useEffect } from "react";

/**
 * Garde l'écran allumé tant que le site est affiché : le projecteur et les téléphones ne s'endorment plus.
 * Le navigateur reprend le verrou quand la page est cachée, et peut le refuser (économie d'énergie) :
 * on le redemande au retour sur la page, au premier appui, puis toutes les quinze secondes.
 */
export function Veille() {
  useEffect(() => {
    let verrou: WakeLockSentinel | undefined;
    let demande = false;
    let parti = false;
    const demander = async () => {
      if (demande || (verrou && !verrou.released) || document.visibilityState !== "visible" || !navigator.wakeLock) return;
      demande = true;
      try {
        verrou = await navigator.wakeLock.request("screen");
        if (parti) await verrou.release();
      } catch {
        // Refusé pour l'instant : le prochain essai réussira peut-être.
      }
      demande = false;
    };
    const signes = ["visibilitychange", "pointerdown", "keydown", "fullscreenchange"];
    signes.forEach((s) => document.addEventListener(s, demander));
    const rythme = setInterval(demander, 15000);
    void demander();
    return () => {
      parti = true;
      clearInterval(rythme);
      signes.forEach((s) => document.removeEventListener(s, demander));
      void verrou?.release().catch(() => {});
    };
  }, []);
  return null;
}
