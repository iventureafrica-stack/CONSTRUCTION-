import { FormEvent, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import {
  Box,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Phone,
  RotateCcw,
  Send,
} from 'lucide-react';
import { COMPANY_PHONES } from '../data/siteData';
import { Reveal } from './Reveal';
import { ElevatorLoader } from './ElevatorLoader';
import type { ShaftDimensions } from '../three/elevatorModel';

const LazyShaftTwin3D = lazy(() =>
  import('./ShaftTwin3D').then((m) => ({ default: m.ShaftTwin3D }))
);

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
  // Existing validated estimator inputs (preserved verbatim)
  const [buildingType, setBuildingType] = useState<BuildingType>('Commercial Office');
  const [floors, setFloors] = useState<number>(8);
  const [capacityKg, setCapacityKg] = useState<number>(1000);
  const [copied, setCopied] = useState(false);

  // Additional visual-only 3D shaft twin parameters (do NOT modify validated formulas)
  const [customDims, setCustomDims] = useState<{
    widthMm: number;
    depthMm: number;
    pitDepthMm: number;
    overheadMm: number;
    floorHeightMm: number;
  } | null>(null);
  const [showMobileTwin, setShowMobileTwin] = useState(true);
  const [showFineTuning, setShowFineTuning] = useState(false);

  // Existing inquiry form state (preserved verbatim)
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

  // Existing validated sizing calculation (preserved verbatim!)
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

    const shaftWNum =
      capacityKg >= 2500 || isFreight
        ? 2600
        : capacityKg >= 1600
        ? 2200
        : capacityKg >= 1000
        ? 2000
        : 1750;
    const shaftDNum = isHospital
      ? 2800
      : capacityKg >= 2500 || isFreight
      ? 2900
      : capacityKg >= 1600
      ? 2350
      : 2100;
    const pitDepthNum = floors >= 18 ? 1800 : isFreight ? 1650 : 1400;
    const overheadNum = floors >= 18 ? 4400 : isFreight ? 4200 : 3800;

    return {
      drive,
      speed,
      shaftWNum,
      shaftDNum,
      pitDepthNum,
      overheadNum,
      shaftSize: `${shaftWNum.toLocaleString()} mm × ${shaftDNum.toLocaleString()} mm`,
      pitDepth: `${pitDepthNum.toLocaleString()} mm`,
    };
  }, [buildingType, floors, capacityKg]);

  // Reset custom visual overrides when validated presets change so twin stays synchronized
  useEffect(() => {
    setCustomDims(null);
  }, [buildingType, capacityKg, floors]);

  // Active 3D twin dimensions derived directly from estimator defaults (plus optional user visual tuning)
  const twinDimensions: ShaftDimensions = useMemo(
    () => ({
      widthMm: customDims?.widthMm ?? recommendation.shaftWNum,
      depthMm: customDims?.depthMm ?? recommendation.shaftDNum,
      pitDepthMm: customDims?.pitDepthMm ?? recommendation.pitDepthNum,
      overheadMm: customDims?.overheadMm ?? recommendation.overheadNum,
      floors,
      floorHeightMm: customDims?.floorHeightMm ?? 3400,
    }),
    [customDims, recommendation, floors]
  );

  const updateVisualDim = (
    key: 'widthMm' | 'depthMm' | 'pitDepthMm' | 'overheadMm' | 'floorHeightMm',
    value: number
  ) => {
    setCustomDims((prev) => ({
      widthMm: prev?.widthMm ?? recommendation.shaftWNum,
      depthMm: prev?.depthMm ?? recommendation.shaftDNum,
      pitDepthMm: prev?.pitDepthMm ?? recommendation.pitDepthNum,
      overheadMm: prev?.overheadMm ?? recommendation.overheadNum,
      floorHeightMm: prev?.floorHeightMm ?? 3400,
      [key]: value,
    }));
  };

  const handleCopySpec = async () => {
    const text = `Nehemiah Consults Limited — Preliminary Shaft Estimate\nType: ${buildingType}\nStops: ${floors} floors\nCapacity: ${capacityKg} kg\nDrive: ${recommendation.drive}\nSpeed: ${recommendation.speed}\nEst. Clear Shaft: ${recommendation.shaftSize}\nMin. Pit Depth: ${recommendation.pitDepth}`;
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
    <section id="contact" className="py-20 lg:py-24 bg-[#F6F8FC]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal>
          <div className="pb-10 border-b border-[#DCE2EE] flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#0E7AA6] mb-2.5">
                Planning &amp; Interactive Digital Twin
              </p>
              <h2
                className="font-bold text-[#1F2340] leading-[1.1] tracking-[-0.02em]"
                style={{ fontSize: 'var(--text-h2)' }}
              >
                Shaft Estimator &amp; Project Inquiry
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4A5168] max-w-md leading-relaxed">
              Changes to building use, stops, rated load, or optional geometry inputs update the conceptual 3D shaft model in real time.
            </p>
          </div>
        </Reveal>

        {/* Row 1: Validated Estimator Controls (5 cols) + Interactive 3D Shaft Twin (7 cols) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Lift Spec Estimator (5 columns) */}
          <Reveal variant="pan-left" className="lg:col-span-5 flex flex-col">
            <div className="bg-[#1F2340] text-white rounded-[4px] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold tracking-[-0.01em] text-white">
                  Preliminary Sizing Tool
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-white/70 leading-relaxed">
                  Adjust occupancy parameters to estimate clear shaft dimensions before submitting drawings.
                </p>

                {/* Building Type */}
                <div className="mt-6">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#E4B329] mb-2.5">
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
                            ? 'bg-[#E4B329] text-[#1F2340]'
                            : 'bg-white/10 text-white/85 hover:bg-white/15'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Floors slider */}
                <div className="mt-6">
                  <div className="flex items-center justify-between text-xs mb-3">
                    <label
                      htmlFor="floors-range"
                      className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#E4B329]"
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
                <div className="mt-6">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#E4B329] mb-2.5">
                    Rated Load (kg)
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
                            ? 'bg-[#0E7AA6] text-white ring-1 ring-[#E4B329]'
                            : 'bg-white/10 text-white/80 hover:bg-white/15'
                        }`}
                      >
                        {kg}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Optional Visual Geometry Preview Sliders (never alter validated recommendation formulas) */}
                <div className="mt-6 pt-5 border-t border-white/12">
                  <button
                    type="button"
                    aria-expanded={showFineTuning}
                    onClick={() => setShowFineTuning((v) => !v)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-white/85 hover:text-[#E4B329] cursor-pointer min-h-[44px]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Box className="w-3.5 h-3.5 text-[#E4B329]" />
                      3D Geometry Preview Tuning
                    </span>
                    {showFineTuning ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {showFineTuning && (
                    <div className="mt-3 space-y-3.5 panel-enter text-xs">
                      <div className="flex items-center justify-between text-[11px] text-white/55">
                        <span>Visual-only preview overrides</span>
                        {customDims && (
                          <button
                            type="button"
                            onClick={() => setCustomDims(null)}
                            className="inline-flex items-center gap-1 text-[#E4B329] font-semibold cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reset
                          </button>
                        )}
                      </div>

                      <div>
                        <div className="flex justify-between mb-1.5">
                          <label htmlFor="twin-width" className="text-white/75">Shaft Width</label>
                          <span className="tabular-nums font-semibold text-[#E4B329]">
                            {twinDimensions.widthMm.toLocaleString()} mm
                          </span>
                        </div>
                        <input
                          id="twin-width"
                          type="range"
                          min={1500}
                          max={3400}
                          step={50}
                          value={twinDimensions.widthMm}
                          onChange={(e) => updateVisualDim('widthMm', Number(e.target.value))}
                          className="w-full elevonic-range cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between mb-1.5">
                          <label htmlFor="twin-depth" className="text-white/75">Shaft Depth</label>
                          <span className="tabular-nums font-semibold text-[#E4B329]">
                            {twinDimensions.depthMm.toLocaleString()} mm
                          </span>
                        </div>
                        <input
                          id="twin-depth"
                          type="range"
                          min={1600}
                          max={3600}
                          step={50}
                          value={twinDimensions.depthMm}
                          onChange={(e) => updateVisualDim('depthMm', Number(e.target.value))}
                          className="w-full elevonic-range cursor-pointer"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="flex justify-between mb-1.5">
                            <label htmlFor="twin-pit" className="text-white/75">Pit Depth</label>
                            <span className="tabular-nums font-semibold text-white">
                              {twinDimensions.pitDepthMm} mm
                            </span>
                          </div>
                          <input
                            id="twin-pit"
                            type="range"
                            min={1050}
                            max={2400}
                            step={50}
                            value={twinDimensions.pitDepthMm}
                            onChange={(e) => updateVisualDim('pitDepthMm', Number(e.target.value))}
                            className="w-full elevonic-range cursor-pointer"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between mb-1.5">
                            <label htmlFor="twin-oh" className="text-white/75">Overhead</label>
                            <span className="tabular-nums font-semibold text-white">
                              {twinDimensions.overheadMm} mm
                            </span>
                          </div>
                          <input
                            id="twin-oh"
                            type="range"
                            min={3000}
                            max={5400}
                            step={100}
                            value={twinDimensions.overheadMm}
                            onChange={(e) => updateVisualDim('overheadMm', Number(e.target.value))}
                            className="w-full elevonic-range cursor-pointer"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1.5">
                          <label htmlFor="twin-flh" className="text-white/75">Floor-to-Floor Height</label>
                          <span className="tabular-nums font-semibold text-white">
                            {(twinDimensions.floorHeightMm / 1000).toFixed(2)} m
                          </span>
                        </div>
                        <input
                          id="twin-flh"
                          type="range"
                          min={2800}
                          max={4800}
                          step={100}
                          value={twinDimensions.floorHeightMm}
                          onChange={(e) => updateVisualDim('floorHeightMm', Number(e.target.value))}
                          className="w-full elevonic-range cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Live Validated Recommendation Summary */}
              <div className="mt-6 pt-5 border-t border-white/15">
                <dl className="space-y-2.5 text-xs sm:text-sm" aria-live="polite">
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/60">Drive System</dt>
                    <dd className="text-right font-semibold text-white">
                      {recommendation.drive}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/60">Travel Speed</dt>
                    <dd className="font-semibold text-[#E4B329] tabular-nums">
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
                  className="mt-5 w-full min-h-[44px] px-4 inline-flex items-center justify-center gap-2 text-xs font-semibold text-white border border-white/25 hover:border-[#E4B329] hover:text-[#E4B329] rounded-[4px] cursor-pointer btn-tactile"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-[#E4B329]" />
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

          {/* Right: Live 3D Shaft Twin (collapsible on mobile!) */}
          <Reveal variant="pan-right" delayMs={60} className="lg:col-span-7 flex flex-col">
            <div className="lg:hidden mb-3">
              <button
                type="button"
                aria-expanded={showMobileTwin}
                onClick={() => setShowMobileTwin((v) => !v)}
                className="w-full min-h-[44px] px-4 flex items-center justify-between text-xs font-semibold bg-[#1F2340] text-white rounded-[4px] cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Box className="w-4 h-4 text-[#E4B329]" />
                  Interactive 3D Shaft Visualization
                </span>
                {showMobileTwin ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>

            <div className={`${showMobileTwin ? 'block' : 'hidden'} lg:block`}>
              <Suspense
                fallback={
                  <div className="h-[380px] rounded-[4px] overflow-hidden border border-[#2E3459]">
                    <ElevatorLoader floor={String(floors).padStart(2, '0')} label="Building 3D Shaft Twin" />
                  </div>
                }
              >
                <LazyShaftTwin3D
                  dimensions={twinDimensions}
                  configurationLabel={`${buildingType} · ${capacityKg} kg · ${floors} stops`}
                />
              </Suspense>
            </div>
          </Reveal>
        </div>

        {/* Row 2: Validated Lead Capture Form (preserved intact, full width card) */}
        <Reveal variant="zoom" delayMs={80} className="mt-8">
          <div className="bg-white border border-[#DCE2EE] rounded-[4px] p-7 sm:p-9">
            {submitted ? (
              <div className="py-4 panel-enter">
                <div className="flex items-center gap-3 text-[#0E7AA6] mb-3">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <h3 className="text-2xl font-bold text-[#1F2340] tracking-[-0.015em]">
                    Request Recorded
                  </h3>
                </div>
                <p className="text-sm sm:text-[15px] text-[#4A5168] leading-[1.65] max-w-2xl">
                  Reference{' '}
                  <span className="font-bold text-[#0E7AA6] tabular-nums">
                    {submitted.id}
                  </span>{' '}
                  has been saved for{' '}
                  <span className="font-semibold text-[#1F2340]">{submitted.name}</span>{' '}
                  ({submitted.floors}-stop {submitted.buildingType},{' '}
                  <span className="tabular-nums">{submitted.capacityKg} kg</span>). Our estimating desk responds within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="btn-amber-sweep mt-7 min-h-[46px] px-6 text-sm font-semibold text-[#1F2340] bg-[#E4B329] hover:bg-[#CFA01B] rounded-[4px] cursor-pointer btn-tactile"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#DCE2EE]">
                  <div>
                    <h3 className="text-xl font-bold text-[#1F2340] tracking-[-0.015em]">
                      Request Engineering Proposal
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#4A5168]">
                      Attached configuration: {buildingType} · {floors} stops ·{' '}
                      <span className="tabular-nums">{capacityKg} kg</span> · {recommendation.shaftSize}
                    </p>
                  </div>
                  <p className="text-xs text-[#5F6882]">Typical response: 1 business day</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-semibold text-[#1F2340] mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      autoComplete="name"
                      autoCapitalize="words"
                      enterKeyHint="next"
                      value={name}
                      aria-invalid={Boolean(fieldErrors.name)}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (fieldErrors.name) {
                          setFieldErrors((p) => ({ ...p, name: undefined }));
                        }
                      }}
                      placeholder="Your full name"
                      className={`w-full min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm text-[#1F2340] bg-[#F6F8FC] border rounded-[4px] focus:outline-none focus:ring-2 transition-colors ${
                        fieldErrors.name
                          ? 'border-[#A52E46] focus:border-[#A52E46] focus:ring-[#A52E46]/15'
                          : 'border-[#CFD7E6] focus:border-[#0E7AA6] focus:ring-[#0E7AA6]/15'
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
                      className="block text-xs font-semibold text-[#1F2340] mb-1.5"
                    >
                      Phone Number
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      value={phone}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((p) => ({ ...p, phone: undefined }));
                        }
                      }}
                      placeholder="Your phone number"
                      className={`w-full min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm text-[#1F2340] bg-[#F6F8FC] border rounded-[4px] focus:outline-none focus:ring-2 transition-colors ${
                        fieldErrors.phone
                          ? 'border-[#A52E46] focus:border-[#A52E46] focus:ring-[#A52E46]/15'
                          : 'border-[#CFD7E6] focus:border-[#0E7AA6] focus:ring-[#0E7AA6]/15'
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1.5 text-xs font-medium text-[#A52E46]" role="alert">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-xs font-semibold text-[#1F2340] mb-1.5"
                    >
                      Work Email
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={email}
                      aria-invalid={Boolean(fieldErrors.email)}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((p) => ({ ...p, email: undefined }));
                        }
                      }}
                      placeholder="name@company.com"
                      className={`w-full min-h-[48px] sm:min-h-[46px] px-3.5 text-base sm:text-sm text-[#1F2340] bg-[#F6F8FC] border rounded-[4px] focus:outline-none focus:ring-2 transition-colors ${
                        fieldErrors.email
                          ? 'border-[#A52E46] focus:border-[#A52E46] focus:ring-[#A52E46]/15'
                          : 'border-[#CFD7E6] focus:border-[#0E7AA6] focus:ring-[#0E7AA6]/15'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1.5 text-xs font-medium text-[#A52E46]" role="alert">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-message"
                    className="block text-xs font-semibold text-[#1F2340] mb-1.5"
                  >
                    Project Scope or Site Status
                  </label>
                  <textarea
                    id="quote-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share current shaft stage, target handover date, or existing lift modernization details..."
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm text-[#1F2340] bg-[#F6F8FC] border border-[#CFD7E6] focus:border-[#0E7AA6] focus:outline-none focus:ring-2 focus:ring-[#0E7AA6]/15 rounded-[4px] resize-y"
                  />
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="btn-amber-sweep inline-flex items-center gap-2.5 min-h-[48px] px-7 text-sm font-semibold text-[#1F2340] bg-[#E4B329] hover:bg-[#CFA01B] rounded-[4px] cursor-pointer btn-tactile whitespace-nowrap"
                  >
                    Submit Inquiry
                    <Send className="w-4 h-4" />
                  </button>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4A5168]">
                    {COMPANY_PHONES.map((phone) => (
                      <a
                        key={phone.id}
                        href={phone.href}
                        className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] hover:text-[#0E7AA6] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#0E7AA6] shrink-0" />
                        <span className="font-medium text-[#5F6882]">{phone.shortLabel}:</span>
                        <span className="font-semibold text-[#1F2340] tabular-nums">
                          {phone.display}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-[#5F6882]">
                  Preliminary figures remain subject to licensed engineering verification.
                </p>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
