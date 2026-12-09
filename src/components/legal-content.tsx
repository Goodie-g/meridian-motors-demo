import Link from "next/link";

export function LegalContent({
  updated,
  intro,
  sections,
}: {
  updated: string;
  intro: string;
  sections: { title: string; body: React.ReactNode }[];
}) {
  return (
    <section className="container-x py-14 md:py-20">
      <div className="grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-20">
        <aside>
          <div className="sticky top-28">
            <p className="eyebrow mb-4">On this page</p>
            <nav aria-label="On this page" className="space-y-2">
              {sections.map((section, index) => (
                <a
                  key={section.title}
                  href={`#section-${index + 1}`}
                  className="block text-xs leading-relaxed text-ink-muted transition-colors hover:text-ink"
                >
                  <span className="mr-2 inline-block w-4 text-ink-muted/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </a>
              ))}
            </nav>
            <div className="mt-8 border-t border-line pt-5">
              <p className="text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted">
                Last updated
              </p>
              <p className="mt-1 text-xs text-ink-soft">{updated}</p>
            </div>
          </div>
        </aside>

        <div className="max-w-2xl">
          <p className="text-lg leading-relaxed text-ink-soft">{intro}</p>
          <div className="mt-10 space-y-10">
            {sections.map((section, index) => (
              <section
                key={section.title}
                id={`section-${index + 1}`}
                className="scroll-mt-28"
              >
                <h2 className="text-lg font-medium tracking-tight text-ink">
                  <span className="mr-3 text-[0.65rem] font-semibold tracking-[0.16em] text-ember">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-soft [&_a]:underline [&_a]:hover:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
                  {section.body}
                </div>
              </section>
            ))}
          </div>
          <div className="mt-12 rounded-xl border border-line bg-paper p-5 text-sm leading-relaxed text-ink-soft">
            Questions about this document? Write to{" "}
            <a
              href="mailto:hello@meridianmotors.co.tz"
              className="underline hover:text-ink"
            >
              hello@meridianmotors.co.tz
            </a>{" "}
            or visit the{" "}
            <Link href="/contact" className="underline hover:text-ink">
              contact page
            </Link>
            .
          </div>
        </div>
      </div>
    </section>
  );
}
