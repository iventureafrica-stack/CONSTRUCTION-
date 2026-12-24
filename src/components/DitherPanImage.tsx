import { useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';

export type DitherMode = 'off' | 'subtle' | 'editorial';
export type PanVariant = 'lr' | 'rl' | 'up' | 'diag' | 'none';

interface DitherPanImageProps {
  src: string;
  alt: string;
  panVariant?: PanVariant;
  ditherMode?: DitherMode;
  objectPosition?: string;
  paused?: boolean;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  fallbackTitle?: string;
}

const PAN_CLASS_MAP: Record<PanVariant, string> = {
  lr: 'pan-drift-lr',
  rl: 'pan-drift-rl',
  up: 'pan-drift-up',
  diag: 'pan-drift-diag',
  none: '',
};

export function DitherPanImage({
  src,
  alt,
  panVariant = 'lr',
  ditherMode = 'subtle',
  objectPosition = '50% 50%',
  paused = false,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  fallbackTitle,
}: DitherPanImageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      setRevealed(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        setInView(visible);
        if (visible) setRevealed(true);
      },
      { threshold: 0.06, rootMargin: '60px 0px' }
    );
    io.observe(el);

    const onVis = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const isMotionPaused = paused || !inView || !pageVisible;
  const panClass = PAN_CLASS_MAP[panVariant];

  return (
    <div
      ref={wrapperRef}
      className={`dither-frame relative overflow-hidden bg-[#1F1C22] ${className}`}
    >
      {failed ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-gradient-to-br from-[#2C2830] to-[#1F1C22] text-white/75">
          <Building2 className="w-6 h-6 text-[#F3BF4C]" />
          <span className="text-xs font-medium">{fallbackTitle || alt}</span>
        </div>
      ) : (
        <>
          {!loaded && (
            <div aria-hidden="true" className="absolute inset-0 img-skeleton z-[1]" />
          )}

          <img
            src={src}
            alt={alt}
            loading={loading}
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            style={{ objectPosition }}
            className={`w-full h-full object-cover will-change-transform transition-opacity duration-500 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${panClass} ${revealed && ditherMode !== 'off' ? 'dither-entering' : ''} ${
              isMotionPaused ? 'pan-paused' : ''
            } ${imgClassName}`}
          />

          {ditherMode !== 'off' && (
            <>
              <div
                aria-hidden="true"
                className={`absolute -inset-2 z-[2] dither-overlay ${
                  ditherMode === 'editorial' ? 'dither-editorial' : 'dither-subtle'
                } ${isMotionPaused ? 'pan-paused' : ''}`}
              />
              {ditherMode === 'editorial' && (
                <div
                  aria-hidden="true"
                  className={`absolute -inset-y-4 inset-x-0 z-[3] dither-editorial-scan ${
                    isMotionPaused ? 'pan-paused' : ''
                  }`}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
