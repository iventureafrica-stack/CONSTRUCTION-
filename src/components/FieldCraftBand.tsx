import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { FIELD_CRAFT_ITEMS } from '../data/siteData';
import { DitherMode, DitherPanImage } from './DitherPanImage';
import { Reveal } from './Reveal';

const DITHER_OPTIONS: { value: DitherMode; label: string }[] = [
  { value: 'off', label: 'Clean' },
  { value: 'subtle', label: 'Subtle' },
  { value: 'editorial', label: 'Dither' },
];

export function FieldCraftBand() {
  const [ditherMode, setDitherMode] = useState<DitherMode>('subtle');
  const [motionPaused, setMotionPaused] = useState(false);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const activeItem = activeIdx !== null ? FIELD_CRAFT_ITEMS[activeIdx] : null;

  useEffect(() => {
    if (activeIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIdx(null);
      } else if (e.key === 'ArrowRight') {
        setActiveIdx((i) => (i === null ? null : (i + 1) % FIELD_CRAFT_ITEMS.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIdx((i) =>
          i === null
            ? null
            : (i - 1 + FIELD_CRAFT_ITEMS.length) % FIELD_CRAFT_ITEMS.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIdx]);

  return (
    <section
      id="field-craft"
      className="py-20 lg:py-24 bg-[#1B1820] text-white border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal variant="zoom">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/12">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#F3BF4C] mb-2.5">
                Field Craft &amp; Core Details
              </p>
              <h2
                className="font-bold text-white leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)', textWrap: 'balance' }}
              >
                From Blueprint to Hoistway
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Interactive texture mode control */}
              <div
                role="group"
                aria-label="Image finish mode"
                className="inline-flex items-center p-1 bg-white/8 border border-white/14 rounded-[4px]"
              >
                {DITHER_OPTIONS.map((opt) => {
                  const isActive = ditherMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setDitherMode(opt.value)}
                      className={`min-h-[42px] sm:min-h-[36px] px-3.5 text-xs font-semibold rounded-[3px] whitespace-nowrap shrink-0 cursor-pointer btn-tactile ${
                        isActive
                          ? 'bg-[#F3BF4C] text-[#1F1C22]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-pressed={motionPaused}
                onClick={() => setMotionPaused((p) => !p)}
                className="min-h-[44px] px-3.5 inline-flex items-center gap-2 text-xs font-semibold text-white/85 hover:text-[#F3BF4C] bg-white/8 border border-white/14 rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer btn-tactile"
              >
                {motionPaused ? (
                  <Play className="w-3.5 h-3.5" />
                ) : (
                  <Pause className="w-3.5 h-3.5" />
                )}
                <span>{motionPaused ? 'Play Pan' : 'Pause Pan'}</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Asymmetric 12-column editorial mosaic pairing all 6 site photographs */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 lg:gap-5">
          {FIELD_CRAFT_ITEMS.map((item, idx) => (
            <Reveal
              key={item.id}
              variant={idx % 3 === 0 ? 'depth' : idx % 3 === 1 ? 'pan-left' : 'pan-right'}
              delayMs={(idx % 4) * 55}
              className={item.spanClass}
            >
              <button
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`group relative block w-full overflow-hidden rounded-[4px] border border-white/12 bg-[#141217] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3BF4C] ${item.aspectClass}`}
              >
                <DitherPanImage
                  src={item.image}
                  alt={item.alt}
                  panVariant={item.panVariant}
                  ditherMode={ditherMode}
                  objectPosition={item.objectPosition}
                  paused={motionPaused}
                  fallbackTitle={item.title}
                  className="w-full h-full"
                  imgClassName="transition-transform duration-700 ease-out"
                />

                {/* Bottom contrast scrim so caption copy stays WCAG AA+ readable */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-3/5 z-[4] bg-gradient-to-t from-[#141217]/92 via-[#141217]/48 to-transparent pointer-events-none"
                />

                {/* Subtle expand cue on hover */}
                <span
                  aria-hidden="true"
                  className="absolute top-3.5 right-3.5 z-[5] w-9 h-9 inline-flex items-center justify-center rounded-[4px] bg-[#141217]/75 border border-white/20 text-white/85 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200"
                >
                  <Maximize2 className="w-4 h-4" />
                </span>

                <div className="absolute inset-x-0 bottom-0 z-[5] p-5 sm:p-6">
                  <p className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#F3BF4C]">
                    {item.discipline}
                  </p>
                  <h3 className="mt-1 text-base sm:text-lg font-bold text-white leading-snug tracking-[-0.01em] group-hover:text-[#F3BF4C] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-[13px] text-white/75 leading-relaxed max-w-md line-clamp-2">
                    {item.caption}
                  </p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Lightbox modal */}
      {activeItem && activeIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIdx(null)}
          className="fixed inset-0 z-[70] bg-[#0F0D12]/92 backdrop-enter flex items-end sm:items-center justify-center p-0 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="modal-enter w-full max-w-4xl bg-[#1B1820] border border-white/15 rounded-t-[14px] sm:rounded-[6px] overflow-hidden shadow-2xl pb-[env(safe-area-inset-bottom)]"
          >
            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-[#141217]">
              <DitherPanImage
                src={activeItem.image}
                alt={activeItem.alt}
                panVariant={activeItem.panVariant}
                ditherMode={ditherMode}
                objectPosition={activeItem.objectPosition}
                paused={motionPaused}
                loading="eager"
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                aria-label="Close photo preview"
                className="absolute top-3.5 right-3.5 z-[10] w-11 h-11 inline-flex items-center justify-center rounded-[4px] bg-[#141217]/88 border border-white/20 text-white hover:text-[#F3BF4C] cursor-pointer btn-tactile"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#F3BF4C] tabular-nums">
                  {activeItem.discipline} · {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(FIELD_CRAFT_ITEMS.length).padStart(2, '0')}
                </p>
                <h3 className="mt-1 text-lg sm:text-xl font-bold text-white">
                  {activeItem.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-white/75 max-w-xl leading-relaxed">
                  {activeItem.caption}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx(
                      (activeIdx - 1 + FIELD_CRAFT_ITEMS.length) %
                        FIELD_CRAFT_ITEMS.length
                    )
                  }
                  aria-label="Previous field photo"
                  className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] bg-white/8 border border-white/15 text-white hover:text-[#F3BF4C] cursor-pointer btn-tactile"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((activeIdx + 1) % FIELD_CRAFT_ITEMS.length)
                  }
                  aria-label="Next field photo"
                  className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] bg-white/8 border border-white/15 text-white hover:text-[#F3BF4C] cursor-pointer btn-tactile"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
