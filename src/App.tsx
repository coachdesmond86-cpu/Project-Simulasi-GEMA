import { useEffect, useState } from 'react';
import { AlertCircle, Globe, Languages, Loader2, X } from 'lucide-react';
import { useFirebaseAuth } from './context/AuthContext';
import { AdminDashboard } from './components/AdminDashboard';
import { HomeMenu, type GameMode } from './components/HomeMenu';
import { LoginScreen } from './components/LoginScreen';
import { MysterySuitcase } from './components/MysterySuitcase';
import { PassportStampRace } from './components/PassportStampRace';
import { clearTtsError, stopSpeaking, subscribeTtsError } from './utils/audio';

export default function App() {
  const { authReady, user, isAdmin, classroomSettings } = useFirebaseAuth();
  const [mode, setMode] = useState<GameMode>('home');
  const [hasInitializedRoleView, setHasInitializedRoleView] = useState(false);
  const [showBmHint, setShowBmHint] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [ttsError, setTtsError] = useState<string | null>(null);

  useEffect(() => {
    return subscribeTtsError(setTtsError);
  }, []);

  useEffect(() => {
    setShowBmHint(classroomSettings.defaultBmHint);
  }, [classroomSettings.defaultBmHint]);

  // Route Admin directly to Admin Console and Student to Student Home on login
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setHasInitializedRoleView(false);
      setMode('home');
      return;
    }
    if (!hasInitializedRoleView) {
      setMode(isAdmin ? 'admin' : 'home');
      setHasInitializedRoleView(true);
    }
  }, [authReady, user, isAdmin, hasInitializedRoleView]);

  const handleNavigate = (nextMode: GameMode) => {
    stopSpeaking();
    if (nextMode === 'admin' && !isAdmin) {
      setMode('home');
      return;
    }
    setMode(nextMode);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-600">
        <Loader2 className="w-8 h-8 animate-spin text-sky-600" />
        <p className="font-display font-bold text-lg">
          Loading classroom...
        </p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => handleNavigate(isAdmin ? 'admin' : 'home')}
            className="inline-flex items-center gap-2.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="w-6 h-6 text-sky-600" />
            <span>Around the World</span>
          </button>

          {/* Zone 2: Concise Single-Line Mode Links */}
          <nav
            aria-label="Game Modes"
            className="hidden md:flex items-center gap-7 text-base font-semibold text-slate-600"
          >
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                  mode === 'admin'
                    ? 'text-emerald-700 border-emerald-600'
                    : 'border-transparent hover:text-emerald-700'
                }`}
              >
                Admin Console
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                mode === 'home'
                  ? 'text-slate-900 border-sky-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              {isAdmin ? 'Student View' : 'Home'}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('suitcase')}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                mode === 'suitcase'
                  ? 'text-slate-900 border-sky-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Mystery Suitcase
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('passport')}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                mode === 'passport'
                  ? 'text-slate-900 border-amber-600'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              Passport Race
            </button>
          </nav>

          {/* Zone 3: Teacher Bilingual Scaffold Toggle */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setShowBmHint((prev) => !prev)}
              aria-pressed={showBmHint}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                showBmHint
                  ? 'bg-sky-600 hover:bg-sky-700 text-white border-sky-600'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
              }`}
            >
              <Languages className="w-4 h-4" />
              <span>Show BM Hint: {showBmHint ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </header>

      {ttsError && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-sm text-amber-900"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Voice-over issue: {ttsError}</span>
            </div>
            <button
              type="button"
              onClick={clearTtsError}
              aria-label="Dismiss voice-over alert"
              className="p-1 rounded-lg hover:bg-amber-100 text-amber-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Active View */}
      <div className="flex-1">
        {mode === 'admin' && isAdmin && (
          <AdminDashboard
            onOpenStudentGame={() => handleNavigate('home')}
            onSettingsUpdated={(bmHint) => setShowBmHint(bmHint)}
          />
        )}
        {mode === 'home' && (
          <HomeMenu showBmHint={showBmHint} onSelectMode={handleNavigate} />
        )}
        {mode === 'suitcase' && (
          <MysterySuitcase
            showBmHint={showBmHint}
            sfxEnabled={sfxEnabled}
            onToggleSfx={() => setSfxEnabled((s) => !s)}
            onBackHome={() => handleNavigate('home')}
          />
        )}
        {mode === 'passport' && (
          <PassportStampRace
            showBmHint={showBmHint}
            sfxEnabled={sfxEnabled}
            onToggleSfx={() => setSfxEnabled((s) => !s)}
            onBackHome={() => handleNavigate('home')}
          />
        )}
      </div>
    </div>
  );
}
