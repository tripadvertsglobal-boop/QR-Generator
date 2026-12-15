/**
 * Runs between `opennextjs-cloudflare build` and `deploy` (see `npm run deploy`)
 * so a local deploy never uploads the developer's .env.local.
 *
 * 1. OpenNext copies every value from .env, .env.local and .env.production(.local)
 *    into .open-next/cloudflare/next-env.mjs, which ships inside the Worker. That
 *    file is emptied here. Production config comes from wrangler.jsonc vars and
 *    Worker secrets, and Workers Builds has no env files, so this matches CI.
 * 2. Next inlines NEXT_PUBLIC_* into the browser bundle at build time, so a local
 *    build without the production values exported ships localhost and the testing
 *    Supabase project. The deploy is stopped if any .env.local NEXT_PUBLIC_* value
 *    that is not also in wrangler.jsonc appears in the static assets.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

writeFileSync(
  join(root, ".open-next/cloudflare/next-env.mjs"),
  "export const production = {};\nexport const development = {};\nexport const test = {};\n",
);

const envLocal = join(root, ".env.local");
if (existsSync(envLocal)) {
  const wrangler = readFileSync(join(root, "wrangler.jsonc"), "utf8");
  const leaks = readFileSync(envLocal, "utf8")
    .split("\n")
    .map((line) => line.match(/^(NEXT_PUBLIC_\w+)=["']?(.*?)["']?\s*$/))
    .filter((m) => m && m[2] && !wrangler.includes(m[2]));

  const assets = join(root, ".open-next/assets");
  for (const file of readdirSync(assets, { recursive: true })) {
    if (!/\.(js|html|json|css|txt)$/.test(file)) continue;
    const text = readFileSync(join(assets, file), "utf8");
    const hit = leaks.find(([, , value]) => text.includes(value));
    if (hit) {
      console.error(
        `Refusing to deploy: ${file} contains ${hit[1]} from .env.local. ` +
          "Export the production NEXT_PUBLIC_* values (wrangler.jsonc vars) and rebuild.",
      );
      process.exit(1);
    }
  }
}
