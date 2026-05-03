export function SectionHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-3xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.28em] text-roseglass">{eyebrow}</p>
        <h2 className="font-display text-4xl font-bold text-white md:text-5xl">{title}</h2>
        {subtitle && <p className="mt-4 max-w-2xl text-sm leading-7 text-white/[0.58] md:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
