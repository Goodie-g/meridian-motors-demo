import Link from "next/link";
import { ArrowRight, ChevronDown, Search } from "lucide-react";

import { BODY_TYPES } from "@/lib/constants";

const budgets = [
  { value: "", label: "Any budget" },
  { value: "75000000", label: "Up to TZS 75M" },
  { value: "100000000", label: "Up to TZS 100M" },
  { value: "150000000", label: "Up to TZS 150M" },
  { value: "250000000", label: "Up to TZS 250M" },
  { value: "400000000", label: "Up to TZS 400M" },
];

export function HomeSearch({ total }: { total: number }) {
  return (
    <div className="mt-9">
      <form
        action="/inventory"
        method="get"
        className="rounded-2xl border border-line bg-paper p-2 shadow-[0_18px_50px_-40px_rgba(17,18,15,0.5)]"
      >
        <div className="grid gap-1.5 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              name="q"
              placeholder="Make, model or keyword"
              aria-label="Search by make, model or keyword"
              className="h-12 w-full rounded-xl bg-transparent pl-10 pr-3 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
            />
          </div>
          <div className="relative border-line sm:border-l">
            <select
              name="bodyType"
              aria-label="Body type"
              className="h-12 w-full appearance-none rounded-xl bg-transparent pl-4 pr-9 text-sm text-ink focus:outline-none"
              defaultValue=""
            >
              <option value="">Any body style</option>
              {BODY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          </div>
          <div className="relative border-line sm:border-l">
            <select
              name="maxPrice"
              aria-label="Maximum budget"
              className="h-12 w-full appearance-none rounded-xl bg-transparent pl-4 pr-9 text-sm text-ink focus:outline-none"
              defaultValue=""
            >
              {budgets.map((budget) => (
                <option key={budget.label} value={budget.value}>
                  {budget.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
          </div>
          <button
            type="submit"
            className="group flex h-12 items-center justify-center gap-2 rounded-xl bg-ink px-6 text-sm font-medium text-paper transition-colors hover:bg-ember"
          >
            Search
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-xs text-ink-muted">
          {total} vehicles in the current collection
        </p>
        <Link
          href="/inventory"
          className="link-underline text-xs font-medium text-ink"
        >
          Browse everything
        </Link>
      </div>
    </div>
  );
}
