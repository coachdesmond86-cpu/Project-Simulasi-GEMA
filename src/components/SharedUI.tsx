import React, { useState } from 'react';
import { Volume2, Check, Plane, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { CountryInfo, TextSegment } from '../data/worldData';
import { speakText } from '../utils/audio';
import { CountryFlag } from './CountryFlag';

interface ListenButtonProps {
  text: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ListenButton: React.FC<ListenButtonProps> = ({
  text,
  label = 'Listen',
  size = 'md',
  className = '',
}) => {
  const [status, setStatus] = useState<'idle' | 'loading' | 'speaking'>('idle');

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakText(text, {
      onLoading: () => setStatus('loading'),
      onStart: () => setStatus('speaking'),
      onEnd: () => setStatus('idle'),
    });
  };

  const sizeStyles =
    size === 'lg'
      ? 'px-7 py-4 text-xl font-extrabold gap-3 rounded-2xl'
      : size === 'sm'
      ? 'px-4 py-2 text-sm font-bold gap-1.5 rounded-xl'
      : 'px-5 py-3 text-base font-bold gap-2 rounded-xl';

  const iconSize =
    size === 'lg' ? 'w-6 h-6' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  const isActive = status !== 'idle';

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`Listen: ${text}`}
      className={`inline-flex items-center justify-center whitespace-nowrap shrink-0 cursor-pointer transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
        isActive
          ? 'bg-sky-700 text-white shadow-md scale-[1.02]'
          : 'bg-sky-600 hover:bg-sky-700 text-white shadow-sm'
      } ${sizeStyles} ${className}`}
    >
      {status === 'loading' ? (
        <Loader2 className={`${iconSize} animate-spin`} />
      ) : (
        <Volume2
          className={`${iconSize} ${status === 'speaking' ? 'animate-bounce' : ''}`}
        />
      )}
      <span>
        {status === 'loading'
          ? 'Loading...'
          : status === 'speaking'
          ? 'Speaking...'
          : `${label} 🔊`}
      </span>
    </button>
  );
};

interface ColorCodedSentenceProps {
  segments: TextSegment[];
  className?: string;
}

export const ColorCodedSentence: React.FC<ColorCodedSentenceProps> = ({
  segments,
  className = '',
}) => {
  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'country') {
          return (
            <span
              key={idx}
              className="text-blue-700 font-extrabold underline decoration-blue-300 decoration-4 underline-offset-4"
            >
              {seg.text}
            </span>
          );
        }
        if (seg.kind === 'nationality') {
          return (
            <span
              key={idx}
              className="text-red-600 font-extrabold underline decoration-red-300 decoration-4 underline-offset-4"
            >
              {seg.text}
            </span>
          );
        }
        return <span key={idx}>{seg.text}</span>;
      })}
    </span>
  );
};

interface AirplaneProgressBarProps {
  current: number;
  total: number;
  accent?: 'sky' | 'amber';
}

export const AirplaneProgressBar: React.FC<AirplaneProgressBarProps> = ({
  current,
  total,
  accent = 'sky',
}) => {
  const clamped = Math.min(Math.max(current, 1), total);
  const pct = total > 1 ? ((clamped - 1) / (total - 1)) * 100 : 100;

  const fillClass = accent === 'amber' ? 'bg-amber-500' : 'bg-sky-500';
  const planeClass = accent === 'amber' ? 'text-amber-600' : 'text-sky-600';

  return (
    <div className="w-full py-2 px-1" aria-label={`Progress ${clamped} of ${total}`}>
      <div className="relative h-8 flex items-center">
        {/* Track */}
        <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${fillClass}`}
            initial={false}
            animate={{ width: `${Math.max(pct, 6)}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 24 }}
          />
        </div>

        {/* Stop dots */}
        <div className="absolute inset-x-0 flex justify-between items-center pointer-events-none px-0.5">
          {Array.from({ length: total }).map((_, idx) => {
            const passed = idx < clamped;
            return (
              <span
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border-2 border-white transition-colors ${
                  passed ? fillClass : 'bg-slate-300'
                }`}
              />
            );
          })}
        </div>

        {/* Gliding Airplane */}
        <motion.div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white border-2 shadow-sm flex items-center justify-center ${
            accent === 'amber' ? 'border-amber-500' : 'border-sky-500'
          }`}
          initial={false}
          animate={{ left: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 180, damping: 22 }}
        >
          <Plane className={`w-5 h-5 rotate-45 ${planeClass}`} />
        </motion.div>
      </div>
    </div>
  );
};

interface CelebrationConfettiProps {
  triggerKey: string | number;
}

const CONFETTI_PIECES = [
  { x: -120, y: -70, rot: -45, color: '#0284C7', size: 12 },
  { x: -85, y: -105, rot: 25, color: '#F59E0B', size: 14 },
  { x: -45, y: -120, rot: 60, color: '#10B981', size: 10 },
  { x: 0, y: -130, rot: -15, color: '#DC2626', size: 13 },
  { x: 45, y: -118, rot: 45, color: '#1D4ED8', size: 11 },
  { x: 88, y: -100, rot: -55, color: '#F59E0B', size: 14 },
  { x: 125, y: -65, rot: 35, color: '#10B981', size: 12 },
  { x: -105, y: -35, rot: 80, color: '#DC2626', size: 10 },
  { x: 108, y: -32, rot: -70, color: '#0284C7', size: 11 },
];

export const CelebrationConfetti: React.FC<CelebrationConfettiProps> = ({
  triggerKey,
}) => {
  return (
    <div
      key={triggerKey}
      className="pointer-events-none absolute inset-x-0 top-10 flex justify-center overflow-visible z-20"
      aria-hidden="true"
    >
      {CONFETTI_PIECES.map((piece, idx) => (
        <motion.span
          key={idx}
          initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
          animate={{
            x: piece.x,
            y: piece.y,
            scale: [0, 1.2, 0.9],
            rotate: piece.rot * 2,
            opacity: [1, 1, 0],
          }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            borderRadius: idx % 2 === 0 ? '9999px' : '3px',
          }}
          className="absolute"
        />
      ))}
    </div>
  );
};

