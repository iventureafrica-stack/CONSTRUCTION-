import { useEffect, useState } from 'react';

interface BrandLogoProps {
  variant?: 'hero' | 'header' | 'footer';
  tone?: 'dark' | 'light';
  className?: string;
}

const PRIMARY_NAME = 'Nehemiah';
const SUB_NAME = 'Consults Limited';

export function BrandLogo({
  variant = 'hero',
  tone = 'dark',
  className = '',
}: BrandLogoProps) {
  const [replayKey, setReplayKey] = useState(0);
  const markSrc =
    tone === 'dark'
      ? '/assets/aistudio/nehemiah_mark_on_dark.png'
      : '/assets/aistudio/nehemiah_mark_transparent.png';

  const subColor = tone === 'dark' ? 'text-[#F4F7FC]/90' : 'text-[#1F2340]';

  // Ensure smooth entrance runs cleanly after mount on hero
  useEffect(() => {
    if (variant !== 'hero') return;
    setReplayKey(1);
  }, [variant]);

  if (variant === 'header') {
    return (
      <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
        <img
          src={markSrc}
          alt="Nehemiah Consults Limited logo"
          width={28}
          height={30}
          className="h-7 w-auto object-contain shrink-0 logo-mark-settle"
        />
        <span className="inline-flex flex-col leading-none">
          <span
            className="text-[15px] font-extrabold tracking-[0.04em] text-[#E4B329] whitespace-nowrap"
            aria-label="Nehemiah Consults Limited"
          >
            {PRIMARY_NAME.split('').map((ch, i) => (
              <span
                key={`hdr-${i}`}
                aria-hidden="true"
                className="logo-letter"
                style={{ animationDelay: `${80 + i * 32}ms` }}
              >
                {ch}
              </span>
            ))}
          </span>
          <span
            aria-hidden="true"
            className={`text-[9px] font-medium tracking-[0.12em] uppercase mt-0.5 whitespace-nowrap ${subColor} opacity-80`}
          >
            Consults Ltd
          </span>
        </span>
      </span>
    );
  }

  if (variant === 'footer') {
    return (
      <span className={`inline-flex items-center gap-3 shrink-0 ${className}`}>
        <img
          src={markSrc}
          alt="Nehemiah Consults Limited logo"
          width={40}
          height={43}
          className="h-10 w-auto object-contain shrink-0"
        />
        <span className="inline-flex flex-col leading-none">
          <span className="text-xl font-extrabold tracking-[0.02em] text-[#E4B329] whitespace-nowrap">
            {PRIMARY_NAME}
          </span>
          <span className={`text-[11px] font-medium tracking-[0.08em] mt-1 whitespace-nowrap ${subColor}`}>
            {SUB_NAME}
          </span>
        </span>
      </span>
    );
  }

  // Hero showcase lockup: transparent mark + smoothly appearing letter-by-letter wordmark
  return (
    <div
      key={replayKey}
      className={`inline-flex items-center gap-4 sm:gap-5 ${className}`}
      aria-label="Nehemiah Consults Limited"
    >
      <div className="relative shrink-0">
        <img
          src={markSrc}
          alt="Nehemiah Consults Limited emblem"
          width={76}
          height={82}
          loading="eager"
          decoding="async"
          className="h-16 sm:h-[78px] w-auto object-contain select-none logo-mark-settle drop-shadow-[0_6px_18px_rgba(25,172,226,0.22)]"
        />
      </div>

      <div className="flex flex-col leading-none min-w-0">
        <div
          aria-hidden="true"
          className="font-extrabold tracking-[0.015em] text-[#E4B329] whitespace-nowrap text-[clamp(1.65rem,4vw,2.65rem)]"
        >
          {PRIMARY_NAME.split('').map((ch, i) => (
            <span
              key={`n-${i}`}
              className="logo-letter"
              style={{ animationDelay: `${160 + i * 48}ms` }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div
          aria-hidden="true"
          className={`mt-1.5 font-medium tracking-[0.14em] whitespace-nowrap text-[clamp(0.68rem,1.4vw,0.92rem)] uppercase ${subColor}`}
        >
          {SUB_NAME.split('').map((ch, i) => (
            <span
              key={`s-${i}`}
              className="logo-letter-sub"
              style={{ animationDelay: `${500 + i * 24}ms` }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>

        <span
          aria-hidden="true"
          className="mt-2.5 h-[2px] w-24 sm:w-32 rounded-full bg-gradient-to-r from-[#19ACE2] via-[#E4B329] to-transparent logo-underline-draw"
        />
      </div>
    </div>
  );
}
