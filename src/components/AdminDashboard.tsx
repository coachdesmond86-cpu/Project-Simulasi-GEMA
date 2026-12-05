import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw,
  Trash2,
  RotateCcw,
  Save,
  PlusCircle,
  Users,
  Settings,
  ShieldCheck,
  Download,
  Gamepad2,
  LogOut,
  FileSpreadsheet,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  useFirebaseAuth,
  type UserProfile,
} from '../context/AuthContext';
import {
  COUNTRIES,
  type CountryId,
  type VisualKey,
} from '../data/worldData';
import { CountryFlag } from './CountryFlag';

interface AdminUserRow extends UserProfile {
  email?: string;
  updatedAtLabel?: string;
}

interface GameResultRecord {
  id: string;
  uid: string;
  studentName: string;
  mode: 'suitcase' | 'passport';
  score: number;
  maxScore: number;
  stamps: CountryId[];
  createdAtLabel: string;
}

interface AdminDashboardProps {
  onOpenStudentGame: () => void;
  onSettingsUpdated: (bmHint: boolean) => void;
}

const VISUAL_OPTIONS: { value: VisualKey; label: string }[] = [
  { value: 'nasi-lemak', label: 'Nasi Lemak' },
  { value: 'twin-towers', label: 'Twin Towers' },
  { value: 'sushi-chopsticks', label: 'Sushi & Chopsticks' },
  { value: 'mount-fuji', label: 'Mount Fuji' },
  { value: 'fish-chips', label: 'Fish & Chips' },
  { value: 'big-ben', label: 'Big Ben & Red Bus' },
  { value: 'pizza', label: 'Cheesy Pizza' },
  { value: 'leaning-tower', label: 'Leaning Tower of Pisa' },
  { value: 'pyramids', label: 'Pyramids' },
  { value: 'camel-sphinx', label: 'Camel & Desert' },
  { value: 'kangaroo', label: 'Kangaroo' },
  { value: 'opera-house', label: 'Sydney Opera House' },
];

