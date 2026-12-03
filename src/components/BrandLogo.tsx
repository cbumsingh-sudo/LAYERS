interface BrandLogoProps {
  compact?: boolean;
  align?: 'left' | 'center';
}

export function BrandLogo({ compact = false, align = 'left' }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex flex-col ${
        align === 'center' ? 'items-center text-center' : 'items-start text-left'
      } select-none`}
    >
      <span className="inline-flex items-center gap-2.5">
        <svg
          width={compact ? '18' : '22'}
          height={compact ? '18' : '22'}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M4 7.5L12 3L20 7.5L12 12L4 7.5Z"
            fill="var(--color-cream)"
          />
          <path
            d="M4 12.2L12 16.7L20 12.2"
            stroke="var(--color-accent-bright)"
            strokeWidth="2.1"
            strokeLinecap="square"
          />
          <path
            d="M4 16.8L12 21.3L20 16.8"
            stroke="var(--color-cream)"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeLinecap="square"
          />
        </svg>
        <span
          className={`font-brand-wide font-semibold text-[var(--color-cream)] whitespace-nowrap ${
            compact ? 'text-sm sm:text-base tracking-[0.28em]' : 'text-base sm:text-lg tracking-[0.34em]'
          }`}
        >
          LAYERSCART
        </span>
      </span>
      <span
        className={`text-[var(--color-cream-muted)] uppercase whitespace-nowrap ${
          compact
            ? 'mt-0.5 text-[9px] tracking-[0.38em] pl-[28px]'
            : 'mt-1 text-[10px] tracking-[0.42em] pl-[32px]'
        }`}
      >
        EST. 2026
      </span>
    </span>
  );
}
