import { LOUP, ROLES_SPECIAUX, VILLAGEOIS, loupsConseilles } from "./roles";
import { QUETES } from "./quetes";
import { PHASES, type Camp, type Joueur, type Partie, type Phase, type Role } from "./types";

/** Erreur dont le message peut être montré au joueur ou au présentateur. */
export class ErreurRegle extends Error {}

export const MAX_JOUEURS = 30;
export const MIN_JOUEURS = 4;

export function creerPartie(code: string, jetonAdmin: string): Partie {
  return {
    code,
    jetonAdmin,
    phase: "salle",
    tour: 1,
    joueurs: [],
    composition: { loups: null, speciaux: [], meuteVisible: true },
    votes: {},
    annonce: null,
    quete: null,
    vainqueur: null,
    quetesJouees: [],
    timer: null,
    regles: false,
    son: true,
  };
}

const sansAccents = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("fr");

export function nettoyerNom(brut: unknown): string {
  const nom = typeof brut === "string" ? brut.replace(/\s+/g, " ").trim() : "";
  if (!nom) throw new ErreurRegle("Écris ton prénom.");
  if (nom.length > 20) throw new ErreurRegle("Prénom trop long (20 caractères au plus).");
  return nom;
}

export function rejoindre(p: Partie, nomBrut: unknown, id: string, jeton: string): Joueur {
  const nom = nettoyerNom(nomBrut);
  const existant = p.joueurs.find((j) => sansAccents(j.nom) === sansAccents(nom));
  if (existant) {
    // Téléphone perdu ou rechargé : la place libérée garde son rôle.
    if (existant.jeton) throw new ErreurRegle("Ce prénom est déjà pris. Demande au présentateur de libérer ta place.");
    existant.jeton = jeton;
    return existant;
  }
  if (p.phase !== "salle") throw new ErreurRegle("La partie a déjà commencé.");
  if (p.joueurs.length >= MAX_JOUEURS) throw new ErreurRegle("La partie est complète.");
  const joueur: Joueur = { id, nom, jeton, vivant: true, role: null };
  p.joueurs.push(joueur);
  return joueur;
}

export function joueurParJeton(p: Partie, jeton: string | null): Joueur | undefined {
  return jeton ? p.joueurs.find((j) => j.jeton === jeton) : undefined;
}

function trouver(p: Partie, id: unknown): Joueur {
  const joueur = p.joueurs.find((j) => j.id === id);
  if (!joueur) throw new ErreurRegle("Joueur introuvable.");
  return joueur;
}

function vivant(p: Partie, id: unknown): Joueur {
  const joueur = trouver(p, id);
  if (!joueur.vivant) throw new ErreurRegle(`${joueur.nom} est déjà fantôme.`);
  return joueur;
}

export function voter(p: Partie, votant: Joueur, cibleId: unknown): void {
  if (p.phase !== "vote") throw new ErreurRegle("Le vote est fermé.");
  if (!votant.vivant) throw new ErreurRegle("Les fantômes ne votent plus.");
  const cible = vivant(p, cibleId);
  if (cible.id === votant.id) throw new ErreurRegle("Tu ne peux pas voter contre toi.");
  p.votes[votant.id] = cible.id;
}

/** Le camp qui a gagné d'après les vivants, ou `null`. Le présentateur confirme avant l'annonce. */
export function vainqueurProbable(p: Partie): Camp | null {
  if (!p.joueurs.some((j) => j.role)) return null;
  const enJeu = p.joueurs.filter((j) => j.vivant);
  const loups = enJeu.filter((j) => j.role?.camp === "loups").length;
  if (loups === 0) return "village";
  return loups >= enJeu.length - loups ? "loups" : null;
}

/**
 * La suite habituelle (voir DEROULE.md) : arrivée, cartes, présentation.
 * Jour 1 : quête puis nuit des loups, sans assemblée : les loups se rencontrent avant tout vote.
 * Jours suivants : quête, assemblée et vote, nuit. Le présentateur peut toujours sauter ailleurs.
 */
export function phaseSuivante(p: Partie): Phase {
  switch (p.phase) {
    case "salle":
      return "cartes";
    case "cartes":
      return "presentation";
    case "presentation":
    case "reveil":
    case "libre":
      return "quete";
    case "quete":
      return p.tour === 1 ? "nuit" : "assemblee";
    case "assemblee":
      return "vote";
    case "vote":
      return "resultat";
    case "resultat":
      return "nuit";
    case "nuit":
      return "reveil";
    case "fin":
      return "fin";
  }
}

/** Les phases du jour : y entrer en sortant de la nuit ouvre un nouveau jour. */
const PHASES_DE_JOUR: Phase[] = ["quete", "assemblee", "vote", "libre"];

export function nbLoups(p: Partie): number {
  return p.composition.loups ?? loupsConseilles(p.joueurs.length);
}

export type Alea = (borne: number) => number;

const aleaSur: Alea = (borne) => {
  // Tirage sans biais : on rejette la queue de l'intervalle.
  const limite = Math.floor(0x1_0000_0000 / borne) * borne;
  const tampon = new Uint32Array(1);
  do crypto.getRandomValues(tampon);
  while (tampon[0] >= limite);
  return tampon[0] % borne;
};

