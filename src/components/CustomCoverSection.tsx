import { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Move, RotateCcw, Smartphone } from 'lucide-react';
import { PHONE_MODELS, STUDIO_IMAGES, TAGLINES } from '../config/brand';
import { CustomCoverMeta } from '../types';
import {
  generateCasePreviewThumbnail,
  readImageDimensions,
  saveOriginalCoverAsset,
} from '../utils/customCoverStorage';

export interface CustomCoverPayload {
  phoneModel: string;
  finish: string;
  previewUrl: string;
  caption: string;
  customAssetId: string;
  customMeta: CustomCoverMeta;
}

interface CustomCoverSectionProps {
  customCoverPrice?: number;
  onAddCustomCover: (payload: CustomCoverPayload) => void;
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

const MIN_OFFSET = -45;
const MAX_OFFSET = 45;

function clampOffset(val: number): number {
  return Math.max(MIN_OFFSET, Math.min(MAX_OFFSET, Math.round(val)));
}

export function CustomCoverSection({
  customCoverPrice = 699,
  onAddCustomCover,
}: CustomCoverSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const caseFrameRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originOffsetX: number;
    originOffsetY: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originOffsetX: 0,
    originOffsetY: 0,
  });

  const [phoneModel, setPhoneModel] = useState<string>(PHONE_MODELS[0]);
  const [finish, setFinish] = useState<(typeof FINISH_OPTIONS)[number]>(FINISH_OPTIONS[0]);
  const [uploadedImage, setUploadedImage] = useState<string>(PRESET_ARTWORKS[0].url);
  const [uploadMeta, setUploadMeta] = useState<{
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    naturalWidth: number;
    naturalHeight: number;
    isUserUpload: boolean;
  }>({
    fileName: 'obsidian-art-preset.jpg',
    mimeType: 'image/jpeg',
    fileSizeBytes: 0,
    naturalWidth: 0,
    naturalHeight: 0,
    isUserUpload: false,
  });

  const [customCaption, setCustomCaption] = useState<string>('LAYERSCART · 2026');
  const [zoom, setZoom] = useState<number>(105);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Capture natural dimensions when image changes
  useEffect(() => {
    let cancelled = false;
    readImageDimensions(uploadedImage).then(({ width, height }) => {
      if (!cancelled && width > 0 && height > 0) {
        setUploadMeta((prev) => ({
          ...prev,
          naturalWidth: width,
          naturalHeight: height,
        }));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [uploadedImage]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a PNG, JPG, or WebP image file.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setUploadError('Image should be under 12MB.');
      return;
    }
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const rawDataUrl = reader.result;
        setUploadedImage(rawDataUrl);
        setUploadMeta({
          fileName: file.name,
          mimeType: file.type || 'image/jpeg',
          fileSizeBytes: file.size,
          naturalWidth: 0,
          naturalHeight: 0,
          isUserUpload: true,
        });
        // Reset pan/zoom nicely for the newly uploaded photo
        setZoom(110);
        setOffsetX(0);
        setOffsetY(0);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originOffsetX: offsetX,
      originOffsetY: offsetY,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || !caseFrameRef.current) return;
    const rect = caseFrameRef.current.getBoundingClientRect();
    const dxPercent = ((e.clientX - dragStateRef.current.startX) / Math.max(1, rect.width)) * 100;
    const dyPercent = ((e.clientY - dragStateRef.current.startY) / Math.max(1, rect.height)) * 100;

    setOffsetX(clampOffset(dragStateRef.current.originOffsetX + dxPercent));
    setOffsetY(clampOffset(dragStateRef.current.originOffsetY + dyPercent));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.active) {
      dragStateRef.current.active = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleResetTransform = () => {
    setZoom(105);
    setOffsetX(0);
    setOffsetY(0);
    setCustomCaption('LAYERSCART · 2026');
  };

  const handleAdd = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const assetId = `lc-custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      // Save full untouched original photo so it stays attached to the order
      await saveOriginalCoverAsset({
        assetId,
        originalDataUrl: uploadedImage,
        fileName: uploadMeta.fileName,
        mimeType: uploadMeta.mimeType,
        fileSizeBytes: uploadMeta.fileSizeBytes,
        naturalWidth: uploadMeta.naturalWidth,
        naturalHeight: uploadMeta.naturalHeight,
        savedAt: new Date().toISOString(),
      });

      // Generate lightweight preview matching exact zoom + move position
      const previewThumbnail = await generateCasePreviewThumbnail(uploadedImage, {
        zoom,
        offsetX,
        offsetY,
      });

      onAddCustomCover({
        phoneModel,
        finish: finish.id,
        previewUrl: previewThumbnail,
        caption: customCaption.trim(),
        customAssetId: assetId,
        customMeta: {
          assetId,
          fileName: uploadMeta.fileName,
          mimeType: uploadMeta.mimeType,
          fileSizeBytes: uploadMeta.fileSizeBytes,
          naturalWidth: uploadMeta.naturalWidth,
          naturalHeight: uploadMeta.naturalHeight,
          zoom,
          offsetX,
          offsetY,
          isUserUpload: uploadMeta.isUserUpload,
        },
      });

      setAdded(true);
      setTimeout(() => setAdded(false), 1600);
    } finally {
      setSaving(false);
    }
  };

  const isSamsung = phoneModel.toLowerCase().includes('samsung');
  const isOnePlusOrRealme =
    phoneModel.toLowerCase().includes('oneplus') || phoneModel.toLowerCase().includes('realme');

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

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
            {TAGLINES.covers} Upload your artwork or photo, pinch/drag to position it, and we
            preserve your full original file with your order.
          </p>

          <div className="mt-8 space-y-6">
            {/* Upload Artwork */}
            <div>
              <span className="block text-xs uppercase tracking-[0.18em] text-[var(--color-cream)]">
                1. Upload Photo or Pick a Preset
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
                  <span>Upload Photo</span>
                </button>

                {PRESET_ARTWORKS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setUploadedImage(preset.url);
                      setUploadMeta({
                        fileName: `${preset.label.toLowerCase().replace(/\s+/g, '-')}.jpg`,
                        mimeType: 'image/jpeg',
                        fileSizeBytes: 0,
                        naturalWidth: 0,
                        naturalHeight: 0,
                        isUserUpload: false,
                      });
                      setZoom(105);
                      setOffsetX(0);
                      setOffsetY(0);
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

              {uploadMeta.isUserUpload && (
                <p className="mt-2.5 text-xs text-[var(--color-cream-muted)]">
                  Original preserved <span aria-hidden="true">·</span>{' '}
                  <span className="text-[var(--color-cream)]">{uploadMeta.fileName}</span>
                  {uploadMeta.naturalWidth > 0 && (
                    <>
                      {' '}
                      <span aria-hidden="true">·</span>{' '}
                      <span className="tabular-nums">
                        {uploadMeta.naturalWidth}×{uploadMeta.naturalHeight}px
                      </span>
                    </>
                  )}
                  {uploadMeta.fileSizeBytes > 0 && (
                    <>
                      {' '}
                      <span aria-hidden="true">·</span>{' '}
                      <span className="tabular-nums">{formatFileSize(uploadMeta.fileSizeBytes)}</span>
                    </>
                  )}
                </p>
              )}

              {uploadError && (
                <p className="mt-2 text-xs text-[var(--color-accent-bright)]">{uploadError}</p>
              )}
            </div>

            {/* Phone Model & Stamp */}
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

            {/* Finish */}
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
                    className={`min-h-[40px] border px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors ${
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

            {/* Zoom & Move X/Y Controls */}
            <div className="border border-[var(--color-border)] bg-[#0A0A0A]/80 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  <Move className="h-3.5 w-3.5 text-[var(--color-accent-bright)]" />
                  <span>Zoom &amp; Position Photo</span>
                </span>
                <button
                  type="button"
                  onClick={handleResetTransform}
                  className="inline-flex items-center gap-1.5 border border-[var(--color-border)] px-2.5 py-1 text-[11px] uppercase tracking-[0.14em] text-[var(--color-cream-muted)] hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Center</span>
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                    <label htmlFor="artwork-zoom" className="text-[var(--color-cream-muted)]">
                      Zoom
                    </label>
                    <span className="tabular-nums text-[var(--color-cream)]">{zoom}%</span>
                  </div>
                  <input
                    id="artwork-zoom"
                    type="range"
                    min={100}
                    max={220}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="mt-2 w-full accent-[#D7191F]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                    <label htmlFor="artwork-move-x" className="text-[var(--color-cream-muted)]">
                      Move X
                    </label>
                    <span className="tabular-nums text-[var(--color-cream)]">
                      {offsetX > 0 ? `+${offsetX}%` : `${offsetX}%`}
                    </span>
                  </div>
                  <input
                    id="artwork-move-x"
                    type="range"
                    min={MIN_OFFSET}
                    max={MAX_OFFSET}
                    value={offsetX}
                    onChange={(e) => setOffsetX(Number(e.target.value))}
                    className="mt-2 w-full accent-[#D7191F]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em]">
                    <label htmlFor="artwork-move-y" className="text-[var(--color-cream-muted)]">
                      Move Y
                    </label>
                    <span className="tabular-nums text-[var(--color-cream)]">
                      {offsetY > 0 ? `+${offsetY}%` : `${offsetY}%`}
                    </span>
                  </div>
                  <input
                    id="artwork-move-y"
                    type="range"
                    min={MIN_OFFSET}
                    max={MAX_OFFSET}
                    value={offsetY}
                    onChange={(e) => setOffsetY(Number(e.target.value))}
                    className="mt-2 w-full accent-[#D7191F]"
                  />
                </div>
              </div>
            </div>

            {/* Submit Custom Cover */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleAdd}
                disabled={saving}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 bg-[var(--color-accent-bright)] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)] disabled:opacity-60 sm:w-auto"
              >
                {added ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Custom Case Added to Bag</span>
                  </>
                ) : saving ? (
                  <span>Saving Original Photo...</span>
                ) : (
                  <span>
                    Add Custom Cover to Cart — ₹{customCoverPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Live Interactive Phone Case Preview Mockup */}
        <div className="flex flex-col items-center justify-center lg:col-span-6">
          <div className="relative flex w-full max-w-md flex-col items-center justify-center border border-[var(--color-border)] bg-[#0A0A0A] px-6 py-12">
            {/* Subtle Crimson Studio Backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-72 w-72 rounded-full blur-[95px]"
              style={{ background: 'rgba(179, 20, 27, 0.32)' }}
            />

            {/* Realistic Phone Case Frame (touch-draggable) */}
            <div
              ref={caseFrameRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`relative z-10 h-[430px] w-[216px] touch-none select-none overflow-hidden rounded-[38px] border-[3px] border-[#2C2A28] shadow-[0_32px_64px_rgba(0,0,0,0.9)] transition-colors duration-200 ${
                isDragging ? 'cursor-grabbing border-[var(--color-accent-bright)]/60' : 'cursor-grab'
              }`}
              style={{ backgroundColor: finish.frame }}
              aria-label="Drag photo inside phone case to adjust position"
            >
              {/* Side Hardware Buttons */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-[5px] top-24 h-10 w-[3px] rounded-l bg-[#3B3835]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -left-[5px] top-36 h-10 w-[3px] rounded-l bg-[#3B3835]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-[5px] top-28 h-14 w-[3px] rounded-r bg-[#3B3835]"
              />

              {/* Uploaded Artwork Canvas with Zoom + Move X/Y */}
              <img
                src={uploadedImage}
                alt="Live custom phone case preview"
                referrerPolicy="no-referrer"
                draggable={false}
                className="pointer-events-none h-full w-full select-none object-cover"
                style={{
                  transform: `translate3d(${offsetX}%, ${offsetY}%, 0) scale(${zoom / 100})`,
                  transition: isDragging ? 'none' : 'transform 120ms ease-out',
                }}
              />

              {/* Finish Overlay Tint */}
              <div className={`pointer-events-none absolute inset-0 ${finish.overlay}`} />

              {/* Adaptive Camera Module Cutout */}
              {isSamsung ? (
                <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-[#090909]/95 p-1.5 shadow-lg">
                  <span className="h-4.5 w-4.5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4.5 w-4.5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4.5 w-4.5 rounded-full border border-white/25 bg-[#161616]" />
                </div>
              ) : isOnePlusOrRealme ? (
                <div className="pointer-events-none absolute left-1/2 top-4 flex h-16 w-16 -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#090909]/95 p-2 shadow-lg">
                  <span className="h-4 w-4 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4 w-4 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-4 w-4 rounded-full border border-white/25 bg-[#161616]" />
                </div>
              ) : (
                <div className="pointer-events-none absolute left-3.5 top-3.5 grid grid-cols-2 gap-1.5 rounded-[20px] border border-white/20 bg-[#0A0A0A]/95 p-2 shadow-lg">
                  <span className="h-5 w-5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-5 w-5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="h-5 w-5 rounded-full border border-white/25 bg-[#161616]" />
                  <span className="m-auto h-2 w-2 rounded-full bg-[#F3E9DC]/50" />
                </div>
              )}

              {/* Bottom Signature Stamp */}
              {customCaption.trim() && (
                <div className="pointer-events-none absolute inset-x-3 bottom-4 border-t border-white/25 bg-black/55 px-2.5 py-1.5 text-center backdrop-blur-xs">
                  <p className="truncate text-[9px] font-medium uppercase tracking-[0.26em] text-[#F3E9DC]">
                    {customCaption}
                  </p>
                </div>
              )}
            </div>

            <p className="relative z-10 mt-6 text-center text-xs uppercase tracking-[0.2em] text-[var(--color-cream-muted)]">
              Drag Photo to Move <span aria-hidden="true">·</span> {phoneModel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
