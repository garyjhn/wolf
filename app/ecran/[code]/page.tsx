"use client";

import { useParams } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { DosCarte, FaceCarte } from "@/components/Carte";
import { Decor } from "@/components/Decor";
import { Embleme } from "@/components/Embleme";
import { useParti } from "@/lib/client/parti";
import { moment, sortant } from "@/lib/client/textes";
import { LOUP, VILLAGEOIS } from "@/lib/game/roles";
import type { VueBase } from "@/lib/game/vues";

/** L'écran projeté. Il n'envoie aucun jeton : il ne peut donc recevoir aucun secret. */
export default function Ecran() {
  const code = String(useParams().code).toUpperCase();
  const { vue, erreur } = useParti(code, null);

  if (!vue) {
    return (
      <main className="ecran projecteur">
        <Decor />
        <h1>{erreur ?? "Chargement…"}</h1>
      </main>
    );
  }

  const { titre, sous } = moment(vue);
  const bas = vue.phase !== "salle" && vue.phase !== "fin";

  return (
    <main className={`ecran projecteur phase-${vue.phase}`}>
      <Decor />
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      <div className="scene" key={`${vue.phase}-${vue.tour}`}>
        <h1>{vue.phase === "nuit" ? "Le village dort" : vue.phase === "salle" ? "Loup-Garou" : titre}</h1>
        {vue.phase !== "salle" && vue.phase !== "reveil" && vue.phase !== "resultat" && <p className="sous">{vue.phase === "nuit" ? "Fermez les yeux." : sous}</p>}
        <Contenu vue={vue} />
      </div>
      {bas && (
        <ul className="village">
          {vue.joueurs.map((j) => (
            <li key={j.id} className={j.vivant ? "" : "mort"}>
              {!j.vivant && <Embleme nom="fantome" />}
              {j.nom}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function Contenu({ vue }: { vue: VueBase }) {
  switch (vue.phase) {
    case "salle":
      return <Arrivee vue={vue} />;
    case "presentation":
      return <Embleme nom="villageois" className="grand-embleme" />;
    case "cartes":
      return (
        <div className="rangee-dos">
          {[0, 1, 2, 3, 4].map((i) => (
            <span className="carte" key={i}>
              <DosCarte />
            </span>
          ))}
        </div>
      );
    case "nuit":
      return (
        <div className="yeux" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
      );
    case "reveil":
    case "resultat": {
      const j = sortant(vue);
      if (!j?.camp) return <p className="sous">{moment(vue).sous}</p>;
      return (
        <div className="verdict">
          <span className="carte ouverte">
            <DosCarte />
            <FaceCarte role={{ ...(j.camp === "loups" ? LOUP : VILLAGEOIS), nom: j.camp === "loups" ? "Loup-garou" : "Village", pouvoir: "" }} />
          </span>
        </div>
      );
    }
    case "quete": {
      if (!vue.quete || (!vue.quete.grille && !vue.quete.grilleCachee)) return null;
      return (
        <ul className="grille">
          {(vue.quete.grille ?? Array<string>(12).fill("")).map((objet, i) => (
            <li key={i}>{objet}</li>
          ))}
        </ul>
      );
    }
    case "vote":
      return (
        <div className="scrutin">
          <p>
            <b>{vue.votes.exprimes}</b>
            <span> / {vue.votes.attendus}</span>
          </p>
          <div aria-hidden="true">
            {Array.from({ length: vue.votes.attendus }, (_, i) => (
              <i key={i} className={i < vue.votes.exprimes ? "plein" : ""} />
            ))}
          </div>
        </div>
      );
    case "fin":
      return (
        <ul className="revelation">
          {vue.joueurs.map((j) => (
            <li key={j.id} className={j.role?.camp === "loups" ? "rouge" : ""}>
              {j.role && <Embleme nom={j.role.visuel} />}
              <strong>{j.nom}</strong>
              <span>{j.role?.nom}</span>
            </li>
          ))}
        </ul>
      );
    default:
      return null;
  }
}

function Arrivee({ vue }: { vue: VueBase }) {
  const [qr, setQr] = useState<string | null>(null);
  const [adresse, setAdresse] = useState("");
  useEffect(() => {
    const lien = `${location.origin}/?code=${vue.code}`;
    setAdresse(location.host);
    void QRCode.toDataURL(lien, { margin: 1, width: 640, color: { dark: "#190d30", light: "#f3e5c5" } }).then(setQr);
  }, [vue.code]);

  const { loups, speciaux } = vue.composition;
  return (
    <div className="arrivee">
      <div className="invitation">
        {qr && <img src={qr} alt={`QR code pour rejoindre la partie ${vue.code}`} />}
        <p className="code">{vue.code}</p>
        <p>{adresse}</p>
        {adresse.startsWith("localhost") && <p className="erreur">Ouvre cet écran avec l'adresse IP de l'ordinateur pour que le QR code marche.</p>}
      </div>
      <div className="presents">
        <p className="sous">{vue.joueurs.length} au village</p>
        <ul className="village">
          {vue.joueurs.map((j) => (
            <li key={j.id}>{j.nom}</li>
          ))}
        </ul>
        <p className="composition">{[`${loups} loups`, ...speciaux.map((r) => r.nom), "villageois"].join(" · ")}</p>
      </div>
    </div>
  );
}
