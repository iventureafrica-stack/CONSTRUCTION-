import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Box, Check, Image as ImageIcon } from 'lucide-react';
import { SERVICES, ServiceItem } from '../data/siteData';
import { SafeImage } from './SafeImage';
import { Reveal } from './Reveal';
import { ElevatorLoader } from './ElevatorLoader';
import { isWebGLAvailable } from '../three/textures';
import type { ServiceSceneMode } from './ServiceScene3D';

const LazyServiceScene3D = lazy(() =>
  import('./ServiceScene3D').then((m) => ({ default: m.ServiceScene3D }))
);

interface ServicesProps {
  onSelectService: (service: ServiceItem) => void;
  onOpenQuote: (context?: string) => void;
}

export function Services({ onSelectService, onOpenQuote }: ServicesProps) {
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);
  const [viewMode, setViewMode] = useState<'3d' | 'photo'>('3d');
  const [webglOk, setWebglOk] = useState(true);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const activeService = SERVICES.find((s) => s.id === activeId) ?? SERVICES[0];

  useEffect(() => {
    const capable = isWebGLAvailable();
    setWebglOk(capable);
    if (!capable) setViewMode('photo');
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const pauseDrift = !inView || !pageVisible;
  const show3D = viewMode === '3d' && webglOk;

  return (
    <section ref={sectionRef} id="services" className="py-20 lg:py-24 bg-white border-b border-[#E3DEE8]">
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
              Select a discipline to animate its 3D engineering system or switch to field photography at any time.
            </p>
          </div>
        </Reveal>

        {/* Golden-ratio asymmetric selector + live detail viewport */}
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
            role="tabpanel"
            className="lg:col-span-7 bg-[#FAF9FB] border border-[#E3DEE8] rounded-[4px] overflow-hidden"
          >
            {/* Media Viewport with 3D System / Site Photo switch */}
            <div className="relative aspect-[16/10] w-full bg-[#19171E] overflow-hidden">
              {show3D ? (
                <Suspense
                  fallback={
                    <ElevatorLoader
                      floor={activeService.number}
                      label="Loading Engineering System"
                    />
                  }
                >
                  <LazyServiceScene3D mode={activeService.id as ServiceSceneMode} />
                </Suspense>
              ) : (
                <SafeImage
                  key={activeService.id}
                  src={activeService.image}
                  alt={activeService.imageAlt}
                  className={`w-full h-full object-cover object-center kb-editorial ${
                    pauseDrift ? 'kb-paused' : ''
                  }`}
                  fallbackTitle={activeService.title}
                />
              )}

              {webglOk && (
                <div className="absolute top-3 right-3 z-10 flex items-center bg-[#141217]/92 border border-white/15 rounded-[4px] p-0.5">
                  <button
                    type="button"
                    aria-pressed={show3D}
                    onClick={() => setViewMode('3d')}
                    className={`min-h-[40px] sm:min-h-[32px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold rounded-[3px] cursor-pointer ${
                      show3D ? 'bg-[#F3BF4C] text-[#1F1C22]' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    3D
                  </button>
                  <button
                    type="button"
                    aria-pressed={!show3D}
                    onClick={() => setViewMode('photo')}
                    className={`min-h-[40px] sm:min-h-[32px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold rounded-[3px] cursor-pointer ${
                      !show3D ? 'bg-[#F3BF4C] text-[#1F1C22]' : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Photo
                  </button>
                </div>
              )}
            </div>

            <div key={activeService.id} className="p-6 sm:p-8 panel-enter">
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
                <span className="mask-line">
                  <span className="mask-reveal-text" style={{ animationDelay: '60ms' }}>
                    {activeService.title}
                  </span>
                </span>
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
                    className="btn-amber-sweep min-h-[44px] px-5 text-xs sm:text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile"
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
