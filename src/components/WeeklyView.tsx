import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Layers,
  RefreshCw,
  Search,
  Target,
  Users,
  X,
} from 'lucide-react';
import type {
  DownloadReportPayload,
  WeeklyBasketClusterGroup,
  WeeklySmtReportPayload,
} from '../types/dashboard';
import {
  formatNumberId,
  formatPercentId,
  formatRupiahCompact,
} from '../lib/sheetsApi';

interface WeeklyViewProps {
  data?: WeeklySmtReportPayload | null;
  report?: DownloadReportPayload | null;
  onRefreshSync?: () => void;
}

type SmtFilterMode = 'all' | 'achieved' | 'below';
type ZoneFilter = 'all' | 'living' | 'sleeping' | 'dining';

function fmtPlainNoRp(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  return `${sign}${Math.round(abs).toLocaleString('id-ID')}`;
}

function fmtSignedNoRp(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}${fmtPlainNoRp(Math.abs(value))}`;
}

function fmtSignedPct(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1).replace('.', ',')}%`;
}

function fmtCompactNoRp(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(2).replace('.', ',')} Jt`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000).toLocaleString('id-ID')} Rb`;
  }
  return `${sign}${Math.round(abs).toLocaleString('id-ID')}`;
}

const CLUSTER_STYLE: Record<
  WeeklyBasketClusterGroup['id'],
  {
    cardClass: string;
    headerClass: string;
    badgeClass: string;
    labelShadowClass: string;
    itemTextClass: string;
    subTextClass: string;
    valueTextClass: string;
  }
> = {
  hijau: {
    cardClass:
      'bg-emerald-500/12 border-emerald-300/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_6px_18px_rgba(16,185,129,0.10)]',
    headerClass: 'bg-emerald-600/65 text-white',
    badgeClass: 'bg-white/22 border-white/30 text-white',
    labelShadowClass: 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]',
    itemTextClass: 'text-[#132A23]',
    subTextClass: 'text-[#1F5A45]',
    valueTextClass: 'text-[#0E7A5D]',
  },
  biru: {
    cardClass:
      'bg-sky-500/12 border-sky-300/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_6px_18px_rgba(29,91,155,0.10)]',
    headerClass: 'bg-[#1D5B9B]/65 text-white',
    badgeClass: 'bg-white/22 border-white/30 text-white',
    labelShadowClass: 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]',
    itemTextClass: 'text-[#15283D]',
    subTextClass: 'text-[#24577C]',
    valueTextClass: 'text-[#1D4E89]',
  },
  kuning: {
    cardClass:
      'bg-amber-400/14 border-amber-300/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_6px_18px_rgba(245,158,11,0.12)]',
    headerClass: 'bg-amber-400/65 text-[#1D293B]',
    badgeClass: 'bg-white/45 border-white/45 text-[#1D293B]',
    labelShadowClass: '',
    itemTextClass: 'text-[#332208]',
    subTextClass: 'text-[#7C4A03]',
    valueTextClass: 'text-[#B45309]',
  },
  merah: {
    cardClass:
      'bg-rose-500/12 border-rose-300/50 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),0_6px_18px_rgba(225,29,72,0.10)]',
    headerClass: 'bg-rose-600/65 text-white',
    badgeClass: 'bg-white/22 border-white/30 text-white',
    labelShadowClass: 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]',
    itemTextClass: 'text-[#3B1320]',
    subTextClass: 'text-[#881337]',
    valueTextClass: 'text-[#BE123C]',
  },
};

