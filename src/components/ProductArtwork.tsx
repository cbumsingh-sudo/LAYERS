import { useState } from 'react';
import { Layers } from 'lucide-react';
import { ArtworkVariant } from '../types';

interface ProductArtworkProps {
  image?: string;
  artworkVariant: ArtworkVariant | 'custom-upload' | 'editorial-manifesto';
  alt: string;
  customPreviewUrl?: string;
  className?: string;
}

/**
 * Renders studio product photography when `image` is set, with a resilient error fallback,
 * OR renders bespoke streetwear vector garment / phone-case artwork for design editions.
 */
export function ProductArtwork({
  image,
  artworkVariant,
  alt,
  customPreviewUrl,
  className = '',
}: ProductArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (customPreviewUrl) {
    return (
      <img
        src={customPreviewUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  if (image && !imgError) {
    return (
      <img
        src={image}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  // Bespoke inline SVG streetwear studio artwork when no photo file is attached
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#111111] ${className}`}
      role="img"
      aria-label={alt}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(179, 20, 27, 0.24) 0%, rgba(10, 10, 10, 0.96) 72%)',
        }}
      />

      {artworkVariant === 'case-poem' && <PhoneCaseGraphic title="BE A POEM" subtitle="EVEN IF NO ONE KNOWS HOW TO READ YOU" accent="cream" />}
      {artworkVariant === 'case-rare' && <PhoneCaseGraphic title="RARE" subtitle="DESERVES." accent="crimson" />}
      {artworkVariant === 'case-crimson-grid' && <PhoneCaseGraphic title="LAYERS" subtitle="EST. 2026" accent="crimson" />}
      {artworkVariant === 'tee-bigger-dreams' && (
        <TeeGraphic headline="BIGGER DREAMS" subline="Everyday fits · 260GSM" tone="obsidian" />
      )}
      {artworkVariant === 'tee-carry-style' && (
        <TeeGraphic headline="CARRY STYLE" subline="Layer 04 · Charcoal Wash" tone="charcoal" />
      )}

      {(artworkVariant === 'photo' || artworkVariant === 'editorial-manifesto' || artworkVariant === 'custom-upload') && (
        <div className="relative z-10 flex flex-col items-center gap-3 px-6 text-center">
          <Layers className="h-7 w-7 text-[var(--color-accent-bright)]" strokeWidth={1.5} />
          <p className="font-brand-wide text-xs text-[var(--color-cream)]">LAYERSCART</p>
          <p className="font-serif-editorial text-xs italic text-[var(--color-cream-muted)]">
            {alt}
          </p>
        </div>
      )}
    </div>
  );
}

function PhoneCaseGraphic({
  title,
  subtitle,
  accent,
}: {
  title: string;
  subtitle: string;
  accent: 'crimson' | 'cream';
}) {
  const isCrimson = accent === 'crimson';
  return (
    <div className="relative z-10 flex h-[78%] w-[52%] flex-col justify-between rounded-[26px] border border-[#F3E9DC]/20 bg-[#0D0D0D] p-3.5 shadow-[0_24px_48px_rgba(0,0,0,0.85)]">
      {/* Camera module */}
      <div className="flex items-start justify-between">
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#F3E9DC]/15 bg-[#070707] p-1.5">
          <span className="h-3.5 w-3.5 rounded-full border border-[#F3E9DC]/25 bg-[#151515]" />
          <span className="h-3.5 w-3.5 rounded-full border border-[#F3E9DC]/25 bg-[#151515]" />
          <span className="h-3.5 w-3.5 rounded-full border border-[#F3E9DC]/25 bg-[#151515]" />
          <span className="m-auto h-1.5 w-1.5 rounded-full bg-[#F3E9DC]/40" />
        </div>
        <span className="text-[8px] uppercase tracking-[0.28em] text-[#F3E9DC]/45">LC·26</span>
      </div>

      {/* Case central artwork */}
      <div
        className={`my-auto flex flex-col items-center justify-center rounded-xl border px-2 py-4 text-center ${
          isCrimson
            ? 'border-[#D7191F]/50 bg-gradient-to-b from-[#B3141B]/35 to-[#0A0A0A]'
            : 'border-[#F3E9DC]/15 bg-[#151515]'
        }`}
      >
        <span className="font-display text-2xl leading-none tracking-wider text-[#F3E9DC]">
          {title}
        </span>
        <span className="mt-2 h-[1px] w-8 bg-[#D7191F]" />
        <span className="mt-2 font-serif-editorial text-[9px] italic leading-snug text-[#F3E9DC]/80">
          {subtitle}
        </span>
      </div>

      {/* Bottom lockup */}
      <div className="flex items-center justify-between border-t border-[#F3E9DC]/10 pt-2">
        <span className="text-[7px] uppercase tracking-[0.3em] text-[#F3E9DC]/50">LAYERSCART</span>
        <span className="h-1.5 w-1.5 bg-[#D7191F]" />
      </div>
    </div>
  );
}

function TeeGraphic({
  headline,
  subline,
  tone,
}: {
  headline: string;
  subline: string;
  tone: 'obsidian' | 'charcoal';
}) {
  const fill = tone === 'obsidian' ? '#141414' : '#1E1D1C';
  return (
    <div className="relative z-10 flex h-full w-full items-center justify-center p-5">
      <svg viewBox="0 0 240 280" className="h-full w-full max-w-[240px] drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)]">
        {/* Oversized Drop-Shoulder Tee Silhouette */}
        <path
          d="M74 28 C88 40, 152 40, 166 28 L206 46 L232 112 L194 128 L182 94 L182 252 L58 252 L58 94 L46 128 L8 112 L34 46 Z"
          fill={fill}
          stroke="rgba(243,233,220,0.16)"
          strokeWidth="1.5"
        />
        {/* Ribbed Collar */}
        <path
          d="M74 28 C88 44, 152 44, 166 28"
          fill="none"
          stroke="rgba(243,233,220,0.28)"
          strokeWidth="3"
        />
        {/* Graphic Back Print */}
        <rect
          x="74"
          y="78"
          width="92"
          height="112"
          fill="rgba(179,20,27,0.12)"
          stroke="rgba(215,25,31,0.55)"
          strokeWidth="1"
        />
        <text
          x="120"
          y="112"
          textAnchor="middle"
          fill="#F3E9DC"
          fontSize="19"
          fontFamily="Bebas Neue, sans-serif"
          letterSpacing="1.5"
        >
          {headline}
        </text>
        <line x1="94" y1="126" x2="146" y2="126" stroke="#D7191F" strokeWidth="1.5" />
        <text
          x="120"
          y="148"
          textAnchor="middle"
          fill="#F3E9DC"
          opacity="0.75"
          fontSize="7.5"
          fontFamily="Playfair Display, serif"
          fontStyle="italic"
        >
          {subline}
        </text>
        <text
          x="120"
          y="176"
          textAnchor="middle"
          fill="#D7191F"
          fontSize="6.5"
          fontFamily="DM Sans, sans-serif"
          letterSpacing="2.5"
        >
          LAYERSCART · EST. 2026
        </text>
      </svg>
    </div>
  );
}
