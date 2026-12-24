import { CEO_PROFILE, TEAM_ENTRIES } from '../data/siteData';
import { SafeImage } from './SafeImage';
import { Reveal } from './Reveal';

export function TeamSection() {
  return (
    <section id="team" className="py-20 lg:py-24 bg-[#FAF9FB] border-b border-[#E3DEE8]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal variant="zoom">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[#E3DEE8]">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6B587C] mb-2.5">
                Leadership &amp; Disciplines
              </p>
              <h2
                className="font-bold text-[#2C2830] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Leadership &amp; Field Operations
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-[15px] text-[#5A5461] leading-[1.618]">
              Executive direction backed by dedicated field engineering, project delivery, and structural steel fabrication teams.
            </p>
          </div>
        </Reveal>

        {/* Text-only CEO leadership statement — no portrait photo attributed to any individual */}
        <Reveal variant="zoom" delayMs={60}>
          <div className="mt-10 bg-[#2C2830] drafting-grid text-white rounded-[4px] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F3BF4C]">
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
              <p className="mt-3 text-xs font-medium text-[#F3BF4C]">
                {CEO_PROFILE.focus}
              </p>
            </div>
          </div>
        </Reveal>

        {/* Operational team photography — labeled strictly by discipline, no individual names attached */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {TEAM_ENTRIES.map((entry, idx) => (
            <Reveal
              key={entry.id}
              variant={idx === 0 ? 'pan-left' : idx === 2 ? 'pan-right' : 'zoom'}
              delayMs={idx * 70}
            >
              <article className="group flex flex-col h-full">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-[#2C2830]">
                  <SafeImage
                    src={entry.image}
                    alt={entry.imageAlt}
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    fallbackTitle={entry.name}
                  />
                </div>

                <div className="pt-5 pb-4 border-b border-[#E3DEE8] flex flex-col flex-1">
                  <p className="text-xs font-semibold text-[#6B587C]">
                    {entry.role}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#2C2830] tracking-[-0.015em]">
                    {entry.name}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#5A5461] leading-[1.6] flex-1">
                    {entry.bio}
                  </p>
                  <p className="mt-4 pt-3 border-t border-[#ECE7F1] text-xs font-medium text-[#6E6775]">
                    {entry.focus}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
