import { NextResponse, after, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getConfig, setConfig } from "@/lib/kv";
import { createServiceClient } from "@/lib/supabase/service";
import { scheduleState, pickDestination, type SlugConfig } from "@/lib/slug-config";
import { unlockCookieName, verifyUnlockToken } from "@/lib/link-token";
import { crossedMilestone, dispatchEvent } from "@/lib/webhooks";
import { statusPage } from "@/lib/status-page";
import { checkRateLimit } from "@/lib/rate-limit";
import { isBotUserAgent, hashIp } from "@/lib/scan-agent";
import { clientIp } from "@/lib/client-ip";

const IP_RATE_LIMIT = 5000; // requests/min per IP

const BACKFILL_TTL_SECONDS = 60 * 60 * 24;

function anonClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
}

// GET /r/<slug> — resolve a dynamic QR. Resolution order (Appendix F):
// KV (miss -> resolve_slug_config + backfill) -> schedule/active -> password
// gate -> A/B pick -> fire-and-forget scan -> 302. Latency stays on the KV path.
export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Edge IP throttle to blunt abusive scan floods (skips if KV unconfigured).
  // Must be a platform-supplied IP: a spoofable one lets a flood rotate past
  // both this limiter and record_scan's dedup on ip_hash.
  const ip = clientIp(request) ?? "unknown";
  // Independent Redis round trips, so run them together.
  const [rl, cached] = await Promise.all([
    checkRateLimit(`ip:${ip}`, IP_RATE_LIMIT),
    getConfig(slug),
  ]);
  if (!rl.ok) {
    return new NextResponse("Too many requests", {
      status: 429,
      headers: { "Retry-After": String(Math.max(1, rl.reset - Math.floor(Date.now() / 1000))) },
    });
  }

  let config = cached;
  if (!config) {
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

    if (data) {
      const resolved: SlugConfig = {
        destination_url: data.destination_url,
        is_active: data.is_active,
        active_from: data.active_from,
        active_until: data.active_until,
        has_password: data.has_password,
        ab: data.ab_destinations,
      };
      config = resolved;
      // Backfill the cache after the response; the scan needn't wait for it.
      after(() => setConfig(slug, resolved, BACKFILL_TTL_SECONDS));
    }
  }

  if (!config) {
    return statusPage(404, "Link not found", "This QR code doesn’t exist or has been removed.");
  }

  // Scheduling + active state.
  switch (scheduleState(config)) {
    case "paused":
    case "expired":
      return statusPage(410, "Link expired", "This QR code is no longer active.");
    case "not_started":
      return statusPage(404, "Not active yet", "This QR code isn’t active yet. Check back later.");
  }

  // Password gate — require a valid unlock cookie, else show the interstitial.
  if (config.has_password) {
    const token = request.cookies.get(unlockCookieName(slug))?.value;
    if (!(await verifyUnlockToken(slug, token))) {
      return NextResponse.redirect(new URL(`/r/${slug}/unlock`, request.url), 302);
    }
  }

  const destination = pickDestination(config);
  // The API only stores http(s) URLs and the DB now enforces it, but never
  // redirect a scanner to javascript:, data: or any other scheme regardless.
  if (!/^https?:\/\//i.test(destination)) {
    return statusPage(404, "Link not found", "This QR code doesn’t exist or has been removed.");
  }

  const h = request.headers;
  const userAgent = h.get("user-agent");
  after(async () => {
    // Skip crawler/preview/monitoring fetches — they resolve the redirect but
    // aren't real scans. Dedup of rapid repeats from one source is handled in
    // record_scan via the passed IP hash.
    if (isBotUserAgent(userAgent)) return;
    // Service role: 00022 revoked record_scan from anon so the count can only
    // move through this route's rate limit and bot filter.
    const { data } = await createServiceClient().rpc("record_scan", {
      p_slug: slug,
      // Cloudflare's visitor-location headers, added by the zone's
      // "Add visitor location headers" managed transform.
      p_country: h.get("cf-ipcountry"),
      p_region: h.get("cf-region-code"),
      p_city: h.get("cf-ipcity"),
      p_referer: h.get("referer"),
      p_ip_hash: ip === "unknown" ? null : await hashIp(ip),
    });
    const row = (Array.isArray(data) ? data[0] : data) as
      | { scan_count: number; user_id: string }
      | undefined;
    if (row?.user_id) {
      const count = Number(row.scan_count);
      const milestone = crossedMilestone(count - 1, count);
      if (milestone) {
        await dispatchEvent(row.user_id, "scan.threshold", { slug, scan_count: count, milestone });
      }
    }
  });

  return NextResponse.redirect(destination, 302);
}
