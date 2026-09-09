import { createClient } from "@supabase/supabase-js";
import { getConfig, setConfig } from "@/lib/kv";
import type { SlugConfig } from "@/lib/slug-config";

const BACKFILL_TTL_SECONDS = 60 * 60 * 24;

function anonClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
}

/**
 * Resolve a slug to its cached redirect config: KV first, and on a miss fall
 * back to `resolve_slug_config` and backfill KV (Appendix F). Returns null when
 * the slug does not exist.
 *
 * Shared by the redirect engine and the password interstitial so the two agree
 * on what "this slug exists" means — a page that answers 200 for a slug the
 * redirect answers 404 for is a soft 404.
 */
export async function lookupSlugConfig(slug: string): Promise<SlugConfig | null> {
  const cached = await getConfig(slug);
  if (cached) return cached;

  const { data } = await anonClient()
    .rpc("resolve_slug_config", { p_slug: slug })
    .maybeSingle<{
      destination_url: string;
      is_active: boolean;
      active_from: string | null;
      active_until: string | null;
      has_password: boolean;
      ab_destinations: SlugConfig["ab"];
    }>();

  if (!data) return null;

  const config: SlugConfig = {
    destination_url: data.destination_url,
    is_active: data.is_active,
    active_from: data.active_from,
    active_until: data.active_until,
    has_password: data.has_password,
    ab: data.ab_destinations,
  };
  await setConfig(slug, config, BACKFILL_TTL_SECONDS);
  return config;
}
