import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Fuel,
  Gauge,
  Mail,
  MessageCircle,
  Palette,
  Phone,
  Settings2,
  ShieldCheck,
  Users,
} from "lucide-react";

import { AvailabilityBadge } from "@/components/availability-badge";
import { Breadcrumbs } from "@/components/page-hero";
import { EnquiryForm } from "@/components/enquiry-form";
import { SectionHeading } from "@/components/section-heading";
import { VehicleCard } from "@/components/vehicle-card";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { Button } from "@/components/ui/button";
import { FEATURE_CATEGORIES } from "@/lib/constants";
import {
  getDealershipSettings,
  getSimilarVehicles,
  getVehicleBySlug,
} from "@/lib/data/repository";
import type { FeatureCategory } from "@/lib/types";
import {
  buildWhatsAppLink,
  formatDate,
  formatMileage,
  formatPriceShort,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

const availabilitySchema = {
  available: "https://schema.org/InStock",
  reserved: "https://schema.org/LimitedAvailability",
  sold: "https://schema.org/SoldOut",
} as const;

const detailHighlightChoices = [
  ["GR Sport alloy wheels"],
  ["Panoramic sunroof", "Panoramic glass roof", "Sunroof"],
  ["Push-button start", "Keyless entry and start"],
  ["Adaptive cruise control"],
  ["Side steps"],
  ["Front & rear differential locks"],
  ["Multi-Terrain Select"],
  ["Crawl Control"],
  ["360-degree camera", "360° camera"],
  ["JBL premium sound"],
  ["Wireless Apple CarPlay"],
  ["Wireless phone charging", "Wireless charging"],
  ["Lane keeping assist"],
  ["Rear differential lock"],
  ["Terrain response system"],
  ["X-Mode off-road system"],
  ["Air suspension"],
  ["Towing package"],
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) return { title: "Vehicle not found", robots: { index: false } };

  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const description = vehicle.shortDescription;
  return {
    title,
    description,
    alternates: { canonical: `/inventory/${vehicle.slug}` },
    openGraph: {
      title: `${title} · Meridian Motors`,
      description,
      images: vehicle.images[0]
        ? [{ url: vehicle.images[0].url, alt: vehicle.images[0].altText }]
        : undefined,
    },
    robots:
      vehicle.availability === "sold"
        ? { index: false, follow: true }
        : undefined,
  };
}

