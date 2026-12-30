import { useCallback, useEffect, useState } from 'react';
import type { DashboardPayload } from './types/dashboard';
import { initAuth, googleSignIn, getAccessToken } from './lib/firebaseAuth';
import type { AppView } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { InputDataView, type InputTab } from './components/InputDataView';
import { SpreadsheetView } from './components/SpreadsheetView';
import { MascotAssistant } from './components/MascotAssistant';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [inputTab, setInputTab] = useState<InputTab>('sale');

  // Default saat aplikasi pertama kali dibuka: Store (ALL), Semua CMH, Nov 26 (month 11)
  const [dept, setDept] = useState('ALL');
  const [cmh] = useState('Semua CMH');
  const [periode, setPeriode] = useState('11');
  const [dashboardSection, setDashboardSection] = useState<
    'store' | 'compare_2526' | 'people' | 'smt_dept' | 'weekly' | 'tren' | 'download' | 'final_2026' | 'qna'
  >('store');
  const [dsType, setDsType] = useState<'DS3' | 'DS6' | 'DS12'>('DS3');
  const [topProdRange, setTopProdRange] = useState<'ytd' | 'month'>('month');

  const [dashboardData, setDashboardData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);

  // Google Sheets OAuth state
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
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
          const res = await fetch(url, { cache: 'no-store' });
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

  // Real-time SSE subscription for automatic dashboard & Card CMH updates
  useEffect(() => {
    const evtSource = new EventSource('/api/events');
    const handleUpdate = () => {
      fetchDashboard();
    };
    evtSource.addEventListener('data-updated', handleUpdate);
    evtSource.addEventListener('sync-complete', handleUpdate);

    return () => {
      evtSource.removeEventListener('data-updated', handleUpdate);
      evtSource.removeEventListener('sync-complete', handleUpdate);
      evtSource.close();
    };
  }, [fetchDashboard]);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (_signedInUser, token) => {
        setIsGoogleConnected(Boolean(token));
      },
      () => {
        setIsGoogleConnected(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleLogin = async () => {
    setAuthError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setIsGoogleConnected(Boolean(result.accessToken));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login Google dibatalkan atau gagal.';
      setAuthError(msg);
    }
  };

  const handleRefreshSync = async () => {
    const token = getAccessToken();
    await fetch('/api/sync', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    await fetchDashboard();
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

  const handleSelectWeekly = () => {
    setDashboardSection('weekly');
  };

  const handleSelectTren = () => {
    setDashboardSection('tren');
  };

  const handleSelectDownload = () => {
    setDashboardSection('download');
  };

  const handleSelectFinal2026 = () => {
    setDashboardSection('final_2026');
  };

  const handleSelectQna = () => {
    setDashboardSection('qna');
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
              onSelectWeekly={handleSelectWeekly}
              onSelectTren={handleSelectTren}
              onSelectDownload={handleSelectDownload}
              onSelectFinal2026={handleSelectFinal2026}
              onSelectQna={handleSelectQna}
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
      </div>

      <MascotAssistant
        visible={!(activeView === 'dashboard' && dashboardSection === 'qna')}
        onOpenQna={() => {
          setActiveView('dashboard');
          setDashboardSection('qna');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
