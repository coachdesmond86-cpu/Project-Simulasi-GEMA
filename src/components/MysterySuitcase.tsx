import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  CheckCircle2,
  Headphones,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  COUNTRY_MAP,
  SUITCASE_CLUES,
  type CountryId,
} from '../data/worldData';
import { useFirebaseAuth } from '../context/AuthContext';
import {
  playCorrectSfx,
  playFanfareSfx,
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
} from './SharedUI';

interface MysterySuitcaseProps {
  showBmHint: boolean;
  sfxEnabled: boolean;
  onToggleSfx: () => void;
  onBackHome: () => void;
}

const CHOICE_STYLES = [
  { letter: 'A', bg: 'bg-sky-600', ring: 'hover:border-sky-500' },
  { letter: 'B', bg: 'bg-amber-600', ring: 'hover:border-amber-500' },
  { letter: 'C', bg: 'bg-teal-600', ring: 'hover:border-teal-500' },
];

function buildOptionsForClue(
  correctId: CountryId,
  distractors: [CountryId, CountryId],
  clueIndex: number
): CountryId[] {
  const arr: CountryId[] = [correctId, distractors[0], distractors[1]];
  const shift = clueIndex % 3;
  return [arr[shift], arr[(shift + 1) % 3], arr[(shift + 2) % 3]];
}

