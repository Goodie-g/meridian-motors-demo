import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn("size-9", className)}
      aria-hidden="true"
      fill="none"
    >
      <rect width="40" height="40" rx="20" fill="currentColor" />
      <path
        d="M11 27V15.2c0-.7.85-1.03 1.32-.52l5.1 5.55a.84.84 0 0 0 1.24 0l5.02-5.55c.47-.51 1.32-.18 1.32.52V27"
        stroke="#f4f1ea"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path
        d="M25.5 27h3.5"
        stroke="#d75a2e"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({
  className,
  compact = false,
  inverted = false,
}: {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Meridian Motors — home"
      className={cn("group inline-flex items-center gap-3", className)}
    >
      <LogoMark
        className={cn(
          "transition-transform duration-500 group-hover:rotate-[-6deg]",
          inverted ? "text-paper" : "text-ink",
        )}
      />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "text-[1.05rem] font-semibold uppercase tracking-[0.2em]",
              inverted ? "text-paper" : "text-ink",
            )}
          >
            Meridian
          </span>
          <span
            className={cn(
              "mt-1 text-[0.55rem] font-medium uppercase tracking-[0.42em]",
              inverted ? "text-paper/55" : "text-ink-muted",
            )}
          >
            Motors · Dar
          </span>
        </span>
      )}
    </Link>
  );
}
