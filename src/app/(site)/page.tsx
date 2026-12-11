import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Gauge,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Wrench,
} from "lucide-react";

import { AvailabilityBadge } from "@/components/availability-badge";
import { HomeSearch } from "@/components/home-search";
import { SectionHeading } from "@/components/section-heading";
import { Testimonials } from "@/components/testimonials";
import { VehicleCard } from "@/components/vehicle-card";
import { Button } from "@/components/ui/button";
import { CATEGORY_TILES, TRUST_POINTS } from "@/lib/constants";
import {
  getDealershipSettings,
  getFeaturedVehicles,
  getHomeStats,
  getRecentVehicles,
} from "@/lib/data/repository";
import {
  formatMileage,
  formatPriceShort,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

const trustIcons = {
  shield: ShieldCheck,
  tag: Tag,
  search: Search,
  wrench: Wrench,
} as const;

export default async function HomePage() {
  const [settings, featured, recent, stats] = await Promise.all([
    getDealershipSettings(),
    getFeaturedVehicles(4),
    getRecentVehicles(4),
    getHomeStats(),
  ]);

  const heroVehicle = featured[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-24 size-[28rem] rounded-full bg-sand/50 blur-3xl"
        />
        <div className="container-x relative grid gap-12 pb-14 pt-10 md:pt-14 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-16">
          <div className="relative z-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/70 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-soft">
                <span className="size-1.5 rounded-full bg-ember" />
                {settings.city} · Est. {settings.foundedYear}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[0.62rem] font-medium uppercase tracking-[0.14em] text-ink-muted">
                <ShieldCheck className="size-3.5 text-ember" />
                120-point inspected
              </span>
            </div>

            <h1 className="display mt-6 text-[clamp(3rem,7.4vw,6rem)]">
              Cars worth
              <br />
              <span className="serif-accent text-ember">slowing down</span>
              <br />
              for.
            </h1>

            <p className="mt-6 max-w-md text-[0.98rem] leading-relaxed text-ink-soft">
              A considered collection of new and pre-owned vehicles, chosen for
              how they drive, how they age and how they make you feel. Every one
              inspected, documented and ready.
            </p>

            <HomeSearch total={stats.total} />

            <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              {[
                { value: stats.total, label: "Curated vehicles" },
                { value: stats.makes, label: "Marques in stock" },
                { value: "120", label: "Point inspection" },
              ].map((item) => (
                <div key={item.label}>
                  <dt className="sr-only">{item.label}</dt>
                  <dd className="text-2xl font-medium tracking-tight text-ink">
                    {item.value}
                  </dd>
                  <dd className="mt-1 text-[0.65rem] uppercase tracking-[0.13em] text-ink-muted">
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="relative ml-auto aspect-[4/4.5] w-full overflow-hidden rounded-[1.4rem] bg-sand sm:aspect-[4/3.9] lg:aspect-[4/4.5]">
              <Image
                src="/vehicles/hero-land-cruiser.webp"
                alt="A white Toyota Land Cruiser on the coast north of Dar es Salaam"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/5 to-ink/10" />

              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3">
                <span className="rounded-full bg-paper/90 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ink backdrop-blur">
                  The collection · {stats.year}
                </span>
                <span className="rounded-full border border-paper/30 bg-ink/20 px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-paper backdrop-blur">
                  {stats.available} available now
                </span>
              </div>

              {heroVehicle && (
                <Link
                  href={`/inventory/${heroVehicle.slug}`}
                  className="group absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 rounded-xl border border-paper/20 bg-paper/95 p-4 backdrop-blur-md transition-colors hover:bg-paper sm:p-5"
                >
                  <div>
                    <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ember">
                      Featured arrival
                    </p>
                    <p className="mt-1.5 text-[0.95rem] font-medium leading-snug tracking-tight text-ink">
                      {heroVehicle.year} {heroVehicle.make} {heroVehicle.model}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      {formatPriceShort(heroVehicle.price, heroVehicle.currency)} ·{" "}
                      {formatMileage(heroVehicle.mileage)}
                    </p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-colors group-hover:bg-ember">
                    <ArrowUpRight className="size-4" />
                  </span>
                </Link>
              )}
            </div>

            <div className="absolute -left-3 top-1/2 hidden -translate-y-1/2 lg:block">
              <span
                className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3.5 py-2 text-[0.58rem] font-semibold uppercase tracking-[0.18em] text-ink-soft shadow-sm"
                style={{ writingMode: "vertical-rl" }}
              >
                <Sparkles className="size-3 text-ember" />
                Selected with care
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-b border-line-dark bg-ink py-3.5 text-paper">
        <div className="flex w-max animate-marquee gap-0">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1}
              className="flex shrink-0 items-center"
            >
              {[
                "120-point mechanical inspection",
                "Verified ownership history",
                "Trade-ins welcome",
                "Finance introductions",
                "Nationwide delivery",
                "Six-month mechanical warranty",
              ].map((item) => (
                <span
                  key={`${copy}-${item}`}
                  className="flex items-center gap-7 pr-7 text-[0.66rem] font-medium uppercase tracking-[0.2em] text-paper/70"
                >
                  {item}
                  <span className="size-1 rotate-45 bg-ember" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Featured */}
      <section className="container-x py-20 md:py-28">
        <SectionHeading
          eyebrow="Selected this month"
          title={
            <>
              The ones we would
              <br />
              <span className="serif-accent text-ember">keep for ourselves.</span>
            </>
          }
          description="A shortlist from the current collection — chosen for condition, specification and the way they drive. Each carries its full inspection and ownership story."
          link="/inventory"
          linkLabel="View the full collection"
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.12fr_0.88fr] lg:gap-14">
          {featured[0] && (
            <article className="group">
              <Link
                href={`/inventory/${featured[0].slug}`}
                className="relative block overflow-hidden rounded-xl bg-sand"
              >
                <div className="relative aspect-[16/11]">
                  <Image
                    src={featured[0].images[0]?.url ?? "/vehicles/showroom-row.webp"}
                    alt={featured[0].images[0]?.altText ?? featured[0].model}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.03]"
                  />
                  <div className="absolute left-4 top-4">
                    <AvailabilityBadge availability={featured[0].availability} />
                  </div>
                  <span className="absolute bottom-4 right-4 flex size-11 items-center justify-center rounded-full bg-paper text-ink shadow-lg transition-colors group-hover:bg-ember group-hover:text-paper">
                    <ArrowUpRight className="size-5" />
                  </span>
                </div>
              </Link>
              <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    {featured[0].year} · {featured[0].condition}
                  </p>
                  <h3 className="mt-1.5 text-xl font-medium tracking-tight text-ink md:text-2xl">
                    <Link href={`/inventory/${featured[0].slug}`} className="transition-colors hover:text-ember">
                      {featured[0].make} {featured[0].model}
                    </Link>
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-soft">
                    {featured[0].shortDescription}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold tracking-tight text-ink">
                    {formatPriceShort(featured[0].price, featured[0].currency)}
                  </p>
                  <p className="mt-1 text-[0.68rem] text-ink-muted">
                    {formatMileage(featured[0].mileage)}
                  </p>
                </div>
              </div>
            </article>
          )}

          <div className="flex flex-col justify-between gap-6">
            {featured.slice(1, 4).map((vehicle, index) => {
              const image = vehicle.images[0];
              return (
                <Link
                  key={vehicle.id}
                  href={`/inventory/${vehicle.slug}`}
                  className="group grid grid-cols-[6.5rem_1fr] gap-4 border-b border-line pb-5 transition-colors last:border-b-0 last:pb-0 sm:grid-cols-[8.5rem_1fr] sm:gap-5"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-sand">
                    {image && (
                      <Image
                        src={image.url}
                        alt={image.altText}
                        fill
                        sizes="140px"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="flex flex-col justify-center">
                    <div className="flex items-center gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                      <span>0{index + 2}</span>
                      <span className="h-px w-4 bg-line" />
                      <span>{vehicle.bodyType}</span>
                    </div>
                    <h3 className="mt-1.5 text-[0.98rem] font-medium leading-snug tracking-tight text-ink transition-colors group-hover:text-ember">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-ink-soft">
                      {formatPriceShort(vehicle.price, vehicle.currency)}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-[0.68rem] text-ink-muted">
                      <Gauge className="size-3" />
                      {formatMileage(vehicle.mileage)}
                      <span className="mx-1 h-2.5 w-px bg-line" />
                      {vehicle.transmission}
                    </p>
                  </div>
                </Link>
              );
            })}

            <div className="mt-2 flex items-center justify-between gap-4 rounded-xl bg-sand/50 px-5 py-4">
              <p className="text-xs leading-relaxed text-ink-soft">
                Looking for something particular? We source to order across
                East Africa, Japan and Europe.
              </p>
              <Link
                href="/services#vehicle-sourcing"
                aria-label="Learn about vehicle sourcing"
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-paper transition-colors hover:bg-ember"
              >
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="border-y border-line bg-paper">
        <div className="container-x py-20 md:py-24">
          <SectionHeading
            eyebrow="Browse by character"
            title={
              <>
                Find the shape of
                <br />
                <span className="serif-accent text-ember">your next car.</span>
              </>
            }
            link="/inventory"
            linkLabel="All vehicles"
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORY_TILES.map((tile, index) => (
              <Link
                key={tile.label}
                href={tile.href}
                className="group relative block overflow-hidden rounded-xl bg-sand"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={tile.image}
                    alt={tile.label}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
                  <span className="absolute left-4 top-4 text-[0.62rem] font-medium tracking-[0.16em] text-paper/65">
                    0{index + 1}
                  </span>
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-lg font-medium tracking-tight text-paper">
                        {tile.label}
                      </p>
                      <p className="mt-0.5 text-[0.68rem] text-paper/60">
                        {tile.caption}
                      </p>
                    </div>
                    <span className="flex size-9 items-center justify-center rounded-full border border-paper/30 text-paper transition-colors group-hover:border-ember group-hover:bg-ember">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Standard / why us */}
      <section className="bg-ink text-paper">
        <div className="container-x grid gap-12 py-20 md:py-28 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl sm:aspect-[4/3.6] lg:aspect-[4/4.6]">
              <Image
                src="/vehicles/showroom-row.webp"
                alt="Row of inspected vehicles at the Meridian Motors showroom"
                fill
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/50 to-transparent" />
            </div>
            <div className="absolute -bottom-5 right-4 w-[15rem] rounded-xl border border-paper/10 bg-ink/95 p-5 backdrop-blur sm:-bottom-6 sm:right-6">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-ember">
                The Meridian standard
              </p>
              <p className="mt-2 text-sm leading-relaxed text-paper/75">
                Every listing is inspected, photographed and documented before
                it reaches this page.
              </p>
            </div>
          </div>

          <div className="lg:pt-4">
            <p className="eyebrow eyebrow-light mb-4">Why Meridian</p>
            <h2 className="display text-[clamp(2rem,4.5vw,3.7rem)]">
              A better way to
              <br />
              buy a <span className="serif-accent text-ember">car.</span>
            </h2>
            <div className="mt-9">
              {TRUST_POINTS.map((point, index) => {
                const Icon = trustIcons[point.icon];
                return (
                  <div
                    key={point.number}
                    className="grid grid-cols-[auto_1fr] gap-5 border-t border-paper/12 py-6 first:border-t-0 first:pt-0 md:gap-8"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <span className="text-[0.62rem] font-medium tracking-[0.16em] text-paper/35">
                        {point.number}
                      </span>
                      <Icon className="size-5 text-ember" />
                    </div>
                    <div>
                      <h3 className="text-[1.02rem] font-medium tracking-tight text-paper">
                        {point.title}
                      </h3>
                      <p className="mt-2 max-w-md text-sm leading-relaxed text-paper/60">
                        {point.description}
                      </p>
                    </div>
                    {index === TRUST_POINTS.length - 1 && (
                      <span className="sr-only">End of list</span>
                    )}
                  </div>
                );
              })}
            </div>
            <Link
              href="/about"
              className="group mt-4 inline-flex items-center gap-2 border-b border-paper/25 pb-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:border-ember hover:text-ember"
            >
              Our story
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recent arrivals */}
      <section className="container-x py-20 md:py-28">
        <SectionHeading
          eyebrow="Fresh to the showroom"
          title={
            <>
              Recently
              <span className="serif-accent text-ember"> arrived.</span>
            </>
          }
          description="New listings, prepared and photographed in-house. If something catches your eye, the full story is one click away."
          link="/inventory?sort=newest"
          linkLabel="All new arrivals"
        />
        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((vehicle, index) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              priority={index < 2}
            />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-moss">
        <div className="container-x py-20 md:py-24">
          <Testimonials />
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-16 md:py-24">
        <div className="relative overflow-hidden rounded-2xl bg-ink">
          <Image
            src="/vehicles/showroom-main.webp"
            alt="Meridian Motors showroom in Masaki, Dar es Salaam"
            fill
            sizes="100vw"
            className="object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/20" />
          <div className="relative grid gap-10 px-6 py-14 md:px-12 md:py-20 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <p className="eyebrow eyebrow-light mb-4">
                The showroom · {settings.city}
              </p>
              <h2 className="display max-w-2xl text-[clamp(2.2rem,5vw,4.2rem)] text-paper">
                Some cars need to be
                <br />
                <span className="serif-accent text-ember">seen in person.</span>
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/65">
                Walk the floor, hear the doors close, take a proper look
                underneath. Book a viewing and we will have the car ready.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="booking-cta">
                  <Link href="/contact">
                    Book a viewing
                    <ArrowUpRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-paper/30 text-paper hover:border-paper hover:bg-paper hover:text-ink"
                >
                  <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>
                    <Phone className="size-4" />
                    {settings.phone}
                  </a>
                </Button>
              </div>
            </div>
            <div className="space-y-4 border-t border-paper/15 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 size-4 text-ember" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-paper/90">
                    Opening hours
                  </p>
                  {settings.businessHours.slice(0, 2).map((entry) => (
                    <p key={entry.days} className="mt-1 text-xs text-paper/55">
                      {entry.days}: {entry.hours}
                    </p>
                  ))}
                </div>
              </div>
              <p className="text-xs leading-relaxed text-paper/50">
                {settings.address}
                <br />
                {settings.city}, {settings.country}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
