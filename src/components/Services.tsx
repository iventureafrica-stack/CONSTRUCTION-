import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { SERVICES, ServiceItem } from '../data/siteData';
import { SafeImage } from './SafeImage';
import { Reveal } from './Reveal';

interface ServicesProps {
  onSelectService: (service: ServiceItem) => void;
  onOpenQuote: (context?: string) => void;
}

export function Services({ onSelectService, onOpenQuote }: ServicesProps) {
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);
  const activeService = SERVICES.find((s) => s.id === activeId) ?? SERVICES[0];

  return (
    <section id="services" className="py-20 lg:py-24 bg-white border-b border-[#E3DEE8]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[#E3DEE8]">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6B587C] mb-2.5">
                Capabilities
              </p>
              <h2
                className="font-bold text-[#2C2830] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Core Engineering Disciplines
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-[15px] text-[#5A5461] leading-[1.618]">
              Select a discipline to review technical scope, typical delivery timeline, and key deliverables included in our contracts.
            </p>
          </div>
        </Reveal>

        {/* Golden-ratio asymmetric selector + live detail viewport (replaces repetitive 3-col cards) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Interactive numbered ledger (5 columns ≈ 38.2%) */}
          <div
            role="tablist"
            aria-label="Engineering disciplines"
            className="lg:col-span-5 divide-y divide-[#E3DEE8] border-b border-[#E3DEE8]"
          >
            {SERVICES.map((service) => {
              const isSelected = service.id === activeService.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(service.id)}
                  className={`group w-full text-left py-5 px-3 -mx-3 flex items-start gap-4 transition-colors duration-150 cursor-pointer rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B587C] ${
                    isSelected ? 'bg-[#F2EFF5]' : 'hover:bg-[#FAF9FB]'
                  }`}
                >
                  <span
                    className={`text-xs font-bold tabular-nums mt-1.5 shrink-0 transition-colors ${
                      isSelected ? 'text-[#6B587C]' : 'text-[#8C8496]'
                    }`}
                  >
                    {service.number}
                  </span>

                  <div className="flex-1 min-w-0">
                    <h3
                      className={`text-base sm:text-lg font-bold leading-snug transition-colors ${
                        isSelected
                          ? 'text-[#2C2830]'
                          : 'text-[#4C4653] group-hover:text-[#2C2830]'
                      }`}
                    >
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#5A5461] leading-relaxed line-clamp-2">
                      {service.shortDesc}
                    </p>
                  </div>

                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 mt-1.5 transition-transform duration-200 ${
                      isSelected
                        ? 'text-[#6B587C] translate-x-0.5 -translate-y-0.5'
                        : 'text-[#9B93A4] group-hover:text-[#2C2830]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Golden-ratio spotlight frame (7 columns ≈ 61.8%) */}
          <div
            key={activeService.id}
            role="tabpanel"
            className="lg:col-span-7 panel-enter bg-[#FAF9FB] border border-[#E3DEE8] rounded-[4px] overflow-hidden"
          >
            <div className="relative aspect-[16/10] w-full bg-[#2C2830] overflow-hidden">
              <SafeImage
                src={activeService.image}
                alt={activeService.imageAlt}
                className="w-full h-full object-cover object-center"
                fallbackTitle={activeService.title}
              />
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#6B587C] mb-2">
                <span className="tabular-nums font-semibold">
                  Discipline {activeService.number}
                </span>
                <span aria-hidden="true" className="text-[#C6BDCE]">·</span>
                <span className="text-[#5A5461]">{activeService.scopeLabel}</span>
              </div>

              <h3
                className="font-bold text-[#2C2830] tracking-[-0.015em] leading-tight"
                style={{ fontSize: 'var(--text-h3)' }}
              >
                {activeService.title}
              </h3>

              <p className="mt-3 text-sm sm:text-[15px] text-[#5A5461] leading-[1.65]">
                {activeService.fullDesc}
              </p>

              <ul className="mt-6 pt-5 border-t border-[#E3DEE8] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {activeService.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#2C2830]">
                    <Check className="w-4 h-4 text-[#6B587C] shrink-0 mt-0.5" strokeWidth={2.25} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 pt-5 border-t border-[#E3DEE8] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs font-semibold text-[#5A5461] tabular-nums">
                  {activeService.specs}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectService(activeService)}
                    className="min-h-[44px] px-4 text-xs sm:text-sm font-semibold text-[#2C2830] border border-[#D4CDDC] hover:border-[#6B587C] hover:text-[#6B587C] rounded-[4px] cursor-pointer btn-tactile"
                  >
                    Full Spec Sheet
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenQuote(activeService.title)}
                    className="min-h-[44px] px-5 text-xs sm:text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile"
                  >
                    Request Proposal
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
