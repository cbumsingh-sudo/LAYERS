import { useState } from 'react';

interface BrandLogoProps {
  compact?: boolean;
  align?: 'left' | 'center';
}

export function BrandLogo({ compact = false, align = 'left' }: BrandLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <span
        className={`inline-flex ${
          align === 'center' ? 'justify-center text-center' : 'justify-start text-left'
        } select-none`}
      >
        <span
          className={`font-brand-wide font-semibold text-[var(--color-cream)] whitespace-nowrap ${
            compact ? 'text-sm sm:text-base tracking-[0.28em]' : 'text-base sm:text-lg tracking-[0.34em]'
          }`}
        >
          LAYERSCART
        </span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex ${
        align === 'center' ? 'justify-center' : 'justify-start'
      } items-center select-none`}
    >
      <img
        src="/assets/layerscart-logo.png"
        alt="LAYERSCART"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-auto max-w-[185px] sm:max-w-none object-contain ${
          compact ? 'h-[18px] sm:h-[24px] lg:h-[26px]' : 'h-7 sm:h-9'
        }`}
      />
    </span>
  );
}
