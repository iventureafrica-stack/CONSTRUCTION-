import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, ChevronLeft, ChevronRight, Image as ImageIcon, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/siteData';
import { isWebGLAvailable } from '../three/textures';
import { HERO_PHASES } from './HeroScene3D';
import { ElevatorLoader } from './ElevatorLoader';
import { BrandLogo } from './BrandLogo';

const LazyHeroScene3D = lazy(() =>
  import('./HeroScene3D').then((m) => ({ default: m.HeroScene3D }))
);

interface HeroProps {
  onOpenQuote: (context?: string) => void;
}

const SLIDE_POSITIONS = ['46% 32%', '50% 42%', '50% 58%', '50% 35%', '50% 32%'];
const SLIDE_DURATION_MS = 8500;

export function Hero({ onOpenQuote }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [use3D, setUse3D] = useState(true);
  const [webglCapable, setWebglCapable] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);

    const capable = isWebGLAvailable();
    setWebglCapable(capable);
    if (!capable || mq.matches) {
      setUse3D(false);
    }

    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const show3DScene = use3D && webglCapable && !reducedMotion;
  const effectivelyPaused = paused || !inView || !pageVisible || reducedMotion;

  useEffect(() => {
    if (show3DScene || effectivelyPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [show3DScene, effectivelyPaused]);

  const currentSlide = HERO_SLIDES[activeIndex];
  const currentPhase = HERO_PHASES[phaseIdx] ?? HERO_PHASES[0];

  const handlePrev = () => {
    setPaused(true);
    setDirection(-1);
    setActiveIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setPaused(true);
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (show3DScene) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (show3DScene) return;
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    if (startX === null || endX === null) return;
    const delta = endX - startX;
    if (Math.abs(delta) > 48) {
      if (delta < 0) handleNext();
      else handlePrev();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-[calc(100svh-4rem)] sm:min-h-[600px] lg:min-h-[680px] flex flex-col justify-between bg-[#0E1122] overflow-hidden"
    >
      {/* Background: Interactive 3D Elevator Shaft OR Photographic Slideshow Fallback */}
      <div className="absolute inset-0 overflow-hidden">
        {show3DScene ? (
          <Suspense fallback={<ElevatorLoader floor="01" label="Loading 3D Hoistway" />}>
            <LazyHeroScene3D
              paused={effectivelyPaused}
              onPhaseChange={setPhaseIdx}
              onFallback={() => setUse3D(false)}
            />
          </Suspense>
        ) : (
          HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const enterClip = 'inset(0 0 0 0)';
            const exitClip =
              direction === 1 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';

            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                style={{
                  clipPath: isActive ? enterClip : exitClip,
                  transform: isActive
                    ? 'translate3d(0, 0, 0)'
                    : direction === 1
                    ? 'translate3d(-3%, 0, 0)'
                    : 'translate3d(3%, 0, 0)',
                  transition: reducedMotion
                    ? 'none'
                    : 'clip-path 880ms cubic-bezier(0.22, 1, 0.36, 1), opacity 880ms cubic-bezier(0.22, 1, 0.36, 1), transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className={`absolute inset-0 will-change-transform ${
                  isActive ? 'opacity-100 z-[2]' : 'opacity-0 z-[1] pointer-events-none'
                }`}
              >
                <img
                  key={`${slide.id}-${isActive ? activeIndex : 'idle'}`}
                  src={slide.image}
                  alt={slide.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: SLIDE_POSITIONS[idx % SLIDE_POSITIONS.length] }}
                  className={`w-full h-full object-cover ${
                    isActive ? `kb-pan-${idx % 3}` : ''
                  } ${effectivelyPaused ? 'kb-paused' : ''}`}
                />
              </div>
            );
          })
        )}

        {/* Subtle ordered dither texture layered over photo fallback mode */}
        {!show3DScene && (
          <div
            aria-hidden="true"
            className={`absolute inset-0 z-[2] dither-overlay dither-subtle ${
              effectivelyPaused ? 'pan-paused' : ''
            }`}
          />
        )}

        {/* Solid/gradient contrast scrim preserving crisp text legibility without backdrop-filter over WebGL */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-[3] pointer-events-none ${
            show3DScene
              ? 'bg-gradient-to-r from-[#0E1122]/94 via-[#16192F]/68 to-transparent'
              : 'bg-gradient-to-r from-[#0E1122]/92 via-[#16192F]/66 to-[#1F2340]/34'
          }`}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 z-[3] bg-gradient-to-t from-[#0E1122]/85 to-transparent pointer-events-none"
        />
      </div>

      {/* Transparent logo lockup + masked editorial typography sequence */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-20 pb-12 lg:pt-28 lg:pb-16 flex-1 flex items-center pointer-events-none">
        <div className="max-w-xl pointer-events-auto">
          <BrandLogo variant="hero" tone="dark" className="mb-5" />

          <div className="mask-line mb-3">
            <p className="hero-seq-1 text-xs font-semibold tracking-[0.14em] uppercase text-[#19ACE2]">
              Elevator Engineering &amp; Shaft Construction
            </p>
          </div>

          <h1
            className="font-bold text-white leading-[1.08] tracking-[-0.025em]"
            style={{ fontSize: 'var(--text-hero)', textWrap: 'balance' }}
          >
            <span className="mask-line">
              <span className="mask-reveal-text">
                Commercial Elevators
              </span>
            </span>
            <span className="mask-line">
              <span
                className="mask-reveal-text"
                style={{ animationDelay: '220ms' }}
              >
                &amp; Shaft Construction
              </span>
            </span>
          </h1>

          <p className="hero-seq-3 mt-5 text-[15px] sm:text-base leading-[1.65] text-white/85 max-w-lg font-normal">
            In-house structural steel hoistways, passenger and freight lift installation, laser rail alignment, and preventive maintenance.
          </p>

          <div className="hero-seq-4 mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenQuote('New Site Survey & Shaft Assessment')}
              className="btn-amber-sweep inline-flex items-center gap-2.5 min-h-[48px] px-7 text-sm font-semibold text-[#16192F] bg-[#E4B329] hover:bg-[#CFA01B] rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Book a Shaft Survey
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#contact"
              className="inline-flex items-center min-h-[48px] px-5 text-sm font-semibold text-white bg-[#16192F]/75 border border-[#19ACE2]/45 hover:border-[#19ACE2] hover:text-[#19ACE2] rounded-[4px] whitespace-nowrap shrink-0 btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19ACE2]"
            >
              Launch 3D Estimator
            </a>
          </div>
        </div>
      </div>

      {/* Bottom control rail (solid translucent charcoal, NO backdrop-filter over WebGL) */}
      <div className="relative z-10 border-t border-white/15 bg-[#0E1122]/92">
        {!show3DScene && !reducedMotion && (
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/10 overflow-hidden pointer-events-none">
            <div
              key={`progress-${activeIndex}`}
              className={`h-full bg-[#E4B329] hero-progress-bar ${
                effectivelyPaused ? 'kb-paused' : ''
              }`}
            />
          </div>
        )}

        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {show3DScene ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85 min-w-0">
              <span className="font-bold text-[#E4B329] tabular-nums">
                {currentPhase.timeRange}
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="font-semibold text-white">{currentPhase.label}</span>
              <span aria-hidden="true" className="hidden md:inline text-white/30">·</span>
              <span className="hidden md:inline text-white/60">
                12s seamless architectural shaft loop
              </span>
            </div>
          ) : (
            <div
              key={currentSlide.id}
              className="panel-enter flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85 min-w-0"
            >
              <span className="font-semibold text-[#E4B329] tabular-nums">
                0{activeIndex + 1} / 0{HERO_SLIDES.length}
              </span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span className="font-medium text-white truncate">{currentSlide.tag}</span>
              <span aria-hidden="true" className="hidden md:inline text-white/35">·</span>
              <span className="hidden md:inline text-white/75">{currentSlide.caption}</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 shrink-0">
            {webglCapable && !reducedMotion && (
              <button
                type="button"
                onClick={() => setUse3D((v) => !v)}
                className="min-h-[44px] sm:min-h-[38px] px-3.5 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold text-white/85 hover:text-[#E4B329] bg-white/8 hover:bg-white/14 border border-white/15 rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer btn-tactile"
              >
                {show3DScene ? <ImageIcon className="w-3.5 h-3.5" /> : <Box className="w-3.5 h-3.5" />}
                {show3DScene ? 'Site Photos' : '3D Shaft'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume animation' : 'Pause animation'}
              className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center text-white/80 hover:text-[#E4B329] hover:bg-white/10 rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B329]"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>

            {!show3DScene && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous featured site photo"
                  className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center text-white/80 hover:text-[#E4B329] hover:bg-white/10 rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B329]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next featured site photo"
                  className="w-11 h-11 sm:w-10 sm:h-10 inline-flex items-center justify-center text-white/80 hover:text-[#E4B329] hover:bg-white/10 rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B329]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