export default async function VehiclePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = await getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const [settings, similar] = await Promise.all([
    getDealershipSettings(),
    getSimilarVehicles(vehicle, 3),
  ]);

  const title = `${vehicle.year} ${vehicle.make} ${vehicle.model}`;
  const whatsappHref = buildWhatsAppLink(
    settings.whatsapp,
    `Hello ${settings.dealershipName}, I am interested in the ${title} (${vehicle.stockReference}). Is it still available?`,
  );

  const grouped = FEATURE_CATEGORIES.map((category) => ({
    category: category as FeatureCategory,
    items: vehicle.features.filter(
      (feature) => feature.category === category,
    ),
  })).filter((group) => group.items.length > 0);

  const detailHighlights = detailHighlightChoices
    .map((choices) =>
      vehicle.features.find((feature) =>
        choices.some(
          (choice) => choice.toLowerCase() === feature.name.toLowerCase(),
        ),
      ),
    )
    .filter((feature): feature is (typeof vehicle.features)[number] =>
      Boolean(feature),
    )
    .slice(0, 12);

  const specs = [
    { label: "Model year", value: String(vehicle.year), icon: CalendarDays },
    { label: "Mileage", value: formatMileage(vehicle.mileage), icon: Gauge },
    { label: "Transmission", value: vehicle.transmission, icon: Settings2 },
    { label: "Fuel", value: vehicle.fuelType, icon: Fuel },
    { label: "Engine", value: vehicle.engineCapacity, icon: Settings2 },
    { label: "Drive", value: vehicle.driveType, icon: ShieldCheck },
    { label: "Body style", value: vehicle.bodyType, icon: Users },
    { label: "Exterior", value: vehicle.exteriorColour, icon: Palette },
    { label: "Interior", value: vehicle.interiorColour, icon: Palette },
    { label: "Seats", value: String(vehicle.seatingCapacity), icon: Users },
    { label: "Condition", value: vehicle.condition, icon: ShieldCheck },
    {
      label: "Registered",
      value: vehicle.registrationYear ? String(vehicle.registrationYear) : "—",
      icon: CalendarDays,
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: title,
    description: vehicle.shortDescription,
    image: vehicle.images.map((image) => image.url),
    sku: vehicle.stockReference,
    brand: { "@type": "Brand", name: vehicle.make },
    offers: {
      "@type": "Offer",
      price: vehicle.price,
      priceCurrency: vehicle.currency,
      availability: availabilitySchema[vehicle.availability],
      itemCondition:
        vehicle.condition === "New"
          ? "https://schema.org/NewCondition"
          : "https://schema.org/UsedCondition",
      seller: {
        "@type": "AutoDealer",
        name: settings.dealershipName,
      },
      url: `/inventory/${vehicle.slug}`,
    },
    vehicleModelDate: String(vehicle.year),
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: vehicle.mileage,
      unitCode: "KMT",
    },
    vehicleTransmission: vehicle.transmission,
    fuelType: vehicle.fuelType,
    bodyType: vehicle.bodyType,
    color: vehicle.exteriorColour,
    numberOfDoors: vehicle.bodyType === "Pickup" ? 4 : undefined,
    seatingCapacity: vehicle.seatingCapacity,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container-x pt-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Inventory", href: "/inventory" },
            { label: `${vehicle.make} ${vehicle.model}` },
          ]}
        />
      </div>

      <section className="container-x pb-14 pt-6">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_0.8fr] lg:items-start lg:gap-12">
          <div>
            <VehicleGallery images={vehicle.images} />

            <div className="mt-8 flex flex-wrap items-center gap-2">
              <AvailabilityBadge availability={vehicle.availability} />
              <span className="rounded-full border border-line px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-soft">
                {vehicle.condition}
              </span>
              <span className="text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted">
                Stock {vehicle.stockReference}
              </span>
            </div>

            <h1 className="display mt-4 text-[clamp(2.1rem,5vw,3.7rem)]">
              {vehicle.make} {vehicle.model}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              {vehicle.year} · {vehicle.bodyType} · {vehicle.exteriorColour}
            </p>
          </div>

          <aside className="lg:sticky lg:top-28">
            <div className="rounded-2xl border border-line bg-paper p-6 shadow-[0_20px_60px_-50px_rgba(17,18,15,0.55)]">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                Asking price
              </p>
              <p className="mt-1.5 text-[2rem] font-semibold tracking-tight text-ink">
                {formatPriceShort(vehicle.price, vehicle.currency)}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                {vehicle.price.toLocaleString("en-US")} {vehicle.currency} ·
                price includes preparation and the 120-point inspection.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {[
                  { label: "Mileage", value: formatMileage(vehicle.mileage) },
                  { label: "Year", value: String(vehicle.year) },
                  { label: "Gearbox", value: vehicle.transmission },
                  { label: "Fuel", value: vehicle.fuelType },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-sand/50 p-3">
                    <p className="text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      {item.label}
                    </p>
                    <p className="mt-1 text-[0.8rem] font-medium text-ink">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <Button asChild size="lg" className="w-full">
                  <a href="#enquire">
                    Enquire about this car
                    <ArrowUpRight className="size-4" />
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="w-full border-[#25D366]/40 text-[#128C4A] hover:border-[#128C4A] hover:bg-[#128C4A] hover:text-white"
                >
                  <a href={whatsappHref} target="_blank" rel="noreferrer">
                    <MessageCircle className="size-4" />
                    WhatsApp the showroom
                  </a>
                </Button>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-ink-muted">
                <a
                  href={`tel:${settings.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-1.5 hover:text-ink"
                >
                  <Phone className="size-3.5" />
                  {settings.phone}
                </a>
                <a
                  href={`mailto:${settings.email}?subject=${encodeURIComponent(title)}`}
                  className="inline-flex items-center gap-1.5 hover:text-ink"
                >
                  <Mail className="size-3.5" />
                  Email
                </a>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-3 rounded-xl bg-sand/45 p-4">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ember" />
              <p className="text-[0.7rem] leading-relaxed text-ink-soft">
                Inspected in-house. The full report, service history and
                registration documents are available at viewing.
              </p>
            </div>

            <Link
              href="/inventory"
              className="mt-5 inline-flex items-center gap-2 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-ink-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-3.5" />
              Back to inventory
            </Link>
          </aside>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="container-x grid gap-12 py-16 md:py-20 lg:grid-cols-[1.5fr_0.8fr] lg:gap-14">
          <div>
            <p className="eyebrow mb-4">The car</p>
            <h2 className="display text-[clamp(1.8rem,3.5vw,2.8rem)]">
              Why this one{" "}
              <span className="serif-accent text-ember">stands out.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-ink-soft">
              {vehicle.shortDescription}
            </p>

            <div className="prose-editorial mt-6 max-w-2xl">
              {vehicle.description.split("\n\n").map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-10">
              <p className="eyebrow mb-3">At a glance</p>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-0 overflow-hidden rounded-xl border border-line sm:grid-cols-3">
                {specs.map((spec) => {
                  const Icon = spec.icon;
                  return (
                    <div
                      key={spec.label}
                      className="border-b border-line px-4 py-3.5 last:border-b-0 sm:border-r sm:[&:nth-child(3n)]:border-r-0"
                    >
                      <dt className="flex items-center gap-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                        <Icon className="size-3" />
                        {spec.label}
                      </dt>
                      <dd className="mt-1 text-[0.82rem] font-medium text-ink">
                        {spec.value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-xl border border-line bg-ivory p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-ember" />
                <h3 className="text-sm font-semibold text-ink">
                  Inspection & history
                </h3>
              </div>
              <p className="mt-3 whitespace-pre-line text-[0.8rem] leading-relaxed text-ink-soft">
                {vehicle.vehicleHistory ||
                  "Full history available on request and at viewing."}
              </p>
            </div>
            {vehicle.additionalNotes && (
              <div className="rounded-xl border border-line bg-ivory p-5">
                <h3 className="text-sm font-semibold text-ink">
                  Included with the car
                </h3>
                <p className="mt-3 whitespace-pre-line text-[0.8rem] leading-relaxed text-ink-soft">
                  {vehicle.additionalNotes}
                </p>
              </div>
            )}
            <div className="rounded-xl bg-ink p-5 text-paper">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ember">
                Listed
              </p>
              <p className="mt-1 text-sm text-paper/80">
                {formatDate(vehicle.publishedAt ?? vehicle.createdAt)}
              </p>
              <p className="mt-3 text-[0.72rem] leading-relaxed text-paper/55">
                Vehicle details are provided in good faith. Please confirm
                specification at viewing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      {grouped.length > 0 && (
        <section className="container-x py-16 md:py-20">
          <SectionHeading
            eyebrow="Specification"
            title={
              <>
                Equipped for the{" "}
                <span className="serif-accent text-ember">long way round.</span>
              </>
            }
            description={`${vehicle.features.length} documented details across the cabin, safety suite, technology, exterior and off-road systems.`}
          />
          {detailHighlights.length > 0 && (
            <div className="mt-8 rounded-2xl border border-line bg-paper p-5 md:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">Selected equipment</p>
                  <h3 className="mt-1 text-lg font-medium tracking-tight text-ink">
                    The details that make the difference.
                  </h3>
                </div>
                <ShieldCheck className="mt-1 size-5 shrink-0 text-ember" />
              </div>
              <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {detailHighlights.map((feature) => (
                  <li
                    key={feature.id}
                    className="flex items-start gap-2 text-[0.8rem] leading-snug text-ink-soft"
                  >
                    <Check className="mt-0.5 size-3.5 shrink-0 text-success" />
                    {feature.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {grouped.map((group) => (
              <div key={group.category} className="border-t border-ink/15 pt-4">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ember">
                  {group.category}
                </p>
                <ul className="mt-3 space-y-2">
                  {group.items.map((feature) => (
                    <li
                      key={feature.id}
                      className="flex items-start gap-2 text-[0.82rem] leading-snug text-ink-soft"
                    >
                      <Check className="mt-0.5 size-3.5 shrink-0 text-ink-muted" />
                      {feature.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Enquire */}
      <section id="enquire" className="scroll-mt-28 border-t border-line bg-ink text-paper">
        <div className="container-x grid gap-10 py-16 md:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow eyebrow-light mb-4">Arrange a viewing</p>
            <h2 className="display text-[clamp(2rem,4.5vw,3.6rem)]">
              Come and meet it
              <br />
              <span className="serif-accent text-ember">in person.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/60">
              Tell us when suits you and we will have the {vehicle.make}{" "}
              {vehicle.model} ready, along with its inspection report and full
              documentation.
            </p>
            <div className="mt-7 space-y-3 text-sm">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-paper/80 transition-colors hover:text-paper"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-paper/20">
                  <MessageCircle className="size-4 text-ember" />
                </span>
                WhatsApp {settings.whatsapp}
              </a>
              <a
                href={`tel:${settings.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-3 text-paper/80 transition-colors hover:text-paper"
              >
                <span className="flex size-9 items-center justify-center rounded-full border border-paper/20">
                  <Phone className="size-4 text-ember" />
                </span>
                {settings.phone}
              </a>
              <p className="flex items-center gap-3 text-paper/60">
                <span className="flex size-9 items-center justify-center rounded-full border border-paper/20">
                  <Mail className="size-4 text-ember" />
                </span>
                {settings.email}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-paper p-6 text-ink md:p-8">
            <h3 className="text-lg font-medium tracking-tight">
              Ask about the {vehicle.make} {vehicle.model}
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Reference {vehicle.stockReference} · We reply within one business
              day.
            </p>
            <div className="mt-5">
              <EnquiryForm vehicleId={vehicle.id} vehicleLabel={title} />
            </div>
          </div>
        </div>
      </section>

      {/* Similar */}
      {similar.length > 0 && (
        <section className="container-x py-16 md:py-20">
          <SectionHeading
            eyebrow="You may also like"
            title={
              <>
                Comparable cars in{" "}
                <span className="serif-accent text-ember">the collection.</span>
              </>
            }
            link="/inventory"
            linkLabel="All vehicles"
          />
          <div className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((item) => (
              <VehicleCard key={item.id} vehicle={item} />
            ))}
          </div>
        </section>
      )}

      <div className="container-x">
        <div className="relative overflow-hidden rounded-xl">
          <Image
            src="/vehicles/showroom-suvs.webp"
            alt="SUVs at the Meridian Motors showroom"
            width={1600}
            height={400}
            className="h-32 w-full object-cover md:h-40"
          />
          <div className="absolute inset-0 flex items-center justify-between gap-4 bg-gradient-to-r from-ink/85 to-ink/20 px-6 md:px-10">
            <p className="display max-w-lg text-xl text-paper md:text-2xl">
              Not quite the one?{" "}
              <span className="serif-accent text-ember">Tell us what is.</span>
            </p>
            <Button asChild size="sm">
              <Link href="/contact">Start a request</Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
