import { RefreshCw, LogOut } from 'lucide-react';
import type { User } from 'firebase/auth';

export type AppView = 'dashboard' | 'input' | 'spreadsheet';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  isGoogleConnected: boolean;
  isLoggingIn: boolean;
  isSyncing: boolean;
  pendingLocalCount: number;
  onGoogleLogin: () => void;
  onLogout: () => void;
  onRefreshSync: () => void;
}

export function TopBar({
  activeView,
  onNavigate,
  user,
  isGoogleConnected,
  isLoggingIn,
  isSyncing,
  pendingLocalCount,
  onGoogleLogin,
  onLogout,
  onRefreshSync,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/45 backdrop-blur-xl border-b border-white/45 shadow-[0_4px_24px_-8px_rgba(24,18,12,0.12)]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="text-base sm:text-lg font-extrabold tracking-tight text-[#1D2B45] whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24577C] rounded-md"
        >
          Dashboard Sales
        </button>

        {/* Zone 2: Clean Typography Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'dashboard'
                ? 'border-[#24577C] text-[#24577C]'
                : 'border-transparent text-[#68717D] hover:text-[#1D293B]'
            }`}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('input')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'input'
                ? 'border-[#24577C] text-[#24577C]'
                : 'border-transparent text-[#68717D] hover:text-[#1D293B]'
            }`}
          >
            Input Data
          </button>
          <button
            type="button"
            onClick={() => onNavigate('spreadsheet')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'spreadsheet'
                ? 'border-[#24577C] text-[#24577C]'
                : 'border-transparent text-[#68717D] hover:text-[#1D293B]'
            }`}
          >
            Spreadsheet
          </button>
        </nav>

        {/* Zone 3: Primary Action (Sync + Google Sign-In) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRefreshSync}
            disabled={isSyncing}
            title="Sinkronkan ulang dari Google Sheets"
            className="min-h-[40px] min-w-[40px] px-3 py-2 rounded-xl border border-[#C8CDD4] bg-white text-[#1D293B] hover:bg-[#F3F5F8] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin text-[#24577C]' : ''}`} />
            <span className="hidden sm:inline">{isSyncing ? 'Sinkronisasi...' : 'Sinkron'}</span>
            {pendingLocalCount > 0 && (
              <span className="ml-0.5 text-[11px] font-bold text-[#E58A20] tabular-nums">
                ({pendingLocalCount})
              </span>
            )}
          </button>

          {isGoogleConnected && user ? (
            <div className="flex items-center gap-2">
              <span className="hidden lg:inline text-xs font-medium text-[#68717D] max-w-[160px] truncate">
                {user.email || user.displayName}
              </span>
              <button
                type="button"
                onClick={onLogout}
                title="Keluar dari akun Google"
                className="min-h-[40px] px-3 py-2 rounded-xl border border-[#C8CDD4] text-xs font-semibold text-[#1D293B] hover:bg-[#F3F5F8] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onGoogleLogin}
              disabled={isLoggingIn}
              className="gsi-material-button shrink-0"
            >
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    style={{ display: 'block' }}
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isLoggingIn ? 'Menghubungkan...' : 'Sign in with Google'}
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
