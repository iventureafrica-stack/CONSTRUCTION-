import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_SLIDES } from '../data/siteData';

interface HeroProps {
  onOpenQuote: (context?: string) => void;
}

export function Hero({ onOpenQuote }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion]);

  const currentSlide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      id="top"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full min-h-[540px] lg:min-h-[640px] flex flex-col justify-between bg-[#1F1C22] overflow-hidden"
    >
      {/* Crossfading background photography */}
      <div className="absolute inset-0">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <img
              key={slide.id}
              src={slide.image}
              alt={slide.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out ${
                isActive
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[1.03] pointer-events-none'
              }`}
            />
          );
        })}

        {/* Solid, disciplined Charcoal contrast scrim (no flashy neon/purple wash) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#1F1C22]/72"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#1F1C22]/90 via-[#1F1C22]/55 to-transparent"
        />
      </div>

      {/* Main focal proposition */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 pt-20 pb-12 lg:pt-28 lg:pb-16 flex-1 flex items-center">
        <div className="max-w-2xl">
          <p className="hero-seq-1 text-xs font-semibold tracking-[0.14em] uppercase text-[#F3BF4C] mb-4">
            Elevonic · Elevator Engineering &amp; Shaft Construction
          </p>

          <h1
            className="hero-seq-2 font-bold text-white leading-[1.08] tracking-[-0.025em]"
            style={{ fontSize: 'var(--text-hero)', textWrap: 'balance' }}
          >
            Commercial Elevators &amp; Shaft Construction
          </h1>

          <p className="hero-seq-3 mt-5 text-[15px] sm:text-base leading-[1.65] text-white/85 max-w-xl font-normal">
            In-house structural steel hoistways, passenger and freight lift installation, laser rail alignment, and preventive maintenance.
          </p>

          <div className="hero-seq-4 mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onOpenQuote('New Site Survey & Shaft Assessment')}
              className="inline-flex items-center gap-2.5 min-h-[48px] px-7 text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Book a Shaft Survey
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#projects"
              className="inline-flex items-center min-h-[48px] px-4 text-sm font-semibold text-white border border-white/30 hover:border-[#F3BF4C] hover:text-[#F3BF4C] rounded-[4px] whitespace-nowrap shrink-0 btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3BF4C]"
            >
              View Project Work
            </a>
          </div>
        </div>
      </div>

      {/* Bottom editorial caption & carousel control strip */}
      <div className="relative z-10 border-t border-white/15 bg-[#1F1C22]/70 backdrop-blur-[2px]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            key={currentSlide.id}
            className="panel-enter flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85 min-w-0"
          >
            <span className="font-semibold text-[#F3BF4C] tabular-nums">
              0{activeIndex + 1} / 0{HERO_SLIDES.length}
            </span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="font-medium text-white truncate">{currentSlide.tag}</span>
            <span aria-hidden="true" className="hidden md:inline text-white/35">·</span>
            <span className="hidden md:inline text-white/75">{currentSlide.caption}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume slide rotation' : 'Pause slide rotation'}
              className="w-11 h-11 inline-flex items-center justify-center text-white/80 hover:text-[#F3BF4C] hover:bg-white/10 rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3BF4C]"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous featured site photo"
              className="w-11 h-11 inline-flex items-center justify-center text-white/80 hover:text-[#F3BF4C] hover:bg-white/10 rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3BF4C]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next featured site photo"
              className="w-11 h-11 inline-flex items-center justify-center text-white/80 hover:text-[#F3BF4C] hover:bg-white/10 rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3BF4C]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
