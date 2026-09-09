import { notFound } from "next/navigation";
import { lookupSlugConfig } from "@/lib/slug-lookup";
import PasswordForm from "./PasswordForm";

// Public interstitial for password-gated links.
//
// The slug is resolved before the form renders. Without that this route
// answered 200 for every slug, including ones /r/<slug> answers 404 for, which
// is a soft 404 — and `/r/*` URLs are the ones customers put in front of
// strangers, so they are exactly the URLs that get crawled from an external
// link despite the robots.txt block (see app/robots.ts).
export default async function UnlockPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Not password-gated is as much a dead URL here as not existing: the gate is
  // the only thing this page is for.
  const config = await lookupSlugConfig(slug);
  if (!config?.has_password) notFound();

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <PasswordForm slug={slug} />
    </main>
  );
}
