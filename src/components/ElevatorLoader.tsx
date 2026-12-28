interface ElevatorLoaderProps {
  label?: string;
  floor?: string;
  className?: string;
}

/**
 * Technical loading placeholder inspired by an elevator floor-position display.
 * No pulsating dots or generic circular spinners.
 */
export function ElevatorLoader({
  label = 'Initializing 3D Shaft View',
  floor = '01',
  className = '',
}: ElevatorLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full h-full min-h-[240px] flex flex-col items-center justify-center bg-[#13172B] text-white p-6 ${className}`}
    >
      <div className="border border-[#19ACE2]/45 bg-[#0E1122] px-6 py-4 rounded-[4px] flex items-center gap-4">
        <div className="flex flex-col items-center gap-1" aria-hidden="true">
          <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[7px] border-b-[#E4B329]" />
          <span className="w-2.5 h-[2px] bg-white/25" />
          <span className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] border-t-white/25" />
        </div>
        <span className="font-bold text-2xl tracking-[0.06em] text-[#E4B329] tabular-nums leading-none">
          {floor}
        </span>
      </div>
      <div className="mt-4 w-44 h-[2px] bg-white/10 overflow-hidden" aria-hidden="true">
        <div className="h-full w-1/2 bg-[#E4B329] loader-sweep" />
      </div>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65">
        {label}
      </p>
    </div>
  );
}
