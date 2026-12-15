import { createBrowserClient } from "@supabase/ssr";

/** Browser Supabase client for Client Components (login/signup forms). */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    // @supabase/ssr sets no Secure flag by default; never send the session over http.
    { cookieOptions: { secure: process.env.NODE_ENV === "production" } },
  );
}
