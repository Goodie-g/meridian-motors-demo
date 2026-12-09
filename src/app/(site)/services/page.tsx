import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getDealershipSettings } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Vehicle sourcing, trade-ins, finance introductions, pre-purchase inspections and delivery — the practical support behind every Meridian Motors purchase.",
  alternates: { canonical: "/services" },
};

const icons = {
  search: Search,
  refresh: RefreshCw,
  banknote: Banknote,
  shield: ShieldCheck,
  truck: Truck,
} as const;

const bullets: Record<string, string[]> = {
  "vehicle-sourcing": [
    "A written brief covering use, budget and must-haves",
    "Access to vetted trade and auction networks",
    "Independent inspection before purchase",
    "Shipping, clearing and registration handled",
  ],
  "trade-ins": [
    "A transparent valuation based on condition and market data",
    "No obligation to buy from us to receive a figure",
    "Settlement applied directly to your purchase",
    "Transfer and deregistration paperwork handled",
  ],
  "finance-introductions": [
    "Introductions to established asset-finance partners",
    "Help assembling the required documentation",
    "Indicative monthly figures before you commit",
    "Approval and terms remain entirely with the lender",
  ],
  inspection: [
    "120-point mechanical and cosmetic check",
    "Diagnostic scan and paint-depth readings",
    "Written report with photographs",
    "A frank view on likely near-term costs",
  ],
  delivery: [
    "Careful delivery across Dar es Salaam",
    "Upcountry transport arranged on request",
    "Full controls and documentation handover",
    "A follow-up call once you have lived with it",
  ],
};

const faqs = [
  {
    question: "Do you accept trade-ins?",
    answer:
      "Yes. Bring the car to the showroom, or send photographs and details, and we will give you a written valuation. There is no obligation to buy from us to receive a figure, and any agreed value can be applied directly against a purchase.",
  },
  {
    question: "Can you arrange finance?",
    answer:
      "We introduce buyers to established asset-finance partners and help prepare the documentation. Approval, interest rates and terms are decided by the lender, not by us. We will give you indicative monthly figures so you can plan before applying.",
  },
  {
    question: "How long does sourcing take?",
    answer:
      "Local sourcing can be as quick as a week. Imports typically take six to twelve weeks depending on the market, shipping schedule and clearing. You receive a written timeline and photographs at each stage.",
  },
  {
    question: "Can I have my own mechanic inspect a car?",
    answer:
      "Always. We will make the car and the hoist available by appointment. If you would prefer an independent opinion we have not chosen, bring them along — we would rather you were certain.",
  },
  {
    question: "What warranty comes with a vehicle?",
    answer:
      "Most cars carry a six-month mechanical warranty covering named components, with the specific terms confirmed in writing before purchase. New vehicles carry the manufacturer's warranty. The exact cover is always shown on the listing or at viewing.",
  },
  {
    question: "Do you deliver outside Dar es Salaam?",
    answer:
      "Yes. We arrange covered transport to Arusha, Mwanza, Dodoma and other regions, with the cost quoted before you commit. The same handover process applies, usually by video call followed by a written condition report.",
  },
];

export default async function ServicesPage() {
  const settings = await getDealershipSettings();
  const services = settings.services.filter((service) => service.enabled);

  return (
    <>
      <PageHero
        eyebrow="Services"
        breadcrumb="Services"
        title="The useful part of"
        accent="buying a car."
        description="Sourcing, valuation, finance introductions, inspection and delivery. Practical support, handled by the same team that sells the cars."
      />

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-4">What we do</p>
            <h2 className="display text-[clamp(1.9rem,4.2vw,3.3rem)]">
              Before, during
              <br />
              and{" "}
              <span className="serif-accent text-ember">after.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
              A car purchase has a lot of moving parts. These are the ones we can
              take off your hands — clearly, and at a cost agreed in advance.
            </p>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-xl">
              <Image
                src="/vehicles/showroom-suvs.webp"
                alt="SUVs prepared at the Meridian showroom"
                fill
                sizes="(max-width: 1024px) 100vw, 34vw"
                className="object-cover"
              />
            </div>
          </div>

          <div>
            {services.map((service, index) => {
              const Icon = icons[service.icon] ?? Search;
              const points = bullets[service.slug] ?? [];
              return (
                <article
                  key={service.slug}
                  id={service.slug}
                  className="scroll-mt-28 border-t border-line py-8 first:border-t-0 first:pt-0"
                >
                  <div className="grid grid-cols-[auto_1fr] gap-5 md:gap-7">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-[0.6rem] font-medium tracking-[0.16em] text-ink-muted">
                        0{index + 1}
                      </span>
                      <span className="flex size-10 items-center justify-center rounded-full border border-line text-ink">
                        <Icon className="size-4" />
                      </span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-xl font-medium tracking-tight text-ink">
                          {service.title}
                        </h3>
                        <Link
                          href="/contact"
                          className="inline-flex items-center gap-1.5 text-[0.64rem] font-semibold uppercase tracking-[0.12em] text-ember hover:underline"
                        >
                          Enquire
                          <ArrowUpRight className="size-3.5" />
                        </Link>
                      </div>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                        {service.description}
                      </p>
                      {points.length > 0 && (
                        <ul className="mt-4 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                          {points.map((point) => (
                            <li
                              key={point}
                              className="flex items-start gap-2 text-[0.8rem] leading-snug text-ink-muted"
                            >
                              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-ember" />
                              {point}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="container-x py-16 md:py-20">
          <SectionHeading
            eyebrow="How it works"
            title={
              <>
                From first message
                <br />
                to{" "}
                <span className="serif-accent text-ember">first drive.</span>
              </>
            }
            description="No black boxes. You will always know which stage we are at and what happens next."
          />
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Tell us what you need",
                body: "How you drive, who travels with you, your budget. A ten-minute conversation usually beats a hundred listings.",
              },
              {
                step: "02",
                title: "We shortlist and inspect",
                body: "We put forward the cars that genuinely fit, with photographs, history and the inspection report for each.",
              },
              {
                step: "03",
                title: "You see it in person",
                body: "Book a viewing, bring your mechanic, drive it properly. Take your time — we do not work to a countdown.",
              },
              {
                step: "04",
                title: "We handle the handover",
                body: "Payment, transfer, insurance introduction, delivery. Keys in your hand, paperwork complete.",
              },
            ].map((step) => (
              <div key={step.step} className="border-t border-ink/15 pt-5">
                <p className="text-[0.62rem] font-semibold tracking-[0.18em] text-ember">
                  {step.step}
                </p>
                <h3 className="mt-3 text-base font-medium text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-[0.82rem] leading-relaxed text-ink-muted">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-4">Questions</p>
            <h2 className="display text-[clamp(1.9rem,4vw,3.2rem)]">
              The things people
              <br />
              <span className="serif-accent text-ember">ask us.</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-ink-soft">
              If your question is not here, call the showroom or send a message.
              A person will answer.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/contact">Ask a question</Link>
            </Button>
          </div>
          <Accordion type="single" collapsible className="border-t border-line">
            {faqs.map((faq, index) => (
              <AccordionItem key={faq.question} value={`faq-${index}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}
