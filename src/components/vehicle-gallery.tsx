"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { VehicleImage } from "@/lib/types";
import { cn } from "@/lib/utils";

export function VehicleGallery({ images }: { images: VehicleImage[] }) {
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const current = images[active];

  const move = useCallback(
    (direction: number) => {
      setActive(
        (index) => (index + direction + images.length) % images.length,
      );
    },
    [images.length],
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, move]);

  if (!current) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-sand text-sm text-ink-muted">
        Photography coming soon
      </div>
    );
  }

  return (
    <div>
      <div className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-sand">
        <Image
          src={current.url}
          alt={current.altText}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 62vw"
          className="object-cover"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3">
          <span className="rounded-full bg-ink/55 px-3 py-1.5 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-paper backdrop-blur">
            {active + 1} / {images.length}
          </span>
          <button
            type="button"
            onClick={() => setLightbox(true)}
            className="flex size-9 items-center justify-center rounded-full bg-paper/90 text-ink backdrop-blur transition-colors hover:bg-paper"
            aria-label="Open full-screen gallery"
          >
            <Expand className="size-4" />
          </button>
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label="Previous photograph"
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 text-ink opacity-0 shadow-lg transition-all hover:bg-paper group-hover:opacity-100"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label="Next photograph"
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 text-ink opacity-0 shadow-lg transition-all hover:bg-paper group-hover:opacity-100"
            >
              <ArrowRight className="size-4" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show photograph ${index + 1}`}
              aria-current={index === active}
              className={cn(
                "relative aspect-[4/3] w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-sand transition-all sm:w-24",
                index === active
                  ? "border-ink opacity-100"
                  : "border-transparent opacity-65 hover:opacity-100",
              )}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="96px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Dialog open={lightbox} onOpenChange={setLightbox}>
        <DialogContent className="max-w-6xl border-0 bg-ink/95 p-0 shadow-2xl backdrop-blur">
          <DialogTitle className="sr-only">
            {current.altText || "Vehicle photograph"}
          </DialogTitle>
          <div className="relative aspect-[16/10] w-full">
            <Image
              src={current.url}
              alt={current.altText}
              fill
              sizes="95vw"
              className="object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-4 px-4 py-3 text-paper">
            <p className="max-w-xl text-xs text-paper/60">{current.altText}</p>
            <div className="flex items-center gap-2">
              <span className="mr-2 text-xs text-paper/50">
                {active + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous photograph"
                className="flex size-9 items-center justify-center rounded-full border border-paper/20 text-paper hover:bg-paper/10"
              >
                <ArrowLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next photograph"
                className="flex size-9 items-center justify-center rounded-full border border-paper/20 text-paper hover:bg-paper/10"
              >
                <ArrowRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightbox(false)}
                aria-label="Close gallery"
                className="ml-1 flex size-9 items-center justify-center rounded-full bg-paper text-ink hover:bg-sand"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
