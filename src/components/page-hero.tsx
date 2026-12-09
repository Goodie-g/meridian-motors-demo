import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export function Breadcrumbs({
  items,
  inverted = false,
}: {
  items: { label: string; href?: string }[];
  inverted?: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb">
      <ol
        className={cn(
          "flex flex-wrap items-center gap-1.5 text-[0.68rem] tracking-[0.06em]",
          inverted ? "text-paper/55" : "text-ink-muted",
        )}
      >
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-1.5">
            {item.href ? (
              <Link
                href={item.href}
                className={cn(
                  "transition-colors",
                  inverted ? "hover:text-paper" : "hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span className={inverted ? "text-paper/85" : "text-ink"}>
                {item.label}
              </span>
            )}
            {index < items.length - 1 && <ChevronRight className="size-3 opacity-50" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({
  eyebrow,
  title,
  accent,
  description,
  breadcrumb,
  children,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  breadcrumb?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-line bg-ivory">
      <div className="container-x pb-14 pt-10 md:pb-20 md:pt-14">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: breadcrumb ?? title }]}
        />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_0.9fr] lg:items-end">
          <div className="max-w-3xl">
            <p className="eyebrow mb-4">{eyebrow}</p>
            <h1 className="display text-[clamp(2.6rem,7vw,5.5rem)]">
              {title}
              {accent && (
                <>
                  {" "}
                  <span className="serif-accent text-ember">{accent}</span>
                </>
              )}
            </h1>
          </div>
          <div className="lg:pb-2">
            {description && (
              <p className="max-w-md text-[0.95rem] leading-relaxed text-ink-soft">
                {description}
              </p>
            )}
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
