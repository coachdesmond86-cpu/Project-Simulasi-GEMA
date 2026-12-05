import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Plus,
  Minus,
  Trophy,
  Sparkles,
  Headphones,
  UserCheck,
  BookOpen,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  COUNTRIES,
  COUNTRY_MAP,
  PASSPORT_CHALLENGES,
  type CountryId,
} from '../data/worldData';
import { useFirebaseAuth } from '../context/AuthContext';
import {
  playFanfareSfx,
  playStampSfx,
  playWrongSfx,
  speakText,
  stopSpeaking,
} from '../utils/audio';
import { ClueVisual } from './ClueVisual';
import { CountryFlag } from './CountryFlag';
import {
  AirplaneProgressBar,
  CelebrationConfetti,
  ColorCodedSentence,
  ListenButton,
  PassportStamp,
} from './SharedUI';

interface PassportStampRaceProps {
  showBmHint: boolean;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onBackHome: () => void;
}

export const PassportStampRace: React.FC<PassportStampRaceProps> = ({
  showBmHint,
  sfxEnabled,
  onToggleSfx,
  onBackHome,
}) => {
  const { classroomSettings, recordGameResult } = useFirebaseAuth();
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [unlockedIds, setUnlockedIds] = useState<CountryId[]>([]);
  const [justUnlockedId, setJustUnlockedId] = useState<CountryId | null>(null);
  const [wrongIds, setWrongIds] = useState<CountryId[]>([]);
  const [shakingId, setShakingId] = useState<CountryId | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [activeTeam, setActiveTeam] = useState<'A' | 'B'>('A');
  const [awardedTeam, setAwardedTeam] = useState<'A' | 'B' | null>(null);
  const [teamAScore, setTeamAScore] = useState(0);
  const [teamBScore, setTeamBScore] = useState(0);
  const [raceFinished, setRaceFinished] = useState(false);
  const [autoRead, setAutoRead] = useState(classroomSettings.defaultAutoRead);

  const currentChallenge = PASSPORT_CHALLENGES[challengeIndex];

  useEffect(() => {
    if (!autoRead || raceFinished || solvedCurrent) return;
    const timer = setTimeout(() => {
      speakText(currentChallenge.clueSentence);
    }, 250);
    return () => clearTimeout(timer);
  }, [
    challengeIndex,
    autoRead,
    raceFinished,
    solvedCurrent,
    currentChallenge.clueSentence,
  ]);

  const handleSelectCountry = (chosenId: CountryId) => {
    if (solvedCurrent || wrongIds.includes(chosenId)) return;

    if (chosenId === currentChallenge.countryId) {
      setSolvedCurrent(true);
      setJustUnlockedId(chosenId);
      setUnlockedIds((prev) =>
        prev.includes(chosenId) ? prev : [...prev, chosenId]
      );
      setAwardedTeam(activeTeam);
      if (activeTeam === 'A') {
        setTeamAScore((s) => s + 1);
      } else {
        setTeamBScore((s) => s + 1);
      }
      playStampSfx(sfxEnabled);
      setTimeout(() => {
        speakText(currentChallenge.celebrationSpeech);
      }, 360);
    } else {
      setWrongIds((prev) => [...prev, chosenId]);
      setShakingId(chosenId);
      playWrongSfx(sfxEnabled);
      speakText('Not yet! Try another country.');
      setTimeout(() => setShakingId(null), 400);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (challengeIndex + 1 >= PASSPORT_CHALLENGES.length) {
      setRaceFinished(true);
      playFanfareSfx(sfxEnabled);
      const winnerText =
        teamAScore > teamBScore
          ? 'Team A wins the Passport Stamp Race!'
          : teamBScore > teamAScore
          ? 'Team B wins the Passport Stamp Race!'
          : 'It is a tie! Both teams collected all six stamps!';
      speakText(winnerText);
      const totalPts = teamAScore + teamBScore;
      recordGameResult({
        mode: 'passport',
        score: totalPts,
        maxScore: Math.max(PASSPORT_CHALLENGES.length, totalPts),
        stamps: unlockedIds,
      }).catch((err) => console.error(err));
    } else {
      setChallengeIndex((prev) => prev + 1);
      setWrongIds([]);
      setSolvedCurrent(false);
      setJustUnlockedId(null);
      setAwardedTeam(null);
      setActiveTeam((prev) => (prev === 'A' ? 'B' : 'A'));
    }
  };

  const handleRestart = () => {
    stopSpeaking();
    setChallengeIndex(0);
    setUnlockedIds([]);
    setJustUnlockedId(null);
    setWrongIds([]);
    setSolvedCurrent(false);
    setActiveTeam('A');
    setAwardedTeam(null);
    setTeamAScore(0);
    setTeamBScore(0);
    setRaceFinished(false);
  };

  const winnerLabel =
    teamAScore > teamBScore
      ? 'Team A Wins!'
      : teamBScore > teamAScore
      ? 'Team B Wins!'
      : 'Draw — Both Teams Win!';

  return (
    <main className="max-w-7xl mx-auto px-6 py-5 sm:py-7 space-y-5">
      {/* Sub-Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onBackHome();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Passport Stamp Race
            </h1>
            <p className="text-sm font-semibold text-slate-500">
              Stamps Collected:{' '}
              <span className="font-bold text-slate-800 tabular-nums">
                {unlockedIds.length} / 6
              </span>
              {showBmHint && ' · Pilih giliran kumpulan di bawah'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAutoRead((prev) => !prev)}
            aria-pressed={autoRead}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border font-bold text-sm cursor-pointer whitespace-nowrap transition-colors ${
              autoRead
                ? 'bg-sky-100 border-sky-300 text-sky-900'
                : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Headphones className="w-4 h-4" />
            <span>Auto-Read: {autoRead ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            {sfxEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
            <span>{sfxEnabled ? 'SFX On' : 'SFX Off'}</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Race</span>
          </button>
        </div>
      </div>

      {/* Gliding Airplane Progress */}
      <AirplaneProgressBar
        current={challengeIndex + 1}
        total={PASSPORT_CHALLENGES.length}
        accent="amber"
      />

      {/* Interactive 2-Team Active Turn Scoreboard */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Team A Card */}
        <div
          onClick={() => setActiveTeam('A')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setActiveTeam('A');
          }}
          className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-4 cursor-pointer transition-all border-2 ${
            activeTeam === 'A'
              ? 'bg-amber-50 border-amber-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <p className="font-display text-2xl font-extrabold text-amber-700">
                Team A
              </p>
              {activeTeam === 'A' && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-amber-800">
                  <UserCheck className="w-4 h-4" />
                  Active Turn
                </span>
              )}
            </div>
            {showBmHint && (
              <p className="text-xs font-medium text-slate-500">
                Kumpulan A · Tekan untuk pilih giliran
              </p>
            )}
          </div>

          <div
            className="flex items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Subtract 1 from Team A"
              onClick={() => setTeamAScore((s) => Math.max(0, s - 1))}
              className="w-10 h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-display text-4xl font-extrabold text-slate-900 tabular-nums min-w-[2.5rem] text-center">
              {teamAScore}
            </span>
            <button
              type="button"
              aria-label="Add 1 to Team A"
              onClick={() => setTeamAScore((s) => s + 1)}
              className="w-10 h-10 rounded-xl bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Team B Card */}
        <div
          onClick={() => setActiveTeam('B')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setActiveTeam('B');
          }}
          className={`flex items-center justify-between gap-4 rounded-2xl px-5 py-4 cursor-pointer transition-all border-2 ${
            activeTeam === 'B'
              ? 'bg-teal-50 border-teal-500 shadow-sm'
              : 'bg-white border-slate-200 hover:border-teal-300'
          }`}
        >
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <p className="font-display text-2xl font-extrabold text-teal-700">
                Team B
              </p>
              {activeTeam === 'B' && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wide text-teal-800">
                  <UserCheck className="w-4 h-4" />
                  Active Turn
                </span>
              )}
            </div>
            {showBmHint && (
              <p className="text-xs font-medium text-slate-500">
                Kumpulan B · Tekan untuk pilih giliran
              </p>
            )}
          </div>

          <div
            className="flex items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Subtract 1 from Team B"
              onClick={() => setTeamBScore((s) => Math.max(0, s - 1))}
              className="w-10 h-10 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 flex items-center justify-center cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-display text-4xl font-extrabold text-slate-900 tabular-nums min-w-[2.5rem] text-center">
              {teamBScore}
            </span>
            <button
              type="button"
              aria-label="Add 1 to Team B"
              onClick={() => setTeamBScore((s) => s + 1)}
              className="w-10 h-10 rounded-xl bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: Navy & Gold Passport Booklet (Left) + Active Clue & Choices (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Realistic Digital Passport Booklet */}
        <section className="lg:col-span-6 bg-blue-950 rounded-3xl p-3 sm:p-4 shadow-md flex flex-col">
          {/* Gold Foil Passport Header Strip */}
          <div className="flex items-center justify-between px-3 pt-1 pb-3 text-amber-300">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <span className="font-display text-lg font-extrabold tracking-wider uppercase">
                World Passport
              </span>
            </div>
            <span className="font-display text-base font-bold tabular-nums">
              {unlockedIds.length} / 6 Stamps
            </span>
          </div>

          {/* Stitched Cream Passport Page */}
          <div className="flex-1 bg-amber-50 rounded-2xl border-2 border-dashed border-amber-300 p-4 sm:p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              {COUNTRIES.map((country) => (
                <PassportStamp
                  key={country.id}
                  country={country}
                  unlocked={unlockedIds.includes(country.id)}
                  justUnlocked={justUnlockedId === country.id}
                  showBmHint={showBmHint}
                  onListen={() =>
                    speakText(`${country.name}. ${country.nationality}.`)
                  }
                />
              ))}
            </div>
          </div>
        </section>

        {/* Right: Active Challenge OR Victory Podium */}
        <section className="lg:col-span-6 relative flex flex-col justify-between bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-7 shadow-sm">
          {(solvedCurrent || raceFinished) && (
            <CelebrationConfetti
              triggerKey={raceFinished ? 'race-win' : currentChallenge.id}
            />
          )}

          {raceFinished ? (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center text-center space-y-6 py-6"
            >
              <div className="w-24 h-24 rounded-3xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <Trophy className="w-12 h-12" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-extrabold uppercase tracking-wider text-amber-700">
                  All 6 Stamps Collected!
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900">
                  {winnerLabel}
                </h2>
                <p className="text-2xl text-slate-700 font-bold tabular-nums">
                  Team A: {teamAScore} pts · Team B: {teamBScore} pts
                </p>
                {showBmHint && (
                  <p className="text-base text-slate-500">
                    Semua 6 cop pasport telah berjaya dikumpul!
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <ListenButton
                  text={`${winnerLabel} Team A scored ${teamAScore} points and Team B scored ${teamBScore} points!`}
                  size="lg"
                />
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-xl cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>Play Again</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-5 flex-1 flex flex-col justify-between">
              {/* Clue Card */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm font-bold text-slate-500">
                  <span>
                    Challenge{' '}
                    <strong className="text-slate-800 tabular-nums">
                      {challengeIndex + 1} / {PASSPORT_CHALLENGES.length}
                    </strong>{' '}
                    ·{' '}
                    <span
                      className={
                        activeTeam === 'A' ? 'text-amber-700' : 'text-teal-700'
                      }
                    >
                      Team {activeTeam}&apos;s Turn
                    </span>
                  </span>
                  {showBmHint && (
                    <span>Giliran Kumpulan {activeTeam}</span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-5 bg-slate-50 border border-slate-200 rounded-2xl p-5">
                  <ClueVisual visual={currentChallenge.visual} size="md" />
                  <div className="flex-1 space-y-2.5 text-center sm:text-left">
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                      &ldquo;{currentChallenge.clueSentence}&rdquo;
                    </p>
                    {showBmHint && (
                      <p className="text-sm text-slate-500 font-medium">
                        &ldquo;{currentChallenge.bmClueSentence}&rdquo;
                      </p>
                    )}
                    <div className="pt-1">
                      <ListenButton
                        text={currentChallenge.clueSentence}
                        label="Listen"
                        size="md"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Country Grid OR Stamp Unlocked Celebration */}
              {!solvedCurrent ? (
                <div className="space-y-3">
                  <p className="font-display text-lg sm:text-xl font-extrabold text-slate-900">
                    Tap the matching{' '}
                    <span className="text-blue-700">Country</span> to win +1
                    point for{' '}
                    <span
                      className={
                        activeTeam === 'A' ? 'text-amber-700' : 'text-teal-700'
                      }
                    >
                      Team {activeTeam}
                    </span>
                    :
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {COUNTRIES.map((country) => {
                      const isAlreadyStamped = unlockedIds.includes(country.id);
                      const isWrong = wrongIds.includes(country.id);
                      const isShaking = shakingId === country.id;

                      return (
                        <button
                          key={country.id}
                          type="button"
                          disabled={isAlreadyStamped || isWrong}
                          onClick={() => handleSelectCountry(country.id)}
                          className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border-2 text-center transition-all cursor-pointer disabled:cursor-default ${
                            isShaking ? 'animate-shake' : ''
                          } ${
                            isAlreadyStamped || isWrong
                              ? 'bg-slate-100 border-slate-200 opacity-40'
                              : 'bg-white border-slate-200 hover:border-blue-500 hover:shadow-sm active:scale-97'
                          }`}
                        >
                          <CountryFlag
                            countryId={country.id}
                            className="w-16 h-10 mb-2"
                          />
                          <span className="font-display text-base sm:text-lg font-extrabold text-blue-700 leading-tight">
                            {country.name}
                          </span>
                          {showBmHint && (
                            <span className="text-xs text-slate-500 mt-0.5">
                              {country.bmName}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-base sm:text-lg">
                      <Sparkles className="w-5 h-5 text-emerald-600" />
                      <span>
                        Stamp Unlocked:{' '}
                        <span className="text-blue-700">
                          {COUNTRY_MAP[currentChallenge.countryId].name}
                        </span>
                      </span>
                    </div>
                    {awardedTeam && (
                      <span
                        className={`text-sm font-extrabold ${
                          awardedTeam === 'A'
                            ? 'text-amber-700'
                            : 'text-teal-700'
                        }`}
                      >
                        +1 Point to Team {awardedTeam}!
                      </span>
                    )}
                  </div>

                  <p className="font-display text-2xl font-bold text-slate-900 leading-snug">
                    <ColorCodedSentence segments={currentChallenge.celebration} />
                  </p>

                  {showBmHint && (
                    <p className="text-sm text-emerald-900/80 font-medium">
                      {currentChallenge.bmCelebration}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <ListenButton
                      text={currentChallenge.celebrationSpeech}
                      label="Listen"
                      size="md"
                    />
                    <button
                      type="button"
                      onClick={handleNext}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-extrabold text-xl cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                    >
                      <span>
                        {challengeIndex + 1 >= PASSPORT_CHALLENGES.length
                          ? 'Finish Race'
                          : 'Next Country'}
                      </span>
                      <ArrowRight className="w-6 h-6" />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