export const SuitcaseHeroIllustration: React.FC = () => (
  <svg viewBox="0 0 160 120" className="w-32 h-24 shrink-0" aria-hidden="true">
    <rect x="24" y="34" width="112" height="72" rx="16" fill="#0284C7" />
    <rect x="30" y="40" width="100" height="60" rx="12" fill="#38BDF8" />
    {/* Handle */}
    <path
      d="M58 34 V22 Q58 14 66 14 H94 Q102 14 102 22 V34"
      fill="none"
      stroke="#0F172A"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Straps */}
    <rect x="46" y="34" width="10" height="72" fill="#0369A1" />
    <rect x="104" y="34" width="10" height="72" fill="#0369A1" />
    {/* Travel Stickers */}
    <circle cx="80" cy="68" r="16" fill="#FEF08A" />
    <path d="M72 68 L78 74 L90 61" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="62" y="88" width="36" height="8" rx="4" fill="#FFFFFF" />
  </svg>
);

export const PassportHeroIllustration: React.FC = () => (
  <svg viewBox="0 0 160 120" className="w-32 h-24 shrink-0" aria-hidden="true">
    {/* Back cover */}
    <rect x="44" y="16" width="78" height="92" rx="10" fill="#1E3A8A" />
    {/* Front cover tilted */}
    <rect x="36" y="12" width="78" height="92" rx="10" fill="#1D4ED8" stroke="#FBBF24" strokeWidth="2.5" />
    {/* Gold Globe emblem */}
    <circle cx="75" cy="54" r="18" fill="none" stroke="#FBBF24" strokeWidth="3" />
    <ellipse cx="75" cy="54" rx="9" ry="18" fill="none" stroke="#FBBF24" strokeWidth="2" />
    <line x1="57" y1="54" x2="93" y2="54" stroke="#FBBF24" strokeWidth="2" />
    <rect x="52" y="24" width="46" height="6" rx="3" fill="#FBBF24" />
    <rect x="56" y="82" width="38" height="5" rx="2.5" fill="#FDE68A" />
    {/* Stamp badge */}
    <circle cx="114" cy="82" r="18" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
    <path d="M107 82 L112 87 L122 77" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface PassportStampProps {
  country: CountryInfo;
  unlocked: boolean;
  justUnlocked?: boolean;
  showBmHint: boolean;
  onListen?: () => void;
}

export const PassportStamp: React.FC<PassportStampProps> = ({
  country,
  unlocked,
  justUnlocked = false,
  showBmHint,
  onListen,
}) => {
  if (!unlocked) {
    return (
      <div className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 min-h-[178px] text-center">
        <div className="w-16 h-16 rounded-full border-2 border-dashed border-amber-400/70 flex items-center justify-center mb-2 text-amber-500 font-display font-extrabold text-2xl">
          ?
        </div>
        <p className="text-sm font-bold text-amber-900/70">Empty Stamp</p>
        {showBmHint && (
          <p className="text-xs text-amber-800/70 mt-0.5">Cop Kosong</p>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={justUnlocked ? { scale: 1.6, rotate: -14, opacity: 0 } : false}
      animate={{ scale: 1, rotate: -1.5, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      className="relative flex flex-col items-center justify-between p-4 rounded-2xl border-2 bg-white shadow-sm min-h-[178px] text-center"
      style={{ borderColor: country.stampColor }}
    >
      <div className="flex items-center justify-between w-full mb-1">
        <span
          className="text-[11px] font-extrabold tracking-wider uppercase"
          style={{ color: country.stampColor }}
        >
          {country.stampTitle}
        </span>
        <span
          className="w-5 h-5 rounded-full flex items-center justify-center text-white"
          style={{ backgroundColor: country.stampColor }}
          aria-label="Stamped"
        >
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
        </span>
      </div>

      <CountryFlag countryId={country.id} className="w-16 h-10 my-1" />

      <div className="mt-1">
        <p className="font-display text-lg font-extrabold text-blue-700 leading-tight">
          {country.name}
        </p>
        <p className="font-display text-base font-bold text-red-600 leading-tight">
          {country.nationality}
        </p>
        {showBmHint && (
          <p className="text-xs text-slate-500 mt-0.5">
            {country.bmName} · {country.bmNationality}
          </p>
        )}
      </div>

      {onListen && (
        <button
          type="button"
          onClick={onListen}
          className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-sky-700 hover:text-sky-900 cursor-pointer"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Listen 🔊</span>
        </button>
      )}
    </motion.div>
  );
};
