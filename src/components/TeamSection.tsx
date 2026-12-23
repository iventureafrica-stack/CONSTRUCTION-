import { TEAM_ENTRIES } from '../data/siteData';
import { SafeImage } from './SafeImage';
import { Reveal } from './Reveal';

export function TeamSection() {
  return (
    <section id="team" className="py-20 lg:py-24 bg-[#FAF9FB] border-b border-[#E3DEE8]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-10 border-b border-[#E3DEE8]">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6B587C] mb-2.5">
                Leadership &amp; Teams
              </p>
              <h2
                className="font-bold text-[#2C2830] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Led by Bob Asiimwe, CEO
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-[15px] text-[#5A5461] leading-[1.618]">
              Hands-on leadership backed by site coordination and structural steel fabrication teams working directly on every shaft.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {TEAM_ENTRIES.map((entry, idx) => (
            <Reveal key={entry.id} delayMs={idx * 60}>
              <article className="group flex flex-col h-full">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-[#2C2830]">
                  <SafeImage
                    src={entry.image}
                    alt={entry.imageAlt}
                    className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.03]"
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
