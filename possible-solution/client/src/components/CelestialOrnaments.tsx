import React from 'react';

export const CelestialMonogram: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="5"
      y="5"
      width="38"
      height="38"
      rx="2"
      stroke="url(#studioFrame)"
      strokeWidth="1.2"
      strokeOpacity="0.72"
    />
    <path
      d="M16 14V34M32 14V34M16 24H32"
      stroke="#F1F8FC"
      strokeWidth="2.2"
      strokeLinecap="square"
    />
    <circle cx="37" cy="11" r="1.8" fill="#80DFFF" />
    <defs>
      <linearGradient id="studioFrame" x1="5" y1="5" x2="43" y2="43" gradientUnits="userSpaceOnUse">
        <stop stopColor="#C8D6E2" />
        <stop offset="1" stopColor="#29C9E8" />
      </linearGradient>
    </defs>
  </svg>
);

export const FourPointStar: React.FC<{ className?: string }> = ({ className = 'w-2.5 h-2.5' }) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
    <path d="M8 2L14 8L8 14L2 8L8 2Z" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="8" cy="8" r="1.4" fill="currentColor" />
  </svg>
);

export const HeroOrbitalFlourish: React.FC = () => (
  <div className="flex items-center gap-3 text-[11px] font-mono-tech tracking-[0.2em] text-[#c8d6e2] uppercase select-none">
    <span className="inline-block h-px w-8 bg-[#29c9e8]" />
    <span>00 · Portfolio</span>
    <span className="text-[#29c9e8]">/</span>
    <span className="text-[#7d94a8]">CS &amp; Interactive Systems</span>
  </div>
);
