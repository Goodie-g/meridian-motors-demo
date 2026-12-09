import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, SearchX, X } from "lucide-react";

import {
  InventoryFilterPanel,
  InventorySearch,
  InventorySort,
  MobileFilters,
} from "@/components/inventory-controls";
import { PageHero } from "@/components/page-hero";
import { VehicleCard } from "@/components/vehicle-card";
import { Button } from "@/components/ui/button";
import {
  getInventoryFacets,
  getPublishedVehicles,
} from "@/lib/data/repository";
import {
  buildHref,
  flattenSearchParams,
  hasInventoryFilters,
  parseInventoryFilters,
  type RawSearchParams,
} from "@/lib/search-params";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const raw = await searchParams;
  const query = flattenSearchParams(raw);
  const filtered = hasInventoryFilters(query);
  return {
    title: "Inventory",
    description:
      "Browse inspected new and pre-owned vehicles available at Meridian Motors in Dar es Salaam. Filter by make, body style, budget and more.",
    alternates: {
      canonical: filtered ? "/inventory" : "/inventory",
    },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

function activeChips(query: Record<string, string>) {
  const chips: { key: string; label: string }[] = [];
  const add = (key: string, label?: string) => {
    if (query[key] && label) chips.push({ key, label });
  };
  add("q", query.q ? `“${query.q}”` : undefined);
  add("category", query.category ? query.category : undefined);
  add("make", query.make);
  add("bodyType", query.bodyType);
  add("condition", query.condition);
  add("transmission", query.transmission);
  add("fuelType", query.fuelType);
  if (query.minYear) chips.push({ key: "minYear", label: `From ${query.minYear}` });
  if (query.maxYear) chips.push({ key: "maxYear", label: `Up to ${query.maxYear}` });
  if (query.minPrice)
    chips.push({
      key: "minPrice",
      label: `Above ${Number(query.minPrice).toLocaleString("en-US")}`,
    });
  if (query.maxPrice)
    chips.push({
      key: "maxPrice",
      label: `Below ${Number(query.maxPrice).toLocaleString("en-US")}`,
    });
  return chips;
}

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const raw = await searchParams;
  const query = flattenSearchParams(raw);
  const filters = parseInventoryFilters(query);

  const [result, facets] = await Promise.all([
    getPublishedVehicles(filters),
    getInventoryFacets(),
  ]);

  const chips = activeChips(query);
  const pageNumbers = Array.from(
    { length: result.totalPages },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      page === 1 ||
      page === result.totalPages ||
      Math.abs(page - result.page) <= 1,
  );

  return (
    <>
      <PageHero
        eyebrow="The collection"
        breadcrumb="Inventory"
        title="Cars in"
        accent="stock."
        description="Every vehicle below has been inspected, photographed and documented in-house. Prices are transparent and include preparation — no surprises at handover."
      >
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.66rem] font-medium uppercase tracking-[0.13em] text-ink-muted">
          <span>{facets.total} vehicles</span>
          <span className="size-1 rounded-full bg-line" />
          <span>{facets.makes.length} marques</span>
          <span className="size-1 rounded-full bg-line" />
          <span>
            {facets.minYear}–{facets.maxYear}
          </span>
        </div>
      </PageHero>

      <section className="container-x py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-12">
          <aside className="hidden lg:block">
            <div className="sticky top-28">
              <div className="mb-5 flex items-center justify-between border-b border-line pb-3">
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-ink">
                  Refine the list
                </p>
              </div>
              <InventoryFilterPanel facets={facets} query={query} />
            </div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <MobileFilters
                  facets={facets}
                  query={query}
                  resultCount={result.total}
                />
                <p className="text-sm text-ink-soft">
                  <span className="font-semibold text-ink">{result.total}</span>{" "}
                  {result.total === 1 ? "vehicle" : "vehicles"}
                  {filters.q ? ` for “${filters.q}”` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <InventorySearch query={query} total={facets.total} />
                <InventorySort query={query} />
              </div>
            </div>

            {chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-4">
                {chips.map((chip) => (
                  <Link
                    key={chip.key}
                    href={buildHref(
                      "/inventory",
                      query,
                      { [chip.key]: undefined, page: undefined },
                    )}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-[0.66rem] font-medium capitalize text-ink-soft transition-colors hover:border-ink hover:text-ink"
                  >
                    {chip.label}
                    <X className="size-3 text-ink-muted group-hover:text-ember" />
                  </Link>
                ))}
                <Link
                  href="/inventory"
                  className="text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-ember hover:underline"
                >
                  Clear all
                </Link>
              </div>
            )}

            {result.vehicles.length === 0 ? (
              <div className="flex min-h-[26rem] flex-col items-center justify-center rounded-xl border border-dashed border-line bg-paper/50 px-6 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-sand">
                  <SearchX className="size-6 text-ink-muted" />
                </span>
                <h2 className="mt-5 text-xl font-medium tracking-tight text-ink">
                  Nothing matches those filters — yet.
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
                  Try widening the budget or body style. If you are looking for
                  something specific, our sourcing team can find it.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/inventory">Clear filters</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/contact">Request a vehicle</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid gap-x-6 gap-y-10 pt-7 sm:grid-cols-2 xl:grid-cols-3">
                {result.vehicles.map((vehicle, index) => (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    priority={index < 3}
                  />
                ))}
              </div>
            )}

            {result.totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-14 flex items-center justify-between border-t border-line pt-6"
              >
                <Link
                  href={buildHref("/inventory", query, {
                    page: Math.max(1, result.page - 1),
                  })}
                  aria-disabled={result.page === 1}
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]",
                    result.page === 1
                      ? "pointer-events-none text-ink-muted/40"
                      : "text-ink hover:text-ember",
                  )}
                >
                  <ArrowLeft className="size-4" />
                  Previous
                </Link>

                <div className="flex items-center gap-1">
                  {pageNumbers.map((page, index) => {
                    const previous = pageNumbers[index - 1];
                    return (
                      <span key={page} className="flex items-center gap-1">
                        {previous && page - previous > 1 && (
                          <span className="px-1 text-ink-muted">…</span>
                        )}
                        <Link
                          href={buildHref("/inventory", query, { page })}
                          aria-current={page === result.page ? "page" : undefined}
                          className={cn(
                            "flex size-9 items-center justify-center rounded-full text-xs font-medium transition-colors",
                            page === result.page
                              ? "bg-ink text-paper"
                              : "text-ink-soft hover:bg-sand",
                          )}
                        >
                          {page}
                        </Link>
                      </span>
                    );
                  })}
                </div>

                <Link
                  href={buildHref("/inventory", query, {
                    page: Math.min(result.totalPages, result.page + 1),
                  })}
                  aria-disabled={result.page === result.totalPages}
                  className={cn(
                    "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]",
                    result.page === result.totalPages
                      ? "pointer-events-none text-ink-muted/40"
                      : "text-ink hover:text-ember",
                  )}
                >
                  Next
                  <ArrowRight className="size-4" />
                </Link>
              </nav>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="container-x flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <p className="eyebrow mb-2">Can’t see the one?</p>
            <p className="display text-2xl md:text-3xl">
              We source to order across{" "}
              <span className="serif-accent text-ember">three continents.</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/services#vehicle-sourcing">How sourcing works</Link>
            </Button>
            <Button asChild>
              <Link href="/contact">Start a request</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
