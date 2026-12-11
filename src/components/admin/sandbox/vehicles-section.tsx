"use client";

import { useState } from "react";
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
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/page-header";
import { SandboxImage } from "@/components/admin/sandbox/sandbox-image";
import { VehicleRowActions } from "@/components/admin/vehicle-row-actions";
import { AvailabilityBadge } from "@/components/availability-badge";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { useSandbox } from "@/lib/sandbox/context";
import { selectAdminVehicles } from "@/lib/sandbox/selectors";
import type { VehicleStatus } from "@/lib/types";
import {
  cn,
  formatPriceShort,
  formatRelativeDate,
} from "@/lib/utils";

export function VehiclesSection() {
  const {
    data,
    removeVehicle,
    setVehicleStatus,
    setVehicleFeatured,
  } = useSandbox();

  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [availability, setAvailability] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const result = selectAdminVehicles(data.vehicles, {
    q,
    status,
    availability,
    sort,
    page,
    perPage: 10,
  });

  const filtersActive = Boolean(q || status || availability);

  const resetPage = () => setPage(1);

  const handleDelete = async (formData: FormData) => {
    const id = String(formData.get("id") ?? "");
    if (!id) return;
    removeVehicle(id);
    toast.success("Vehicle deleted from this browser.");
  };

  const handleTogglePublished = async (formData: FormData) => {
    const id = String(formData.get("id") ?? "");
    const next = formData.get("status");
    if (!id || (next !== "published" && next !== "draft")) return;
    setVehicleStatus(id, next as VehicleStatus);
  };

  const handleToggleFeatured = async (formData: FormData) => {
    const id = String(formData.get("id") ?? "");
    if (!id) return;
    setVehicleFeatured(id, formData.get("featured") === "true");
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Inventory"
        title="Vehicles"
        description="Create, publish and manage every car in this browser's copy of the collection."
        actions={
          <Button asChild size="sm">
            <Link href="/admin/vehicles/new">
              <Plus className="size-4" />
              New vehicle
            </Link>
          </Button>
        }
      />

      <div className="admin-panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={q}
              onChange={(event) => {
                setQ(event.target.value);
                resetPage();
              }}
              placeholder="Search make, model, stock reference…"
              aria-label="Search vehicles"
              className="h-10 w-full rounded-lg border border-line bg-paper pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <FormSelect
              ariaLabel="Filter by status"
              variant="compact"
              className="w-auto text-xs"
              value={status}
              onValueChange={(value) => {
                setStatus(value);
                resetPage();
              }}
              options={[
                { value: "", label: "All statuses" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
              ]}
            />
            <FormSelect
              ariaLabel="Filter by availability"
              variant="compact"
              className="w-auto text-xs"
              value={availability}
              onValueChange={(value) => {
                setAvailability(value);
                resetPage();
              }}
              options={[
                { value: "", label: "All availability" },
                { value: "available", label: "Available" },
                { value: "reserved", label: "Reserved" },
                { value: "sold", label: "Sold" },
              ]}
            />
            <FormSelect
              ariaLabel="Sort vehicles"
              variant="compact"
              className="w-auto text-xs"
              value={sort}
              onValueChange={(value) => {
                setSort(value);
                resetPage();
              }}
              options={[
                { value: "newest", label: "Newest first" },
                { value: "oldest", label: "Oldest first" },
                { value: "price-asc", label: "Price: low to high" },
                { value: "price-desc", label: "Price: high to low" },
                { value: "year-desc", label: "Model year" },
                { value: "mileage-asc", label: "Lowest mileage" },
              ]}
            />
            {filtersActive && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setStatus("");
                  setAvailability("");
                  resetPage();
                }}
                className="inline-flex items-center gap-1 text-[0.66rem] font-medium text-ember hover:underline"
              >
                <Trash2 className="size-3" />
                Clear
              </button>
            )}
          </div>
        </div>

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
                  <th className="px-3 py-3 text-center font-semibold">
                    Featured
                  </th>
                  <th className="px-3 py-3 font-semibold">Updated</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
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
                            <SandboxImage
                              src={vehicle.images[0].url}
                              alt=""
                              sizes="48px"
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
                          actions={{
                            togglePublished: handleTogglePublished,
                            toggleFeatured: handleToggleFeatured,
                            deleteVehicle: handleDelete,
                          }}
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
              <button
                type="button"
                onClick={() => setPage(Math.max(1, result.page - 1))}
                disabled={result.page === 1}
                aria-label="Previous page"
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border border-line",
                  result.page === 1
                    ? "pointer-events-none opacity-40"
                    : "hover:border-ink",
                )}
              >
                <ArrowLeft className="size-3.5" />
              </button>
              <span className="px-2">
                Page {result.page} of {result.totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage(Math.min(result.totalPages, result.page + 1))
                }
                disabled={result.page === result.totalPages}
                aria-label="Next page"
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border border-line",
                  result.page === result.totalPages
                    ? "pointer-events-none opacity-40"
                    : "hover:border-ink",
                )}
              >
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-[0.65rem] text-ink-muted">
        <CheckCircle2 className="size-3.5 text-success" />
        Changes are saved in this browser and never reach the public site.
      </p>
    </>
  );
}
