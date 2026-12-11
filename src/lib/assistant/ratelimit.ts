/**
 * Limites en mémoire, sans base de données. Au mieux par instance : acceptable pour un trafic de portfolio.
 * L'adresse IP est réduite à une empreinte salée propre à l'instance et n'est jamais journalisée.
 */
export type Limits = { perIpWindowMs: number; perIpWindow: number; perIpDay: number; globalDay: number };

export const DEFAULT_LIMITS: Limits = { perIpWindowMs: 10 * 60_000, perIpWindow: 8, perIpDay: 30, globalDay: 400 };

const DAY = 24 * 60 * 60_000;

/** Empreinte FNV-1a 64 bits : suffisante pour distinguer des visiteurs sans garder leur adresse. */
function fingerprint(text: string): string {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < text.length; i++) {
    h ^= BigInt(text.charCodeAt(i));
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h.toString(36);
}

export class RateLimiter {
  private readonly salt = Math.random().toString(36).slice(2);
  private readonly hits = new Map<string, number[]>();
  private global: number[] = [];

  constructor(
    private readonly limits: Limits = DEFAULT_LIMITS,
    private readonly now: () => number = Date.now,
  ) {}

  /** Enregistre un message et renvoie `true` s'il est autorisé. */
  take(ip: string | null): boolean {
    const t = this.now();
    this.global = this.global.filter((x) => t - x < DAY);
    if (this.global.length >= this.limits.globalDay) return false;

    const k = fingerprint(this.salt + (ip ?? 'inconnue'));
    const mine = (this.hits.get(k) ?? []).filter((x) => t - x < DAY);
    const recent = mine.filter((x) => t - x < this.limits.perIpWindowMs);
    if (recent.length >= this.limits.perIpWindow || mine.length >= this.limits.perIpDay) {
      this.hits.set(k, mine);
      return false;
    }
    mine.push(t);
    this.hits.set(k, mine);
    this.global.push(t);
    if (this.hits.size > 5000) for (const [key, v] of this.hits) if (!v.some((x) => t - x < DAY)) this.hits.delete(key);
    return true;
  }
}

/** Adresse du visiteur : premier élément de `x-forwarded-for`, sinon `x-real-ip`. */
export function clientIp(headers: Headers): string | null {
  const fwd = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return fwd || headers.get('x-real-ip');
}
