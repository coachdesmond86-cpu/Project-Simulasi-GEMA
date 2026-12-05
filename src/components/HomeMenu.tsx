import React from 'react';
import { ArrowRight, Volume2, LogOut, ShieldCheck } from 'lucide-react';
import { COUNTRIES } from '../data/worldData';
import { useFirebaseAuth } from '../context/AuthContext';
import { speakText } from '../utils/audio';
import { CountryFlag } from './CountryFlag';
import {
  ListenButton,
  PassportHeroIllustration,
  SuitcaseHeroIllustration,
} from './SharedUI';

export type GameMode = 'home' | 'suitcase' | 'passport' | 'admin';

interface HomeMenuProps {
  showBmHint: boolean;
  onSelectMode: (mode: 'suitcase' | 'passport' | 'admin') => void;
}

export const HomeMenu: React.FC<HomeMenuProps> = ({
  showBmHint,
  onSelectMode,
}) => {
  const {
    profile,
    isAdmin,
    classroomSettings,
    customClues,
    myResults,
    signOutUser,
  } = useFirebaseAuth();

  return (
    <main className="max-w-6xl mx-auto px-6 py-7 sm:py-9 space-y-8">
      {/* Signed-in Student / Teacher Status Strip */}
      {profile && (
        <section className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl px-5 py-3.5 shadow-xs">
          <div className="flex items-center gap-3.5">
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 font-display font-bold flex items-center justify-center">
                {profile.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-display font-bold text-slate-900 text-base sm:text-lg leading-tight">
                {isAdmin
                  ? `Teacher Preview · ${profile.displayName}`
                  : `Student Portal · ${profile.displayName}`}
              </p>
              <p className="text-xs sm:text-sm text-slate-500 tabular-nums">
                My Stamps: <strong>{profile.stampsUnlocked.length}/6</strong> ·
                Best Suitcase: <strong>{profile.suitcaseBestScore}</strong> ·
                Total Points: <strong>{profile.totalPoints}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onSelectMode('admin')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Back to Admin Console</span>
              </button>
            )}
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-sm cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </section>
      )}

      {/* Optional Teacher Announcement */}
      {classroomSettings.welcomeNote && (
        <div className="bg-sky-50 border border-sky-200 rounded-2xl px-5 py-3.5 text-center">
          <p className="text-base font-semibold text-sky-900">
            Teacher Note: {classroomSettings.welcomeNote}
          </p>
        </div>
      )}

      {/* Joyful Projector-Friendly Hero */}
      <section className="text-center max-w-3xl mx-auto space-y-3">
        <p className="text-sm font-semibold tracking-wide text-slate-500">
          Form 1 ESL Classroom Game · 6 Countries
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight text-balance">
          Let&apos;s Travel{' '}
          <span className="text-sky-600">Around the World</span>
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 font-medium">
          Look at the picture, press{' '}
          <span className="font-bold text-sky-700">Listen 🔊</span>, and match{' '}
          <span className="text-blue-700 font-extrabold">Countries (Blue)</span>{' '}
          with{' '}
          <span className="text-red-600 font-extrabold">
            Nationalities (Red)
          </span>
          .
        </p>
        {showBmHint && (
          <p className="text-sm sm:text-base text-slate-500">
            Lihat gambar, tekan Dengar 🔊, dan padankan{' '}
            <span className="text-blue-700 font-semibold">Negara (Biru)</span>{' '}
            dengan{' '}
            <span className="text-red-600 font-semibold">
              Warganegara (Merah)
            </span>
            .
          </p>
        )}
        <div className="pt-1 flex justify-center">
          <ListenButton
            text="Welcome class! Let's travel around the world together. Choose a game to play."
            label="Listen to Welcome"
            size="md"
          />
        </div>
      </section>

      {/* 2 Illustrated Mode Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Mode 1: Mystery Suitcase */}
        <div className="flex flex-col justify-between bg-white border-2 border-sky-200 rounded-3xl p-6 sm:p-8 shadow-sm hover:border-sky-400 transition-colors">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <SuitcaseHeroIllustration />
              <div className="text-right space-y-1">
                <p className="text-sm font-bold text-sky-700">
                  Mode 1 · Whole Class
                </p>
                <p className="text-xs font-semibold text-slate-500 tabular-nums">
                  {12 + customClues.length} Visual Clues · A / B / C Choices
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display text-3xl font-extrabold text-slate-900">
                Mystery Suitcase
              </h2>
              <p className="mt-1.5 text-lg text-slate-600 leading-snug">
                See the clue, hear the hint, and tap A, B, or C!
              </p>
              {showBmHint && (
                <p className="mt-1 text-sm text-slate-500">
                  Lihat petunjuk bergambar, dengar suara, dan tekan A, B, atau C!
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectMode('suitcase')}
              className="flex-1 min-w-[210px] inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-display font-extrabold text-xl cursor-pointer transition-transform active:scale-97 whitespace-nowrap shadow-sm"
            >
              <span>Play Mystery Suitcase</span>
              <ArrowRight className="w-6 h-6" />
            </button>
            <ListenButton
              text="Mode 1: Mystery Suitcase. Look at the picture and pick A, B, or C."
              label="Rules"
              size="sm"
            />
          </div>
        </div>

        {/* Mode 2: Passport Stamp Race */}
        <div className="flex flex-col justify-between bg-white border-2 border-amber-200 rounded-3xl p-6 sm:p-8 shadow-sm hover:border-amber-400 transition-colors">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <PassportHeroIllustration />
              <div className="text-right space-y-1">
                <p className="text-sm font-bold text-amber-700">
                  Mode 2 · Team Race
                </p>
                <p className="text-xs font-semibold text-slate-500">
                  Team A vs Team B · 6 Stamps
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display text-3xl font-extrabold text-slate-900">
                Passport Stamp Race
              </h2>
              <p className="mt-1.5 text-lg text-slate-600 leading-snug">
                Pick Team A or Team B turn and collect all 6 stamps!
              </p>
              {showBmHint && (
                <p className="mt-1 text-sm text-slate-500">
                  Pilih giliran Kumpulan A atau B dan kumpul semua 6 cop pasport!
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectMode('passport')}
              className="flex-1 min-w-[210px] inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white font-display font-extrabold text-xl cursor-pointer transition-transform active:scale-97 whitespace-nowrap shadow-sm"
            >
              <span>Play Stamp Race</span>
              <ArrowRight className="w-6 h-6" />
            </button>
            <ListenButton
              text="Mode 2: Passport Stamp Race. Team A and Team B race to collect all six stamps."
              label="Rules"
              size="sm"
            />
          </div>
        </div>
      </section>

      {/* Warm-Up: 6 Countries Audio Practice Cards */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900">
              Tap to Listen: Our 6 Countries &amp; Nationalities
            </h2>
            {showBmHint && (
              <p className="text-sm text-slate-500">
                Tekan kad untuk dengar sebutan Negara (Biru) dan Warganegara
                (Merah).
              </p>
            )}
          </div>
          <p className="text-sm font-semibold text-slate-600">
            <span className="text-blue-700 font-bold">Blue = Country</span>
            <span className="mx-2 text-slate-300">·</span>
            <span className="text-red-600 font-bold">Red = Nationality</span>
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {COUNTRIES.map((country) => (
            <button
              key={country.id}
              type="button"
              onClick={() =>
                speakText(`${country.name}. ${country.nationality}.`)
              }
              className="group flex flex-col items-center text-center bg-white border-2 border-slate-200 hover:border-sky-500 hover:-translate-y-0.5 rounded-2xl p-4 shadow-xs cursor-pointer transition-all active:scale-97 focus-visible:outline-2 focus-visible:outline-sky-600"
            >
              <CountryFlag countryId={country.id} className="w-24 h-14 mb-3" />
              <span className="font-display text-xl font-extrabold text-blue-700 leading-tight">
                {country.name}
              </span>
              <span className="font-display text-base font-bold text-red-600 mt-0.5 leading-tight">
                {country.nationality}
              </span>
              {showBmHint && (
                <span className="text-xs text-slate-500 mt-1">
                  {country.bmName}
                </span>
              )}
              <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 group-hover:bg-sky-100 text-xs font-bold text-sky-700">
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen 🔊</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Personal Student Progress History (Own Records Only) */}
      {myResults.length > 0 && (
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              My Recent Games
            </h2>
            {showBmHint && (
              <span className="text-xs text-slate-500">
                Rekod permainan saya yang terkini
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {myResults.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-bold text-sm text-slate-900">
                    {item.mode === 'suitcase'
                      ? 'Mystery Suitcase'
                      : 'Passport Stamp Race'}
                  </p>
                  <p className="text-xs font-semibold text-emerald-700 tabular-nums">
                    Score: {item.score} / {item.maxScore}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {item.stamps.slice(0, 3).map((cid) => (
                    <CountryFlag
                      key={cid}
                      countryId={cid}
                      className="w-5 h-3.5"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
