import { useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  hoverZoom?: boolean;
  objectPosition?: string;
  fallbackTitle?: string;
  strength?: number;
}

export function ParallaxImage({
  src,
  alt,
  className = '',
  hoverZoom = false,
  objectPosition = 'center center',
  fallbackTitle,
  strength = 26,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const img = imgRef.current;
    if (!container || !img) return;

    const mqDesktop = window.matchMedia('(min-width: 1024px)');
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mqDesktop.matches || mqReduced.matches) return;

    let rafId = 0;
    let inView = false;

    const update = () => {
      rafId = 0;
      if (!inView) return;
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Normalized -1..1 relative to viewport center
      const progress = Math.max(-1, Math.min(1, (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.75)));
      const y = progress * -strength;
      img.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(1.09)`;
    };

    const onScroll = () => {
      if (!rafId && inView) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) update();
      },
      { rootMargin: '120px 0px' }
    );

    io.observe(container);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      io.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      img.style.transform = '';
    };
  }, [strength]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#2C2830] text-white/90 p-6 text-center ${className}`}
      >
        <Building2 className="w-7 h-7 mb-2 text-[#F3BF4C]" strokeWidth={1.5} />
        <span className="text-sm font-semibold tracking-tight">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden ${!loaded ? 'img-skeleton' : ''}`}
    >
      <div
        className={`w-full h-full ${
          hoverZoom ? 'transition-transform duration-700 ease-out group-hover:scale-[1.045]' : ''
        }`}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          style={{ objectPosition }}
          className={`${className} transition-opacity duration-500 ease-out will-change-transform ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>
    </div>
  );
}