export const MysterySuitcase: React.FC<MysterySuitcaseProps> = ({
  showBmHint,
  sfxEnabled,
  onToggleSfx,
  onBackHome,
}) => {
  const { customClues, classroomSettings, recordGameResult } = useFirebaseAuth();
  const allClues = useMemo(
    () => [...SUITCASE_CLUES, ...customClues],
    [customClues]
  );

  const [clueIndex, setClueIndex] = useState(0);
  const [wrongIds, setWrongIds] = useState<CountryId[]>([]);
  const [shakingId, setShakingId] = useState<CountryId | null>(null);
  const [solved, setSolved] = useState(false);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [autoRead, setAutoRead] = useState(classroomSettings.defaultAutoRead);

  const currentClue = allClues[clueIndex] || allClues[0];
  const options = useMemo(
    () =>
      buildOptionsForClue(
        currentClue.countryId,
        currentClue.distractorIds,
        clueIndex
      ),
    [currentClue, clueIndex]
  );

  useEffect(() => {
    if (!autoRead || completed || solved) return;
    const timer = setTimeout(() => {
      speakText(`${currentClue.prompt} Where is it from?`);
    }, 250);
    return () => clearTimeout(timer);
  }, [clueIndex, autoRead, completed, solved, currentClue.prompt]);

  const handleChooseCountry = (chosenId: CountryId) => {
    if (solved || wrongIds.includes(chosenId)) return;

    if (chosenId === currentClue.countryId) {
      setSolved(true);
      if (wrongIds.length === 0) {
        setFirstTryCount((prev) => prev + 1);
      }
      playCorrectSfx(sfxEnabled);
      setTimeout(() => {
        speakText(currentClue.celebrationSpeech);
      }, 320);
    } else {
      setWrongIds((prev) => [...prev, chosenId]);
      setShakingId(chosenId);
      playWrongSfx(sfxEnabled);
      speakText('Try again!');
      setTimeout(() => setShakingId(null), 400);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (clueIndex + 1 >= allClues.length) {
      setCompleted(true);
      playFanfareSfx(sfxEnabled);
      speakText('Amazing job! You solved all mystery suitcase clues!');
      const stamps = Array.from(new Set(allClues.map((c) => c.countryId)));
      recordGameResult({
        mode: 'suitcase',
        score: firstTryCount,
        maxScore: allClues.length,
        stamps,
      }).catch((err) => console.error(err));
    } else {
      setClueIndex((prev) => prev + 1);
      setWrongIds([]);
      setSolved(false);
    }
  };

  const handleRestart = () => {
    stopSpeaking();
    setClueIndex(0);
    setWrongIds([]);
    setSolved(false);
    setFirstTryCount(0);
    setCompleted(false);
  };

  if (completed) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-10">
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative bg-white border-2 border-emerald-300 rounded-3xl p-8 sm:p-12 text-center shadow-sm space-y-6"
        >
          <CelebrationConfetti triggerKey="suitcase-finish" />
          <div className="w-24 h-24 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Trophy className="w-12 h-12" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900">
              Suitcase Complete!
            </h1>
            <p className="text-2xl text-slate-700 font-semibold">
              First-try answers:{' '}
              <span className="font-display font-extrabold text-emerald-700 tabular-nums">
                {firstTryCount} / {allClues.length}
              </span>
            </p>
            {showBmHint && (
              <p className="text-base text-slate-500">
                Tahniah! Semua 12 petunjuk beg misteri telah berjaya diselesaikan.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <ListenButton
              text={`Amazing job! Your class got ${firstTryCount} out of ${allClues.length} on the first try!`}
              size="lg"
            />
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display font-bold text-xl cursor-pointer transition-transform active:scale-95"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Play Again</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onBackHome();
              }}
              className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-display font-bold text-xl cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Home</span>
            </button>
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-5 sm:py-7 space-y-5">
      {/* Mode Sub-Toolbar */}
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
              Mystery Suitcase
            </h1>
            <p className="text-sm font-semibold text-slate-500">
              Clue{' '}
              <span className="font-bold text-slate-800 tabular-nums">
                {clueIndex + 1} / {allClues.length}
              </span>{' '}
              · {currentClue.category}
              {showBmHint ? ` (${currentClue.bmCategory})` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-bold text-slate-600 tabular-nums mr-1">
            Score: <strong className="text-emerald-700">{firstTryCount}</strong>
          </span>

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
            aria-label={
              sfxEnabled ? 'Mute sound effects' : 'Enable sound effects'
            }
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
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Gliding Airplane Progress Bar */}
      <AirplaneProgressBar
        current={clueIndex + 1}
        total={allClues.length}
        accent="sky"
      />

      {/* Main Projector Layout: Clue Visual Top/Left + Smartboard A/B/C Choices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        {/* Visual Clue Card */}
        <section className="lg:col-span-6 bg-white border-2 border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col items-center justify-between text-center space-y-5">
          <div className="w-full flex items-center justify-between text-sm font-bold text-slate-500">
            <span>Look &amp; Listen</span>
            {showBmHint && <span>Lihat &amp; Dengar</span>}
          </div>

          <motion.div
            key={currentClue.id}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25 }}
          >
            <ClueVisual visual={currentClue.visual} size="lg" />
          </motion.div>

          <div className="space-y-2.5 max-w-xl">
            <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              &ldquo;{currentClue.prompt}&rdquo;
            </p>
            {showBmHint && (
              <p className="text-base sm:text-lg text-slate-500 font-medium">
                &ldquo;{currentClue.bmPrompt}&rdquo;
              </p>
            )}
          </div>

          <ListenButton
            text={`${currentClue.prompt} Where is it from?`}
            label="Listen to Clue"
            size="lg"
          />
        </section>

        {/* Right: Quiz-Show A / B / C Choices + Celebratory Reveal */}
        <section className="lg:col-span-6 relative flex flex-col justify-between gap-4">
          {solved && <CelebrationConfetti triggerKey={currentClue.id} />}

          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
              Tap A, B, or C — Which{' '}
              <span className="text-blue-700">Country</span>?
            </h2>
            {showBmHint && (
              <p className="text-sm sm:text-base text-slate-500">
                Tekan A, B, atau C — Dari{' '}
                <span className="text-blue-700 font-semibold">negara</span>{' '}
                manakah ini?
              </p>
            )}
          </div>

          {/* 3 Quiz-Show Country Cards */}
          <div className="space-y-3.5 flex-1 flex flex-col justify-center">
            {options.map((countryId, idx) => {
              const country = COUNTRY_MAP[countryId];
              const choice = CHOICE_STYLES[idx];
              const isWrong = wrongIds.includes(countryId);
              const isCorrect = solved && countryId === currentClue.countryId;
              const isShaking = shakingId === countryId;

              return (
                <div
                  key={countryId}
                  className={`flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border-2 transition-all ${
                    isShaking ? 'animate-shake' : ''
                  } ${
                    isCorrect
                      ? 'bg-emerald-50 border-emerald-500 shadow-md scale-[1.01]'
                      : isWrong
                      ? 'bg-slate-100 border-slate-200 opacity-45'
                      : `bg-white border-slate-200 ${choice.ring} hover:shadow-sm`
                  }`}
                >
                  <button
                    type="button"
                    disabled={solved || isWrong}
                    onClick={() => handleChooseCountry(countryId)}
                    className="flex-1 flex items-center gap-4 text-left cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-blue-600 rounded-xl"
                  >
                    {/* Quiz Show Letter Tile */}
                    <span
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl ${
                        isCorrect ? 'bg-emerald-600' : choice.bg
                      } text-white font-display text-2xl sm:text-3xl font-extrabold flex items-center justify-center shrink-0 shadow-xs`}
                    >
                      {choice.letter}
                    </span>

                    <CountryFlag
                      countryId={countryId}
                      className="w-20 h-12 sm:w-24 sm:h-14"
                    />

                    <div className="min-w-0">
                      <span className="block font-display text-2xl sm:text-3xl font-extrabold text-blue-700 leading-tight truncate">
                        {country.name}
                      </span>
                      {showBmHint && (
                        <span className="block text-sm font-medium text-slate-500">
                          {country.bmName}
                        </span>
                      )}
                      {isWrong && (
                        <span className="block text-xs font-bold text-slate-500 mt-0.5">
                          Try another choice!
                        </span>
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => speakText(country.name)}
                    aria-label={`Hear country name ${country.name}`}
                    className="p-3.5 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-800 cursor-pointer shrink-0 transition-transform active:scale-95"
                    title={`Listen: ${country.name}`}
                  >
                    <Volume2 className="w-6 h-6" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Celebratory Reveal Card */}
          {solved && (
            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
              className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm"
            >
              <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-base sm:text-lg">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                <span>
                  Awesome! ({currentClue.itemName}
                  {showBmHint ? ` · ${currentClue.bmItemName}` : ''})
                </span>
              </div>

              <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
                <ColorCodedSentence segments={currentClue.celebration} />
              </p>

              {showBmHint && (
                <p className="text-base text-emerald-900/80 font-medium">
                  {currentClue.bmCelebration}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <ListenButton
                  text={currentClue.celebrationSpeech}
                  label="Listen"
                  size="md"
                />
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-extrabold text-xl cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                >
                  <span>
                    {clueIndex + 1 >= allClues.length
                      ? 'See Final Score'
                      : 'Next Clue'}
                  </span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          )}
        </section>
      </div>
    </main>
  );
};
