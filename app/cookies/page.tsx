import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { pageMetadata } from "@/lib/seo";
import LegalPage from "../_components/LegalPage";

const { company, contact } = siteConfig;

export const metadata: Metadata = pageMetadata({
  title: "Cookie Policy",
  description: `How ${company.name} uses cookies and similar technologies.`,
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      lastUpdated="December 15, 2026"
      intro={`This Cookie Policy explains how ${company.name} uses cookies and similar technologies when you visit our site or use our dashboard.`}
      sections={[
        {
          heading: "What cookies are",
          body: (
            <p>
              Cookies are small text files stored on your device. We only use
              cookies that the service needs in order to work.
            </p>
          ),
        },
        {
          heading: "Cookies we use",
          body: (
            <>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <strong>Sign-in cookies</strong> (names beginning{" "}
                  <code>sb-</code>) — set by our authentication provider, Supabase,
                  when you sign in, to keep you signed in. Essential.
                </li>
                <li>
                  <strong>Link unlock cookie</strong> (<code>ul_</code> followed by
                  the code&apos;s short link) — set when someone enters the password
                  for a password-protected QR code, so they aren&apos;t asked again.
                  It is only sent to that code&apos;s link and expires after one
                  hour. Essential.
                </li>
              </ul>
              <p className="mt-3">
                We do not use analytics, advertising, or preference cookies, and
                no third-party tracking scripts run on our pages.
              </p>
            </>
          ),
        },
        {
          heading: "Managing cookies",
          body: (
            <p>
              Most browsers let you block or delete cookies through their
              settings. Blocking essential cookies may prevent you from signing
              in or using parts of the service.
            </p>
          ),
        },
        {
          heading: "Contact us",
          body: (
            <p>
              Questions about our use of cookies? Email us at{" "}
              <a
                href={`mailto:${contact.email}`}
                className="text-[var(--brand)] hover:underline"
              >
                {contact.email}
              </a>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
