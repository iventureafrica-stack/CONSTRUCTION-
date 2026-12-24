import { FormEvent, lazy, ReactNode, Suspense, useEffect, useState } from 'react';
import { Box, Check, CheckCircle2, Image as ImageIcon, X } from 'lucide-react';
import { InsightItem, ProjectItem, ServiceItem } from '../data/siteData';
import { SafeImage } from './SafeImage';
import { SavedInquiry } from './ContactEstimatorSection';
import { ElevatorLoader } from './ElevatorLoader';
import { isWebGLAvailable } from '../three/textures';

const LazyModalServiceScene3D = lazy(() =>
  import('./ServiceScene3D').then((m) => ({ default: m.ServiceScene3D }))
);

interface ModalShellProps {
  onClose: () => void;
  title: string;
  children: ReactNode;
}

function ModalShell({ onClose, title, children }: ModalShellProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#1F1C22]/80 backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-enter relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[90dvh] overflow-y-auto overscroll-contain bg-white text-[#2C2830] rounded-t-[16px] sm:rounded-[6px] shadow-[var(--shadow-modal)] border-t-4 border-[#F3BF4C] pb-[env(safe-area-inset-bottom)]">
        <div
          aria-hidden="true"
          className="sm:hidden w-10 h-1 rounded-full bg-[#D7D0DF] mx-auto mt-2.5 mb-1"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3 right-3 z-10 w-11 h-11 inline-flex items-center justify-center bg-[#2C2830]/90 hover:bg-[#6B587C] text-white rounded-[4px] cursor-pointer btn-tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3BF4C]"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>
  );
}