function melanger<T>(liste: T[], alea: Alea): T[] {
  for (let i = liste.length - 1; i > 0; i--) {
    const j = alea(i + 1);
    [liste[i], liste[j]] = [liste[j], liste[i]];
  }
  return liste;
}

function lancerQuete(id: string, alea: Alea): Partie["quete"] {
  const quete = QUETES.find((q) => q.id === id);
  if (!quete) throw new ErreurRegle("Quête inconnue.");
  return { id, grilleCachee: false, grille: quete.objets ? melanger([...quete.objets], alea) : null };
}

/** Chaque étape commence par ses règles à l'écran, sans chrono en cours. */
function entrer(p: Partie, phase: Phase): void {
  if (p.phase !== phase) p.timer = null;
  p.phase = phase;
  p.regles = ["cartes", "presentation", "quete", "nuit", "assemblee"].includes(phase);
}

function distribuer(p: Partie, alea: Alea): void {
  if (p.phase !== "salle" && p.phase !== "cartes") throw new ErreurRegle("La partie a déjà commencé.");
  const n = p.joueurs.length;
  if (n < MIN_JOUEURS) throw new ErreurRegle(`Il faut au moins ${MIN_JOUEURS} joueurs.`);
  const loups = nbLoups(p);
  if (loups >= n - loups) throw new ErreurRegle("Trop de loups pour ce nombre de joueurs.");
  const { speciaux } = p.composition;
  if (loups + speciaux.length > n) throw new ErreurRegle("Plus de rôles que de joueurs.");

  const paquet: Role[] = [
    ...Array<Role>(loups).fill(LOUP),
    ...speciaux,
    ...Array<Role>(n - loups - speciaux.length).fill(VILLAGEOIS),
  ];
  melanger(paquet, alea);
  p.joueurs.forEach((joueur, i) => {
    joueur.role = paquet[i];
    joueur.vivant = true;
  });
  entrer(p, "cartes");
  p.tour = 1;
  p.quetesJouees = [];
  p.votes = {};
  p.annonce = null;
  p.quete = null;
  p.vainqueur = null;
}

function composer(p: Partie, loups: unknown, speciaux: unknown): void {
  if (p.phase !== "salle" && p.phase !== "cartes") throw new ErreurRegle("La partie a déjà commencé.");
  if (loups !== null && (!Number.isInteger(loups) || (loups as number) < 1 || (loups as number) > 10)) {
    throw new ErreurRegle("Nombre de loups invalide.");
  }
  if (!Array.isArray(speciaux) || speciaux.length > MAX_JOUEURS) throw new ErreurRegle("Rôles invalides.");
  p.composition = {
    meuteVisible: p.composition.meuteVisible,
    loups: loups as number | null,
    speciaux: speciaux.map((choix): Role => {
      const connu = ROLES_SPECIAUX.find((r) => r.id === choix?.id);
      if (connu) return connu;
      // Rôle inventé par le présentateur.
      const nom = String(choix?.nom ?? "").trim().slice(0, 30);
      const pouvoir = String(choix?.pouvoir ?? "").trim().slice(0, 140);
      if (!nom) throw new ErreurRegle("Donne un nom au rôle.");
      return { id: `maison:${nom}`, nom, camp: "village", pouvoir, visuel: "mystere" };
    }),
  };
}

function changerPhase(p: Partie, phase: unknown, alea: Alea): void {
  if (!PHASES.includes(phase as Phase)) throw new ErreurRegle("Phase inconnue.");
  const cible = phase as Phase;
  if (cible === "salle" || cible === "fin") throw new ErreurRegle("Utilise « Rejouer » ou « Annoncer la victoire ».");
  if (!p.joueurs.some((j) => j.role)) throw new ErreurRegle("Distribue d'abord les rôles.");
  if ((p.phase === "nuit" || p.phase === "reveil") && PHASES_DE_JOUR.includes(cible)) p.tour += 1;
  if (cible === "vote") p.votes = {};
  if (cible === "quete") {
    // Une quête par jour. Au-delà de celles qui sont écrites, le présentateur en choisit une ou improvise.
    // Une nouvelle quête à chaque tour : la première du catalogue pas encore jouée.
    // Revenir sur la quête du tour ne doit pas en retirer une autre.
    if (p.phase !== "quete" && !(p.quete && p.quetesJouees.length >= p.tour)) {
      const prevue = QUETES.find((q) => !p.quetesJouees.includes(q.id));
      p.quete = prevue ? lancerQuete(prevue.id, alea) : null;
      if (prevue) p.quetesJouees.push(prevue.id);
    }
  }
  entrer(p, cible);
  p.vainqueur = null;
}

