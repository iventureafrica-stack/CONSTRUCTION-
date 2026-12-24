import { ArrowRight } from 'lucide-react';
import { INSIGHTS, InsightItem } from '../data/siteData';
import { DitherPanImage } from './DitherPanImage';
import { Reveal } from './Reveal';

interface InsightsSectionProps {
  onSelectInsight: (insight: InsightItem) => void;
}

export function InsightsSection({ onSelectInsight }: InsightsSectionProps) {
  return (
    <section id="briefings" className="py-20 lg:py-24 bg-white border-b border-[#E3DEE8]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="pb-10 border-b border-[#E3DEE8] flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6B587C] mb-2.5">
                Technical Notes
              </p>
              <h2
                className="font-bold text-[#2C2830] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Field Briefings
              </h2>
            </div>
            <p className="text-sm text-[#5A5461] max-w-md">
              Practical notes on shaft tolerances, core preparation, and lift modernization planning.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 divide-y divide-[#E3DEE8] border-b border-[#E3DEE8]">
          {INSIGHTS.map((item, idx) => (
            <Reveal
              key={item.id}
              variant={idx % 2 === 0 ? 'pan-left' : 'pan-right'}
              delayMs={idx * 70}
            >
              <article className="group py-8 first:pt-2 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
                <div className="md:col-span-4 relative aspect-[16/10] w-full rounded-[4px] overflow-hidden bg-[#2C2830]">
                  <DitherPanImage
                    src={item.image}
                    alt={item.imageAlt}
                    panVariant={idx % 2 === 0 ? 'lr' : 'rl'}
                    ditherMode="subtle"
                    objectPosition={
                      item.id === 'insight-blueprint-review'
                        ? '58% 58%'
                        : item.id === 'insight-rebar-coordination'
                        ? '58% 46%'
                        : '50% 45%'
                    }
                    className="w-full h-full"
                    fallbackTitle={item.title}
                  />
                </div>

                <div className="md:col-span-8 flex flex-col items-start">
                  <div className="flex items-center gap-2 text-xs text-[#6E6775] mb-2">
                    <span className="font-semibold text-[#6B587C]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readTime}</span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-[#2C2830] leading-snug tracking-[-0.015em] group-hover:text-[#6B587C] transition-colors">
                    {item.title}
                  </h3>

                  <p className="mt-2.5 text-sm sm:text-[15px] text-[#5A5461] leading-[1.65] max-w-2xl">
                    {item.excerpt}
                  </p>

                  <button
                    type="button"
                    onClick={() => onSelectInsight(item)}
                    className="mt-5 inline-flex items-center gap-2 min-h-[44px] pr-3 text-xs sm:text-sm font-semibold text-[#2C2830] hover:text-[#6B587C] cursor-pointer transition-colors"
                  >
                    Read Briefing
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
