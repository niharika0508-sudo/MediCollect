import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthScreens } from './components/medi/AuthScreens';
import { MainScreens } from './components/medi/MainScreens';
import { WorkflowScreens } from './components/medi/WorkflowScreens';
import { OfflineIndicator } from './components/PWAInstallButton';
import {
  DEFAULT_USER_SESSION,
  INITIAL_HISTORY,
  INITIAL_NOTIFICATIONS,
} from './data/mediCollectData';
import { auth, db, googleProvider, testConnection } from './firebase';
import { createPickupSchedule, ensureUserProfile } from './services/wasteService';
import {
  ContainerShape,
  HistoryRecord,
  MediWasteType,
  NotificationRecord,
  ScreenId,
  UserSession,
} from './types/medicollect';
import { WasteCategory } from './types/waste';

const STORAGE_KEY = 'medicollect_phone_state_v1';

const WASTE_TYPE_TO_CATEGORY: Record<MediWasteType, WasteCategory> = {
  'Infectious waste': 'yellow',
  Sharps: 'white',
  Pharmaceutical: 'blue',
  'General clinical': 'black',
};

function mapScreenHistoryBack(current: ScreenId): ScreenId {
  switch (current) {
    case 'login':
      return 'splash';
    case 'signup':
    case 'forgot_password':
      return 'login';
    case 'waste_details':
    case 'scan_bin':
      return 'log_waste';
    case 'delayed_collection':
    case 'sharps_injury':
      return 'report_incident';
    case 'call_collectors':
      return 'home';
    case 'calling':
      return 'call_collectors';
    case 'facilities':
      return 'gps_tracking';
    default:
      return 'home';
  }
}

