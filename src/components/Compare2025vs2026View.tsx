import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type {
  Cluster2025vs2026Payload,
  Cluster2025vs2026PeriodSnapshot,
} from '../types/dashboard';
import {
  formatPercentId,
  formatRupiahCompact,
} from '../lib/sheetsApi';

interface Compare2025vs2026ViewProps {
  data?: Cluster2025vs2026Payload;
  onRefreshSync?: () => void;
}

function formatAreaId(v: number): string {
  return v >= 1000
    ? v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : v.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 1 });
}

function formatSignedPct(v: number): string {
  if (!Number.isFinite(v)) return '0,0%';
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(1).replace('.', ',')}%`;
}

function formatSignedArea(v: number): string {
  const sign = v > 0 ? '+' : v < 0 ? '-' : '';
  return `${sign}${formatAreaId(Math.abs(v))} m²`;
}

function formatSqmNoRp(v: number): string {
  const abs = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    if (rb >= 1_000) {
      return `${sign}${(abs / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
    }
    return `${sign}${rb.toLocaleString('id-ID')} Rb`;
  }
  return `${sign}${Math.round(abs).toLocaleString('id-ID')}`;
}

function getAchColor(pct: number): string {
  if (pct >= 100) return 'text-[#0E8A6D]';
  if (pct >= 80) return 'text-[#B45309]';
  return 'text-[#DC2626]';
}

