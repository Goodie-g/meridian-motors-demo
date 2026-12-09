import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Gauge, Settings2 } from "lucide-react";

import { AvailabilityBadge } from "@/components/availability-badge";
import type { Vehicle } from "@/lib/types";
import {
  cn,
  formatMileage,
  formatPriceShort,
} from "@/lib/utils";

export function VehicleCard({
  vehicle,
  className,
  priority = false,
  layout = "grid",
}: {
  vehicle: Vehicle;
  className?: string;
  priority?: boolean;
  layout?: "grid" | "wide";
}) {
  const primary =
    vehicle.images.find((image) => image.isPrimary) ?? vehicle.images[0];
  const isWide = layout === "wide";

  return (
    <article
      className={cn(
        "group relative flex flex-col",
        isWide && "sm:grid sm:grid-cols-[1.1fr_1fr] sm:gap-8",
        className,
      )}
    >
      <Link
        href={`/inventory/${vehicle.slug}`}
        className="relative block overflow-hidden rounded-xl bg-sand"
        aria-label={`View ${vehicle.year} ${vehicle.make} ${vehicle.model}`}
      >
        <div className={cn("relative", isWide ? "aspect-[4/3]" : "aspect-[4/3]")}>
          {primary ? (
            <Image
              src={primary.url}
              alt={primary.altText}
              fill
              priority={priority}
              sizes={
                isWide
                  ? "(max-width: 640px) 100vw, 50vw"
                  : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              }
              className={cn(
                "object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]",
                vehicle.availability === "sold" && "opacity-80 grayscale-[35%]",
              )}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-ink-muted">
              Photography coming soon
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            <AvailabilityBadge availability={vehicle.availability} />
            {vehicle.condition === "New" && (
              <span className="rounded-full bg-paper/90 px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-ink backdrop-blur">
                New
              </span>
            )}
          </div>
          <span className="absolute bottom-3 right-3 flex size-10 translate-y-2 items-center justify-center rounded-full bg-paper text-ink opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </Link>

      <div className={cn("flex flex-1 flex-col pt-4", isWide && "sm:justify-center sm:pt-0")}>
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            {vehicle.year} · {vehicle.make}
          </p>
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.12em] text-ink-muted/70">
            {vehicle.stockReference}
          </span>
        </div>
        <h3 className="mt-1.5 text-lg font-medium leading-snug tracking-tight text-ink">
          <Link
            href={`/inventory/${vehicle.slug}`}
            className="transition-colors group-hover:text-ember"
          >
            {vehicle.model}
          </Link>
        </h3>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.72rem] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <Gauge className="size-3.5" />
            {formatMileage(vehicle.mileage)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Settings2 className="size-3.5" />
            {vehicle.transmission}
          </span>
          <span>{vehicle.fuelType}</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-[1.05rem] font-semibold tracking-tight text-ink">
            {formatPriceShort(vehicle.price, vehicle.currency)}
          </p>
          <span className="text-[0.62rem] uppercase tracking-[0.12em] text-ink-muted">
            {vehicle.bodyType}
          </span>
        </div>
      </div>
    </article>
  );
}
