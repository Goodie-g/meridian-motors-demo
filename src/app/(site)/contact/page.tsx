import type { Metadata } from "next";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

import { EnquiryForm } from "@/components/enquiry-form";
import { PageHero } from "@/components/page-hero";
import { Button } from "@/components/ui/button";
import { getDealershipSettings } from "@/lib/data/repository";
import { buildWhatsAppLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Visit the Meridian Motors showroom in Masaki, Dar es Salaam, call the team or send an enquiry about a vehicle.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getDealershipSettings();
  const whatsapp = buildWhatsAppLink(
    settings.whatsapp,
    `Hello ${settings.dealershipName}, I would like to speak with the team.`,
  );

  return (
    <>
      <PageHero
        eyebrow="Contact"
        breadcrumb="Contact"
        title="Let's talk"
        accent="cars."
        description="Tell us what you are looking for, or simply come and see what is on the floor. A real person will answer."
      />

      <section className="container-x py-14 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-5">The showroom</p>
            <div className="space-y-6">
              <div className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink">
                  <MapPin className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Visit us</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                    {settings.address}
                    <br />
                    {settings.city}, {settings.country}
                  </p>
                  <a
                    href={settings.mapEmbedUrl || "https://maps.google.com/?q=Masaki+Dar+es+Salaam"}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-ember hover:underline"
                  >
                    Open in maps →
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink">
                  <Phone className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Call or WhatsApp</p>
                  <a
                    href={`tel:${settings.phone.replace(/\s/g, "")}`}
                    className="mt-1 block text-sm text-ink-soft hover:text-ink"
                  >
                    {settings.phone}
                  </a>
                  {settings.phoneAlt && (
                    <a
                      href={`tel:${settings.phoneAlt.replace(/\s/g, "")}`}
                      className="block text-sm text-ink-soft hover:text-ink"
                    >
                      {settings.phoneAlt}
                    </a>
                  )}
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-[#128C4A] hover:underline"
                  >
                    <MessageCircle className="size-3.5" />
                    WhatsApp the team
                  </a>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink">
                  <Mail className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Email</p>
                  <a
                    href={`mailto:${settings.email}`}
                    className="mt-1 block text-sm text-ink-soft hover:text-ink"
                  >
                    {settings.email}
                  </a>
                  <p className="mt-1 text-xs text-ink-muted">
                    Replies within one business day.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-ink">
                  <Clock className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Opening hours</p>
                  <dl className="mt-1.5 space-y-1">
                    {settings.businessHours.map((entry) => (
                      <div
                        key={entry.days}
                        className="flex justify-between gap-6 text-sm text-ink-soft"
                      >
                        <dt>{entry.days}</dt>
                        <dd className="text-ink-muted">{entry.hours}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-line bg-paper p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ember">
                Buying from upcountry?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Send us your requirements and we will arrange a video walkaround,
                an independent inspection and covered transport to your region.
              </p>
              <Button asChild size="sm" variant="outline" className="mt-4">
                <Link href="/services#delivery">Delivery details</Link>
              </Button>
            </div>
          </div>

          <div>
            <div className="rounded-2xl border border-line bg-paper p-6 shadow-[0_20px_60px_-50px_rgba(17,18,15,0.5)] md:p-8">
              <h2 className="text-xl font-medium tracking-tight text-ink">
                Send a message
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Tell us what you need and the best way to reach you.
              </p>
              <div className="mt-6">
                <EnquiryForm />
              </div>
            </div>

            {settings.mapEmbedUrl && (
              <div className="mt-4 overflow-hidden rounded-xl border border-line bg-sand">
                <iframe
                  src={settings.mapEmbedUrl}
                  title={`Map to ${settings.dealershipName}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full grayscale-[35%] contrast-[1.05] md:h-72"
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
