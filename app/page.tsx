import Link from "next/link";
import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { guides } from "@/content/guides";
import { ORG_ID, absoluteUrl, faqSchema, graph, pageMetadata, planOffers } from "@/lib/seo";
import MarketingShell from "./_components/MarketingShell";
import JsonLd from "./_components/JsonLd";
import PlanCards from "./pricing/PlanCards";
import {
  AnalyticsScene,
  ApiScene,
  CtaScene,
  CubeGlyph,
  EditScene,
  HeroScene,
  SheetsGlyph,
  StepsRule,
  TilesGlyph,
} from "./_components/landing/scenes";

// The homepage targets the head term ("dynamic QR code generator"), so the
// title leads with what the product is rather than the brand name.
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Dynamic QR Code Generator with Scan Analytics",
    description: siteConfig.company.description,
    path: "/",
  }),
  // The one page whose <title> should not have the brand appended twice — the
  // brand is already the site name in search results.
  title: {
    absolute: `${siteConfig.company.name} — Dynamic QR Code Generator with Scan Analytics`,
  },
};

const primaryCta =
  "inline-block px-5 py-3 text-sm font-extrabold text-[var(--brand-fg)] no-underline [background:var(--brand)] hover:[background:var(--brand-hover)]";
const secondaryCta =
  "inline-block border-2 border-foreground px-5 py-[10px] text-sm font-extrabold no-underline hover:bg-foreground hover:text-background";
const textLink = "inline-block text-sm font-extrabold text-[var(--brand)] hover:underline";

// Facts only — each one is enforced by the product or stated in the FAQ.
const FACTS = [
  { value: "~1s", label: "to repoint a printed code" },
  { value: "3", label: "dynamic codes free, no card" },
  { value: "100", label: "codes per bulk API call" },
  { value: "0", label: "raw IP addresses stored" },
];

const STEPS = [
  {
    title: "Create",
    body: "Paste the destination URL. You get a short tracking link and a print-ready QR code as SVG or PNG.",
  },
  {
    title: "Print",
    body: "Put it on menus, packaging, signage or slides. The pattern only ever encodes your short link.",
  },
  {
    title: "Track & edit",
    body: "Watch the scans come in, and change where the code points whenever you like. Nothing gets reprinted.",
  },
];

// The secondary features, each with its own small animated glyph.
const GLYPHS: Record<string, () => React.ReactNode> = {
  "Organized at scale": SheetsGlyph,
  "Bulk export": TilesGlyph,
  "Private & secure": CubeGlyph,
};

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--brand)]">
      <span className="h-2 w-2 [background:var(--brand)]" />
      {children}
    </p>
  );
}

function Showcase({
  label,
  title,
  scene,
  flip = false,
  children,
}: {
  label: string;
  title: string;
  scene: React.ReactNode;
  flip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid items-center gap-6 border-t-2 border-border py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
      <div className={flip ? "lg:order-2" : undefined}>
        <Label>{label}</Label>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
        <div className="mt-6 space-y-4 text-muted">{children}</div>
      </div>
      {scene}
    </div>
  );
}

