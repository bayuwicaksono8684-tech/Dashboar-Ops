import { RefreshCw } from 'lucide-react';

export type AppView = 'dashboard' | 'input' | 'spreadsheet';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isSyncing: boolean;
  pendingLocalCount: number;
  onRefreshSync: () => void;
}

export function TopBar({
  activeView,
  onNavigate,
  isSyncing,
  pendingLocalCount,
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

        {/* Zone 3: Primary Action (Sync) */}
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
        </div>
      </div>
    </header>
  );
}
