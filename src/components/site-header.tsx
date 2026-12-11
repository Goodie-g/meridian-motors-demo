"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Clock,
  MapPin,
  Menu,
  Phone,
} from "lucide-react";

import { Logo } from "@/components/logo";
import { FacebookIcon, InstagramIcon } from "@/components/social-icons";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_LINKS } from "@/lib/constants";
import type { DealershipSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SiteHeader({ settings }: { settings: DealershipSettings }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden bg-ink text-paper/75 lg:block">
        <div className="container-x flex h-9 items-center justify-between text-[0.68rem] tracking-[0.08em]">
          <div className="flex items-center gap-7">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3 text-ember" />
              {settings.address}, {settings.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3 text-ember" />
              Mon–Fri 08:30–18:00 · Sat 09:00–16:00
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-paper"
            >
              <Phone className="size-3 text-ember" />
              {settings.phone}
            </a>
            <span className="h-3 w-px bg-paper/20" />
            <div className="flex items-center gap-3">
              <a
                href={settings.socialLinks.instagram || "https://instagram.com"}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="transition-colors hover:text-ember"
              >
                <InstagramIcon className="size-3.5" />
              </a>
              <a
                href={settings.socialLinks.facebook || "https://facebook.com"}
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="transition-colors hover:text-ember"
              >
                <FacebookIcon className="size-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled
            ? "border-line bg-ivory/92 shadow-[0_10px_30px_-24px_rgba(17,18,15,0.5)] backdrop-blur-xl"
            : "border-transparent bg-ivory",
        )}
      >
        <div className="container-x flex h-[4.5rem] items-center justify-between gap-6 md:h-20">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] transition-colors",
                  isActive(item.href)
                    ? "text-ink"
                    : "text-ink-muted hover:text-ink",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "absolute -bottom-0.5 left-0 h-px bg-ember transition-all duration-300",
                    isActive(item.href) ? "w-full" : "w-0",
                  )}
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={`tel:${settings.phone.replace(/\s/g, "")}`}
              className="hidden size-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink md:flex lg:hidden xl:flex"
              aria-label={`Call ${settings.dealershipName}`}
            >
              <Phone className="size-4" />
            </a>
            <Button
              asChild
              className="booking-cta hidden sm:inline-flex"
              size="sm"
            >
              <Link href="/contact">
                Book a viewing
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  className="flex size-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-colors hover:border-ink lg:hidden"
                  aria-label={open ? "Close navigation" : "Open navigation"}
                >
                  <Menu className="size-5" />
                </button>
              </SheetTrigger>
              <SheetContent className="bg-ivory p-0">
                <div className="flex h-full flex-col">
                  <div className="border-b border-line px-7 py-6">
                    <Logo />
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                    <SheetDescription className="sr-only">
                      Explore {settings.dealershipName}
                    </SheetDescription>
                  </div>

                  <nav
                    aria-label="Mobile"
                    className="flex flex-col px-7 pt-6"
                    onClick={() => setOpen(false)}
                  >
                    {NAV_LINKS.map((item, index) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "group flex items-center justify-between border-b border-line/70 py-4 transition-colors",
                          isActive(item.href)
                            ? "text-ember"
                            : "text-ink hover:text-ember",
                        )}
                      >
                        <span className="flex items-baseline gap-4">
                          <span className="text-[0.6rem] font-medium tracking-[0.18em] text-ink-muted">
                            0{index + 1}
                          </span>
                          <span className="display text-2xl">{item.label}</span>
                        </span>
                        <ArrowUpRight className="size-4 opacity-40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </Link>
                    ))}
                  </nav>

                  <div className="mt-auto space-y-5 border-t border-line bg-sand/40 px-7 py-7">
                    <p className="eyebrow">Speak to the showroom</p>
                    <a
                      href={`tel:${settings.phone.replace(/\s/g, "")}`}
                      className="block text-lg font-medium text-ink"
                    >
                      {settings.phone}
                    </a>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {settings.address}
                      <br />
                      {settings.city}, {settings.country}
                    </p>
                    <Button asChild className="w-full" size="lg">
                      <Link href="/inventory" onClick={() => setOpen(false)}>
                        Explore the collection
                      </Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