export function ServiceModal({
  service,
  onClose,
  onRequestQuote,
}: {
  service: ServiceItem;
  onClose: () => void;
  onRequestQuote: (context: string) => void;
}) {
  return (
    <ModalShell title={service.title} onClose={onClose}>
      <div className="aspect-[16/9] w-full bg-[#2C2830] overflow-hidden">
        <SafeImage
          src={service.image}
          alt={service.imageAlt}
          className="w-full h-full object-cover object-center"
          fallbackTitle={service.title}
        />
      </div>
      <div className="p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#6B587C] mb-1.5 tabular-nums">
          Discipline {service.number} · {service.scopeLabel}
        </p>
        <h3 className="text-2xl sm:text-[28px] font-bold text-[#2C2830] leading-tight tracking-[-0.02em]">
          {service.title}
        </h3>
        <p className="mt-4 text-sm sm:text-[15px] text-[#5A5461] leading-[1.65]">
          {service.fullDesc}
        </p>

        <div className="mt-6 pt-5 border-t border-[#E3DEE8]">
          <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#2C2830] mb-3">
            Contract Deliverables
          </p>
          <ul className="space-y-2.5">
            {service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[#5A5461]">
                <Check className="w-4 h-4 text-[#6B587C] shrink-0 mt-0.5" strokeWidth={2.25} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 p-4 bg-[#FAF9FB] border border-[#E3DEE8] rounded-[4px] text-xs font-semibold text-[#2C2830] tabular-nums">
          Specification Range: {service.specs}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestQuote(service.title);
            }}
            className="min-h-[46px] px-6 text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile"
          >
            Request Proposal
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 text-sm font-semibold text-[#5A5461] hover:text-[#2C2830] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function ProjectModal({
  project,
  onClose,
  onRequestQuote,
}: {
  project: ProjectItem;
  onClose: () => void;
  onRequestQuote: (context: string) => void;
}) {
  const [mediaMode, setMediaMode] = useState<'photo' | '3d'>('photo');
  const sceneMode =
    project.category === 'Shaft Works'
      ? 'shaft-steelwork'
      : project.category === 'Modernization'
      ? 'modernization'
      : project.category === 'Maintenance'
      ? 'alignment-maintenance'
      : 'passenger-commercial';

  return (
    <ModalShell title={project.title} onClose={onClose}>
      <div className="relative aspect-[16/9] w-full bg-[#19171E] overflow-hidden">
        {mediaMode === '3d' && isWebGLAvailable() ? (
          <Suspense fallback={<ElevatorLoader floor="3D" label="Loading Concept View" />}>
            <LazyModalServiceScene3D mode={sceneMode} />
          </Suspense>
        ) : (
          <SafeImage
            src={project.image}
            alt={project.imageAlt}
            className="w-full h-full object-cover object-center"
            fallbackTitle={project.title}
          />
        )}

        {isWebGLAvailable() && (
          <div className="absolute bottom-3 left-3 z-10 flex items-center bg-[#141217]/92 border border-white/15 rounded-[4px] p-0.5">
            <button
              type="button"
              aria-pressed={mediaMode === 'photo'}
              onClick={() => setMediaMode('photo')}
              className={`min-h-[40px] sm:min-h-[32px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold rounded-[3px] cursor-pointer ${
                mediaMode === 'photo' ? 'bg-[#F3BF4C] text-[#1F1C22]' : 'text-white/75 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Photo
            </button>
            <button
              type="button"
              aria-pressed={mediaMode === '3d'}
              onClick={() => setMediaMode('3d')}
              className={`min-h-[40px] sm:min-h-[32px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-[11px] font-semibold rounded-[3px] cursor-pointer ${
                mediaMode === '3d' ? 'bg-[#F3BF4C] text-[#1F1C22]' : 'text-white/75 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D Concept
            </button>
          </div>
        )}
      </div>
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6775] mb-1.5">
          <span className="font-semibold text-[#6B587C]">{project.category}</span>
          <span aria-hidden="true">·</span>
          <span>{project.buildingType}</span>
        </div>

        <h3 className="text-2xl sm:text-[28px] font-bold text-[#2C2830] leading-tight tracking-[-0.02em]">
          {project.title}
        </h3>

        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#FAF9FB] border border-[#E3DEE8] rounded-[4px] p-4">
          {project.highlights.map((highlight) => (
            <div key={highlight.label}>
              <p className="text-[11px] font-medium text-[#6E6775]">{highlight.label}</p>
              <p className="text-sm font-bold text-[#2C2830] mt-0.5">
                {highlight.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-4 text-sm text-[#5A5461] leading-[1.65]">
          <div>
            <h4 className="font-bold text-[#2C2830] mb-1">Site Constraint</h4>
            <p>{project.challenge}</p>
          </div>
          <div>
            <h4 className="font-bold text-[#2C2830] mb-1">Engineering Delivery</h4>
            <p>{project.solution}</p>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestQuote(`Similar scope: ${project.title}`);
            }}
            className="btn-amber-sweep min-h-[46px] px-6 text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile"
          >
            Request Similar Scope
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] px-5 text-sm font-semibold text-[#5A5461] hover:text-[#2C2830] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

export function InsightModal({
  insight,
  onClose,
}: {
  insight: InsightItem;
  onClose: () => void;
}) {
  return (
    <ModalShell title={insight.title} onClose={onClose}>
      <div className="aspect-[16/9] w-full bg-[#2C2830] overflow-hidden">
        <SafeImage
          src={insight.image}
          alt={insight.imageAlt}
          className="w-full h-full object-cover object-center"
          fallbackTitle={insight.title}
        />
      </div>
      <div className="p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs text-[#6E6775] mb-2">
          <span className="font-semibold text-[#6B587C]">{insight.category}</span>
          <span aria-hidden="true">·</span>
          <span>{insight.readTime}</span>
        </div>
        <h3 className="text-2xl sm:text-[28px] font-bold text-[#2C2830] leading-tight tracking-[-0.02em]">
          {insight.title}
        </h3>
        <div className="mt-5 space-y-4 text-sm sm:text-[15px] text-[#5A5461] leading-[1.7]">
          {insight.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-8 min-h-[46px] px-6 text-sm font-semibold text-white bg-[#2C2830] hover:bg-[#6B587C] rounded-[4px] cursor-pointer btn-tactile"
        >
          Close Briefing
        </button>
      </div>
    </ModalShell>
  );
}

export function QuoteModal({
  context,
  onClose,
  onInquirySaved,
  onNotify,
}: {
  context: string;
  onClose: () => void;
  onInquirySaved: (inquiry: SavedInquiry) => void;
  onNotify: (text: string, tone?: 'success' | 'info') => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [floors, setFloors] = useState(6);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string }>({});
  const [submitted, setSubmitted] = useState<SavedInquiry | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; email?: string; phone?: string } = {};
    if (name.trim().length < 2) nextErrors.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email.';
    if (phone.trim().length < 7) nextErrors.phone = 'Enter a valid phone number.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const inquiry: SavedInquiry = {
      id: `INQ-${Date.now().toString().slice(-6)}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      buildingType: context || 'General Elevator Inquiry',
      floors,
      capacityKg: 1000,
      message: notes.trim() || `Quick quote request: ${context}`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    onInquirySaved(inquiry);
    setSubmitted(inquiry);
    onNotify(`Quote request ${inquiry.id} saved.`, 'success');
  };

  return (
    <ModalShell title="Request a Quote" onClose={onClose}>
      <div className="p-6 sm:p-8 pr-14 sm:pr-8">
        {submitted ? (
          <div className="py-6 panel-enter">
            <div className="flex items-center gap-3 text-[#6B587C] mb-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <h3 className="text-2xl font-bold text-[#2C2830] tracking-[-0.015em]">
                Request Recorded
              </h3>
            </div>
            <p className="text-sm sm:text-[15px] text-[#5A5461] leading-[1.65]">
              Reference{' '}
              <span className="font-bold text-[#6B587C] tabular-nums">{submitted.id}</span>{' '}
              has been logged for{' '}
              <span className="font-semibold text-[#2C2830]">{submitted.name}</span>. An Elevonic engineer will respond within one business day.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[46px] px-6 text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#6B587C]">
              Estimating Desk
            </p>
            <h3 className="text-2xl font-bold text-[#2C2830] leading-tight tracking-[-0.02em]">
              Request Site Survey &amp; Quote
            </h3>
            <p className="text-xs sm:text-sm text-[#5A5461]">
              Topic: <span className="font-semibold text-[#2C2830]">{context}</span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label htmlFor="m-name" className="block text-xs font-semibold text-[#2C2830] mb-1">
                  Full Name
                </label>
                <input
                  id="m-name"
                  type="text"
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  value={name}
                  aria-invalid={Boolean(errors.name)}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                  }}
                  className={`w-full min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm bg-[#FAF9FB] border rounded-[4px] focus:outline-none ${
                    errors.name ? 'border-[#A52E46]' : 'border-[#D7D0DF] focus:border-[#6B587C]'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#A52E46]" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="m-phone" className="block text-xs font-semibold text-[#2C2830] mb-1">
                  Phone Number
                </label>
                <input
                  id="m-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={phone}
                  aria-invalid={Boolean(errors.phone)}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  className={`w-full min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm bg-[#FAF9FB] border rounded-[4px] focus:outline-none ${
                    errors.phone ? 'border-[#A52E46]' : 'border-[#D7D0DF] focus:border-[#6B587C]'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#A52E46]" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="m-email" className="block text-xs font-semibold text-[#2C2830] mb-1">
                  Work Email
                </label>
                <input
                  id="m-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  aria-invalid={Boolean(errors.email)}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                  }}
                  className={`w-full min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm bg-[#FAF9FB] border rounded-[4px] focus:outline-none ${
                    errors.email ? 'border-[#A52E46]' : 'border-[#D7D0DF] focus:border-[#6B587C]'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#A52E46]" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="m-floors" className="block text-xs font-semibold text-[#2C2830] mb-1">
                  Floors
                </label>
                <input
                  id="m-floors"
                  type="number"
                  inputMode="numeric"
                  enterKeyHint="done"
                  min={2}
                  max={60}
                  value={floors}
                  onChange={(e) => setFloors(Math.max(2, Number(e.target.value) || 2))}
                  className="w-full min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm bg-[#FAF9FB] border border-[#D7D0DF] focus:border-[#6B587C] focus:outline-none rounded-[4px] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="m-notes" className="block text-xs font-semibold text-[#2C2830] mb-1">
                Project Notes
              </label>
              <textarea
                id="m-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="City, shaft status, or preferred call window..."
                className="w-full px-3.5 py-2.5 text-base sm:text-sm bg-[#FAF9FB] border border-[#D7D0DF] focus:border-[#6B587C] focus:outline-none rounded-[4px] resize-y"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="min-h-[46px] px-6 text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile"
              >
                Submit Request
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[46px] px-4 text-sm font-semibold text-[#5A5461] hover:text-[#2C2830] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </ModalShell>
  );
}
