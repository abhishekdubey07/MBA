import { useEffect, useState, useCallback, useRef } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  logoutUser,
  testConnection,
} from './firebase';
import {
  AMBERNATH_WARDS,
  type AppPage,
  type AppPublicMeta,
  type CivicComplaint,
  type LanguageCode,
  type UserProfile,
} from './types/civic';
import { INITIAL_PUBLIC_META, SAMPLE_COMPLAINTS } from './data/seedData';
import { Header, Footer } from './components/HeaderFooter';
import { HomePage } from './pages/HomePage';
import { ExploreComplaintsPage } from './pages/ExploreComplaintsPage';
import { ReportProblemPage } from './pages/ReportProblemPage';
import { TrackComplaintPage } from './pages/TrackComplaintPage';
import { VolunteerPage, CitizenDashboardPage } from './pages/VolunteerAndCitizenPages';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { RewardsWalletPage } from './pages/RewardsWalletPage';
import { AboutMissionPage, ContactUsPage, AuthPage } from './pages/InfoAndAuthPages';
import { OfflineIndicator } from './components/PWAControls';

export default function App() {
  const [page, setPage] = useState<AppPage>('home');
  const [trackTicket, setTrackTicket] = useState('');
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('mba_lang');
    return saved === 'hi' || saved === 'mr' ? saved : 'en';
  });
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  const [fbUser, setFbUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const pendingDisplayNameRef = useRef<string | null>(null);

  const [complaints, setComplaints] = useState<CivicComplaint[]>(SAMPLE_COMPLAINTS);
  const [meta, setMeta] = useState<AppPublicMeta>(INITIAL_PUBLIC_META);

  const isAdmin =
    Boolean(fbUser?.email === ADMIN_EMAIL && fbUser?.emailVerified) ||
    profile?.role === 'admin';

  // Persist language choice
  const handleChangeLanguage = (lang: LanguageCode) => {
    setLanguage(lang);
    localStorage.setItem('mba_lang', lang);
  };

  // Listen to Case A Google Maps quota-exceeded event
  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Validate Firestore connection once on boot
  useEffect(() => {
    testConnection();
  }, []);

  // Load public civic complaints & stats (bounded read; gracefully keeps initial Ambernath transparency view until seeded)
  const loadPublicData = useCallback(async () => {
    try {
      const metaSnap = await getDoc(doc(db, 'appMeta', 'publicStats'));
      if (metaSnap.exists()) {
        const d = metaSnap.data();
        setMeta({
          rewardPoolTotal: Number(d.rewardPoolTotal || INITIAL_PUBLIC_META.rewardPoolTotal),
          rewardPoolDistributed: Number(d.rewardPoolDistributed || INITIAL_PUBLIC_META.rewardPoolDistributed),
          activeVolunteersCount: Number(d.activeVolunteersCount || INITIAL_PUBLIC_META.activeVolunteersCount),
          seeded: Boolean(d.seeded),
        });
      }

      const q = query(
        collection(db, 'complaints'),
        where('isPublic', '==', true),
        limit(50)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const rows: CivicComplaint[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CivicComplaint, 'id'>),
        }));
        const toMillis = (row: CivicComplaint): number => {
          const ts = row.createdAt as { toMillis?: () => number; seconds?: number } | undefined;
          if (ts && typeof ts.toMillis === 'function') return ts.toMillis();
          if (ts && typeof ts.seconds === 'number') return ts.seconds * 1000;
          if (row.createdAtIso) {
            const parsed = Date.parse(row.createdAtIso);
            if (!Number.isNaN(parsed)) return parsed;
          }
          return 0;
        };
        rows.sort((a, b) => toMillis(b) - toMillis(a));
        setComplaints(rows);
      }
    } catch {
      // Keep clean public sample view if Firestore rules or network are temporarily unavailable
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  // Auth readiness gate & profile hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFbUser(u);
      if (!u) {
        setProfile(null);
        setAuthReady(true);
        return;
      }
      const chosenName = (pendingDisplayNameRef.current || u.displayName || u.phoneNumber || '').trim();
      const resolvedName = (chosenName || 'Ambernath Citizen').slice(0, 120);
      try {
        const userRef = doc(db, 'users', u.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          if (
            chosenName &&
            (!data.displayName || data.displayName === 'Ambernath Citizen')
          ) {
            await updateDoc(userRef, {
              displayName: resolvedName,
              updatedAt: serverTimestamp(),
            });
            setProfile({ ...data, displayName: resolvedName });
          } else {
            setProfile(data);
          }
        } else {
          const initial: UserProfile = {
            uid: u.uid,
            displayName: resolvedName,
            role: 'citizen',
            ward: AMBERNATH_WARDS[0],
            language,
            walletBalance: 0,
            totalPoints: 0,
            volunteerStatus: 'none',
            ...(u.phoneNumber ? { phoneMasked: u.phoneNumber.slice(-4).padStart(u.phoneNumber.length, '*') } : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, initial);
          setProfile(initial);
        }
      } catch {
        setProfile({
          uid: u.uid,
          displayName: resolvedName,
          role: 'citizen',
          ward: AMBERNATH_WARDS[0],
          language,
          walletBalance: 0,
          totalPoints: 0,
          volunteerStatus: 'none',
        });
      } finally {
        pendingDisplayNameRef.current = null;
        setAuthReady(true);
      }
    });
    return unsub;
  }, [language]);

  const navigate = (nextPage: AppPage, ticket?: string) => {
    if (typeof ticket === 'string') setTrackTicket(ticket);
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    await logoutUser();
    navigate('home');
  };

  const handleComplaintCreated = (created: CivicComplaint) => {
    setComplaints((prev) => [created, ...prev]);
  };

  const handleComplaintUpdated = (updated: CivicComplaint) => {
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const handleComplaintDeleted = (id: string) => {
    setComplaints((prev) => prev.filter((c) => c.id !== id));
  };

  // Gate the app: show only a brief loading view while checking auth, then ONLY the sign-in page until signed in
  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-[#0F2C59] border-t-[#EA580C] rounded-full animate-spin mx-auto" />
          <p className="text-sm font-medium text-slate-600">Loading MISSION BADLEGA Ambernath...</p>
        </div>
      </div>
    );
  }

  const handleAuthSuccess = async (displayName?: string) => {
    const trimmed = displayName?.trim().slice(0, 120);
    if (trimmed) {
      pendingDisplayNameRef.current = trimmed;
      const current = auth.currentUser;
      if (current) {
        setProfile((prev) =>
          prev && (!prev.displayName || prev.displayName === 'Ambernath Citizen')
            ? { ...prev, displayName: trimmed }
            : prev
        );
        try {
          const userRef = doc(db, 'users', current.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const existingName = snap.data().displayName;
            if (!existingName || existingName === 'Ambernath Citizen') {
              await updateDoc(userRef, {
                displayName: trimmed,
                updatedAt: serverTimestamp(),
              });
            }
          }
        } catch {
          // onAuthStateChanged fallback already handles profile creation/update
        }
      }
    }
    navigate('home');
  };

  if (!fbUser || !profile) {
    return (
      <AuthPage
        language={language}
        onChangeLanguage={handleChangeLanguage}
        onSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Case A Google Maps Platform Quota Exceeded Banner */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        currentPage={page}
        onNavigate={navigate}
        language={language}
        onChangeLanguage={handleChangeLanguage}
        user={profile}
        isAdmin={isAdmin}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {page === 'home' ? (
          <HomePage
            language={language}
            complaints={complaints}
            meta={meta}
            onNavigate={navigate}
          />
        ) : page === 'explore' ? (
          <ExploreComplaintsPage
            language={language}
            complaints={complaints}
            onNavigate={navigate}
          />
        ) : page === 'report' ? (
          <ReportProblemPage
            language={language}
            user={profile}
            complaints={complaints}
            onNavigate={navigate}
            onComplaintCreated={handleComplaintCreated}
          />
        ) : page === 'track' ? (
          <TrackComplaintPage
            language={language}
            complaints={complaints}
            initialTicket={trackTicket}
            user={profile}
            onComplaintUpdated={handleComplaintUpdated}
          />
        ) : page === 'volunteer' ? (
          <VolunteerPage
            language={language}
            user={profile}
            complaints={complaints}
            onNavigate={navigate}
            onComplaintUpdated={handleComplaintUpdated}
          />
        ) : page === 'citizen' ? (
          <CitizenDashboardPage
            language={language}
            user={profile}
            complaints={complaints}
            onNavigate={navigate}
            onSignOut={handleSignOut}
          />
        ) : page === 'admin' ? (
          <AdminDashboardPage
            language={language}
            user={profile}
            isAdmin={isAdmin}
            complaints={complaints}
            onNavigate={navigate}
            onComplaintUpdated={handleComplaintUpdated}
            onComplaintDeleted={handleComplaintDeleted}
            onSeedComplete={loadPublicData}
          />
        ) : page === 'rewards' ? (
          <RewardsWalletPage
            language={language}
            user={profile}
            meta={meta}
            onNavigate={navigate}
          />
        ) : page === 'about' ? (
          <AboutMissionPage language={language} onNavigate={navigate} />
        ) : page === 'contact' ? (
          <ContactUsPage language={language} />
        ) : (
          <HomePage
            language={language}
            complaints={complaints}
            meta={meta}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer language={language} onNavigate={navigate} />
      <OfflineIndicator />
    </div>
  );
}
