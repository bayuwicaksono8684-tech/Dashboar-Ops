import { useState } from 'react';
import {
  Clock,
  CreditCard,
  Layers,
  PieChart,
  TrendingUp,
} from 'lucide-react';
import type { TrenDesemberPayload } from '../types/dashboard';
import {
  formatNumberId,
  formatPercentId,
  formatRupiahCompact,
} from '../lib/sheetsApi';

interface TrenDesemberViewProps {
  data?: TrenDesemberPayload;
}

function formatAxisRp(val: number): string {
  if (val <= 0) return '0';
  if (val >= 1_000_000_000) {
    const m = val / 1_000_000_000;
    return `${m >= 10 ? m.toFixed(0) : m.toFixed(1).replace('.', ',')} M`;
  }
  const jt = val / 1_000_000;
  return `${jt >= 100 ? jt.toFixed(0) : jt.toFixed(0)} Jt`;
}

function formatSignedPct(val: number | null): string {
  if (val === null || !Number.isFinite(val)) return 'Base';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1).replace('.', ',')}%`;
}

function wowColorClass(val: number | null): string {
  if (val === null) return 'text-stone-500';
  if (val > 0) return 'text-[#0E8A6D]';
  if (val < 0) return 'text-[#DC2626]';
  return 'text-stone-600';
}

export function TrenDesemberView({ data }: TrenDesemberViewProps) {
  const [focusedSalesWeek, setFocusedSalesWeek] = useState<number>(4);
  const [hourMode, setHourMode] = useState<'avg' | 'total' | 'weekly'>('avg');
  const [selectedTrafficWeek, setSelectedTrafficWeek] = useState<number>(0); // 0 = All W1-W5
  const [focusedHour, setFocusedHour] = useState<number>(19);
  const [focusedDeptWeek, setFocusedDeptWeek] = useState<number>(4);
  const [focusedFinWeek, setFocusedFinWeek] = useState<number>(3);

  if (!data || !data.hasData) {
    return (
      <div className="rounded-[24px] p-8 backdrop-blur-xl backdrop-saturate-150 bg-white/45 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card text-center space-y-2">
        <h2 className="text-lg font-bold text-[#1D2B45]">Data Tren Desember Belum Tersedia</h2>
        <p className="text-sm text-stone-600">
          Klik tombol Sinkronisasi di pojok kanan atas untuk memuat data terbaru dari sheet TREN DESEMBER.
        </p>
      </div>
    );
  }

  const activeSalesWk =
    data.weeklySales.find((w) => w.week === focusedSalesWeek) || data.weeklySales[0];
  const activeHourRow =
    data.hourly.find((h) => h.hour === focusedHour) ||
    data.hourly.find((h) => h.hour === data.peakHourOverall.hour) ||
    data.hourly[0];
  const activeDeptWk =
    data.weeklyContribution.find((w) => w.week === focusedDeptWeek) ||
    data.weeklyContribution[0];
  const activeFinWk =
    data.weeklyFinancing.find((w) => w.week === focusedFinWeek) || data.weeklyFinancing[0];

  const weMultiplier =
    data.weekdaysAvgDailyTrx > 0
      ? data.weekendAvgDailyTrx / data.weekdaysAvgDailyTrx
      : 1;

  // ============================================================================
  // CHART 1: PERGERAKAN SALES MINGGUAN (SVG Bar + Trend Line)
  // ============================================================================
  const c1W = 640;
  const c1H = 240;
  const c1PadL = 56;
  const c1PadR = 20;
  const c1PadT = 26;
  const c1PadB = 26;
  const c1PlotW = c1W - c1PadL - c1PadR;
  const c1PlotH = c1H - c1PadT - c1PadB;
  const c1Max = Math.max(100_000_000, ...data.weeklySales.map((w) => w.salesAmount * 1.18));
  const c1Slot = c1PlotW / Math.max(1, data.weeklySales.length);
  const c1BarW = Math.min(58, c1Slot * 0.48);

  const c1Points = data.weeklySales.map((w, idx) => {
    const cx = c1PadL + idx * c1Slot + c1Slot / 2;
    const y = c1PadT + c1PlotH - (w.salesAmount / c1Max) * c1PlotH;
    return { cx, y, w };
  });

  // ============================================================================
  // CHART 2: PER HOUR (Weekdays vs Weekend OR Per Minggu W1-W5)
  // ============================================================================
  const c2W = 760;
  const c2H = 246;
  const c2PadL = 48;
  const c2PadR = 18;
  const c2PadT = 20;
  const c2PadB = 34;
  const c2PlotW = c2W - c2PadL - c2PadR;
  const c2PlotH = c2H - c2PadT - c2PadB;

  const hourSeries = data.hourly.map((h) => {
    if (hourMode === 'avg') {
      return {
        hour: h.hour,
        label: h.label,
        a: h.weekdaysAvgPerDay,
        b: h.weekendAvgPerDay,
        single: 0,
      };
    }
    if (hourMode === 'total') {
      return {
        hour: h.hour,
        label: h.label,
        a: h.weekdaysTransactions,
        b: h.weekendTransactions,
        single: 0,
      };
    }
    const wkVal =
      selectedTrafficWeek === 0
        ? h.totalTransactions
        : h.byWeek[selectedTrafficWeek]?.transactions || 0;
    return {
      hour: h.hour,
      label: h.label,
      a: wkVal,
      b: 0,
      single: wkVal,
    };
  });

  const c2Max = Math.max(
    1,
    ...hourSeries.map((pt) =>
      hourMode === 'weekly' ? pt.single * 1.16 : Math.max(pt.a, pt.b) * 1.16
    )
  );
  const c2StepX =
    hourSeries.length > 1 ? c2PlotW / (hourSeries.length - 1) : c2PlotW;
  const c2GetX = (idx: number) =>
    hourSeries.length === 1 ? c2PadL + c2PlotW / 2 : c2PadL + idx * c2StepX;
  const c2GetY = (v: number) => c2PadT + c2PlotH - (v / c2Max) * c2PlotH;

  const c2LineA = hourSeries
    .map((pt, i) => `${c2GetX(i).toFixed(1)},${c2GetY(pt.a).toFixed(1)}`)
    .join(' ');
  const c2LineB = hourSeries
    .map((pt, i) => `${c2GetX(i).toFixed(1)},${c2GetY(pt.b).toFixed(1)}`)
    .join(' ');
  const c2AreaB =
    hourSeries.length > 1 && hourMode !== 'weekly'
      ? `M ${c2GetX(0).toFixed(1)},${(c2PadT + c2PlotH).toFixed(1)} ` +
        hourSeries.map((pt, i) => `L ${c2GetX(i).toFixed(1)},${c2GetY(pt.b).toFixed(1)}`).join(' ') +
        ` L ${c2GetX(hourSeries.length - 1).toFixed(1)},${(c2PadT + c2PlotH).toFixed(1)} Z`
      : '';

  // ============================================================================
  // CHART 4: DEPARTEMEN (Furniture vs Aksesoris Weekly Value & Growth)
  // ============================================================================
  const c4W = 540;
  const c4H = 236;
  const c4PadL = 54;
  const c4PadR = 16;
  const c4PadT = 22;
  const c4PadB = 24;
  const c4PlotW = c4W - c4PadL - c4PadR;
  const c4PlotH = c4H - c4PadT - c4PadB;
  const c4Max = Math.max(
    100_000_000,
    ...data.weeklyContribution.map(
      (w) => Math.max(w.furnitureSales, w.aksesorisSales) * 1.18
    )
  );
  const c4Slot = c4PlotW / Math.max(1, data.weeklyContribution.length);
  const c4BarW = Math.min(26, c4Slot * 0.28);

  // ============================================================================
  // CHART 5: FINANCING (Dana Kini & Rupa-Rupa Weekly Transactions)
  // ============================================================================
  const c5W = 640;
  const c5H = 236;
  const c5PadL = 42;
  const c5PadR = 20;
  const c5PadT = 24;
  const c5PadB = 24;
  const c5PlotW = c5W - c5PadL - c5PadR;
  const c5PlotH = c5H - c5PadT - c5PadB;
  const c5Max = Math.max(
    10,
    ...data.weeklyFinancing.map(
      (w) => Math.max(w.danaKiniTransactions, w.ruparupaTransactions) * 1.2
    )
  );
  const c5Slot = c5PlotW / Math.max(1, data.weeklyFinancing.length);
  const c5BarW = Math.min(30, c5Slot * 0.26);

  // Donut for December Contribution
  const donutR = 46;
  const donutCirc = 2 * Math.PI * donutR;
  const furnArc = (data.decemberContribution.furniturePct / 100) * donutCirc;
  const aksArc = (data.decemberContribution.aksesorisPct / 100) * donutCirc;
  const otherArc = Math.max(0, donutCirc - furnArc - aksArc);

  return (
    <div className="space-y-6">
      {/* Executive Header & 4-KPI Summary Strip */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-4 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-4 sm:space-y-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1.5 sm:gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1D2B45] tracking-tight">
              Tren {data.periodLabel}
            </h1>
          </div>
          <div className="text-xs font-semibold text-[#1E4B6B] tabular-nums">
            {formatNumberId(data.totalTransactions)} Trx · {formatNumberId(data.totalTrafficTransactions)} Traffic Trx
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 pt-3 border-t border-white/55">
          <div className="rounded-2xl bg-white/55 border border-white/70 px-2.5 sm:px-4 py-2.5 sm:py-3 flex flex-col justify-between gap-1 min-w-0">
            <div className="text-[9.5px] sm:text-[11px] font-semibold text-stone-600 whitespace-nowrap tracking-tight">
              Total Sales {data.periodLabel}
            </div>
            <div className="text-[12.5px] sm:text-lg lg:text-xl font-extrabold text-[#1E4B6B] tabular-nums whitespace-nowrap tracking-tight">
              {formatRupiahCompact(data.totalSales)}
            </div>
            <div className="text-[9px] sm:text-[11px] text-stone-600 tabular-nums whitespace-nowrap tracking-tight">
              Avg {formatRupiahCompact(data.totalSales / (data.weekdaysDays + data.weekendDays))}/hr
            </div>
          </div>

          <div className="rounded-2xl bg-white/55 border border-white/70 px-2.5 sm:px-4 py-2.5 sm:py-3 flex flex-col justify-between gap-1 min-w-0">
            <div className="text-[9.5px] sm:text-[11px] font-semibold text-stone-600 whitespace-nowrap tracking-tight">
              Puncak Mingguan
            </div>
            <div className="text-[12.5px] sm:text-lg lg:text-xl font-extrabold text-[#1D2B45] tabular-nums whitespace-nowrap tracking-tight">
              {data.peakWeek.label} · {formatRupiahCompact(data.peakWeek.salesAmount)}
            </div>
            <div className="text-[9px] sm:text-[11px] text-[#0E8A6D] font-semibold tabular-nums whitespace-nowrap tracking-tight">
              {data.peakWeek.rangeLabel} ({formatPercentId(data.peakWeek.sharePct)})
            </div>
          </div>

          <div className="rounded-2xl bg-white/55 border border-white/70 px-2.5 sm:px-4 py-2.5 sm:py-3 flex flex-col justify-between gap-1 min-w-0">
            <div className="text-[9.5px] sm:text-[11px] font-semibold text-stone-600 whitespace-nowrap tracking-tight">
              Furniture vs Aksesoris
            </div>
            <div className="text-[12.5px] sm:text-lg lg:text-xl font-extrabold text-[#1D2B45] tabular-nums whitespace-nowrap tracking-tight">
              {formatPercentId(data.decemberContribution.furniturePct)} /{' '}
              {formatPercentId(data.decemberContribution.aksesorisPct)}
            </div>
            <div className="text-[9px] sm:text-[11px] text-stone-600 tabular-nums whitespace-nowrap tracking-tight">
              F {formatRupiahCompact(data.decemberContribution.furnitureSales)} · A{' '}
              {formatRupiahCompact(data.decemberContribution.aksesorisSales)}
            </div>
          </div>

          <div className="rounded-2xl bg-white/55 border border-white/70 px-2.5 sm:px-4 py-2.5 sm:py-3 flex flex-col justify-between gap-1 min-w-0">
            <div className="text-[9.5px] sm:text-[11px] font-semibold text-stone-600 whitespace-nowrap tracking-tight">
              Dana Kini & Rupa-Rupa
            </div>
            <div className="text-[12.5px] sm:text-lg lg:text-xl font-extrabold text-[#1D2B45] tabular-nums whitespace-nowrap tracking-tight">
              {formatNumberId(data.financingTotals.danaKiniTransactions)} &{' '}
              {formatNumberId(data.financingTotals.ruparupaTransactions)} Trx
            </div>
            <div className="text-[9px] sm:text-[11px] text-stone-600 tabular-nums whitespace-nowrap tracking-tight">
              Total {formatRupiahCompact(data.financingTotals.danaKiniAmount + data.financingTotals.ruparupaAmount)}
            </div>
          </div>
        </div>
      </section>

      {/* CARD 1: PERGERAKAN SALES */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-5 sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
        />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-[#1E4B6B]/12 border border-[#1E4B6B]/20 text-[#1E4B6B] flex items-center justify-center shrink-0">
              <TrendingUp className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="text-base sm:text-[17px] font-bold text-[#1D2B45] leading-snug">
                Pergerakan Sales
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-stone-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#24577C] inline-block" />
              Value Mingguan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#E58A20] inline-block" />
              Puncak ({data.peakWeek.label})
            </span>
          </div>
        </div>

        {/* Focused Week Detail Strip */}
        {activeSalesWk && (
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 bg-white/55 backdrop-blur-md border border-white/70 rounded-xl px-3.5 py-2.5 text-xs tabular-nums">
            <div className="flex items-center gap-2 font-bold text-[#1D2B45]">
              <span>{activeSalesWk.label}</span>
              <span className="text-stone-400">·</span>
              <span className="font-semibold text-stone-600">
                {activeSalesWk.rangeLabel} ({activeSalesWk.daysCount} hari)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span>
                Sales:{' '}
                <strong className="text-[#1E4B6B]">
                  {formatRupiahCompact(activeSalesWk.salesAmount)}
                </strong>
              </span>
              <span>
                Avg/Hari:{' '}
                <strong className="text-[#1D2B45]">
                  {formatRupiahCompact(activeSalesWk.dailyAvgSales)}
                </strong>
              </span>
              <span>
                Share:{' '}
                <strong className="text-[#1D2B45]">
                  {formatPercentId(activeSalesWk.sharePct)}
                </strong>
              </span>
              <span className={`font-extrabold ${wowColorClass(activeSalesWk.wowGrowthPct)}`}>
                WoW {formatSignedPct(activeSalesWk.wowGrowthPct)}
              </span>
            </div>
          </div>
        )}

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* SVG Bar + Line Chart */}
          <div className="lg:col-span-8">
            <svg
              viewBox={`0 0 ${c1W} ${c1H}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Grafik pergerakan sales mingguan Desember 2025"
            >
              <defs>
                <linearGradient id="trenSalesBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#24577C" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.58" />
                </linearGradient>
                <linearGradient id="trenPeakBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E58A20" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = c1PadT + c1PlotH - t * c1PlotH;
                return (
                  <g key={t}>
                    <line
                      x1={c1PadL}
                      y1={y}
                      x2={c1W - c1PadR}
                      y2={y}
                      stroke={t === 0 ? 'rgba(29,43,69,0.22)' : 'rgba(29,43,69,0.1)'}
                      strokeDasharray={t === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={c1PadL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-[#334155] text-[10.5px] font-medium tabular-nums"
                    >
                      {formatAxisRp(c1Max * t)}
                    </text>
                  </g>
                );
              })}

              {/* Bars */}
              {c1Points.map(({ cx, y, w }) => {
                const bh = Math.max(4, c1PadT + c1PlotH - y);
                const isPeak = w.week === data.peakWeek.week;
                const isFocused = w.week === focusedSalesWeek;
                return (
                  <g
                    key={w.week}
                    className="cursor-pointer"
                    onMouseEnter={() => setFocusedSalesWeek(w.week)}
                    onClick={() => setFocusedSalesWeek(w.week)}
                  >
                    <rect
                      x={cx - c1BarW / 2}
                      y={y}
                      width={c1BarW}
                      height={bh}
                      rx={8}
                      fill={isPeak ? 'url(#trenPeakBarGrad)' : 'url(#trenSalesBarGrad)'}
                      opacity={isFocused ? 1 : 0.78}
                      stroke={isFocused ? '#1D2B45' : 'none'}
                      strokeWidth={isFocused ? 1.5 : 0}
                    />
                    <text
                      x={cx}
                      y={y - 7}
                      textAnchor="middle"
                      className={`text-[11px] font-extrabold tabular-nums ${
                        isPeak ? 'fill-[#B45309]' : 'fill-[#1E4B6B]'
                      }`}
                    >
                      {formatRupiahCompact(w.salesAmount)}
                    </text>
                    <text
                      x={cx}
                      y={c1PadT + c1PlotH + 18}
                      textAnchor="middle"
                      className={`text-[11.5px] ${
                        isFocused ? 'fill-[#1D2B45] font-extrabold' : 'fill-[#334155] font-semibold'
                      }`}
                    >
                      {w.label}
                    </text>
                  </g>
                );
              })}

              {/* Connecting Trend Polyline */}
              <polyline
                fill="none"
                stroke="#0F294A"
                strokeWidth={2}
                strokeDasharray="4 3"
                strokeLinejoin="round"
                points={c1Points.map((p) => `${p.cx.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                className="pointer-events-none"
              />
              {c1Points.map(({ cx, y, w }) => (
                <circle
                  key={`dot-${w.week}`}
                  cx={cx}
                  cy={y}
                  r={w.week === focusedSalesWeek ? 4.5 : 3}
                  fill="#FFFFFF"
                  stroke={w.week === data.peakWeek.week ? '#D97706' : '#0F294A'}
                  strokeWidth={2}
                  className="pointer-events-none"
                />
              ))}
            </svg>
          </div>

          {/* Weekly Compact Ledger */}
          <div className="lg:col-span-4 space-y-2">
            {data.weeklySales.map((w) => {
              const isSelected = w.week === focusedSalesWeek;
              return (
                <button
                  key={w.week}
                  type="button"
                  onClick={() => setFocusedSalesWeek(w.week)}
                  className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-white/80 border-[#1E4B6B]/45 shadow-xs'
                      : 'bg-white/40 border-white/60 hover:bg-white/65'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1D2B45]">
                      {w.label}{' '}
                      <span className="font-medium text-stone-500">({w.rangeLabel})</span>
                    </div>
                    <div className="text-[11px] text-stone-600 tabular-nums">
                      {formatNumberId(w.transactions)} trx · Avg {formatRupiahCompact(w.dailyAvgSales)}/hr
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <div className="text-[13px] font-extrabold text-[#1E4B6B]">
                      {formatRupiahCompact(w.salesAmount)}
                    </div>
                    <div className={`text-[11px] font-bold ${wowColorClass(w.wowGrowthPct)}`}>
                      {formatSignedPct(w.wowGrowthPct)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CARD 2: PER HOUR (WEEKDAYS VS WEEKEND DI TIAP JAMNYA) */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-4 sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-hidden">
            <span className="h-9 w-9 rounded-xl bg-[#0E8A6D]/12 border border-[#0E8A6D]/20 text-[#0E8A6D] flex items-center justify-center shrink-0">
              <Clock className="h-4.5 w-4.5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0 flex-1 overflow-hidden">
              <h2 className="text-[14px] sm:text-[17px] font-bold text-[#1D2B45] leading-snug whitespace-nowrap">
                Per Hour · Weekdays vs Weekend
              </h2>
              <div className="scroll-left-viewport relative overflow-hidden whitespace-nowrap mt-0.5">
                <div className="animate-scroll-left per-hour-marquee-duration text-xs text-stone-600">
                  <span className="inline-block pr-10">
                    Pergerakan transaksi tiap jam operasional ({data.weekdaysDays} Weekdays vs {data.weekendDays} Weekend · Weekend{' '}
                    {weMultiplier.toFixed(1).replace('.', ',')}× lebih padat/hari)
                  </span>
                  <span aria-hidden="true" className="inline-block pr-10">
                    Pergerakan transaksi tiap jam operasional ({data.weekdaysDays} Weekdays vs {data.weekendDays} Weekend · Weekend{' '}
                    {weMultiplier.toFixed(1).replace('.', ',')}× lebih padat/hari)
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center shrink-0">
            <div className="inline-flex items-center p-1 rounded-xl bg-white/65 border border-white/75">
              {(
                [
                  { id: 'avg', label: 'Rata-rata / Hari' },
                  { id: 'total', label: 'Total Trx' },
                  { id: 'weekly', label: 'Per Minggu' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setHourMode(m.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] sm:text-[11.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    hourMode === m.id
                      ? 'bg-[#1E4B6B] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white/70'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sub-filter when in Per Minggu mode */}
        {hourMode === 'weekly' && (
          <div className="relative z-10 flex flex-wrap items-center gap-1.5">
            {[
              { id: 0, label: 'Semua (W1–W5)' },
              { id: 1, label: 'Week 1' },
              { id: 2, label: 'Week 2' },
              { id: 3, label: 'Week 3' },
              { id: 4, label: 'Week 4' },
              { id: 5, label: 'Week 5' },
            ].map((wk) => (
              <button
                key={wk.id}
                type="button"
                onClick={() => setSelectedTrafficWeek(wk.id)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedTrafficWeek === wk.id
                    ? 'bg-[#1E4B6B] text-white border-[#1E4B6B]'
                    : 'bg-white/55 text-stone-700 border-white/70 hover:bg-white/80'
                }`}
              >
                {wk.label}
              </button>
            ))}
          </div>
        )}

        {/* Legend + Focused Hour Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 bg-white/55 backdrop-blur-md border border-white/70 rounded-xl px-3.5 py-2.5 text-xs tabular-nums">
          <div className="flex flex-nowrap items-center gap-2.5 sm:gap-3.5 text-[10.5px] sm:text-xs whitespace-nowrap">
            {hourMode !== 'weekly' ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-bold text-[#1E4B6B] whitespace-nowrap">
                  <span className="w-2.5 sm:w-3 h-0.5 bg-[#24577C] rounded-full inline-block shrink-0" />
                  Weekdays ({data.weekdaysAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hr)
                </span>
                <span className="inline-flex items-center gap-1.5 font-bold text-[#D97706] whitespace-nowrap">
                  <span className="w-2.5 sm:w-3 h-0.5 bg-[#E58A20] rounded-full inline-block shrink-0" />
                  Weekend ({data.weekendAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hr)
                </span>
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-bold text-[#1E4B6B] whitespace-nowrap">
                <span className="w-3 h-0.5 bg-[#24577C] rounded-full inline-block shrink-0" />
                Traffic Transaksi {selectedTrafficWeek === 0 ? 'Total Desember' : `Week ${selectedTrafficWeek}`}
              </span>
            )}
          </div>

          {activeHourRow && (
            <div className="flex flex-wrap items-center gap-3 font-semibold text-stone-700">
              <span className="font-extrabold text-[#1D2B45]">Jam {activeHourRow.label}</span>
              {hourMode === 'avg' ? (
                <>
                  <span>
                    WD:{' '}
                    <strong className="text-[#1E4B6B]">
                      {activeHourRow.weekdaysAvgPerDay.toFixed(1).replace('.', ',')} trx/hr
                    </strong>
                  </span>
                  <span>
                    WE:{' '}
                    <strong className="text-[#D97706]">
                      {activeHourRow.weekendAvgPerDay.toFixed(1).replace('.', ',')} trx/hr
                    </strong>
                  </span>
                </>
              ) : hourMode === 'total' ? (
                <>
                  <span>
                    WD:{' '}
                    <strong className="text-[#1E4B6B]">
                      {formatNumberId(activeHourRow.weekdaysTransactions)} trx
                    </strong>
                  </span>
                  <span>
                    WE:{' '}
                    <strong className="text-[#D97706]">
                      {formatNumberId(activeHourRow.weekendTransactions)} trx
                    </strong>
                  </span>
                </>
              ) : (
                <span>
                  Trx:{' '}
                  <strong className="text-[#1E4B6B]">
                    {formatNumberId(
                      selectedTrafficWeek === 0
                        ? activeHourRow.totalTransactions
                        : activeHourRow.byWeek[selectedTrafficWeek]?.transactions || 0
                    )}{' '}
                    trx
                  </strong>
                </span>
              )}
              <span>
                Amount:{' '}
                <strong className="text-[#0E8A6D]">
                  {formatRupiahCompact(
                    hourMode === 'weekly' && selectedTrafficWeek > 0
                      ? activeHourRow.byWeek[selectedTrafficWeek]?.amount || 0
                      : activeHourRow.totalAmount
                  )}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* SVG Dual-Line / Traffic Chart */}
        <div className="relative z-10 w-full">
          <svg
            viewBox={`0 0 ${c2W} ${c2H}`}
            className="w-full h-auto block select-none"
            role="img"
            aria-label="Grafik transaksi per jam Weekdays dan Weekend Desember 2025"
          >
            <defs>
              <linearGradient id="weAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E58A20" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#E58A20" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="wdAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#24577C" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#24577C" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Golden Window highlight band (14:00 - 21:00) */}
            {(() => {
              const iStart = hourSeries.findIndex((h) => h.hour === 14);
              const iEnd = hourSeries.findIndex((h) => h.hour === 21);
              if (iStart < 0 || iEnd < 0) return null;
              const x1 = c2GetX(iStart);
              const x2 = c2GetX(iEnd);
              return (
                <g>
                  <rect
                    x={x1}
                    y={c2PadT}
                    width={Math.max(0, x2 - x1)}
                    height={c2PlotH}
                    fill="#F59E0B"
                    opacity={0.07}
                    rx={6}
                  />
                  <text
                    x={(x1 + x2) / 2}
                    y={c2PadT + 12}
                    textAnchor="middle"
                    className="fill-[#B45309] text-[10px] font-bold"
                  >
                    Golden Window 14:00–21:00 ({formatPercentId(data.goldenWindowSharePct)} trx)
                  </text>
                </g>
              );
            })()}

            {/* Horizontal Grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = c2PadT + c2PlotH - t * c2PlotH;
              const v = c2Max * t;
              return (
                <g key={t}>
                  <line
                    x1={c2PadL}
                    y1={y}
                    x2={c2W - c2PadR}
                    y2={y}
                    stroke={t === 0 ? 'rgba(29,43,69,0.22)' : 'rgba(29,43,69,0.1)'}
                    strokeDasharray={t === 0 ? undefined : '3 3'}
                  />
                  <text
                    x={c2PadL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-[#334155] text-[10px] font-medium tabular-nums"
                  >
                    {hourMode === 'avg' ? v.toFixed(0) : Math.round(v).toLocaleString('id-ID')}
                  </text>
                </g>
              );
            })}

            {/* Area under Weekend / Single */}
            {c2AreaB && <path d={c2AreaB} fill="url(#weAreaGrad)" />}
            {hourMode === 'weekly' && hourSeries.length > 1 && (
              <path
                d={
                  `M ${c2GetX(0).toFixed(1)},${(c2PadT + c2PlotH).toFixed(1)} ` +
                  hourSeries
                    .map((pt, i) => `L ${c2GetX(i).toFixed(1)},${c2GetY(pt.single).toFixed(1)}`)
                    .join(' ') +
                  ` L ${c2GetX(hourSeries.length - 1).toFixed(1)},${(c2PadT + c2PlotH).toFixed(1)} Z`
                }
                fill="url(#wdAreaGrad)"
              />
            )}

            {/* Focused Vertical Line */}
            {hourSeries.map((pt, i) =>
              pt.hour === focusedHour ? (
                <line
                  key={`v-${pt.hour}`}
                  x1={c2GetX(i)}
                  y1={c2PadT}
                  x2={c2GetX(i)}
                  y2={c2PadT + c2PlotH}
                  stroke="#1E4B6B"
                  strokeOpacity={0.28}
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                />
              ) : null
            )}

            {/* Lines */}
            {hourSeries.length > 1 && (
              <polyline
                fill="none"
                stroke="#24577C"
                strokeWidth={2.6}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={c2LineA}
              />
            )}
            {hourMode !== 'weekly' && hourSeries.length > 1 && (
              <polyline
                fill="none"
                stroke="#E58A20"
                strokeWidth={2.6}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={c2LineB}
              />
            )}

            {/* Dots & X-Axis */}
            {hourSeries.map((pt, i) => {
              const x = c2GetX(i);
              const isFocus = pt.hour === focusedHour;
              return (
                <g key={pt.hour}>
                  <circle
                    cx={x}
                    cy={c2GetY(pt.a)}
                    r={isFocus ? 5 : 3.2}
                    fill={isFocus ? '#24577C' : '#FFFFFF'}
                    stroke="#24577C"
                    strokeWidth={2}
                  />
                  {hourMode !== 'weekly' && (
                    <circle
                      cx={x}
                      cy={c2GetY(pt.b)}
                      r={isFocus ? 5 : 3.2}
                      fill={isFocus ? '#E58A20' : '#FFFFFF'}
                      stroke="#E58A20"
                      strokeWidth={2}
                    />
                  )}
                  <text
                    x={x}
                    y={c2H - 8}
                    textAnchor="middle"
                    className={`text-[10.5px] tabular-nums ${
                      isFocus ? 'fill-[#1D2B45] font-extrabold' : 'fill-[#334155] font-medium'
                    }`}
                  >
                    {String(pt.hour).padStart(2, '0')}
                  </text>
                  <rect
                    x={x - c2StepX / 2}
                    y={c2PadT}
                    width={Math.max(18, c2StepX)}
                    height={c2PlotH + c2PadB}
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setFocusedHour(pt.hour)}
                    onClick={() => setFocusedHour(pt.hour)}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* 3 Compact Peak Callouts */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
          <div className="rounded-xl bg-white/50 border border-white/65 px-3 xl:px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] xl:text-xs font-semibold text-stone-600 whitespace-nowrap shrink-0">
              Peak Jam Keseluruhan
            </span>
            <span className="text-[11px] xl:text-xs font-extrabold text-[#1D2B45] tabular-nums whitespace-nowrap text-right">
              {data.peakHourOverall.label} ({formatNumberId(data.peakHourOverall.transactions)} trx)
            </span>
          </div>
          <div className="rounded-xl bg-white/50 border border-white/65 px-3 xl:px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] xl:text-xs font-semibold text-stone-600 whitespace-nowrap shrink-0">
              Rata-rata Weekdays
            </span>
            <span className="text-[11px] xl:text-xs font-extrabold text-[#1E4B6B] tabular-nums whitespace-nowrap text-right">
              {data.weekdaysAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hr ·{' '}
              {formatRupiahCompact(data.weekdaysAvgDailySales)}
            </span>
          </div>
          <div className="rounded-xl bg-white/50 border border-white/65 px-3 xl:px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] xl:text-xs font-semibold text-stone-600 whitespace-nowrap shrink-0">
              Rata-rata Weekend
            </span>
            <span className="text-[11px] xl:text-xs font-extrabold text-[#D97706] tabular-nums whitespace-nowrap text-right">
              {data.weekendAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hr ·{' '}
              {formatRupiahCompact(data.weekendAvgDailySales)}
            </span>
          </div>
        </div>
      </section>

      {/* ROW 3: CARD 3 (KONTRIBUSI) + CARD 4 (DEPARTEMEN) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* CARD 3: KONTRIBUSI FURNITURE & AKSESORIS */}
        <section className="lg:col-span-6 relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-5 sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card flex flex-col justify-between space-y-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
          />

          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="h-9 w-9 rounded-xl bg-amber-500/14 border border-amber-500/25 text-amber-800 flex items-center justify-center shrink-0">
                <PieChart className="h-4.5 w-4.5" strokeWidth={2.2} />
              </span>
              <div>
                <h2 className="text-base sm:text-[17px] font-bold text-[#1D2B45] leading-snug">
                  Kontribusi Furniture & Aksesoris
                </h2>
              </div>
            </div>

            {/* Total December Donut + Breakdown */}
            <div className="rounded-2xl bg-white/55 border border-white/70 p-4 flex flex-col sm:flex-row items-center gap-4">
              <div className="relative w-28 h-28 shrink-0">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r={donutR}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="14"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={donutR}
                    fill="none"
                    stroke="#1E4B6B"
                    strokeWidth="14"
                    strokeDasharray={`${furnArc} ${donutCirc}`}
                    strokeDashoffset={0}
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r={donutR}
                    fill="none"
                    stroke="#E58A20"
                    strokeWidth="14"
                    strokeDasharray={`${aksArc} ${donutCirc}`}
                    strokeDashoffset={-furnArc}
                  />
                  {otherArc > 1 && (
                    <circle
                      cx="60"
                      cy="60"
                      r={donutR}
                      fill="none"
                      stroke="#94A3B8"
                      strokeWidth="14"
                      strokeDasharray={`${otherArc} ${donutCirc}`}
                      strokeDashoffset={-(furnArc + aksArc)}
                    />
                  )}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                    Des 25
                  </span>
                  <span className="text-sm font-extrabold text-[#1D2B45] tabular-nums">
                    {formatRupiahCompact(data.decemberContribution.totalSales)}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-2 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-bold text-[#1D2B45]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#1E4B6B]" />
                    Furniture
                  </span>
                  <span className="font-extrabold text-[#1E4B6B]">
                    {formatPercentId(data.decemberContribution.furniturePct)} ·{' '}
                    {formatRupiahCompact(data.decemberContribution.furnitureSales)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-bold text-[#1D2B45]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E58A20]" />
                    Aksesoris
                  </span>
                  <span className="font-extrabold text-[#C26D0E]">
                    {formatPercentId(data.decemberContribution.aksesorisPct)} ·{' '}
                    {formatRupiahCompact(data.decemberContribution.aksesorisSales)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-stone-600">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#94A3B8]" />
                    Lainnya (Service/KELS)
                  </span>
                  <span className="font-semibold">
                    {formatPercentId(data.decemberContribution.otherPct)} ·{' '}
                    {formatRupiahCompact(data.decemberContribution.otherSales)}
                  </span>
                </div>
              </div>
            </div>

            {/* Weekly Stacked Contribution Bars */}
            <div className="space-y-2.5">
              {data.weeklyContribution.map((w) => (
                <div key={w.week} className="space-y-1">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-bold text-[#1D2B45]">
                      {w.label}{' '}
                      <span className="font-medium text-stone-500">({w.rangeLabel})</span>
                    </span>
                    <span className="font-semibold text-stone-700">
                      <span className="text-[#1E4B6B] font-bold">
                        Furn {formatPercentId(w.furniturePct)}
                      </span>{' '}
                      ·{' '}
                      <span className="text-[#C26D0E] font-bold">
                        Aks {formatPercentId(w.aksesorisPct)}
                      </span>
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full overflow-hidden bg-stone-200/75 flex">
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, w.furniturePct))}%` }}
                      className="bg-[#1E4B6B] h-full transition-all duration-300"
                      title={`Furniture ${formatPercentId(w.furniturePct)} (${formatRupiahCompact(w.furnitureSales)})`}
                    />
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, w.aksesorisPct))}%` }}
                      className="bg-[#E58A20] h-full transition-all duration-300"
                      title={`Aksesoris ${formatPercentId(w.aksesorisPct)} (${formatRupiahCompact(w.aksesorisSales)})`}
                    />
                    <div
                      style={{ width: `${Math.max(0, Math.min(100, w.otherPct))}%` }}
                      className="bg-[#94A3B8] h-full transition-all duration-300"
                      title={`Lainnya ${formatPercentId(w.otherPct)}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-2 border-t border-white/50 flex items-center justify-between text-[11.5px] font-semibold text-stone-600 tabular-nums">
            <span>Rasio murni Furniture : Aksesoris</span>
            <span className="text-[#1D2B45] font-extrabold">
              {formatPercentId(data.decemberContribution.furnitureShareFaPct)} :{' '}
              {formatPercentId(data.decemberContribution.aksesorisShareFaPct)}
            </span>
          </div>
        </section>

        {/* CARD 4: DEPARTEMEN (PENINGKATAN SALES FURNITURE & AKSESORIS) */}
        <section className="lg:col-span-6 relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-4 sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card flex flex-col justify-between space-y-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
          />

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-xl bg-[#24577C]/12 border border-[#24577C]/20 text-[#24577C] flex items-center justify-center shrink-0">
                  <Layers className="h-4.5 w-4.5" strokeWidth={2.2} />
                </span>
                <div>
                  <h2 className="text-base sm:text-[17px] font-bold text-[#1D2B45] leading-snug">
                    Departemen · Furniture & Aksesoris
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-semibold text-stone-700">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#1E4B6B] inline-block" />
                  Furniture
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#E58A20] inline-block" />
                  Aksesoris
                </span>
              </div>
            </div>

            {/* Focused Dept Week Strip */}
            {activeDeptWk && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 bg-white/55 backdrop-blur-md border border-white/70 rounded-xl px-3 sm:px-3.5 py-2 text-[11.5px] sm:text-xs tabular-nums">
                <span className="font-bold text-[#1D2B45] whitespace-nowrap">
                  {activeDeptWk.label} ({activeDeptWk.rangeLabel})
                </span>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="whitespace-nowrap">
                    Furn:{' '}
                    <strong className="text-[#1E4B6B]">
                      {formatRupiahCompact(activeDeptWk.furnitureSales)}
                    </strong>{' '}
                    <span className={`font-bold ${wowColorClass(activeDeptWk.furnitureWowPct)}`}>
                      ({formatSignedPct(activeDeptWk.furnitureWowPct)})
                    </span>
                  </span>
                  <span className="whitespace-nowrap">
                    Aks:{' '}
                    <strong className="text-[#C26D0E]">
                      {formatRupiahCompact(activeDeptWk.aksesorisSales)}
                    </strong>{' '}
                    <span className={`font-bold ${wowColorClass(activeDeptWk.aksesorisWowPct)}`}>
                      ({formatSignedPct(activeDeptWk.aksesorisWowPct)})
                    </span>
                  </span>
                </div>
              </div>
            )}

            {/* SVG Grouped Bar Chart */}
            <svg
              viewBox={`0 0 ${c4W} ${c4H}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Grafik peningkatan sales Furniture dan Aksesoris per minggu"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = c4PadT + c4PlotH - t * c4PlotH;
                return (
                  <g key={t}>
                    <line
                      x1={c4PadL}
                      y1={y}
                      x2={c4W - c4PadR}
                      y2={y}
                      stroke={t === 0 ? 'rgba(29,43,69,0.22)' : 'rgba(29,43,69,0.1)'}
                      strokeDasharray={t === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={c4PadL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-[#334155] text-[10px] font-medium tabular-nums"
                    >
                      {formatAxisRp(c4Max * t)}
                    </text>
                  </g>
                );
              })}

              {data.weeklyContribution.map((w, idx) => {
                const cx = c4PadL + idx * c4Slot + c4Slot / 2;
                const fh = Math.max(4, (w.furnitureSales / c4Max) * c4PlotH);
                const ah = Math.max(4, (w.aksesorisSales / c4Max) * c4PlotH);
                const fy = c4PadT + c4PlotH - fh;
                const ay = c4PadT + c4PlotH - ah;
                const isFocus = w.week === focusedDeptWeek;

                return (
                  <g
                    key={w.week}
                    className="cursor-pointer"
                    onMouseEnter={() => setFocusedDeptWeek(w.week)}
                    onClick={() => setFocusedDeptWeek(w.week)}
                  >
                    <rect
                      x={cx - c4BarW - 2}
                      y={fy}
                      width={c4BarW}
                      height={fh}
                      rx={6}
                      fill="#1E4B6B"
                      opacity={isFocus ? 1 : 0.78}
                    />
                    <rect
                      x={cx + 2}
                      y={ay}
                      width={c4BarW}
                      height={ah}
                      rx={6}
                      fill="#E58A20"
                      opacity={isFocus ? 1 : 0.8}
                    />
                    <text
                      x={cx - c4BarW / 2 - 2}
                      y={fy - 5}
                      textAnchor="middle"
                      className="fill-[#1E4B6B] text-[9.5px] font-extrabold tabular-nums"
                    >
                      {formatAxisRp(w.furnitureSales)}
                    </text>
                    <text
                      x={cx + c4BarW / 2 + 2}
                      y={ay - 5}
                      textAnchor="middle"
                      className="fill-[#B45309] text-[9.5px] font-extrabold tabular-nums"
                    >
                      {formatAxisRp(w.aksesorisSales)}
                    </text>
                    <text
                      x={cx}
                      y={c4PadT + c4PlotH + 17}
                      textAnchor="middle"
                      className={`text-[11px] ${
                        isFocus ? 'fill-[#1D2B45] font-extrabold' : 'fill-[#334155] font-semibold'
                      }`}
                    >
                      {w.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Weekly WoW Delta Footer — Mobile Aligned Table */}
          <div className="relative z-10 sm:hidden pt-2 px-2 border-t border-white/50">
            <table className="w-full max-w-[360px] mx-auto table-fixed text-center border-collapse text-[11px] tabular-nums">
              <thead>
                <tr className="border-b border-stone-300/70 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  <th className="py-1.5 px-2 w-1/3 text-center whitespace-nowrap">Minggu</th>
                  <th className="py-1.5 px-2 w-1/3 text-center text-[#1E4B6B] whitespace-nowrap">
                    Furniture
                  </th>
                  <th className="py-1.5 px-2 w-1/3 text-center text-[#C26D0E] whitespace-nowrap">
                    Aksesoris
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/60">
                {data.weeklyContribution.map((w) => {
                  const isFocus = w.week === focusedDeptWeek;
                  return (
                    <tr
                      key={w.week}
                      onClick={() => setFocusedDeptWeek(w.week)}
                      className={`cursor-pointer transition-colors ${
                        isFocus ? 'bg-white/75' : 'hover:bg-white/45'
                      }`}
                    >
                      <td className="py-2 px-2 text-center align-middle">
                        <div className="font-bold text-[#1D2B45] whitespace-nowrap">W{w.week}</div>
                        <div className="text-[10px] text-stone-500 whitespace-nowrap">
                          {w.rangeLabel}
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center align-middle">
                        <div className="font-extrabold text-[#1E4B6B] whitespace-nowrap">
                          {formatRupiahCompact(w.furnitureSales)}
                        </div>
                        <div
                          className={`text-[10px] font-bold whitespace-nowrap ${wowColorClass(
                            w.furnitureWowPct
                          )}`}
                        >
                          {formatSignedPct(w.furnitureWowPct)}
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center align-middle">
                        <div className="font-extrabold text-[#C26D0E] whitespace-nowrap">
                          {formatRupiahCompact(w.aksesorisSales)}
                        </div>
                        <div
                          className={`text-[10px] font-bold whitespace-nowrap ${wowColorClass(
                            w.aksesorisWowPct
                          )}`}
                        >
                          {formatSignedPct(w.aksesorisWowPct)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Weekly WoW Delta Footer — Tablet & Desktop 5-Column Tiles */}
          <div className="relative z-10 hidden sm:grid sm:grid-cols-5 gap-1.5 pt-2 border-t border-white/50 text-center text-[10.5px] tabular-nums">
            {data.weeklyContribution.map((w) => (
              <button
                key={w.week}
                type="button"
                onClick={() => setFocusedDeptWeek(w.week)}
                className={`rounded-lg py-1.5 px-1 border transition-colors cursor-pointer space-y-0.5 leading-tight ${
                  w.week === focusedDeptWeek
                    ? 'bg-white/80 border-[#1E4B6B]/40'
                    : 'bg-white/35 border-white/55 hover:bg-white/60'
                }`}
              >
                <div className="font-bold text-[#1D2B45] whitespace-nowrap">W{w.week}</div>
                <div className={`font-bold whitespace-nowrap ${wowColorClass(w.furnitureWowPct)}`}>
                  F {formatSignedPct(w.furnitureWowPct)}
                </div>
                <div className={`font-semibold whitespace-nowrap ${wowColorClass(w.aksesorisWowPct)}`}>
                  A {formatSignedPct(w.aksesorisWowPct)}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* CARD 5: FINANCING (DANA KINI & RUPA-RUPA TIAP MINGGUNYA) */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-4 sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <span className="h-9 w-9 rounded-xl bg-emerald-600/12 border border-emerald-600/20 text-[#0E8A6D] flex items-center justify-center shrink-0">
            <CreditCard className="h-4.5 w-4.5" strokeWidth={2.2} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[14px] sm:text-[17px] font-bold text-[#1D2B45] leading-snug whitespace-nowrap">
              Financing · Dana Kini & Rupa-Rupa
            </h2>
          </div>
        </div>

        {/* Focused Financing Strip */}
        {activeFinWk && (
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-white/55 backdrop-blur-md border border-white/70 rounded-xl px-3 sm:px-3.5 py-2.5 text-[11.5px] sm:text-xs tabular-nums">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#0E8A6D] whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#0E8A6D] inline-block shrink-0" />
                Dana Kini ({formatNumberId(data.financingTotals.danaKiniTransactions)} trx ·{' '}
                {formatRupiahCompact(data.financingTotals.danaKiniAmount)})
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-[#1E4B6B] whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#24577C] inline-block shrink-0" />
                Rupa-Rupa ({formatNumberId(data.financingTotals.ruparupaTransactions)} trx ·{' '}
                {formatRupiahCompact(data.financingTotals.ruparupaAmount)})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold text-stone-700">
              <span className="font-extrabold text-[#1D2B45] whitespace-nowrap">
                {activeFinWk.label}
              </span>
              <span className="whitespace-nowrap">
                Dana Kini:{' '}
                <strong className="text-[#0E8A6D]">
                  {formatNumberId(activeFinWk.danaKiniTransactions)} trx (
                  {formatRupiahCompact(activeFinWk.danaKiniAmount)})
                </strong>
              </span>
              <span className="whitespace-nowrap">
                Rupa-Rupa:{' '}
                <strong className="text-[#1E4B6B]">
                  {formatNumberId(activeFinWk.ruparupaTransactions)} trx (
                  {formatRupiahCompact(activeFinWk.ruparupaAmount)})
                </strong>
              </span>
            </div>
          </div>
        )}

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* SVG Grouped Bar Chart */}
          <div className="lg:col-span-7">
            <svg
              viewBox={`0 0 ${c5W} ${c5H}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Grafik peningkatan transaksi Dana Kini dan Rupa-Rupa per minggu"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = c5PadT + c5PlotH - t * c5PlotH;
                const val = c5Max * t;
                return (
                  <g key={t}>
                    <line
                      x1={c5PadL}
                      y1={y}
                      x2={c5W - c5PadR}
                      y2={y}
                      stroke={t === 0 ? 'rgba(29,43,69,0.22)' : 'rgba(29,43,69,0.1)'}
                      strokeDasharray={t === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={c5PadL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      className="fill-[#334155] text-[10px] font-medium tabular-nums"
                    >
                      {Math.round(val)}
                    </text>
                  </g>
                );
              })}

              {data.weeklyFinancing.map((w, idx) => {
                const cx = c5PadL + idx * c5Slot + c5Slot / 2;
                const dkVal = w.danaKiniTransactions;
                const rrVal = w.ruparupaTransactions;
                const dkH = dkVal > 0 ? Math.max(4, (dkVal / c5Max) * c5PlotH) : 0;
                const rrH = rrVal > 0 ? Math.max(4, (rrVal / c5Max) * c5PlotH) : 0;
                const dkY = c5PadT + c5PlotH - dkH;
                const rrY = c5PadT + c5PlotH - rrH;
                const isFocus = w.week === focusedFinWeek;

                return (
                  <g
                    key={w.week}
                    className="cursor-pointer"
                    onMouseEnter={() => setFocusedFinWeek(w.week)}
                    onClick={() => setFocusedFinWeek(w.week)}
                  >
                    {dkH > 0 && (
                      <rect
                        x={cx - c5BarW - 3}
                        y={dkY}
                        width={c5BarW}
                        height={dkH}
                        rx={6}
                        fill="#0E8A6D"
                        opacity={isFocus ? 1 : 0.8}
                      />
                    )}
                    {rrH > 0 && (
                      <rect
                        x={cx + 3}
                        y={rrY}
                        width={c5BarW}
                        height={rrH}
                        rx={6}
                        fill="#24577C"
                        opacity={isFocus ? 1 : 0.8}
                      />
                    )}
                    <text
                      x={cx - c5BarW / 2 - 3}
                      y={dkY - 6}
                      textAnchor="middle"
                      className="fill-[#0E8A6D] text-[10px] font-extrabold tabular-nums"
                    >
                      {dkVal}
                    </text>
                    <text
                      x={cx + c5BarW / 2 + 3}
                      y={rrY - 6}
                      textAnchor="middle"
                      className="fill-[#1E4B6B] text-[10px] font-extrabold tabular-nums"
                    >
                      {rrVal}
                    </text>
                    <text
                      x={cx}
                      y={c5PadT + c5PlotH + 17}
                      textAnchor="middle"
                      className={`text-[11.5px] ${
                        isFocus ? 'fill-[#1D2B45] font-extrabold' : 'fill-[#334155] font-semibold'
                      }`}
                    >
                      {w.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Weekly Breakdown Table */}
          <div className="lg:col-span-5 w-full px-2 sm:px-4">
            <table className="w-full max-w-[460px] mx-auto table-fixed text-center border-collapse text-[11.5px] sm:text-xs tabular-nums">
              <thead>
                <tr className="border-b border-stone-300/70 text-[10px] sm:text-[10.5px] font-bold uppercase tracking-wider text-stone-500">
                  <th className="py-2 px-2 sm:px-3 w-1/3 text-center whitespace-nowrap">
                    Minggu
                  </th>
                  <th className="py-2 px-2 sm:px-3 w-1/3 text-center text-[#0E8A6D] whitespace-nowrap">
                    Dana Kini
                  </th>
                  <th className="py-2 px-2 sm:px-3 w-1/3 text-center text-[#1E4B6B] whitespace-nowrap">
                    Rupa-Rupa
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/60">
                {data.weeklyFinancing.map((w) => {
                  const isFocus = w.week === focusedFinWeek;
                  return (
                    <tr
                      key={w.week}
                      onClick={() => setFocusedFinWeek(w.week)}
                      className={`cursor-pointer transition-colors ${
                        isFocus ? 'bg-white/70' : 'hover:bg-white/45'
                      }`}
                    >
                      <td className="py-2.5 px-2 sm:px-3 text-center align-middle">
                        <div className="font-bold text-[#1D2B45] whitespace-nowrap">{w.label}</div>
                        <div className="text-[10px] sm:text-[10.5px] text-stone-500 whitespace-nowrap">
                          {w.rangeLabel}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 sm:px-3 text-center align-middle">
                        <div className="font-extrabold text-[#0E8A6D] whitespace-nowrap">
                          {formatNumberId(w.danaKiniTransactions)} trx
                        </div>
                        <div className="text-[10px] sm:text-[10.5px] text-stone-600 whitespace-nowrap">
                          {formatRupiahCompact(w.danaKiniAmount)}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 sm:px-3 text-center align-middle">
                        <div className="font-extrabold text-[#1E4B6B] whitespace-nowrap">
                          {formatNumberId(w.ruparupaTransactions)} trx
                        </div>
                        <div className="text-[10px] sm:text-[10.5px] text-stone-600 whitespace-nowrap">
                          {formatRupiahCompact(w.ruparupaAmount)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t-2 border-stone-300/70 bg-white/55 font-extrabold">
                  <td className="py-2.5 px-2 sm:px-3 text-center text-[#1D2B45] align-middle whitespace-nowrap">
                    Total Des 25
                  </td>
                  <td className="py-2.5 px-2 sm:px-3 text-center align-middle">
                    <div className="text-[#0E8A6D] whitespace-nowrap">
                      {formatNumberId(data.financingTotals.danaKiniTransactions)} trx
                    </div>
                    <div className="text-[10px] sm:text-[10.5px] font-bold text-[#0E8A6D]/90 whitespace-nowrap">
                      {formatRupiahCompact(data.financingTotals.danaKiniAmount)}
                    </div>
                  </td>
                  <td className="py-2.5 px-2 sm:px-3 text-center align-middle">
                    <div className="text-[#1E4B6B] whitespace-nowrap">
                      {formatNumberId(data.financingTotals.ruparupaTransactions)} trx
                    </div>
                    <div className="text-[10px] sm:text-[10.5px] font-bold text-[#1E4B6B]/90 whitespace-nowrap">
                      {formatRupiahCompact(data.financingTotals.ruparupaAmount)}
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
