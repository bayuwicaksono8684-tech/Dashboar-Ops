import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { BarChart3, PlusCircle, Table2 } from 'lucide-react';
import type { DashboardPayload } from './types/dashboard';
import { initAuth, googleSignIn, logout, getAccessToken } from './lib/firebaseAuth';
import { TopBar, type AppView } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { InputDataView, type InputTab } from './components/InputDataView';
import { SpreadsheetView } from './components/SpreadsheetView';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [inputTab, setInputTab] = useState<InputTab>('sale');

  // Default saat aplikasi pertama kali dibuka: Store (ALL), Semua CMH, Nov 26 (month 11)
  const [dept, setDept] = useState('ALL');
  const [cmh] = useState('Semua CMH');
  const [periode, setPeriode] = useState('11');
  const [dashboardSection, setDashboardSection] = useState<
    'store' | 'compare_2526' | 'people' | 'smt_dept' | 'tren' | 'download'
  >('store');
  const [dsType, setDsType] = useState<'DS3' | 'DS6' | 'DS12'>('DS3');
  const [topProdRange, setTopProdRange] = useState<'ytd' | 'month'>('month');

  const [dashboardData, setDashboardData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Google Sheets OAuth state
  const [user, setUser] = useState<User | null>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    const qs = new URLSearchParams({
      dept,
      cmh,
      periode,
      dsType,
      topProdRange,
    });
    const url = `/api/dashboard?${qs.toString()}`;
    const delays = [0, 400, 900, 1500];

    try {
      for (let attempt = 0; attempt < delays.length; attempt++) {
        if (delays[attempt] > 0) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
        }
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json: DashboardPayload = await res.json();
          setDashboardData(json);
          return;
        } catch (err) {
          if (attempt === delays.length - 1) {
            console.warn('Dashboard fetch retry exhausted:', err);
          }
        }
      }
    } finally {
      setLoading(false);
    }
  }, [dept, cmh, periode, dsType, topProdRange]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Real-time SSE subscription + tab-focus background sync for automatic dashboard & Card CMH updates
  useEffect(() => {
    const evtSource = new EventSource('/api/events');
    const handleUpdate = () => {
      fetchDashboard();
    };
    evtSource.addEventListener('data-updated', handleUpdate);
    evtSource.addEventListener('sync-complete', handleUpdate);

    let lastFocusSyncAt = Date.now();
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastFocusSyncAt < 30_000) return;
      lastFocusSyncAt = now;
      fetch('/api/sync', { method: 'POST' }).catch(() => {});
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      evtSource.removeEventListener('data-updated', handleUpdate);
      evtSource.removeEventListener('sync-complete', handleUpdate);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      evtSource.close();
    };
  }, [fetchDashboard]);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setIsGoogleConnected(Boolean(token));
      },
      () => {
        setUser(null);
        setIsGoogleConnected(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setIsGoogleConnected(Boolean(result.accessToken));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login Google dibatalkan atau gagal.';
      setAuthError(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setIsGoogleConnected(false);
  };

  const handleRefreshSync = async () => {
    setIsSyncing(true);
    try {
      const token = getAccessToken();
      await fetch('/api/sync', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      await fetchDashboard();
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeptChange = (newDept: string) => {
    setDept(newDept);
    setDashboardSection('store');
  };

  const handlePeriodeChange = (newPeriode: string) => {
    setPeriode(newPeriode);
    setTopProdRange(newPeriode === 'YTD' ? 'ytd' : 'month');
  };

  const handleSelectCompare2526 = () => {
    setDashboardSection('compare_2526');
  };

  const handleSelectPeople = () => {
    setDashboardSection('people');
  };

  const handleSelectSmtDept = () => {
    setDashboardSection('smt_dept');
  };

  const handleSelectTren = () => {
    setDashboardSection('tren');
  };

  const handleSelectDownload = () => {
    setDashboardSection('download');
  };

  const handleOpenInput = (tab: InputTab = 'sale') => {
    setInputTab(tab);
    setActiveView('input');
  };

  const handleDataMutated = (targetDept?: string, targetMonth?: number) => {
    if (targetDept) setDept(targetDept);
    if (targetMonth) {
      setPeriode(String(targetMonth));
      setTopProdRange('month');
    }
    fetchDashboard();
  };

  return (
    <div className="relative min-h-screen flex flex-col text-[#1D293B] overflow-x-hidden">
      {/* Warm Minimalist Japandi Living Room Backdrop (slightly blurred behind UI) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 72% 55%, rgba(245, 190, 96, 0.35) 0%, rgba(196, 174, 146, 0.28) 38%, rgba(44, 37, 30, 0.92) 100%)',
        }}
      >
        <img
          src="/src/assets/images/japandi_living_room_mushroom_lamp_1795127205801.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center blur-[2.5px] scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-stone-900/10 via-amber-50/12 to-stone-900/24" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <TopBar
          activeView={activeView}
          onNavigate={setActiveView}
          user={user}
          isGoogleConnected={isGoogleConnected}
          isLoggingIn={isLoggingIn}
          isSyncing={isSyncing || Boolean(dashboardData?.meta.isSyncing)}
          pendingLocalCount={dashboardData?.meta.pendingLocalCount || 0}
          onGoogleLogin={handleGoogleLogin}
          onLogout={handleLogout}
          onRefreshSync={handleRefreshSync}
        />

        {authError && (
          <div className="max-w-7xl mx-auto w-full px-6 pt-3">
            <div className="rounded-xl bg-red-50/95 backdrop-blur-md border border-red-200 px-4 py-2.5 text-xs font-medium text-red-700 flex items-center justify-between">
              <span>{authError}</span>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="font-bold underline ml-3"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          {activeView === 'dashboard' && (
            <DashboardView
              data={dashboardData}
              loading={loading}
              dept={dept}
              cmh={cmh}
              periode={periode}
              dashboardSection={dashboardSection}
              dsType={dsType}
              topProdRange={topProdRange}
              onChangeDept={handleDeptChange}
              onChangePeriode={handlePeriodeChange}
              onSelectCompare2526={handleSelectCompare2526}
              onSelectPeople={handleSelectPeople}
              onSelectSmtDept={handleSelectSmtDept}
              onSelectTren={handleSelectTren}
              onSelectDownload={handleSelectDownload}
              onChangeDsType={setDsType}
              onChangeTopProdRange={setTopProdRange}
              onOpenInput={handleOpenInput}
              onRefreshSync={handleRefreshSync}
            />
          )}

          {activeView === 'input' && (
            <InputDataView
              initialTab={inputTab}
              dashboardData={dashboardData}
              selectedDept={dept}
              selectedPeriode={periode}
              isGoogleConnected={isGoogleConnected}
              onGoogleLogin={handleGoogleLogin}
              onBackToDashboard={() => setActiveView('dashboard')}
              onDataMutated={handleDataMutated}
            />
          )}

          {activeView === 'spreadsheet' && <SpreadsheetView />}
        </main>

        {/* Mobile Bottom Tab Bar (Thumb Zone) */}
        <nav
          aria-label="Navigasi utama seluler"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/80 backdrop-blur-xl border-t border-white/50 grid grid-cols-3 items-center"
        >
          <button
            type="button"
            onClick={() => setActiveView('dashboard')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              activeView === 'dashboard' ? 'text-[#24577C]' : 'text-[#68717D]'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenInput('sale')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              activeView === 'input' ? 'text-[#24577C]' : 'text-[#68717D]'
            }`}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Input Data</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('spreadsheet')}
            className={`h-full flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              activeView === 'spreadsheet' ? 'text-[#24577C]' : 'text-[#68717D]'
            }`}
          >
            <Table2 className="h-4 w-4" />
            <span>Spreadsheet</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
