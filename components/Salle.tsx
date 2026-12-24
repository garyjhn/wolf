"use client";

import { Ombre, type Habitant } from "./Village";

/** Projeté pendant « Les cartes » : chacun scanne, touche son prénom, et son ombre ouvre les yeux. */
export function Salle({ titre, joueurs }: { titre: string; joueurs: Habitant[] }) {
  const prets = joueurs.filter((j) => j.pret).length;
  return (
    <div className="salle">
      <div className="lumiere" />
      <figure>
        {/* Fabriqué une fois pour cette adresse : à refaire si le site change d'adresse. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/qr-players.svg" alt="QR code vers la page des joueurs" />
        <figcaption>wolf-delta-ten.vercel.app/players</figcaption>
      </figure>
      <section>
        <h2>{titre}</h2>
        <p>{joueurs.length > 0 && prets === joueurs.length ? "Tout le monde est prêt" : `${prets} sur ${joueurs.length} prêts`}</p>
        <ul>
          {joueurs.map((j, rang) => (
            <li key={j.id} data-etat={j.pret ? "pret" : j.pris ? "pris" : "pas"}>
              <svg className="ombre" viewBox="0 0 200 215" aria-hidden="true">
                <Ombre rang={rang} />
              </svg>
              <span>{j.nom}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
