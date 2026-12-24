"use client";

import { useState } from "react";
import type { Role } from "@/lib/game/types";
import { Embleme } from "./Embleme";

/** Face d'une carte. Le rouge est réservé aux loups. */
export function FaceCarte({ role, meute = [] }: { role: Role; meute?: string[] }) {
  return (
    <span className={`face ${role.camp === "loups" ? "rouge" : "creme"}`}>
      <Embleme nom={role.visuel} className="face-embleme" />
      <strong>{role.nom}</strong>
      <small>{role.pouvoir}</small>
      {meute.length > 0 && <span className="meute">Ta meute : {meute.join(", ")}</span>}
    </span>
  );
}

export function DosCarte() {
  return (
    <span className="dos">
      <span className="dos-lune" />
    </span>
  );
}

/** Visible seulement tant qu'on garde le doigt dessus, pour que personne ne lise par-dessus l'épaule. */
export function Carte({ role, meute = [] }: { role: Role | null; meute?: string[] }) {
  const [ouverte, setOuverte] = useState(false);
  const montrer = (oui: boolean) => () => setOuverte(oui);

  return (
    <div className="carte-bloc">
      <button
        type="button"
        className={`carte ${ouverte && role ? "ouverte" : ""}`}
        aria-label={ouverte && role ? `${role.nom}. ${role.pouvoir} ${meute.length ? `Ta meute : ${meute.join(", ")}` : ""}` : "Carte face cachée"}
        disabled={!role}
        onPointerDown={montrer(true)}
        onPointerUp={montrer(false)}
        onPointerLeave={montrer(false)}
        onPointerCancel={montrer(false)}
        onBlur={montrer(false)}
        onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setOuverte(true)}
        onKeyUp={montrer(false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        <DosCarte />
        {role && <FaceCarte role={role} meute={meute} />}
      </button>
      <p className="aide">{role ? "Garde le doigt sur la carte" : "Ta carte arrive bientôt"}</p>
    </div>
  );
}
