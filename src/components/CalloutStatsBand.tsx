import { ArrowRight } from 'lucide-react';
import { PHOTOS, PROCESS_PILLARS } from '../data/siteData';
import { DitherPanImage } from './DitherPanImage';
import { Reveal } from './Reveal';

interface CalloutStatsBandProps {
  onOpenQuote: (context?: string) => void;
}

export function CalloutStatsBand({ onOpenQuote }: CalloutStatsBandProps) {
  return (
    <section className="bg-[#2C2830]">
      <div className="relative overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <DitherPanImage
            src={PHOTOS.industrialSteelCore}
            alt=""
            panVariant="lr"
            ditherMode="subtle"
            objectPosition="52% 40%"
            className="w-full h-full opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#232028]/92 via-[#232028]/80 to-[#232028]/68" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <Reveal variant="depth">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#F3BF4C] mb-2.5">
                  Start a Project
                </p>
                <h2
                  className="font-bold text-white leading-[1.12] tracking-[-0.02em]"
                  style={{ fontSize: 'var(--text-h2)', textWrap: 'balance' }}
                >
                  Send Shaft Drawings for a Preliminary Review
                </h2>
                <p className="mt-4 text-sm sm:text-[15px] text-white/80 leading-[1.65] max-w-2xl">
                  Share your building type, floor count, and drawings to receive drive-system guidance, hoistway clearances, and project scheduling details.
                </p>
              </div>

              <div className="lg:col-span-4 flex lg:justify-end">
                <button
                  type="button"
                  onClick={() => onOpenQuote('Preliminary Shaft Drawing Review')}
                  className="btn-amber-sweep inline-flex items-center gap-2.5 min-h-[48px] px-7 text-sm font-semibold text-[#2C2830] bg-white hover:bg-[#F3BF4C] rounded-[4px] cursor-pointer btn-tactile whitespace-nowrap"
                >
                  Schedule Technical Call
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Flush Gold workflow strip (replaces fake statistics) */}
      <div className="bg-[#F3BF4C] text-[#2C2830] border-t border-[#2C2830]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#2C2830]/15">
          {PROCESS_PILLARS.map((pillar) => (
            <div key={pillar.step} className="py-7 sm:py-8 sm:px-8 first:sm:pl-0 last:sm:pr-0">
              <p className="text-xs font-extrabold tracking-[0.14em] tabular-nums text-[#2C2830]/65">
                STEP {pillar.step}
              </p>
              <p className="mt-2 text-lg font-bold text-[#2C2830]">
                {pillar.label}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-[#2C2830]/80 leading-relaxed">
                {pillar.sub}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