function MediCollectApp() {
  const [navStack, setNavStack] = useState<ScreenId[]>(['splash']);
  const [transitionDir, setTransitionDir] = useState<'forward' | 'back' | 'tab'>('tab');
  const currentScreen = navStack[navStack.length - 1];

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [session, setSession] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.session) return parsed.session;
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_USER_SESSION;
  });

  const [loggedCount, setLoggedCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.loggedCount === 'number') return parsed.loggedCount;
      }
    } catch {
      // Ignore
    }
    return 14;
  });

  const [totalWeightKg, setTotalWeightKg] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.totalWeightKg === 'number') return parsed.totalWeightKg;
      }
    } catch {
      // Ignore
    }
    return 38.5;
  });

  const [openReportsCount, setOpenReportsCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.openReportsCount === 'number') return parsed.openReportsCount;
      }
    } catch {
      // Ignore
    }
    return 1;
  });

  const [nextPickupSlot, setNextPickupSlot] = useState<string>('Today, 2:30 PM');
  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.history)) return parsed.history;
      }
    } catch {
      // Ignore
    }
    return INITIAL_HISTORY;
  });

  const [notifications, setNotifications] = useState<NotificationRecord[]>(INITIAL_NOTIFICATIONS);
  const [gpsEnabled, setGpsEnabled] = useState(true);
  const [unitMode, setUnitMode] = useState<'kg' | 'lbs'>('kg');

  // Workflow context state
  const [selectedWasteType, setSelectedWasteType] = useState<MediWasteType>('Infectious waste');
  const [scannedBinId, setScannedBinId] = useState('BIN-0427');
  const [lastLoggedSummary, setLastLoggedSummary] = useState({
    binId: 'BIN-0427',
    weightKg: 3.2,
    wasteType: 'Infectious waste' as MediWasteType,
  });
  const [lastReportRef, setLastReportRef] = useState('IR-2031');
  const [activeCallTarget, setActiveCallTarget] = useState({
    name: 'GreenCare Medical',
    initials: 'GC',
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          session,
          loggedCount,
          totalWeightKg,
          openReportsCount,
          history,
        }),
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [session, loggedCount, totalWeightKg, openReportsCount, history]);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setFirebaseUser(nextUser);
      if (nextUser) {
        const fullName = nextUser.displayName || 'Ananya Rao';
        const parts = fullName.split(/\s+/);
        const firstName = parts[0] || 'Ananya';
        const initials =
          parts.length > 1
            ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
            : fullName.slice(0, 2).toUpperCase();
        setSession((prev) => ({
          ...prev,
          fullName,
          firstName,
          email: nextUser.email || prev.email,
          initials,
        }));
        try {
          await ensureUserProfile(nextUser.uid, fullName, nextUser.email || '');
        } catch {
          // Non-blocking profile sync
        }
      }
    });
    return unsub;
  }, []);

  const navigateTo = (screen: ScreenId) => {
    const isBottomTab =
      screen === 'home' ||
      screen === 'log_waste' ||
      screen === 'gps_tracking' ||
      screen === 'menu';
    setTransitionDir(isBottomTab ? 'tab' : 'forward');
    setNavStack((prev) => {
      if (prev[prev.length - 1] === screen) return prev;
      if (screen === 'home') return ['home'];
      return [...prev, screen];
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goBack = () => {
    setTransitionDir('back');
    setNavStack((prev) => {
      if (prev.length <= 1) {
        return [mapScreenHistoryBack(prev[0])];
      }
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleLoginSuccess = (partialUser: Partial<UserSession>) => {
    setTransitionDir('forward');
    setSession((prev) => ({ ...prev, ...partialUser }));
    setNavStack(['home']);
  };

  const handleGoogleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
    setTransitionDir('forward');
    setNavStack(['home']);
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    setTransitionDir('back');
    setNavStack(['login']);
  };

  const handleConfirmWasteLog = async (payload: {
    binId: string;
    weightKg: number;
    ward: string;
    container: ContainerShape;
    notes: string;
  }) => {
    const cleanBinCode = payload.binId
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '-')
      .slice(0, 24);
    const shortWaste = selectedWasteType.replace(' waste', '');

    if (firebaseUser) {
      const uid = firebaseUser.uid;
      const safeBinDocId = `bin-${cleanBinCode.toLowerCase()}-${uid.slice(0, 6)}`;
      const manifestDocId = `man-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const category = WASTE_TYPE_TO_CATEGORY[selectedWasteType];

      const batch = writeBatch(db);
      batch.set(doc(db, 'waste_bins', safeBinDocId), {
        id: safeBinDocId,
        ownerId: uid,
        wardName: payload.ward.slice(0, 80),
        binCode: cleanBinCode.length >= 3 ? cleanBinCode : 'BIN-0427',
        category,
        capacityKg: 40,
        currentWeightKg: Math.min(500, payload.weightKg),
        bagCount: 1,
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(doc(db, 'waste_manifests', manifestDocId), {
        id: manifestDocId,
        ownerId: uid,
        binId: safeBinDocId,
        manifestCode: `BMW-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        wardName: payload.ward.slice(0, 80),
        category,
        weightKg: Math.min(500, payload.weightKg),
        bagCount: 1,
        disposalMethod: `${selectedWasteType} (${payload.container})`,
        handlerName: session.fullName.slice(0, 80),
        notes: payload.notes.slice(0, 280),
        status: 'segregated',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    }

    const newEntry: HistoryRecord = {
      id: `hist-${Date.now()}`,
      kind: 'logs',
      title: `${cleanBinCode} · ${payload.weightKg.toFixed(1)} kg`,
      subtitle: `${shortWaste} · Today`,
      dateLabel: 'Just now',
      detailText: `${payload.ward} · ${payload.container}${payload.notes ? ` · ${payload.notes}` : ''}`,
      weightKg: payload.weightKg,
      iconType: selectedWasteType === 'Sharps' ? 'sharps' : 'trash',
      tint:
        selectedWasteType === 'Sharps'
          ? 'gold'
          : selectedWasteType === 'Infectious waste'
            ? 'pink'
            : 'blue',
    };

    setHistory((prev) => [newEntry, ...prev]);
    setLoggedCount((c) => c + 1);
    setTotalWeightKg((w) => Number((w + payload.weightKg).toFixed(1)));
    setLastLoggedSummary({
      binId: cleanBinCode,
      weightKg: payload.weightKg,
      wasteType: selectedWasteType,
    });
    navigateTo('logged');
  };

  const handleRequestPickup = async (payload: {
    location: string;
    dateLabel: string;
    timeSlot: string;
    estimatedWeightKg: number;
  }) => {
    const slotText = `${payload.dateLabel}, ${payload.timeSlot}`;
    if (firebaseUser) {
      await createPickupSchedule({
        routeCode: `RTE-${Math.floor(100 + Math.random() * 900)}`,
        facilityZone: payload.location.slice(0, 80),
        vehicleNumber: 'MW-204',
        driverName: 'GreenCare Medical',
        categories: ['yellow', 'white'],
        totalWeightKg: payload.estimatedWeightKg,
        manifestCount: loggedCount,
        scheduledSlot: slotText.slice(0, 40),
      });
    }

    const newEntry: HistoryRecord = {
      id: `hist-${Date.now()}`,
      kind: 'pickups',
      title: 'Pickup requested',
      subtitle: `${slotText} · ${payload.estimatedWeightKg} kg`,
      dateLabel: 'Just now',
      detailText: `${payload.location} · Truck MW-204 assigned for ${slotText}.`,
      iconType: 'truck',
      tint: 'blue',
    };
    setHistory((prev) => [newEntry, ...prev]);
    setNextPickupSlot(slotText);
    navigateTo('gps_tracking');
  };

  const handleSubmitDelayReport = async (payload: {
    scheduledPickup: string;
    location: string;
    lateness: string;
    details: string;
  }) => {
    const refId = `IR-${Math.floor(2030 + Math.random() * 90)}`;
    const newEntry: HistoryRecord = {
      id: `hist-${Date.now()}`,
      kind: 'reports',
      title: `Delay report ${refId}`,
      subtitle: `Open · ${payload.lateness} late`,
      dateLabel: 'Just now',
      detailText: `${payload.location} (${payload.scheduledPickup}) · ${payload.details}`,
      iconType: 'alert',
      tint: 'pink',
    };
    setHistory((prev) => [newEntry, ...prev]);
    setOpenReportsCount((c) => c + 1);
    setLastReportRef(refId);
    navigateTo('report_sent');
  };

  const handleSubmitSharpsReport = async (payload: {
    dateTime: string;
    location: string;
    injuryType: string;
    description: string;
  }) => {
    const refId = `IR-${Math.floor(2030 + Math.random() * 90)}`;
    const newEntry: HistoryRecord = {
      id: `hist-${Date.now()}`,
      kind: 'reports',
      title: `Sharps report ${refId}`,
      subtitle: `Open · ${payload.injuryType}`,
      dateLabel: 'Just now',
      detailText: `${payload.location} (${payload.dateTime}) · ${payload.description}`,
      iconType: 'alert',
      tint: 'pink',
    };
    setHistory((prev) => [newEntry, ...prev]);
    setOpenReportsCount((c) => c + 1);
    setLastReportRef(refId);
    navigateTo('report_sent');
  };

  const handleStartCall = (name: string, initials: string) => {
    setActiveCallTarget({ name, initials });
    navigateTo('calling');
  };

  const isAuthScreen =
    currentScreen === 'splash' ||
    currentScreen === 'login' ||
    currentScreen === 'signup' ||
    currentScreen === 'forgot_password';

  const isMainScreen =
    currentScreen === 'home' ||
    currentScreen === 'menu' ||
    currentScreen === 'history' ||
    currentScreen === 'notifications' ||
    currentScreen === 'facilities' ||
    currentScreen === 'profile' ||
    currentScreen === 'settings' ||
    currentScreen === 'help';

  const frameAnimationClass =
    transitionDir === 'forward'
      ? 'frame-enter-forward'
      : transitionDir === 'back'
        ? 'frame-enter-back'
        : 'frame-enter-tab';

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-white sm:shadow-xl sm:border-x sm:border-slate-200 relative overflow-x-hidden">
        <div key={currentScreen} className={frameAnimationClass}>
          {isAuthScreen && (
            <AuthScreens
              screen={currentScreen}
              onNavigate={navigateTo}
              onBack={goBack}
              onLoginSuccess={handleLoginSuccess}
              onGoogleSignIn={handleGoogleSignIn}
              isGoogleAuthenticated={Boolean(firebaseUser)}
            />
          )}

          {isMainScreen && (
            <MainScreens
              screen={currentScreen}
              user={session}
              loggedCount={loggedCount}
              totalWeightKg={totalWeightKg}
              openReportsCount={openReportsCount}
              nextPickupSlot={nextPickupSlot}
              history={history}
              notifications={notifications}
              gpsEnabled={gpsEnabled}
              unitMode={unitMode}
              onToggleGps={() => setGpsEnabled((g) => !g)}
              onToggleUnit={() => setUnitMode((u) => (u === 'kg' ? 'lbs' : 'kg'))}
              onMarkNotificationRead={(id) =>
                setNotifications((prev) =>
                  prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
                )
              }
              onNavigate={navigateTo}
              onBack={goBack}
              onStartCall={handleStartCall}
              onSignOut={handleSignOut}
            />
          )}

          {!isAuthScreen && !isMainScreen && (
            <WorkflowScreens
              screen={currentScreen}
              selectedWasteType={selectedWasteType}
              scannedBinId={scannedBinId}
              lastLoggedSummary={lastLoggedSummary}
              lastReportRef={lastReportRef}
              activeCallTarget={activeCallTarget}
              onSelectWasteType={setSelectedWasteType}
              onScannedBin={setScannedBinId}
              onConfirmWasteLog={handleConfirmWasteLog}
              onRequestPickup={handleRequestPickup}
              onSubmitDelayReport={handleSubmitDelayReport}
              onSubmitSharpsReport={handleSubmitSharpsReport}
              onStartCall={handleStartCall}
              onNavigate={navigateTo}
              onBack={goBack}
            />
          )}
        </div>

        <OfflineIndicator />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MediCollectApp />
    </ErrorBoundary>
  );
}
