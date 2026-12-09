export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 border-b border-line pb-6 md:flex-row md:items-end">
      <div>
        {eyebrow && (
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ember">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1.5 text-2xl font-medium tracking-tight text-ink md:text-[2rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
