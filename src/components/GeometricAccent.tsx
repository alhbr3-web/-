import React from 'react';

export const IslamicDivider: React.FC<{className?: string}> = ({className = ''}) => (
  <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
    <span className="h-px flex-1 bg-[#E5E0D5] dark:bg-[#233831]" />
    <svg width="20" height="20" viewBox="0 0 24 24" className="text-[#B8924A] dark:text-[#D1B06C] shrink-0">
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        <rect x="6" y="6" width="12" height="12" />
        <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </g>
    </svg>
    <span className="h-px flex-1 bg-[#E5E0D5] dark:bg-[#233831]" />
  </div>
);

export const RubElHizbMark: React.FC<{number: number; className?: string}> = ({number, className = ''}) => (
  <div className={`relative inline-flex items-center justify-center w-10 h-10 shrink-0 ${className}`}>
    <svg viewBox="0 0 40 40" className="w-full h-full text-[#B8924A] dark:text-[#D1B06C]" aria-hidden="true">
      <rect x="8" y="8" width="24" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect
        x="8"
        y="8"
        width="24"
        height="24"
        rx="2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        transform="rotate(45 20 20)"
      />
    </svg>
    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold tabular-nums text-[#0E3B2E] dark:text-[#F3EFE6]">
      {number}
    </span>
  </div>
);

export const BrandLogoMark: React.FC<{size?: number; className?: string}> = ({size = 36, className = ''}) => (
  <img
    src="/icon.svg"
    alt="عـلّـمـنـي الـقـرآن"
    width={size}
    height={size}
    className={`rounded-lg shrink-0 object-cover ${className}`}
    referrerPolicy="no-referrer"
  />
);
