import React from 'react';
import { Globe, LogIn, ShieldCheck } from 'lucide-react';
import { COUNTRIES } from '../data/worldData';
import { useFirebaseAuth } from '../context/AuthContext';
import { CountryFlag } from './CountryFlag';
import { ListenButton } from './SharedUI';

export const LoginScreen: React.FC = () => {
  const { signInWithGoogle, signingIn, authError } = useFirebaseAuth();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full bg-white border-2 border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm text-center space-y-7">
        <div className="space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
            <Globe className="w-9 h-9" />
          </div>
          <p className="text-sm font-bold text-slate-500">
            Form 1 ESL Classroom Game
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight">
            Around the World
          </h1>
          <p className="text-lg text-slate-600 font-medium">
            Sign in with your Google Account to play, collect stamps, and save
            your progress.
          </p>
          <p className="text-sm text-slate-500">
            Log masuk menggunakan Akaun Google anda untuk bermain, kumpul cop
            pasport, dan simpan markah.
          </p>
        </div>

        {/* 6 Flags Preview Strip */}
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          {COUNTRIES.map((c) => (
            <CountryFlag key={c.id} countryId={c.id} className="w-14 h-9" />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={signingIn}
            onClick={signInWithGoogle}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-display font-extrabold text-xl cursor-pointer transition-transform active:scale-97 shadow-sm"
          >
            <LogIn className="w-6 h-6" />
            <span>
              {signingIn ? 'Signing in...' : 'Sign in with Google'}
            </span>
          </button>

          <ListenButton
            text="Welcome to Around the World! Press Sign in with Google to start playing."
            label="Listen"
            size="md"
          />
        </div>

        {authError && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium"
          >
            {authError}
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 flex items-center justify-center gap-2 text-xs font-medium text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Students sign in as Players · Teacher Admin access is verified via
            Google Sign-In
          </span>
        </div>
      </div>
    </div>
  );
};
