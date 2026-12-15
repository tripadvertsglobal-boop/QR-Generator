import type { Metadata } from "next";
import { siteConfig } from "@/site.config";
import { ORG_ID, absoluteUrl, breadcrumbSchema, graph, pageMetadata, planOffers } from "@/lib/seo";
import MarketingShell from "../_components/MarketingShell";
import JsonLd from "../_components/JsonLd";
import PlanCards from "./PlanCards";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description: `${siteConfig.pricing.subheading} ${siteConfig.pricing.plans[0].features[0]} free, no credit card required.`,
  path: "/pricing",
});

export default function PricingPage() {
  const { pricing } = siteConfig;

  return (
    <MarketingShell>
      <JsonLd
        data={graph(
          breadcrumbSchema([{ name: "Pricing", path: "/pricing" }]),
          {
            "@type": "Product",
            "@id": absoluteUrl("/pricing#product"),
            name: siteConfig.company.name,
            description: siteConfig.company.description,
            brand: { "@id": ORG_ID },
            // Shared with the homepage's SoftwareApplication so both pages
            // advertise the same prices and the same availability.
            offers: planOffers(),
          },
        )}
      />
      <section className="mx-auto w-full max-w-6xl px-6 pt-20 pb-12 text-center sm:pt-28">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {pricing.heading}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
          {pricing.subheading}
        </p>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-24">
        <PlanCards heading="h2" />
      </section>
    </MarketingShell>
  );
}
