import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Hourglass,
  Image as ImageIcon,
  Package,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import type { DashboardPayload, DeadstockItem } from '../types/dashboard';
import {
  formatJutaOnly,
  formatNumberId,
  formatPercentId,
  formatRupiahCompact,
  formatRupiahHalfUp,
  formatRupiahRbJt,
  formatSqmCompact,
} from '../lib/sheetsApi';
import { CmhDonutChart } from './CmhDonutChart';
import { MonthlyTrendChart } from './MonthlyTrendChart';
import { GlassyFilterNavbar } from './GlassyFilterNavbar';
import { PeopleView } from './PeopleView';
import { DownloadView } from './DownloadView';
import { SmtDeptAchievementView } from './SmtDeptAchievementView';
import { TrenDesemberView } from './TrenDesemberView';
import { Compare2025vs2026View } from './Compare2025vs2026View';
import { WeeklyView } from './WeeklyView';
import { QnaView } from './QnaView';
import { Final2026View } from './Final2026View';
import { renderDeadstockSummarySlideJpg } from '../utils/deadstockSlideJpg';

interface DashboardViewProps {
  data: DashboardPayload | null;
  loading: boolean;
  dept: string;
  cmh: string;
  periode: string;
  dashboardSection: 'store' | 'compare_2526' | 'people' | 'smt_dept' | 'weekly' | 'tren' | 'download' | 'final_2026' | 'qna';
  dsType: 'DS3' | 'DS6' | 'DS12';
  topProdRange: 'ytd' | 'month';
  onChangeDept: (dept: string) => void;
  onChangePeriode: (periode: string) => void;
  onSelectCompare2526: () => void;
  onSelectPeople: () => void;
  onSelectSmtDept: () => void;
  onSelectWeekly: () => void;
  onSelectTren: () => void;
  onSelectDownload: () => void;
  onSelectFinal2026: () => void;
  onSelectQna: () => void;
  onChangeDsType: (dsType: 'DS3' | 'DS6' | 'DS12') => void;
  onChangeTopProdRange: (range: 'ytd' | 'month') => void;
  onOpenInput: (tab?: 'sale' | 'target' | 'deadstock' | 'category') => void;
  onRefreshSync: () => void;
}

