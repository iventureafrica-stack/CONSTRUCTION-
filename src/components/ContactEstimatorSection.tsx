import { FormEvent, useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, Send } from 'lucide-react';
import { Reveal } from './Reveal';

type BuildingType =
  | 'Commercial Office'
  | 'Residential Tower'
  | 'Hospital / Clinical'
  | 'Industrial Freight';

export interface SavedInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  buildingType: string;
  floors: number;
  capacityKg: number;
  message: string;
  createdAt: string;
}

interface ContactEstimatorSectionProps {
  onInquirySaved: (inquiry: SavedInquiry) => void;
  onNotify: (text: string, tone?: 'success' | 'info') => void;
}

const BUILDING_TYPES: BuildingType[] = [
  'Commercial Office',
  'Residential Tower',
  'Hospital / Clinical',
  'Industrial Freight',
];

const CAPACITY_OPTIONS = [630, 1000, 1600, 2500];

export function ContactEstimatorSection({
  onInquirySaved,
  onNotify,
}: ContactEstimatorSectionProps) {
  const [buildingType, setBuildingType] = useState<BuildingType>('Commercial Office');
  const [floors, setFloors] = useState<number>(8);
  const [capacityKg, setCapacityKg] = useState<number>(1000);
  const [copied, setCopied] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
  }>({});
  const [submitted, setSubmitted] = useState<SavedInquiry | null>(null);

  const recommendation = useMemo(() => {
    const isFreight = buildingType === 'Industrial Freight';
    const isHospital = buildingType === 'Hospital / Clinical';

    let drive = 'MRL Gearless Traction';
    let speed = '1.0 m/s';
    if (isFreight && floors <= 6) {
      drive = 'Heavy-Duty Hydraulic / Geared';
      speed = '0.5 m/s';
    } else if (floors >= 18) {
      drive = 'High-Speed Regenerative Gearless';
      speed = '2.5 – 3.5 m/s';
    } else if (floors >= 10) {
      drive = 'Gearless Traction (VVVF)';
      speed = '1.75 m/s';
    }

    const shaftW =
      capacityKg >= 2500 || isFreight
        ? '2,600 mm'
        : capacityKg >= 1600
        ? '2,200 mm'
        : capacityKg >= 1000
        ? '2,000 mm'
        : '1,750 mm';
    const shaftD = isHospital
      ? '2,800 mm'
      : capacityKg >= 2500 || isFreight
      ? '2,900 mm'
      : capacityKg >= 1600
      ? '2,350 mm'
      : '2,100 mm';
    const pitDepth = floors >= 18 ? '1,800 mm' : isFreight ? '1,650 mm' : '1,400 mm';

    return { drive, speed, shaftSize: `${shaftW} × ${shaftD}`, pitDepth };
  }, [buildingType, floors, capacityKg]);

  const handleCopySpec = async () => {
    const text = `Elevonic Preliminary Shaft Estimate\nType: ${buildingType}\nStops: ${floors} floors\nCapacity: ${capacityKg} kg\nDrive: ${recommendation.drive}\nSpeed: ${recommendation.speed}\nEst. Clear Shaft: ${recommendation.shaftSize}\nMin. Pit Depth: ${recommendation.pitDepth}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('Specification summary copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Copy unavailable in this browser context.', 'info');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errors: { name?: string; email?: string; phone?: string } = {};

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      errors.name = 'Enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }
    if (trimmedPhone.length < 7) {
      errors.phone = 'Enter a reachable phone number.';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const inquiry: SavedInquiry = {
      id: `INQ-${Date.now().toString().slice(-6)}`,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      buildingType,
      floors,
      capacityKg,
      message:
        message.trim() ||
        `Requesting quote for ${floors}-stop ${buildingType} lift (${capacityKg} kg).`,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    onInquirySaved(inquiry);
    setSubmitted(inquiry);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
    onNotify(`Quote request ${inquiry.id} saved.`, 'success');
  };

  return (
    <section id="contact" className="py-20 lg:py-24 bg-[#FAF9FB]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="pb-10 border-b border-[#E3DEE8]">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#6B587C] mb-2.5">
              Planning &amp; Quotes
            </p>
            <h2
              className="font-bold text-[#2C2830] leading-[1.1] tracking-[-0.02em]"
              style={{ fontSize: 'var(--text-h2)' }}
            >
              Shaft Estimator &amp; Project Inquiry
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Lift Spec Estimator (5 columns) */}
          <Reveal className="lg:col-span-5 flex flex-col">
            <div className="bg-[#2C2830] text-white rounded-[4px] p-7 sm:p-8 flex flex-col justify-between h-full">
              <div>
                <h3 className="text-lg font-bold tracking-[-0.01em] text-white">
                  Preliminary Sizing Tool
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-white/70 leading-relaxed">
                  Adjust occupancy parameters to estimate clear shaft dimensions before submitting drawings.
                </p>

                {/* Building Type */}
                <div className="mt-7">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F3BF4C] mb-2.5">
                    Building Use
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {BUILDING_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={buildingType === type}
                        onClick={() => setBuildingType(type)}
                        className={`min-h-[44px] px-3 text-xs font-semibold text-left rounded-[4px] cursor-pointer btn-tactile ${
                          buildingType === type
                            ? 'bg-[#F3BF4C] text-[#2C2830]'
                            : 'bg-white/10 text-white/85 hover:bg-white/15'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Floors slider */}
                <div className="mt-7">
                  <div className="flex items-center justify-between text-xs mb-3">
                    <label
                      htmlFor="floors-range"
                      className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F3BF4C]"
                    >
                      Number of Stops
                    </label>
                    <span className="font-bold text-white tabular-nums text-sm">
                      {floors} floors
                    </span>
                  </div>
                  <input
                    id="floors-range"
                    type="range"
                    min={2}
                    max={40}
                    value={floors}
                    onChange={(e) => setFloors(Number(e.target.value))}
                    className="w-full elevonic-range cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-white/50 tabular-nums mt-2">
                    <span>2 stops</span>
                    <span>20 stops</span>
                    <span>40 stops</span>
                  </div>
                </div>

                {/* Capacity selector */}
                <div className="mt-7">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#F3BF4C] mb-2.5">
                    Rated Load
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {CAPACITY_OPTIONS.map((kg) => (
                      <button
                        key={kg}
                        type="button"
                        aria-pressed={capacityKg === kg}
                        onClick={() => setCapacityKg(kg)}
                        className={`min-h-[44px] text-xs font-semibold tabular-nums rounded-[4px] cursor-pointer btn-tactile ${
                          capacityKg === kg
                            ? 'bg-[#6B587C] text-white ring-1 ring-[#F3BF4C]'
                            : 'bg-white/10 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {kg}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Recommendation Summary */}
              <div className="mt-8 pt-6 border-t border-white/15">
                <dl className="space-y-3 text-xs sm:text-sm" aria-live="polite">
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/60">Drive System</dt>
                    <dd className="text-right font-semibold text-white">
                      {recommendation.drive}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/60">Travel Speed</dt>
                    <dd className="font-semibold text-[#F3BF4C] tabular-nums">
                      {recommendation.speed}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/60">Est. Shaft (W × D)</dt>
                    <dd className="font-semibold text-white tabular-nums">
                      {recommendation.shaftSize}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/60">Min. Pit Depth</dt>
                    <dd className="font-semibold text-white tabular-nums">
                      {recommendation.pitDepth}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={handleCopySpec}
                  className="mt-6 w-full min-h-[44px] px-4 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white border border-white/25 hover:border-[#F3BF4C] hover:text-[#F3BF4C] rounded-[4px] cursor-pointer btn-tactile"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#F3BF4C]" />
                      Copied Spec Summary
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Spec Summary
                    </>
                  )}
                </button>
              </div>
            </div>
          </Reveal>

          {/* Validated Lead Capture Form (7 columns) */}
          <Reveal delayMs={70} className="lg:col-span-7 flex flex-col">
            <div className="bg-white border border-[#E3DEE8] rounded-[4px] p-7 sm:p-9 flex flex-col justify-center h-full">
              {submitted ? (
                <div className="py-6 panel-enter">
                  <div className="flex items-center gap-3 text-[#6B587C] mb-3">
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <h3 className="text-2xl font-bold text-[#2C2830] tracking-[-0.015em]">
                      Request Recorded
                    </h3>
                  </div>
                  <p className="text-sm sm:text-[15px] text-[#5A5461] leading-[1.65] max-w-lg">
                    Reference{' '}
                    <span className="font-bold text-[#6B587C] tabular-nums">
                      {submitted.id}
                    </span>{' '}
                    has been saved for{' '}
                    <span className="font-semibold text-[#2C2830]">{submitted.name}</span>{' '}
                    ({submitted.floors}-stop {submitted.buildingType},{' '}
                    <span className="tabular-nums">{submitted.capacityKg} kg</span>). Our estimating desk responds within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="mt-7 min-h-[46px] px-6 text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="text-xl font-bold text-[#2C2830] tracking-[-0.015em]">
                      Request Engineering Proposal
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#5A5461]">
                      Attached configuration: {buildingType} · {floors} stops ·{' '}
                      <span className="tabular-nums">{capacityKg} kg</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="quote-name"
                        className="block text-xs font-semibold text-[#2C2830] mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="quote-name"
                        type="text"
                        value={name}
                        aria-invalid={Boolean(fieldErrors.name)}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (fieldErrors.name) {
                            setFieldErrors((p) => ({ ...p, name: undefined }));
                          }
                        }}
                        placeholder="Your full name"
                        className={`w-full min-h-[44px] px-3.5 text-sm text-[#2C2830] bg-[#FAF9FB] border rounded-[4px] focus:outline-none focus:ring-2 transition-colors ${
                          fieldErrors.name
                            ? 'border-[#A52E46] focus:border-[#A52E46] focus:ring-[#A52E46]/15'
                            : 'border-[#D7D0DF] focus:border-[#6B587C] focus:ring-[#6B587C]/15'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p className="mt-1.5 text-xs font-medium text-[#A52E46]" role="alert">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="quote-phone"
                        className="block text-xs font-semibold text-[#2C2830] mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="quote-phone"
                        type="tel"
                        value={phone}
                        aria-invalid={Boolean(fieldErrors.phone)}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (fieldErrors.phone) {
                            setFieldErrors((p) => ({ ...p, phone: undefined }));
                          }
                        }}
                        placeholder="Your phone number"
                        className={`w-full min-h-[44px] px-3.5 text-sm text-[#2C2830] bg-[#FAF9FB] border rounded-[4px] focus:outline-none focus:ring-2 transition-colors ${
                          fieldErrors.phone
                            ? 'border-[#A52E46] focus:border-[#A52E46] focus:ring-[#A52E46]/15'
                            : 'border-[#D7D0DF] focus:border-[#6B587C] focus:ring-[#6B587C]/15'
                        }`}
                      />
                      {fieldErrors.phone && (
                        <p className="mt-1.5 text-xs font-medium text-[#A52E46]" role="alert">
                          {fieldErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-xs font-semibold text-[#2C2830] mb-1.5"
                    >
                      Work Email
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      value={email}
                      aria-invalid={Boolean(fieldErrors.email)}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((p) => ({ ...p, email: undefined }));
                        }
                      }}
                      placeholder="name@company.com"
                      className={`w-full min-h-[44px] px-3.5 text-sm text-[#2C2830] bg-[#FAF9FB] border rounded-[4px] focus:outline-none focus:ring-2 transition-colors ${
                        fieldErrors.email
                          ? 'border-[#A52E46] focus:border-[#A52E46] focus:ring-[#A52E46]/15'
                          : 'border-[#D7D0DF] focus:border-[#6B587C] focus:ring-[#6B587C]/15'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1.5 text-xs font-medium text-[#A52E46]" role="alert">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-message"
                      className="block text-xs font-semibold text-[#2C2830] mb-1.5"
                    >
                      Project Scope or Site Status
                    </label>
                    <textarea
                      id="quote-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share current shaft stage, target handover date, or existing lift modernization details..."
                      className="w-full px-3.5 py-2.5 text-sm text-[#2C2830] bg-[#FAF9FB] border border-[#D7D0DF] focus:border-[#6B587C] focus:outline-none focus:ring-2 focus:ring-[#6B587C]/15 rounded-[4px] resize-y"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2.5 min-h-[48px] px-7 text-sm font-semibold text-[#2C2830] bg-[#F3BF4C] hover:bg-[#E5AF36] rounded-[4px] cursor-pointer btn-tactile whitespace-nowrap"
                    >
                      Submit Inquiry
                      <Send className="w-4 h-4" />
                    </button>
                    <p className="text-xs text-[#6E6775]">
                      Typical response: 1 business day
                    </p>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
