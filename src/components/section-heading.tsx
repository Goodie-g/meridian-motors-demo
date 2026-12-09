import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  link,
  linkLabel = "View all",
  align = "left",
  inverted = false,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  link?: string;
  linkLabel?: string;
  align?: "left" | "center";
  inverted?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className={cn("eyebrow mb-4", inverted && "eyebrow-light")}>
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "display text-[clamp(2rem,4.6vw,3.9rem)]",
            inverted ? "text-paper" : "text-ink",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-5 max-w-xl text-[0.95rem] leading-relaxed",
              inverted ? "text-paper/65" : "text-ink-soft",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link}
          className={cn(
            "group inline-flex w-fit items-center gap-2 border-b pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] transition-colors",
            inverted
              ? "border-paper/25 text-paper hover:border-ember hover:text-ember"
              : "border-ink/20 text-ink hover:border-ember hover:text-ember",
          )}
        >
          {linkLabel}
          <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
