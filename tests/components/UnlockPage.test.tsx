import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";

const { lookupSlugConfig } = vi.hoisted(() => ({ lookupSlugConfig: vi.fn() }));
vi.mock("@/lib/slug-lookup", () => ({ lookupSlugConfig }));

// Overrides the dom setup's next/navigation mock, which has no notFound.
const NOT_FOUND = new Error("NEXT_NOT_FOUND");
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), back: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw NOT_FOUND;
  },
}));

import UnlockPage from "@/app/r/[slug]/unlock/page";

const config = (over = {}) => ({
  destination_url: "https://example.com",
  is_active: true,
  active_from: null,
  active_until: null,
  has_password: true,
  ab: null,
  ...over,
});

beforeEach(() => vi.clearAllMocks());

// This page answered 200 for every slug, which is a soft 404 — Google crawls
// /r/* URLs from the external links customers put them behind, whatever
// robots.txt says (see app/robots.ts).
describe("password unlock interstitial", () => {
  it("404s for a slug that does not exist", async () => {
    lookupSlugConfig.mockResolvedValue(null);
    await expect(UnlockPage({ params: Promise.resolve({ slug: "nope" }) })).rejects.toBe(NOT_FOUND);
  });

  it("404s for a real slug that has no password gate", async () => {
    lookupSlugConfig.mockResolvedValue(config({ has_password: false }));
    await expect(UnlockPage({ params: Promise.resolve({ slug: "open" }) })).rejects.toBe(NOT_FOUND);
  });

  it("still renders the form for a password-gated slug", async () => {
    lookupSlugConfig.mockResolvedValue(config());
    render(await UnlockPage({ params: Promise.resolve({ slug: "gated" }) }));
    expect(screen.getByText("This link is password protected")).toBeInTheDocument();
    expect(lookupSlugConfig).toHaveBeenCalledWith("gated");
  });
});