export function Compare2025vs2026View({ data, onRefreshSync }: Compare2025vs2026ViewProps) {
  const [selectedPeriodKey, setSelectedPeriodKey] = useState<string>('YTD');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isRollPaused, setIsRollPaused] = useState(false);
  const [isGrowthRollPaused, setIsGrowthRollPaused] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const rollViewportRef = useRef<HTMLDivElement | null>(null);
  const growthRollViewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setIsRollPaused(false);
        setIsGrowthRollPaused(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setDropdownOpen(false);
      }
      if (rollViewportRef.current && !rollViewportRef.current.contains(target)) {
        setIsRollPaused(false);
      }
      if (growthRollViewportRef.current && !growthRollViewportRef.current.contains(target)) {
        setIsGrowthRollPaused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  // Build fallback YTD snapshot if cached payload predates `periods`
  const availablePeriods: Cluster2025vs2026PeriodSnapshot[] = useMemo(() => {
    if (!data || !data.hasData) return [];
    if (Array.isArray(data.periods) && data.periods.length > 0) {
      return data.periods;
    }
    const divisor = Math.max(1, data.monthsCount || 11);
    const stProd25 =
      data.storeSqm2025 > 0 ? Math.round(data.storeSales2025 / divisor / data.storeSqm2025) : 0;
    const stProd26 =
      data.storeSqm2026 > 0 ? Math.round(data.storeSales2026 / divisor / data.storeSqm2026) : 0;
    return [
      {
        key: 'YTD',
        label: 'YTD (Jan–Nov)',
        shortLabel: 'YTD',
        monthsDivisor: divisor,
        storeSales2025: data.storeSales2025,
        storeTarget2025: data.storeTarget2025,
        storeAch2025Pct: data.storeAch2025Pct,
        storeProdSqm2025: stProd25,
        storeSales2026: data.storeSales2026,
        storeTarget2026: data.storeTarget2026,
        storeAch2026Pct: data.storeAch2026Pct,
        storeProdSqm2026: stProd26,
        storeProdSqmChangePct: stProd25 > 0 ? ((stProd26 - stProd25) / stProd25) * 100 : 0,
        storeCluster: data.storeCluster,
        storeClusterLabel: data.storeClusterLabel,
        departments: data.departments.map((d) => {
          const p25 = d.sqm2025 > 0 ? Math.round(d.sales2025 / divisor / d.sqm2025) : 0;
          const p26 = d.sqm2026 > 0 ? Math.round(d.sales2026 / divisor / d.sqm2026) : 0;
          return {
            groupKey: d.groupKey,
            deptName: d.deptName,
            migrationLabel: d.migrationLabel,
            category: d.category,
            sqm2025: d.sqm2025,
            sqm2026: d.sqm2026,
            sqmDiff: d.sqmDiff,
            sqmChangePct: d.sqmChangePct,
            sales2025: d.sales2025,
            target2025: d.target2025,
            ach2025Pct: d.ach2025Pct,
            prodSqm2025: p25,
            sales2026: d.sales2026,
            target2026: d.target2026,
            ach2026Pct: d.ach2026Pct,
            prodSqm2026: p26,
            prodSqmChangePct: p25 > 0 ? ((p26 - p25) / p25) * 100 : 0,
            cluster: d.cluster,
            clusterLabel: d.clusterLabel,
          };
        }),
      },
    ];
  }, [data]);

  const activeSnapshot =
    availablePeriods.find((p) => p.key === selectedPeriodKey) || availablePeriods[0] || null;

  const ytdSnapshot = useMemo(
    () => availablePeriods.find((p) => p.key === 'YTD') || availablePeriods[0] || null,
    [availablePeriods]
  );

  const sortedDepts = useMemo(() => {
    if (!activeSnapshot) return [];
    return [...activeSnapshot.departments].sort(
      (a, b) => b.ach2026Pct - a.ach2026Pct || b.ach2025Pct - a.ach2025Pct
    );
  }, [activeSnapshot]);

  const growthRows = useMemo(() => {
    const sourceDepts = ytdSnapshot?.departments || data?.departments || [];
    return sourceDepts
      .map((d) => {
        const growthPct =
          d.sales2025 > 0
            ? ((d.sales2026 - d.sales2025) / d.sales2025) * 100
            : d.sales2026 > 0
              ? 100
              : 0;
        return {
          groupKey: d.groupKey,
          deptName: d.deptName,
          sales2025: d.sales2025,
          sales2026: d.sales2026,
          diffSales: d.sales2026 - d.sales2025,
          growthPct,
        };
      })
      .sort((a, b) => b.growthPct - a.growthPct);
  }, [ytdSnapshot, data]);

  const storeGrowthPct = useMemo(() => {
    const s25 =
      activeSnapshot?.storeSales2025 ?? ytdSnapshot?.storeSales2025 ?? data?.storeSales2025 ?? 0;
    const s26 =
      activeSnapshot?.storeSales2026 ?? ytdSnapshot?.storeSales2026 ?? data?.storeSales2026 ?? 0;
    return s25 > 0 ? ((s26 - s25) / s25) * 100 : 0;
  }, [activeSnapshot, ytdSnapshot, data]);

  const growthRangeLabel = useMemo(() => {
    const MONTHS_SHORT: Record<number, string> = {
      1: 'Jan',
      2: 'Feb',
      3: 'Mar',
      4: 'Apr',
      5: 'Mei',
      6: 'Jun',
      7: 'Jul',
      8: 'Agu',
      9: 'Sep',
      10: 'Okt',
      11: 'Nov',
      12: 'Des',
    };
    const mCount = Math.max(1, Math.min(12, data?.monthsCount || ytdSnapshot?.monthsDivisor || 11));
    return mCount <= 1 ? 'Jan' : `Jan–${MONTHS_SHORT[mCount] || 'Nov'}`;
  }, [data, ytdSnapshot]);

  if (!data || !data.hasData || !activeSnapshot) {
    return (
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-8 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card text-center space-y-3">
        <h2 className="text-lg font-bold text-[#1D2B45]">Data Perbandingan 2025 vs 2026 Belum Tersedia</h2>
        <p className="text-sm text-stone-700 max-w-lg mx-auto">
          Lakukan sinkronisasi terlebih dahulu untuk memuat data sales 2025, target 2025, target 2026, serta perubahan luasan area per departemen.
        </p>
        {onRefreshSync && (
          <button
            type="button"
            onClick={onRefreshSync}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#24577C] hover:bg-[#1D4664] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Sinkronisasi Data
          </button>
        )}
      </section>
    );
  }

  const isYtd = activeSnapshot.key === 'YTD';
  const shouldRollUp = sortedDepts.length > 5;
  const rollUpDurationSec = Math.max(28, sortedDepts.length * 2.8);
  const shouldGrowthRollUp = growthRows.length > 4;
  const growthRollDurationSec = Math.max(24, growthRows.length * 2.2);
  const prodUnitSuffix = isYtd ? '/m²/bln' : '/m²';

  return (
    <div className="space-y-6">
      {/* Main Liquid Glass Card: 2025 vs 2026 */}
      <section className="relative backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-3.5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-3.5 sm:space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 rounded-t-[24px] liquid-glass-sheen"
        />

        {/* Top Header + Dropdown Pilihan Bulan & YTD (Normal / Non-Transparent) */}
        <div className="relative z-20 flex items-center justify-between gap-2.5">
          <h1 className="text-base sm:text-2xl font-extrabold text-[#1D2B45] tracking-tight">
            2025 vs 2026
          </h1>

          <div className="flex items-center shrink-0">
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                className="inline-flex items-center justify-between gap-2.5 min-w-[144px] sm:min-w-[168px] px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-[#1D2B45] text-xs sm:text-sm font-bold shadow-sm transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70"
              >
                <span>{activeSnapshot.label}</span>
                <ChevronDown
                  className={`h-4 w-4 text-stone-700 transition-transform duration-150 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-48 sm:w-52 z-50">
                  <div
                    role="listbox"
                    aria-label="Pilih periode bulan atau YTD"
                    className="w-full rounded-xl overflow-hidden bg-white border border-stone-200 shadow-xl p-1.5"
                  >
                    <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-1">
                      {availablePeriods.map((p) => {
                        const selected = p.key === activeSnapshot.key;
                        const pIsYtd = p.key === 'YTD';
                        return (
                          <button
                            key={p.key}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onClick={() => {
                              setSelectedPeriodKey(p.key);
                              setDropdownOpen(false);
                              setIsRollPaused(false);
                            }}
                            className={`w-full px-3 py-1.5 rounded-lg text-left text-xs sm:text-[13px] border transition-colors duration-150 cursor-pointer ${
                              selected
                                ? 'bg-amber-50 border-amber-400 text-[#1D2B45] font-bold'
                                : 'bg-white border-transparent text-stone-800 font-semibold hover:bg-stone-100'
                            } ${pIsYtd ? 'mb-1 border-b border-stone-100' : ''}`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3 Kolom Vertikal Berukuran Kecil:
            Kolom 1: Pencapaian
            Kolom 2: Perubahan Luas Area
            Kolom 3: Prod. SQM 2025 vs 2026 */}
        <div className="relative z-10 flex flex-col gap-1.5 py-2 border-y border-stone-900/10">
          {/* Kolom 1: Pencapaian | Growth Store */}
          <div className="flex items-stretch justify-start gap-3 sm:gap-4 px-3 py-1.5 rounded-xl bg-white/65 border border-white/80 text-left">
            <div className="flex flex-col items-start justify-center gap-0.5 min-w-0">
              <span className="text-[11px] sm:text-xs font-bold text-[#1D2B45]">
                Pencapaian
              </span>
              <div className="flex flex-wrap items-baseline justify-start gap-x-1.5 gap-y-0.5 tabular-nums text-left">
                <span className="text-xs sm:text-sm font-extrabold">
                  <span className={getAchColor(activeSnapshot.storeAch2025Pct)}>
                    {formatPercentId(activeSnapshot.storeAch2025Pct)}
                  </span>
                  <span className="text-stone-400 font-semibold mx-1">vs</span>
                  <span className={getAchColor(activeSnapshot.storeAch2026Pct)}>
                    {formatPercentId(activeSnapshot.storeAch2026Pct)}
                  </span>
                </span>
                <span className="text-[10px] sm:text-[11px] text-stone-600 font-medium">
                  · {formatRupiahCompact(activeSnapshot.storeSales2025)} vs{' '}
                  {formatRupiahCompact(activeSnapshot.storeSales2026)}
                </span>
              </div>
            </div>

            <div
              aria-hidden="true"
              className="w-[1.5px] self-stretch shrink-0 bg-gradient-to-b from-transparent via-white to-transparent drop-shadow-[0_0_1.5px_rgba(29,43,69,0.24)]"
            />

            <div className="flex flex-col items-start justify-center gap-0.5 shrink-0">
              <span className="text-[11px] sm:text-xs font-bold text-[#1D2B45]">
                Growth
              </span>
              <div className="flex items-baseline gap-1.5 text-xs sm:text-sm font-extrabold tabular-nums whitespace-nowrap">
                <span className="text-[#1E4B6B]">Store</span>
                <span className={storeGrowthPct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'}>
                  {formatSignedPct(storeGrowthPct)}
                </span>
              </div>
            </div>
          </div>

          {/* Kolom 2: Perubahan Luas Area */}
          {(() => {
            const snapSqm25 = activeSnapshot.storeSqm2025 ?? data.storeSqm2025;
            const snapSqm26 = activeSnapshot.storeSqm2026 ?? data.storeSqm2026;
            const snapSqmDiff = activeSnapshot.storeSqmDiff ?? data.storeSqmDiff;
            const snapSqmChangePct = activeSnapshot.storeSqmChangePct ?? data.storeSqmChangePct;
            return (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-3 py-1.5 rounded-xl bg-white/65 border border-white/80">
                <span className="text-[11px] sm:text-xs font-bold text-[#1D2B45]">
                  Perubahan Luas Area
                </span>
                <div className="flex flex-wrap items-baseline justify-start sm:justify-end gap-x-1.5 gap-y-0.5 tabular-nums">
                  <span
                    className={`text-xs sm:text-sm font-extrabold ${
                      snapSqmChangePct < 0
                        ? 'text-[#DC2626]'
                        : snapSqmChangePct > 0
                          ? 'text-[#0E8A6D]'
                          : 'text-[#1D2B45]'
                    }`}
                  >
                    {formatSignedPct(snapSqmChangePct)}
                  </span>
                  <span
                    className={`text-[10.5px] sm:text-xs font-semibold ${
                      snapSqmDiff < 0 ? 'text-[#DC2626]' : 'text-stone-600'
                    }`}
                  >
                    ({formatSignedArea(snapSqmDiff)})
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-stone-600 font-medium">
                    · {formatAreaId(snapSqm25)} → {formatAreaId(snapSqm26)} m²
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Kolom 3: Prod. SQM 2025 vs 2026 (tanpa satuan Rp) */}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 px-3 py-1.5 rounded-xl bg-white/65 border border-white/80">
            <span className="text-[11px] sm:text-xs font-bold text-[#1D2B45]">
              Prod. SQM 2025 vs 2026
            </span>
            <div className="flex flex-wrap items-baseline justify-start sm:justify-end gap-x-1.5 gap-y-0.5 tabular-nums">
              <span className="text-xs sm:text-sm font-extrabold text-[#1D2B45]">
                {formatSqmNoRp(activeSnapshot.storeProdSqm2025)} →{' '}
                {formatSqmNoRp(activeSnapshot.storeProdSqm2026)}
                <span className="text-[10px] sm:text-[11px] font-semibold text-stone-600">
                  {prodUnitSuffix}
                </span>
              </span>
              <span
                className={`text-[10.5px] sm:text-xs font-bold ${
                  activeSnapshot.storeProdSqmChangePct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'
                }`}
              >
                ({formatSignedPct(activeSnapshot.storeProdSqmChangePct)})
              </span>
            </div>
          </div>
        </div>

        {/* 5-Row Roll-Up Department Comparison Table (Click/Tap inside to pause, click/tap outside to resume) */}
        <div className="relative z-10 w-full">
          <div className="w-full rounded-2xl overflow-hidden isolate border border-white/60 bg-white/35">
            {/* Fixed Table Header */}
            <div className="grid grid-cols-[1.28fr_0.66fr_0.66fr_1.18fr] sm:grid-cols-[1.65fr_0.9fr_0.9fr_1.35fr] items-center bg-[#24577C]/94 text-white border-b border-white/25">
              <div className="py-2.5 sm:py-3 pl-3 pr-1.5 sm:px-4 text-left text-[11px] sm:text-xs font-bold leading-tight whitespace-nowrap min-w-0">
                Luasan Area
              </div>
              <div className="py-2.5 sm:py-3 px-1.5 sm:px-3 text-right text-[11px] sm:text-xs font-bold leading-tight whitespace-nowrap min-w-0">
                2025
              </div>
              <div className="py-2.5 sm:py-3 px-1.5 sm:px-3 text-right text-[11px] sm:text-xs font-bold leading-tight whitespace-nowrap min-w-0">
                2026
              </div>
              <div className="py-2.5 sm:py-3 pl-1.5 pr-3 sm:px-4 text-right text-[11px] sm:text-xs font-bold leading-tight whitespace-nowrap min-w-0">
                <span className="sm:hidden">Prod. SQM</span>
                <span className="hidden sm:inline">Produktivitas SQM (2025 → 2026)</span>
              </div>
            </div>

            {/* Viewport: 5 rows x 76px = 380px, pauses on click/tap inside, resumes on click/tap outside */}
            <div
              ref={rollViewportRef}
              onPointerDown={() => setIsRollPaused(true)}
              className={`relative overflow-hidden bg-white/30 cursor-pointer select-none ${
                shouldRollUp
                  ? 'h-[380px] [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                  : ''
              }`}
            >
              <div
                key={activeSnapshot.key}
                className={shouldRollUp ? 'animate-scroll-up' : ''}
                style={
                  shouldRollUp
                    ? {
                        animationDuration: `${rollUpDurationSec}s`,
                        animationPlayState: isRollPaused ? 'paused' : 'running',
                      }
                    : undefined
                }
              >
                {(shouldRollUp ? [0, 1] : [0]).map((passIdx) => (
                  <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                    {sortedDepts.map((row, idx) => {
                      const altBg = idx % 2 === 1 ? 'bg-white/25' : 'bg-white/50';
                      const areaColor =
                        row.sqmChangePct > 0
                          ? 'text-[#0E8A6D]'
                          : row.sqmChangePct < 0
                            ? 'text-[#DC2626]'
                            : 'text-stone-600';
                      const prodDeltaColor =
                        row.prodSqmChangePct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]';

                      return (
                        <div
                          key={`${passIdx}-${row.groupKey}`}
                          className={`h-[76px] grid grid-cols-[1.28fr_0.66fr_0.66fr_1.18fr] sm:grid-cols-[1.65fr_0.9fr_0.9fr_1.35fr] items-center border-b border-stone-900/8 transition-colors hover:bg-white/75 ${altBg}`}
                        >
                          {/* Col 1: Baris 1 Kode Departemen, Baris 2 Nama Departemen, diikuti Perubahan Luasan Area */}
                          <div className="pl-3 pr-1.5 sm:px-4 py-1.5 min-w-0">
                            <div className="text-[11px] sm:text-xs font-extrabold text-[#1D2B45] leading-tight tabular-nums">
                              {row.groupKey}
                            </div>
                            <div className="text-[11px] sm:text-[13px] font-bold text-[#1D2B45] leading-tight truncate mt-0.5">
                              {row.deptName}
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-1 text-[9.5px] sm:text-[11px] tabular-nums leading-tight">
                              <span className="text-stone-600 font-medium">
                                {formatAreaId(row.sqm2025)}→{formatAreaId(row.sqm2026)} m²
                              </span>
                              <span className={`font-bold ${areaColor}`}>
                                ({formatSignedPct(row.sqmChangePct)})
                              </span>
                            </div>
                          </div>

                          {/* Col 2: Pencapaian 2025 (tanpa angka Rp) */}
                          <div className="px-1.5 sm:px-3 py-1.5 text-right tabular-nums min-w-0">
                            <div className={`text-[11px] sm:text-[14px] font-extrabold ${getAchColor(row.ach2025Pct)}`}>
                              {formatPercentId(row.ach2025Pct)}
                            </div>
                          </div>

                          {/* Col 3: Pencapaian 2026 (tanpa angka Rp) */}
                          <div className="px-1.5 sm:px-3 py-1.5 text-right tabular-nums min-w-0">
                            <div className={`text-[11px] sm:text-[14px] font-extrabold ${getAchColor(row.ach2026Pct)}`}>
                              {formatPercentId(row.ach2026Pct)}
                            </div>
                          </div>

                          {/* Col 4: Produktivitas SQM 2025 -> 2026 (tanpa Rp, proporsional & tidak terpotong di tepi kanan) */}
                          <div className="pl-1.5 pr-3 sm:px-4 py-1.5 text-right tabular-nums min-w-0">
                            <div className="text-[10px] sm:text-[12.5px] font-bold text-[#1D2B45] leading-tight truncate">
                              {formatSqmNoRp(row.prodSqm2025)}→{formatSqmNoRp(row.prodSqm2026)}
                            </div>
                            <div className={`mt-0.5 text-[9.5px] sm:text-[11px] font-bold leading-tight truncate ${prodDeltaColor}`}>
                              {formatSignedPct(row.prodSqmChangePct)}
                              <span className="hidden sm:inline"> · {isYtd ? 'rata-rata/m²/bln' : 'per m²'}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Card Growth: Departemen & Growth (% hitungan Jan-Nov dan update otomatis jika bulan berikutnya diupdate) */}
      <section className="overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
        />

        <div className="relative z-10">
          <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug">
            Growth Departemen
          </h2>
        </div>

        <div className="relative z-10 w-full">
          <div className="w-full text-[11px] min-[390px]:text-xs sm:text-sm rounded-xl overflow-hidden isolate border border-white/45">
            {/* Fixed Table Header (Gaya kolom identik dengan tab Departemen -> Store) */}
            <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
              <div className="py-2.5 px-2.5 sm:px-3.5 text-left whitespace-nowrap">
                Departemen
              </div>
              <div className="py-2.5 px-2.5 sm:px-3.5 text-center whitespace-nowrap">
                Growth ({growthRangeLabel})
              </div>
            </div>

            {/* Vertical Scroll-Up Viewport (4 rows x 42px = 168px, gaya tab Departemen -> Store) */}
            <div
              ref={growthRollViewportRef}
              onPointerDown={() => setIsGrowthRollPaused(true)}
              className={`scroll-up-viewport relative overflow-hidden rounded-b-[11px] bg-white/25 cursor-pointer select-none ${
                shouldGrowthRollUp
                  ? 'h-[168px] [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-16px),transparent)]'
                  : ''
              }`}
            >
              <div
                className={shouldGrowthRollUp ? 'animate-scroll-up' : ''}
                style={
                  shouldGrowthRollUp
                    ? {
                        animationDuration: `${growthRollDurationSec}s`,
                        animationPlayState: isGrowthRollPaused ? 'paused' : 'running',
                      }
                    : undefined
                }
              >
                {(shouldGrowthRollUp ? [0, 1] : [0]).map((passIdx) => (
                  <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                    {growthRows.map((row, idx) => {
                      const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                      const isPositive = row.growthPct >= 0;
                      return (
                        <div
                          key={`growth-${passIdx}-${row.groupKey}`}
                          className={`w-full h-[42px] grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-center border-b border-white/35 transition-colors hover:bg-white/60 ${altBg}`}
                        >
                          {/* Col 1: Departemen */}
                          <div className="px-2.5 sm:px-3.5 min-w-0 truncate text-left">
                            <span className="font-bold text-[#1D2B45]">
                              {row.groupKey}
                            </span>
                            <span className="text-[#1D293B] font-medium">
                              {' '}
                              · {row.deptName}
                            </span>
                          </div>

                          {/* Col 2: Growth (% Jan-Nov) */}
                          <span
                            className={`px-2.5 sm:px-3.5 text-center font-bold tabular-nums whitespace-nowrap ${
                              isPositive ? 'text-[#369E83]' : 'text-[#DC2626]'
                            }`}
                          >
                            {formatSignedPct(row.growthPct)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