export function DashboardView({
  data,
  loading,
  dept,
  cmh,
  periode,
  dashboardSection,
  dsType,
  topProdRange,
  onChangeDept,
  onChangePeriode,
  onSelectCompare2526,
  onSelectPeople,
  onSelectSmtDept,
  onSelectWeekly,
  onSelectTren,
  onSelectDownload,
  onSelectFinal2026,
  onSelectQna,
  onChangeDsType,
  onChangeTopProdRange,
  onOpenInput,
  onRefreshSync,
}: DashboardViewProps) {
  const [previewItem, setPreviewItem] = useState<DeadstockItem | null>(null);
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgAspect, setImgAspect] = useState<number | null>(null);
  const [ruparupaState, setRuparupaState] = useState<{
    loading: boolean;
    imageUrl: string | null;
    productUrl: string;
  }>({
    loading: false,
    imageUrl: null,
    productUrl: '',
  });
  const [prodSearch, setProdSearch] = useState('');
  const [prodSearchState, setProdSearchState] = useState<{
    loading: boolean;
    monthLabel: string;
    rows: DashboardPayload['topProducts']['rows'];
  }>({
    loading: false,
    monthLabel: '',
    rows: [],
  });

  const [pencapaianSlide, setPencapaianSlide] = useState<'pencapaian' | 'financing' | 'ruparupa'>(
    'pencapaian'
  );
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const cardTouchStartRef = useRef<{ x: number; y: number } | null>(null);

  const slideOrder: Array<'pencapaian' | 'financing' | 'ruparupa'> = [
    'pencapaian',
    'financing',
    'ruparupa',
  ];
  const goToPencapaianSlide = (next: 'pencapaian' | 'financing' | 'ruparupa') => {
    setPencapaianSlide((cur) => {
      const curIdx = slideOrder.indexOf(cur);
      const nextIdx = slideOrder.indexOf(next);
      if (curIdx === nextIdx) return cur;
      setSlideDirection(nextIdx > curIdx ? 1 : -1);
      return next;
    });
  };

  const [deadstockSlide, setDeadstockSlide] = useState<'deadstock' | 'sold'>('deadstock');
  const [deadstockSlideDir, setDeadstockSlideDir] = useState<1 | -1>(1);
  const [soldDetailDeptCode, setSoldDetailDeptCode] = useState<string | null>(null);
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [slideJpgUrl, setSlideJpgUrl] = useState<string | null>(null);
  const dsTouchStartRef = useRef<{ x: number; y: number } | null>(null);

  const goToDeadstockSlide = (next: 'deadstock' | 'sold') => {
    setDeadstockSlide((cur) => {
      if (cur === next) return cur;
      setDeadstockSlideDir(next === 'sold' ? 1 : -1);
      return next;
    });
  };

  useEffect(() => {
    if (!soldDetailDeptCode && !slideModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (slideModalOpen) setSlideModalOpen(false);
        if (soldDetailDeptCode) setSoldDetailDeptCode(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [soldDetailDeptCode, slideModalOpen]);

  useEffect(() => {
    if (!slideModalOpen || !data?.deadstock?.sold) {
      return;
    }
    let cancelled = false;
    setSlideJpgUrl(null);
    renderDeadstockSummarySlideJpg({
      dsLabel: data.deadstock.dsLabel,
      dsType,
      sold: data.deadstock.sold,
    })
      .then((jpg) => {
        if (!cancelled) setSlideJpgUrl(jpg);
      })
      .catch(() => {
        if (!cancelled) setSlideJpgUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [slideModalOpen, data?.deadstock?.sold, data?.deadstock?.dsLabel, dsType]);

  const handleDownloadSlideJpg = () => {
    if (!slideJpgUrl || !data?.deadstock?.sold) return;
    const monthSlug = (data.deadstock.sold.monthLabel || 'Bulan-Berjalan')
      .replace(/\s+/g, '-')
      .replace(/[^a-zA-Z0-9-_]/g, '');
    const link = document.createElement('a');
    link.href = slideJpgUrl;
    link.download = `Summary-Deadstock-Terjual-${dsType}-${monthSlug}-16x9.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isBaOrAll = dept === 'BA' || dept === 'ALL';
  const isStoreSelected = dept === 'ALL';

  useEffect(() => {
    if (!isStoreSelected && pencapaianSlide !== 'pencapaian') {
      setSlideDirection(-1);
      setPencapaianSlide('pencapaian');
    }
    if (!isStoreSelected && deadstockSlide !== 'deadstock') {
      setDeadstockSlideDir(-1);
      setDeadstockSlide('deadstock');
    }
    if (!isStoreSelected && soldDetailDeptCode) {
      setSoldDetailDeptCode(null);
    }
    if (!isStoreSelected && slideModalOpen) {
      setSlideModalOpen(false);
    }
  }, [isStoreSelected, pencapaianSlide, deadstockSlide, soldDetailDeptCode, slideModalOpen]);

  const openPreview = (item: DeadstockItem) => {
    setImgError(false);
    setImgLoaded(false);
    setImgAspect(null);
    setPreviewItem(item);
  };

  useEffect(() => {
    setImgLoaded(false);
    setImgAspect(null);
    if (!previewItem) {
      setRuparupaState({ loading: false, imageUrl: null, productUrl: '' });
      return;
    }

    const fallbackUrl = `https://www.ruparupa.com/jual/${encodeURIComponent(previewItem.article)}.html`;
    if (previewItem.imageUrl) {
      setRuparupaState({
        loading: false,
        imageUrl: previewItem.imageUrl,
        productUrl: fallbackUrl,
      });
      return;
    }

    const ctrl = new AbortController();
    setRuparupaState({
      loading: true,
      imageUrl: null,
      productUrl: fallbackUrl,
    });

    fetch(`/api/ruparupa-product?article=${encodeURIComponent(previewItem.article)}`, {
      signal: ctrl.signal,
    })
      .then((r) => r.json())
      .then((res: { found?: boolean; imageUrl?: string | null; productUrl?: string }) => {
        if (ctrl.signal.aborted) return;
        setRuparupaState({
          loading: false,
          imageUrl: res.imageUrl || null,
          productUrl: res.productUrl || fallbackUrl,
        });
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setRuparupaState({
          loading: false,
          imageUrl: null,
          productUrl: fallbackUrl,
        });
      });

    return () => ctrl.abort();
  }, [previewItem]);

  useEffect(() => {
    const trimmed = prodSearch.trim();
    if (!trimmed) {
      setProdSearchState({ loading: false, monthLabel: '', rows: [] });
      return;
    }

    const ctrl = new AbortController();
    setProdSearchState((prev) => ({ ...prev, loading: true }));

    const timer = window.setTimeout(() => {
      const qs = new URLSearchParams({
        dept,
        cmh,
        periode,
        topProdRange,
        q: trimmed,
      });
      fetch(`/api/top-products-search?${qs.toString()}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then(
          (res: {
            monthLabel?: string;
            rows?: DashboardPayload['topProducts']['rows'];
          }) => {
            if (ctrl.signal.aborted) return;
            setProdSearchState({
              loading: false,
              monthLabel: res.monthLabel || '',
              rows: res.rows || [],
            });
          }
        )
        .catch(() => {
          if (ctrl.signal.aborted) return;
          setProdSearchState((prev) => ({ ...prev, loading: false }));
        });
    }, 180);

    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [prodSearch, dept, cmh, periode, topProdRange, data?.meta.lastSyncedAt, data?.meta.totalTransactions]);

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <div className="flex justify-center">
          <div className="h-[52px] w-full max-w-[540px] bg-white/30 backdrop-blur-xl rounded-full border border-white/40 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-6">
            <div className="h-[460px] bg-white/35 backdrop-blur-xl rounded-[24px] border border-white/50 animate-pulse" />
            <div className="h-[420px] bg-white/35 backdrop-blur-xl rounded-[24px] border border-white/50 animate-pulse" />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <div className="h-64 bg-white/35 backdrop-blur-xl rounded-[24px] border border-white/50 animate-pulse" />
            <div className="h-64 bg-white/35 backdrop-blur-xl rounded-[24px] border border-white/50 animate-pulse" />
            <div className="h-48 bg-white/35 backdrop-blur-xl rounded-[24px] border border-white/50 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center">
        <div className="rounded-[24px] p-8 backdrop-blur-xl backdrop-saturate-150 bg-white/45 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-4">
          <h2 className="text-xl font-bold text-[#1D2B45]">Data Spreadsheet Belum Tersedia</h2>
          <p className="text-sm text-stone-700">
            Gagal memuat data awal dari Google Sheets. Klik tombol di bawah untuk memuat ulang data.
          </p>
          <button
            type="button"
            onClick={onRefreshSync}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#24577C] text-white text-sm font-semibold hover:bg-[#1D2B45] transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Muat Ulang Data
          </button>
        </div>
      </div>
    );
  }

  const MONTH_MMM_ID: Record<number, string> = {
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

  const getAchievementColor = (pct: number) => {
    if (pct >= 100) return 'text-[#369E83]';
    if (pct >= 65) return 'text-[#E58A20]';
    return 'text-[#DC2626]';
  };

  const currentAreaSqm =
    data.productivity.rankedDepts.find((d) => d.deptCode === dept)?.areaSqm ??
    data.meta.departments.find((d) => d.code === dept)?.areaSqm ??
    0;
  const currentAreaFormatted = currentAreaSqm.toLocaleString('id-ID', {
    maximumFractionDigits: 2,
  });

  const selectedPencapaianDeptName =
    dept === 'ALL'
      ? 'Store'
      : data.meta.departments.find((d) => d.code === dept)?.name ||
        data.deptSales.deptName ||
        dept;
  const selectedPencapaianPeriodLabel =
    periode === 'YTD'
      ? 'YTD'
      : data.meta.periods.find((p) => p.value === periode)?.label ||
        (MONTH_MMM_ID[Number(periode)] ? `${MONTH_MMM_ID[Number(periode)]} 26` : '');

  const prodMarqueeDurationSec = Math.max(36, data.productivity.rankedDepts.length * 3);
  const monthlyMarqueeDurationSec = Math.max(18, data.monthlyTable.rows.length * 1.8);

  // Tampilkan grafik garis dari Januari sampai bulan sebelumnya jika bulan ini sudah berbeda bulan
  const nowDate = new Date();
  const nowYear = nowDate.getFullYear();
  const nowMonth = nowDate.getMonth() + 1;
  const ytdYearMatch = data.monthlyTable.ytd.label.match(/\b(20\d{2})\b/);
  const dataYear = ytdYearMatch ? parseInt(ytdYearMatch[1], 10) : 2026;
  const maxCompletedPrevMonth =
    nowYear > dataYear ? 12 : nowYear === dataYear && nowMonth > 1 ? nowMonth - 1 : 0;
  const prevMonthTrendRows =
    maxCompletedPrevMonth >= 1
      ? data.monthlyTable.rows.filter(
          (r) => r.month >= 1 && r.month <= maxCompletedPrevMonth
        )
      : [];

  return (
    <div className="max-w-7xl mx-auto px-6 pt-5 pb-24 md:pb-12 space-y-6">
      {/* Liquid Glass Floating Pill Navbar: Departemen | 2025 vs 2026 | People | Pencapaian SMT | Tren | Periode | Download */}
      <GlassyFilterNavbar
        dept={dept}
        periode={periode}
        activeSection={dashboardSection}
        departments={data.meta.departments}
        periods={data.meta.periods}
        onChangeDept={onChangeDept}
        onChangePeriode={onChangePeriode}
        onSelectCompare2526={onSelectCompare2526}
        onSelectPeople={onSelectPeople}
        onSelectSmtDept={onSelectSmtDept}
        onSelectWeekly={onSelectWeekly}
        onSelectTren={onSelectTren}
        onSelectDownload={onSelectDownload}
        onSelectFinal2026={onSelectFinal2026}
        onSelectQna={onSelectQna}
      />

      {dashboardSection === 'final_2026' ? (
        <Final2026View
          initialDeptCode={dept}
          cluster2025vs2026={data.downloadReport?.cluster2025vs2026}
        />
      ) : dashboardSection === 'qna' ? (
        <QnaView
          dept={dept}
          periode={periode}
          dsType={dsType}
          lastSyncedAt={data.meta.lastSyncedAt}
        />
      ) : dashboardSection === 'download' && data.downloadReport ? (
        <DownloadView report={data.downloadReport} />
      ) : dashboardSection === 'compare_2526' ? (
        <Compare2025vs2026View
          data={data.downloadReport?.cluster2025vs2026}
          onRefreshSync={onRefreshSync}
        />
      ) : dashboardSection === 'weekly' ? (
        <WeeklyView
          data={data.downloadReport?.weeklySmt}
          report={data.downloadReport}
          onRefreshSync={onRefreshSync}
        />
      ) : dashboardSection === 'tren' ? (
        <TrenDesemberView data={data.trenDesember} />
      ) : dashboardSection === 'smt_dept' && data.smtDeptBreakdown ? (
        <SmtDeptAchievementView data={data.smtDeptBreakdown} initialDeptCode={dept} />
      ) : dashboardSection === 'people' && data.people ? (
        <PeopleView people={data.people} />
      ) : (
      /* Main Content Grid: Single Column on Mobile (24px gap), 2 Columns on Desktop */
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-6 space-y-6 min-w-0">
          {/* 1. Card Pencapaian + Produktifitas SQM (Geser ke kanan -> Financing -> Rupa-Rupa saat Store dipilih) */}
          <section
            onTouchStart={(e) => {
              if (!isStoreSelected) return;
              if ((e.target as HTMLElement | null)?.closest('button')) {
                cardTouchStartRef.current = null;
                return;
              }
              const touch = e.touches[0];
              if (touch) {
                cardTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
              }
            }}
            onTouchEnd={(e) => {
              if (!isStoreSelected || !cardTouchStartRef.current) return;
              const touch = e.changedTouches[0];
              const start = cardTouchStartRef.current;
              cardTouchStartRef.current = null;
              if (!touch) return;
              const deltaX = touch.clientX - start.x;
              const deltaY = touch.clientY - start.y;
              if (Math.abs(deltaX) < 36 || Math.abs(deltaX) < Math.abs(deltaY) * 1.15) return;
              const curIdx = slideOrder.indexOf(pencapaianSlide);
              if (deltaX < 0 && curIdx < slideOrder.length - 1) {
                goToPencapaianSlide(slideOrder[curIdx + 1]);
              } else if (deltaX > 0 && curIdx > 0) {
                goToPencapaianSlide(slideOrder[curIdx - 1]);
              }
            }}
            className="overflow-hidden touch-pan-y backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-3"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

            {pencapaianSlide === 'pencapaian' || !isStoreSelected ? (
              <motion.div
                key="slide-pencapaian"
                initial={{ opacity: 0.35, x: slideDirection * 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 space-y-3"
              >
                  {/* Pencapaian */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="min-w-0 text-[14px] sm:text-[15px] font-semibold text-[#1D293B] leading-snug">
                        Pencapaian {selectedPencapaianDeptName}
                        {selectedPencapaianPeriodLabel && (
                          <span className="text-[#475569] font-medium">
                            {' '}· {selectedPencapaianPeriodLabel}
                          </span>
                        )}
                      </h2>
                      {isStoreSelected && (
                        <button
                          type="button"
                          onClick={() => goToPencapaianSlide('financing')}
                          onTouchStart={(e) => e.stopPropagation()}
                          onTouchEnd={(e) => e.stopPropagation()}
                          className="relative z-20 group inline-flex items-center justify-center gap-1 min-h-[32px] sm:min-h-[34px] px-3 py-1.5 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[11px] sm:text-[11.5px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                          aria-label="Geser ke kanan untuk melihat Financing"
                        >
                          <span>Financing</span>
                          <ChevronRight
                            className="h-3.5 w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:translate-x-0.5"
                            strokeWidth={2.4}
                          />
                        </button>
                      )}
                    </div>
                    {dept === 'ALL' ? (
                      <div className="mt-1 flex items-baseline gap-2.5 whitespace-nowrap">
                        <span className="text-[20px] font-extrabold text-[#1E4B6B] tracking-tight leading-none tabular-nums">
                          {formatRupiahCompact(data.storeAchievement.totalSalesGross)}
                        </span>
                        <span className="text-[20px] font-extrabold text-[#1E4B6B] leading-none tabular-nums">
                          / {formatPercentId(data.storeAchievement.achievementPct)}
                        </span>
                      </div>
                    ) : (
                      <div className="mt-1 text-[20px] font-extrabold text-[#1E4B6B] tracking-tight leading-tight tabular-nums whitespace-nowrap">
                        {formatRupiahCompact(data.deptSales.salesGross)} -{' '}
                        {formatPercentId(data.deptSales.achievementPct)}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-white/45" />

                  {/* Produktifitas SQM + Tabel Produktivitas */}
                  <div>
                    <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug">
                      Produktifitas sqm
                    </h2>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[20px] font-extrabold text-[#1D2B45] tracking-tight leading-tight tabular-nums">
                      <span className="whitespace-nowrap">
                        {formatSqmCompact(data.productivity.currentSqmValue)}
                      </span>
                      {currentAreaSqm > 0 && (
                        <span className="text-[20px] font-bold text-[#475569] whitespace-nowrap">
                          - {currentAreaFormatted} m²
                        </span>
                      )}
                    </div>

                    {/* Running-Text Horizontal 1 Baris (Kanan ke Kiri, Tanpa Penomoran, Pemisah •) */}
                    <div className="mt-3 scroll-left-viewport relative h-10 bg-white/35 backdrop-blur-md border border-white/55 rounded-xl overflow-hidden flex items-center [mask-image:linear-gradient(to_right,transparent,black_18px,black_calc(100%-18px),transparent)]">
                      <div
                        className="animate-scroll-left items-center"
                        style={{
                          animationDuration: `${prodMarqueeDurationSec}s`,
                        }}
                      >
                        {[0, 1].map((passIdx) => (
                          <div
                            key={passIdx}
                            aria-hidden={passIdx === 1 || undefined}
                            className="flex items-center shrink-0"
                          >
                            {data.productivity.rankedDepts.map((item) => {
                              const isSelected = item.deptCode === dept;
                              const isOver2Jt = item.productivitySqm > 2_000_000;
                              return (
                                <div
                                  key={`${passIdx}-${item.deptCode}`}
                                  className="inline-flex items-center shrink-0"
                                >
                                  <button
                                    type="button"
                                    onClick={() => onChangeDept(item.deptCode)}
                                    tabIndex={passIdx === 1 ? -1 : undefined}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs sm:text-[13px] whitespace-nowrap transition-colors ${
                                      isOver2Jt
                                        ? 'text-[#C26D0E] font-bold hover:bg-amber-400/20'
                                        : isSelected
                                          ? 'text-[#1E4B6B] font-bold bg-white/65 shadow-xs'
                                          : 'text-[#1D293B] font-medium hover:bg-white/50'
                                    }`}
                                  >
                                    <span>
                                      {item.deptCode} {item.deptName}
                                    </span>
                                    <span
                                      className={`tabular-nums font-bold ${
                                        isOver2Jt ? 'text-[#C26D0E]' : 'text-[#1D2B45]'
                                      }`}
                                    >
                                      {formatSqmCompact(item.productivitySqm, 1)}
                                    </span>
                                  </button>
                                  <span
                                    aria-hidden="true"
                                    className="text-[#475569] text-xs font-bold px-1 select-none"
                                  >
                                    •
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : pencapaianSlide === 'financing' ? (
                <motion.div
                  key="slide-financing"
                  initial={{ opacity: 0.35, x: slideDirection * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 space-y-3"
                >
                  {(() => {
                    const fin = data.financing;
                    const finItems = fin?.items || [];
                    const shouldScrollFin = finItems.length > 4;
                    const finScrollSec = Math.max(16, finItems.length * 2.2);
                    const prevMonthColLabel = fin?.prevMonthLabel || 'Des 26';

                    return (
                      <>
                        {/* Header Financing (tanpa icon, ukuran pas tidak terpotong) + Navigasi Kiri (Pencapaian) & Kanan (Rupa-Rupa) */}
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-1.5">
                          <div className="justify-self-start">
                            <button
                              type="button"
                              onClick={() => goToPencapaianSlide('pencapaian')}
                              onTouchStart={(e) => e.stopPropagation()}
                              onTouchEnd={(e) => e.stopPropagation()}
                              className="relative z-20 group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[10.5px] sm:text-[11.5px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                              aria-label="Kembali ke Pencapaian"
                            >
                              <ChevronLeft
                                className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:-translate-x-0.5"
                                strokeWidth={2.4}
                              />
                              <span>Pencapaian</span>
                            </button>
                          </div>
                          <h2 className="text-[13px] sm:text-[15px] font-semibold text-[#1D293B] leading-snug text-center whitespace-nowrap">
                            Financing
                          </h2>
                          <div className="justify-self-end">
                            <button
                              type="button"
                              onClick={() => goToPencapaianSlide('ruparupa')}
                              onTouchStart={(e) => e.stopPropagation()}
                              onTouchEnd={(e) => e.stopPropagation()}
                              className="relative z-20 group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[10.5px] sm:text-[11.5px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                              aria-label="Geser ke kanan untuk melihat Rupa-Rupa"
                            >
                              <span>Rupa-Rupa</span>
                              <ChevronRight
                                className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:translate-x-0.5"
                                strokeWidth={2.4}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Ringkasan Total Financing: YTD & Bulan Sebelumnya */}
                        <div className="grid grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] gap-3 items-center py-0.5">
                          <div className="min-w-0 text-center">
                            <div className="text-[11px] font-semibold text-[#475569]">
                              {fin?.ytdLabel || 'YTD'}
                            </div>
                            <div className="mt-0.5 text-[17px] sm:text-[19px] font-extrabold text-[#1E4B6B] tracking-tight leading-tight tabular-nums whitespace-nowrap">
                              {formatRupiahCompact(fin?.totalYtdAmount || 0)}
                            </div>
                          </div>
                          <div
                            aria-hidden="true"
                            className="w-px self-stretch bg-gradient-to-b from-transparent via-[#1D2B45]/25 to-transparent shadow-[1px_0_0_rgba(255,255,255,0.65)]"
                          />
                          <div className="min-w-0 text-center">
                            <div className="text-[11px] font-semibold text-[#475569]">
                              {prevMonthColLabel}
                            </div>
                            <div className="mt-0.5 text-[17px] sm:text-[19px] font-extrabold text-[#1D2B45] tracking-tight leading-tight tabular-nums whitespace-nowrap">
                              {formatRupiahCompact(fin?.totalPrevMonthAmount || 0)}
                            </div>
                          </div>
                        </div>

                        {/* Tabel Financing: Kolom Pencapaian YTD & Bulan Sebelumnya (4 baris scroll-up) */}
                        <div className="w-full text-[11px] min-[390px]:text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/45">
                          <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
                            <div className="py-2 px-1.5 sm:px-3 text-center whitespace-nowrap">
                              Financing
                            </div>
                            <div className="py-2 px-1.5 sm:px-3 text-center whitespace-nowrap">
                              YTD
                            </div>
                            <div className="py-2 px-1.5 sm:px-3 text-center whitespace-nowrap">
                              {prevMonthColLabel}
                            </div>
                          </div>

                          <div
                            className={`scroll-up-viewport relative h-[152px] overflow-hidden rounded-b-[11px] bg-white/25 ${
                              shouldScrollFin
                                ? '[mask-image:linear-gradient(to_bottom,transparent,black_8px,black_calc(100%-12px),transparent)]'
                                : ''
                            }`}
                          >
                            {finItems.length === 0 ? (
                              <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                                Memuat data financing...
                              </div>
                            ) : (
                              <div
                                className={shouldScrollFin ? 'animate-scroll-up' : ''}
                                style={
                                  shouldScrollFin
                                    ? { animationDuration: `${finScrollSec}s` }
                                    : undefined
                                }
                              >
                                {(shouldScrollFin ? [0, 1] : [0]).map((passIdx) => (
                                  <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                                    {finItems.map((item, idx) => {
                                      const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                                      return (
                                        <div
                                          key={`${passIdx}-${item.code}`}
                                          className={`w-full h-[38px] grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] items-center border-b border-white/35 ${altBg}`}
                                        >
                                          <span className="px-1.5 sm:px-3 text-center font-semibold text-[#1D293B] truncate">
                                            {item.name}
                                          </span>
                                          <span
                                            className={`px-1.5 sm:px-3 text-center font-bold tabular-nums whitespace-nowrap ${
                                              item.ytdAmount > 0 ? 'text-[#1E4B6B]' : 'text-[#64748B]'
                                            }`}
                                          >
                                            {formatRupiahCompact(item.ytdAmount, 'jt')}
                                          </span>
                                          <span
                                            className={`px-1.5 sm:px-3 text-center font-semibold tabular-nums whitespace-nowrap ${
                                              item.prevMonthAmount > 0
                                                ? 'text-[#1D293B]'
                                                : 'text-[#64748B]'
                                            }`}
                                          >
                                            {formatRupiahCompact(item.prevMonthAmount, 'jt')}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </motion.div>
              ) : (
                <motion.div
                  key="slide-ruparupa"
                  initial={{ opacity: 0.35, x: slideDirection * 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 space-y-3"
                >
                  {(() => {
                    const rr = data.ruparupa;
                    const rrRows = rr?.monthlyRows || [];
                    const shouldScrollRr = rrRows.length > 4;
                    const rrScrollSec = Math.max(18, rrRows.length * 2.0);
                    const prevMonthColLabel = rr?.prevMonthLabel || 'Des 26';

                    return (
                      <>
                        {/* Header Rupa-Rupa (tanpa icon, rata tengah kolom) + Tombol Kembali ke Financing di kiri */}
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-1.5">
                          <div className="justify-self-start">
                            <button
                              type="button"
                              onClick={() => goToPencapaianSlide('financing')}
                              onTouchStart={(e) => e.stopPropagation()}
                              onTouchEnd={(e) => e.stopPropagation()}
                              className="relative z-20 group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[10.5px] sm:text-[11.5px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                              aria-label="Kembali ke Financing"
                            >
                              <ChevronLeft
                                className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:-translate-x-0.5"
                                strokeWidth={2.4}
                              />
                              <span>Financing</span>
                            </button>
                          </div>
                          <h2 className="text-[13px] sm:text-[15px] font-semibold text-[#1D293B] leading-snug text-center whitespace-nowrap">
                            Rupa-Rupa
                          </h2>
                          <div aria-hidden="true" />
                        </div>

                        {/* Ringkasan Total Rupa-Rupa (E-Voucher RR): YTD & Bulan Sebelumnya (rata tengah kolom) */}
                        <div className="grid grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] gap-3 items-center py-0.5">
                          <div className="min-w-0 text-center">
                            <div className="text-[11px] font-semibold text-[#475569] truncate">
                              {rr?.ytdLabel || 'YTD'} · {formatNumberId(rr?.totalYtdTransactions || 0)} trx
                            </div>
                            <div className="mt-0.5 text-[17px] sm:text-[19px] font-extrabold text-[#1E4B6B] tracking-tight leading-tight tabular-nums whitespace-nowrap">
                              {formatRupiahCompact(rr?.totalYtdAmount || 0)}
                            </div>
                          </div>
                          <div
                            aria-hidden="true"
                            className="w-px self-stretch bg-gradient-to-b from-transparent via-[#1D2B45]/25 to-transparent shadow-[1px_0_0_rgba(255,255,255,0.65)]"
                          />
                          <div className="min-w-0 text-center">
                            <div className="text-[11px] font-semibold text-[#475569] truncate">
                              {prevMonthColLabel} · {formatNumberId(rr?.totalPrevMonthTransactions || 0)} trx
                            </div>
                            <div className="mt-0.5 text-[17px] sm:text-[19px] font-extrabold text-[#1D2B45] tracking-tight leading-tight tabular-nums whitespace-nowrap">
                              {formatRupiahCompact(rr?.totalPrevMonthAmount || 0)}
                            </div>
                          </div>
                        </div>

                        {/* Tabel Rupa-Rupa (E-Voucher RR): Pencapaian Bulanan (4 baris scroll-up) */}
                        <div className="w-full text-[11px] min-[390px]:text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/45">
                          <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)_minmax(0,0.85fr)] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
                            <div className="py-2 px-1.5 sm:px-3 text-center whitespace-nowrap">
                              Bulan
                            </div>
                            <div className="py-2 px-1.5 sm:px-3 text-center whitespace-nowrap">
                              Value
                            </div>
                            <div className="py-2 px-1.5 sm:px-3 text-center whitespace-nowrap">
                              Trx
                            </div>
                          </div>

                          <div
                            className={`scroll-up-viewport relative h-[152px] overflow-hidden rounded-b-[11px] bg-white/25 ${
                              shouldScrollRr
                                ? '[mask-image:linear-gradient(to_bottom,transparent,black_8px,black_calc(100%-12px),transparent)]'
                                : ''
                            }`}
                          >
                            {rrRows.length === 0 ? (
                              <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                                Memuat data Rupa-Rupa...
                              </div>
                            ) : (
                              <div
                                className={shouldScrollRr ? 'animate-scroll-up' : ''}
                                style={
                                  shouldScrollRr
                                    ? { animationDuration: `${rrScrollSec}s` }
                                    : undefined
                                }
                              >
                                {(shouldScrollRr ? [0, 1] : [0]).map((passIdx) => (
                                  <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                                    {rrRows.map((row, idx) => {
                                      const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                                      return (
                                        <div
                                          key={`${passIdx}-${row.month}`}
                                          className={`w-full h-[38px] grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)_minmax(0,0.85fr)] items-center border-b border-white/35 ${altBg}`}
                                        >
                                          <span className="px-1.5 sm:px-3 text-center font-semibold text-[#1D293B] whitespace-nowrap">
                                            {row.label}
                                          </span>
                                          <span
                                            className={`px-1.5 sm:px-3 text-center font-bold tabular-nums whitespace-nowrap ${
                                              row.amount > 0 ? 'text-[#1E4B6B]' : 'text-[#64748B]'
                                            }`}
                                          >
                                            {formatRupiahCompact(row.amount, 'jt')}
                                          </span>
                                          <span
                                            className={`px-1.5 sm:px-3 text-center font-semibold tabular-nums whitespace-nowrap ${
                                              row.transactions > 0
                                                ? 'text-[#1D293B]'
                                                : 'text-[#64748B]'
                                            }`}
                                          >
                                            {formatNumberId(row.transactions)}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </motion.div>
              )}

            {/* Indikator Slide (muncul hanya saat Store dipilih: Pencapaian · Financing · Rupa-Rupa) */}
            {isStoreSelected && (
              <div className="relative z-20 flex items-center justify-center gap-0.5 -my-1">
                {(
                  [
                    { id: 'pencapaian', label: 'Tampilkan Pencapaian' },
                    { id: 'financing', label: 'Tampilkan Financing' },
                    { id: 'ruparupa', label: 'Tampilkan Rupa-Rupa' },
                  ] as const
                ).map((dot) => (
                  <button
                    key={dot.id}
                    type="button"
                    onClick={() => goToPencapaianSlide(dot.id)}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    aria-label={dot.label}
                    className="group py-2 px-1.5 flex items-center justify-center cursor-pointer touch-manipulation select-none"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-150 ${
                        pencapaianSlide === dot.id
                          ? 'w-5 bg-[#24577C]'
                          : 'w-1.5 bg-[#1D2B45]/25 group-hover:bg-[#1D2B45]/45'
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 2. Card Pencapaian YTD */}
          <section className="overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-4">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />
            <h2 className="relative z-10 text-[15px] font-semibold text-[#1D293B] leading-snug">
              Pencapaian YTD ·{' '}
              {data.monthlyTable.deptCode === 'ALL'
                ? 'Semua Departemen'
                : `${data.monthlyTable.deptCode} · ${data.monthlyTable.deptName}`}
            </h2>

            <div className="relative z-10 w-full">
              <div className="w-full text-[11px] min-[390px]:text-xs sm:text-sm rounded-xl overflow-hidden isolate border border-white/45">
                {/* Fixed Table Header */}
                <div className="grid grid-cols-[58px_minmax(0,1fr)_minmax(0,1fr)_68px] sm:grid-cols-[88px_minmax(0,1fr)_minmax(0,1fr)_88px] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
                  <div className="py-2.5 px-1 sm:px-3 text-center whitespace-nowrap">Bulan</div>
                  <div className="py-2.5 px-1 sm:px-3 text-center whitespace-nowrap">Sales</div>
                  <div className="py-2.5 px-1 sm:px-3 text-center whitespace-nowrap">Target</div>
                  <div className="py-2.5 px-1 sm:px-3 text-center whitespace-nowrap">Achv</div>
                </div>

                {/* Running-Text Vertical Scroll-Up Viewport (4 rows visible = 168px) */}
                <div
                  className={`scroll-up-viewport relative h-[168px] overflow-hidden rounded-b-[11px] bg-white/25 ${
                    data.monthlyTable.rows.length > 4
                      ? '[mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-16px),transparent)]'
                      : ''
                  }`}
                >
                  <div
                    className={data.monthlyTable.rows.length > 4 ? 'animate-scroll-up' : ''}
                    style={
                      data.monthlyTable.rows.length > 4
                        ? { animationDuration: `${monthlyMarqueeDurationSec}s` }
                        : undefined
                    }
                  >
                    {(data.monthlyTable.rows.length > 4 ? [0, 1] : [0]).map((passIdx) => (
                      <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                        {data.monthlyTable.rows.map((row, idx) => {
                          const isActiveMonth = String(row.month) === periode;
                          const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                          const yy = String(dataYear).slice(-2);
                          const mmmYy = `${MONTH_MMM_ID[row.month] ?? row.label.slice(0, 3)} ${yy}`;
                          return (
                            <button
                              key={`${passIdx}-${row.month}`}
                              type="button"
                              onClick={() => onChangePeriode(String(row.month))}
                              tabIndex={passIdx === 1 ? -1 : undefined}
                              className={`w-full h-[42px] grid grid-cols-[58px_minmax(0,1fr)_minmax(0,1fr)_68px] sm:grid-cols-[88px_minmax(0,1fr)_minmax(0,1fr)_88px] items-center border-b border-white/35 text-center transition-colors ${
                                isActiveMonth
                                  ? 'bg-amber-200/50'
                                  : `${altBg} hover:bg-white/60`
                              }`}
                            >
                              <span className="px-1 sm:px-3 text-center font-medium text-[#1D293B] tabular-nums whitespace-nowrap">
                                {mmmYy}
                              </span>
                              <span className="px-1 sm:px-3 text-center font-medium text-[#1D293B] tabular-nums whitespace-nowrap">
                                {data.monthlyTable.deptCode === 'ALL'
                                  ? formatRupiahCompact(row.salesGross, 'jt')
                                  : formatRupiahHalfUp(row.salesGross, 'jt')}
                              </span>
                              <span className="px-1 sm:px-3 text-center font-medium text-[#475569] tabular-nums whitespace-nowrap">
                                {data.monthlyTable.deptCode === 'ALL'
                                  ? formatRupiahCompact(row.target, 'jt')
                                  : formatRupiahHalfUp(row.target, 'jt')}
                              </span>
                              <span
                                className={`px-1 sm:px-3 text-center font-bold tabular-nums whitespace-nowrap ${getAchievementColor(
                                  row.achievementPct
                                )}`}
                              >
                                {formatPercentId(row.achievementPct)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Line Chart: Januari s.d. bulan sebelumnya (ketika bulan berjalan > Januari / sudah berbeda bulan) */}
            {prevMonthTrendRows.length > 0 && (
              <div className="relative z-10">
                <MonthlyTrendChart
                  rows={prevMonthTrendRows}
                  activePeriode={periode}
                  onSelectMonth={onChangePeriode}
                />
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-6 space-y-6 min-w-0">
          {/* 3. Card Deadstock Departemen (Geser ke kanan -> Deadstock Terjual saat Semua Dept / Store dipilih) */}
          <section
            onTouchStart={(e) => {
              if (!isStoreSelected) return;
              if ((e.target as HTMLElement | null)?.closest('button, select')) {
                dsTouchStartRef.current = null;
                return;
              }
              const touch = e.touches[0];
              if (touch) {
                dsTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
              }
            }}
            onTouchEnd={(e) => {
              if (!isStoreSelected || !dsTouchStartRef.current) return;
              const touch = e.changedTouches[0];
              const start = dsTouchStartRef.current;
              dsTouchStartRef.current = null;
              if (!touch) return;
              const deltaX = touch.clientX - start.x;
              const deltaY = touch.clientY - start.y;
              if (Math.abs(deltaX) < 36 || Math.abs(deltaX) < Math.abs(deltaY) * 1.15) return;
              if (deltaX < 0 && deadstockSlide === 'deadstock') {
                goToDeadstockSlide('sold');
              } else if (deltaX > 0 && deadstockSlide === 'sold') {
                goToDeadstockSlide('deadstock');
              }
            }}
            className="overflow-hidden touch-pan-y backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-7 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-3.5"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

            {deadstockSlide === 'deadstock' || !isStoreSelected ? (
              <motion.div
                key="slide-deadstock"
                initial={{ opacity: 0.35, x: deadstockSlideDir * 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug truncate">
                    Deadstock{' '}
                    {data.deadstock.deptCode === 'ALL'
                      ? 'Semua Dept'
                      : `${data.deadstock.deptCode} · ${data.deadstock.deptName}`}
                  </h2>
                  {isStoreSelected && (
                    <button
                      type="button"
                      onClick={() => goToDeadstockSlide('sold')}
                      onTouchStart={(e) => e.stopPropagation()}
                      onTouchEnd={(e) => e.stopPropagation()}
                      className="relative z-20 group inline-flex items-center justify-center gap-1 min-h-[32px] sm:min-h-[34px] px-3 py-1.5 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[11px] sm:text-[11.5px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                      aria-label="Geser ke kanan untuk melihat Deadstock Terjual"
                    >
                      <span>Terjual</span>
                      <ChevronRight
                        className="h-3.5 w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:translate-x-0.5"
                        strokeWidth={2.4}
                      />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="relative w-fit shrink-0 rounded-full bg-white/45 backdrop-blur-md border border-white/65 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_4px_12px_rgba(24,18,12,0.08)]">
                    <select
                      aria-label="Filter durasi deadstock"
                      value={dsType}
                      onChange={(e) => onChangeDsType(e.target.value as 'DS3' | 'DS6' | 'DS12')}
                      className="h-10 pl-4 pr-9 rounded-full bg-transparent text-sm font-semibold text-[#1D293B] appearance-none focus:outline-none cursor-pointer"
                    >
                      <option value="DS3">DS 3 BLN</option>
                      <option value="DS6">DS 6 BLN</option>
                      <option value="DS12">DS 12 BLN</option>
                    </select>
                    <ChevronDown
                      className="h-4 w-4 text-[#475569] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </div>

                  {data.deadstock.items.length > 0 && (
                    <div className="text-[20px] min-[400px]:text-[24px] sm:text-[26px] font-extrabold tracking-tight tabular-nums whitespace-nowrap text-right leading-none">
                      <span className="text-[#C26D0E]">{data.deadstock.skuCount} SKU</span>
                      <span className="text-[#237A63]">
                        {' '}
                        /{formatPercentId(data.deadstock.pctSkuDs)}
                      </span>
                    </div>
                  )}
                </div>

                {data.deadstock.items.length === 0 ? (
                  <p className="text-sm text-[#475569] pt-1 leading-relaxed">
                    Tidak ada barang dengan {data.deadstock.dsLabel} = Y untuk departemen ini.
                  </p>
                ) : (
                  <div>
                    <div className="max-h-[175px] sm:max-h-[195px] overflow-y-auto custom-scrollbar divide-y divide-white/40 border-t border-white/45 text-[11px] min-[390px]:text-xs sm:text-sm">
                      {data.deadstock.items.map((item) => (
                        <div
                          key={`${item.deptCode}-${item.article}`}
                          className="flex items-center justify-between gap-2 h-[34px] sm:h-[38px] hover:bg-white/25 rounded-lg px-1 transition-colors"
                        >
                          <span className="font-medium text-[#475569] tabular-nums shrink-0">
                            {item.article}
                          </span>
                          <span className="flex-1 min-w-0 truncate font-medium text-[#1D293B] uppercase">
                            {item.description}
                          </span>
                          <span className="font-semibold text-[#1D2B45] tabular-nums w-6 text-right shrink-0">
                            {item.stockQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => openPreview(item)}
                            title="Lihat detail & gambar produk"
                            className="h-7 w-7 flex items-center justify-center rounded-lg text-[#1E4B6B] hover:bg-white/55 transition-colors shrink-0 cursor-pointer"
                            aria-label={`Lihat gambar ${item.description}`}
                          >
                            <ImageIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="slide-deadstock-sold"
                initial={{ opacity: 0.35, x: deadstockSlideDir * 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 space-y-3"
              >
                {(() => {
                  const sold = data.deadstock.sold;
                  const deptRows = sold?.byDepartment || [];
                  const runningMonthLabel = sold?.monthLabel || 'Bln Berjalan';

                  return (
                    <>
                      {/* Header Deadstock Terjual: Back kiri <- Deadstock, Judul Tengah */}
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-1.5">
                        <div className="justify-self-start">
                          <button
                            type="button"
                            onClick={() => goToDeadstockSlide('deadstock')}
                            onTouchStart={(e) => e.stopPropagation()}
                            onTouchEnd={(e) => e.stopPropagation()}
                            className="relative z-20 group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[10.5px] sm:text-[11.5px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                            aria-label="Kembali ke Deadstock Semua Dept"
                          >
                            <ChevronLeft
                              className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:-translate-x-0.5"
                              strokeWidth={2.4}
                            />
                            <span>Deadstock</span>
                          </button>
                        </div>
                        <h2 className="text-[13px] sm:text-[15px] font-semibold text-[#1D293B] leading-snug text-center whitespace-nowrap">
                          Deadstock Terjual
                        </h2>
                        <div className="justify-self-end">
                          <button
                            type="button"
                            onClick={() => setSlideModalOpen(true)}
                            onTouchStart={(e) => e.stopPropagation()}
                            onTouchEnd={(e) => e.stopPropagation()}
                            className="relative z-20 inline-flex items-center justify-center gap-1 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1 rounded-full bg-[#24577C]/92 hover:bg-[#1B4462] border border-[#FCD34D]/45 text-[10.5px] sm:text-[11.5px] font-bold text-[#FCD34D] hover:text-[#FEF08A] shadow-[0_3px_10px_rgba(36,87,124,0.24)] active:scale-95 transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                            aria-label="Buat dan unduh slide JPG 16:9 summary penjualan deadstock"
                          >
                            <Download className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" strokeWidth={2.4} />
                            <span>Slide JPG</span>
                          </button>
                        </div>
                      </div>

                      {/* Filter DS3/DS6/DS12 + Ringkasan Sales & Qty Terjual vs Qty DS Sebelumnya */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="relative w-fit shrink-0 rounded-full bg-white/45 backdrop-blur-md border border-white/65 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_4px_12px_rgba(24,18,12,0.08)]">
                          <select
                            aria-label="Filter durasi deadstock terjual"
                            value={dsType}
                            onChange={(e) => onChangeDsType(e.target.value as 'DS3' | 'DS6' | 'DS12')}
                            className="h-9 pl-3.5 pr-8 rounded-full bg-transparent text-xs sm:text-sm font-semibold text-[#1D293B] appearance-none focus:outline-none cursor-pointer"
                          >
                            <option value="DS3">DS 3 BLN</option>
                            <option value="DS6">DS 6 BLN</option>
                            <option value="DS12">DS 12 BLN</option>
                          </select>
                          <ChevronDown
                            className="h-3.5 w-3.5 text-[#475569] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="min-w-0 text-right">
                          <div className="text-[17px] sm:text-[20px] font-extrabold text-[#1E4B6B] tracking-tight leading-none tabular-nums whitespace-nowrap">
                            {formatRupiahCompact(sold?.totalSoldAmount || 0)}
                          </div>
                          <div className="mt-1 text-[11px] sm:text-xs font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                            Terjual{' '}
                            <span className="font-extrabold text-[#237A63]">
                              {formatNumberId(sold?.totalSoldQty || 0)}
                            </span>{' '}
                            / {formatNumberId(sold?.totalPrevDsQty || 0)} Qty DS · {runningMonthLabel}
                          </div>
                        </div>
                      </div>

                      {/* Tabel Summary Penjualan Deadstock per Departemen (4 Kolom: Dept | Qty DS | Terjual | Detail) */}
                      <div className="w-full text-[11px] min-[390px]:text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/45">
                        <div className="grid grid-cols-[minmax(0,1fr)_48px_48px_72px] sm:grid-cols-[minmax(0,1.2fr)_58px_58px_88px] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
                          <div className="py-2 pl-2.5 pr-1 sm:pl-3.5 sm:pr-2 text-left whitespace-nowrap">
                            Dept
                          </div>
                          <div className="py-2 px-1 text-center whitespace-nowrap">
                            Qty DS
                          </div>
                          <div className="py-2 px-1 text-center whitespace-nowrap">
                            Terjual
                          </div>
                          <div className="py-2 px-1.5 sm:px-2 text-center whitespace-nowrap">
                            Detail
                          </div>
                        </div>

                        <div className="max-h-[175px] sm:max-h-[195px] overflow-y-auto custom-scrollbar rounded-b-[11px] bg-white/25">
                          {deptRows.length === 0 ? (
                            <div className="py-8 text-center text-xs text-[#475569]">
                              Belum ada data penjualan deadstock pada bulan berjalan.
                            </div>
                          ) : (
                            deptRows.map((row, idx) => {
                              const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                              const hasSoldItems = (row.items?.length || 0) > 0;
                              return (
                                <div
                                  key={row.deptCode}
                                  className={`w-full min-h-[36px] sm:min-h-[38px] grid grid-cols-[minmax(0,1fr)_48px_48px_72px] sm:grid-cols-[minmax(0,1.2fr)_58px_58px_88px] items-center border-b border-white/35 last:border-b-0 ${altBg}`}
                                >
                                  <div className="pl-2.5 pr-1 sm:pl-3.5 sm:pr-2 py-1.5 min-w-0 whitespace-normal break-words leading-snug text-left">
                                    <span className="font-bold text-[#1D2B45]">
                                      {row.deptCode}
                                    </span>
                                    <span className="text-[#475569] font-medium">
                                      {' '}
                                      · {row.deptName}
                                    </span>
                                  </div>
                                  <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                                    {formatNumberId(row.prevDsQty)}
                                  </span>
                                  <span
                                    className={`px-1 text-center font-bold tabular-nums whitespace-nowrap ${
                                      row.soldQty > 0 ? 'text-[#237A63]' : 'text-[#64748B]'
                                    }`}
                                  >
                                    {formatNumberId(row.soldQty)}
                                  </span>
                                  <div className="px-1 sm:px-1.5 flex items-center justify-center">
                                    {hasSoldItems ? (
                                      <button
                                        type="button"
                                        onClick={() => setSoldDetailDeptCode(row.deptCode)}
                                        onTouchStart={(e) => e.stopPropagation()}
                                        onTouchEnd={(e) => e.stopPropagation()}
                                        className="inline-flex items-center justify-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-[#24577C]/90 hover:bg-[#1B4462] border border-[#FCD34D]/40 text-[10px] sm:text-[11px] font-bold text-[#FCD34D] hover:text-[#FEF08A] shadow-[0_2px_6px_rgba(36,87,124,0.22)] active:scale-95 transition-all cursor-pointer touch-manipulation select-none whitespace-nowrap"
                                        aria-label={`Lihat detail barang deadstock terjual departemen ${row.deptCode} ${row.deptName}`}
                                      >
                                        Klik disini
                                      </button>
                                    ) : (
                                      <span className="text-[#94A3B8] select-none">—</span>
                                    )}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            )}

            {/* Indikator Slide Deadstock (muncul hanya saat Store / Semua Dept dipilih) */}
            {isStoreSelected && (
              <div className="relative z-20 flex items-center justify-center gap-0.5 -my-1">
                {(
                  [
                    { id: 'deadstock', label: 'Tampilkan Deadstock Semua Dept' },
                    { id: 'sold', label: 'Tampilkan Deadstock Terjual' },
                  ] as const
                ).map((dot) => (
                  <button
                    key={dot.id}
                    type="button"
                    onClick={() => goToDeadstockSlide(dot.id)}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    aria-label={dot.label}
                    className="group py-2 px-1.5 flex items-center justify-center cursor-pointer touch-manipulation select-none"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-150 ${
                        deadstockSlide === dot.id
                          ? 'w-5 bg-[#24577C]'
                          : 'w-1.5 bg-[#1D2B45]/25 group-hover:bg-[#1D2B45]/45'
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* 4. Card CMH - Departemen (Penjualan CMH & Inventory CMH) */}
          {(() => {
            const selectedDeptLabel =
              data.meta.departments.find((d) => d.code === dept)?.label ||
              (dept === 'ALL'
                ? 'Semua Departemen (Store)'
                : `${data.deptSales.deptCode} · ${data.deptSales.deptName}`);

            return (
              <section className="overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-5 sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-4">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

                {/* Card Title: CMH - Departemen (sesuai pilihan dropdown) */}
                <div className="relative z-10 pb-2.5 border-b border-white/45">
                  <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug truncate">
                    CMH - {selectedDeptLabel}
                  </h2>
                </div>

                {/* Side-by-side: Grafik Penjualan CMH | Garis Pemisah | Grafik Inventory CMH */}
                <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] gap-3 sm:gap-4 items-stretch">
                  {/* Left: Penjualan CMH */}
                  <div className="min-w-0 flex flex-col items-center justify-between space-y-3">
                    <h3 className="w-full text-[13.5px] sm:text-[14.5px] font-semibold text-[#1D293B] leading-snug text-center whitespace-nowrap truncate">
                      Penjualan CMH
                    </h3>
                    {data.cmhComposition.hasCmhData || data.cmhComposition.totalAmount > 0 ? (
                      <CmhDonutChart
                        centerLabel={data.cmhComposition.deptCode}
                        items={data.cmhComposition.items}
                        valueMode="currency"
                        compact
                      />
                    ) : (
                      <div className="py-6 text-xs text-[#475569] text-center leading-relaxed">
                        Belum ada data penjualan CMH untuk departemen ini.
                      </div>
                    )}
                  </div>

                  {/* Garis Pemisah Vertikal Sesuai Tema Glass Dashboard */}
                  <div
                    aria-hidden="true"
                    className="w-px self-stretch bg-gradient-to-b from-transparent via-[#1D2B45]/25 to-transparent shadow-[1px_0_0_rgba(255,255,255,0.65)]"
                  />

                  {/* Right: Inventory CMH */}
                  <div className="min-w-0 flex flex-col items-center justify-between space-y-3">
                    <h3 className="w-full text-[13.5px] sm:text-[14.5px] font-semibold text-[#1D293B] leading-snug text-center whitespace-nowrap truncate">
                      Inventory CMH
                    </h3>
                    {data.cmhComposition.inventory?.hasData ? (
                      <CmhDonutChart
                        centerLabel={data.cmhComposition.deptCode}
                        items={data.cmhComposition.inventory.items}
                        valueMode="sku"
                        compact
                      />
                    ) : (
                      <div className="py-6 text-xs text-[#475569] text-center leading-relaxed">
                        Belum ada data inventory CMH untuk departemen ini.
                      </div>
                    )}
                  </div>
                </div>
              </section>
            );
          })()}

          {/* 5. Card Top 5 kontribusi produk */}
          {(() => {
            const isSearchingProd = prodSearch.trim().length > 0;
            const displayedRows = isSearchingProd ? prodSearchState.rows : data.topProducts.rows;
            const selectedPeriodOptionLabel =
              periode !== 'YTD'
                ? data.meta.periods.find((p) => p.value === periode)?.label
                : undefined;
            const cardMonthLabel =
              selectedPeriodOptionLabel || data.topProducts.monthLabel || 'Des 26';
            const activeMonthName =
              prodSearchState.monthLabel || cardMonthLabel;

            return (
              <section className="overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[26px] sm:p-7 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card space-y-4">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />
                <div className="relative z-10 space-y-3">
                  <div className="space-y-0.5">
                    <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug">
                      Top 5 kontribusi produk
                    </h2>
                    <p className="text-[15px] font-medium text-[#475569] leading-snug">
                      {data.topProducts.deptCode === 'ALL'
                        ? 'Semua Departemen'
                        : `${data.topProducts.deptCode} · ${data.topProducts.deptName}`}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-1 p-1 bg-white/35 backdrop-blur-md border border-white/50 rounded-xl shrink-0">
                      {(
                        [
                          { id: 'ytd', label: 'YTD' },
                          { id: 'month', label: cardMonthLabel },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            if (prodSearch) setProdSearch('');
                            onChangeTopProdRange(opt.id);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            !isSearchingProd && topProdRange === opt.id
                              ? 'bg-white/80 text-[#1D2B45] shadow-xs'
                              : 'text-[#475569] hover:text-[#1D293B]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative flex-1 min-w-[120px] max-w-[162px] sm:max-w-[176px]">
                      <Search
                        className="h-3.5 w-3.5 text-[#475569] pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        value={prodSearch}
                        onChange={(e) => setProdSearch(e.target.value)}
                        placeholder="Cari produk..."
                        aria-label="Cari produk terjual bulan sebelumnya"
                        className="w-full h-[34px] pl-8 pr-7 rounded-xl bg-white/38 backdrop-blur-md border border-white/55 text-xs text-[#1D293B] placeholder:text-[#475569] focus:outline-none focus:bg-white/65 focus:border-[#24577C] transition-colors"
                      />
                      {prodSearch && (
                        <button
                          type="button"
                          onClick={() => setProdSearch('')}
                          aria-label="Hapus pencarian produk"
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#1D293B]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  className={`relative z-10 w-full rounded-xl overflow-hidden isolate border border-white/45 ${
                    isSearchingProd && displayedRows.length > 5
                      ? 'max-h-[280px] overflow-y-auto custom-scrollbar'
                      : ''
                  }`}
                >
                  <table className="w-full border-separate border-spacing-0">
                    <thead>
                      {isSearchingProd ? (
                        <tr className="text-white text-[11px] sm:text-xs">
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold w-5 sm:w-8 bg-[#24577C]/92 border-b border-white/25 first:rounded-tl-[11px]">
                            No
                          </th>
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold bg-[#24577C]/92 border-b border-white/25">
                            Produk
                          </th>
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold whitespace-nowrap bg-[#24577C]/92 border-b border-white/25">
                            Qty
                          </th>
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold whitespace-nowrap bg-[#24577C]/92 border-b border-white/25 last:rounded-tr-[11px]">
                            Value
                          </th>
                        </tr>
                      ) : (
                        <tr className="text-white text-[11px] sm:text-xs">
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold w-5 sm:w-8 bg-[#24577C]/92 border-b border-white/25 first:rounded-tl-[11px]">
                            #
                          </th>
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold bg-[#24577C]/92 border-b border-white/25">
                            Produk
                          </th>
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold whitespace-nowrap bg-[#24577C]/92 border-b border-white/25">
                            Value
                          </th>
                          <th className="py-2.5 px-1.5 sm:px-2.5 text-center font-bold whitespace-nowrap bg-[#24577C]/92 border-b border-white/25 last:rounded-tr-[11px]">
                            Kontribusi
                          </th>
                        </tr>
                      )}
                    </thead>
                    <tbody className="[&>tr:not(:last-child)>td]:border-b [&>tr:not(:last-child)>td]:border-white/35 [&>tr:last-child>td:first-child]:rounded-bl-[11px] [&>tr:last-child>td:last-child]:rounded-br-[11px]">
                      {isSearchingProd && prodSearchState.loading && displayedRows.length === 0 ? (
                        <tr className="bg-white/30">
                          <td colSpan={4} className="py-6 text-center text-xs text-[#475569]">
                            {activeMonthName === 'YTD'
                              ? 'Mencari produk pada periode YTD...'
                              : `Mencari produk di bulan ${activeMonthName}...`}
                          </td>
                        </tr>
                      ) : displayedRows.length === 0 ? (
                        <tr className="bg-white/30">
                          <td colSpan={4} className="py-6 text-center text-xs text-[#475569]">
                            {isSearchingProd
                              ? activeMonthName === 'YTD'
                                ? `Tidak ada produk terjual pada periode YTD untuk "${prodSearch.trim()}".`
                                : `Tidak ada produk terjual di bulan ${activeMonthName} untuk "${prodSearch.trim()}".`
                              : 'Belum ada data produk untuk filter ini.'}
                          </td>
                        </tr>
                      ) : (
                        displayedRows.map((p, idx) => (
                          <tr
                            key={`${p.rank}-${p.articleCode}`}
                            className={idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42'}
                          >
                            <td className="py-2.5 px-1.5 sm:px-2.5 text-[11px] font-medium text-[#475569] tabular-nums align-top whitespace-nowrap">
                              {p.rank}
                            </td>
                            <td className="py-2.5 px-1.5 sm:px-2.5 text-[11px] text-[#1D293B] font-medium leading-snug">
                              <div className="line-clamp-2 break-words">
                                <span className="text-[11px] text-[#475569] tabular-nums">
                                  {p.articleCode}
                                </span>
                                <span aria-hidden="true"> · </span>
                                <span className="text-[11px] uppercase">{p.articleName}</span>
                              </div>
                            </td>
                            {isSearchingProd ? (
                              <>
                                <td className="py-2.5 px-1.5 sm:px-2.5 text-[11px] text-center font-semibold text-[#1D293B] tabular-nums align-top whitespace-nowrap">
                                  {formatNumberId(p.qty ?? 0)}
                                </td>
                                <td className="py-2.5 px-1.5 sm:px-2.5 text-[11px] text-right font-semibold text-[#1D2B45] tabular-nums align-top whitespace-nowrap">
                                  {formatJutaOnly(p.value)}
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="py-2.5 px-1.5 sm:px-2.5 text-[11px] text-right font-semibold text-[#1D2B45] tabular-nums align-top whitespace-nowrap">
                                  {formatJutaOnly(p.value)}
                                </td>
                                <td className="py-2.5 px-1.5 sm:px-2.5 text-[11px] text-right font-semibold text-[#475569] tabular-nums align-top whitespace-nowrap">
                                  {formatPercentId(p.contributionPct)}
                                </td>
                              </>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })()}
        </div>
      </div>
      )}

      {/* Product Preview Modal for Deadstock Image Icon */}
      {previewItem && (() => {
        const resolvedImageUrl = previewItem.imageUrl || ruparupaState.imageUrl || '';
        const hasValidImage = Boolean(resolvedImageUrl) && !imgError;
        const isWaitingImage = ruparupaState.loading || (hasValidImage && !imgLoaded);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setPreviewItem(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white/80 backdrop-blur-2xl shadow-2xl border border-white/65 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/50">
                <div className="min-w-0">
                  <span className="text-xs text-[#475569] tabular-nums">{previewItem.article}</span>
                  <h3 className="text-sm font-bold text-[#1D2B45] uppercase truncate">
                    {previewItem.description}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#68717D] hover:bg-[#F3F5F8]"
                  aria-label="Tutup pratinjau"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-[10px]">
                {isWaitingImage && (
                  <div className="rounded-xl bg-[#F3F5F8] border border-[#D5D8DE] aspect-4/3 flex items-center justify-center">
                    <Hourglass
                      className="h-9 w-9 text-[#24577C] animate-pulse"
                      aria-label="Memuat gambar produk"
                    />
                  </div>
                )}

                {hasValidImage ? (
                  <div className={imgLoaded ? 'flex justify-center' : 'hidden'}>
                    <div
                      className="w-full rounded-xl overflow-hidden bg-white border border-[#D5D8DE] mx-auto"
                      style={
                        imgAspect
                          ? {
                              aspectRatio: String(imgAspect),
                              maxWidth: `min(100%, calc(65vh * ${imgAspect}))`,
                              maxHeight: '65vh',
                            }
                          : undefined
                      }
                    >
                      <img
                        src={resolvedImageUrl}
                        alt={previewItem.description}
                        referrerPolicy="no-referrer"
                        onLoad={(e) => {
                          const { naturalWidth, naturalHeight } = e.currentTarget;
                          setImgAspect(
                            naturalWidth && naturalHeight
                              ? naturalWidth / naturalHeight
                              : 1
                          );
                          setImgLoaded(true);
                        }}
                        onError={() => {
                          setImgError(true);
                          setImgLoaded(false);
                        }}
                        className="block w-full h-full object-contain rounded-xl"
                      />
                    </div>
                  </div>
                ) : (
                  !ruparupaState.loading && (
                    <div className="rounded-xl bg-[#F3F5F8] border border-[#D5D8DE] aspect-4/3 flex flex-col items-center justify-center p-6 text-center">
                      <Package className="h-11 w-11 text-[#68717D] mb-2.5" />
                      <p className="text-sm font-bold text-[#1D2B45] uppercase">
                        {previewItem.description}
                      </p>
                      <p className="text-xs text-[#68717D] mt-1">
                        Foto produk belum tersedia di katalog ruparupa.com.
                      </p>
                      <a
                        href={ruparupaState.productUrl || `https://www.ruparupa.com/jual/${encodeURIComponent(previewItem.article)}.html`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#24577C] text-white text-xs font-semibold hover:bg-[#1D2B45] transition-colors"
                      >
                        <span>Cari di ruparupa.com</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Popup Detail Barang Deadstock Terjual per Departemen (5 Baris + Running Text Scroll-Up jika > 5) */}
      {soldDetailDeptCode && (() => {
        const soldData = data.deadstock.sold;
        const deptDetail = soldData?.byDepartment.find((d) => d.deptCode === soldDetailDeptCode);
        if (!deptDetail) return null;
        const soldItems = deptDetail.items || [];
        const shouldScrollItems = soldItems.length > 5;
        const scrollDurationSec = Math.max(14, soldItems.length * 1.9);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Detail Deadstock Terjual ${deptDetail.deptCode} ${deptDetail.deptName}`}
            onClick={() => setSoldDetailDeptCode(null)}
          >
            <div
              className="w-full max-w-lg rounded-[24px] bg-white/82 backdrop-blur-2xl shadow-2xl border border-white/70 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/60 bg-white/40">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#24577C]/12 text-[11px] font-bold text-[#1E4B6B]">
                      {deptDetail.deptCode}
                    </span>
                    <h3 className="text-[15px] font-bold text-[#1D2B45] leading-snug truncate">
                      {deptDetail.deptName}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-[#334155] leading-snug">
                    Deadstock Terjual {soldData?.monthLabel || ''}
                  </p>
                  <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[#475569] tabular-nums leading-snug">
                    <span className="font-semibold text-[#475569]">{data.deadstock.dsLabel}</span>
                    <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                    <span>
                      <span className="font-bold text-[#237A63]">
                        {formatNumberId(deptDetail.soldQty)} Qty
                      </span>{' '}
                      ({formatNumberId(soldItems.length)} SKU)
                    </span>
                    <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                    <span className="font-bold text-[#1E4B6B]">
                      {formatRupiahRbJt(deptDetail.soldAmount)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSoldDetailDeptCode(null)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-[#475569] hover:text-[#1D293B] hover:bg-white/70 transition-colors cursor-pointer shrink-0"
                  aria-label="Tutup detail deadstock terjual"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body: Tabel 5 Baris (240px) dengan efek running text scroll-up jika > 5 barang */}
              <div className="p-4 sm:p-5">
                <div className="w-full text-[11px] min-[390px]:text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-[#24577C]/20">
                  <div className="grid grid-cols-[minmax(0,1.4fr)_44px_46px_76px] sm:grid-cols-[minmax(0,1.6fr)_60px_60px_88px] items-center rounded-t-[11px] bg-[#24577C]/94 text-white font-bold border-b border-white/25">
                    <div className="py-2.5 px-2.5 sm:px-3 text-left whitespace-nowrap">
                      Artikel &amp; Produk
                    </div>
                    <div className="py-2.5 px-1 text-center whitespace-nowrap">
                      Qty DS
                    </div>
                    <div className="py-2.5 px-1 text-center whitespace-nowrap">
                      Terjual
                    </div>
                    <div className="py-2.5 px-1.5 sm:px-2.5 text-center whitespace-nowrap">
                      Sales
                    </div>
                  </div>

                  {/* Viewport tepat 5 baris: 5 x 48px = 240px */}
                  <div
                    className={`scroll-up-viewport relative h-[240px] overflow-hidden rounded-b-[11px] bg-white/55 ${
                      shouldScrollItems
                        ? '[mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                        : ''
                    }`}
                  >
                    {soldItems.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                        Belum ada barang deadstock terjual pada departemen ini.
                      </div>
                    ) : (
                      <div
                        className={shouldScrollItems ? 'animate-scroll-up' : ''}
                        style={
                          shouldScrollItems
                            ? { animationDuration: `${scrollDurationSec}s` }
                            : undefined
                        }
                      >
                        {(shouldScrollItems ? [0, 1] : [0]).map((passIdx) => (
                          <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                            {soldItems.map((item, idx) => {
                              const altBg = idx % 2 === 1 ? 'bg-white/45' : 'bg-white/75';
                              return (
                                <div
                                  key={`${passIdx}-${item.article}`}
                                  className={`w-full h-[48px] grid grid-cols-[minmax(0,1.4fr)_44px_46px_76px] sm:grid-cols-[minmax(0,1.6fr)_60px_60px_88px] items-center border-b border-slate-200/70 ${altBg}`}
                                >
                                  <div className="px-2.5 sm:px-3 min-w-0">
                                    <div className="text-[10px] font-medium text-[#64748B] tabular-nums leading-tight truncate">
                                      {item.article}
                                    </div>
                                    <div className="text-[11px] sm:text-xs font-semibold text-[#1D293B] uppercase leading-tight truncate">
                                      {item.description}
                                    </div>
                                  </div>
                                  <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                                    {formatNumberId(item.prevDsQty)}
                                  </span>
                                  <span className="px-1 text-center font-bold text-[#237A63] tabular-nums whitespace-nowrap">
                                    {formatNumberId(item.soldQty)}
                                  </span>
                                  <span className="px-1.5 sm:px-2.5 text-center font-bold text-[#1E4B6B] tabular-nums whitespace-nowrap">
                                    {formatRupiahRbJt(item.soldAmount)}
                                  </span>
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
            </div>
          </div>
        );
      })()}

      {/* Popup Preview & Download 1 Slide Summary Penjualan Deadstock (JPG 16:9 Horizontal / 1920x1080) */}
      {slideModalOpen && data.deadstock.sold && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Preview Slide JPG Summary Penjualan Deadstock Departemen"
          onClick={() => setSlideModalOpen(false)}
        >
          <div
            className="w-full max-w-5xl rounded-[24px] bg-white/90 backdrop-blur-2xl shadow-2xl border border-white/75 overflow-hidden flex flex-col max-h-[94vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3.5 border-b border-slate-200/80 bg-white/60">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-[#1D2B45] leading-snug">
                  Slide Summary Penjualan Deadstock Departemen
                </h3>
                <p className="text-[11px] sm:text-xs text-[#475569]">
                  Format 1 Slide JPG · 16:9 Horizontal (1920 × 1080 px) · {data.deadstock.dsLabel} ·{' '}
                  {data.deadstock.sold.monthLabel}
                </p>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="inline-flex items-center rounded-full bg-slate-100/90 p-0.5 border border-slate-200/80">
                  {(['DS3', 'DS6', 'DS12'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => onChangeDsType(opt)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        dsType === opt
                          ? 'bg-[#24577C] text-[#FCD34D] shadow-sm'
                          : 'text-[#475569] hover:text-[#1D2B45]'
                      }`}
                    >
                      {opt === 'DS3' ? 'DS 3' : opt === 'DS6' ? 'DS 6' : 'DS 12'}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSlideModalOpen(false)}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-xl text-[#475569] hover:text-[#1D293B] hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="Tutup preview slide JPG"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Slide 16:9 Preview Area */}
            <div className="p-3 sm:p-5 overflow-y-auto bg-slate-100/70 flex-1 flex items-center justify-center">
              <div className="w-full aspect-video rounded-xl overflow-hidden shadow-[0_12px_36px_rgba(21,39,64,0.18)] border border-slate-300/70 bg-white">
                {slideJpgUrl ? (
                  <img
                    src={slideJpgUrl}
                    alt={`Summary Penjualan Deadstock Departemen ${data.deadstock.dsLabel} ${data.deadstock.sold.monthLabel}`}
                    className="w-full h-full object-contain block"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-[#475569]">
                    Menyiapkan slide JPG...
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-3 border-t border-slate-200/80 bg-white/75">
              <span className="text-[11px] sm:text-xs font-medium text-[#475569]">
                Data otomatis mengikuti live sync Google Sheets ({data.deadstock.sold.byDepartment.length}{' '}
                Departemen)
              </span>
              <button
                type="button"
                onClick={handleDownloadSlideJpg}
                disabled={!slideJpgUrl}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#24577C] hover:bg-[#1B4462] disabled:opacity-50 text-xs sm:text-sm font-bold text-[#FCD34D] hover:text-[#FEF08A] shadow-[0_4px_14px_rgba(36,87,124,0.28)] active:scale-95 transition-all cursor-pointer"
              >
                <Download className="h-4 w-4" strokeWidth={2.3} />
                <span>Download JPG (16:9 Horizontal)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
