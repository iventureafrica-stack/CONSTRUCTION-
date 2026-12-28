import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  onOpenQuote: (context?: string) => void;
}

const NAV_LINKS = [
  { id: 'contact', label: 'Estimate', href: '#contact' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'projects', label: 'Work', href: '#projects' },
  { id: 'team', label: 'Team', href: '#team' },
];

export function Header({ onOpenQuote }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean
    ) as HTMLElement[];
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-[#E4B329] focus:text-[#1F2340] focus:px-4 focus:py-2.5 focus:text-xs focus:font-bold focus:rounded-[4px]"
      >
        Skip to main content
      </a>

      <header
        className={`sticky top-0 z-40 w-full safe-pt-header transition-colors duration-200 ${
          scrolled
            ? 'bg-[#1F2340] border-b border-white/10 shadow-[0_6px_20px_-14px_rgba(0,0,0,0.65)]'
            : 'bg-[#1F2340] border-b border-white/5'
        }`}
      >
        <div className="max-w-7xl mx-auto safe-px sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Transparent logo emblem + animated wordmark */}
          <a
            href="#top"
            aria-label="Nehemiah Consults Limited — home"
            className="whitespace-nowrap shrink-0 min-h-[44px] inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19ACE2] rounded-[2px]"
          >
            <BrandLogo variant="header" tone="dark" />
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-white/75"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`group relative min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B329] rounded-[2px] ${
                    isActive ? 'text-white' : 'hover:text-white'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-2.5 h-[2px] bg-[#19ACE2] transition-transform duration-200 origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action + mobile trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuote('General Elevator Inquiry')}
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 text-[13px] font-semibold text-[#1F2340] bg-[#E4B329] hover:bg-[#CFA01B] rounded-[4px] whitespace-nowrap shrink-0 cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Request Quote
            </button>

            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-white hover:bg-white/10 rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4B329]"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        <div
          id="mobile-nav-drawer"
          className={`md:hidden overflow-y-auto overscroll-contain transition-[max-height,opacity] duration-200 ease-out bg-[#16192F] border-t border-white/10 ${
            menuOpen ? 'max-h-[calc(100dvh-4rem)] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <nav aria-label="Mobile navigation" className="safe-px pt-4 safe-pb-sheet flex flex-col">
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`min-h-[46px] flex items-center justify-between text-sm font-medium border-b border-white/5 transition-colors ${
                    isActive ? 'text-[#E4B329]' : 'text-white/90 hover:text-[#E4B329]'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="text-[11px] font-semibold text-[#E4B329]">
                      Current
                    </span>
                  )}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenQuote('Mobile Quote Request');
              }}
              className="mt-4 w-full min-h-[46px] px-4 text-sm font-semibold text-[#1F2340] bg-[#E4B329] hover:bg-[#CFA01B] rounded-[4px] cursor-pointer btn-tactile"
            >
              Request Quote
            </button>
          </nav>
        </div>
      </header>
    </>
  );
}
