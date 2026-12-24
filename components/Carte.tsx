"use client";

import { useEffect, useState } from "react";
import type { Role } from "@/lib/game/types";
import { Cercle, Embleme } from "./Embleme";

const style = (role: Role) => (role.camp === "loups" ? "loup" : role.id === "villageois" ? "village" : "special");

/**
 * Carte secrète : visible seulement tant qu'on appuie. Elle se cache aussi si l'onglet est quitté
 * ou l'écran verrouillé. Aucun son, aucune vibration : tous les téléphones se ressemblent.
 */
export function Carte({ role, meute = [] }: { role: Role | null; meute?: string[] }) {
  const [ouverte, setOuverte] = useState(false);
  const voir = () => role && setOuverte(true);
  const cacher = () => setOuverte(false);

  useEffect(() => {
    document.addEventListener("visibilitychange", cacher);
    window.addEventListener("blur", cacher);
    return () => {
      document.removeEventListener("visibilitychange", cacher);
      window.removeEventListener("blur", cacher);
    };
  }, []);

  const maintien = {
    onPointerDown: voir,
    onPointerUp: cacher,
    onPointerLeave: cacher,
    onPointerCancel: cacher,
    onBlur: cacher,
    onKeyDown: (e: React.KeyboardEvent) => (e.key === " " || e.key === "Enter") && voir(),
    onKeyUp: cacher,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  };
  const visible = ouverte && role;

  return (
    <div className="carte-bloc">
      <button
        type="button"
        className={`carte ${visible ? "ouverte" : ""}`}
        aria-label={visible ? `${role.nom}. ${role.pouvoir} ${meute.length ? `Ta meute : ${meute.join(", ")}` : ""}` : "Maintenir pour voir ta carte"}
        disabled={!role}
        {...maintien}
      >
        <span className="dos">
          <Cercle />
        </span>
        {role && (
          <span className={`face ${style(role)}`}>
            {!meute.length && <Embleme nom={role.visuel} />}
            <strong>{role.nom}</strong>
            {meute.length > 0 ? <span className="meute">Ta meute : {meute.join(", ")}</span> : <small>{role.pouvoir}</small>}
          </span>
        )}
      </button>
      <p className="aide">{role ? "Maintiens la carte pour la voir" : "Ta carte arrive bientôt"}</p>
    </div>
  );
}
