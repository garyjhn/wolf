"use client";

import { useParams } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useState, type RefObject } from "react";
import { Chrono, useReste } from "@/components/Chrono";
import { Embleme } from "@/components/Embleme";
import { Musique } from "@/components/Musique";
import { Village } from "@/components/Village";
import { morceau } from "@/lib/client/musique";
import { useParti } from "@/lib/client/parti";
import { NOM_CAMP, moment, sortant } from "@/lib/client/textes";
import { reglesProjetees, type Regles } from "@/lib/game/ecrans";
import { QUETES } from "@/lib/game/quetes";
import type { VueBase } from "@/lib/game/vues";

/** La page projetée dans le salon. Elle n'envoie aucun jeton : elle ne peut donc recevoir aucun secret. */
export default function Presentation() {
  const code = String(useParams().code).toUpperCase();
  const { vue, erreur, decalage } = useParti(code, null);
  const [lancee, setLancee] = useState(false);
  const reste = useReste(vue?.timer ?? null, decalage);

  if (!vue) {
    return (
      <main className="presentation">
        <div className="carton">
          <h1>{erreur ?? "Un instant…"}</h1>
        </div>
      </main>
    );
  }

  const lancer = () => {
    setLancee(true);
    void document.documentElement.requestFullscreen?.().catch(() => {});
  };
  // La lumière du village suit la phase.
  const lumiere = vue.phase === "nuit" ? "nuit" : vue.phase === "reveil" ? "reveil" : vue.phase === "libre" || vue.phase === "salle" ? "libre" : "assemblee";

  return (
    <main className="presentation" data-phase={lumiere} data-vainqueur={vue.vainqueur ?? undefined}>
      <Village joueurs={vue.joueurs.map((j) => ({ id: j.id, nom: j.nom, vivant: j.vivant, aVote: vue.votes.ont.includes(j.id) }))} />
      <Scene vue={vue} decalage={decalage} />
      {erreur && <p className="erreur coin-code" role="alert">{erreur}</p>}
      {lancee ? (
        <Musique morceau={morceau(vue)} actif={vue.son} doux={reste !== null && reste <= 10 && vue.timer?.finA !== null} />
      ) : (
        <button type="button" className="btn plein lancer" onClick={lancer}>
          Lancer la soirée
        </button>
      )}
    </main>
  );
}

function Scene({ vue, decalage }: { vue: VueBase; decalage: RefObject<number> }) {
  const regles = vue.regles ? reglesProjetees(vue) : null;

  if (vue.phase === "quete") return <Quete vue={vue} regles={regles} decalage={decalage} />;
  if (regles) return <Parchemin regles={regles} />;

  switch (vue.phase) {
    case "salle":
      return (
        <>
          <Arrivee vue={vue} />
          <Titre titre="Loup-Garou" sous={`${vue.joueurs.length} au village`} />
        </>
      );
    case "reveil":
    case "resultat": {
      const j = sortant(vue);
      if (!j) return <Titre titre={moment(vue).titre} sous={moment(vue).sous} />;
      return (
        <div className="carton" key={j.id}>
          <p>{vue.phase === "reveil" ? "Cette nuit, le village a perdu" : "Le village a désigné"}</p>
          <h1>{j.nom}</h1>
          {j.camp && <div className={`camp ${j.camp}`}>{NOM_CAMP[j.camp]}</div>}
        </div>
      );
    }
    case "vote":
      return (
        <>
          <Titre titre="Le vote" sous="Sur votre téléphone." />
          <p className="scrutin">
            {vue.votes.exprimes}
            <span> / {vue.votes.attendus}</span>
          </p>
        </>
      );
    case "fin":
      return (
        <div className="palmares">
          <h1>{vue.vainqueur === "loups" ? "Les loups ont gagné" : "Le village a gagné"}</h1>
          <ul className="revelation">
            {vue.joueurs.map((j) => (
              <li key={j.id} className={j.role?.camp === "loups" ? "loup" : ""}>
                {j.role && <Embleme nom={j.role.visuel} />}
                <b>{j.nom}</b>
                <span>{j.role?.nom}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    default:
      return (
        <>
          <Titre titre={vue.phase === "nuit" ? "Le village s'endort" : moment(vue).titre} sous={`Tour ${vue.tour}`} />
        </>
      );
  }
}

function Titre({ titre, sous }: { titre: string; sous: string }) {
  return (
    <header className="titre-scene">
      <h1>{titre}</h1>
      <p className="gravure">{sous}</p>
    </header>
  );
}

function Parchemin({ regles }: { regles: Regles }) {
  return (
    <section className="parchemin" key={regles.titre}>
      <div>
        <h1>{regles.titre}</h1>
        <ol>
          {regles.lignes.map((ligne) => (
            <li key={ligne}>{ligne}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Règles et chrono côte à côte, puis la grille quand la quête en a une. */
function Quete({ vue, regles, decalage }: { vue: VueBase; regles: Regles | null; decalage: RefObject<number> }) {
  const quete = QUETES.find((q) => q.id === vue.quete?.id);
  if (regles) {
    return (
      <section className="parchemin" key={regles.titre}>
        <div>
          <h1>{regles.titre}</h1>
          <ol>
            {regles.lignes.map((ligne) => (
              <li key={ligne}>{ligne}</li>
            ))}
          </ol>
          {quete?.gain && <p className="gain gravure">{quete.gain}</p>}
        </div>
        <Chrono timer={vue.timer} decalage={decalage} />
      </section>
    );
  }
  const cases = quete?.objets ? (vue.quete?.grille ?? quete.objets.map(() => "")) : null;
  return (
    <section className="quete-jeu">
      <h1>{quete?.nom ?? "La quête"}</h1>
      <div className="contenu">
        {cases && (
          <ul className="grille">
            {cases.map((objet, i) => (
              <li key={i}>{objet}</li>
            ))}
          </ul>
        )}
        <Chrono timer={vue.timer} decalage={decalage} />
      </div>
    </section>
  );
}

function Arrivee({ vue }: { vue: VueBase }) {
  const [qr, setQr] = useState<string | null>(null);
  const [adresse, setAdresse] = useState("");
  useEffect(() => {
    setAdresse(location.host);
    void QRCode.toDataURL(`${location.origin}/?code=${vue.code}`, { margin: 1, width: 640, color: { dark: "#060a13", light: "#f3e5c5" } }).then(setQr);
  }, [vue.code]);

  return (
    <aside className="arrivee">
      {qr && <img src={qr} alt={`QR code pour rejoindre la partie ${vue.code}`} />}
      <p className="code">{vue.code}</p>
      <p>{adresse}</p>
      {adresse.startsWith("localhost") && <p className="erreur">Ouvre cette page avec l'adresse IP pour que le QR code marche.</p>}
    </aside>
  );
}
