import React, { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';

interface BeforeAfterCompareProps {
  beforeUrl: string;
  afterUrl: string;
  beforeLabel: string;
  afterLabel: string;
  altTitle: string;
}

export const BeforeAfterCompare: React.FC<BeforeAfterCompareProps> = ({
  beforeUrl,
  afterUrl,
  beforeLabel,
  afterLabel,
  altTitle,
}) => {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 border border-slate-200 select-none">
      {/* After (full background) */}
      <img
        src={afterUrl}
        alt={`${altTitle} — ${afterLabel}`}
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Before (clipped foreground) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt={`${altTitle} — ${beforeLabel}`}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Divider line */}
      <div
        className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(0,0,0,0.45)] pointer-events-none"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-[#0F2C59] shadow-md flex items-center justify-center border border-slate-200">
          <SlidersHorizontal className="w-4 h-4" />
        </div>
      </div>

      {/* Labels */}
      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-slate-900/75 text-white text-xs font-medium pointer-events-none">
        {beforeLabel}
      </span>
      <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#047857]/90 text-white text-xs font-medium pointer-events-none">
        {afterLabel}
      </span>

      {/* Accessible range control */}
      <input
        type="range"
        min={5}
        max={95}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label={`Compare ${beforeLabel} and ${afterLabel} for ${altTitle}`}
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
      />
    </div>
  );
};
