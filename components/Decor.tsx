/** Lune et sapins, derrière tout le reste. */
const SAPIN = "M30 0l9 38-5-1 11 29-6-1 13 32-19-2v25h-6V95L8 97l13-32-6 1 11-29-5 1z";

const LOIN = [[24, 96, 44], [62, 120, 50], [96, 84, 40], [140, 130, 54], [182, 100, 44], [214, 112, 48]];
const PRES = [[30, 130, 62], [84, 92, 48], [150, 150, 68], [208, 104, 54], [262, 136, 62], [310, 88, 46]];

function Rangee({ id, arbres, largeur, hauteur }: { id: string; arbres: number[][]; largeur: number; hauteur: number }) {
  return (
    <pattern id={id} width={largeur} height={hauteur} patternUnits="userSpaceOnUse">
      {arbres.map(([x, t, l]) => (
        <svg key={x} x={x - l / 2} y={hauteur - t} width={l} height={t} viewBox="0 0 60 120" preserveAspectRatio="none">
          <path d={SAPIN} />
        </svg>
      ))}
      <path d={`M0 ${hauteur - 10}h${largeur}v10H0z`} />
    </pattern>
  );
}

export function Decor() {
  return (
    <div className="decor" aria-hidden="true">
      <div className="lune" />
      <svg className="sapins loin" width="100%" height="150">
        <defs>
          <Rangee id="sapins-loin" arbres={LOIN} largeur={240} hauteur={150} />
        </defs>
        <rect width="100%" height="150" fill="url(#sapins-loin)" />
      </svg>
      <svg className="sapins pres" width="100%" height="170">
        <defs>
          <Rangee id="sapins-pres" arbres={PRES} largeur={340} hauteur={170} />
        </defs>
        <rect width="100%" height="170" fill="url(#sapins-pres)" />
      </svg>
    </div>
  );
}
