"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";

import { TESTIMONIALS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const active = TESTIMONIALS[index];

  const move = (direction: number) => {
    setIndex(
      (current) =>
        (current + direction + TESTIMONIALS.length) % TESTIMONIALS.length,
    );
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
      <div className="flex flex-col justify-between gap-10">
        <div>
          <p className="eyebrow eyebrow-light mb-4">Client words</p>
          <h2 className="display text-[clamp(2rem,4.4vw,3.6rem)] text-paper">
            Heard on the
            <br />
            <span className="serif-accent text-ember">showroom floor.</span>
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-paper/60">
            Most of our business arrives through someone we have already looked
            after. These are a few of the reasons why.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous testimonial"
            className="flex size-11 items-center justify-center rounded-full border border-paper/20 text-paper/70 transition-colors hover:border-paper hover:text-paper"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next testimonial"
            className="flex size-11 items-center justify-center rounded-full border border-paper/20 text-paper/70 transition-colors hover:border-paper hover:text-paper"
          >
            <ArrowRight className="size-4" />
          </button>
          <div className="ml-3 flex items-center gap-2" aria-hidden="true">
            {TESTIMONIALS.map((item, dotIndex) => (
              <span
                key={item.name}
                className={cn(
                  "h-px w-6 transition-colors",
                  dotIndex === index ? "bg-ember" : "bg-paper/20",
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <figure
        key={active.name}
        className="flex flex-col justify-between border-t border-paper/15 pt-8 lg:border-l lg:border-t-0 lg:pl-14 lg:pt-0"
        style={{ animation: "var(--animate-fade-in)" }}
      >
        <Quote className="size-9 text-ember" aria-hidden="true" />
        <blockquote className="mt-7">
          <p className="font-serif text-[clamp(1.45rem,3.1vw,2.35rem)] italic leading-[1.35] text-paper">
            “{active.quote}”
          </p>
        </blockquote>
        <figcaption className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-paper">{active.name}</p>
            <p className="mt-1 text-xs text-paper/50">{active.role}</p>
          </div>
          <p className="rounded-full border border-paper/15 px-3.5 py-1.5 text-[0.62rem] uppercase tracking-[0.14em] text-paper/55">
            {active.vehicle}
          </p>
        </figcaption>
      </figure>
    </div>
  );
}
