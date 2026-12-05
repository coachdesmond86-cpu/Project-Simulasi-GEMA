import React from 'react';
import type { CountryId } from '../data/worldData';

interface CountryFlagProps {
  countryId: CountryId;
  className?: string;
}

export const CountryFlag: React.FC<CountryFlagProps> = ({
  countryId,
  className = 'w-16 h-11',
}) => {
  switch (countryId) {
    case 'malaysia':
      return (
        <svg
          viewBox="0 0 140 84"
          className={`${className} rounded-md border border-slate-300 shadow-xs shrink-0`}
          aria-label="Flag of Malaysia"
          role="img"
        >
          <rect width="140" height="84" fill="#FFFFFF" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect
              key={i}
              x="0"
              y={i * 6}
              width="140"
              height="6"
              fill="#CC0001"
            />
          ))}
          <rect x="0" y="0" width="70" height="48" fill="#010066" />
          {/* Crescent */}
          <circle cx="28" cy="24" r="14" fill="#FFCC00" />
          <circle cx="32.5" cy="24" r="11.5" fill="#010066" />
          {/* 14-point Star */}
          <polygon
            points="49,13 51,19 57,16 53,21 59,23 53,25 57,30 51,27 49,33 47,27 41,30 45,25 39,23 45,21 41,16 47,19"
            fill="#FFCC00"
          />
        </svg>
      );

    case 'japan':
      return (
        <svg
          viewBox="0 0 140 84"
          className={`${className} rounded-md border border-slate-300 shadow-xs shrink-0`}
          aria-label="Flag of Japan"
          role="img"
        >
          <rect width="140" height="84" fill="#FFFFFF" />
          <circle cx="70" cy="42" r="24" fill="#BC002D" />
        </svg>
      );

    case 'uk':
      return (
        <svg
          viewBox="0 0 140 84"
          className={`${className} rounded-md border border-slate-300 shadow-xs shrink-0`}
          aria-label="Flag of United Kingdom"
          role="img"
        >
          <clipPath id="uk-clip">
            <rect width="140" height="84" />
          </clipPath>
          <g clipPath="url(#uk-clip)">
            <rect width="140" height="84" fill="#012169" />
            <path d="M0,0 L140,84 M140,0 L0,84" stroke="#FFFFFF" strokeWidth="16" />
            <path d="M0,0 L140,84 M140,0 L0,84" stroke="#C8102E" strokeWidth="8" />
            <path d="M70,0 V84 M0,42 H140" stroke="#FFFFFF" strokeWidth="26" />
            <path d="M70,0 V84 M0,42 H140" stroke="#C8102E" strokeWidth="15" />
          </g>
        </svg>
      );

    case 'italy':
      return (
        <svg
          viewBox="0 0 140 84"
          className={`${className} rounded-md border border-slate-300 shadow-xs shrink-0`}
          aria-label="Flag of Italy"
          role="img"
        >
          <rect x="0" y="0" width="46.7" height="84" fill="#009246" />
          <rect x="46.6" y="0" width="46.8" height="84" fill="#FFFFFF" />
          <rect x="93.3" y="0" width="46.7" height="84" fill="#CE2B37" />
        </svg>
      );

    case 'egypt':
      return (
        <svg
          viewBox="0 0 140 84"
          className={`${className} rounded-md border border-slate-300 shadow-xs shrink-0`}
          aria-label="Flag of Egypt"
          role="img"
        >
          <rect x="0" y="0" width="140" height="28" fill="#CE1126" />
          <rect x="0" y="28" width="140" height="28" fill="#FFFFFF" />
          <rect x="0" y="56" width="140" height="28" fill="#000000" />
          {/* Golden Eagle of Saladin */}
          <g transform="translate(70, 42)" fill="#C09300">
            <rect x="-4" y="-8" width="8" height="14" rx="2" />
            <path d="M-10,-4 Q-4,-10 0,-6 Q4,-10 10,-4 L7,6 L0,4 L-7,6 Z" />
            <circle cx="0" cy="-10" r="2.5" />
          </g>
        </svg>
      );

    case 'australia':
      return (
        <svg
          viewBox="0 0 140 84"
          className={`${className} rounded-md border border-slate-300 shadow-xs shrink-0`}
          aria-label="Flag of Australia"
          role="img"
        >
          <rect width="140" height="84" fill="#00008B" />
          {/* Canton UK */}
          <clipPath id="aus-canton">
            <rect width="64" height="40" />
          </clipPath>
          <g clipPath="url(#aus-canton)">
            <rect width="64" height="40" fill="#012169" />
            <path d="M0,0 L64,40 M64,0 L0,40" stroke="#FFFFFF" strokeWidth="8" />
            <path d="M0,0 L64,40 M64,0 L0,40" stroke="#C8102E" strokeWidth="4" />
            <path d="M32,0 V40 M0,20 H64" stroke="#FFFFFF" strokeWidth="12" />
            <path d="M32,0 V40 M0,20 H64" stroke="#C8102E" strokeWidth="7" />
          </g>
          {/* Commonwealth Star */}
          <polygon
            points="32,53 34.5,60 42,60 36,64.5 38,72 32,67.5 26,72 28,64.5 22,60 29.5,60"
            fill="#FFFFFF"
          />
          {/* Southern Cross */}
          <circle cx="105" cy="18" r="3.5" fill="#FFFFFF" />
          <circle cx="92" cy="36" r="3.2" fill="#FFFFFF" />
          <circle cx="118" cy="34" r="3.2" fill="#FFFFFF" />
          <circle cx="105" cy="64" r="3.8" fill="#FFFFFF" />
          <circle cx="113" cy="48" r="2.3" fill="#FFFFFF" />
        </svg>
      );
  }
};
