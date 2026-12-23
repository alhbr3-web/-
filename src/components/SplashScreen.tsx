import React, {useEffect, useState} from 'react';
import {APP_IDENTITY, GENERATED_ASSETS} from '../constants/brand';

export const SplashScreen: React.FC<{onDone: () => void}> = ({onDone}) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setExiting(true), 850);
    const t2 = window.setTimeout(() => onDone(), 1150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0E3B2E] text-[#FAF8F3] px-6 transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-label={APP_IDENTITY.name}
    >
      <div className="flex flex-col items-center text-center gap-5 max-w-sm">
        <div className="w-24 h-24 rounded-3xl overflow-hidden border border-[#C5A059]/40 shadow-2xl">
          <img
            src={GENERATED_ASSETS.iconMark}
            alt={APP_IDENTITY.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="space-y-2">
          <h1 className="font-display text-4xl font-bold tracking-normal text-[#FAF8F3]">
            {APP_IDENTITY.name}
          </h1>
          <p className="text-base text-[#E9DEC7]">{APP_IDENTITY.slogan}</p>
          <p className="text-sm text-[#C5A059] pt-1">{APP_IDENTITY.tagline}</p>
        </div>
      </div>
    </div>
  );
};
