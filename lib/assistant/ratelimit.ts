import { createHash } from 'node:crypto';

/**
 * Limites en mémoire, sans base de données (conception 7.7). Au mieux par instance serverless : acceptable
 * pour un trafic très faible. L'adresse IP est hachée avec un sel propre au processus et n'est jamais journalisée.
 */
export type Limits = { perIpWindowMs: number; perIpWindow: number; perIpDay: number; globalDay: number };

export const DEFAULT_LIMITS: Limits = { perIpWindowMs: 10 * 60_000, perIpWindow: 8, perIpDay: 30, globalDay: 400 };

const DAY = 24 * 60 * 60_000;

export class RateLimiter {
  private readonly salt = Math.random().toString(36).slice(2);
  private readonly hits = new Map<string, number[]>();
  private global: number[] = [];

  constructor(
    private readonly limits: Limits = DEFAULT_LIMITS,
    private readonly now: () => number = Date.now,
  ) {}

  private key(ip: string) {
    return createHash('sha256').update(this.salt + ip).digest('hex').slice(0, 24);
  }

  /** Enregistre un message et renvoie `true` s'il est autorisé. */
  take(ip: string | null): boolean {
    const t = this.now();
    this.global = this.global.filter((x) => t - x < DAY);
    if (this.global.length >= this.limits.globalDay) return false;

    const k = this.key(ip ?? 'inconnue');
    const mine = (this.hits.get(k) ?? []).filter((x) => t - x < DAY);
    const recent = mine.filter((x) => t - x < this.limits.perIpWindowMs);
    if (recent.length >= this.limits.perIpWindow || mine.length >= this.limits.perIpDay) {
      this.hits.set(k, mine);
      return false;
    }
    mine.push(t);
    this.hits.set(k, mine);
    this.global.push(t);
    if (this.hits.size > 5000) this.prune(t);
    return true;
  }

  private prune(t: number) {
    for (const [k, v] of this.hits) if (!v.some((x) => t - x < DAY)) this.hits.delete(k);
  }
}

/** Adresse du visiteur : premier élément de `x-forwarded-for`, sinon `x-real-ip`. */
export function clientIp(headers: Headers): string | null {
  const fwd = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return fwd || headers.get('x-real-ip');
}
