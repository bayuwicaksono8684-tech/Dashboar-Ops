import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  RefreshCw,
  Search,
  Trophy,
} from 'lucide-react';
import type {
  Final2026ParetoPayload,
  Pareto2025Vs2026Row,
  ParetoNewStar2026Row,
  ParetoStatus,
} from '../types/dashboard';

interface Final2026ViewProps {
  initialDeptCode?: string;
}

type SegmentTab = 'PARETO_70' | 'NON_PARETO_30' | 'ZERO_2026' | 'ALL_2025' | 'NEW_STARS_2026';
type SortField =
  | 'rank2025'
  | 'net2025'
  | 'net2026'
  | 'diffNet'
  | 'growthPct'
  | 'qty2025'
  | 'qty2026'
  | 'share2025Pct'
  | 'cumShare2025Pct';

const PAGE_SIZE = 50;

function formatRp(val: number): string {
  const n = Math.round(val || 0);
  const sign = n < 0 ? '-' : '';
  return `${sign}Rp${Math.abs(n).toLocaleString('id-ID')}`;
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

function statusLabel(s: ParetoStatus): string {
  if (s === 'NAIK') return 'Naik';
  if (s === 'TURUN') return 'Turun';
  if (s === 'ZERO_2026') return '0 di 2026';
  return 'Stabil';
}

function statusTextClass(s: ParetoStatus): string {
  if (s === 'NAIK') return 'text-[#237A63]';
  if (s === 'TURUN') return 'text-[#B45309]';
  if (s === 'ZERO_2026') return 'text-[#DC2626]';
  return 'text-[#475569]';
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function Final2026View({ initialDeptCode = 'ALL' }: Final2026ViewProps) {
  const [payload, setPayload] = useState<Final2026ParetoPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [segment, setSegment] = useState<SegmentTab>('PARETO_70');
  const [deptFilter, setDeptFilter] = useState<string>(initialDeptCode || 'ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ParetoStatus>('ALL');
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('rank2025');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);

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
    setPage(1);
  }, [segment, deptFilter, statusFilter, search, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'rank2025' ? 'asc' : 'desc');
    }
  };

  const deptOptions = useMemo(() => {
    if (!payload) return [];
    return [...payload.byDepartment].sort((a, b) => a.deptCode.localeCompare(b.deptCode));
  }, [payload]);

  const filtered2025Rows = useMemo<Pareto2025Vs2026Row[]>(() => {
    if (!payload || segment === 'NEW_STARS_2026') return [];
    const q = search.trim().toLowerCase();
    const filtered = payload.rows.filter((r) => {
      if (segment === 'PARETO_70' && r.group !== 'PARETO_70') return false;
      if (segment === 'NON_PARETO_30' && r.group !== 'NON_PARETO_30') return false;
      if (segment === 'ZERO_2026' && (r.group !== 'PARETO_70' || r.status !== 'ZERO_2026')) return false;
      if (deptFilter !== 'ALL' && r.deptCode !== deptFilter) return false;
      if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
      if (q && !r.articleCode.toLowerCase().includes(q) && !r.articleName.toLowerCase().includes(q) && !r.deptName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const mult = sortDir === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      const av = a[sortField] ?? -Infinity;
      const bv = b[sortField] ?? -Infinity;
      return (Number(av) - Number(bv)) * mult;
    });
    return filtered;
  }, [payload, segment, deptFilter, statusFilter, search, sortField, sortDir]);

  const filteredNewStars = useMemo<ParetoNewStar2026Row[]>(() => {
    if (!payload || segment !== 'NEW_STARS_2026') return [];
    const q = search.trim().toLowerCase();
    return payload.newStars2026.filter((r) => {
      if (deptFilter !== 'ALL' && r.deptCode !== deptFilter) return false;
      if (q && !r.articleCode.toLowerCase().includes(q) && !r.articleName.toLowerCase().includes(q) && !r.deptName.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [payload, segment, deptFilter, search]);

  const totalItems = segment === 'NEW_STARS_2026' ? filteredNewStars.length : filtered2025Rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const paged2025 = filtered2025Rows.slice(startIdx, startIdx + PAGE_SIZE);
  const pagedNewStars = filteredNewStars.slice(startIdx, startIdx + PAGE_SIZE);

  const handleExportCsv = () => {
    if (!payload) return;
    let csvLines: string[] = [];
    if (segment === 'NEW_STARS_2026') {
      csvLines.push(
        ['Rank 2026', 'Kode Artikel', 'Nama Produk', 'Dept', 'Nama Dept', 'Status 2025', 'Qty 2025', 'Sales Nett 2025', 'Qty 2026', 'Sales Nett 2026', 'Selisih Nett', 'Share 2026 (%)', 'Kum 2026 (%)']
          .map(escapeCsvCell)
          .join(',')
      );
      for (const r of filteredNewStars) {
        csvLines.push(
          [
            r.rank2026,
            r.articleCode,
            r.articleName,
            r.deptCode,
            r.deptName,
            r.prevGroup === 'BARU_2026' ? 'Baru 2026' : 'Non-Pareto 30% (2025)',
            r.qty2025,
            r.net2025,
            r.qty2026,
            r.net2026,
            r.diffNet,
            r.share2026Pct.toFixed(2),
            r.cumShare2026Pct.toFixed(2),
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
    } else {
      csvLines.push(
        ['Rank 2025', 'Kelompok 2025', 'Kode Artikel', 'Nama Produk', 'Dept', 'Nama Dept', 'Qty 2025', 'Sales Nett 2025', 'Share 2025 (%)', 'Kum 2025 (%)', 'Qty 2026', 'Sales Nett 2026', 'Selisih Nett', 'Growth (%)', 'Status', 'Masuk Pareto 70% 2026']
          .map(escapeCsvCell)
          .join(',')
      );
      for (const r of filtered2025Rows) {
        csvLines.push(
          [
            r.rank2025,
            r.group === 'PARETO_70' ? 'Pareto 70%' : 'Non-Pareto 30%',
            r.articleCode,
            r.articleName,
            r.deptCode,
            r.deptName,
            r.qty2025,
            r.net2025,
            r.share2025Pct.toFixed(2),
            r.cumShare2025Pct.toFixed(2),
            r.qty2026,
            r.net2026,
            r.diffNet,
            r.growthPct !== null ? r.growthPct.toFixed(2) : '',
            statusLabel(r.status),
            r.isPareto2026 ? 'Ya' : 'Tidak',
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
    }

    const blob = new Blob([`\uFEFF${csvLines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `final-2026-pareto-70-30-${segment.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3 opacity-50" />;
    return sortDir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;
  };

  if (loading && !payload) {
    return (
      <div className="rounded-[24px] backdrop-blur-xl bg-white/55 border border-white/70 shadow-xl liquid-glass-card p-10 flex flex-col items-center justify-center gap-3 text-[#0F2744]">
        <Loader2 className="h-7 w-7 animate-spin text-[#D97706]" />
        <p className="text-sm font-semibold">Menghitung perbandingan Pareto 70/30 (2025 vs 2026)...</p>
      </div>
    );
  }

  if (error || !payload) {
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

  const maxBucketVal = Math.max(
    payload.paretoNet2025,
    payload.paretoNet2026,
    payload.nonParetoNet2025,
    payload.nonParetoNet2026,
    1
  );
  const topDepts = payload.byDepartment.slice(0, 10);
  const maxDeptVal = Math.max(...topDepts.map((d) => Math.max(d.paretoNet2025, d.paretoNet2026)), 1);

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="rounded-[24px] backdrop-blur-xl backdrop-saturate-150 bg-white/55 border border-white/65 border-t-white/85 shadow-xl liquid-glass-card px-5 sm:px-6 py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="h-11 w-11 rounded-2xl bg-[#0F2744] text-[#FCD34D] flex items-center justify-center shrink-0 shadow-sm">
              <Trophy className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F2744] tracking-tight truncate">
                Final 2026 · Pareto 70/30
              </h2>
              <p className="text-xs font-medium text-[#475569] tabular-nums">
                {payload.period2025Label} vs {payload.period2026Label} · Nett ex-PPN (tanpa Dept X)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void fetchData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/70 hover:bg-white border border-white/85 text-xs font-semibold text-[#1E4B6B] transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F2744] hover:bg-[#1B4462] text-xs font-semibold text-[#FCD34D] shadow-sm transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-[20px] backdrop-blur-xl bg-white/58 border border-white/70 shadow-lg liquid-glass-card p-5 space-y-2">
          <p className="text-xs font-bold text-[#475569]">Total Produk (Nett)</p>
          <p className="text-2xl font-extrabold text-[#0F2744] tabular-nums tracking-tight">
            {formatShortRp(payload.totalNet2026)}
          </p>
          <p className="text-xs text-[#475569] tabular-nums">
            2025: <strong className="text-[#0F2744]">{formatShortRp(payload.totalNet2025)}</strong> ·{' '}
            <strong className={payload.totalGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'}>
              {formatPct(payload.totalGrowthPct, true)}
            </strong>
          </p>
          <p className="text-[11px] text-[#64748B] tabular-nums">
            {payload.totalSkus2025.toLocaleString('id-ID')} SKU (2025) → {payload.totalSkus2026.toLocaleString('id-ID')} SKU (2026)
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSegment('PARETO_70');
            setStatusFilter('ALL');
          }}
          className="text-left rounded-[20px] backdrop-blur-xl bg-white/62 hover:bg-white/80 border border-white/75 shadow-lg liquid-glass-card p-5 space-y-2 transition-colors cursor-pointer"
        >
          <p className="text-xs font-bold text-[#B45309]">Pareto 70% (2025)</p>
          <p className="text-2xl font-extrabold text-[#0F2744] tabular-nums tracking-tight">
            {formatShortRp(payload.paretoNet2026)}
          </p>
          <p className="text-xs text-[#475569] tabular-nums">
            2025: <strong className="text-[#0F2744]">{formatShortRp(payload.paretoNet2025)}</strong> ·{' '}
            <strong className={payload.paretoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'}>
              {formatPct(payload.paretoGrowthPct, true)}
            </strong>
          </p>
          <p className="text-[11px] text-[#64748B] tabular-nums">
            {payload.paretoSkuCount.toLocaleString('id-ID')} SKU ({formatPct(payload.paretoSkuSharePct)}) · Porsi 2026: {formatPct(payload.paretoShareOf2026Pct)}
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setSegment('NON_PARETO_30');
            setStatusFilter('ALL');
          }}
          className="text-left rounded-[20px] backdrop-blur-xl bg-white/58 hover:bg-white/78 border border-white/70 shadow-lg liquid-glass-card p-5 space-y-2 transition-colors cursor-pointer"
        >
          <p className="text-xs font-bold text-[#475569]">Non-Pareto 30% (2025)</p>
          <p className="text-2xl font-extrabold text-[#0F2744] tabular-nums tracking-tight">
            {formatShortRp(payload.nonParetoNet2026)}
          </p>
          <p className="text-xs text-[#475569] tabular-nums">
            2025: <strong className="text-[#0F2744]">{formatShortRp(payload.nonParetoNet2025)}</strong> ·{' '}
            <strong className={payload.nonParetoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'}>
              {formatPct(payload.nonParetoGrowthPct, true)}
            </strong>
          </p>
          <p className="text-[11px] text-[#64748B] tabular-nums">
            {payload.nonParetoSkuCount.toLocaleString('id-ID')} SKU · Bintang Baru 2026: {payload.newStars2026Count.toLocaleString('id-ID')} SKU
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setSegment('ZERO_2026');
            setStatusFilter('ALL');
          }}
          className="text-left rounded-[20px] backdrop-blur-xl bg-white/58 hover:bg-white/78 border border-white/70 shadow-lg liquid-glass-card p-5 space-y-2 transition-colors cursor-pointer"
        >
          <p className="text-xs font-bold text-[#DC2626]">Pareto 2025 · 0 di 2026</p>
          <p className="text-2xl font-extrabold text-[#DC2626] tabular-nums tracking-tight">
            {payload.statusCounts.zero2026.toLocaleString('id-ID')} SKU
          </p>
          <p className="text-xs text-[#475569] tabular-nums">
            Naik <strong className="text-[#237A63]">{payload.statusCounts.naik}</strong> · Turun{' '}
            <strong className="text-[#B45309]">{payload.statusCounts.turun}</strong> · Stabil{' '}
            <strong className="text-[#0F2744]">{payload.statusCounts.stabil}</strong>
          </p>
          <p className="text-[11px] text-[#64748B]">
            Klik kartu untuk lihat daftar SKU Pareto yang berhenti terjual
          </p>
        </button>
      </div>

      {/* Comparison Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Pareto 70 vs Non-Pareto 30 bars */}
        <section className="lg:col-span-5 rounded-[24px] backdrop-blur-xl bg-white/58 border border-white/70 shadow-xl liquid-glass-card p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
              Retensi Kelompok 70/30
            </h3>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#0F2744]" />
                2025
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#D97706]" />
                2026
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {/* Pareto 70% */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F2744]">
                  Pareto 70% ({payload.paretoSkuCount.toLocaleString('id-ID')} SKU)
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    payload.paretoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
                  }`}
                >
                  {formatPct(payload.paretoGrowthPct, true)}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-5 rounded-md bg-[#0F2744]/8 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-[#0F2744]"
                      style={{ width: `${Math.max(4, (payload.paretoNet2025 / maxBucketVal) * 100)}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-[11px] font-bold text-[#0F2744] tabular-nums">
                    {formatShortRp(payload.paretoNet2025)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-5 rounded-md bg-[#D97706]/10 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-[#D97706]"
                      style={{ width: `${Math.max(4, (payload.paretoNet2026 / maxBucketVal) * 100)}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-[11px] font-bold text-[#B45309] tabular-nums">
                    {formatShortRp(payload.paretoNet2026)}
                  </span>
                </div>
              </div>
            </div>

            {/* Non-Pareto 30% */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-bold text-[#0F2744]">
                  Non-Pareto 30% ({payload.nonParetoSkuCount.toLocaleString('id-ID')} SKU)
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    payload.nonParetoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
                  }`}
                >
                  {formatPct(payload.nonParetoGrowthPct, true)}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-5 rounded-md bg-[#0F2744]/8 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-[#1B4462]"
                      style={{ width: `${Math.max(4, (payload.nonParetoNet2025 / maxBucketVal) * 100)}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-[11px] font-bold text-[#1B4462] tabular-nums">
                    {formatShortRp(payload.nonParetoNet2025)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-5 rounded-md bg-[#237A63]/10 overflow-hidden">
                    <div
                      className="h-full rounded-md bg-[#237A63]"
                      style={{ width: `${Math.max(4, (payload.nonParetoNet2026 / maxBucketVal) * 100)}%` }}
                    />
                  </div>
                  <span className="w-20 text-right text-[11px] font-bold text-[#237A63] tabular-nums">
                    {formatShortRp(payload.nonParetoNet2026)}
                  </span>
                </div>
              </div>
            </div>

            {/* New Stars 2026 Summary */}
            <div className="pt-3 border-t border-[#0F2744]/10 flex items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-[#0F2744]">Bintang Baru 2026 (Masuk Pareto 70% 2026)</p>
                <p className="text-[11px] text-[#64748B] tabular-nums">
                  {payload.newStars2026Count.toLocaleString('id-ID')} SKU · {formatShortRp(payload.newStars2026Net)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSegment('NEW_STARS_2026')}
                className="px-3 py-1.5 rounded-full bg-[#0F2744]/10 hover:bg-[#0F2744] hover:text-white text-[11px] font-bold text-[#0F2744] transition-colors cursor-pointer shrink-0"
              >
                Lihat Daftar
              </button>
            </div>
          </div>
        </section>

        {/* Right: Top 10 Departments Pareto 2025 vs 2026 */}
        <section className="lg:col-span-7 rounded-[24px] backdrop-blur-xl bg-white/58 border border-white/70 shadow-xl liquid-glass-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-[#0F2744]">
              Top 10 Departemen · Pareto 2025 vs 2026
            </h3>
            {deptFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setDeptFilter('ALL')}
                className="text-xs font-bold text-[#1E4B6B] underline cursor-pointer"
              >
                Reset Filter ({deptFilter})
              </button>
            )}
          </div>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
            {topDepts.map((d) => {
              const isSelected = deptFilter === d.deptCode;
              return (
                <button
                  key={d.deptCode}
                  type="button"
                  onClick={() => setDeptFilter((prev) => (prev === d.deptCode ? 'ALL' : d.deptCode))}
                  className={`w-full text-left rounded-xl px-3 py-2 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50/85 border-amber-400/80'
                      : 'bg-white/45 hover:bg-white/75 border-white/70'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                    <span className="font-bold text-[#0F2744] truncate">
                      {d.deptCode} · {d.deptName}
                      <span className="ml-2 text-[11px] font-medium text-[#64748B] tabular-nums">
                        ({d.paretoSkuCount} SKU · {d.zero2026Count} mati)
                      </span>
                    </span>
                    <span
                      className={`font-bold tabular-nums shrink-0 ${
                        d.paretoGrowthPct >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
                      }`}
                    >
                      {formatPct(d.paretoGrowthPct, true)}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-1">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-[#0F2744]/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#0F2744]"
                          style={{ width: `${Math.max(2, (d.paretoNet2025 / maxDeptVal) * 100)}%` }}
                        />
                      </div>
                      <span className="w-16 text-right text-[10.5px] font-semibold text-[#0F2744] tabular-nums">
                        {formatShortRp(d.paretoNet2025)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-[#D97706]/12 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#D97706]"
                          style={{ width: `${Math.max(2, (d.paretoNet2026 / maxDeptVal) * 100)}%` }}
                        />
                      </div>
                      <span className="w-16 text-right text-[10.5px] font-semibold text-[#B45309] tabular-nums">
                        {formatShortRp(d.paretoNet2026)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Main Comparison Table */}
      <section className="rounded-[24px] backdrop-blur-xl bg-white/62 border border-white/75 shadow-xl liquid-glass-card overflow-hidden">
        {/* Controls Header */}
        <div className="p-4 sm:p-5 border-b border-[#0F2744]/10 space-y-3 bg-white/40">
          {/* Segment Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['PARETO_70', `Pareto 70% (${payload.paretoSkuCount})`],
                ['NON_PARETO_30', `Non-Pareto 30% (${payload.nonParetoSkuCount})`],
                ['ZERO_2026', `0 di 2026 (${payload.statusCounts.zero2026})`],
                ['ALL_2025', `Semua 2025 (${payload.totalSkus2025})`],
                ['NEW_STARS_2026', `Bintang Baru 2026 (${payload.newStars2026Count})`],
              ] as Array<[SegmentTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSegment(key);
                  setStatusFilter('ALL');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  segment === key
                    ? 'bg-[#0F2744] text-[#FCD34D] shadow-sm'
                    : 'bg-white/65 hover:bg-white text-[#1E293B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Search + Dropdowns */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode artikel atau nama produk..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/85 border border-white/95 text-xs sm:text-sm text-[#0F2744] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-amber-400/50"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter departemen"
              className="px-3 py-2 rounded-xl bg-white/85 border border-white/95 text-xs sm:text-sm font-semibold text-[#0F2744] focus:outline-none focus:ring-2 focus:ring-amber-400/50 cursor-pointer"
            >
              <option value="ALL">Semua Departemen</option>
              {deptOptions.map((d) => (
                <option key={d.deptCode} value={d.deptCode}>
                  {d.deptCode} · {d.deptName}
                </option>
              ))}
            </select>

            {segment !== 'NEW_STARS_2026' && segment !== 'ZERO_2026' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ParetoStatus)}
                aria-label="Filter status"
                className="px-3 py-2 rounded-xl bg-white/85 border border-white/95 text-xs sm:text-sm font-semibold text-[#0F2744] focus:outline-none focus:ring-2 focus:ring-amber-400/50 cursor-pointer"
              >
                <option value="ALL">Semua Status</option>
                <option value="NAIK">Naik</option>
                <option value="TURUN">Turun</option>
                <option value="STABIL">Stabil</option>
                <option value="ZERO_2026">0 di 2026</option>
              </select>
            )}
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto custom-scrollbar">
          {segment === 'NEW_STARS_2026' ? (
            <table className="w-full text-xs sm:text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#1B4462] text-white text-left">
                  <th className="px-3 py-2.5 font-bold whitespace-nowrap">#26</th>
                  <th className="px-3 py-2.5 font-bold whitespace-nowrap">Artikel &amp; Nama Produk</th>
                  <th className="px-3 py-2.5 font-bold whitespace-nowrap">Dept</th>
                  <th className="px-3 py-2.5 font-bold whitespace-nowrap">Asal 2025</th>
                  <th className="px-3 py-2.5 font-bold text-right whitespace-nowrap">Qty 25</th>
                  <th className="px-3 py-2.5 font-bold text-right whitespace-nowrap">Sales 2025</th>
                  <th className="px-3 py-2.5 font-bold text-right whitespace-nowrap">Qty 26</th>
                  <th className="px-3 py-2.5 font-bold text-right whitespace-nowrap">Sales 2026</th>
                  <th className="px-3 py-2.5 font-bold text-right whitespace-nowrap">Selisih</th>
                  <th className="px-3 py-2.5 font-bold text-right whitespace-nowrap">Kum. 26</th>
                </tr>
              </thead>
              <tbody>
                {pagedNewStars.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-[#64748B] font-medium">
                      Tidak ada produk yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  pagedNewStars.map((r, idx) => (
                    <tr
                      key={r.articleCode}
                      className={`border-t border-[#E2E8F0] ${
                        idx % 2 === 1 ? 'bg-[#F8FAFC]/85' : 'bg-white/75'
                      }`}
                    >
                      <td className="px-3 py-2 font-bold text-[#0F2744] tabular-nums">{r.rank2026}</td>
                      <td className="px-3 py-2 min-w-[230px]">
                        <div className="font-bold text-[#0F2744] leading-snug">{r.articleName}</div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">{r.articleCode}</div>
                      </td>
                      <td className="px-3 py-2 font-semibold text-[#1E4B6B] whitespace-nowrap">{r.deptCode}</td>
                      <td className="px-3 py-2 text-[11.5px] font-semibold text-[#475569] whitespace-nowrap">
                        {r.prevGroup === 'BARU_2026' ? 'Baru di 2026' : 'Non-Pareto 30%'}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-[#475569]">{r.qty2025.toLocaleString('id-ID')}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-[#475569] whitespace-nowrap">{formatRp(r.net2025)}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-semibold text-[#0F2744]">{r.qty2026.toLocaleString('id-ID')}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">{formatRp(r.net2026)}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-bold text-[#237A63] whitespace-nowrap">+{formatRp(r.diffNet)}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-[#475569]">{formatPct(r.cumShare2026Pct)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-xs sm:text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#1B4462] text-white text-left">
                  <th className="px-3 py-2.5 whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('rank2025')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      #25 {renderSortIcon('rank2025')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 font-bold whitespace-nowrap">Artikel &amp; Nama Produk</th>
                  <th className="px-3 py-2.5 font-bold whitespace-nowrap">Dept</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('qty2025')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      Qty 25 {renderSortIcon('qty2025')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('net2025')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      Sales 2025 {renderSortIcon('net2025')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('cumShare2025Pct')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      Kum. 25 {renderSortIcon('cumShare2025Pct')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('qty2026')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      Qty 26 {renderSortIcon('qty2026')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('net2026')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      Sales 2026 {renderSortIcon('net2026')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('diffNet')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      Selisih {renderSortIcon('diffNet')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button type="button" onClick={() => handleSort('growthPct')} className="inline-flex items-center gap-1 font-bold cursor-pointer">
                      Growth {renderSortIcon('growthPct')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 font-bold whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody>
                {paged2025.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-8 text-center text-[#64748B] font-medium">
                      Tidak ada produk yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  paged2025.map((r, idx) => (
                    <tr
                      key={r.articleCode}
                      className={`border-t border-[#E2E8F0] ${
                        idx % 2 === 1 ? 'bg-[#F8FAFC]/85' : 'bg-white/75'
                      }`}
                    >
                      <td className="px-3 py-2 font-bold text-[#0F2744] tabular-nums">{r.rank2025}</td>
                      <td className="px-3 py-2 min-w-[230px]">
                        <div className="font-bold text-[#0F2744] leading-snug">{r.articleName}</div>
                        <div className="text-[11px] text-[#64748B] tabular-nums">
                          {r.articleCode} · {r.group === 'PARETO_70' ? 'Pareto 70%' : 'Non-Pareto 30%'}
                          {r.isPareto2026 ? ' · Tetap Pareto 26' : ''}
                        </div>
                      </td>
                      <td className="px-3 py-2 font-semibold text-[#1E4B6B] whitespace-nowrap">{r.deptCode}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-[#475569]">{r.qty2025.toLocaleString('id-ID')}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-semibold text-[#0F2744] whitespace-nowrap">{formatRp(r.net2025)}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-[#64748B]">{formatPct(r.cumShare2025Pct)}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-[#475569]">{r.qty2026.toLocaleString('id-ID')}</td>
                      <td className="px-3 py-2 text-right tabular-nums font-bold text-[#0F2744] whitespace-nowrap">{formatRp(r.net2026)}</td>
                      <td
                        className={`px-3 py-2 text-right tabular-nums font-semibold whitespace-nowrap ${
                          r.diffNet >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
                        }`}
                      >
                        {r.diffNet > 0 ? '+' : ''}
                        {formatRp(r.diffNet)}
                      </td>
                      <td
                        className={`px-3 py-2 text-right tabular-nums font-bold whitespace-nowrap ${
                          (r.growthPct ?? 0) >= 0 ? 'text-[#237A63]' : 'text-[#DC2626]'
                        }`}
                      >
                        {formatPct(r.growthPct, true)}
                      </td>
                      <td className={`px-3 py-2 font-bold whitespace-nowrap ${statusTextClass(r.status)}`}>
                        {statusLabel(r.status)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="px-4 sm:px-5 py-3 bg-white/45 border-t border-[#0F2744]/10 flex items-center justify-between gap-3 text-xs text-[#475569]">
          <span className="tabular-nums font-medium">
            Menampilkan {totalItems === 0 ? 0 : startIdx + 1}–{Math.min(startIdx + PAGE_SIZE, totalItems)} dari{' '}
            <strong className="text-[#0F2744]">{totalItems.toLocaleString('id-ID')}</strong> produk
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Halaman sebelumnya"
              className="h-8 w-8 rounded-full bg-white/75 hover:bg-white disabled:opacity-40 border border-white/90 flex items-center justify-center text-[#0F2744] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-bold text-[#0F2744] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Halaman berikutnya"
              className="h-8 w-8 rounded-full bg-white/75 hover:bg-white disabled:opacity-40 border border-white/90 flex items-center justify-center text-[#0F2744] cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
