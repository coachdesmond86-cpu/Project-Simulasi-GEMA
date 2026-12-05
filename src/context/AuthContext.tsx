import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { COUNTRIES, COUNTRY_MAP, type CountryId, type SuitcaseClue, type VisualKey } from '../data/worldData';

const BOOTSTRAP_ADMIN_EMAIL = 'coachdesmond86@gmail.com';
const BOOTSTRAP_ADMIN_UID = 'axp1B4BIaze5RffC04SUGcn2pVt2';
const VALID_COUNTRY_IDS: CountryId[] = [
  'malaysia',
  'japan',
  'uk',
  'italy',
  'egypt',
  'australia',
];

export interface UserProfile {
  uid: string;
  displayName: string;
  photoUrl?: string;
  role: 'student' | 'admin';
  suitcaseBestScore: number;
  stampsUnlocked: CountryId[];
  gamesPlayed: number;
  totalPoints: number;
}

export interface ClassroomSettings {
  defaultBmHint: boolean;
  defaultAutoRead: boolean;
  welcomeNote: string;
}

export interface CustomClueDoc {
  id: string;
  countryId: CountryId;
  category: 'Food' | 'Landmark' | 'Culture';
  visual: VisualKey;
  itemName: string;
  prompt: string;
  bmPrompt: string;
  createdBy: string;
}

export interface StudentGameSummary {
  id: string;
  mode: 'suitcase' | 'passport';
  score: number;
  maxScore: number;
  stamps: CountryId[];
  createdAtMs: number;
}

