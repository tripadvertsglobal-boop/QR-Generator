import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { pageMetadata } from "@/lib/seo";
import LegalPage from "../_components/LegalPage";

const { company, contact } = siteConfig;

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${company.name} collects, uses, and protects your personal data.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="December 15, 2026"
      intro={`This Privacy Policy explains how ${company.name} ("we", "us") collects, uses, and shares information when you use our website, dashboard, and API, and when someone scans a QR code made with ${company.name}.`}
      sections={[
        {
          heading: "Information we collect",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Account data</strong> — your email address and password
                (stored only in hashed form by our authentication provider). If
                you sign in with Google, we also receive the name and profile
                picture Google shares.
              </li>
              <li>
                <strong>Billing data</strong> — paid plans are billed through
                Stripe. We send Stripe your email address and store your Stripe
                customer ID and subscription status. Card details go directly to
                Stripe; we never see or store them.
              </li>
              <li>
                <strong>Content you create</strong> — QR codes, destination
                URLs, folders, tags, webhook endpoints, and API keys (stored only
                as one-way hashes).
              </li>
              <li>
                <strong>Scan data</strong> — when one of your QR codes is
                scanned we record the time, an approximate location (country,
                region, and city, which our hosting provider derives from the
                scanner&apos;s IP address), the referring page if the browser
                sends one, and a keyed one-way hash of the IP address used to
                filter out repeat scans. We do not store the raw IP address or
                the device&apos;s user agent; the user agent is only checked at
                the moment of the scan to filter out bots and link previews.
              </li>
              <li>
                <strong>Security and audit logs</strong> — actions on your
                account (such as creating or deleting a code) are logged with a
                partially masked IP address and your browser&apos;s user agent.
              </li>
              <li>
                <strong>Technical data</strong> — our hosting provider processes
                IP addresses to deliver the service. To prevent abuse we use IP
                addresses as short-lived rate-limit keys, and we keep request
                logs (including your account ID and the page or API path
                requested) to operate and secure the service.
              </li>
            </ul>
          ),
        },
        {
          heading: "If you scanned a QR code",
          body: (
            <p>
              The owner of a QR code decides where it leads. When you scan one,
              we record the scan data described above so the owner can see how
              their code performs, including the approximate location of recent
              scans. We do not record your name, email address, phone number, or
              raw IP address. If the code is password-protected, entering the
              password sets a cookie described in our Cookie Policy.
            </p>
          ),
        },
        {
          heading: "How we use information",
          body: (
            <p>
              We use the information we collect to provide and maintain the
              service, show you the scan analytics for your codes, bill paid
              plans, secure the platform and prevent abuse, communicate with you
              about your account, and comply with our legal obligations. We do
              not use advertising or third-party analytics, and we do not sell
              your personal data.
            </p>
          ),
        },
        {
          heading: "Sharing and processors",
          body: (
            <>
              <p>
                We share data only with the providers that run parts of the
                service for us, and where required by law:
              </p>
              {/* Keep this list in step with the code: add Sentry here if
                  SENTRY_DSN is ever set (it would receive error reports). */}
              <ul className="mt-3 list-disc space-y-2 pl-5">
                <li>
                  <strong>Cloudflare</strong> — hosting, content delivery,
                  request logs, and the approximate location of scans.
                </li>
                <li>
                  <strong>Supabase</strong> — database and sign-in.
                </li>
                <li>
                  <strong>Upstash</strong> — caching and rate limiting.
                </li>
                <li>
                  <strong>Stripe</strong> — payments and subscription billing.
                </li>
                <li>
                  <strong>Google</strong> — Sign in with Google, if you choose
                  it, and Google Safe Browsing, which receives the destination
                  URLs you save so they can be checked for malware and phishing.
                </li>
              </ul>
            </>
          ),
        },
        {
          heading: "Data retention",
          body: (
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Account data and the content you create are kept while your
                account is active.
              </li>
              <li>
                Scan data is kept for as long as the QR code exists, and is
                deleted when you delete the code or your account.
              </li>
              <li>Audit logs are deleted after 90 days.</li>
              <li>Rate-limit records expire after about a minute.</li>
              <li>
                Deleting your account deletes your account data, codes, and their
                scan data. Stripe keeps billing records under its own legal
                obligations.
              </li>
            </ul>
          ),
        },
        {
          heading: "Your rights",
          body: (
            <p>
              Depending on your location, you may have the right to access,
              correct, export, or delete your personal data. You can export or
              delete your account data from your dashboard, or contact us to
              exercise these rights.
            </p>
          ),
        },
        {
          heading: "Contact us",
          body: (
            <p>
              Questions about this policy? Email us at{" "}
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
