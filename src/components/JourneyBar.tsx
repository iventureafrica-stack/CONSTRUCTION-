import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface JourneyStop {
  id: string;
  label: string;
}

const STOPS: JourneyStop[] = [
  { id: 'top', label: 'Overview' },
  { id: 'contact', label: 'Estimator' },
  { id: 'engineering-story', label: '3D Story' },
  { id: 'services', label: 'Services' },
  { id: 'about', label: 'Profile' },
  { id: 'projects', label: 'Work' },
  { id: 'field-craft', label: 'Field Craft' },
  { id: 'team', label: 'Leadership' },
  { id: 'briefings', label: 'Briefings' },
];

export function JourneyBar() {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const nodes = STOPS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    ) as HTMLElement[];
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          const foundIdx = STOPS.findIndex((s) => s.id === visible[0].target.id);
          if (foundIdx !== -1) setActiveIdx(foundIdx);
        }
      },
      { rootMargin: '-22% 0px -48% 0px', threshold: [0.05, 0.25, 0.5] }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  const jumpTo = (index: number) => {
    const clamped = Math.max(0, Math.min(STOPS.length - 1, index));
    setActiveIdx(clamped);
    const target = document.getElementById(STOPS[clamped].id);
    if (!target) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });

    if (!prefersReduced) {
      target.classList.remove('stop-focus-anim');
      // Force reflow so rapid jumps replay the subtle zoom settle cleanly
      void target.offsetWidth;
      target.classList.add('stop-focus-anim');
      window.setTimeout(() => target.classList.remove('stop-focus-anim'), 650);
    }
  };

  return (
    <nav
      aria-label="Section journey controls"
      className="fixed safe-journey-pos left-1/2 -translate-x-1/2 z-30 max-w-[calc(100vw-1.5rem)]"
    >
      <div className="flex items-center gap-1 sm:gap-2 px-1.5 sm:px-2 py-1 bg-[#1F1C22]/96 text-white border border-white/15 rounded-[6px] shadow-[0_14px_32px_-12px_rgba(0,0,0,0.55)]">
        <button
          type="button"
          onClick={() => jumpTo(activeIdx - 1)}
          disabled={activeIdx === 0}
          aria-label="Previous section"
          className="w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center text-white/85 hover:text-[#F3BF4C] disabled:opacity-35 disabled:hover:text-white/85 rounded-[4px] cursor-pointer disabled:cursor-default btn-tactile"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Waypoint indicator + dots */}
        <div className="flex items-center gap-2 px-1.5 sm:px-2">
          <span className="text-[11px] font-bold text-[#F3BF4C] tabular-nums shrink-0">
            0{activeIdx + 1}/0{STOPS.length}
          </span>
          <span className="text-xs font-semibold text-white whitespace-nowrap min-w-[72px] text-center sm:text-left">
            {STOPS[activeIdx].label}
          </span>
          <div className="hidden sm:flex items-center gap-1.5 pl-1">
            {STOPS.map((stop, idx) => (
              <button
                key={stop.id}
                type="button"
                aria-label={`Jump to ${stop.label}`}
                aria-current={idx === activeIdx ? 'step' : undefined}
                onClick={() => jumpTo(idx)}
                className={`h-1.5 rounded-[1px] transition-all duration-200 cursor-pointer ${
                  idx === activeIdx
                    ? 'w-5 bg-[#F3BF4C]'
                    : 'w-2 bg-white/25 hover:bg-white/55'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => jumpTo(activeIdx + 1)}
          disabled={activeIdx === STOPS.length - 1}
          aria-label="Next section"
          className="w-11 h-11 sm:w-9 sm:h-9 inline-flex items-center justify-center text-white/85 hover:text-[#F3BF4C] disabled:opacity-35 disabled:hover:text-white/85 rounded-[4px] cursor-pointer disabled:cursor-default btn-tactile"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
}
