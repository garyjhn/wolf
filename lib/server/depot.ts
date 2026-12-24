/**
 * Stockage d'une partie : un document JSON versionné.
 * En ligne : Redis (Upstash, ajouté depuis Vercel > Storage). Sur un poste, sans compte : la mémoire.
 */
import type { Partie } from "../game/types";

export interface Depot {
  /** `false` si le code est déjà utilisé. */
  creer(partie: Partie): Promise<boolean>;
  lire(code: string): Promise<{ partie: Partie; version: number } | null>;
  /** N'écrit que si personne n'a écrit depuis `version` : 13 votes en même temps ne s'écrasent pas. */
  ecrire(partie: Partie, version: number): Promise<boolean>;
}

/** Une partie s'efface toute seule au bout d'une semaine. */
const DUREE_S = String(7 * 24 * 3600);

// Les scripts Lua s'exécutent d'un bloc : rien ne peut s'intercaler entre la vérification et l'écriture.
const CREER = `
if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end
redis.call('HSET', KEYS[1], 'v', '1', 'etat', ARGV[1])
redis.call('EXPIRE', KEYS[1], ARGV[2])
return 1`;

const ECRIRE = `
if redis.call('HGET', KEYS[1], 'v') ~= ARGV[1] then return 0 end
redis.call('HSET', KEYS[1], 'v', tostring(ARGV[1] + 1), 'etat', ARGV[2])
redis.call('EXPIRE', KEYS[1], ARGV[3])
return 1`;

function depotRedis(url: string, jeton: string): Depot {
  async function commande<T>(...args: string[]): Promise<T> {
    const reponse = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${jeton}` },
      body: JSON.stringify(args),
      cache: "no-store",
    });
    const corps = (await reponse.json().catch(() => ({}))) as { result?: T; error?: string };
    if (!reponse.ok || corps.error) throw new Error(`Redis : ${corps.error ?? reponse.status}`);
    return corps.result as T;
  }
  const cle = (code: string) => `partie:${code}`;
  return {
    async creer(partie) {
      return (await commande<number>("EVAL", CREER, "1", cle(partie.code), JSON.stringify(partie), DUREE_S)) === 1;
    },
    async lire(code) {
      const [version, etat] = await commande<(string | null)[]>("HMGET", cle(code), "v", "etat");
      return version && etat ? { partie: JSON.parse(etat), version: Number(version) } : null;
    },
    async ecrire(partie, version) {
      const args = [String(version), JSON.stringify(partie), DUREE_S];
      return (await commande<number>("EVAL", ECRIRE, "1", cle(partie.code), ...args)) === 1;
    },
  };
}

const global_ = globalThis as typeof globalThis & { __parties?: Map<string, { etat: string; version: number }> };

function depotMemoire(): Depot {
  const parties = (global_.__parties ??= new Map());
  return {
    async creer(partie) {
      if (parties.has(partie.code)) return false;
      parties.set(partie.code, { etat: JSON.stringify(partie), version: 1 });
      return true;
    },
    async lire(code) {
      const ligne = parties.get(code);
      return ligne ? { partie: JSON.parse(ligne.etat), version: ligne.version } : null;
    },
    async ecrire(partie, version) {
      if (parties.get(partie.code)?.version !== version) return false;
      parties.set(partie.code, { etat: JSON.stringify(partie), version: version + 1 });
      return true;
    },
  };
}

export function depot(): Depot {
  // Noms posés par l'intégration Vercel (KV_*) ou par Upstash directement (UPSTASH_*).
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const jeton = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && jeton) return depotRedis(url, jeton);
  // Sur Vercel, chaque requête peut tomber sur une copie différente : la mémoire perdrait la partie.
  if (process.env.VERCEL) throw new Error("Base non configurée : ajoute Upstash Redis dans Vercel > Storage.");
  return depotMemoire();
}
