import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import type { Final2026ParetoPayload } from '../types/dashboard';

interface Final2026ViewProps {
  initialDeptCode?: string;
}

function formatShortRp(val: number): string {
  const abs = Math.abs(val || 0);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  if (abs >= 1_000_000) return `${sign}Rp${(abs / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  if (abs >= 1_000) return `${sign}Rp${Math.round(abs / 1_000).toLocaleString('id-ID')} Rb`;
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
}

function formatPct(val: number | null | undefined, withSign = false): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return '—';
  const sign = withSign && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1).replace('.', ',')}%`;
}

export function Final2026View(_props: Final2026ViewProps) {
  const [payload, setPayload] = useState<Final2026ParetoPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/final-2026', { cache: 'no-store' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.error || `Gagal memuat data Final 2026 (HTTP ${res.status}).`);
      }
      setPayload(json as Final2026ParetoPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data Final 2026.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const stats = useMemo(() => {
    if (!payload) return null;

    const pRows = payload.rows.filter((r) => r.group === 'PARETO_70');
    const npRows = payload.rows.filter((r) => r.group === 'NON_PARETO_30');

    const pSold = pRows.filter((r) => r.net2026 > 0);
    const pZero = pRows.filter((r) => r.net2026 <= 0);
    const pStillPareto26 = pRows.filter((r) => r.isPareto2026);
    const pNaik = pRows.filter((r) => r.status === 'NAIK');
    const pTurun = pRows.filter((r) => r.status === 'TURUN');
    const pStabil = pRows.filter((r) => r.status === 'STABIL');

    const npSold = npRows.filter((r) => r.net2026 > 0);
    const npZero = npRows.filter((r) => r.net2026 <= 0);

    const sumField = (arr: typeof pRows, key: 'net2025' | 'net2026') =>
      arr.reduce((acc, item) => acc + (item[key] || 0), 0);

    const total25 = payload.totalNet2025 || 1;
    const total26 = payload.totalNet2026 || 1;
    const pTotalCount = pRows.length || 1;

    const pSoldNet25 = sumField(pSold, 'net2025');
    const pSoldNet26 = sumField(pSold, 'net2026');
    const pZeroNet25 = sumField(pZero, 'net2025');
    const pStillPareto26Net26 = sumField(pStillPareto26, 'net2026');

    const npSoldNet26 = sumField(npSold, 'net2026');
    const new26Net = Math.max(0, payload.totalNet2026 - pSoldNet26 - npSoldNet26);
    const new26Skus = Math.max(0, payload.totalSkus2026 - pSold.length - npSold.length);

    const newStarsFromNew = payload.newStars2026.filter((r) => r.prevGroup === 'BARU_2026').length;
    const newStarsFromNp = payload.newStars2026.filter((r) => r.prevGroup === 'NON_PARETO_30').length;

    const pNaikNet25 = sumField(pNaik, 'net2025');
    const pNaikNet26 = sumField(pNaik, 'net2026');
    const pTurunNet25 = sumField(pTurun, 'net2025');
    const pTurunNet26 = sumField(pTurun, 'net2026');
    const pStabilNet25 = sumField(pStabil, 'net2025');
    const pStabilNet26 = sumField(pStabil, 'net2026');

    return {
      pTotal: pRows.length,
      pSoldCount: pSold.length,
      pSoldPct: (pSold.length / pTotalCount) * 100,
      pSoldNet25,
      pSoldNet26,
      pSoldGrowthPct: pSoldNet25 > 0 ? ((pSoldNet26 - pSoldNet25) / pSoldNet25) * 100 : 0,
      pSoldShare26Pct: (pSoldNet26 / total26) * 100,
      pZeroCount: pZero.length,
      pZeroPct: (pZero.length / pTotalCount) * 100,
      pZeroNet25,
      pZeroShare25Pct: (pZeroNet25 / total25) * 100,
      pStillPareto26Count: pStillPareto26.length,
      pStillPareto26Pct: (pStillPareto26.length / pTotalCount) * 100,
      pStillPareto26Net26,
      pStillPareto26Share26Pct: (pStillPareto26Net26 / total26) * 100,

      npTotal: npRows.length,
      npSoldCount: npSold.length,
      npSoldPct: npRows.length > 0 ? (npSold.length / npRows.length) * 100 : 0,
      npSoldNet26,
      npSoldShare26Pct: (npSoldNet26 / total26) * 100,
      npZeroCount: npZero.length,

      new26Skus,
      new26Net,
      new26Share26Pct: (new26Net / total26) * 100,
      newStarsFromNew,
      newStarsFromNp,

      all25SoldCount: pSold.length + npSold.length,
      all25ZeroCount: pZero.length + npZero.length,

      breakdown: [
        {
          label: 'Naik (> +2%)',
          color: 'bg-[#237A63]',
          textColor: 'text-[#237A63]',
          count: pNaik.length,
          pctOfPareto: (pNaik.length / pTotalCount) * 100,
          net25: pNaikNet25,
          net26: pNaikNet26,
          share26Pct: (pNaikNet26 / total26) * 100,
        },
        {
          label: 'Stabil (±2%)',
          color: 'bg-[#64748B]',
          textColor: 'text-[#475569]',
          count: pStabil.length,
          pctOfPareto: (pStabil.length / pTotalCount) * 100,
          net25: pStabilNet25,
          net26: pStabilNet26,
          share26Pct: (pStabilNet26 / total26) * 100,
        },
        {
          label: 'Turun (< -2%)',
          color: 'bg-[#D97706]',
          textColor: 'text-[#B45309]',
          count: pTurun.length,
          pctOfPareto: (pTurun.length / pTotalCount) * 100,
          net25: pTurunNet25,
          net26: pTurunNet26,
          share26Pct: (pTurunNet26 / total26) * 100,
        },
        {
          label: 'Berhenti (Rp0)',
          color: 'bg-[#DC2626]',
          textColor: 'text-[#DC2626]',
          count: pZero.length,
          pctOfPareto: (pZero.length / pTotalCount) * 100,
          net25: pZeroNet25,
          net26: 0,
          share26Pct: 0,
        },
      ],
    };
  }, [payload]);

  if (loading && !payload) {
    return (
      <div className="rounded-[24px] backdrop-blur-xl bg-white/55 border border-white/70 shadow-xl liquid-glass-card p-10 flex flex-col items-center justify-center gap-3 text-[#0F2744]">
        <Loader2 className="h-7 w-7 animate-spin text-[#D97706]" />
        <p className="text-sm font-semibold">Memuat ringkasan Pareto 70/30 Final 2026...</p>
      </div>
    );
  }

  if (error || !payload || !stats) {
    return (
      <div className="rounded-[24px] backdrop-blur-xl bg-white/65 border border-red-200 shadow-xl p-8 text-center space-y-3">
        <p className="text-sm font-bold text-[#DC2626]">{error || 'Data Final 2026 belum tersedia.'}</p>
        <button
          type="button"
          onClick={() => void fetchData()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0F2744] text-white text-xs font-semibold hover:bg-[#1B4462] transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Coba Muat Ulang
        </button>
      </div>
    );
  }

  const topDepts = payload.byDepartment.filter((d) => d.paretoSkuCount > 0).slice(0, 10);

  return (
    <div className="space-y-5 sm:space-y-6 pb-4">
      {/* Row 1: 3 Clear Headline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Total Store 2026 vs 2025 */}
        <div className="rounded-[20px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-lg liquid-glass-card p-5 space-y-1.5">
          <p className="text-xs font-bold text-[#475569]">Total Penjualan 2026 (Nett)</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <p className="text-2xl sm:text-[26px] font-extrabold text-[#0F2744] tabular-nums tracking-tight">
              {formatShortRp(payload.totalNet2026)}
            </p>
            <span
              className={`text-xs font-extrabold tabular-nums ${
                payload.totalGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
              }`}
            >
              {formatPct(payload.totalGrowthPct, true)}
            </span>
          </div>
          <p className="text-xs text-[#475569] tabular-nums">
            2025: <strong className="text-[#0F2744]">{formatShortRp(payload.totalNet2025)}</strong>
          </p>
          <p className="text-[11.5px] text-[#64748B] tabular-nums pt-0.5">
            {payload.totalSkus2026.toLocaleString('id-ID')} SKU terjual ({stats.all25SoldCount.toLocaleString('id-ID')} lama + {stats.new26Skus.toLocaleString('id-ID')} baru)
          </p>
        </div>

        {/* Card 2: Pareto 70% (2025) Still Selling in 2026 */}
        <div className="rounded-[20px] backdrop-blur-xl bg-white/65 border border-white/80 shadow-lg liquid-glass-card p-5 space-y-1.5">
          <p className="text-xs font-bold text-[#B45309]">Pareto 2025 Tetap Terjual di 2026</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <p className="text-2xl sm:text-[26px] font-extrabold text-[#0F2744] tabular-nums tracking-tight">
              {stats.pSoldCount.toLocaleString('id-ID')} / {stats.pTotal.toLocaleString('id-ID')} SKU
            </p>
            <span className="text-sm font-extrabold text-[#237A63] tabular-nums">
              {formatPct(stats.pSoldPct)}
            </span>
          </div>
          <p className="text-xs text-[#475569] tabular-nums">
            Kontribusi 2026: <strong className="text-[#0F2744]">{formatShortRp(stats.pSoldNet26)}</strong>{' '}
            (<strong className="text-[#0F2744]">{formatPct(stats.pSoldShare26Pct)}</strong> total toko)
          </p>
          <p className="text-[11.5px] text-[#64748B] tabular-nums pt-0.5">
            <strong className="text-[#0F2744]">{stats.pStillPareto26Count} SKU ({formatPct(stats.pStillPareto26Pct)})</strong> tetap bertahan di Pareto 70% 2026
          </p>
        </div>

        {/* Card 3: Pareto 70% (2025) Stopped Selling (Rp0) in 2026 */}
        <div className="rounded-[20px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-lg liquid-glass-card p-5 space-y-1.5">
          <p className="text-xs font-bold text-[#DC2626]">Pareto 2025 Tidak Terjual di 2026</p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <p className="text-2xl sm:text-[26px] font-extrabold text-[#DC2626] tabular-nums tracking-tight">
              {stats.pZeroCount.toLocaleString('id-ID')} SKU
            </p>
            <span className="text-sm font-extrabold text-[#DC2626] tabular-nums">
              {formatPct(stats.pZeroPct)}
            </span>
          </div>
          <p className="text-xs text-[#475569] tabular-nums">
            Hilang potensi: <strong className="text-[#0F2744]">{formatShortRp(stats.pZeroNet25)}</strong>
          </p>
          <p className="text-[11.5px] text-[#64748B] tabular-nums pt-0.5">
            Setara <strong className="text-[#0F2744]">{formatPct(stats.pZeroShare25Pct)}</strong> dari total penjualan 2025
          </p>
        </div>
      </div>

      {/* Row 2: Two Visual Story Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Nasib 969 SKU Pareto 70% (2025) */}
        <section className="lg:col-span-6 rounded-[24px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-xl liquid-glass-card p-5 sm:p-6 flex flex-col gap-4">
          <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
            Performa {stats.pTotal.toLocaleString('id-ID')} SKU Pareto 70% (2025) di 2026
          </h3>

          {/* 100% Segmented SKU Bar */}
          <div className="space-y-1.5">
            <div className="h-6 w-full rounded-lg overflow-hidden flex bg-[#0F2744]/8">
              {stats.breakdown.map((b) => (
                <div
                  key={b.label}
                  className={`${b.color} h-full flex items-center justify-center text-[10px] font-bold text-white tabular-nums transition-all`}
                  style={{ width: `${b.pctOfPareto}%` }}
                  title={`${b.label}: ${b.count} SKU (${formatPct(b.pctOfPareto)})`}
                >
                  {b.pctOfPareto >= 11 ? formatPct(b.pctOfPareto) : ''}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-[#475569]">
              {stats.breakdown.map((b) => (
                <span key={b.label} className="inline-flex items-center gap-1.5 tabular-nums">
                  <span className={`h-2.5 w-2.5 rounded-sm ${b.color}`} />
                  {b.label.split(' (')[0]}: {b.count} SKU
                </span>
              ))}
            </div>
          </div>

          {/* Mobile Stacked Breakdown (Android & iPhone, zero horizontal scroll) */}
          <div className="sm:hidden divide-y divide-[#0F2744]/10 border-t border-[#0F2744]/10">
            {stats.breakdown.map((b) => (
              <div key={b.label} className="py-3 space-y-1">
                <div className="flex items-baseline justify-between gap-3">
                  <span className={`text-xs font-extrabold ${b.textColor}`}>{b.label}</span>
                  <span className="text-xs font-extrabold text-[#0F2744] tabular-nums">
                    {formatPct(b.share26Pct)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3 text-[11.5px] tabular-nums text-[#475569]">
                  <span>
                    <strong className="text-[#0F2744]">{b.count} SKU</strong> ({formatPct(b.pctOfPareto)})
                  </span>
                  <span>
                    {formatShortRp(b.net25)} → <strong className="text-[#0F2744]">{formatShortRp(b.net26)}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Tablet / Desktop Breakdown Table */}
          <div className="hidden sm:block overflow-x-auto custom-scrollbar -mx-1 px-1">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#0F2744]/15 text-[#475569]">
                  <th className="py-2.5 pr-3 text-left font-bold whitespace-nowrap">Status</th>
                  <th className="py-2.5 px-3 text-right font-bold whitespace-nowrap">SKU</th>
                  <th className="py-2.5 px-3 text-right font-bold whitespace-nowrap">2025 → 2026</th>
                  <th className="py-2.5 pl-3 text-right font-bold whitespace-nowrap">Porsi 26</th>
                </tr>
              </thead>
              <tbody>
                {stats.breakdown.map((b) => (
                  <tr key={b.label} className="border-b border-[#0F2744]/8 last:border-b-0">
                    <td className={`py-2.5 pr-3 font-bold whitespace-nowrap ${b.textColor}`}>
                      {b.label}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-[#0F2744]">
                      <strong>{b.count}</strong>{' '}
                      <span className="text-[11px] text-[#64748B]">({formatPct(b.pctOfPareto)})</span>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-[#475569]">
                      {formatShortRp(b.net25)} → <strong className="text-[#0F2744]">{formatShortRp(b.net26)}</strong>
                    </td>
                    <td className="py-2.5 pl-3 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                      {formatPct(b.share26Pct)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11.5px] text-[#475569] pt-2 border-t border-[#0F2744]/10 tabular-nums mt-auto">
            Total <strong className="text-[#0F2744]">{stats.pSoldCount} SKU tetap terjual</strong>: {formatShortRp(stats.pSoldNet25)} →{' '}
            <strong className="text-[#0F2744]">{formatShortRp(stats.pSoldNet26)}</strong> ({formatPct(stats.pSoldGrowthPct, true)}).
          </p>
        </section>

        {/* Right: Sumber Penjualan 2026 (100% = Rp37,22 M) */}
        <section className="lg:col-span-6 rounded-[24px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-xl liquid-glass-card p-5 sm:p-6 flex flex-col gap-4">
          <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
            Asal Penjualan 2026 ({formatShortRp(payload.totalNet2026)} = 100%)
          </h3>

          {/* 100% Stacked Revenue Bar */}
          <div className="space-y-1.5">
            <div className="h-6 w-full rounded-lg overflow-hidden flex bg-[#0F2744]/8">
              <div
                className="bg-[#0F2744] h-full flex items-center justify-center text-[10px] font-bold text-[#FCD34D] tabular-nums"
                style={{ width: `${stats.pSoldShare26Pct}%` }}
                title={`Eks Pareto 70% 2025: ${formatPct(stats.pSoldShare26Pct)}`}
              >
                {formatPct(stats.pSoldShare26Pct)}
              </div>
              <div
                className="bg-[#237A63] h-full flex items-center justify-center text-[10px] font-bold text-white tabular-nums"
                style={{ width: `${stats.npSoldShare26Pct}%` }}
                title={`Eks Non-Pareto 30% 2025: ${formatPct(stats.npSoldShare26Pct)}`}
              >
                {formatPct(stats.npSoldShare26Pct)}
              </div>
              <div
                className="bg-[#D97706] h-full flex items-center justify-center text-[10px] font-bold text-white tabular-nums"
                style={{ width: `${stats.new26Share26Pct}%` }}
                title={`Produk Baru 2026: ${formatPct(stats.new26Share26Pct)}`}
              >
                {formatPct(stats.new26Share26Pct)}
              </div>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0F2744]" />
                Eks Pareto 70% (2025)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#237A63]" />
                Eks Non-Pareto 30% (2025)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#D97706]" />
                Produk Baru 2026
              </span>
            </div>
          </div>

          {/* Mobile Stacked Composition (Android & iPhone, zero horizontal scroll) */}
          <div className="sm:hidden divide-y divide-[#0F2744]/10 border-t border-[#0F2744]/10">
            <div className="py-3 space-y-1">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-extrabold text-[#0F2744]">Eks Pareto 70% (2025)</span>
                <span className="text-xs font-extrabold text-[#0F2744] tabular-nums">
                  {formatPct(stats.pSoldShare26Pct)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-[11.5px] tabular-nums text-[#475569]">
                <span>
                  <strong className="text-[#0F2744]">{stats.pSoldCount.toLocaleString('id-ID')}</strong> dari {stats.pTotal.toLocaleString('id-ID')} SKU
                </span>
                <strong className="text-[#0F2744]">{formatShortRp(stats.pSoldNet26)}</strong>
              </div>
              <div className="text-[11px] text-[#64748B] tabular-nums">
                {stats.pStillPareto26Count} SKU tetap di Pareto 2026
              </div>
            </div>

            <div className="py-3 space-y-1">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-extrabold text-[#237A63]">Eks Non-Pareto 30% (2025)</span>
                <span className="text-xs font-extrabold text-[#237A63] tabular-nums">
                  {formatPct(stats.npSoldShare26Pct)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-[11.5px] tabular-nums text-[#475569]">
                <span>
                  <strong className="text-[#0F2744]">{stats.npSoldCount.toLocaleString('id-ID')}</strong> dari {stats.npTotal.toLocaleString('id-ID')} SKU
                </span>
                <strong className="text-[#0F2744]">{formatShortRp(stats.npSoldNet26)}</strong>
              </div>
              <div className="text-[11px] text-[#64748B] tabular-nums">
                {stats.newStarsFromNp} SKU naik kelas ke Pareto 2026
              </div>
            </div>

            <div className="py-3 space-y-1">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-extrabold text-[#B45309]">Produk Baru 2026</span>
                <span className="text-xs font-extrabold text-[#B45309] tabular-nums">
                  {formatPct(stats.new26Share26Pct)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-3 text-[11.5px] tabular-nums text-[#475569]">
                <span>
                  <strong className="text-[#0F2744]">{stats.new26Skus.toLocaleString('id-ID')}</strong> kode baru
                </span>
                <strong className="text-[#0F2744]">{formatShortRp(stats.new26Net)}</strong>
              </div>
              <div className="text-[11px] text-[#64748B] tabular-nums">
                {stats.newStarsFromNew} SKU langsung masuk Pareto 2026
              </div>
            </div>
          </div>

          {/* Tablet / Desktop Composition Table */}
          <div className="hidden sm:block overflow-x-auto custom-scrollbar -mx-1 px-1">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#0F2744]/15 text-[#475569]">
                  <th className="py-2.5 pr-3 text-left font-bold whitespace-nowrap">Sumber Produk</th>
                  <th className="py-2.5 px-3 text-right font-bold whitespace-nowrap">SKU Laku</th>
                  <th className="py-2.5 px-3 text-right font-bold whitespace-nowrap">Sales 2026</th>
                  <th className="py-2.5 pl-3 text-right font-bold whitespace-nowrap">Porsi</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#0F2744]/8">
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-[#0F2744]">Eks Pareto 70% (2025)</div>
                    <div className="text-[11px] text-[#64748B] tabular-nums">
                      {stats.pStillPareto26Count} SKU tetap di Pareto 2026
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-[#0F2744]">
                    <strong>{stats.pSoldCount.toLocaleString('id-ID')}</strong>
                    <div className="text-[10.5px] text-[#64748B]">dari {stats.pTotal.toLocaleString('id-ID')}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                    {formatShortRp(stats.pSoldNet26)}
                  </td>
                  <td className="py-2.5 pl-3 text-right tabular-nums font-extrabold text-[#0F2744] whitespace-nowrap">
                    {formatPct(stats.pSoldShare26Pct)}
                  </td>
                </tr>

                <tr className="border-b border-[#0F2744]/8">
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-[#237A63]">Eks Non-Pareto 30% (2025)</div>
                    <div className="text-[11px] text-[#64748B] tabular-nums">
                      {stats.newStarsFromNp} SKU naik kelas ke Pareto 2026
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-[#0F2744]">
                    <strong>{stats.npSoldCount.toLocaleString('id-ID')}</strong>
                    <div className="text-[10.5px] text-[#64748B]">dari {stats.npTotal.toLocaleString('id-ID')}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                    {formatShortRp(stats.npSoldNet26)}
                  </td>
                  <td className="py-2.5 pl-3 text-right tabular-nums font-extrabold text-[#237A63] whitespace-nowrap">
                    {formatPct(stats.npSoldShare26Pct)}
                  </td>
                </tr>

                <tr>
                  <td className="py-2.5 pr-3">
                    <div className="font-bold text-[#B45309]">Produk Baru 2026</div>
                    <div className="text-[11px] text-[#64748B] tabular-nums">
                      {stats.newStarsFromNew} SKU langsung masuk Pareto 2026
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap text-[#0F2744]">
                    <strong>{stats.new26Skus.toLocaleString('id-ID')}</strong>
                    <div className="text-[10.5px] text-[#64748B]">kode baru</div>
                  </td>
                  <td className="py-2.5 px-3 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                    {formatShortRp(stats.new26Net)}
                  </td>
                  <td className="py-2.5 pl-3 text-right tabular-nums font-extrabold text-[#B45309] whitespace-nowrap">
                    {formatPct(stats.new26Share26Pct)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-[11.5px] text-[#475569] pt-2 border-t border-[#0F2744]/10 tabular-nums mt-auto">
            Alur SKU: <strong className="text-[#0F2744]">{payload.totalSkus2025.toLocaleString('id-ID')}</strong> (2025) →{' '}
            <strong className="text-[#0F2744]">{stats.all25SoldCount.toLocaleString('id-ID')}</strong> tetap laku +{' '}
            <strong className="text-[#0F2744]">{stats.new26Skus.toLocaleString('id-ID')}</strong> baru ={' '}
            <strong className="text-[#0F2744]">{payload.totalSkus2026.toLocaleString('id-ID')} SKU</strong> (2026).{' '}
            <span className="text-[#DC2626] font-semibold">{stats.all25ZeroCount.toLocaleString('id-ID')} SKU lama tidak terjual 2026.</span>
          </p>
        </section>
      </div>

      {/* Row 3: Top 10 Departemen Retention Table */}
      <section className="rounded-[24px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-xl liquid-glass-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#0F2744]/10">
          <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
            Top 10 Departemen · Retensi Pareto 70% (2025 vs 2026)
          </h3>
        </div>

        {/* Mobile & Landscape Phone Card Layout (Android & iPhone, zero cramped columns) */}
        <div className="lg:hidden divide-y divide-[#E2E8F0]">
          {topDepts.map((d, idx) => {
            const keptCount = Math.max(0, d.paretoSkuCount - d.zero2026Count);
            const keptPct = d.paretoSkuCount > 0 ? (keptCount / d.paretoSkuCount) * 100 : 0;
            return (
              <div
                key={d.deptCode}
                className={`px-4 py-3.5 space-y-2.5 ${
                  idx % 2 === 1 ? 'bg-[#F8FAFC]/80' : 'bg-white/70'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="font-bold text-[13px] text-[#0F2744] leading-snug min-w-0">
                    {d.deptCode} · {d.deptName}
                  </div>
                  <span
                    className={`text-xs font-extrabold tabular-nums shrink-0 ${
                      d.paretoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
                    }`}
                  >
                    {formatPct(d.paretoGrowthPct, true)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-[11px]">
                  <div className="rounded-xl bg-[#0F2744]/[0.04] px-2.5 py-2">
                    <div className="text-[#64748B] font-medium">SKU Pareto</div>
                    <div className="text-[13px] font-extrabold text-[#0F2744] tabular-nums mt-0.5">
                      {d.paretoSkuCount}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#237A63]/[0.07] px-2.5 py-2">
                    <div className="text-[#237A63] font-medium">Tetap Laku</div>
                    <div className="text-[13px] font-extrabold text-[#237A63] tabular-nums mt-0.5">
                      {keptCount}{' '}
                      <span className="text-[10px] font-semibold text-[#475569]">
                        ({formatPct(keptPct)})
                      </span>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#DC2626]/[0.06] px-2.5 py-2">
                    <div className="text-[#DC2626] font-medium leading-tight">Tidak Terjual 2026</div>
                    <div className="text-[13px] font-extrabold text-[#DC2626] tabular-nums mt-0.5">
                      {d.zero2026Count}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 text-[11.5px] tabular-nums pt-0.5">
                  <span className="text-[#475569]">
                    2025: <strong className="text-[#0F2744]">{formatShortRp(d.paretoNet2025)}</strong>
                  </span>
                  <span className="text-[#475569]">
                    2026: <strong className="text-[#0F2744]">{formatShortRp(d.paretoNet2026)}</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table Layout (generous balanced spacing) */}
        <div className="hidden lg:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#1B4462] text-white text-left">
                <th className="pl-6 pr-4 py-3 font-bold whitespace-nowrap">Departemen</th>
                <th className="px-4 py-3 font-bold text-right whitespace-nowrap">SKU Pareto</th>
                <th className="px-4 py-3 font-bold text-right whitespace-nowrap">Tetap Laku</th>
                <th className="px-4 py-3 font-bold text-right whitespace-nowrap">Tidak Terjual 2026</th>
                <th className="px-4 py-3 font-bold text-right whitespace-nowrap">Sales 2025</th>
                <th className="px-4 py-3 font-bold text-right whitespace-nowrap">Sales 2026</th>
                <th className="pl-4 pr-6 py-3 font-bold text-right whitespace-nowrap">Growth</th>
              </tr>
            </thead>
            <tbody>
              {topDepts.map((d, idx) => {
                const keptCount = Math.max(0, d.paretoSkuCount - d.zero2026Count);
                const keptPct = d.paretoSkuCount > 0 ? (keptCount / d.paretoSkuCount) * 100 : 0;
                return (
                  <tr
                    key={d.deptCode}
                    className={`border-t border-[#E2E8F0] ${
                      idx % 2 === 1 ? 'bg-[#F8FAFC]/85' : 'bg-white/75'
                    }`}
                  >
                    <td className="pl-6 pr-4 py-3 font-bold text-[#0F2744] whitespace-nowrap">
                      {d.deptCode} · {d.deptName}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#0F2744]">
                      {d.paretoSkuCount}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                      <strong className="text-[#237A63]">{keptCount}</strong>{' '}
                      <span className="text-[11.5px] text-[#64748B]">({formatPct(keptPct)})</span>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#DC2626]">
                      {d.zero2026Count}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#475569] whitespace-nowrap">
                      {formatShortRp(d.paretoNet2025)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                      {formatShortRp(d.paretoNet2026)}
                    </td>
                    <td
                      className={`pl-4 pr-6 py-3 text-right tabular-nums font-extrabold whitespace-nowrap ${
                        d.paretoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
                      }`}
                    >
                      {formatPct(d.paretoGrowthPct, true)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
