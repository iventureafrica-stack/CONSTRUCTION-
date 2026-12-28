import { FormEvent, useState } from 'react';
import { ArrowUp, Check, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { CEO_PROFILE, COMPANY_PHONES } from '../data/siteData';

interface FooterProps {
  onNotify: (text: string, tone?: 'success' | 'info') => void;
}

export function Footer({ onNotify }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      return;
    }
    setStatus('success');
    setEmail('');
    onNotify('Subscribed to quarterly engineering briefings.', 'success');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#16192F] text-white pt-16 safe-pb-footer border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          {/* Brand summary */}
          <div className="lg:col-span-4">
            <a
              href="#top"
              aria-label="Nehemiah Consults Limited — back to top"
              className="inline-flex min-h-[44px] items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19ACE2] rounded-[2px]"
            >
              <BrandLogo variant="footer" tone="dark" />
            </a>
            <p className="mt-3 text-sm leading-[1.65] text-white/65 max-w-sm">
              Passenger and freight elevator installation, structural steel hoistways, modernization, and preventive fleet maintenance.
            </p>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[#E4B329] mb-4">
              Navigation
            </h3>
            <ul className="space-y-1 text-sm text-white/70">
              {[
                { label: 'Estimate', href: '#contact' },
                { label: 'Services', href: '#services' },
                { label: 'Team', href: '#team' },
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] hover:text-[#E4B329] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[#E4B329] mb-4">
              Direct Inquiries
            </h3>
            <div className="space-y-2.5 text-sm text-white/75 leading-relaxed">
              <p className="font-medium text-white">CEO: {CEO_PROFILE.name}</p>
              <div className="space-y-1.5 pt-1">
                {COMPANY_PHONES.map((phone) => (
                  <a
                    key={phone.id}
                    href={phone.href}
                    className="flex items-start gap-2 min-h-[44px] sm:min-h-[38px] text-white/80 hover:text-[#E4B329] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 mt-1 shrink-0 text-[#19ACE2]" />
                    <span className="leading-snug">
                      <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-white/55">
                        {phone.shortLabel}
                      </span>
                      <span className="tabular-nums font-semibold text-sm">
                        {phone.display}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
              <a
                href="#contact"
                className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-xs font-semibold text-[#E4B329] hover:text-white transition-colors"
              >
                Open Inquiry Form
              </a>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[#E4B329] mb-4">
              Technical Briefings
            </h3>
            <p className="text-sm text-white/65 mb-4 leading-relaxed">
              Quarterly maintenance checklists and lift safety standards updates.
            </p>
            <form onSubmit={handleSubscribe} noValidate className="flex">
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                aria-label="Email address for technical briefings"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== 'idle') setStatus('idle');
                }}
                placeholder="Email address"
                className="flex-1 min-w-0 min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm bg-white/10 text-white placeholder:text-white/45 border border-white/15 focus:border-[#E4B329] focus:outline-none rounded-l-[4px]"
              />
              <button
                type="submit"
                className="min-h-[48px] sm:min-h-[46px] px-5 text-xs font-bold bg-[#0E7AA6] hover:bg-[#E4B329] hover:text-[#1F2340] text-white cursor-pointer shrink-0 rounded-r-[4px] btn-tactile"
              >
                Join
              </button>
            </form>
            {status === 'error' && (
              <p className="mt-2 text-xs text-[#E4B329]" role="alert">
                Enter a valid email address.
              </p>
            )}
            {status === 'success' && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#E4B329]">
                <Check className="w-3.5 h-3.5" /> Subscribed.
              </p>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/55">
            © {new Date().getFullYear()} Nehemiah Consults Limited. All rights reserved.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll back to top"
            className="w-11 h-11 inline-flex items-center justify-center bg-[#E4B329] hover:bg-[#CFA01B] text-[#1F2340] rounded-[4px] cursor-pointer btn-tactile"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