function chrono(p: Partie, action: Extract<ActionAdmin, { type: "timer" }>, maintenant: number): void {
  if (p.phase !== "quete") throw new ErreurRegle("Le chrono ne sert que pendant les quêtes.");
  const reste = p.timer ? (p.timer.finA === null ? p.timer.resteMs : Math.max(0, p.timer.finA - maintenant)) : 0;
  switch (action.commande) {
    case "lancer": {
      const s = action.secondes;
      if (!Number.isInteger(s) || s! < 5 || s! > 3600) throw new ErreurRegle("Choisis une durée entre 5 secondes et 60 minutes.");
      p.timer = { finA: maintenant + s! * 1000, resteMs: s! * 1000 };
      p.regles = false;
      return;
    }
    case "pause":
      if (p.timer) p.timer = { finA: null, resteMs: reste };
      return;
    case "reprendre":
      if (p.timer?.finA === null) p.timer = { finA: maintenant + reste, resteMs: reste };
      return;
    case "ajouter":
      if (p.timer) p.timer = p.timer.finA === null ? { finA: null, resteMs: reste + 30_000 } : { finA: maintenant + reste + 30_000, resteMs: reste + 30_000 };
      return;
    case "arreter":
      p.timer = null;
      return;
    default:
      throw new ErreurRegle("Commande de chrono inconnue.");
  }
}

export type ActionAdmin =
  | { type: "composer"; loups: number | null; speciaux: Partial<Role>[] }
  | { type: "meute"; visible: boolean }
  | { type: "distribuer" }
  | { type: "phase"; phase: Phase }
  | { type: "reveil"; victimeId: string | null }
  | { type: "verdict"; joueurId: string | null }
  | { type: "eliminer" | "ressusciter" | "liberer" | "retirer"; joueurId: string }
  | { type: "quete"; queteId: string }
  | { type: "grille"; cachee: boolean }
  | { type: "regles"; visibles: boolean }
  | { type: "son"; actif: boolean }
  | { type: "timer"; commande: "lancer" | "pause" | "reprendre" | "ajouter" | "arreter"; secondes?: number }
  | { type: "terminer"; vainqueur: Camp }
  | { type: "rejouer" };

export function agir(p: Partie, action: ActionAdmin, alea: Alea = aleaSur, maintenant: number = Date.now()): void {
  switch (action.type) {
    case "composer":
      return composer(p, action.loups, action.speciaux);
    case "meute":
      p.composition.meuteVisible = Boolean(action.visible);
      return;
    case "distribuer":
      return distribuer(p, alea);
    case "phase":
      return changerPhase(p, action.phase, alea);
    case "reveil":
    case "verdict": {
      const source = action.type === "reveil" ? "nuit" : "vote";
      if (p.phase !== (source === "nuit" ? "nuit" : "vote")) throw new ErreurRegle("Ce n'est plus le moment.");
      const id = action.type === "reveil" ? action.victimeId : action.joueurId;
      if (id !== null) vivant(p, id).vivant = false;
      p.annonce = { source, joueurId: id };
      entrer(p, source === "nuit" ? "reveil" : "resultat");
      return;
    }
    case "eliminer":
      vivant(p, action.joueurId).vivant = false;
      p.annonce = { source: "presentateur", joueurId: action.joueurId };
      delete p.votes[action.joueurId];
      for (const [votant, cible] of Object.entries(p.votes)) {
        if (cible === action.joueurId) delete p.votes[votant];
      }
      return;
    case "ressusciter":
      trouver(p, action.joueurId).vivant = true;
      if (p.annonce?.joueurId === action.joueurId) p.annonce = { ...p.annonce, joueurId: null };
      p.vainqueur = null;
      return;
    case "liberer":
      trouver(p, action.joueurId).jeton = null;
      return;
    case "retirer":
      if (p.phase !== "salle") throw new ErreurRegle("On ne retire un joueur qu'avant la distribution.");
      trouver(p, action.joueurId);
      p.joueurs = p.joueurs.filter((j) => j.id !== action.joueurId);
      return;
    case "quete":
      if (p.quete?.id !== action.queteId) {
        const ancienne = p.quete?.id;
        p.quete = lancerQuete(action.queteId, alea);
        p.quetesJouees = [...p.quetesJouees.filter((id) => id !== ancienne && id !== action.queteId), action.queteId];
        p.timer = null;
      }
      return;
    case "regles":
      p.regles = Boolean(action.visibles);
      return;
    case "son":
      p.son = Boolean(action.actif);
      return;
    case "timer":
      return chrono(p, action, maintenant);
    case "grille":
      if (p.quete) p.quete.grilleCachee = Boolean(action.cachee);
      return;
    case "terminer":
      if (action.vainqueur !== "loups" && action.vainqueur !== "village") throw new ErreurRegle("Camp inconnu.");
      if (!p.joueurs.some((j) => j.role)) throw new ErreurRegle("Distribue d'abord les rôles.");
      p.vainqueur = action.vainqueur;
      entrer(p, "fin");
      return;
    case "rejouer":
      entrer(p, "salle");
      p.quetesJouees = [];
      p.tour = 1;
      p.votes = {};
      p.annonce = null;
      p.quete = null;
      p.vainqueur = null;
      for (const joueur of p.joueurs) {
        joueur.vivant = true;
        joueur.role = null;
      }
      return;
    default:
      throw new ErreurRegle("Action inconnue.");
  }
}