function formatTimestamp(ts: unknown): string {
  if (ts && typeof (ts as { toDate?: () => Date }).toDate === 'function') {
    return (ts as { toDate: () => Date })
      .toDate()
      .toLocaleString('en-MY', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
  }
  return 'Just now';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onOpenStudentGame,
  onSettingsUpdated,
}) => {
  const {
    user,
    isAdmin,
    classroomSettings,
    customClueDocs,
    refreshClassroomData,
    signOutUser,
  } = useFirebaseAuth();

  const [activeTab, setActiveTab] = useState<'students' | 'results' | 'settings'>(
    'students'
  );
  const [students, setStudents] = useState<AdminUserRow[]>([]);
  const [results, setResults] = useState<GameResultRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Settings form state
  const [defaultBmHint, setDefaultBmHint] = useState(
    classroomSettings.defaultBmHint
  );
  const [defaultAutoRead, setDefaultAutoRead] = useState(
    classroomSettings.defaultAutoRead
  );
  const [welcomeNote, setWelcomeNote] = useState(classroomSettings.welcomeNote);
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // New custom clue state
  const [countryId, setCountryId] = useState<CountryId>('malaysia');
  const [category, setCategory] = useState<'Food' | 'Landmark' | 'Culture'>('Food');
  const [visual, setVisual] = useState<VisualKey>('nasi-lemak');
  const [itemName, setItemName] = useState('');
  const [promptText, setPromptText] = useState('');
  const [bmPromptText, setBmPromptText] = useState('');
  const [addingClue, setAddingClue] = useState(false);

  const fetchAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const usersQuery = query(
        collection(db, 'users'),
        orderBy('totalPoints', 'desc'),
        limit(50)
      );
      const usersSnap = await getDocs(usersQuery);

      const loadedUsers: AdminUserRow[] = await Promise.all(
        usersSnap.docs.map(async (docSnap) => {
          const d = docSnap.data();
          const uid = String(d.uid || docSnap.id);
          let email = '';
          try {
            const privateSnap = await getDoc(
              doc(db, 'users', uid, 'private', 'account')
            );
            if (privateSnap.exists()) {
              email = String(privateSnap.data().email || '');
            }
          } catch {
            email = '';
          }

          return {
            uid,
            email,
            displayName: String(d.displayName || 'Student'),
            photoUrl: typeof d.photoUrl === 'string' ? d.photoUrl : '',
            role: d.role === 'admin' ? 'admin' : 'student',
            suitcaseBestScore: Number(d.suitcaseBestScore || 0),
            stampsUnlocked: Array.isArray(d.stampsUnlocked)
              ? (d.stampsUnlocked as CountryId[])
              : [],
            gamesPlayed: Number(d.gamesPlayed || 0),
            totalPoints: Number(d.totalPoints || 0),
            updatedAtLabel: formatTimestamp(d.updatedAt),
          };
        })
      );
      setStudents(loadedUsers);

      const resultsQuery = query(
        collection(db, 'gameResults'),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const resultsSnap = await getDocs(resultsQuery);
      const loadedResults: GameResultRecord[] = resultsSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          uid: String(d.uid || ''),
          studentName: String(d.studentName || 'Student'),
          mode: d.mode === 'passport' ? 'passport' : 'suitcase',
          score: Number(d.score || 0),
          maxScore: Number(d.maxScore || 6),
          stamps: Array.isArray(d.stamps) ? (d.stamps as CountryId[]) : [],
          createdAtLabel: formatTimestamp(d.createdAt),
        };
      });
      setResults(loadedResults);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  useEffect(() => {
    setDefaultBmHint(classroomSettings.defaultBmHint);
    setDefaultAutoRead(classroomSettings.defaultAutoRead);
    setWelcomeNote(classroomSettings.welcomeNote);
  }, [classroomSettings]);

  if (!isAdmin || !user) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-12 text-center">
        <p className="text-lg font-semibold text-slate-700">
          Admin access is restricted to the verified teacher account.
        </p>
      </main>
    );
  }

  const handleResetStudentProgress = async (targetUid: string) => {
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        suitcaseBestScore: 0,
        stampsUnlocked: [],
        gamesPlayed: 0,
        totalPoints: 0,
        updatedAt: serverTimestamp(),
      });
      setStudents((prev) =>
        prev.map((s) =>
          s.uid === targetUid
            ? {
                ...s,
                suitcaseBestScore: 0,
                stampsUnlocked: [],
                gamesPlayed: 0,
                totalPoints: 0,
              }
            : s
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const handleDeleteResult = async (resultId: string) => {
    try {
      await deleteDoc(doc(db, 'gameResults', resultId));
      setResults((prev) => prev.filter((r) => r.id !== resultId));
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `gameResults/${resultId}`
      );
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSaveFeedback(null);
    try {
      const cleanNote = welcomeNote.trim().slice(0, 160);
      await setDoc(doc(db, 'settings', 'classroom'), {
        defaultBmHint,
        defaultAutoRead,
        welcomeNote: cleanNote,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
      await refreshClassroomData();
      onSettingsUpdated(defaultBmHint);
      setSaveFeedback('Classroom settings saved!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/classroom');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddClue = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanItem = itemName.trim().slice(0, 60);
    const cleanPrompt = promptText.trim().slice(0, 180);
    const cleanBm = bmPromptText.trim().slice(0, 200);
    if (cleanItem.length < 1 || cleanPrompt.length < 5) return;

    setAddingClue(true);
    try {
      const clueId = `clue_${Date.now()}`;
      await setDoc(doc(db, 'customClues', clueId), {
        countryId,
        category,
        visual,
        itemName: cleanItem,
        prompt: cleanPrompt,
        bmPrompt: cleanBm,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setItemName('');
      setPromptText('');
      setBmPromptText('');
      await refreshClassroomData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'customClues');
    } finally {
      setAddingClue(false);
    }
  };

  const handleDeleteClue = async (clueId: string) => {
    try {
      await deleteDoc(doc(db, 'customClues', clueId));
      await refreshClassroomData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `customClues/${clueId}`);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'Name',
      'Email',
      'Role',
      'Stamps Count',
      'Stamps',
      'Suitcase Best Score',
      'Total Points',
      'Games Played',
      'Last Active',
    ];
    const rows = students.map((s) => [
      `"${s.displayName.replace(/"/g, '""')}"`,
      `"${(s.email || '').replace(/"/g, '""')}"`,
      s.role,
      String(s.stampsUnlocked.length),
      `"${s.stampsUnlocked.join(', ')}"`,
      String(s.suitcaseBestScore),
      String(s.totalPoints),
      String(s.gamesPlayed),
      `"${s.updatedAtLabel || ''}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'around-the-world-class-progress.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const studentAccounts = students.filter((s) => s.role === 'student');
  const totalGames = results.length;

  return (
    <main className="max-w-7xl mx-auto px-6 py-6 sm:py-8 space-y-6">
      {/* Dedicated Admin Header Card (Clearly Distinct from Student Portal) */}
      <section className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-sm flex flex-wrap items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
            <ShieldCheck className="w-5 h-5" />
            <span>Teacher Admin Console · Full Database Access</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            Paparan Admin &amp; Data Kelas
          </h1>
          <p className="text-sm text-slate-300">
            Admin: {user.email} · UID: {user.uid}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpenStudentGame}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-display font-bold text-base cursor-pointer whitespace-nowrap"
          >
            <Gamepad2 className="w-5 h-5" />
            <span>Open Classroom Game</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      {/* Summary KPI Row */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Registered Students</p>
          <p className="font-display text-3xl font-extrabold text-slate-900 tabular-nums mt-1">
            {studentAccounts.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Total Users</p>
          <p className="font-display text-3xl font-extrabold text-sky-700 tabular-nums mt-1">
            {students.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Submitted Sessions</p>
          <p className="font-display text-3xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {totalGames}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
          <p className="text-xs font-bold text-slate-500">Custom Teacher Clues</p>
          <p className="font-display text-3xl font-extrabold text-amber-700 tabular-nums mt-1">
            {customClueDocs.length}
          </p>
        </div>
      </section>

      {/* Admin Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('students')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer whitespace-nowrap ${
              activeTab === 'students'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>All Users &amp; Accounts ({students.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('results')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer whitespace-nowrap ${
              activeTab === 'results'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Submitted Game Records ({results.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm cursor-pointer whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Classroom Settings &amp; Clues</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            fetchAdminData();
            refreshClassroomData();
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh All Data</span>
        </button>
      </div>

      {/* Tab 1: All Registered Users + Emails + Progress */}
      {activeTab === 'students' && (
        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              All Users &amp; Student Progress
            </h2>
            <p className="text-xs text-slate-500">
              Includes Google account email, stamps earned, and best scores
            </p>
          </div>

          {students.length === 0 ? (
            <p className="text-slate-500 text-sm py-8 text-center">
              No users have signed in yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-3 pr-3">Student / User</th>
                    <th className="py-3 px-2">Google Email &amp; UID</th>
                    <th className="py-3 px-2">Stamps</th>
                    <th className="py-3 px-2">Suitcase Best</th>
                    <th className="py-3 px-2">Total Pts</th>
                    <th className="py-3 px-2">Games</th>
                    <th className="py-3 px-2">Last Active</th>
                    <th className="py-3 pl-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {students.map((student) => (
                    <tr key={student.uid} className="hover:bg-slate-50">
                      <td className="py-3 pr-3">
                        <div className="font-bold text-slate-900">
                          {student.displayName}
                        </div>
                        <div className="text-xs font-semibold text-slate-500">
                          {student.role === 'admin' ? 'Admin (Teacher)' : 'Student'}
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="text-xs font-semibold text-slate-800">
                          {student.email || '—'}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {student.uid}
                        </div>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-amber-700 tabular-nums mr-1">
                            {student.stampsUnlocked.length}/6
                          </span>
                          {student.stampsUnlocked.slice(0, 6).map((cid) => (
                            <CountryFlag
                              key={cid}
                              countryId={cid}
                              className="w-5 h-3.5"
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-2 font-bold text-sky-700 tabular-nums">
                        {student.suitcaseBestScore}
                      </td>
                      <td className="py-3 px-2 font-bold text-emerald-700 tabular-nums">
                        {student.totalPoints}
                      </td>
                      <td className="py-3 px-2 font-semibold text-slate-700 tabular-nums">
                        {student.gamesPlayed}
                      </td>
                      <td className="py-3 px-2 text-xs text-slate-500 whitespace-nowrap">
                        {student.updatedAtLabel}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleResetStudentProgress(student.uid)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 2: All Submitted Game Results */}
      {activeTab === 'results' && (
        <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              All Submitted Game Records
            </h2>
            <p className="text-xs text-slate-500">
              Latest 50 completed Mystery Suitcase &amp; Passport Race sessions
            </p>
          </div>

          {results.length === 0 ? (
            <p className="text-slate-500 text-sm py-8 text-center">
              No completed game sessions submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-3 pr-3">Student</th>
                    <th className="py-3 px-2">Game Mode</th>
                    <th className="py-3 px-2">Score</th>
                    <th className="py-3 px-2">Country Stamps Earned</th>
                    <th className="py-3 px-2">Submitted At</th>
                    <th className="py-3 pl-2 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {results.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3 font-bold text-slate-900">
                        {res.studentName}
                      </td>
                      <td className="py-3 px-2 font-semibold text-slate-700">
                        {res.mode === 'suitcase'
                          ? 'Mystery Suitcase'
                          : 'Passport Stamp Race'}
                      </td>
                      <td className="py-3 px-2 font-extrabold text-emerald-700 tabular-nums">
                        {res.score} / {res.maxScore}
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-1.5">
                          {res.stamps.map((cid) => (
                            <CountryFlag
                              key={cid}
                              countryId={cid}
                              className="w-6 h-4"
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-xs text-slate-500 whitespace-nowrap">
                        {res.createdAtLabel}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteResult(res.id)}
                          aria-label="Delete session result"
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Classroom Settings & Custom Clues */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Classroom Settings */}
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
            <h2 className="font-display text-xl font-extrabold text-slate-900">
              Classroom Defaults
            </h2>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 cursor-pointer">
                <div>
                  <span className="block font-bold text-slate-900 text-sm">
                    Default BM Hint ON
                  </span>
                  <span className="block text-xs text-slate-500">
                    Show Bahasa Melayu hints when students open the app
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={defaultBmHint}
                  onChange={(e) => setDefaultBmHint(e.target.checked)}
                  className="w-5 h-5 accent-sky-600"
                />
              </label>

              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 cursor-pointer">
                <div>
                  <span className="block font-bold text-slate-900 text-sm">
                    Default Auto-Read ON
                  </span>
                  <span className="block text-xs text-slate-500">
                    Read new clues aloud automatically at 0.85x speed
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={defaultAutoRead}
                  onChange={(e) => setDefaultAutoRead(e.target.checked)}
                  className="w-5 h-5 accent-sky-600"
                />
              </label>

              <div className="space-y-1.5">
                <label
                  htmlFor="welcomeNote"
                  className="block font-bold text-slate-800 text-sm"
                >
                  Teacher Welcome Note (Shown on Student Home)
                </label>
                <input
                  id="welcomeNote"
                  type="text"
                  maxLength={160}
                  value={welcomeNote}
                  onChange={(e) => setWelcomeNote(e.target.value)}
                  placeholder="e.g. Good morning Form 1 Arif! Let's learn 6 countries today."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-2 focus:outline-sky-600"
                />
              </div>

              {saveFeedback && (
                <p className="text-sm font-bold text-emerald-700">
                  {saveFeedback}
                </p>
              )}

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-bold text-base cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </form>
          </section>

          {/* Extra Custom Clues */}
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
            <div>
              <h2 className="font-display text-xl font-extrabold text-slate-900">
                Extra Teacher Clues (Mystery Suitcase)
              </h2>
              <p className="text-xs text-slate-500">
                Add extra clues that automatically appear in Mystery Suitcase.
              </p>
            </div>

            <form
              onSubmit={handleAddClue}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Target Country
                </label>
                <select
                  value={countryId}
                  onChange={(e) => setCountryId(e.target.value as CountryId)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.nationality})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Visual Illustration
                </label>
                <select
                  value={visual}
                  onChange={(e) => setVisual(e.target.value as VisualKey)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {VISUAL_OPTIONS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as 'Food' | 'Landmark' | 'Culture')
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="Food">Food</option>
                  <option value="Landmark">Landmark</option>
                  <option value="Culture">Culture</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Teh Tarik"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Simple English Clue (5–180 chars)
                </label>
                <input
                  type="text"
                  required
                  minLength={5}
                  maxLength={180}
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="e.g. People drink sweet pulled milk tea here."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  Bahasa Melayu Hint (Optional)
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={bmPromptText}
                  onChange={(e) => setBmPromptText(e.target.value)}
                  placeholder="e.g. Orang minum teh tarik manis di sini."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={addingClue}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-sm cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{addingClue ? 'Adding...' : 'Add Extra Clue'}</span>
                </button>
              </div>
            </form>

            {customClueDocs.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Saved Extra Clues ({customClueDocs.length})
                </p>
                {customClueDocs.map((clue) => (
                  <div
                    key={clue.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm"
                  >
                    <div>
                      <span className="font-bold text-blue-700">
                        {clue.countryId.toUpperCase()}
                      </span>{' '}
                      · <span className="font-bold">{clue.itemName}</span>
                      <p className="text-xs text-slate-600">{clue.prompt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteClue(clue.id)}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete clue"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
};
