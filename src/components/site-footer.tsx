import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

import { Logo } from "@/components/logo";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
} from "@/components/social-icons";
import { buildWhatsAppLink } from "@/lib/utils";
import type { DealershipSettings } from "@/lib/types";

const explore = [
  { label: "Inventory", href: "/inventory" },
  { label: "About us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Contact", href: "/contact" },
];

const browse = [
  { label: "SUVs", href: "/inventory?category=suv" },
  { label: "Sedans", href: "/inventory?category=sedan" },
  { label: "Pickups", href: "/inventory?category=pickup" },
  { label: "Luxury", href: "/inventory?category=luxury" },
];

export function SiteFooter({ settings }: { settings: DealershipSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto bg-ink text-paper">
      <div className="container-x pb-10 pt-16 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_0.6fr_0.6fr_1fr]">
          <div className="max-w-sm">
            <Logo inverted />
            <p className="mt-6 text-sm leading-relaxed text-paper/60">
              {settings.tagline} A curated collection of exceptional vehicles,
              backed by transparent inspections and a genuinely personal
              service in {settings.city}.
            </p>
            <div className="mt-7 flex items-center gap-2.5">
              {[
                { href: settings.socialLinks.instagram, icon: InstagramIcon, label: "Instagram" },
                { href: settings.socialLinks.facebook, icon: FacebookIcon, label: "Facebook" },
                { href: settings.socialLinks.linkedin, icon: LinkedInIcon, label: "LinkedIn" },
              ].map(({ href, icon: Icon, label }) =>
                href ? (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex size-9 items-center justify-center rounded-full border border-paper/15 text-paper/70 transition-colors hover:border-ember hover:text-ember"
                  >
                    <Icon className="size-3.5" />
                  </a>
                ) : null,
              )}
            </div>
          </div>

          <div>
            <p className="eyebrow eyebrow-light mb-5">Explore</p>
            <ul className="space-y-3 text-sm">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline text-paper/70 transition-colors hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow eyebrow-light mb-5">Browse</p>
            <ul className="space-y-3 text-sm">
              {browse.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-underline text-paper/70 transition-colors hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow eyebrow-light mb-5">Visit the showroom</p>
            <ul className="space-y-4 text-sm text-paper/70">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-ember" />
                <span>
                  {settings.address}
                  <br />
                  {settings.city}, {settings.country}
                </span>
              </li>
              <li>
                <a
                  href={`tel:${settings.phone.replace(/\s/g, "")}`}
                  className="flex gap-3 transition-colors hover:text-paper"
                >
                  <Phone className="mt-0.5 size-4 shrink-0 text-ember" />
                  {settings.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="flex gap-3 transition-colors hover:text-paper"
                >
                  <Mail className="mt-0.5 size-4 shrink-0 text-ember" />
                  {settings.email}
                </a>
              </li>
            </ul>
            <a
              href={buildWhatsAppLink(
                settings.whatsapp,
                `Hello ${settings.dealershipName}, I would like to speak with the team.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="group mt-6 inline-flex items-center gap-2 border-b border-paper/25 pb-1 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:border-ember hover:text-ember"
            >
              WhatsApp the team
              <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-paper/10 pt-7 text-[0.7rem] text-paper/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {settings.dealershipName}. Established {settings.foundedYear}.
            All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="transition-colors hover:text-paper">
              Privacy policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-paper">
              Terms of use
            </Link>
            <Link href="/admin/login" className="transition-colors hover:text-paper">
              Dealer login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
