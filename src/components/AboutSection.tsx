import { ArrowRight } from 'lucide-react';
import { PHOTOS } from '../data/siteData';
import { SafeImage } from './SafeImage';
import { Reveal } from './Reveal';

interface AboutSectionProps {
  onOpenQuote: (context?: string) => void;
}

const PILLARS = [
  {
    label: 'In-House Steel Fabrication',
    detail: 'Self-supporting hoistway towers welded and inspected before delivery.',
  },
  {
    label: 'Laser Shaft Alignment',
    detail: 'Optical reference lines checked throughout rail installation and door framing.',
  },
  {
    label: 'Ongoing Service Support',
    detail: 'Preventive inspections and replacement parts support for drives and doors.',
  },
];

export function AboutSection({ onOpenQuote }: AboutSectionProps) {
  return (
    <section id="about" className="py-20 lg:py-24 bg-[#FAF9FB] border-b border-[#E3DEE8]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <Reveal className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6B587C] mb-2.5">
                Company Profile
              </p>
              <h2
                className="font-bold text-[#2C2830] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Civil Core to Final Sign-Off
              </h2>

              <p className="mt-5 text-sm sm:text-[15px] text-[#2C2830] font-medium leading-[1.65]">
                Led by CEO Bob Asiimwe, Elevonic handles both structural shaft work and mechanical elevator installation under one roof.
              </p>
              <p className="mt-3.5 text-sm text-[#5A5461] leading-[1.68]">
                Delays often happen between concrete contractors and equipment teams. Our engineers coordinate pit preparation, steel divider beams, traction rigging, and preventive servicing directly.
              </p>

              <dl className="mt-8 border-t border-[#E3DEE8] divide-y divide-[#E3DEE8]">
                {PILLARS.map((item) => (
                  <div key={item.label} className="py-4">
                    <dt className="text-sm font-semibold text-[#2C2830]">
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-xs sm:text-sm text-[#5A5461] leading-relaxed">
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onOpenQuote('Engineering Consultation')}
                className="inline-flex items-center gap-2.5 min-h-[48px] px-6 text-sm font-semibold text-white bg-[#2C2830] hover:bg-[#6B587C] rounded-[4px] cursor-pointer btn-tactile whitespace-nowrap"
              >
                Speak With Our Engineers
                <ArrowRight className="w-4 h-4 text-[#F3BF4C]" />
              </button>
            </div>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 min-h-[300px] sm:min-h-[380px] aspect-[16/10] lg:aspect-auto w-full bg-[#2C2830] rounded-t-[4px] overflow-hidden">
              <SafeImage
                src={PHOTOS.siteEngineers}
                alt="Elevonic engineers reviewing structural plans and elevator shaft specifications on site"
                className="w-full h-full object-cover object-center"
                fallbackTitle="Elevonic Site Engineering"
              />
            </div>

            {/* Clean capability strip with zero fake statistics */}
            <div className="grid grid-cols-3 bg-[#6B587C] text-white divide-x divide-white/15 rounded-b-[4px]">
              <div className="px-4 py-4 sm:px-6 sm:py-5">
                <p className="text-sm sm:text-base font-bold text-[#F3BF4C] leading-tight">
                  Design &amp; Build
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-white/80">
                  Core coordination
                </p>
              </div>
              <div className="px-4 py-4 sm:px-6 sm:py-5">
                <p className="text-sm sm:text-base font-bold text-white leading-tight">
                  Shaft Steelwork
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-white/80">
                  New &amp; retrofit
                </p>
              </div>
              <div className="px-4 py-4 sm:px-6 sm:py-5">
                <p className="text-sm sm:text-base font-bold text-white leading-tight">
                  Lift Servicing
                </p>
                <p className="mt-1 text-[11px] sm:text-xs text-white/80">
                  Preventive care
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
