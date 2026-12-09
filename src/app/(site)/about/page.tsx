import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Quote, ShieldCheck } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { getDealershipSettings } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Meridian Motors is an independent car dealership in Masaki, Dar es Salaam. Since 2014 we have curated and inspected exceptional vehicles for Tanzanian drivers.",
  alternates: { canonical: "/about" },
};

const principles = [
  {
    number: "01",
    title: "Taste over volume",
    body: "We keep the floor small on purpose. A short, deliberate list means every car gets the attention — and the inspection time — it deserves. If it is not good enough for a friend, it does not go on the site.",
  },
  {
    number: "02",
    title: "Evidence over promises",
    body: "Paint-depth readings, service records, ownership documents, diagnostic scans. We would rather show you the paperwork than ask you to take our word for it.",
  },
  {
    number: "03",
    title: "People over process",
    body: "You deal with the same person from first message to handover. No call centre, no rotating sales desk, no pressure to decide before you are ready.",
  },
];

const milestones = [
  {
    year: "2014",
    title: "A small yard in Mikocheni",
    body: "Meridian opens with six cars, one hoist and a simple idea: inspect properly, price honestly, explain everything.",
  },
  {
    year: "2018",
    title: "The Masaki showroom",
    body: "We move to Haile Selassie Road and build a workshop alongside the showroom so inspection and preparation stay in-house.",
  },
  {
    year: "2022",
    title: "Sourcing, formalised",
    body: "Our acquisition desk begins sourcing to order from Japan, the UK and South Africa, with inspection partners on the ground.",
  },
  {
    year: "2026",
    title: "A quieter kind of growth",
    body: "Still independent, still by appointment. Around 900 cars placed with drivers across Tanzania — and most new customers arrive through one of them.",
  },
];

export default async function AboutPage() {
  const settings = await getDealershipSettings();

  return (
    <>
      <PageHero
        eyebrow="About Meridian"
        breadcrumb="About us"
        title="A different kind of"
        accent="car business."
        description="We are an independent dealership in Masaki, Dar es Salaam. We buy carefully, inspect thoroughly and sell the way we would want to be sold to."
      >
        <div className="mt-6 flex items-center gap-3 text-[0.66rem] font-medium uppercase tracking-[0.13em] text-ink-muted">
          <ShieldCheck className="size-4 text-ember" />
          Independent · Est. {settings.foundedYear}
        </div>
      </PageHero>

      <section className="container-x py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <p className="eyebrow mb-4">Why we exist</p>
            <h2 className="display text-[clamp(1.9rem,4.2vw,3.4rem)]">
              Buying a car should not
              <br />
              feel like a{" "}
              <span className="serif-accent text-ember">gamble.</span>
            </h2>
            <div className="prose-editorial mt-6 max-w-xl">
              <p>
                Most people arrive at a dealership with a reasonable budget and
                an unreasonable amount of uncertainty. Is the mileage real? Has
                it been repaired? Why is this one priced differently from the
                one down the road?
              </p>
              <p>
                Meridian was started in {settings.foundedYear} to remove that
                uncertainty. We buy fewer cars than we could. We inspect them
                ourselves, photograph them honestly and put the history in
                writing before anyone is asked to commit.
              </p>
              <p>
                That approach is slower. It is also why most of our customers
                are sent by someone we have already looked after.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/inventory">
                  See the collection
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/contact">Visit the showroom</Link>
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand sm:aspect-[4/4.4]">
              <Image
                src="/vehicles/showroom-building.webp"
                alt="The Meridian Motors showroom on Haile Selassie Road"
                fill
                sizes="(max-width: 1024px) 100vw, 46vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 left-4 max-w-[16rem] rounded-xl border border-line bg-paper p-4 shadow-lg sm:-bottom-6 sm:left-6">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-ember">
                The showroom
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                {settings.address}
                <br />
                {settings.city}, {settings.country}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper">
        <div className="container-x py-16 md:py-20">
          <div className="grid gap-10 md:grid-cols-3">
            {[
              { value: "900+", label: "Cars placed since 2014" },
              { value: "120", label: "Point inspection on every car" },
              { value: "1", label: "Person who owns your journey" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="border-t border-ink/15 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0 md:first:border-l-0 md:first:pl-0"
              >
                <p className="display text-[clamp(2.6rem,5vw,4rem)]">
                  {stat.value}
                </p>
                <p className="mt-2 max-w-[13rem] text-xs uppercase leading-relaxed tracking-[0.12em] text-ink-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <SectionHeading
          eyebrow="How we work"
          title={
            <>
              Three things we refuse
              <br />
              to <span className="serif-accent text-ember">compromise.</span>
            </>
          }
          description="They sound simple written down. Holding to them is the whole job."
        />
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {principles.map((principle) => (
            <div key={principle.number} className="border-t border-line pt-5">
              <p className="text-[0.62rem] font-semibold tracking-[0.18em] text-ember">
                {principle.number}
              </p>
              <h3 className="mt-3 text-lg font-medium tracking-tight text-ink">
                {principle.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                {principle.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ink text-paper">
        <div className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow eyebrow-light mb-4">The story</p>
            <h2 className="display text-[clamp(2rem,4.4vw,3.5rem)]">
              Twelve years,
              <br />
              <span className="serif-accent text-ember">one standard.</span>
            </h2>
            <blockquote className="mt-8 border-l border-ember/50 pl-5">
              <Quote className="size-5 text-ember" />
              <p className="mt-3 font-serif text-xl italic leading-snug text-paper/85">
                “The best compliment we get is not that we sold someone a car.
                It is that they sent their brother.”
              </p>
              <footer className="mt-4 text-[0.68rem] uppercase tracking-[0.14em] text-paper/45">
                Amani Mrema · Dealer Principal
              </footer>
            </blockquote>
            <div className="relative mt-10 aspect-[16/10] overflow-hidden rounded-xl">
              <Image
                src="/vehicles/handover-keys.webp"
                alt="Handing over the keys to a new owner"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <ol className="space-y-0">
            {milestones.map((milestone) => (
              <li
                key={milestone.year}
                className="grid grid-cols-[4.5rem_1fr] gap-5 border-t border-paper/12 py-6 first:border-t-0 first:pt-0"
              >
                <span className="text-sm font-medium tracking-[0.06em] text-ember">
                  {milestone.year}
                </span>
                <div>
                  <h3 className="text-base font-medium text-paper">
                    {milestone.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-paper/55">
                    {milestone.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-16 md:py-24">
        <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand">
              <Image
                src="/vehicles/detail-interior.webp"
                alt="Leather interior detail"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative mt-8 aspect-[4/5] overflow-hidden rounded-xl bg-sand">
              <Image
                src="/vehicles/detail-wheel.webp"
                alt="Alloy wheel detail"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
          <div>
            <p className="eyebrow mb-4">Come by</p>
            <h2 className="display text-[clamp(1.9rem,4vw,3.2rem)]">
              The kettle is on,
              <br />
              the cars are{" "}
              <span className="serif-accent text-ember">ready.</span>
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-soft">
              We are on Haile Selassie Road in Masaki, five minutes from the
              peninsula. Weekdays need no appointment — weekends are better with
              one, so we can have the right car waiting.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/contact">Book a visit</Link>
              </Button>
              <Button asChild variant="outline">
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>
                  {settings.phone}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
