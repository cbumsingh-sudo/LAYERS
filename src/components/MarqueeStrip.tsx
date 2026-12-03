const MARQUEE_ITEMS = [
  'PRINTED MOBILE COVERS',
  'PREMIUM T-SHIRTS',
  'CUSTOM DESIGNS',
  'PERFECT FIT',
  'TRENDY STYLES',
];

export function MarqueeStrip() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      className="relative overflow-hidden border-y border-[var(--color-cream)]/15 bg-[var(--color-accent)] py-3.5 text-[var(--color-cream)]"
      aria-label="Brand highlights"
    >
      <div className="animate-marquee items-center">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center whitespace-nowrap text-xs font-semibold uppercase tracking-[0.28em]"
          >
            <span className="px-5">{item}</span>
            <span aria-hidden="true" className="text-[var(--color-cream)]/65">
              •
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