interface AuthContextValue {
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authError: string | null;
  signingIn: boolean;
  classroomSettings: ClassroomSettings;
  customClues: SuitcaseClue[];
  customClueDocs: CustomClueDoc[];
  myResults: StudentGameSummary[];
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  recordGameResult: (params: {
    mode: 'suitcase' | 'passport';
    score: number;
    maxScore: number;
    stamps: CountryId[];
  }) => Promise<void>;
  refreshClassroomData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function sanitizeDisplayName(user: User): string {
  const raw = (user.displayName || user.email?.split('@')[0] || 'Student').trim();
  return raw.slice(0, 80) || 'Student';
}

function sanitizePhotoUrl(user: User): string {
  const raw = (user.photoURL || '').trim();
  if (!raw.startsWith('https://')) return '';
  return raw.slice(0, 500);
}

function sanitizeStamps(stamps: CountryId[]): CountryId[] {
  const unique = Array.from(new Set(stamps)).filter((id) =>
    VALID_COUNTRY_IDS.includes(id)
  );
  return unique.slice(0, 6);
}

function toSuitcaseClue(docData: CustomClueDoc): SuitcaseClue {
  const target = COUNTRY_MAP[docData.countryId];
  const others = COUNTRIES.filter((c) => c.id !== docData.countryId).slice(0, 2);
  return {
    id: `custom-${docData.id}`,
    countryId: docData.countryId,
    category: docData.category,
    bmCategory:
      docData.category === 'Food'
        ? 'Makanan'
        : docData.category === 'Landmark'
        ? 'Mercu Tanda'
        : 'Budaya',
    visual: docData.visual,
    itemName: docData.itemName,
    bmItemName: docData.itemName,
    prompt: docData.prompt,
    bmPrompt: docData.bmPrompt,
    celebration: [
      { text: `${docData.itemName} is from ` },
      { text: target.name, kind: 'country' },
      { text: '! It is ' },
      { text: target.nationality, kind: 'nationality' },
      { text: '.' },
    ],
    celebrationSpeech: `${docData.itemName} is from ${target.name}! It is ${target.nationality}.`,
    bmCelebration: `${docData.itemName} berasal dari ${target.bmName}!`,
    distractorIds: [others[0].id, others[1].id],
  };
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [classroomSettings, setClassroomSettings] = useState<ClassroomSettings>({
    defaultBmHint: true,
    defaultAutoRead: true,
    welcomeNote: '',
  });
  const [customClueDocs, setCustomClueDocs] = useState<CustomClueDoc[]>([]);
  const [myResults, setMyResults] = useState<StudentGameSummary[]>([]);

  const loadClassroomData = useCallback(async () => {
    try {
      const settingsSnap = await getDoc(doc(db, 'settings', 'classroom'));
      if (settingsSnap.exists()) {
        const d = settingsSnap.data();
        setClassroomSettings({
          defaultBmHint: Boolean(d.defaultBmHint ?? true),
          defaultAutoRead: Boolean(d.defaultAutoRead ?? true),
          welcomeNote: typeof d.welcomeNote === 'string' ? d.welcomeNote : '',
        });
      }
    } catch {
      // Settings doc may not exist yet before admin configures it
    }

    try {
      const cluesQuery = query(
        collection(db, 'customClues'),
        where('countryId', 'in', VALID_COUNTRY_IDS),
        limit(30)
      );
      const cluesSnap = await getDocs(cluesQuery);
      const loaded: CustomClueDoc[] = cluesSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          countryId: d.countryId as CountryId,
          category: d.category as 'Food' | 'Landmark' | 'Culture',
          visual: d.visual as VisualKey,
          itemName: String(d.itemName || ''),
          prompt: String(d.prompt || ''),
          bmPrompt: String(d.bmPrompt || ''),
          createdBy: String(d.createdBy || ''),
        };
      });
      setCustomClueDocs(loaded);
    } catch {
      // Custom clues optional
    }
  }, []);

  const loadMyResults = useCallback(async (uid: string) => {
    try {
      const myQuery = query(
        collection(db, 'gameResults'),
        where('uid', '==', uid),
        limit(15)
      );
      const snap = await getDocs(myQuery);
      const rows: StudentGameSummary[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          const ts = d.createdAt;
          const createdAtMs =
            ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
          return {
            id: docSnap.id,
            mode: (d.mode === 'passport' ? 'passport' : 'suitcase') as
              | 'suitcase'
              | 'passport',
            score: Number(d.score || 0),
            maxScore: Number(d.maxScore || 6),
            stamps: sanitizeStamps(Array.isArray(d.stamps) ? d.stamps : []),
            createdAtMs,
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      setMyResults(rows);
    } catch {
      // Optional personal history
    }
  }, []);

  const syncUserProfile = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    let adminStatus =
      Boolean(firebaseUser.emailVerified) &&
      (uid === BOOTSTRAP_ADMIN_UID ||
        firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL);

    if (!adminStatus) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        if (adminSnap.exists()) {
          adminStatus = true;
        }
      } catch {
        adminStatus = false;
      }
    }

    setIsAdmin(adminStatus);

    const userRef = doc(db, 'users', uid);
    let loadedProfile: UserProfile | null = null;

    try {
      const userSnap = await getDoc(userRef);
      const displayName = sanitizeDisplayName(firebaseUser);
      const photoUrl = sanitizePhotoUrl(firebaseUser);
      const expectedRole: 'admin' | 'student' = adminStatus
        ? 'admin'
        : 'student';

      if (!userSnap.exists()) {
        const initialProfile: UserProfile = {
          uid,
          displayName,
          photoUrl,
          role: expectedRole,
          suitcaseBestScore: 0,
          stampsUnlocked: [],
          gamesPlayed: 0,
          totalPoints: 0,
        };
        await setDoc(userRef, {
          ...initialProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        loadedProfile = initialProfile;
      } else {
        const d = userSnap.data();
        loadedProfile = {
          uid,
          displayName: String(d.displayName || displayName),
          photoUrl: typeof d.photoUrl === 'string' ? d.photoUrl : photoUrl,
          role: expectedRole,
          suitcaseBestScore: Number(d.suitcaseBestScore || 0),
          stampsUnlocked: sanitizeStamps(
            Array.isArray(d.stampsUnlocked) ? d.stampsUnlocked : []
          ),
          gamesPlayed: Number(d.gamesPlayed || 0),
          totalPoints: Number(d.totalPoints || 0),
        };

        if (
          d.displayName !== displayName ||
          d.photoUrl !== photoUrl ||
          (adminStatus && d.role !== 'admin')
        ) {
          await updateDoc(userRef, {
            displayName,
            photoUrl,
            ...(adminStatus ? { role: 'admin' } : {}),
            updatedAt: serverTimestamp(),
          });
        }
      }

      // Sync isolated PII email record
      const privateRef = doc(db, 'users', uid, 'private', 'account');
      const privateSnap = await getDoc(privateRef);
      const safeEmail = (firebaseUser.email || '').trim().slice(0, 160);
      if (safeEmail.length >= 3) {
        if (!privateSnap.exists()) {
          await setDoc(privateRef, {
            uid,
            email: safeEmail,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else if (privateSnap.data().email !== safeEmail) {
          await updateDoc(privateRef, {
            email: safeEmail,
            updatedAt: serverTimestamp(),
          });
        }
      }

      setProfile(loadedProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await syncUserProfile(firebaseUser);
          await loadClassroomData();
          await loadMyResults(firebaseUser.uid);
        } catch (err) {
          console.error(err);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
        setCustomClueDocs([]);
        setMyResults([]);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [syncUserProfile, loadClassroomData, loadMyResults]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (msg.includes('unauthorized-domain')) {
        setAuthError(
          'Domain ini belum didaftarkan di Firebase Auth. Sila tambah "project-simulasi-gema.vercel.app" di Firebase Console -> Authentication -> Settings -> Authorized domains.'
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const recordGameResult = useCallback(
    async ({
      mode,
      score,
      maxScore,
      stamps,
    }: {
      mode: 'suitcase' | 'passport';
      score: number;
      maxScore: number;
      stamps: CountryId[];
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !profile) return;

      const safeMax = Math.max(1, Math.min(100, Math.round(maxScore)));
      const safeScore = Math.max(0, Math.min(safeMax, Math.round(score)));
      const safeStamps = sanitizeStamps(stamps);
      const resultId = `${currentUser.uid.slice(0, 16)}_${Date.now()}`;

      try {
        await setDoc(doc(db, 'gameResults', resultId), {
          uid: currentUser.uid,
          studentName: profile.displayName.slice(0, 80),
          mode,
          score: safeScore,
          maxScore: safeMax,
          stamps: safeStamps,
          createdAt: serverTimestamp(),
        });

        const mergedStamps = sanitizeStamps([
          ...profile.stampsUnlocked,
          ...safeStamps,
        ]);
        const nextBestSuitcase =
          mode === 'suitcase'
            ? Math.max(profile.suitcaseBestScore, safeScore)
            : profile.suitcaseBestScore;
        const nextGamesPlayed = Math.min(10000, profile.gamesPlayed + 1);
        const nextTotalPoints = Math.min(
          100000,
          profile.totalPoints + safeScore
        );

        await updateDoc(doc(db, 'users', currentUser.uid), {
          suitcaseBestScore: nextBestSuitcase,
          stampsUnlocked: mergedStamps,
          gamesPlayed: nextGamesPlayed,
          totalPoints: nextTotalPoints,
          updatedAt: serverTimestamp(),
        });

        setProfile((prev) =>
          prev
            ? {
                ...prev,
                suitcaseBestScore: nextBestSuitcase,
                stampsUnlocked: mergedStamps,
                gamesPlayed: nextGamesPlayed,
                totalPoints: nextTotalPoints,
              }
            : prev
        );
        await loadMyResults(currentUser.uid);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'gameResults');
      }
    },
    [profile, loadMyResults]
  );

  const customClues = customClueDocs.map(toSuitcaseClue);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        user,
        profile,
        isAdmin,
        authError,
        signingIn,
        classroomSettings,
        customClues,
        customClueDocs,
        myResults,
        signInWithGoogle,
        signOutUser,
        recordGameResult,
        refreshClassroomData: loadClassroomData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useFirebaseAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
