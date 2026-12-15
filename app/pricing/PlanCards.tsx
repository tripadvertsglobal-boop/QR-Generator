import Link from "next/link";
import { siteConfig } from "@/site.config";
import { createUserClient } from "@/lib/supabase/server";
import CheckoutButton from "./CheckoutButton";

// The plan grid, shared by /pricing and the landing page's pricing section.
// `heading` is the level of each plan's name under the page's own headings.
export default async function PlanCards({ heading: Heading }: { heading: "h2" | "h3" }) {
  // A comped account — paid plan, no Stripe customer — must not reach Checkout.
  // Creating a session stamps a stripe_customer_id (see the billing checkout
  // route), and that column is exactly what lets a later subscription event
  // match the row and overwrite a plan that was granted by hand. Holds their
  // tier, or null for everyone else. RLS scopes the read to the caller, and a
  // signed-out visitor simply gets no row.
  const supabase = await createUserClient();
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("plan, stripe_customer_id")
    .maybeSingle();
  const compedPlan =
    profile && profile.plan !== "free" && !profile.stripe_customer_id
      ? (profile.plan as string)
      : null;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {siteConfig.pricing.plans.map((plan) => (
        <div
          key={plan.name}
          className={`flex flex-col p-8 ${
            plan.highlighted
              ? "border-2 border-[var(--brand)]"
              : "border-2 border-border"
          }`}
        >
          {plan.highlighted && (
            <span className="mb-4 inline-block w-fit px-3 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-[var(--brand-fg)] [background:var(--brand)]">
              Most popular
            </span>
          )}
          <Heading className="text-lg font-semibold">{plan.name}</Heading>
          <p className="mt-1 text-sm text-muted">{plan.description}</p>
          <div className="mt-6 flex items-baseline gap-1">
            <span className="text-4xl font-bold">{plan.price}</span>
            <span className="text-sm text-muted-2">{plan.period}</span>
          </div>

          <ul className="mt-8 flex-1 space-y-3 text-sm">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-2">
                <span className="text-[var(--brand)]">✓</span>
                <span className="text-muted">{feature}</span>
              </li>
            ))}
          </ul>

          {!plan.available ? (
            <div className="mt-8">
              <p
                aria-disabled="true"
                className="cursor-not-allowed rounded-md border border-border px-4 py-2.5 text-center text-sm font-medium text-muted-2"
              >
                {plan.cta}
              </p>
              <p className="mt-2 text-center text-xs text-muted-2">
                This plan isn’t open for sign-up right now.
              </p>
            </div>
          ) : plan.plan === "free" ? (
            <Link
              href={plan.href}
              className={`mt-8 rounded-md px-4 py-2.5 text-center text-sm font-medium ${
                plan.highlighted
                  ? "text-[var(--brand-fg)] [background:var(--brand)] hover:[background:var(--brand-hover)]"
                  : "border border-border hover:border-border-strong"
              }`}
            >
              {plan.cta}
            </Link>
          ) : compedPlan ? (
            // Same treatment as a closed tier: the CTA is present but inert,
            // so the page still reads as a price list rather than looking
            // broken.
            <div className="mt-8">
              <p
                aria-disabled="true"
                className="cursor-not-allowed rounded-md border border-border px-4 py-2.5 text-center text-sm font-medium text-muted-2"
              >
                {plan.plan === compedPlan ? "Current plan" : plan.cta}
              </p>
              <p className="mt-2 text-center text-xs text-muted-2">
                {plan.plan === compedPlan
                  ? "This is your current plan."
                  : "Your plan is managed for you — contact support to change it."}
              </p>
            </div>
          ) : (
            // Paid tiers go through Stripe Checkout rather than a link —
            // the session has to be created server-side against the
            // caller's account.
            <CheckoutButton
              plan={plan.plan}
              label={plan.cta}
              highlighted={plan.highlighted}
            />
          )}
        </div>
      ))}
    </div>
  );
}
