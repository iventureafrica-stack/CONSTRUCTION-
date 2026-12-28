import { Phone } from 'lucide-react';
import { CEO_PROFILE, COMPANY_PHONES } from '../data/siteData';
import { Reveal } from './Reveal';

export function TeamSection() {
  return (
    <section id="team" className="py-20 lg:py-24 bg-[#F6F8FC] border-b border-[#DCE2EE]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal variant="zoom">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[#DCE2EE]">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0E7AA6] mb-2.5">
                Executive Leadership
              </p>
              <h2
                className="font-bold text-[#1F2340] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Leadership
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-[15px] text-[#4A5168] leading-[1.618]">
              Executive direction guiding engineering standards, project delivery, and client support across every lift installation.
            </p>
          </div>
        </Reveal>

        {/* Text-only CEO leadership statement — no portrait photo attributed to any individual */}
        <Reveal variant="zoom" delayMs={60}>
          <div className="mt-10 bg-[#1F2340] drafting-grid text-white rounded-[4px] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E4B329]">
                {CEO_PROFILE.role}
              </p>
              <h3 className="mt-2 text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white">
                {CEO_PROFILE.name}
              </h3>
            </div>
            <div className="lg:col-span-7 lg:border-l lg:border-white/15 lg:pl-8">
              <p className="text-sm sm:text-[15px] text-white/85 leading-[1.68]">
                {CEO_PROFILE.summary}
              </p>
              <p className="mt-3 text-xs font-medium text-[#E4B329]">
                {CEO_PROFILE.focus}
              </p>
              <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap gap-x-6 gap-y-2">
                {COMPANY_PHONES.map((phone) => (
                  <a
                    key={phone.id}
                    href={phone.href}
                    className="inline-flex items-center gap-2 min-h-[44px] text-xs sm:text-sm text-white/85 hover:text-[#E4B329] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0 text-[#19ACE2]" />
                    <span className="text-white/60">{phone.shortLabel}:</span>
                    <span className="font-semibold tabular-nums">{phone.display}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
