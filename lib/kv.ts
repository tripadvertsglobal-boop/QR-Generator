import { Redis } from "@upstash/redis";
import { log } from "@/lib/log";
import type { SlugConfig } from "@/lib/slug-config";

/**
 * Thin Redis wrapper over the maintained `@upstash/redis` client, reading the
 * standard `KV_REST_API_URL` / `KV_REST_API_TOKEN` vars that both a Vercel KV
 * store and an Upstash Marketplace integration inject. If neither is set, the
 * helpers no-op / return null so the redirect engine falls back to Supabase —
 * which keeps local dev working before any Redis store is provisioned.
 *
 * The cached value is the full SlugConfig (Appendix F), so the edge resolves
 * scheduling / password / A/B in a single read.
 */
const url = process.env.KV_REST_API_URL;
const token = process.env.KV_REST_API_TOKEN;

// Fail fast: Upstash's default is 5 retries with no timeout.
const redis =
  url && token
    ? new Redis({ url, token, retry: { retries: 1 }, signal: () => AbortSignal.timeout(1500) })
    : null;

export const kvEnabled = redis !== null;

const slugKey = (slug: string) => `slug:${slug}`;

export async function getConfig(slug: string): Promise<SlugConfig | null> {
  if (!redis) return null;
  try {
    return await redis.get<SlugConfig>(slugKey(slug));
  } catch (err) {
    // Treat an unreachable Redis as a cache miss: the redirect resolves from
    // Supabase rather than failing the scan.
    log("warn", "kv_get_error", { error: err instanceof Error ? err.message : String(err) });
    return null;
  }
}

export async function setConfig(
  slug: string,
  config: SlugConfig,
  ttlSeconds?: number,
): Promise<void> {
  if (!redis) return;
  await redis.set(slugKey(slug), config, ttlSeconds ? { ex: ttlSeconds } : undefined);
}

export async function delConfig(slug: string): Promise<void> {
  if (!redis) return;
  await redis.del(slugKey(slug));
}