export function WeeklyView({ data, onRefreshSync }: WeeklyViewProps) {
  const [smtFilter, setSmtFilter] = useState<SmtFilterMode>('all');
  const [expandedSmtNik, setExpandedSmtNik] = useState<string | null>(null);
  const [showAllZeroDepts, setShowAllZeroDepts] = useState(false);
  const [kamusPairZone, setKamusPairZone] = useState<ZoneFilter>('all');
  const [smtKamusZone, setSmtKamusZone] = useState<ZoneFilter>('all');
  const [smtKamusSearch, setSmtKamusSearch] = useState('');
  const mtdInteractiveRef = useRef<HTMLDivElement | null>(null);

  const filteredSmts = useMemo(() => {
    if (!data?.smts) return [];
    if (smtFilter === 'achieved') {
      return data.smts.filter((s) => s.achievementPct >= data.standardPct);
    }
    if (smtFilter === 'below') {
      return data.smts.filter((s) => s.achievementPct < data.standardPct);
    }
    return data.smts;
  }, [data, smtFilter]);

  const displayedZeroDepts = useMemo(() => {
    if (!data) return [];
    return showAllZeroDepts ? data.allZeroDepts : data.top5ZeroDepts;
  }, [data, showAllZeroDepts]);

  const filteredKamusPairs = useMemo(() => {
    if (!data?.kamusPairs) return [];
    if (kamusPairZone === 'all') return data.kamusPairs;
    return data.kamusPairs.filter((p) => p.zoneId === kamusPairZone);
  }, [data, kamusPairZone]);

  const smtKamusRows = useMemo(() => {
    if (!data?.smts) return [];
    const q = smtKamusSearch.trim().toLowerCase();
    return data.smts
      .map((s) => {
        const zones = s.kamusZones || { living: 0, sleeping: 0, dining: 0 };
        const activeCount =
          smtKamusZone === 'all'
            ? s.kamusTrx || 0
            : smtKamusZone === 'living'
              ? zones.living
              : smtKamusZone === 'sleeping'
                ? zones.sleeping
                : zones.dining;
        const kamusNett = s.kamusNettSales || 0;
        const successTrx = s.kamusReceipts ?? s.kamusSessions ?? 0;
        const failedTrx =
          s.failedKamusTrx !== undefined
            ? s.failedKamusTrx
            : Math.max(0, s.receipts - successTrx);
        const successPct = s.receipts > 0 ? (successTrx / s.receipts) * 100 : 0;
        const failedPct = s.receipts > 0 ? (failedTrx / s.receipts) * 100 : 0;
        return {
          ...s,
          zones,
          activeCount,
          kamusNett,
          successTrx,
          successPct,
          failedTrx,
          failedPct,
        };
      })
      .sort(
        (a, b) =>
          b.activeCount - a.activeCount ||
          b.kamusNett - a.kamusNett ||
          b.nettSales - a.nettSales
      )
      .map((row, idx) => ({ ...row, kamusRank: idx + 1 }))
      .filter((row) => {
        if (!q) return true;
        return (
          row.fullName.toLowerCase().includes(q) ||
          row.name.toLowerCase().includes(q) ||
          row.nik.toLowerCase().includes(q)
        );
      });
  }, [data, smtKamusZone, smtKamusSearch]);

  const fallbackClusters = useMemo<WeeklyBasketClusterGroup[]>(() => {
    if (data?.basketClusters && data.basketClusters.length > 0) {
      return data.basketClusters;
    }
    const smts = data?.smts || [];
    const defs: Array<{
      id: WeeklyBasketClusterGroup['id'];
      label: string;
      rangeLabel: string;
      test: (bs: number) => boolean;
    }> = [
      { id: 'hijau', label: 'Cluster Hijau', rangeLabel: '≥ 2 Jt', test: (bs) => bs >= 2_000_000 },
      { id: 'biru', label: 'Cluster Biru', rangeLabel: '1,5 – 2 Jt', test: (bs) => bs >= 1_500_000 && bs < 2_000_000 },
      { id: 'kuning', label: 'Cluster Kuning', rangeLabel: '1 – 1,5 Jt', test: (bs) => bs >= 1_000_000 && bs < 1_500_000 },
      { id: 'merah', label: 'Cluster Merah', rangeLabel: '< 1 Jt', test: (bs) => bs > 0 && bs < 1_000_000 },
    ];
    return defs.map((cd) => {
      const members = smts
        .map((m) => ({
          ...m,
          bs: m.basketSize ?? (m.receipts > 0 ? m.nettSales / m.receipts : 0),
        }))
        .filter((m) => cd.test(m.bs))
        .sort((a, b) => b.bs - a.bs);
      const cnt = members.length;
      return {
        id: cd.id,
        label: cd.label,
        rangeLabel: cd.rangeLabel,
        smtCount: cnt,
        avgBasketSize: cnt > 0 ? members.reduce((s, m) => s + m.bs, 0) / cnt : 0,
        avgAchievementPct: cnt > 0 ? members.reduce((s, m) => s + m.achievementPct, 0) / cnt : 0,
        totalNettSales: members.reduce((s, m) => s + m.nettSales, 0),
        totalKamusTrx: members.reduce((s, m) => s + (m.kamusTrx || 0), 0),
        smts: members.map((m) => ({
          nik: m.nik,
          name: m.name,
          fullName: m.fullName,
          basketSize: m.bs,
          nettSales: m.nettSales,
          receipts: m.receipts,
          achievementPct: m.achievementPct,
          kamusTrx: m.kamusTrx || 0,
        })),
      };
    });
  }, [data]);

  const deptNameByCode = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of data?.allZeroDepts || []) {
      map[d.deptCode] = d.deptName;
    }
    return map;
  }, [data]);

  const selectedMtdSmt = useMemo(() => {
    if (!expandedSmtNik || !data?.smts) return null;
    return data.smts.find((s) => s.nik === expandedSmtNik) || null;
  }, [data, expandedSmtNik]);

  useEffect(() => {
    if (!expandedSmtNik) return;
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (mtdInteractiveRef.current && target && !mtdInteractiveRef.current.contains(target)) {
        setExpandedSmtNik(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpandedSmtNik(null);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [expandedSmtNik]);

  if (!data || !data.hasData) {
    return (
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-8 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card text-center space-y-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />
        <h2 className="relative z-10 text-lg font-bold text-[#1D2B45]">
          Data Sheet WEEKLY Belum Tersedia
        </h2>
        <p className="relative z-10 text-sm text-stone-700 max-w-md mx-auto">
          Lakukan sinkronisasi ulang Google Sheets untuk memuat data mingguan SMT, Kamus Kategori, dan Cluster Basket Size.
        </p>
        {onRefreshSync && (
          <button
            type="button"
            onClick={onRefreshSync}
            className="relative z-10 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E4B6B] hover:bg-[#163A54] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Sinkronkan Data
          </button>
        )}
      </section>
    );
  }

  const maxSmtAchv = Math.max(data.standardPct * 1.15, ...data.smts.map((s) => s.achievementPct), 55);
  const shouldScrollMtd = filteredSmts.length > 6;
  const mtdScrollDurationSec = Math.max(22, filteredSmts.length * 1.9);
  const maxPairCount = Math.max(1, ...filteredKamusPairs.map((p) => p.count));
  const shouldScrollKamusPairs = filteredKamusPairs.length > 5;
  const kamusPairsScrollDurationSec = Math.max(18, filteredKamusPairs.length * 2.2);
  const maxSmtKamusCount = Math.max(1, ...smtKamusRows.map((r) => r.activeCount));
  const shouldScrollSmtKamus = smtKamusRows.length > 7;
  const smtKamusScrollDurationSec = Math.max(24, smtKamusRows.length * 1.85);

  const totalReceiptsFallback = data.smts.reduce((s, r) => s + r.receipts, 0);
  const displayStoreReceipts = data.totalStoreReceipts || totalReceiptsFallback;
  const displayStoreBasketSize =
    data.storeBasketSize ||
    (displayStoreReceipts > 0 ? data.totalStoreNettSales / displayStoreReceipts : 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1D2B45] tracking-tight">
            Weekly SMT · {data.dateRangeLabel}
          </h1>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#1E4B6B]/12 border border-[#1E4B6B]/25 text-[11px] font-bold text-[#1E4B6B] tabular-nums">
            Standar {formatPercentId(data.standardPct)}
          </span>
        </div>

        {/* 4 KPI Summary Cards (Exact 08A Metrics) */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          <div className="rounded-2xl bg-white/62 border border-white/80 p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                Nett Sales SMT
              </span>
              <Target className="h-4 w-4 text-[#24577C]" strokeWidth={2.1} />
            </div>
            <div className="mt-1.5 text-xl sm:text-2xl font-extrabold text-[#1D2B45] tabular-nums">
              {formatRupiahCompact(data.totalNettSales)}
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-stone-600 tabular-nums">
              Target Std {data.standardPct}%: <strong className="text-[#1D2B45]">{formatRupiahCompact(data.totalWeeklyTarget)}</strong>
            </div>
          </div>

          <div className="rounded-2xl bg-white/62 border border-white/80 p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                Pencapaian vs Target {data.monthLabel}
              </span>
              <Users className="h-4 w-4 text-[#0E8A6D]" strokeWidth={2.1} />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-xl sm:text-2xl font-extrabold text-[#1D2B45]">
                {formatPercentId(data.overallAchievementPct)}
              </span>
              <span
                className={`text-xs font-extrabold ${
                  data.overallDiffPct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'
                }`}
              >
                ({fmtSignedPct(data.overallDiffPct)})
              </span>
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-stone-600 tabular-nums">
              Selisih: <strong className={data.overallDiffRp >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'}>{fmtSignedNoRp(data.overallDiffRp)}</strong> · Capai Std: {data.achievedStandardCount}/{data.totalSmt} SMT
            </div>
          </div>

          <div className="rounded-2xl bg-white/62 border border-white/80 p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                5 Dept Terbanyak Nol
              </span>
              <AlertCircle className="h-4 w-4 text-[#DC2626]" strokeWidth={2.1} />
            </div>
            <div className="mt-1.5 text-lg sm:text-xl font-extrabold text-[#DC2626] tracking-tight truncate">
              {data.top5ZeroDepts.map((d) => d.deptCode).join(', ') || '-'}
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-stone-600 tabular-nums">
              {data.top5ZeroDepts[0]
                ? `Tertinggi: ${data.top5ZeroDepts[0].deptCode} (${data.top5ZeroDepts[0].zeroSmtCount}/${data.totalSmt} SMT nol)`
                : 'Semua departemen terjual'}
            </div>
          </div>

          <div className="rounded-2xl bg-white/62 border border-white/80 p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                Kamus Kategori (U47 & 47)
              </span>
              <Layers className="h-4 w-4 text-[#24577C]" strokeWidth={2.1} />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2 tabular-nums">
              <span className="text-xl sm:text-2xl font-extrabold text-[#1D2B45]">
                {formatNumberId(data.totalKamusCount)} Trx
              </span>
              <span className="text-xs font-semibold text-[#24577C]">
                ({formatNumberId(data.totalKamusSessions)} sesi)
              </span>
            </div>
            <div className="mt-1 text-[11.5px] font-medium text-stone-600 truncate">
              {data.kamusPairs[0]
                ? `Terbanyak: ${data.kamusPairs[0].label} (${data.kamusPairs[0].count} trx)`
                : 'Belum ada transaksi pasangan'}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1 (08A): MTD */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-[16px] sm:text-lg font-bold text-[#1D2B45]">
            MTD
          </h2>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/60 border border-white/75 self-start sm:self-auto">
            {(
              [
                { id: 'all', label: `Semua (${data.totalSmt})` },
                { id: 'achieved', label: `Capai Std (${data.achievedStandardCount})` },
                { id: 'below', label: `Di Bawah Std (${data.totalSmt - data.achievedStandardCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSmtFilter(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  smtFilter === opt.id
                    ? 'bg-[#1E4B6B] text-white shadow-xs'
                    : 'text-stone-700 hover:bg-white/70'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 6-Row Running Text Scroll-Up Table + Outside-Click Wrapper */}
        <div ref={mtdInteractiveRef} className="relative z-10 space-y-3">
          <div className="overflow-x-auto rounded-2xl border border-white/65 bg-white/55">
            <div className="w-full min-w-[758px] text-[11.5px] sm:text-xs">
              {/* Fixed Header */}
              <div className="grid grid-cols-[34px_minmax(128px,1.35fr)_82px_90px_minmax(96px,0.9fr)_64px_92px_50px_122px] items-center bg-[#24577C] text-white font-bold">
                <div className="py-2.5 px-1.5 text-center whitespace-nowrap">#</div>
                <div className="py-2.5 px-2.5 text-left whitespace-nowrap">Nama SMT</div>
                <div className="py-2.5 px-2 text-right whitespace-nowrap">Nett Sales</div>
                <div className="py-2.5 px-2 text-right whitespace-nowrap">Target ({data.standardPct}%)</div>
                <div className="py-2.5 px-2 text-left whitespace-nowrap">Progres vs Std</div>
                <div className="py-2.5 px-2 text-right whitespace-nowrap">Achv</div>
                <div className="py-2.5 px-2 text-right whitespace-nowrap">Selisih ({data.standardPct}%)</div>
                <div className="py-2.5 px-1.5 text-center whitespace-nowrap">Struk</div>
                <div className="py-2.5 pl-2 pr-4 text-right whitespace-nowrap">Dept Terjual</div>
              </div>

              {/* 6-Row Scroll-Up Viewport (6 × 52px = 312px) */}
              <div
                className={`scroll-up-viewport relative overflow-hidden bg-white/25 ${
                  shouldScrollMtd
                    ? 'h-[312px] [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                    : ''
                }`}
              >
                {filteredSmts.length === 0 ? (
                  <div className="py-8 text-center text-stone-500 font-medium">
                    Belum ada SMT yang memenuhi filter ini.
                  </div>
                ) : (
                  <div
                    key={`mtd-${smtFilter}`}
                    className={shouldScrollMtd ? 'animate-scroll-up' : ''}
                    style={
                      shouldScrollMtd
                        ? { animationDuration: `${mtdScrollDurationSec}s` }
                        : undefined
                    }
                  >
                    {(shouldScrollMtd ? [0, 1] : [0]).map((passIdx) => (
                      <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                        {filteredSmts.map((smt, idx) => {
                          const isExpanded = expandedSmtNik === smt.nik;
                          const barPct = Math.min(100, (smt.achievementPct / maxSmtAchv) * 100);
                          const stdLinePct = Math.min(100, (data.standardPct / maxSmtAchv) * 100);
                          const isPass = smt.achievementPct >= data.standardPct;
                          const isNear = !isPass && smt.achievementPct >= data.standardPct * 0.7;

                          return (
                            <div
                              key={`${passIdx}-${smt.nik}`}
                              role="button"
                              tabIndex={passIdx === 1 ? -1 : 0}
                              onClick={() => setExpandedSmtNik(isExpanded ? null : smt.nik)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setExpandedSmtNik(isExpanded ? null : smt.nik);
                                }
                              }}
                              className={`h-[52px] grid grid-cols-[34px_minmax(128px,1.35fr)_82px_90px_minmax(96px,0.9fr)_64px_92px_50px_122px] items-center border-b border-stone-200/70 transition-colors cursor-pointer ${
                                isExpanded
                                  ? 'bg-[#24577C]/12'
                                  : idx % 2 === 1
                                    ? 'bg-white/40'
                                    : 'bg-white/15'
                              } hover:bg-[#24577C]/8`}
                            >
                              <div className="px-1.5 text-center font-extrabold text-[#1D2B45] tabular-nums">
                                {smt.rank}
                              </div>
                              <div className="px-2.5 min-w-0">
                                <div className="flex items-center gap-1 min-w-0">
                                  <span className="font-bold text-[#1D2B45] hover:text-[#1E4B6B] hover:underline underline-offset-2 truncate">
                                    {smt.fullName}
                                  </span>
                                  {smt.zeroDeptCount > 0 && (
                                    <span className="text-stone-400 shrink-0">
                                      {isExpanded ? (
                                        <ChevronUp className="h-3.5 w-3.5" />
                                      ) : (
                                        <ChevronDown className="h-3.5 w-3.5" />
                                      )}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="px-2 text-right font-bold text-[#1D2B45] tabular-nums whitespace-nowrap">
                                {fmtPlainNoRp(smt.nettSales)}
                              </div>
                              <div className="px-2 text-right text-stone-600 tabular-nums whitespace-nowrap">
                                {fmtPlainNoRp(smt.weeklyTarget)}
                              </div>
                              <div className="px-2">
                                <div className="relative h-2.5 rounded-full bg-stone-200/85 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-300 ${
                                      isPass
                                        ? 'bg-[#0E8A6D]'
                                        : isNear
                                          ? 'bg-[#D97706]'
                                          : 'bg-[#DC2626]'
                                    }`}
                                    style={{ width: `${Math.max(2, barPct)}%` }}
                                  />
                                  <div
                                    title={`Standar ${data.standardPct}%`}
                                    className="absolute inset-y-0 w-0.5 bg-[#1D2B45]/75"
                                    style={{ left: `${stdLinePct}%` }}
                                  />
                                </div>
                              </div>
                              <div
                                className={`px-2 text-right font-extrabold tabular-nums whitespace-nowrap ${
                                  isPass
                                    ? 'text-[#0E8A6D]'
                                    : isNear
                                      ? 'text-[#B45309]'
                                      : 'text-[#DC2626]'
                                }`}
                              >
                                {formatPercentId(smt.achievementPct)}
                              </div>
                              <div
                                className={`px-2 text-right font-semibold tabular-nums whitespace-nowrap ${
                                  smt.diffRp >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'
                                }`}
                              >
                                <div className="leading-tight">{fmtSignedNoRp(smt.diffRp)}</div>
                                <div className="text-[10px] opacity-85">{fmtSignedPct(smt.diffPct)}</div>
                              </div>
                              <div className="px-1.5 text-center font-semibold text-stone-700 tabular-nums">
                                {formatNumberId(smt.receipts)}
                              </div>
                              <div className="pl-2 pr-4 text-right tabular-nums whitespace-nowrap">
                                <span className="font-bold text-[#1D2B45]">{smt.soldDeptCount}</span>
                                <span className="text-stone-400">/{data.totalCoreDepts}</span>
                                {smt.zeroDeptCount > 0 && (
                                  <span className="ml-1 text-[10px] font-bold text-[#DC2626]">
                                    ({smt.zeroDeptCount} nol)
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Selected SMT Zero-Dept Detail Strip (Code + Nama Departemen) */}
          {selectedMtdSmt && (
            <div className="p-3.5 rounded-2xl bg-rose-50/92 border border-rose-200/85 text-xs flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 shadow-xs">
              <div className="space-y-2 min-w-0">
                <div className="font-bold text-rose-900">
                  {selectedMtdSmt.fullName} · Departemen Belum Terjual ({selectedMtdSmt.zeroDeptCount}/{data.totalCoreDepts})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedMtdSmt.zeroDeptCodes.length > 0 ? (
                    selectedMtdSmt.zeroDeptCodes.map((code) => (
                      <span
                        key={code}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-[11px]"
                      >
                        <span className="font-extrabold text-rose-700">{code}</span>
                        {deptNameByCode[code] && (
                          <>
                            <span className="text-rose-300">·</span>
                            <span className="font-semibold text-[#1D2B45]">
                              {deptNameByCode[code]}
                            </span>
                          </>
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="text-emerald-700 font-semibold">
                      Semua departemen inti sudah terjual!
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExpandedSmtNik(null)}
                aria-label="Tutup detail departemen"
                className="self-end sm:self-start p-1.5 rounded-lg text-rose-600 hover:bg-rose-100/80 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2 (08A): 2-COLUMN DETAIL (5 DEPT NOL + KAMUS KATEGORI) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: 5 Departemen Terbanyak Belum Terjual */}
        <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-4">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <h2 className="text-[15px] sm:text-base font-bold text-[#1D2B45]">
              {showAllZeroDepts
                ? `Semua Departemen Inti (${data.allZeroDepts.length})`
                : '5 Departemen Terbanyak Belum Terjual'}
            </h2>
            <button
              type="button"
              onClick={() => setShowAllZeroDepts((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-white/70 hover:bg-white/90 border border-white/80 text-xs font-bold text-[#1E4B6B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {showAllZeroDepts ? 'Tampilkan Top 5' : `Lihat Semua (${data.allZeroDepts.length})`}
            </button>
          </div>

          <div className="relative z-10 space-y-2.5">
            {displayedZeroDepts.map((deptRow) => (
              <div
                key={deptRow.deptCode}
                className="rounded-2xl bg-white/62 border border-white/80 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-6 w-6 shrink-0 rounded-lg bg-[#DC2626]/12 text-[#DC2626] text-xs font-extrabold inline-flex items-center justify-center tabular-nums">
                      {deptRow.rank}
                    </span>
                    <span className="font-extrabold text-sm text-[#1D2B45] shrink-0">
                      {deptRow.deptCode}
                    </span>
                    <span className="text-xs font-semibold text-stone-600 truncate">
                      {deptRow.deptName}
                    </span>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-xs font-extrabold text-[#DC2626]">
                      {deptRow.zeroSmtCount}/{deptRow.totalSmtCount} SMT nol
                    </span>
                    <span className="ml-2 text-[11px] font-semibold text-stone-500">
                      Store: {fmtPlainNoRp(deptRow.storeNettSales)}
                    </span>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-emerald-100/90 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#DC2626]/80"
                    style={{ width: `${Math.min(100, deptRow.zeroSharePct)}%` }}
                  />
                </div>

                {deptRow.zeroSmtNames.length > 0 && (
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    <span className="font-bold text-stone-700">Belum terjual: </span>
                    {deptRow.zeroSmtNames.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Right: Departemen (5-Row Scroll-Up) */}
        <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-4">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <h2 className="text-[15px] sm:text-base font-bold text-[#1D2B45]">
              Departemen
            </h2>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/60 border border-white/75 self-start sm:self-auto">
              {(
                [
                  { id: 'all', label: 'Semua' },
                  { id: 'living', label: 'Living' },
                  { id: 'sleeping', label: 'Sleeping' },
                  { id: 'dining', label: 'Dining' },
                ] as const
              ).map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setKamusPairZone(z.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    kamusPairZone === z.id
                      ? 'bg-[#24577C] text-white'
                      : 'text-stone-700 hover:bg-white/70'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>

          {/* 5-Row Running Text Scroll-Up Viewport (5 × 74px = 370px) */}
          <div
            className={`relative z-10 scroll-up-viewport overflow-hidden ${
              shouldScrollKamusPairs
                ? 'h-[370px] [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                : ''
            }`}
          >
            {filteredKamusPairs.length === 0 ? (
              <div className="py-10 text-center text-xs text-stone-500 font-medium">
                Belum ada pasangan departemen pada zona ini.
              </div>
            ) : (
              <div
                key={`kamus-pairs-${kamusPairZone}`}
                className={shouldScrollKamusPairs ? 'animate-scroll-up' : ''}
                style={
                  shouldScrollKamusPairs
                    ? { animationDuration: `${kamusPairsScrollDurationSec}s` }
                    : undefined
                }
              >
                {(shouldScrollKamusPairs ? [0, 1] : [0]).map((passIdx) => (
                  <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                    {filteredKamusPairs.map((pair) => {
                      const barW = maxPairCount > 0 ? (pair.count / maxPairCount) * 100 : 0;
                      const zoneColor =
                        pair.zoneId === 'living'
                          ? 'bg-[#24577C]/12 text-[#1E4B6B]'
                          : pair.zoneId === 'sleeping'
                            ? 'bg-emerald-600/12 text-emerald-800'
                            : 'bg-amber-500/15 text-amber-900';

                      return (
                        <div key={`${passIdx}-${pair.id}`} className="h-[74px] pb-2">
                          <div className="h-full rounded-xl bg-white/62 border border-white/80 px-3.5 py-2.5 flex flex-col justify-between">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-xs font-extrabold text-[#1D2B45] whitespace-nowrap">
                                  {pair.label}
                                </span>
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${zoneColor}`}>
                                  {pair.zoneName.replace(' Zone', '')}
                                </span>
                                <span className="text-[11px] text-stone-500 truncate hidden sm:inline">
                                  {pair.sublabel}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 shrink-0 tabular-nums">
                                <span className="text-xs font-extrabold text-[#1E4B6B]">
                                  {pair.count} trx
                                </span>
                                <span className="text-[11px] font-semibold text-stone-600 min-w-[66px] text-right">
                                  {fmtPlainNoRp(pair.nettSales)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-2 rounded-full bg-stone-200/80 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#24577C]"
                                  style={{ width: `${pair.count > 0 ? Math.max(4, barW) : 0}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-semibold text-stone-500 tabular-nums whitespace-nowrap">
                                Lintas struk: {pair.crossReceiptCount}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* SECTION 3 (NEW CARD): SMT KAMUS KATEGORI */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <h2 className="text-[16px] sm:text-lg font-bold text-[#1D2B45]">
            SMT Kamus Kategori
          </h2>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            {/* Search Nama SMT */}
            <div className="relative w-full sm:w-56">
              <Search
                className="h-3.5 w-3.5 text-stone-500 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={2.2}
              />
              <input
                type="text"
                value={smtKamusSearch}
                onChange={(e) => setSmtKamusSearch(e.target.value)}
                placeholder="Cari nama SMT..."
                aria-label="Cari nama SMT"
                className="w-full h-9 pl-8 pr-8 rounded-xl bg-white/70 border border-white/80 text-xs font-semibold text-[#1D2B45] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#24577C]/40 focus:bg-white/90 transition-colors"
              />
              {smtKamusSearch && (
                <button
                  type="button"
                  onClick={() => setSmtKamusSearch('')}
                  aria-label="Hapus pencarian SMT"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.3} />
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/60 border border-white/75 self-start sm:self-auto">
              {(
                [
                  { id: 'all', label: 'Semua Zona' },
                  { id: 'living', label: 'Living' },
                  { id: 'sleeping', label: 'Sleeping' },
                  { id: 'dining', label: 'Dining' },
                ] as const
              ).map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSmtKamusZone(z.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    smtKamusZone === z.id
                      ? 'bg-[#1E4B6B] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white/70'
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ranking Table (7 Kolom + Efek Running Text Scroll Up 7 Baris) */}
        <div className="relative z-10 overflow-x-auto rounded-2xl border border-white/65 bg-white/55">
          <div className="min-w-[870px] text-xs">
            {/* Fixed 7-Column Header */}
            <div className="grid grid-cols-[42px_minmax(160px,1.4fr)_140px_136px_122px_128px_138px] items-center bg-[#24577C] text-white font-bold">
              <div className="py-2.5 px-2 text-center">#</div>
              <div className="py-2.5 px-3 text-left">Nama SMT</div>
              <div className="py-2.5 px-3 text-left">Trx Kamus</div>
              <div className="py-2.5 px-2 text-center">Living · Sleeping · Dining</div>
              <div className="py-2.5 px-3 text-left">Terbanyak</div>
              <div className="py-2.5 px-3 text-right">Berhasil Trx</div>
              <div className="py-2.5 pl-3 pr-5 text-right">Gagal Trx</div>
            </div>

            {/* 7-Row Running Text Scroll-Up Viewport (7 × 52px = 364px) */}
            <div
              className={`scroll-up-viewport relative overflow-hidden bg-white/25 ${
                shouldScrollSmtKamus
                  ? 'h-[364px] [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                  : ''
              }`}
            >
              {smtKamusRows.length === 0 ? (
                <div className="py-10 text-center text-stone-500 font-medium">
                  Nama SMT &ldquo;{smtKamusSearch}&rdquo; tidak ditemukan.
                </div>
              ) : (
                <div
                  key={`${smtKamusZone}-${smtKamusSearch}`}
                  className={shouldScrollSmtKamus ? 'animate-scroll-up' : ''}
                  style={
                    shouldScrollSmtKamus
                      ? { animationDuration: `${smtKamusScrollDurationSec}s` }
                      : undefined
                  }
                >
                  {(shouldScrollSmtKamus ? [0, 1] : [0]).map((passIdx) => (
                    <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                      {smtKamusRows.map((row, idx) => {
                        const barW =
                          maxSmtKamusCount > 0 ? (row.activeCount / maxSmtKamusCount) * 100 : 0;
                        const isZero = row.activeCount === 0;
                        return (
                          <div
                            key={`${passIdx}-${row.nik}`}
                            className={`h-[52px] grid grid-cols-[42px_minmax(160px,1.4fr)_140px_136px_122px_128px_138px] items-center border-b border-stone-200/70 ${
                              isZero
                                ? 'bg-rose-50/45'
                                : idx % 2 === 1
                                  ? 'bg-white/40'
                                  : 'bg-white/15'
                            }`}
                          >
                            <div className="px-2 text-center font-extrabold text-[#1D2B45] tabular-nums">
                              {row.kamusRank}
                            </div>
                            <div className="px-3 min-w-0">
                              <div className="font-bold text-[#1D2B45] truncate leading-tight">
                                {row.fullName}
                              </div>
                              <div className="text-[10.5px] text-stone-500 tabular-nums truncate">
                                Total Sales: {fmtPlainNoRp(row.nettSales)} · {row.receipts} struk
                              </div>
                            </div>
                            <div className="px-3">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-extrabold tabular-nums w-11 shrink-0 ${
                                    isZero ? 'text-[#DC2626]' : 'text-[#1E4B6B]'
                                  }`}
                                >
                                  {row.activeCount} trx
                                </span>
                                <div className="flex-1 h-2 rounded-full bg-stone-200/85 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      isZero ? 'bg-transparent' : 'bg-[#24577C]'
                                    }`}
                                    style={{
                                      width: `${row.activeCount > 0 ? Math.max(6, barW) : 0}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="px-2 text-center tabular-nums whitespace-nowrap">
                              <span className="font-bold text-[#1E4B6B]">{row.zones.living}</span>
                              <span className="mx-1.5 text-stone-300">·</span>
                              <span className="font-bold text-emerald-700">
                                {row.zones.sleeping}
                              </span>
                              <span className="mx-1.5 text-stone-300">·</span>
                              <span className="font-bold text-amber-700">{row.zones.dining}</span>
                            </div>
                            <div className="px-3 text-stone-700 font-semibold truncate whitespace-nowrap">
                              {row.topKamusPair && row.topKamusPair !== '-' ? (
                                row.topKamusPair
                              ) : (
                                <span className="text-stone-400 font-normal">Belum ada</span>
                              )}
                            </div>
                            <div className="px-3 text-right tabular-nums whitespace-nowrap">
                              <div
                                className={`font-extrabold leading-tight ${
                                  row.successTrx > 0 ? 'text-[#0E8A6D]' : 'text-stone-400'
                                }`}
                              >
                                {formatNumberId(row.successTrx)} trx
                              </div>
                              <div className="text-[10px] text-stone-500">
                                {formatPercentId(row.successPct)} dr {row.receipts} struk
                              </div>
                            </div>
                            <div className="pl-3 pr-5 text-right tabular-nums whitespace-nowrap">
                              <div className="font-extrabold text-[#DC2626] leading-tight">
                                {formatNumberId(row.failedTrx)} trx
                              </div>
                              <div className="text-[10px] text-stone-500">
                                {formatPercentId(row.failedPct)} dr {row.receipts} struk
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 (SIMPEL): CLUSTER BASKET SIZE */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <h2 className="text-[16px] sm:text-lg font-bold text-[#1D2B45]">
            Cluster Basket Size · {data.dateRangeLabel}
          </h2>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/65 border border-white/80 text-xs font-bold text-[#1D2B45] tabular-nums whitespace-nowrap shrink-0">
            Store {formatRupiahCompact(displayStoreBasketSize)}
          </span>
        </div>

        {/* 4-Column Simple Cluster Grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
          {fallbackClusters.map((cluster) => {
            const st = CLUSTER_STYLE[cluster.id];
            return (
              <div
                key={cluster.id}
                className={`rounded-2xl overflow-hidden backdrop-blur-md backdrop-saturate-150 border border-t-white/70 border-l-white/60 p-3 flex flex-col gap-2.5 ${st.cardClass}`}
              >
                {/* Simple Cluster Pill Header */}
                <div
                  className={`self-start inline-flex items-center gap-1.5 rounded-xl backdrop-blur-md border border-white/35 px-2.5 py-1 ${st.headerClass}`}
                >
                  <span
                    className={`text-xs font-extrabold tracking-wide leading-tight whitespace-nowrap ${st.labelShadowClass}`}
                  >
                    {cluster.rangeLabel}
                  </span>
                  <span
                    className={`inline-flex items-center px-1.5 py-0.5 rounded-full border text-[10px] font-bold tabular-nums whitespace-nowrap ${st.badgeClass}`}
                  >
                    {cluster.smtCount} SMT
                  </span>
                </div>

                {/* Simple 1-Line Member List */}
                {cluster.smts.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center rounded-xl bg-white/25 border border-dashed border-white/55 py-4 text-[11px] font-medium text-stone-500">
                    Kosong
                  </div>
                ) : (
                  <ol className="flex flex-col gap-1.5 flex-1 list-none">
                    {cluster.smts.map((member) => (
                      <li
                        key={member.nik}
                        className="rounded-xl bg-white/48 backdrop-blur-sm border border-white/65 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] px-2.5 py-1.5 flex items-center justify-between gap-2"
                      >
                        <span className={`text-xs font-semibold truncate ${st.itemTextClass}`}>
                          {member.name}
                        </span>
                        <span className={`text-xs font-extrabold tabular-nums shrink-0 ${st.valueTextClass}`}>
                          {fmtCompactNoRp(member.basketSize)}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
