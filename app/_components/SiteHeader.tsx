"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/site.config";
import SignOutButton from "@/app/dashboard/SignOutButton";
import { useAuth } from "./AuthProvider";

export default function SiteHeader() {
  const { user } = useAuth();
  const pathname = usePathname();

  // Public scan / password-unlock interstitials (/r/...) are standalone pages
  // for people who scanned a code — they get no app chrome. The /dashboard
  // surface has its own shell (sidebar/drawer), so the marketing header is
  // suppressed there too.
  if (pathname?.startsWith("/r/") || pathname?.startsWith("/dashboard")) return null;

  // The landing page is a single scrolling page: its sections get in-page
  // links (wide screens only, to keep the phone header to three items).
  const onLanding = pathname === "/";

  return (
    <header className="sticky top-0 z-10 border-b-2 border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link
          href={user ? "/dashboard" : "/"}
          className="shrink-0 text-base font-extrabold tracking-tight text-foreground no-underline sm:text-lg"
        >
          {siteConfig.company.name}
        </Link>
        <nav className="flex items-center gap-4 text-sm sm:gap-6">
          {onLanding &&
            [
              ["#features", "Features"],
              ["#how-it-works", "How it works"],
              ["#faq", "FAQ"],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="hidden text-muted no-underline hover:text-brand md:inline"
              >
                {label}
              </a>
            ))}
          {/* Pricing is pre-sale marketing — hidden once a user is signed in. */}
          {!user && (
            <Link
              href={onLanding ? "#pricing" : "/pricing"}
              className="text-muted no-underline hover:text-brand"
            >
              Pricing
            </Link>
          )}
          <Link href="/docs" className="text-muted no-underline hover:text-brand">
            Docs
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="text-muted no-underline hover:text-brand">
                Dashboard
              </Link>
              <Link
                href="/dashboard/account"
                className="text-muted no-underline hover:text-brand"
              >
                Account
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link
              href={siteConfig.links.logIn}
              className="px-3.5 py-2 font-extrabold no-underline text-[var(--brand-fg)] [background:var(--brand)] hover:[background:var(--brand-hover)]"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
