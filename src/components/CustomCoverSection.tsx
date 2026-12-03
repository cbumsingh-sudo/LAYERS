import { useRef, useState } from 'react';
import { Check, ImagePlus, RotateCcw, Smartphone } from 'lucide-react';
import { PHONE_MODELS, STUDIO_IMAGES, TAGLINES } from '../config/brand';

interface CustomCoverSectionProps {
  onAddCustomCover: (payload: {
    phoneModel: string;
    finish: string;
    previewUrl: string;
    caption: string;
  }) => void;
}

const PRESET_ARTWORKS = [
  { label: 'Obsidian Art', url: STUDIO_IMAGES.caseObsidianArt },
  { label: 'Crimson Tribe', url: STUDIO_IMAGES.teeCrimsonDrop },
  { label: 'Cream Poetry', url: STUDIO_IMAGES.teeCreamPoem },
];

const FINISH_OPTIONS = [
  { id: 'Matte Obsidian', overlay: 'bg-black/15', frame: '#111111' },
  { id: 'Crimson Tint', overlay: 'bg-[#B3141B]/25', frame: '#1A0B0D' },
  { id: 'Frosted Smoke', overlay: 'bg-white/5', frame: '#1C1C1C' },
] as const;

export function CustomCoverSection({ onAddCustomCover }: CustomCoverSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [phoneModel, setPhoneModel] = useState<string>(PHONE_MODELS[0]);
  const [finish, setFinish] = useState<(typeof FINISH_OPTIONS)[number]>(FINISH_OPTIONS[0]);
  const [uploadedImage, setUploadedImage] = useState<string>(PRESET_ARTWORKS[0].url);
  const [customCaption, setCustomCaption] = useState<string>('LAYERSCART · 2026');
  const [zoom, setZoom] = useState<number>(105);
  const [added, setAdded] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setUploadError('Image should be under 6MB for print clarity.');
      return;
    }
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAdd = () => {
    onAddCustomCover({
      phoneModel,
      finish: finish.id,
      previewUrl: uploadedImage,
      caption: customCaption.trim(),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const isSamsung = phoneModel.toLowerCase().includes('samsung');
  const isOnePlusOrRealme =
    phoneModel.toLowerCase().includes('oneplus') || phoneModel.toLowerCase().includes('realme');

  return (
    <section
      id="custom-design"
      className="border-y border-[var(--color-border)] bg-[var(--color-surface)] py-16 sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Controls */}
        <div className="lg:col-span-6">
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--color-accent-bright)]">
            Custom Cover Lab
          </p>
          <h2 className="font-display mt-1 text-4xl leading-none text-[var(--color-cream)] sm:text-6xl">
            DESIGN YOUR OWN COVER
          </h2>
          <p className="font-serif-editorial mt-3 text-base italic text-[var(--color-cream)]/85">
            {TAGLINES.covers} Upload your artwork, photography, or quote — printed edge-to-edge on
            shockproof matte polycarbonate.
          </p>

          <div className="mt-8 space-y-6">
            {/* Upload Artwork */}
            <div>
              <span className="block text-xs uppercase tracking-[0.18em] text-[var(--color-cream)]">
                1. Upload Artwork or Try a Preset
              </span>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="custom-cover-upload"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)]/15 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent-bright)]"
                >
                  <ImagePlus className="h-4 w-4" />
                  <span>Upload Image</span>
                </button>

                {PRESET_ARTWORKS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setUploadedImage(preset.url);
                      setUploadError(null);
                    }}
                    className={`min-h-[44px] border px-3.5 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                      uploadedImage === preset.url
                        ? 'border-[var(--color-cream)] bg-[#1D1D1D] text-[var(--color-cream)]'
                        : 'border-[var(--color-border)] bg-[#0D0D0D] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              {uploadError && (
                <p className="mt-2 text-xs text-[var(--color-accent-bright)]">{uploadError}</p>
              )}
            </div>

            {/* Phone Model & Finish */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="custom-phone-model"
                  className="block text-xs uppercase tracking-[0.18em] text-[var(--color-cream)]"
                >
                  2. Phone Model
                </label>
                <div className="relative mt-2">
                  <Smartphone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-cream-muted)]" />
                  <select
                    id="custom-phone-model"
                    value={phoneModel}
                    onChange={(e) => setPhoneModel(e.target.value)}
                    className="h-11 w-full border border-[var(--color-border-strong)] bg-[#0A0A0A] pl-9 pr-3 text-sm text-[var(--color-cream)] focus:border-[var(--color-accent-bright)] focus:outline-none"
                  >
                    {PHONE_MODELS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="custom-case-caption"
                  className="block text-xs uppercase tracking-[0.18em] text-[var(--color-cream)]"
                >
                  3. Signature Stamp (Optional)
                </label>
                <input
                  id="custom-case-caption"
                  type="text"
                  maxLength={26}
                  value={customCaption}
                  onChange={(e) => setCustomCaption(e.target.value)}
                  placeholder="Your name or quote"
                  className="mt-2 h-11 w-full border border-[var(--color-border-strong)] bg-[#0A0A0A] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                />
              </div>
            </div>

            {/* Finish & Zoom */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <span className="block text-xs uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  Case Finish
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FINISH_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFinish(opt)}
                      className={`px-3 py-2 text-xs uppercase tracking-[0.12em] border transition-colors ${
                        finish.id === opt.id
                          ? 'border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                          : 'border-[var(--color-border)] bg-[#0A0A0A] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]'
                      }`}
                    >
                      {opt.id}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                  <label htmlFor="artwork-zoom" className="text-[var(--color-cream)]">
                    Artwork Scale
                  </label>
                  <span className="tabular-nums text-[var(--color-cream-muted)]">{zoom}%</span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <input
                    id="artwork-zoom"
                    type="range"
                    min={100}
                    max={150}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full accent-[#D7191F]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(105);
                      setCustomCaption('LAYERSCART · 2026');
                    }}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--color-border)] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
                    aria-label="Reset customizer"
                    title="Reset"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Submit Custom Cover */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 bg-[var(--color-accent-bright)] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] sm:w-auto"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Custom Case Added to Bag</span>
                  </>
                ) : (
                  <span>Add Custom Cover to Cart — ₹699</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Live Phone Case Preview Mockup */}
        <div className="flex flex-col items-center justify-center lg:col-span-6">
          <div className="relative flex w-full max-w-md flex-col items-center justify-center border border-[var(--color-border)] bg-[#0A0A0A] px-6 py-12">
            {/* Subtle Crimson Studio Backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-72 w-72 rounded-full blur-[95px]"
              style={{ background: 'rgba(179, 20, 27, 0.32)' }}
            />

            {/* Realistic Phone Case Frame */}
            <div
              className="relative z-10 h-[430px] w-[216px] overflow-hidden rounded-[38px] border-[3px] border-[#2C2A28] shadow-[0_32px_64px_rgba(0,0,0,0.9)] transition-colors duration-200"
              style={{ backgroundColor: finish.frame }}
            >
              {/* Side Hardware Buttons */}
              <span
                aria-hidden="true"
                className="absolute -left-[5px] top-24 h-10 w-[3px] rounded-l bg-[#3B3835]"
              />
              <span
                aria-hidden="true"
                className="absolute -left-[5px] top-36 h-10 w-[3px] rounded-l bg-[#3B3835]"
              />
              <span
                aria-hidden="true"
                className="absolute -right-[5px] top-28 h-14 w-[3px] rounded-r bg-[#3B3835]"
              />

              {/* Uploaded Artwork Canvas */}
              <img
                src={uploadedImage}
                alt="Live custom phone case preview"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-150"
                style={{ transform: `scale(${zoom / 100})` }}
              />

              {/* Finish Overlay Tint */}
              <div className={`pointer-events-none absolute inset-0 ${finish.overlay}`} />

              {/* Adaptive Camera Module Cutout */}
              {isSamsung ? (
                <div className="absolute left-4 top-4 flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-[#090909]/95 p-1.5 shadow-lg">
                  <span className="h-4.5 w-4.5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4.5 w-4.5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4.5 w-4.5 rounded-full border border-white/25 bg-[#161616]" />
                </div>
              ) : isOnePlusOrRealme ? (
                <div className="absolute left-1/2 top-4 flex h-16 w-16 -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#090909]/95 p-2 shadow-lg">
                  <span className="h-4 w-4 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4 w-4 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4 w-4 rounded-full border border-white/25 bg-[#161616]" />
                </div>
              ) : (
                <div className="absolute left-3.5 top-3.5 grid grid-cols-2 gap-1.5 rounded-[20px] border border-white/20 bg-[#0A0A0A]/95 p-2 shadow-lg">
                  <span className="h-5 w-5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-5 w-5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-5 w-5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="m-auto h-2 w-2 rounded-full bg-[#F3E9DC]/50" />
                </div>
              )}

              {/* Bottom Signature Stamp */}
              {customCaption.trim() && (
                <div className="absolute inset-x-3 bottom-4 border-t border-white/25 bg-black/55 px-2.5 py-1.5 text-center backdrop-blur-xs">
                  <p className="truncate text-[9px] font-medium uppercase tracking-[0.26em] text-[#F3E9DC]">
                    {customCaption}
                  </p>
                </div>
              )}
            </div>

            <p className="relative z-10 mt-6 text-center text-xs uppercase tracking-[0.2em] text-[var(--color-cream-muted)]">
              Live Preview <span aria-hidden="true">·</span> {phoneModel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
