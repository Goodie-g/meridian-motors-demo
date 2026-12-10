import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CarFront,
  CheckCircle2,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";

import { AdminPageHeader } from "@/components/admin/page-header";
import { VehicleRowActions } from "@/components/admin/vehicle-row-actions";
import { AvailabilityBadge } from "@/components/availability-badge";
import { Button } from "@/components/ui/button";
import { getAdminVehicles } from "@/lib/data/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  buildHref,
  firstValue,
  flattenSearchParams,
  parseAdminVehicleFilters,
  type RawSearchParams,
} from "@/lib/search-params";
import {
  cn,
  formatPriceShort,
  formatRelativeDate,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Vehicles" };
export const dynamic = "force-dynamic";

export default async function AdminVehiclesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  if (isSupabaseConfigured()) return null;
  const raw = await searchParams;
  const query = flattenSearchParams(raw);
  const filters = parseAdminVehicleFilters(query);
  const result = await getAdminVehicles(filters);
  const saved = firstValue(raw.saved);
  const deleted = firstValue(raw.deleted);

  return (
    <>
      <AdminPageHeader
        eyebrow="Inventory"
        title="Vehicles"
        description="Create, publish and manage every car in the collection."
        actions={
          <Button asChild size="sm">
            <Link href="/admin/vehicles/new">
              <Plus className="size-4" />
              New vehicle
            </Link>
          </Button>
        }
      />

      {(saved || deleted) && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-success/20 bg-success/8 px-4 py-3 text-xs text-success">
          <CheckCircle2 className="size-4" />
          {deleted
            ? "The vehicle was deleted."
            : saved === "created"
              ? "Vehicle created successfully."
              : "Vehicle changes saved."}
        </div>
      )}

      <div className="admin-panel overflow-hidden">
        <form
          method="get"
          className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              name="q"
              defaultValue={query.q ?? ""}
              placeholder="Search make, model, stock reference…"
              aria-label="Search vehicles"
              className="h-10 w-full rounded-lg border border-line bg-paper pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              name="status"
              defaultValue={query.status ?? ""}
              aria-label="Filter by status"
              className="h-10 rounded-lg border border-line bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
            >
              <option value="">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <select
              name="availability"
              defaultValue={query.availability ?? ""}
              aria-label="Filter by availability"
              className="h-10 rounded-lg border border-line bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
            >
              <option value="">All availability</option>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
            </select>
            <select
              name="sort"
              defaultValue={query.sort ?? "newest"}
              aria-label="Sort vehicles"
              className="h-10 rounded-lg border border-line bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="year-desc">Model year</option>
              <option value="mileage-asc">Lowest mileage</option>
            </select>
            <Button type="submit" size="sm">
              Apply
            </Button>
            {(query.q || query.status || query.availability) && (
              <Link
                href="/admin/vehicles"
                className="inline-flex items-center gap-1 text-[0.66rem] font-medium text-ember hover:underline"
              >
                <Trash2 className="size-3" />
                Clear
              </Link>
            )}
          </div>
        </form>

        {result.vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-sand">
              <CarFront className="size-5 text-ink-muted" />
            </span>
            <p className="mt-4 text-sm font-medium text-ink">
              No vehicles match those filters.
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Try clearing the search or adding a new vehicle.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/admin/vehicles/new">Add a vehicle</Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[58rem] text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-sand/25 text-[0.6rem] uppercase tracking-[0.12em] text-ink-muted">
                  <th className="px-4 py-3 font-semibold">Vehicle</th>
                  <th className="px-3 py-3 font-semibold">Price</th>
                  <th className="px-3 py-3 font-semibold">Status</th>
                  <th className="px-3 py-3 font-semibold">Availability</th>
                  <th className="px-3 py-3 text-center font-semibold">Featured</th>
                  <th className="px-3 py-3 font-semibold">Updated</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.vehicles.map((vehicle) => (
                  <tr
                    key={vehicle.id}
                    className={cn(
                      "transition-colors hover:bg-sand/20",
                      vehicle.status === "draft" && "bg-ink/[0.015]",
                    )}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                          {vehicle.images[0] ? (
                            <Image
                              src={vehicle.images[0].url}
                              alt=""
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <CarFront className="absolute inset-0 m-auto size-4 text-ink-muted" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/vehicles/${vehicle.id}/edit`}
                            className="block truncate font-medium text-ink hover:text-ember"
                          >
                            {vehicle.make} {vehicle.model}
                          </Link>
                          <p className="mt-0.5 text-[0.65rem] text-ink-muted">
                            {vehicle.year} · {vehicle.bodyType} ·{" "}
                            {vehicle.stockReference}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 font-medium text-ink">
                      {formatPriceShort(vehicle.price, vehicle.currency)}
                    </td>
                    <td className="px-3 py-3">
                      {vehicle.status === "published" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-success">
                          <span className="size-1.5 rounded-full bg-current" />
                          Live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/6 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.1em] text-ink-muted">
                          <span className="size-1.5 rounded-full bg-current" />
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <AvailabilityBadge availability={vehicle.availability} />
                    </td>
                    <td className="px-3 py-3 text-center">
                      {vehicle.isFeatured ? (
                        <Star className="mx-auto size-4 fill-ember text-ember" />
                      ) : (
                        <Star className="mx-auto size-4 text-ink-muted/25" />
                      )}
                    </td>
                    <td className="px-3 py-3 text-[0.68rem] text-ink-muted">
                      {formatRelativeDate(vehicle.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end">
                        <VehicleRowActions
                          id={vehicle.id}
                          slug={vehicle.slug}
                          make={vehicle.make}
                          model={vehicle.model}
                          status={vehicle.status}
                          availability={vehicle.availability}
                          isFeatured={vehicle.isFeatured}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-4 py-3 text-[0.68rem] text-ink-muted sm:flex-row">
          <p>
            Showing {result.vehicles.length} of {result.total} vehicles
          </p>
          {result.totalPages > 1 && (
            <div className="flex items-center gap-1">
              <Link
                href={buildHref("/admin/vehicles", query, {
                  page: Math.max(1, result.page - 1),
                })}
                aria-disabled={result.page === 1}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border border-line",
                  result.page === 1
                    ? "pointer-events-none opacity-40"
                    : "hover:border-ink",
                )}
              >
                <ArrowLeft className="size-3.5" />
              </Link>
              <span className="px-2">
                Page {result.page} of {result.totalPages}
              </span>
              <Link
                href={buildHref("/admin/vehicles", query, {
                  page: Math.min(result.totalPages, result.page + 1),
                })}
                aria-disabled={result.page === result.totalPages}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border border-line",
                  result.page === result.totalPages
                    ? "pointer-events-none opacity-40"
                    : "hover:border-ink",
                )}
              >
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