export default function LandingPage() {
  const { hero, features, useCases, faq, links, company, pricing } = siteConfig;

  return (
    <MarketingShell>
      <JsonLd
        data={graph(
          {
            "@type": "SoftwareApplication",
            "@id": absoluteUrl("/#app"),
            name: company.name,
            applicationCategory: "BusinessApplication",
            applicationSubCategory: "QR Code Generator",
            operatingSystem: "Web browser",
            description: company.description,
            url: absoluteUrl(),
            publisher: { "@id": ORG_ID },
            featureList: features.map((f) => f.title),
            // Every tier is self-serve through Stripe Checkout, so all three
            // are advertised. planOffers() reads the same site.config plans the
            // pricing section renders and honours the per-plan `available` flag.
            offers: planOffers(),
          },
          faqSchema("/#faq", faq),
        )}
      />

      {/* Hero */}
      <section className="overflow-x-clip">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-4 px-6 pt-14 pb-10 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:pb-16">
          <div>
            <Label>Dynamic QR code generator</Label>
            <h1 className="mt-5 text-5xl leading-[0.98] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
              {hero.headline}
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">{hero.subheadline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={links.signUp} className={primaryCta}>
                {hero.primaryCta}
              </Link>
              <a href="#pricing" className={secondaryCta}>
                {hero.secondaryCta}
              </a>
            </div>
          </div>
          <HeroScene />
        </div>
      </section>

      {/* Facts strip */}
      <section className="border-y-2 border-border bg-surface">
        <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 px-6 lg:grid-cols-4">
          {FACTS.map((fact, i) => (
            <div
              key={fact.label}
              className={`py-6 lg:px-6 ${i % 2 ? "pl-6" : ""} ${i > 0 ? "lg:border-l-2 lg:border-border" : "lg:pl-0"} ${i % 2 ? "border-l-2 border-border" : ""} ${i > 1 ? "border-t-2 border-border lg:border-t-0" : ""}`}
            >
              <dt className="sr-only">{fact.label}</dt>
              <dd>
                <span className="block text-3xl font-extrabold sm:text-4xl">{fact.value}</span>
                <span className="mt-1 block text-sm text-muted">{fact.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Features: the three headline features as 3D showcases. The first two
          carry the explanatory copy search engines need to understand what this
          page is for, under the headings it ranks for. */}
      <section id="features" className="scroll-mt-16 overflow-x-clip">
        <div className="mx-auto w-full max-w-6xl px-6 [&>:first-child]:border-t-0">
          <Showcase label={features[0].title} title="What makes a QR code dynamic?" scene={<EditScene />}>
            <p>
              A static QR code encodes your destination directly into the pattern. It works
              forever, but it can never change — if the link moves, every printed copy is
              dead paper.
            </p>
            <p>
              A dynamic QR code encodes a short tracking link that you control instead. The
              printed pattern never has to change, so you can repoint it whenever you like,
              schedule when it goes live, put it behind a password, or split scans across two
              landing pages to see which one wins. Because every scan passes through a link
              you own, it is also the only kind of QR code that can be measured at all.
            </p>
            <p>
              The short link keeps the pattern coarse too, which matters more than people
              expect: fewer, larger modules survive small print, curved surfaces, and bad
              lighting far better than a dense grid encoding a long URL.
            </p>
            <Link href="/guides/dynamic-vs-static-qr-codes" className={textLink}>
              Read the full comparison →
            </Link>
          </Showcase>

          <Showcase
            flip
            label={features[1].title}
            title="How QR code scan tracking works"
            scene={<AnalyticsScene />}
          >
            <p>
              Because every scan passes through a short link on our domain before it reaches
              your page, we can count it. You see a running total per code, a day-by-day trend
              you can chart over any window up to a year, and where the scans came from — no
              tracking pixel, no app, nothing to add to your landing page.
            </p>
            <p>
              The count is filtered, not raw. Crawlers and the link-preview bots that fire when
              someone pastes your link into a chat app are discarded, and repeat hits from the
              same source are collapsed, so the number you read is people rather than requests.
              Raw IP addresses are never stored.
            </p>
            <Link href="/qr-code-tracking" className={textLink}>
              How to track QR code scans →
            </Link>
          </Showcase>

          <Showcase label={features[3].title} title="Automate it with the API" scene={<ApiScene />}>
            <p>{features[3].description}</p>
            <p>
              Create up to 100 codes in one request, get back each tracking URL and a
              print-ready SVG, and receive a webhook when a code is created, updated, deleted
              or crosses a scan threshold. API access comes with the Pro and Business plans.
            </p>
            <Link href="/docs" className={textLink}>
              Read the API docs →
            </Link>
          </Showcase>

          <div className="grid border-t-2 border-border md:grid-cols-3">
            {features
              .filter((f) => f.title in GLYPHS)
              .map((feature, i) => {
                const Glyph = GLYPHS[feature.title];
                return (
                  <div
                    key={feature.title}
                    className={`py-10 md:px-8 ${i > 0 ? "border-t-2 border-border md:border-t-0 md:border-l-2" : "md:pl-0"}`}
                  >
                    <Glyph />
                    <h3 className="mt-4 text-xl font-extrabold">{feature.title}</h3>
                    <p className="mt-2 text-muted">{feature.description}</p>
                  </div>
                );
              })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-16 border-t-2 border-border bg-surface">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
          <Label>How it works</Label>
          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Print it once. Change it whenever you like.
          </h2>
          <div className="mt-12 bg-border">
            <StepsRule />
          </div>
          <ol className="grid gap-10 pt-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <p className="text-5xl font-extrabold text-[var(--brand)]">0{i + 1}</p>
                <h3 className="mt-3 text-xl font-extrabold">{step.title}</h3>
                <p className="mt-2 text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Use cases */}
      <section id="use-cases" className="scroll-mt-16 border-t-2 border-border">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
          <Label>Use cases</Label>
          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            What people use dynamic QR codes for
          </h2>
          <div className="mt-12 grid border-t-2 border-l-2 border-border sm:grid-cols-2 lg:grid-cols-3">
            {useCases.map((useCase, i) => (
              <div key={useCase.title} className="border-r-2 border-b-2 border-border p-6">
                <p className="text-xs font-extrabold text-muted-2">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 text-lg font-extrabold">{useCase.title}</h3>
                <p className="mt-2 text-sm text-muted">{useCase.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 border-t-2 border-border">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
          <Label>Pricing</Label>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {pricing.heading}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-muted">{pricing.subheading}</p>
          <div className="mt-12">
            <PlanCards heading="h3" />
          </div>
        </div>
      </section>

      {/* FAQ — kept visible because FAQPage structured data is only valid for
          questions a visitor can actually read on the page. */}
      <section id="faq" className="scroll-mt-16 border-t-2 border-border">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 sm:py-20 lg:grid-cols-[1fr_2fr]">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Label>FAQ</Label>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Frequently asked questions
            </h2>
            <p className="mt-4 text-muted">
              More detail in the{" "}
              <Link href="/docs" className="font-semibold text-foreground underline underline-offset-4">
                docs
              </Link>{" "}
              and the{" "}
              <Link href="/guides" className="font-semibold text-foreground underline underline-offset-4">
                guides
              </Link>
              .
            </p>
          </div>
          <dl className="divide-y-2 divide-border border-y-2 border-border">
            {faq.map((item) => (
              <div key={item.question} className="py-6">
                <dt className="text-base font-extrabold">{item.question}</dt>
                <dd className="mt-2 text-muted">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Guides — internal links so the deeper content gets crawled. */}
      <section className="border-t-2 border-border">
        <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
          <Label>Learn</Label>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Guides</h2>
          <ul className="mt-8 grid gap-x-10 border-t-2 border-border sm:grid-cols-2">
            {guides.map((guide) => (
              <li key={guide.slug} className="border-b-2 border-border">
                <Link
                  href={`/guides/${guide.slug}`}
                  className="flex items-center justify-between gap-4 py-4 font-semibold no-underline hover:text-[var(--brand)]"
                >
                  {guide.title}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-6 pb-16 sm:pb-20">
        <div className="mx-auto grid w-full max-w-6xl items-center overflow-hidden px-8 py-12 [background:var(--brand)] md:grid-cols-[1.4fr_1fr] md:px-12">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[var(--brand-fg)] sm:text-4xl">
              Ready to create your first QR code?
            </h2>
            <p className="mt-3 max-w-xl text-[var(--brand-fg)]/80">{company.description}</p>
            <Link
              href={links.signUp}
              className="mt-8 inline-block bg-background px-5 py-3 text-sm font-extrabold text-foreground no-underline hover:opacity-90"
            >
              {hero.primaryCta}
            </Link>
          </div>
          <CtaScene />
        </div>
      </section>
    </MarketingShell>
  );
}
