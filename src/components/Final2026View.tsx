import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import type {
  Cluster2025vs2026Code,
  Cluster2025vs2026Payload,
  Final2026ParetoPayload,
} from '../types/dashboard';

interface Final2026ViewProps {
  initialDeptCode?: string;
  cluster2025vs2026?: Cluster2025vs2026Payload;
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

function formatSignedPct(val: number): string {
  if (!Number.isFinite(val)) return '0,0%';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1).replace('.', ',')}%`;
}

const CLUSTER_QUADRANTS: Array<{
  code: Cluster2025vs2026Code;
  title: string;
  subtitle: string;
  borderClass: string;
  bgClass: string;
  accentBarClass: string;
  titleClass: string;
  headerBgClass: string;
  countClass: string;
}> = [
  {
    code: 'HIJAU',
    title: 'GOOD – GOOD',
    subtitle: '2025 ≥ 100% & 2026 ≥ 100%',
    borderClass: 'border-[#059669]/45',
    bgClass: 'bg-[#ECFDF5]/90',
    accentBarClass: 'bg-[#059669]',
    titleClass: 'text-[#065F46]',
    headerBgClass: 'bg-[#D1FAE5]/85',
    countClass: 'text-[#065F46] bg-[#D1FAE5]',
  },
  {
    code: 'BIRU',
    title: 'GOOD – POOR',
    subtitle: '2025 ≥ 100% & 2026 < 100%',
    borderClass: 'border-[#2563EB]/45',
    bgClass: 'bg-[#EFF6FF]/90',
    accentBarClass: 'bg-[#2563EB]',
    titleClass: 'text-[#1E40AF]',
    headerBgClass: 'bg-[#DBEAFE]/85',
    countClass: 'text-[#1E40AF] bg-[#DBEAFE]',
  },
  {
    code: 'KUNING',
    title: 'POOR – GOOD',
    subtitle: '2025 < 100% & 2026 ≥ 100%',
    borderClass: 'border-[#D97706]/45',
    bgClass: 'bg-[#FFFBEB]/90',
    accentBarClass: 'bg-[#D97706]',
    titleClass: 'text-[#92400E]',
    headerBgClass: 'bg-[#FEF3C7]/85',
    countClass: 'text-[#92400E] bg-[#FEF3C7]',
  },
  {
    code: 'MERAH',
    title: 'POOR – POOR',
    subtitle: '2025 < 100% & 2026 < 100%',
    borderClass: 'border-[#DC2626]/45',
    bgClass: 'bg-[#FEF2F2]/90',
    accentBarClass: 'bg-[#DC2626]',
    titleClass: 'text-[#991B1B]',
    headerBgClass: 'bg-[#FEE2E2]/85',
    countClass: 'text-[#991B1B] bg-[#FEE2E2]',
  },
];

export function Final2026View({ cluster2025vs2026 }: Final2026ViewProps) {
  const [payload, setPayload] = useState<Final2026ParetoPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobileScrollPaused, setIsMobileScrollPaused] = useState(false);
  const scrollViewportRef = useRef<HTMLDivElement | null>(null);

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

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (scrollViewportRef.current && !scrollViewportRef.current.contains(e.target as Node)) {
        setIsMobileScrollPaused(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const stats = useMemo(() => {
    if (!payload) return null;

    const pRows = payload.rows.filter((r) => r.group === 'PARETO_70');
    const npRows = payload.rows.filter((r) => r.group === 'NON_PARETO_30');

    const pSold = pRows.filter((r) => r.net2026 > 0);
    const pZero = pRows.filter((r) => r.net2026 <= 0);
    const pStillPareto26 = pRows.filter((r) => r.isPareto2026);

    const npSold = npRows.filter((r) => r.net2026 > 0);

    const sumField = (arr: typeof pRows, key: 'net2025' | 'net2026') =>
      arr.reduce((acc, item) => acc + (item[key] || 0), 0);

    const total25 = payload.totalNet2025 || 1;
    const total26 = payload.totalNet2026 || 1;
    const pTotalCount = pRows.length || 1;

    const pSoldNet26 = sumField(pSold, 'net2026');
    const pZeroNet25 = sumField(pZero, 'net2025');
    const npSoldNet26 = sumField(npSold, 'net2026');
    const new26Net = Math.max(0, payload.totalNet2026 - pSoldNet26 - npSoldNet26);
    const new26Skus = Math.max(0, payload.totalSkus2026 - pSold.length - npSold.length);

    const newStarsFromNew = payload.newStars2026.filter((r) => r.prevGroup === 'BARU_2026').length;
    const newStarsFromNp = payload.newStars2026.filter((r) => r.prevGroup === 'NON_PARETO_30').length;

    return {
      pTotal: pRows.length,
      pSoldCount: pSold.length,
      pSoldPct: (pSold.length / pTotalCount) * 100,
      pSoldNet26,
      pSoldShare26Pct: (pSoldNet26 / total26) * 100,
      pZeroCount: pZero.length,
      pZeroPct: (pZero.length / pTotalCount) * 100,
      pZeroNet25,
      pZeroShare25Pct: (pZeroNet25 / total25) * 100,
      pStillPareto26Count: pStillPareto26.length,
      pStillPareto26Pct: (pStillPareto26.length / pTotalCount) * 100,

      npTotal: npRows.length,
      npSoldCount: npSold.length,
      npSoldNet26,
      npSoldShare26Pct: (npSoldNet26 / total26) * 100,

      new26Skus,
      new26Net,
      new26Share26Pct: (new26Net / total26) * 100,
      newStarsFromNew,
      newStarsFromNp,

      all25SoldCount: pSold.length + npSold.length,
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

  const renderMobileDeptRow = (d: (typeof topDepts)[number], idx: number, keyPrefix: string) => {
    const keptCount = Math.max(0, d.paretoSkuCount - d.zero2026Count);
    const keptPct = d.paretoSkuCount > 0 ? (keptCount / d.paretoSkuCount) * 100 : 0;
    return (
      <div
        key={`${keyPrefix}-${d.deptCode}`}
        className={`grid grid-cols-[minmax(0,1fr)_52px_58px_60px] gap-x-2 items-center px-3.5 py-2.5 border-b border-[#E2E8F0] ${
          idx % 2 === 1 ? 'bg-[#F8FAFC]/85' : 'bg-white/80'
        }`}
      >
        <div className="min-w-0">
          <div className="text-[12px] font-bold text-[#0F2744] truncate">
            {d.deptCode} · {d.deptName}
          </div>
          <div className="text-[10.5px] text-[#64748B] tabular-nums truncate">
            {formatShortRp(d.paretoNet2025)} → <span className="font-semibold text-[#0F2744]">{formatShortRp(d.paretoNet2026)}</span>
          </div>
        </div>
        <div className="text-right tabular-nums">
          <div className="text-[12px] font-bold text-[#0F2744]">{d.paretoSkuCount}</div>
          <div className="text-[10px] text-[#64748B]">{keptCount} ({formatPct(keptPct)})</div>
        </div>
        <div className="text-right tabular-nums text-[12px] font-bold text-[#DC2626]">
          {d.zero2026Count}
        </div>
        <div
          className={`text-right tabular-nums text-[12px] font-extrabold ${
            d.paretoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
          }`}
        >
          {formatPct(d.paretoGrowthPct, true)}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 sm:space-y-6 pb-4">
      {/* Row 1: 3 Clear Headline Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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

      {/* Row 2: Asal Penjualan 2026 (Full Width, without Performa 969 & without Alur SKU footer) */}
      <section className="rounded-[24px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-xl liquid-glass-card p-5 sm:p-6 flex flex-col gap-4">
        <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
          Asal Penjualan 2026 ({formatShortRp(payload.totalNet2026)} = 100%)
        </h3>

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

        {/* Mobile Stacked Composition */}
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
          <table className="w-full text-xs sm:text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-[#0F2744]/15 text-[#475569]">
                <th className="py-2.5 pr-4 text-left font-bold whitespace-nowrap">Sumber Produk</th>
                <th className="py-2.5 px-4 text-right font-bold whitespace-nowrap">SKU Laku</th>
                <th className="py-2.5 px-4 text-right font-bold whitespace-nowrap">Sales 2026</th>
                <th className="py-2.5 pl-4 text-right font-bold whitespace-nowrap">Porsi</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#0F2744]/8">
                <td className="py-2.5 pr-4">
                  <div className="font-bold text-[#0F2744]">Eks Pareto 70% (2025)</div>
                  <div className="text-[11px] text-[#64748B] tabular-nums">
                    {stats.pStillPareto26Count} SKU tetap di Pareto 2026
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap text-[#0F2744]">
                  <strong>{stats.pSoldCount.toLocaleString('id-ID')}</strong>{' '}
                  <span className="text-[11px] text-[#64748B]">dari {stats.pTotal.toLocaleString('id-ID')}</span>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                  {formatShortRp(stats.pSoldNet26)}
                </td>
                <td className="py-2.5 pl-4 text-right tabular-nums font-extrabold text-[#0F2744] whitespace-nowrap">
                  {formatPct(stats.pSoldShare26Pct)}
                </td>
              </tr>

              <tr className="border-b border-[#0F2744]/8">
                <td className="py-2.5 pr-4">
                  <div className="font-bold text-[#237A63]">Eks Non-Pareto 30% (2025)</div>
                  <div className="text-[11px] text-[#64748B] tabular-nums">
                    {stats.newStarsFromNp} SKU naik kelas ke Pareto 2026
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap text-[#0F2744]">
                  <strong>{stats.npSoldCount.toLocaleString('id-ID')}</strong>{' '}
                  <span className="text-[11px] text-[#64748B]">dari {stats.npTotal.toLocaleString('id-ID')}</span>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                  {formatShortRp(stats.npSoldNet26)}
                </td>
                <td className="py-2.5 pl-4 text-right tabular-nums font-extrabold text-[#237A63] whitespace-nowrap">
                  {formatPct(stats.npSoldShare26Pct)}
                </td>
              </tr>

              <tr>
                <td className="py-2.5 pr-4">
                  <div className="font-bold text-[#B45309]">Produk Baru 2026</div>
                  <div className="text-[11px] text-[#64748B] tabular-nums">
                    {stats.newStarsFromNew} SKU langsung masuk Pareto 2026
                  </div>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap text-[#0F2744]">
                  <strong>{stats.new26Skus.toLocaleString('id-ID')}</strong>{' '}
                  <span className="text-[11px] text-[#64748B]">kode baru</span>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">
                  {formatShortRp(stats.new26Net)}
                </td>
                <td className="py-2.5 pl-4 text-right tabular-nums font-extrabold text-[#B45309] whitespace-nowrap">
                  {formatPct(stats.new26Share26Pct)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Row 3: Cluster Pencapaian Departemen 2025 vs 2026 (matches Download Slide 07) */}
      {cluster2025vs2026 && cluster2025vs2026.hasData && (
        <section className="rounded-[24px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-xl liquid-glass-card p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
              Cluster Pencapaian Departemen 2025 vs 2026
            </h3>
            <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
              {cluster2025vs2026.periodLabel} · Good ≥ 100% · Poor &lt; 100%
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CLUSTER_QUADRANTS.map((q) => {
              const items = cluster2025vs2026.departments
                .filter((d) => d.cluster === q.code)
                .sort((a, b) => b.ach2026Pct - a.ach2026Pct);

              return (
                <div
                  key={q.code}
                  className={`relative overflow-hidden rounded-2xl border ${q.borderClass} ${q.bgClass} pl-2`}
                >
                  <div className={`absolute inset-y-0 left-0 w-1.5 ${q.accentBarClass}`} />

                  <div className="px-3.5 py-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className={`text-xs sm:text-[13px] font-extrabold tracking-tight ${q.titleClass}`}>
                        {q.title}
                      </div>
                      <div className="text-[10.5px] font-semibold text-[#475569]">
                        {q.subtitle}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full tabular-nums shrink-0 ${q.countClass}`}
                    >
                      {items.length} Dept
                    </span>
                  </div>

                  {items.length === 0 ? (
                    <div className="px-3.5 pb-3 pt-1 text-[11.5px] text-[#64748B] italic">
                      Tidak ada departemen di cluster ini.
                    </div>
                  ) : (
                    <div className="px-2 pb-2">
                      <div className="rounded-xl overflow-hidden bg-white/75 border border-black/5">
                        <div
                          className={`grid grid-cols-[minmax(0,1fr)_52px_52px_54px] gap-x-1.5 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wide ${q.headerBgClass} ${q.titleClass}`}
                        >
                          <span>Dept</span>
                          <span className="text-right">2025</span>
                          <span className="text-right">2026</span>
                          <span className="text-right">Luas</span>
                        </div>
                        <div className="divide-y divide-black/5">
                          {items.map((d) => (
                            <div
                              key={d.groupKey}
                              className="grid grid-cols-[minmax(0,1fr)_52px_52px_54px] gap-x-1.5 px-2.5 py-1.5 text-[11px] items-center"
                            >
                              <div className="min-w-0 truncate">
                                <span className="font-bold text-[#0F2744]">{d.groupKey}</span>{' '}
                                <span className="text-[#475569]">{d.deptName}</span>
                              </div>
                              <span
                                className={`text-right font-bold tabular-nums ${
                                  d.ach2025Pct >= 100 ? 'text-[#059669]' : 'text-[#DC2626]'
                                }`}
                              >
                                {formatPct(d.ach2025Pct)}
                              </span>
                              <span
                                className={`text-right font-bold tabular-nums ${
                                  d.ach2026Pct >= 100 ? 'text-[#059669]' : 'text-[#DC2626]'
                                }`}
                              >
                                {formatPct(d.ach2026Pct)}
                              </span>
                              <span
                                className={`text-right font-semibold tabular-nums ${
                                  d.sqmChangePct > 0
                                    ? 'text-[#059669]'
                                    : d.sqmChangePct < 0
                                      ? 'text-[#B45309]'
                                      : 'text-[#475569]'
                                }`}
                              >
                                {formatSignedPct(d.sqmChangePct)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Row 4: Top 10 Departemen Retention */}
      <section className="rounded-[24px] backdrop-blur-xl bg-white/60 border border-white/75 shadow-xl liquid-glass-card overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#0F2744]/10 flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
            Top 10 Departemen · Retensi Pareto 70% (2025 vs 2026)
          </h3>
        </div>

        {/* Mobile Plain Column Layout + Running Text Scroll-Up (NO colored boxes, NO slide kanan) */}
        <div className="lg:hidden">
          <div className="grid grid-cols-[minmax(0,1fr)_52px_58px_60px] gap-x-2 px-3.5 py-2.5 bg-[#1B4462] text-white text-[10.5px] font-bold">
            <span>Departemen</span>
            <span className="text-right">Pareto</span>
            <span className="text-right leading-tight">Tidak Terjual</span>
            <span className="text-right">Growth</span>
          </div>

          <div
            ref={scrollViewportRef}
            onClick={() => setIsMobileScrollPaused((prev) => !prev)}
            className="scroll-up-viewport relative h-[320px] overflow-hidden cursor-pointer select-none"
            title="Ketuk untuk menjeda atau melanjutkan gulir otomatis"
          >
            <div
              className="animate-scroll-up"
              style={{
                animationDuration: `${Math.max(20, topDepts.length * 2.8)}s`,
                animationPlayState: isMobileScrollPaused ? 'paused' : 'running',
              }}
            >
              <div>{topDepts.map((d, idx) => renderMobileDeptRow(d, idx, 'a'))}</div>
              <div aria-hidden="true">
                {topDepts.map((d, idx) => renderMobileDeptRow(d, idx, 'b'))}
              </div>
            </div>
          </div>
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
