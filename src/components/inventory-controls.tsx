"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SORT_OPTIONS } from "@/lib/constants";
import type { InventoryFacets } from "@/lib/data/repository";
import { cn } from "@/lib/utils";

type Query = Record<string, string | undefined>;

function pushQuery(
  router: ReturnType<typeof useRouter>,
  query: Query,
  updates: Query,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...query, ...updates })) {
    if (value !== undefined && value !== "") params.set(key, value);
  }
  if (!("page" in updates)) params.delete("page");
  router.push(`/inventory${params.toString() ? `?${params}` : ""}`, {
    scroll: false,
  });
}

const categories = [
  { value: "", label: "All vehicles" },
  { value: "suv", label: "SUVs" },
  { value: "sedan", label: "Sedans" },
  { value: "hatchback", label: "Hatchbacks" },
  { value: "pickup", label: "Pickups" },
  { value: "luxury", label: "Luxury" },
  { value: "commercial", label: "Commercial" },
];

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

function NativeSelect({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
}) {
  return (
    <span className="relative block">
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full appearance-none rounded-lg border border-line bg-paper pl-3 pr-8 text-[0.82rem] text-ink focus:border-ink focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.label} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" />
    </span>
  );
}

export function InventoryFilterPanel({
  facets,
  query,
  onApplied,
}: {
  facets: InventoryFacets;
  query: Query;
  onApplied?: () => void;
}) {
  const router = useRouter();
  const [minPrice, setMinPrice] = useState(query.minPrice ?? "");
  const [maxPrice, setMaxPrice] = useState(query.maxPrice ?? "");

  const update = (updates: Query) => {
    pushQuery(router, query, updates);
    onApplied?.();
  };

  const yearOptions = (() => {
    const years: { value: string; label: string }[] = [];
    for (let year = facets.maxYear; year >= facets.minYear; year -= 1) {
      years.push({ value: String(year), label: String(year) });
    }
    return years;
  })();

  const activeCategory = query.category ?? query.bodyType?.toLowerCase() ?? "";

  return (
    <div className="space-y-7">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink">
            Category
          </p>
          {(query.category ||
            query.bodyType ||
            query.make ||
            query.minPrice ||
            query.maxPrice ||
            query.minYear ||
            query.maxYear ||
            query.transmission ||
            query.fuelType ||
            query.condition) && (
            <button
              type="button"
              onClick={() =>
                update({
                  category: undefined,
                  bodyType: undefined,
                  make: undefined,
                  minPrice: undefined,
                  maxPrice: undefined,
                  minYear: undefined,
                  maxYear: undefined,
                  transmission: undefined,
                  fuelType: undefined,
                  condition: undefined,
                  maxMileage: undefined,
                })
              }
              className="inline-flex items-center gap-1 text-[0.62rem] font-medium text-ember hover:underline"
            >
              <RotateCcw className="size-3" />
              Reset
            </button>
          )}
        </div>
        <div className="space-y-0.5">
          {categories.map((category) => {
            const active = activeCategory === category.value;
            return (
              <button
                key={category.label}
                type="button"
                onClick={() =>
                  update({
                    category: category.value || undefined,
                    bodyType: undefined,
                  })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[0.82rem] transition-colors",
                  active
                    ? "bg-ink text-paper"
                    : "text-ink-soft hover:bg-sand/60 hover:text-ink",
                )}
              >
                {category.label}
                {active && <span className="size-1.5 rounded-full bg-ember" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 border-t border-line pt-6">
        <Field label="Make">
          <NativeSelect
            ariaLabel="Filter by make"
            value={query.make ?? ""}
            onChange={(value) => update({ make: value || undefined })}
            options={[
              { value: "", label: "Any make" },
              ...facets.makes.map((make) => ({ value: make, label: make })),
            ]}
          />
        </Field>
        <Field label="Model year">
          <div className="grid grid-cols-2 gap-2">
            <NativeSelect
              ariaLabel="Minimum model year"
              value={query.minYear ?? ""}
              onChange={(value) => update({ minYear: value || undefined })}
              options={[
                { value: "", label: "From" },
                ...yearOptions,
              ]}
            />
            <NativeSelect
              ariaLabel="Maximum model year"
              value={query.maxYear ?? ""}
              onChange={(value) => update({ maxYear: value || undefined })}
              options={[
                { value: "", label: "To" },
                ...yearOptions,
              ]}
            />
          </div>
        </Field>
      </div>

      <div className="space-y-3 border-t border-line pt-6">
        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink">
          Budget (TZS)
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            update({
              minPrice: minPrice || undefined,
              maxPrice: maxPrice || undefined,
            });
          }}
          className="space-y-2"
        >
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Min"
              aria-label="Minimum price"
              value={minPrice}
              onChange={(event) => setMinPrice(event.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-paper px-3 text-[0.82rem] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:outline-none"
            />
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Max"
              aria-label="Maximum price"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              className="h-10 w-full rounded-lg border border-line bg-paper px-3 text-[0.82rem] text-ink placeholder:text-ink-muted/60 focus:border-ink focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg border border-line bg-paper py-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-ink"
          >
            Apply budget
          </button>
        </form>
      </div>

      <div className="space-y-3 border-t border-line pt-6">
        <Field label="Transmission">
          <NativeSelect
            ariaLabel="Filter by transmission"
            value={query.transmission ?? ""}
            onChange={(value) => update({ transmission: value || undefined })}
            options={[
              { value: "", label: "Any transmission" },
              ...["Automatic", "Manual", "CVT"].map((value) => ({
                value,
                label: value,
              })),
            ]}
          />
        </Field>
        <Field label="Fuel">
          <NativeSelect
            ariaLabel="Filter by fuel type"
            value={query.fuelType ?? ""}
            onChange={(value) => update({ fuelType: value || undefined })}
            options={[
              { value: "", label: "Any fuel" },
              ...["Petrol", "Diesel", "Hybrid", "Electric"].map((value) => ({
                value,
                label: value,
              })),
            ]}
          />
        </Field>
        <Field label="Condition">
          <NativeSelect
            ariaLabel="Filter by condition"
            value={query.condition ?? ""}
            onChange={(value) => update({ condition: value || undefined })}
            options={[
              { value: "", label: "Any condition" },
              ...["Certified Pre-Owned", "Used", "New"].map((value) => ({
                value,
                label: value,
              })),
            ]}
          />
        </Field>
      </div>

      <div className="rounded-xl bg-sand/50 p-4">
        <p className="text-xs font-medium text-ink">Cannot find it?</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          We source specific vehicles to order. Tell us what you are after.
        </p>
        <a
          href="/contact"
          className="mt-3 inline-block text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ember hover:underline"
        >
          Speak to sourcing →
        </a>
      </div>
    </div>
  );
}

export function MobileFilters({
  facets,
  query,
  resultCount,
}: {
  facets: InventoryFacets;
  query: Query;
  resultCount: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <SlidersHorizontal className="size-4" />
          Filters
        </Button>
      </SheetTrigger>
      <SheetContent className="overflow-y-auto bg-ivory p-0">
        <div className="border-b border-line px-6 py-6">
          <SheetTitle className="display text-2xl">Refine</SheetTitle>
          <SheetDescription className="mt-1 text-xs text-ink-muted">
            {resultCount} vehicles match the current filters
          </SheetDescription>
        </div>
        <div className="px-6 py-6">
          <InventoryFilterPanel
            facets={facets}
            query={query}
            onApplied={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function InventorySearch({
  query,
  total,
}: {
  query: Query;
  total: number;
}) {
  const router = useRouter();
  const [value, setValue] = useState(query.q ?? "");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        pushQuery(router, query, { q: value.trim() || undefined });
      }}
      className="relative w-full sm:max-w-xs"
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={`Search ${total} vehicles…`}
        aria-label="Search inventory"
        className="h-10 w-full rounded-full border border-line bg-paper pl-10 pr-9 text-[0.82rem] text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            pushQuery(router, query, { q: undefined });
          }}
          aria-label="Clear search"
          className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-ink/5 hover:text-ink"
        >
          <X className="size-3.5" />
        </button>
      )}
    </form>
  );
}

export function InventorySort({ query }: { query: Query }) {
  const router = useRouter();
  return (
    <span className="relative inline-block">
      <select
        aria-label="Sort vehicles"
        value={query.sort ?? "newest"}
        onChange={(event) =>
          pushQuery(router, query, { sort: event.target.value })
        }
        className="h-10 appearance-none rounded-full border border-line bg-paper pl-4 pr-9 text-[0.78rem] font-medium text-ink focus:border-ink focus:outline-none"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" />
    </span>
  );
}
