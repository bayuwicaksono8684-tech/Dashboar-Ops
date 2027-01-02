import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  CalendarCheck,
  CalendarDays,
  Download,
  FileDown,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  Store,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { DownloadReportPayload } from '../types/dashboard';
import {
  renderCluster2025vs2026SlideJpg,
  renderFurniproComserSlideJpg,
  renderPencapaianSqmSlideJpg,
  renderPeopleClusterKamusSlideJpg,
  renderRupaRupaSlideJpg,
  renderSmtByDeptBottomSlideJpg,
  renderSmtByDeptTopSlideJpg,
  renderTrenDesemberSalesMovementSlideJpg,
  renderTrenDesemberSlideJpg,
  renderTrenDesemberYoySlideJpg,
  renderWeeklySmtSlideJpg,
  renderWeeklyStoreSlideJpg,
  type DownloadSlideKey,
} from '../utils/downloadReportSlides';
import {
  formatNumberId,
  formatPercentId,
  formatRupiahCompact,
  formatSqmCompact,
} from '../lib/sheetsApi';

interface DownloadViewProps {
  report: DownloadReportPayload;
}

type DownloadTabKey =
  | 'pencapaian'
  | 'people'
  | 'furnipro_comser'
  | 'ruparupa'
  | 'smt_by_dept'
  | 'tren_desember'
  | 'cluster_2025_2026'
  | 'weekly_smt'
  | 'sisa_6_hari'
  | 'sim_smt_2627';

interface TabMeta {
  key: DownloadTabKey;
  indexLabel: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
}

interface ExportSlideMeta {
  key: DownloadSlideKey;
  indexLabel: string;
  title: string;
  subtitle: string;
  filePrefix: string;
}

const TAB_ITEMS: TabMeta[] = [
  {
    key: 'pencapaian',
    indexLabel: '01',
    title: 'Pencapaian',
    subtitle: 'Bulan Sebelumnya vs Produktivitas SQM, Insight & Review',
    icon: BarChart3,
  },
  {
    key: 'people',
    indexLabel: '02',
    title: 'People',
    subtitle: 'Cluster Basket Size & Korelasi Penjualan Kamus Kategori',
    icon: Users,
  },
  {
    key: 'furnipro_comser',
    indexLabel: '03',
    title: 'Furnipro & Comser',
    subtitle: 'Tren Bulanan, Top SMT & Proporsi Nett',
    icon: ShieldCheck,
  },
  {
    key: 'ruparupa',
    indexLabel: '04',
    title: 'Rupa-Rupa',
    subtitle: 'Performa Omnichannel, Tren Bulanan & Kontribusi Store',
    icon: ShoppingBag,
  },
  {
    key: 'smt_by_dept',
    indexLabel: '05',
    title: 'Pencapaian SMT by Dept',
    subtitle: '5 SMT Terbawah & 5 SMT Teratas per Dept + Nama Sering Muncul',
    icon: Target,
  },
  {
    key: 'tren_desember',
    indexLabel: '06',
    title: 'Tren Desember',
    subtitle: '06A Summary & Strategi · 06B WD/WE & Bulanan · 06C 2025 vs 2024',
    icon: TrendingUp,
  },
  {
    key: 'cluster_2025_2026',
    indexLabel: '07',
    title: 'Departemen 2025 vs 2026',
    subtitle: 'Cluster Pencapaian 2025 vs 2026 (Good/Poor) & Perubahan Luasan',
    icon: ArrowLeftRight,
  },
  {
    key: 'weekly_smt',
    indexLabel: '08',
    title: 'Weekly',
    subtitle: '08A Weekly SMT · 08B Weekly Store (Des 2026 vs Des 2025)',
    icon: CalendarCheck,
  },
  {
    key: 'sisa_6_hari',
    indexLabel: '09',
    title: 'Sisa Target 6 Hari',
    subtitle: '4 Kolom JPG: Departemen, Target, MTD & Kekurangan/Hari (BE 130%)',
    icon: FileDown,
  },
  {
    key: 'sim_smt_2627',
    indexLabel: '10',
    title: 'SMT 2026 vs 2027',
    subtitle: 'Grafik Pencapaian 16 SMT vs Target 2026 & Simulasi 2027',
    icon: FileDown,
  },
];

const SISA_6_HARI_JPG_URL = '/assets/kekurangan-target-harian-des2026.jpg?v=4';
const SISA_6_HARI_JPG_NAME = 'Kekurangan-Target-Harian-Des2026-4Kolom.jpg';
const SIM_SMT_2627_JPG_URL = '/assets/pencapaian-smt-2026-vs-simulasi-2027.jpg?v=2';
const SIM_SMT_2627_JPG_NAME = 'Pencapaian-SMT-2026-vs-Simulasi-2027.jpg';

const EXPORT_SLIDES: ExportSlideMeta[] = [
  {
    key: 'pencapaian',
    indexLabel: '01',
    title: 'Pencapaian',
    subtitle: 'Bulan Sebelumnya vs Produktivitas SQM, Insight & Review',
    filePrefix: '01-Pencapaian-vs-Produktivitas-SQM',
  },
  {
    key: 'people',
    indexLabel: '02',
    title: 'People',
    subtitle: 'Cluster Basket Size & Korelasi Penjualan Kamus Kategori',
    filePrefix: '02-People-Cluster-BasketSize-KamusKategori',
  },
  {
    key: 'furnipro_comser',
    indexLabel: '03',
    title: 'Furnipro & Comser',
    subtitle: 'Tren Bulanan, Top SMT & Proporsi Nett',
    filePrefix: '03-Furnipro-dan-Comser',
  },
  {
    key: 'ruparupa',
    indexLabel: '04',
    title: 'Rupa-Rupa',
    subtitle: 'Performa Omnichannel, Tren Bulanan & Kontribusi Store',
    filePrefix: '04-Rupa-Rupa',
  },
  {
    key: 'smt_dept_bottom',
    indexLabel: '05A',
    title: 'Pencapaian SMT by Dept · 5 SMT Terbawah',
    subtitle: '5 SMT Terbawah di Tiap Departemen & Rekap Nama Paling Sering Muncul',
    filePrefix: '05A-Pencapaian-SMT-by-Dept-5-Terbawah',
  },
  {
    key: 'smt_dept_top',
    indexLabel: '05B',
    title: 'Pencapaian SMT by Dept · 5 SMT Teratas',
    subtitle: '5 SMT Teratas di Tiap Departemen & Rekap Nama Paling Sering Muncul',
    filePrefix: '05B-Pencapaian-SMT-by-Dept-5-Teratas',
  },
  {
    key: 'tren_desember',
    indexLabel: '06A',
    title: 'Tren Desember 2025 · Summary & Strategi 2026',
    subtitle: 'Summary 5 Card Tren Desember 2025 & Insight Action Plan Desember 2026',
    filePrefix: '06A-Tren-Desember-2025-Insight-2026',
  },
  {
    key: 'tren_desember_sales',
    indexLabel: '06B',
    title: 'Tren Desember 2025 · Sales Weekend, Weekdays & Bulanan',
    subtitle: 'Pergerakan Sales Harian (1–31 Des), Weekdays vs Weekend per Minggu & Total Bulanan',
    filePrefix: '06B-Tren-Desember-Sales-Weekend-Weekdays-Bulanan',
  },
  {
    key: 'tren_desember_yoy',
    indexLabel: '06C',
    title: 'Tren Desember 2025 vs 2024 · Pergerakan & Departemen',
    subtitle: 'Perbandingan Sales Mingguan (W1–W5) & Kategori Furniture vs Aksesoris',
    filePrefix: '06C-Tren-Desember-2025-vs-2024',
  },
  {
    key: 'cluster_2025_2026',
    indexLabel: '07',
    title: 'Departemen 2025 vs 2026',
    subtitle: 'Cluster Pencapaian Target 2025 vs 2026 (Good/Poor) & Perubahan Luasan',
    filePrefix: '07-Departemen-2025-vs-2026',
  },
  {
    key: 'weekly_smt',
    indexLabel: '08A',
    title: 'Weekly SMT',
    subtitle: 'Penjualan Mingguan SMT (Nett), 5 Dept Belum Terjual & Kamus Departemen',
    filePrefix: '08A-Weekly-SMT',
  },
  {
    key: 'weekly_store',
    indexLabel: '08B',
    title: 'Weekly Store · Des 2026 vs Des 2025',
    subtitle: 'Perbandingan Store & Departemen, Weekend vs Weekdays, Bertumbuh vs Turun & Sorotan Des 2026',
    filePrefix: '08B-Weekly-Store-Des2026-vs-Des2025',
  },
];

function triggerJpgDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function DownloadView({ report }: DownloadViewProps) {
  const [activeTab, setActiveTab] = useState<DownloadTabKey>('pencapaian');
  const [smtDeptMode, setSmtDeptMode] = useState<'bottom' | 'top'>('bottom');
  const [trenDesMode, setTrenDesMode] = useState<'summary' | 'sales_movement' | 'yoy_2025_2024'>('summary');
  const [weeklyMode, setWeeklyMode] = useState<'smt' | 'store'>('smt');
  const [weeklyStoreDeptFilter, setWeeklyStoreDeptFilter] = useState<'all' | 'growing' | 'declining'>('all');
  const [previews, setPreviews] = useState<Partial<Record<DownloadSlideKey, string>>>({});
  const [renderingKey, setRenderingKey] = useState<DownloadSlideKey | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const [downloadingSisa6, setDownloadingSisa6] = useState(false);
  const [downloadingSimSmt, setDownloadingSimSmt] = useState(false);

  const isSisa6HariTab = activeTab === 'sisa_6_hari';
  const isSimSmtTab = activeTab === 'sim_smt_2627';
  const isStaticJpgTab = isSisa6HariTab || isSimSmtTab;

  const activeSlideKey: DownloadSlideKey =
    activeTab === 'smt_by_dept'
      ? smtDeptMode === 'bottom'
        ? 'smt_dept_bottom'
        : 'smt_dept_top'
      : activeTab === 'tren_desember'
        ? trenDesMode === 'sales_movement'
          ? 'tren_desember_sales'
          : trenDesMode === 'yoy_2025_2024'
            ? 'tren_desember_yoy'
            : 'tren_desember'
        : activeTab === 'weekly_smt'
          ? weeklyMode === 'store'
            ? 'weekly_store'
            : 'weekly_smt'
          : isStaticJpgTab
            ? 'weekly_store'
            : activeTab;

  const monthSlug = (report.prevMonthLabel || 'Bulan-Sebelumnya')
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9-_]/g, '');

  const renderByKey = async (key: DownloadSlideKey): Promise<string> => {
    if (key === 'pencapaian') return renderPencapaianSqmSlideJpg(report);
    if (key === 'people') return renderPeopleClusterKamusSlideJpg(report);
    if (key === 'furnipro_comser') return renderFurniproComserSlideJpg(report);
    if (key === 'ruparupa') return renderRupaRupaSlideJpg(report);
    if (key === 'smt_dept_bottom') return renderSmtByDeptBottomSlideJpg(report);
    if (key === 'smt_dept_top') return renderSmtByDeptTopSlideJpg(report);
    if (key === 'tren_desember_sales') return renderTrenDesemberSalesMovementSlideJpg(report);
    if (key === 'tren_desember_yoy') return renderTrenDesemberYoySlideJpg(report);
    if (key === 'cluster_2025_2026') return renderCluster2025vs2026SlideJpg(report);
    if (key === 'weekly_smt') return renderWeeklySmtSlideJpg(report);
    if (key === 'weekly_store') return renderWeeklyStoreSlideJpg(report);
    return renderTrenDesemberSlideJpg(report);
  };

  useEffect(() => {
    let cancelled = false;
    setPreviews({});
    setRenderingKey(activeSlideKey);
    renderByKey(activeSlideKey)
      .then((url) => {
        if (!cancelled) {
          setPreviews({ [activeSlideKey]: url });
          setRenderingKey(null);
        }
      })
      .catch(() => {
        if (!cancelled) setRenderingKey(null);
      });
    return () => {
      cancelled = true;
    };
    // Re-render whenever underlying report data updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report]);

  useEffect(() => {
    if (isStaticJpgTab || previews[activeSlideKey]) return;
    let cancelled = false;
    setRenderingKey(activeSlideKey);
    renderByKey(activeSlideKey)
      .then((url) => {
        if (!cancelled) {
          setPreviews((prev) => ({ ...prev, [activeSlideKey]: url }));
          setRenderingKey(null);
        }
      })
      .catch(() => {
        if (!cancelled) setRenderingKey(null);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSlideKey, previews, isStaticJpgTab]);

  const activeSlideMeta =
    EXPORT_SLIDES.find((s) => s.key === activeSlideKey) || EXPORT_SLIDES[0];
  const activePreviewUrl = previews[activeSlideKey] || null;

  const handleDownloadSisa6HariJpg = async () => {
    if (downloadingSisa6) return;
    setDownloadingSisa6(true);
    try {
      const res = await fetch(SISA_6_HARI_JPG_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      triggerJpgDownload(objUrl, SISA_6_HARI_JPG_NAME);
      window.setTimeout(() => URL.revokeObjectURL(objUrl), 2500);
    } catch {
      triggerJpgDownload(SISA_6_HARI_JPG_URL, SISA_6_HARI_JPG_NAME);
    } finally {
      setDownloadingSisa6(false);
    }
  };

  const handleDownloadSimSmtJpg = async () => {
    if (downloadingSimSmt) return;
    setDownloadingSimSmt(true);
    try {
      const res = await fetch(SIM_SMT_2627_JPG_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      triggerJpgDownload(objUrl, SIM_SMT_2627_JPG_NAME);
      window.setTimeout(() => URL.revokeObjectURL(objUrl), 2500);
    } catch {
      triggerJpgDownload(SIM_SMT_2627_JPG_URL, SIM_SMT_2627_JPG_NAME);
    } finally {
      setDownloadingSimSmt(false);
    }
  };

  const handleDownloadCurrent = async () => {
    if (isSisa6HariTab) {
      await handleDownloadSisa6HariJpg();
      return;
    }
    if (isSimSmtTab) {
      await handleDownloadSimSmtJpg();
      return;
    }
    const url = activePreviewUrl || (await renderByKey(activeSlideKey));
    if (!activePreviewUrl) {
      setPreviews((prev) => ({ ...prev, [activeSlideKey]: url }));
    }
    triggerJpgDownload(url, `${activeSlideMeta.filePrefix}-${monthSlug}-16x9.jpg`);
  };

  const handleDownloadAll = async () => {
    if (downloadingAll) return;
    setDownloadingAll(true);
    try {
      for (const item of EXPORT_SLIDES) {
        const url = previews[item.key] || (await renderByKey(item.key));
        if (!previews[item.key]) {
          setPreviews((prev) => ({ ...prev, [item.key]: url }));
        }
        triggerJpgDownload(url, `${item.filePrefix}-${monthSlug}-16x9.jpg`);
        await new Promise((r) => window.setTimeout(r, 260));
      }
    } finally {
      setDownloadingAll(false);
    }
  };

  const smtByDept = report.smtByDept;
  const trenDes = report.trenDesember;
  const cluster2526 = report.cluster2025vs2026;
  const weeklySmt = report.weeklySmt;
  const weeklyStore = report.weeklyStore;
  const isSmtBottom = smtDeptMode === 'bottom';
  const activeFrequentList = smtByDept
    ? isSmtBottom
      ? smtByDept.frequentBottom
      : smtByDept.frequentTop
    : [];

  const fmtPlainNoRp = (val: number): string => Math.round(val || 0).toLocaleString('id-ID');
  const fmtSignedNoRp = (val: number): string => {
    const r = Math.round(val || 0);
    if (r === 0) return '0';
    return `${r < 0 ? '-' : '+'}${Math.abs(r).toLocaleString('id-ID')}`;
  };
  const fmtSignedPct1 = (val: number): string =>
    `${val > 0 ? '+' : ''}${(val || 0).toFixed(1).replace('.', ',')}%`;

  const weeklyInsights = weeklySmt?.hasData
    ? [
        `Pencapaian Nett ${weeklySmt.totalSmt} SMT pada ${weeklySmt.dateRangeLabel} sebesar ${fmtPlainNoRp(weeklySmt.totalNettSales)} (${formatPercentId(weeklySmt.overallAchievementPct)} dari target ${weeklySmt.monthLabel}), selisih ${fmtSignedNoRp(weeklySmt.overallDiffRp)} (${fmtSignedPct1(weeklySmt.overallDiffPct)}) terhadap standar mingguan ${weeklySmt.standardPct}%.`,
        weeklySmt.smts[0]
          ? `Pencapaian tertinggi minggu ini: ${weeklySmt.smts[0].fullName} (${formatPercentId(weeklySmt.smts[0].achievementPct)}, selisih ${fmtSignedNoRp(weeklySmt.smts[0].diffRp)} / ${fmtSignedPct1(weeklySmt.smts[0].diffPct)}), sedangkan terendah: ${weeklySmt.smts[weeklySmt.smts.length - 1].fullName} (${formatPercentId(weeklySmt.smts[weeklySmt.smts.length - 1].achievementPct)}).`
          : `Data pencapaian SMT mingguan siap ditinjau.`,
        `5 departemen yang paling banyak belum terjual oleh SMT: ${weeklySmt.top5ZeroDepts
          .map((d) => `${d.deptCode} (${d.zeroSmtCount}/${d.totalSmtCount} SMT)`)
          .join(', ')}.`,
      ]
    : [];

  const weeklyReviews = weeklySmt?.hasData
    ? [
        `Kejar kekurangan kolektif sebesar ${fmtPlainNoRp(Math.abs(Math.min(0, weeklySmt.overallDiffRp)))} melalui pendampingan intensif pada SMT dengan pencapaian di bawah ${(weeklySmt.standardPct / 2).toFixed(0)}%.`,
        `Fokuskan dorongan display & penawaran aktif pada 5 departemen nol terbanyak (${weeklySmt.top5ZeroDepts.map((d) => d.deptCode).join(', ')}) agar setiap SMT mencatat minimal 1 transaksi per departemen.`,
        weeklySmt.kamusPairs[0]
          ? `Perkuat cross-selling Kamus Departemen mengikuti pasangan tersukses minggu ini: ${weeklySmt.kamusPairs
              .slice(0, 3)
              .map((p) => `${p.label} (${p.count} trx)`)
              .join(', ')} dengan member ID konsisten di receipt U47 & 47.`
          : `Dorong pencatatan member ID yang konsisten pada transaksi U47 & 47 untuk memaksimalkan Kamus Departemen.`,
      ]
    : [];

  const currentInsights =
    activeTab === 'pencapaian'
      ? report.pencapaianVsSqm.insights
      : activeTab === 'people'
        ? report.peopleClusterKamus.insights
        : activeTab === 'furnipro_comser'
          ? report.furniproComser.insights
          : activeTab === 'ruparupa'
            ? report.ruparupa.insights
            : activeTab === 'cluster_2025_2026'
              ? cluster2526?.insights || []
              : activeTab === 'weekly_smt'
                ? weeklyMode === 'store'
                  ? weeklyStore?.insights || []
                  : weeklyInsights
                : activeTab === 'tren_desember'
                  ? trenDesMode === 'yoy_2025_2024'
                    ? trenDes?.yoyComparison?.conclusions || []
                    : trenDes?.december2026Insights || []
                  : isSmtBottom
                    ? smtByDept?.bottomInsights || []
                    : smtByDept?.topInsights || [];

  const currentReviews =
    activeTab === 'pencapaian'
      ? report.pencapaianVsSqm.reviews
      : activeTab === 'people'
        ? report.peopleClusterKamus.reviews
        : activeTab === 'furnipro_comser'
          ? report.furniproComser.reviews
          : activeTab === 'ruparupa'
            ? report.ruparupa.reviews
            : activeTab === 'cluster_2025_2026'
              ? cluster2526?.reviews || []
              : activeTab === 'weekly_smt'
                ? weeklyMode === 'store'
                  ? weeklyStore?.reviews || []
                  : weeklyReviews
                : activeTab === 'tren_desember'
                  ? trenDesMode === 'yoy_2025_2024'
                    ? trenDes?.yoyComparison?.insights || []
                    : trenDes?.december2026Actions || []
                  : isSmtBottom
                    ? smtByDept?.bottomReviews || []
                    : smtByDept?.topReviews || [];

  const summaryMetrics: Array<{ label: string; value: string; note: string }> =
    activeTab === 'pencapaian'
      ? [
          {
            label: `Pencapaian Nett ${report.pencapaianVsSqm.prevMonthLabel}`,
            value: `${formatRupiahCompact(report.pencapaianVsSqm.storeSalesNet)} · ${formatPercentId(report.pencapaianVsSqm.storeAchievementPct)}`,
            note: `Target ${formatRupiahCompact(report.pencapaianVsSqm.storeTarget)}`,
          },
          {
            label: 'Produktivitas SQM Store',
            value: formatSqmCompact(report.pencapaianVsSqm.storeProductivitySqm, 2),
            note: `Area ${formatNumberId(report.pencapaianVsSqm.storeAreaSqm)} m²`,
          },
          {
            label: 'Departemen ≥ 2 Jt/m²',
            value: `${report.pencapaianVsSqm.over2JtCount} Departemen`,
            note: `${report.pencapaianVsSqm.achieved100Count} dari ${report.pencapaianVsSqm.departments.length} Dept ≥100%`,
          },
          {
            label: `Akumulasi Nett ${report.pencapaianVsSqm.ytdLabel}`,
            value: `${formatRupiahCompact(report.pencapaianVsSqm.ytdSalesGross)} · ${formatPercentId(report.pencapaianVsSqm.ytdAchievementPct)}`,
            note: `Target YTD ${formatRupiahCompact(report.pencapaianVsSqm.ytdTarget)}`,
          },
        ]
      : activeTab === 'people'
        ? [
            {
              label: `People Nett ${report.peopleClusterKamus.prevMonthLabel}`,
              value: `${formatRupiahCompact(report.peopleClusterKamus.totalSalesNet)} · ${formatPercentId(report.peopleClusterKamus.overallAchievementPct)}`,
              note: `${report.peopleClusterKamus.achievedSmtCount}/${report.peopleClusterKamus.totalSmt} SMT ≥100%`,
            },
            {
              label: 'Basket Size Store',
              value: formatRupiahCompact(report.peopleClusterKamus.storeBasketSize),
              note: `${report.peopleClusterKamus.activeSmtCount} SMT aktif bertransaksi`,
            },
            {
              label: 'Penjualan Kamus Kategori',
              value: `${formatNumberId(report.peopleClusterKamus.totalKamusTrx)} Trx`,
              note: `${formatNumberId(report.peopleClusterKamus.totalKamusSessions)} sesi cross-selling`,
            },
            {
              label: 'Korelasi BS × Kamus',
              value: `r = ${report.peopleClusterKamus.correlationR >= 0 ? '+' : ''}${report.peopleClusterKamus.correlationR.toFixed(2).replace('.', ',')}`,
              note: report.peopleClusterKamus.correlationLabel,
            },
          ]
        : activeTab === 'furnipro_comser'
          ? [
              {
                label: `Total Gabungan ${report.furniproComser.prevMonthLabel}`,
                value: formatRupiahCompact(report.furniproComser.combinedPrevMonthNet),
                note: `YTD ${formatRupiahCompact(report.furniproComser.combinedYtdNet)}`,
              },
              {
                label: `Furnipro ${report.furniproComser.prevMonthLabel}`,
                value: formatRupiahCompact(report.furniproComser.furnipro.prevMonthSalesNet),
                note: `${formatNumberId(report.furniproComser.furnipro.prevMonthReceipts)} trx · ${report.furniproComser.furnipro.prevMonthActiveSmt}/${report.furniproComser.totalSmtRoster} SMT`,
              },
              {
                label: `Comser ${report.furniproComser.prevMonthLabel}`,
                value: formatRupiahCompact(report.furniproComser.comser.prevMonthSalesNet),
                note: `${formatNumberId(report.furniproComser.comser.prevMonthReceipts)} trx · ${report.furniproComser.comser.prevMonthActiveSmt}/${report.furniproComser.totalSmtRoster} SMT`,
              },
              {
                label: 'Kontribusi Store Nett',
                value: formatPercentId(report.furniproComser.serviceShareOfStorePrevPct),
                note: `FP ${formatPercentId(report.furniproComser.furniproSharePrevPct)} · CS ${formatPercentId(report.furniproComser.comserSharePrevPct)}`,
              },
            ]
          : activeTab === 'ruparupa'
            ? [
                {
                  label: `Rupa-Rupa ${report.ruparupa.prevMonthLabel}`,
                  value: formatRupiahCompact(report.ruparupa.prevMonthAmount),
                  note: `${formatNumberId(report.ruparupa.prevMonthTransactions)} transaksi`,
                },
                {
                  label: `Akumulasi ${report.ruparupa.ytdLabel}`,
                  value: formatRupiahCompact(report.ruparupa.ytdAmount),
                  note: `${formatNumberId(report.ruparupa.ytdTransactions)} trx · Avg ${formatRupiahCompact(report.ruparupa.avgMonthlyAmount)}/bln`,
                },
                {
                  label: 'Rata-Rata / Transaksi',
                  value: formatRupiahCompact(report.ruparupa.prevMonthAvgTicket),
                  note: `YTD Avg ${formatRupiahCompact(report.ruparupa.ytdAvgTicket)}`,
                },
                {
                  label: 'Kontribusi Store Nett',
                  value: formatPercentId(report.ruparupa.prevMonthShareOfStorePct),
                  note: `Puncak ${report.ruparupa.peakMonthLabel} (${formatRupiahCompact(report.ruparupa.peakMonthAmount)})`,
                },
              ]
            : activeTab === 'tren_desember'
              ? trenDesMode === 'yoy_2025_2024' && trenDes?.yoyComparison?.hasData
                ? (() => {
                    const y = trenDes.yoyComparison!;
                    const fmtSign = (v: number) =>
                      `${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')}%`;
                    return [
                      {
                        label: 'Total Sales Des 2025 vs 2024',
                        value: `${formatRupiahCompact(y.total2025)} (${fmtSign(y.yoyPct)})`,
                        note: `Des 24: ${formatRupiahCompact(y.total2024)} · Naik ${y.diffAmount >= 0 ? '+' : ''}${formatRupiahCompact(y.diffAmount)}`,
                      },
                      {
                        label: 'Furniture (Kontribusi Utama)',
                        value: `${formatRupiahCompact(y.furniture.sales2025)} (${fmtSign(y.furniture.yoyPct)})`,
                        note: `Des 24: ${formatRupiahCompact(y.furniture.sales2024)} · ${formatPercentId(y.furniture.growthContributionPct)} dari kenaikan`,
                      },
                      {
                        label: 'Aksesoris (Tumbuh Positif)',
                        value: `${formatRupiahCompact(y.aksesoris.sales2025)} (${fmtSign(y.aksesoris.yoyPct)})`,
                        note: `Des 24: ${formatRupiahCompact(y.aksesoris.sales2024)} · Naik ${y.aksesoris.diffAmount >= 0 ? '+' : ''}${formatRupiahCompact(y.aksesoris.diffAmount)}`,
                      },
                      {
                        label: 'Receipt & Basket Size Des 25',
                        value:
                          y.transactions2024 > 0
                            ? `${formatNumberId(y.transactions2025)} Receipt (${fmtSign(y.transactionsYoyPct)})`
                            : `${formatNumberId(y.transactions2025)} Receipt`,
                        note:
                          y.transactions2024 > 0
                            ? `Des 24: ${formatNumberId(y.transactions2024)} · Basket ${formatRupiahCompact(y.avgBasket2025)} (${fmtSign(y.avgBasketYoyPct)})`
                            : `Basket Des 25: ${formatRupiahCompact(y.avgBasket2025)} · Avg ${formatRupiahCompact(y.total2025 / 31)}/hari`,
                      },
                    ];
                  })()
                : trenDesMode === 'sales_movement' && trenDes
                  ? (() => {
                      const totalDays = Math.max(1, trenDes.weekdaysDays + trenDes.weekendDays);
                      const wdShare =
                        trenDes.totalSales > 0 ? (trenDes.weekdaysSales / trenDes.totalSales) * 100 : 0;
                      const weShare =
                        trenDes.totalSales > 0 ? (trenDes.weekendSales / trenDes.totalSales) * 100 : 0;
                      const weMult =
                        trenDes.weekdaysAvgDailySales > 0
                          ? trenDes.weekendAvgDailySales / trenDes.weekdaysAvgDailySales
                          : 1;
                      const dailyList = trenDes.dailySales || [];
                      const peakDay =
                        dailyList.length > 0
                          ? dailyList.reduce(
                              (b, c) => (c.salesAmount > b.salesAmount ? c : b),
                              dailyList[0]
                            )
                          : null;
                      return [
                        {
                          label: `Total Sales Bulanan (${trenDes.periodLabel})`,
                          value: formatRupiahCompact(trenDes.totalSales),
                          note: `${formatNumberId(trenDes.totalTransactions)} receipt · Avg ${formatRupiahCompact(trenDes.totalSales / totalDays)}/hr`,
                        },
                        {
                          label: `Sales Weekdays (${trenDes.weekdaysDays} Hari)`,
                          value: `${formatRupiahCompact(trenDes.weekdaysSales)} · ${formatPercentId(wdShare)}`,
                          note: `Avg ${formatRupiahCompact(trenDes.weekdaysAvgDailySales)}/hr · ${formatNumberId(trenDes.weekdaysTransactions)} trx`,
                        },
                        {
                          label: `Sales Weekend (${trenDes.weekendDays} Hari)`,
                          value: `${formatRupiahCompact(trenDes.weekendSales)} · ${formatPercentId(weShare)}`,
                          note: `Avg ${formatRupiahCompact(trenDes.weekendAvgDailySales)}/hr (${weMult.toFixed(2).replace('.', ',')}× WD)`,
                        },
                        {
                          label: 'Puncak Harian & Mingguan',
                          value: peakDay
                            ? `${peakDay.dateLabel} · ${formatRupiahCompact(peakDay.salesAmount)}`
                            : `${trenDes.peakWeek.label} · ${formatRupiahCompact(trenDes.peakWeek.salesAmount)}`,
                          note: `Peak Minggu: ${trenDes.peakWeek.label} (${formatRupiahCompact(trenDes.peakWeek.salesAmount)})`,
                        },
                      ];
                    })()
                  : [
                    {
                      label: `Total Sales ${trenDes?.periodLabel || 'Desember 2025'}`,
                      value: formatRupiahCompact(trenDes?.totalSales || 0),
                      note: `${formatNumberId(trenDes?.totalTransactions || 0)} receipt · ${formatNumberId(trenDes?.totalTrafficTransactions || 0)} traffic trx`,
                    },
                    {
                      label: 'Puncak Mingguan',
                      value: trenDes
                        ? `${trenDes.peakWeek.label} · ${formatRupiahCompact(trenDes.peakWeek.salesAmount)}`
                        : '-',
                      note: trenDes
                        ? `${trenDes.peakWeek.rangeLabel} (${formatPercentId(trenDes.peakWeek.sharePct)})`
                        : '-',
                    },
                    {
                      label: 'Kontribusi Furn / Aks',
                      value: trenDes
                        ? `${formatPercentId(trenDes.decemberContribution.furniturePct)} / ${formatPercentId(trenDes.decemberContribution.aksesorisPct)}`
                        : '-',
                      note: trenDes
                        ? `Golden Window 14–21: ${formatPercentId(trenDes.goldenWindowSharePct)} trx`
                        : '-',
                    },
                    {
                      label: 'Dana Kini & Rupa-Rupa',
                      value: trenDes
                        ? `${formatNumberId(trenDes.financingTotals.danaKiniTransactions)} & ${formatNumberId(trenDes.financingTotals.ruparupaTransactions)} Trx`
                        : '-',
                      note: trenDes
                        ? `DK ${formatRupiahCompact(trenDes.financingTotals.danaKiniAmount)} · RR ${formatRupiahCompact(trenDes.financingTotals.ruparupaAmount)}`
                        : '-',
                    },
                  ]
              : activeTab === 'cluster_2025_2026'
                ? (() => {
                    const c = cluster2526;
                    const g1 = c?.clusters.find((x) => x.code === 'HIJAU');
                    const g2 = c?.clusters.find((x) => x.code === 'BIRU');
                    const g3 = c?.clusters.find((x) => x.code === 'KUNING');
                    const g4 = c?.clusters.find((x) => x.code === 'MERAH');
                    const fmtSignPct = (v: number) =>
                      `${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')}%`;
                    const fmtSignArea = (v: number) =>
                      `${v > 0 ? '+' : ''}${v.toLocaleString('id-ID', { maximumFractionDigits: 1 })} m²`;
                    const [range25Raw, range26Raw] = (c?.periodLabel || 'Jan–Nov 2025 vs Jan–Des 2026').split(' vs ');
                    const range25Label = (range25Raw || 'Jan–Nov 2025').replace(/\s*2025\s*/i, '').trim() || 'Jan–Nov';
                    const range26Label = (range26Raw || 'Jan–Des 2026').replace(/\s*2026\s*/i, '').trim() || 'Jan–Des';
                    return [
                      {
                        label: `Pencapaian Store 2025 (${range25Label})`,
                        value: c ? formatPercentId(c.storeAch2025Pct) : '-',
                        note: c
                          ? `Sales ${formatRupiahCompact(c.storeSales2025)} / Target ${formatRupiahCompact(c.storeTarget2025)}`
                          : '-',
                      },
                      {
                        label: `Pencapaian Store 2026 (${range26Label})`,
                        value: c ? formatPercentId(c.storeAch2026Pct) : '-',
                        note: c
                          ? `Sales ${formatRupiahCompact(c.storeSales2026)} / Target ${formatRupiahCompact(c.storeTarget2026)}`
                          : '-',
                      },
                      {
                        label: 'Perubahan Luasan Store',
                        value: c ? fmtSignPct(c.storeSqmChangePct) : '-',
                        note: c
                          ? `${c.storeSqm2025.toLocaleString('id-ID')} → ${c.storeSqm2026.toLocaleString('id-ID')} m² (${fmtSignArea(c.storeSqmDiff)})`
                          : '-',
                      },
                      {
                        label: `Sebaran 4 Cluster (${c?.departments.length || 0} Dept)`,
                        value: `${g1?.count || 0} G–G · ${g2?.count || 0} G–P · ${g3?.count || 0} P–G · ${g4?.count || 0} P–P`,
                        note: c ? `Status Store: ${c.storeClusterLabel} · Good ≥ 100%` : '-',
                      },
                    ];
                  })()
                : activeTab === 'weekly_smt'
                  ? [
                      {
                        label: `Nett Sales SMT (${weeklySmt?.dateRangeLabel || '-'})`,
                        value: weeklySmt ? fmtPlainNoRp(weeklySmt.totalNettSales) : '-',
                        note: weeklySmt
                          ? `Target Std ${weeklySmt.standardPct}%: ${fmtPlainNoRp(weeklySmt.totalWeeklyTarget)} (${weeklySmt.totalSmt} SMT)`
                          : 'Belum ada data WEEKLY',
                      },
                      {
                        label: `Pencapaian vs Target ${weeklySmt?.monthLabel || 'Desember'}`,
                        value: weeklySmt
                          ? `${formatPercentId(weeklySmt.overallAchievementPct)} (${fmtSignedPct1(weeklySmt.overallDiffPct)})`
                          : '-',
                        note: weeklySmt
                          ? `Selisih: ${fmtSignedNoRp(weeklySmt.overallDiffRp)} (tanpa satuan Rp)`
                          : '-',
                      },
                      {
                        label: '5 Dept Terbanyak Belum Terjual',
                        value: weeklySmt?.top5ZeroDepts.map((d) => d.deptCode).join(', ') || '-',
                        note: weeklySmt?.top5ZeroDepts[0]
                          ? `Tertinggi: ${weeklySmt.top5ZeroDepts[0].deptCode} (${weeklySmt.top5ZeroDepts[0].zeroSmtCount}/${weeklySmt.totalSmt} SMT nol)`
                          : '-',
                      },
                      {
                        label: 'Kamus Departemen (U47 & 47)',
                        value: weeklySmt ? `${formatNumberId(weeklySmt.totalKamusCount)} Trx` : '-',
                        note: weeklySmt?.kamusPairs[0]
                          ? `Tertinggi: ${weeklySmt.kamusPairs[0].label} (${weeklySmt.kamusPairs[0].count} trx)`
                          : '-',
                      },
                    ]
                  : [
                      {
                        label: 'Cakupan Departemen',
                        value: `${smtByDept?.totalDepts || 0} Departemen`,
                        note: `${smtByDept?.activeSmtCount || 0} SMT aktif (${smtByDept?.prevMonthLabel || report.prevMonthLabel})`,
                      },
                      {
                        label: 'Paling Sering di 5 Terbawah',
                        value: smtByDept?.frequentBottom[0]?.name || '-',
                        note: smtByDept?.frequentBottom[0]
                          ? `${smtByDept.frequentBottom[0].count}/${smtByDept.totalDepts} Dept (${formatPercentId(smtByDept.frequentBottom[0].sharePct)})`
                          : '-',
                      },
                      {
                        label: 'Paling Sering di 5 Teratas',
                        value: smtByDept?.frequentTop[0]?.name || '-',
                        note: smtByDept?.frequentTop[0]
                          ? `${smtByDept.frequentTop[0].count}/${smtByDept.totalDepts} Dept (${formatPercentId(smtByDept.frequentTop[0].sharePct)})`
                          : '-',
                      },
                      {
                        label: isSmtBottom ? 'SMT Berulang ≥5× Terbawah' : 'SMT Berulang ≥5× Teratas',
                        value: `${activeFrequentList.filter((s) => s.count >= 5).length} SMT`,
                        note: `Dari ${activeFrequentList.length} SMT yang muncul di daftar`,
                      },
                    ];

  return (
    <div className="space-y-6">
      {/* Header Bar + Slide Selector */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-5">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1D2B45] tracking-tight">
              Download Presentasi Laporan
            </h1>
            <p className="text-xs sm:text-sm text-stone-700 font-medium">
              Periode {report.prevMonthFullLabel}
              <span aria-hidden="true" className="mx-2 text-stone-400">·</span>
              Akumulasi {report.ytdLabel}
              <span aria-hidden="true" className="mx-2 text-stone-400">·</span>
              Format 16:9 JPG (1920 × 1080)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadSisa6HariJpg}
              disabled={downloadingSisa6}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {downloadingSisa6 ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" strokeWidth={2.2} />
              )}
              <span>Download JPG Sisa 6 Hari</span>
            </button>
            {!isStaticJpgTab && (
              <button
                type="button"
                onClick={handleDownloadCurrent}
                disabled={renderingKey === activeSlideKey}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E4B6B] hover:bg-[#163A54] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="h-4 w-4" strokeWidth={2.2} />
                <span>Download Slide {activeSlideMeta.indexLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadAll}
              disabled={downloadingAll}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/70 hover:bg-white/90 disabled:opacity-60 text-[#1D2B45] border border-white/80 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {downloadingAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" strokeWidth={2.1} />
              )}
              <span>
                {downloadingAll
                  ? `Mengunduh ${EXPORT_SLIDES.length} Slide...`
                  : `Download Semua (${EXPORT_SLIDES.length} Slide)`}
              </span>
            </button>
          </div>
        </div>

        {/* 7 Interactive Report Tabs */}
        <div
          role="tablist"
          aria-label="Pilih slide laporan"
          className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
        >
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon;
            const isSelected = item.key === activeTab;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(item.key)}
                className={`group text-left p-3.5 rounded-2xl border transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4B6B] ${
                  isSelected
                    ? 'bg-white/85 border-[#1E4B6B]/45 shadow-[0_8px_22px_-8px_rgba(30,75,107,0.3)]'
                    : 'bg-white/35 border-white/55 hover:bg-white/60 hover:border-white/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#1E4B6B] text-white'
                          : 'bg-white/70 text-stone-700 group-hover:bg-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2.1} />
                    </span>
                    <span className="text-[13px] font-bold text-[#1D2B45] truncate">
                      {item.indexLabel}. {item.title}
                    </span>
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-stone-600 line-clamp-2">
                  {item.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Portrait 4-Column JPG Card for Tab 09: Sisa Target 6 Hari */}
      {isSisa6HariTab ? (
        <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-5">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-bold text-[#1D2B45]">
              Pratinjau 09 · Kekurangan Target per Departemen (4 Kolom)
            </h2>
            <button
              type="button"
              onClick={handleDownloadSisa6HariJpg}
              disabled={downloadingSisa6}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E4B6B] hover:bg-[#163A54] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {downloadingSisa6 ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" strokeWidth={2.2} />
              )}
              <span>Download JPG (1400 × 1760)</span>
            </button>
          </div>
          <div className="relative z-10 w-full flex justify-center rounded-2xl overflow-hidden bg-slate-100/80 border border-stone-200/80 p-3 sm:p-5">
            <img
              src={SISA_6_HARI_JPG_URL}
              alt="Kekurangan Target per Departemen Sisa 6 Hari Desember 2026"
              className="w-full max-w-[760px] h-auto rounded-xl shadow-md bg-white"
            />
          </div>
        </section>
      ) : isSimSmtTab ? (
        <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-5">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-bold text-[#1D2B45]">
              Pratinjau 10 · Grafik Pencapaian SMT 2026 vs Simulasi 2027
            </h2>
            <button
              type="button"
              onClick={handleDownloadSimSmtJpg}
              disabled={downloadingSimSmt}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E4B6B] hover:bg-[#163A54] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              {downloadingSimSmt ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" strokeWidth={2.2} />
              )}
              <span>Download JPG (1600 × 960)</span>
            </button>
          </div>
          <div className="relative z-10 w-full flex justify-center rounded-2xl overflow-hidden bg-slate-100/80 border border-stone-200/80 p-3 sm:p-5">
            <img
              src={SIM_SMT_2627_JPG_URL}
              alt="Grafik Pencapaian SMT 2026 vs Simulasi Target 2027"
              className="w-full max-w-[1160px] h-auto rounded-xl shadow-md bg-white"
            />
          </div>
        </section>
      ) : (
      /* Live 16:9 Slide Preview Card */
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/45 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-5">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#1D2B45]">
              Pratinjau Slide {activeSlideMeta.indexLabel} · {activeSlideMeta.title}
            </h2>
            <p className="text-xs text-stone-600">{activeSlideMeta.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeTab === 'smt_by_dept' && (
              <div
                role="group"
                aria-label="Pilih kelompok 5 SMT"
                className="inline-flex items-center p-1 rounded-xl bg-white/75 border border-white/80 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setSmtDeptMode('bottom')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    smtDeptMode === 'bottom'
                      ? 'bg-[#DC2626] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  <TrendingDown className="h-3.5 w-3.5" />
                  <span>5 SMT Terbawah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSmtDeptMode('top')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    smtDeptMode === 'top'
                      ? 'bg-[#0E8A6D] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>5 SMT Teratas</span>
                </button>
              </div>
            )}
            {activeTab === 'tren_desember' && (
              <div
                role="group"
                aria-label="Pilih slide Tren Desember"
                className="inline-flex flex-wrap items-center p-1 rounded-xl bg-white/75 border border-white/80 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setTrenDesMode('summary')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    trenDesMode === 'summary'
                      ? 'bg-[#1E4B6B] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>06A · Summary & Strategi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTrenDesMode('sales_movement')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    trenDesMode === 'sales_movement'
                      ? 'bg-[#D97706] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>06B · Sales WD, WE & Bulanan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTrenDesMode('yoy_2025_2024')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    trenDesMode === 'yoy_2025_2024'
                      ? 'bg-[#0E8A6D] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                  <span>06C · Tren 2025 vs 2024</span>
                </button>
              </div>
            )}
            {activeTab === 'weekly_smt' && (
              <div
                role="group"
                aria-label="Pilih slide Weekly"
                className="inline-flex flex-wrap items-center p-1 rounded-xl bg-white/75 border border-white/80 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setWeeklyMode('smt')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    weeklyMode === 'smt'
                      ? 'bg-[#1E4B6B] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>08A · Weekly SMT</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWeeklyMode('store')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    weeklyMode === 'store'
                      ? 'bg-[#0E8A6D] text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white'
                  }`}
                >
                  <Store className="h-3.5 w-3.5" />
                  <span>08B · Weekly Store</span>
                </button>
              </div>
            )}
            <span className="text-xs font-semibold text-stone-600 tabular-nums">
              Template Resmi Spark 2027 · 1920 × 1080 px
            </span>
          </div>
        </div>

        {/* 16:9 Canvas Output Frame */}
        <div className="relative z-10 w-full aspect-video rounded-2xl overflow-hidden bg-white border border-stone-200/80 shadow-[0_14px_34px_-14px_rgba(15,41,74,0.28)] flex items-center justify-center">
          {activePreviewUrl ? (
            <img
              src={activePreviewUrl}
              alt={`Pratinjau slide ${activeSlideMeta.title}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-white"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-stone-500">
              <Loader2 className="h-6 w-6 animate-spin text-[#1E4B6B]" />
              <span className="text-xs font-medium">Menyiapkan slide 16:9...</span>
            </div>
          )}
        </div>

        {/* Clean 4-Metric Strip Below Preview (hidden on Tab 07 & Tab 08) */}
        {activeTab !== 'cluster_2025_2026' && activeTab !== 'weekly_smt' && (
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-white/55">
            {summaryMetrics.map((m) => (
              <div key={m.label} className="space-y-0.5">
                <div className="text-[11.5px] font-semibold text-stone-600">{m.label}</div>
                <div className="text-base font-extrabold text-[#1D2B45] tabular-nums">{m.value}</div>
                <div className="text-[11.5px] text-stone-600 tabular-nums">{m.note}</div>
              </div>
            ))}
          </div>
        )}

        {/* Interactive Breakdown specifically for Tab 05: Pencapaian SMT by Dept */}
        {activeTab === 'smt_by_dept' && smtByDept && (
          <div className="relative z-10 space-y-5 pt-4 border-t border-white/55">
            {/* 1. Nama yang Sering Muncul */}
            <div className="rounded-2xl bg-white/75 border border-white/80 p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                    Nama yang Paling Sering Muncul — {isSmtBottom ? '5 SMT Terbawah' : '5 SMT Teratas'}
                  </h3>
                  <p className="text-xs text-stone-600">
                    Akumulasi frekuensi kemunculan SMT di kelompok 5 {isSmtBottom ? 'terbawah' : 'teratas'} dari seluruh {smtByDept.totalDepts} departemen aktif ({smtByDept.prevMonthFullLabel}).
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                      <th className="py-2 pr-3 w-10">#</th>
                      <th className="py-2 pr-3">Nama SMT</th>
                      <th className="py-2 px-3 text-right">Frekuensi</th>
                      <th className="py-2 px-3 text-right">% Dept</th>
                      <th className="py-2 px-3 text-right">Rata-Rata % Achv</th>
                      <th className="py-2 pl-3">Daftar Departemen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200/60 text-xs">
                    {activeFrequentList.map((row) => (
                      <tr key={row.nik} className="hover:bg-white/70">
                        <td className="py-2.5 pr-3 font-bold text-stone-500 tabular-nums">
                          {row.rank}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-[#1D2B45] whitespace-nowrap">
                          {row.name}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold tabular-nums whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-md ${
                              isSmtBottom
                                ? row.rank <= 3
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-stone-100 text-stone-700'
                                : row.rank <= 3
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            {row.count} / {row.totalDepts} Dept
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold text-stone-700 tabular-nums whitespace-nowrap">
                          {formatPercentId(row.sharePct)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-bold tabular-nums whitespace-nowrap ${
                            isSmtBottom ? 'text-red-600' : 'text-emerald-700'
                          }`}
                        >
                          {formatPercentId(row.avgAchievementPct)}
                        </td>
                        <td className="py-2.5 pl-3 text-[11px] font-medium text-stone-600">
                          {row.deptCodes.join(', ')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. Rincian 5 SMT Terbawah / Teratas per Departemen */}
            <div className="space-y-3">
              <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                Rincian {isSmtBottom ? '5 SMT Terbawah' : '5 SMT Teratas'} di Tiap Departemen
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {smtByDept.departments.map((dept) => {
                  const rows = isSmtBottom ? dept.bottom5 : dept.top5;
                  return (
                    <div
                      key={dept.deptCode}
                      className="rounded-2xl bg-white/75 border border-white/85 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-200/70">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="px-2 py-0.5 rounded-md bg-[#1E4B6B] text-white text-[11px] font-extrabold shrink-0">
                            {dept.deptCode}
                          </span>
                          <span className="text-xs font-bold text-[#1D2B45] truncate">
                            {dept.deptName}
                          </span>
                        </div>
                        <span
                          className={`text-[11px] font-bold tabular-nums shrink-0 ${
                            dept.deptAchievementPct >= 100 ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {formatPercentId(dept.deptAchievementPct)}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {rows.map((item) => (
                          <div
                            key={`${dept.deptCode}-${item.nik}`}
                            className="flex items-center justify-between gap-2 text-[11.5px]"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="w-4 text-[10.5px] font-bold text-stone-400 tabular-nums shrink-0">
                                {item.rank}.
                              </span>
                              <span className="font-semibold text-stone-800 truncate">
                                {item.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0 tabular-nums">
                              <span className="text-[10.5px] text-stone-500">
                                {formatRupiahCompact(item.salesNet)}
                              </span>
                              <span
                                className={`font-bold w-12 text-right ${
                                  isSmtBottom
                                    ? item.achievementPct < 30
                                      ? 'text-red-600'
                                      : 'text-amber-700'
                                    : item.achievementPct >= 100
                                      ? 'text-emerald-700'
                                      : 'text-[#1E4B6B]'
                                }`}
                              >
                                {formatPercentId(item.achievementPct)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Interactive Breakdown specifically for Tab 06: Tren Desember */}
        {activeTab === 'tren_desember' && trenDes && trenDes.hasData && trenDesMode === 'sales_movement' && (
          <div className="relative z-10 space-y-3 pt-4 border-t border-white/55">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                Rekap Pergerakan Sales Weekdays, Weekend & Keseluruhan Bulanan · {trenDes.periodLabel}
              </h3>
              <p className="text-xs text-stone-600">
                Perbandingan sales Weekdays vs Weekend di tiap minggu (W1–W5) hingga total keseluruhan {trenDes.periodLabel}.
              </p>
            </div>
            <div className="rounded-2xl bg-white/75 border border-white/85 p-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    <th className="py-2 pr-3 whitespace-nowrap">Minggu</th>
                    <th className="py-2 px-3 text-right text-[#1E4B6B] whitespace-nowrap">Weekdays</th>
                    <th className="py-2 px-3 text-right text-[#D97706] whitespace-nowrap">Weekend</th>
                    <th className="py-2 px-3 text-right text-[#1D2B45] whitespace-nowrap">Total Minggu</th>
                    <th className="py-2 pl-3 text-right whitespace-nowrap">Share Bulanan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/60">
                  {trenDes.weeklySales.map((w) => {
                    const wdAmt =
                      typeof w.weekdaysSales === 'number'
                        ? w.weekdaysSales
                        : Math.round(
                            w.salesAmount *
                              (w.weekdaysTransactions + w.weekendTransactions > 0
                                ? w.weekdaysTransactions /
                                  (w.weekdaysTransactions + w.weekendTransactions)
                                : w.week === 5
                                  ? 1
                                  : 5 / 7)
                          );
                    const weAmt =
                      typeof w.weekendSales === 'number'
                        ? w.weekendSales
                        : Math.max(0, w.salesAmount - wdAmt);
                    return (
                      <tr key={w.week} className="hover:bg-white/70">
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <span className="font-bold text-[#1D2B45]">{w.label}</span>{' '}
                          <span className="text-[11px] text-stone-500">({w.rangeLabel})</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#1E4B6B] whitespace-nowrap">
                          {formatRupiahCompact(wdAmt)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-[#C26D0E] whitespace-nowrap">
                          {weAmt > 0 ? formatRupiahCompact(weAmt) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-[#1D2B45] whitespace-nowrap">
                          {formatRupiahCompact(w.salesAmount)}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-bold text-[#0E8A6D] whitespace-nowrap">
                          {formatPercentId(w.sharePct)}
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="border-t-2 border-stone-300/80 bg-white/80 font-extrabold">
                    <td className="py-2.5 pr-3 text-[#1D2B45] whitespace-nowrap">
                      Total {trenDes.periodLabel}
                    </td>
                    <td className="py-2.5 px-3 text-right text-[#1E4B6B] whitespace-nowrap">
                      {formatRupiahCompact(trenDes.weekdaysSales)} ({trenDes.weekdaysDays} hr)
                    </td>
                    <td className="py-2.5 px-3 text-right text-[#C26D0E] whitespace-nowrap">
                      {formatRupiahCompact(trenDes.weekendSales)} ({trenDes.weekendDays} hr)
                    </td>
                    <td className="py-2.5 px-3 text-right text-[#1D2B45] whitespace-nowrap">
                      {formatRupiahCompact(trenDes.totalSales)}
                    </td>
                    <td className="py-2.5 pl-3 text-right text-[#1D2B45] whitespace-nowrap">
                      100,0%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'tren_desember' &&
          trenDes &&
          trenDes.yoyComparison?.hasData &&
          trenDesMode === 'yoy_2025_2024' && (() => {
            const y = trenDes.yoyComparison!;
            const fmtSign = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1).replace('.', ',')}%`;
            return (
              <div className="relative z-10 space-y-5 pt-4 border-t border-white/55">
                {/* 1. Tabel Perbandingan Mingguan W1-W5 */}
                <div className="space-y-2.5">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                      Perbandingan Pergerakan Penjualan Mingguan (Desember 2024 vs 2025)
                    </h3>
                    <p className="text-xs text-stone-600">
                      Seluruh 5 minggu mencatatkan pertumbuhan positif dengan rincian kontribusi Furniture & Aksesoris.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/75 border border-white/85 p-4 overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs tabular-nums">
                      <thead>
                        <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                          <th className="py-2 pr-3 whitespace-nowrap">Minggu</th>
                          <th className="py-2 px-3 text-right whitespace-nowrap">Des 2024</th>
                          <th className="py-2 px-3 text-right text-[#1E4B6B] whitespace-nowrap">Des 2025</th>
                          <th className="py-2 px-3 text-right text-[#0E8A6D] whitespace-nowrap">Growth</th>
                          <th className="py-2 px-3 text-right text-[#1E4B6B] whitespace-nowrap">Furn</th>
                          <th className="py-2 pl-3 text-right text-[#C26D0E] whitespace-nowrap">Aks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/60">
                        {y.weekly.map((w) => (
                          <tr key={w.week} className="hover:bg-white/70">
                            <td className="py-2.5 pr-3 whitespace-nowrap">
                              <span className="font-bold text-[#1D2B45]">{w.label}</span>{' '}
                              <span className="text-[11px] text-stone-500">({w.rangeLabel})</span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold text-stone-600 whitespace-nowrap">
                              {formatRupiahCompact(w.sales2024)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-extrabold text-[#1D2B45] whitespace-nowrap">
                              {formatRupiahCompact(w.sales2025)}
                            </td>
                            <td
                              className={`py-2.5 px-3 text-right font-extrabold whitespace-nowrap ${
                                w.yoyPct >= 0 ? 'text-[#0E8A6D]' : 'text-red-600'
                              }`}
                            >
                              {fmtSign(w.yoyPct)}
                            </td>
                            <td
                              className={`py-2.5 px-3 text-right font-bold whitespace-nowrap ${
                                w.furnitureYoyPct >= 0 ? 'text-[#1E4B6B]' : 'text-red-600'
                              }`}
                            >
                              {fmtSign(w.furnitureYoyPct)}
                            </td>
                            <td
                              className={`py-2.5 pl-3 text-right font-bold whitespace-nowrap ${
                                w.aksesorisYoyPct >= 0 ? 'text-[#C26D0E]' : 'text-red-600'
                              }`}
                            >
                              {fmtSign(w.aksesorisYoyPct)}
                            </td>
                          </tr>
                        ))}
                        <tr className="border-t-2 border-stone-300/80 bg-white/80 font-extrabold">
                          <td className="py-2.5 pr-3 text-[#1D2B45] whitespace-nowrap">Total Desember</td>
                          <td className="py-2.5 px-3 text-right text-stone-700 whitespace-nowrap">
                            {formatRupiahCompact(y.total2024)}
                          </td>
                          <td className="py-2.5 px-3 text-right text-[#1D2B45] whitespace-nowrap">
                            {formatRupiahCompact(y.total2025)}
                          </td>
                          <td className="py-2.5 px-3 text-right text-[#0E8A6D] whitespace-nowrap">
                            {fmtSign(y.yoyPct)}
                          </td>
                          <td className="py-2.5 px-3 text-right text-[#1E4B6B] whitespace-nowrap">
                            {fmtSign(y.furniture.yoyPct)}
                          </td>
                          <td className="py-2.5 pl-3 text-right text-[#C26D0E] whitespace-nowrap">
                            {fmtSign(y.aksesoris.yoyPct)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 2. Top Departemen Meningkat */}
                <div className="rounded-2xl bg-white/75 border border-white/85 p-4 space-y-2.5 overflow-x-auto">
                  <h4 className="text-sm font-bold text-[#1D2B45]">
                    Top Departemen Peningkatan Terbesar (Des 2024 → Des 2025)
                  </h4>
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                        <th className="py-1.5 pr-2 whitespace-nowrap">Departemen</th>
                        <th className="py-1.5 px-2 whitespace-nowrap">Kategori</th>
                        <th className="py-1.5 px-2 text-right whitespace-nowrap">Des 2024</th>
                        <th className="py-1.5 px-2 text-right whitespace-nowrap">Des 2025</th>
                        <th className="py-1.5 pl-2 text-right text-[#0E8A6D] whitespace-nowrap">Kenaikan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/60">
                      {y.topGrowingDepts.map((d) => (
                        <tr key={d.deptCode} className="hover:bg-white/70">
                          <td className="py-2 pr-2 font-bold text-[#1D2B45] whitespace-nowrap">
                            {d.deptCode} · {d.deptName}
                          </td>
                          <td className="py-2 px-2 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold ${
                                d.category === 'FURNITURE'
                                  ? 'bg-blue-100 text-[#1E4B6B]'
                                  : 'bg-amber-100 text-[#B45309]'
                              }`}
                            >
                              {d.category === 'FURNITURE' ? 'Furniture' : 'Aksesoris'}
                            </span>
                          </td>
                          <td className="py-2 px-2 text-right text-stone-600 whitespace-nowrap">
                            {formatRupiahCompact(d.sales2024)}
                          </td>
                          <td className="py-2 px-2 text-right font-bold text-[#1D2B45] whitespace-nowrap">
                            {formatRupiahCompact(d.sales2025)}
                          </td>
                          <td className="py-2 pl-2 text-right font-extrabold text-[#0E8A6D] whitespace-nowrap">
                            +{formatRupiahCompact(d.diffAmount)}{' '}
                            {d.yoyPct !== null ? `(${fmtSign(d.yoyPct)})` : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

        {activeTab === 'tren_desember' && trenDes && trenDes.hasData && trenDesMode === 'summary' && (
          <div className="relative z-10 space-y-3 pt-4 border-t border-white/55">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                Summary Masing-Masing Point Card · {trenDes.periodLabel}
              </h3>
              <p className="text-xs text-stone-600">
                Ringkasan eksekutif dari ke-5 card Tren {trenDes.periodLabel} sebagai acuan penyusunan strategi Desember 2026.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {trenDes.cardSummaries.map((cs, idx) => (
                <div
                  key={cs.id}
                  className={`rounded-2xl bg-white/75 border border-white/85 p-4 space-y-1.5 ${
                    idx === trenDes.cardSummaries.length - 1 ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wide text-[#1E4B6B]">
                      {cs.title}
                    </span>
                    <span className="text-xs font-bold text-[#1D2B45] tabular-nums">
                      {cs.headline}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-stone-700">{cs.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Breakdown specifically for Tab 08B: Weekly Store (Des 2026 vs Des 2025) */}
        {activeTab === 'weekly_smt' && weeklyMode === 'store' && weeklyStore && weeklyStore.hasData && (() => {
          const filteredDepts =
            weeklyStoreDeptFilter === 'growing'
              ? weeklyStore.growingDepts
              : weeklyStoreDeptFilter === 'declining'
                ? weeklyStore.decliningDepts
                : weeklyStore.departments;

          return (
            <div className="relative z-10 space-y-5 pt-4 border-t border-white/55">
              {/* 1. Store & Weekend vs Weekdays Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white/80 border border-white/85 p-4 space-y-1">
                  <div className="text-[11.5px] font-semibold text-stone-600">
                    Store Nett · {weeklyStore.dateRangeLabel} 2026
                  </div>
                  <div className="text-lg font-extrabold text-[#1D2B45] tabular-nums">
                    {formatRupiahCompact(weeklyStore.storeSales2026)}
                  </div>
                  <div className="text-[11.5px] font-bold tabular-nums">
                    <span className={weeklyStore.storeGrowthPct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'}>
                      {fmtSignedPct1(weeklyStore.storeGrowthPct)}
                    </span>
                    <span className="text-stone-500 font-medium">
                      {' '}· vs Des 2025 {formatRupiahCompact(weeklyStore.storeSales2025)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-white/85 p-4 space-y-1">
                  <div className="text-[11.5px] font-semibold text-stone-600">
                    Weekdays (Sen–Jum · {weeklyStore.weekdays.days2026} hr)
                  </div>
                  <div className="text-lg font-extrabold text-[#1E4B6B] tabular-nums">
                    {formatRupiahCompact(weeklyStore.weekdays.avgPerDay2026)}/hr
                  </div>
                  <div className="text-[11.5px] font-bold tabular-nums">
                    <span className={weeklyStore.weekdays.avgGrowthPct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'}>
                      Avg {fmtSignedPct1(weeklyStore.weekdays.avgGrowthPct)}
                    </span>
                    <span className="text-stone-500 font-medium">
                      {' '}· Share {formatPercentId(weeklyStore.weekdays.share2025Pct)} → {formatPercentId(weeklyStore.weekdays.share2026Pct)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-white/85 p-4 space-y-1">
                  <div className="text-[11.5px] font-semibold text-stone-600">
                    Weekend (Sab–Min · {weeklyStore.weekend.days2026} hr)
                  </div>
                  <div className="text-lg font-extrabold text-[#B45309] tabular-nums">
                    {formatRupiahCompact(weeklyStore.weekend.avgPerDay2026)}/hr
                  </div>
                  <div className="text-[11.5px] font-bold tabular-nums">
                    <span className={weeklyStore.weekend.avgGrowthPct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'}>
                      Avg {fmtSignedPct1(weeklyStore.weekend.avgGrowthPct)}
                    </span>
                    <span className="text-stone-500 font-medium">
                      {' '}· Share {formatPercentId(weeklyStore.weekend.share2025Pct)} → {formatPercentId(weeklyStore.weekend.share2026Pct)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/80 border border-white/85 p-4 space-y-1">
                  <div className="text-[11.5px] font-semibold text-stone-600">
                    Departemen ({weeklyStore.totalDepts} Aktif)
                  </div>
                  <div className="text-lg font-extrabold tabular-nums">
                    <span className="text-[#0E8A6D]">{weeklyStore.growingCount} Bertumbuh</span>
                    <span className="text-stone-400 mx-1.5">·</span>
                    <span className="text-[#DC2626]">{weeklyStore.decliningCount} Turun</span>
                  </div>
                  <div className="text-[11.5px] text-stone-600 tabular-nums truncate">
                    Furniture {formatPercentId(weeklyStore.furnitureShare2026Pct)} · Aksesoris {formatPercentId(weeklyStore.aksesorisShare2026Pct)}
                  </div>
                </div>
              </div>

              {/* 2. Pergerakan Weekend vs Weekdays (Des 2026 vs Des 2025) */}
              <div className="rounded-2xl bg-white/80 border border-white/85 p-4 sm:p-5 space-y-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                    Pergerakan Perbandingan Sales Weekend & Weekdays ({weeklyStore.dateRangeLabel})
                  </h3>
                  <p className="text-xs text-stone-600">
                    Perbandingan periode tanggal setara ({weeklyStore.dateRangeLabel} 2026 vs 2025) beserta acuan penuh Desember 2025 (Nett ex-PPN).
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                        <th className="py-2 pr-3">Kelompok Hari</th>
                        <th className="py-2 px-2.5 text-right">Des 2025 ({weeklyStore.dateRangeLabel})</th>
                        <th className="py-2 px-2.5 text-right">Des 2026 ({weeklyStore.dateRangeLabel})</th>
                        <th className="py-2 px-2.5 text-right">Avg/Hari 2025</th>
                        <th className="py-2 px-2.5 text-right">Avg/Hari 2026</th>
                        <th className="py-2 px-2.5 text-right">Growth Avg</th>
                        <th className="py-2 pl-2.5 text-right">Acuan Full Des 2025</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/60 text-xs tabular-nums">
                      {[
                        { label: 'Weekdays (Sen–Jum)', row: weeklyStore.weekdays },
                        { label: 'Weekend (Sab–Min)', row: weeklyStore.weekend },
                      ].map(({ label, row }) => (
                        <tr key={label} className="hover:bg-white/70">
                          <td className="py-2.5 pr-3 font-bold text-[#1D2B45] whitespace-nowrap">
                            {label}
                          </td>
                          <td className="py-2.5 px-2.5 text-right text-stone-700 whitespace-nowrap">
                            {formatRupiahCompact(row.total2025)} ({row.days2025} hr · {formatPercentId(row.share2025Pct)})
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-bold text-[#1D2B45] whitespace-nowrap">
                            {formatRupiahCompact(row.total2026)} ({row.days2026} hr · {formatPercentId(row.share2026Pct)})
                          </td>
                          <td className="py-2.5 px-2.5 text-right text-stone-700 whitespace-nowrap">
                            {formatRupiahCompact(row.avgPerDay2025)}
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-bold text-[#1D2B45] whitespace-nowrap">
                            {formatRupiahCompact(row.avgPerDay2026)}
                          </td>
                          <td
                            className={`py-2.5 px-2.5 text-right font-extrabold whitespace-nowrap ${
                              row.avgGrowthPct >= 0 ? 'text-[#0E8A6D]' : 'text-[#DC2626]'
                            }`}
                          >
                            {fmtSignedPct1(row.avgGrowthPct)}
                          </td>
                          <td className="py-2.5 pl-2.5 text-right text-stone-600 whitespace-nowrap">
                            {formatRupiahCompact(row.fullDes2025AvgPerDay)}/hr ({formatPercentId(row.fullDes2025SharePct)})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. Apa yang Menonjol di Desember 2026 dibanding Desember 2025 */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                    Apa yang Menonjol di Desember 2026 dibanding Desember 2025
                  </h3>
                  <p className="text-xs text-stone-600">
                    Sorotan utama pergerakan kategori, pola hari, produk pendorong terbesar, dan fokus pemulihan.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {weeklyStore.highlights.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white/80 border border-white/85 p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#1D2B45]">{item.title}</span>
                        <span
                          className={`text-xs font-extrabold tabular-nums ${
                            item.category === 'positif'
                              ? 'text-[#0E8A6D]'
                              : item.category === 'perhatian'
                                ? 'text-[#DC2626]'
                                : item.category === 'produk'
                                  ? 'text-[#B45309]'
                                  : 'text-[#1E4B6B]'
                          }`}
                        >
                          {item.metric}
                        </span>
                      </div>
                      <p className="text-[12.5px] leading-relaxed text-stone-700">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Departemen Bertumbuh vs Tidak Bertumbuh */}
              <div className="rounded-2xl bg-white/80 border border-white/85 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#1D2B45]">
                      Perbandingan Departemen: Desember 2026 vs Desember 2025
                    </h3>
                    <p className="text-xs text-stone-600">
                      Pemetaan kode konsep 2025 → 2026 mengikuti tabel resmi Migrasi & Luasan (Nett ex-PPN).
                    </p>
                  </div>

                  <div
                    role="group"
                    aria-label="Filter status pertumbuhan departemen"
                    className="inline-flex items-center p-1 rounded-xl bg-stone-100/90 border border-stone-200/80"
                  >
                    {(
                      [
                        { id: 'all', label: `Semua (${weeklyStore.totalDepts})` },
                        { id: 'growing', label: `Bertumbuh (${weeklyStore.growingCount})` },
                        { id: 'declining', label: `Tidak Bertumbuh (${weeklyStore.decliningCount})` },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWeeklyStoreDeptFilter(opt.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                          weeklyStoreDeptFilter === opt.id
                            ? opt.id === 'growing'
                              ? 'bg-[#0E8A6D] text-white'
                              : opt.id === 'declining'
                                ? 'bg-[#DC2626] text-white'
                                : 'bg-[#1E4B6B] text-white'
                            : 'text-stone-700 hover:bg-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-200/80 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                        <th className="py-2 pr-3">Departemen (2026 ← 2025)</th>
                        <th className="py-2 px-2.5 text-right">Des 2025</th>
                        <th className="py-2 px-2.5 text-right">Des 2026</th>
                        <th className="py-2 px-2.5 text-right">Selisih</th>
                        <th className="py-2 px-2.5 text-right">Growth %</th>
                        <th className="py-2 pl-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200/60 text-xs tabular-nums">
                      {filteredDepts.map((d) => (
                        <tr
                          key={d.deptCode}
                          className={d.isGrowing ? 'bg-emerald-50/45 hover:bg-emerald-50/80' : 'hover:bg-white/70'}
                        >
                          <td className="py-2 pr-3 font-bold text-[#1D2B45] whitespace-nowrap">
                            <span>{d.deptCode}</span>
                            <span className="text-stone-400 mx-1">·</span>
                            <span>{d.deptName}</span>
                            {d.oldCodeLabel && d.oldCodeLabel !== d.deptCode && (
                              <span className="text-[11px] font-medium text-stone-500 ml-1">
                                ({d.oldCodeLabel})
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-2.5 text-right text-stone-600 whitespace-nowrap">
                            {formatRupiahCompact(d.sales2025)}
                          </td>
                          <td className="py-2 px-2.5 text-right font-bold text-[#1D2B45] whitespace-nowrap">
                            {formatRupiahCompact(d.sales2026)}
                          </td>
                          <td
                            className={`py-2 px-2.5 text-right font-bold whitespace-nowrap ${
                              d.isGrowing ? 'text-[#0E8A6D]' : 'text-[#DC2626]'
                            }`}
                          >
                            {d.diffRp > 0 ? '+' : ''}
                            {formatRupiahCompact(d.diffRp)}
                          </td>
                          <td
                            className={`py-2 px-2.5 text-right font-extrabold whitespace-nowrap ${
                              d.isGrowing ? 'text-[#0E8A6D]' : 'text-[#DC2626]'
                            }`}
                          >
                            {fmtSignedPct1(d.growthPct)}
                          </td>
                          <td
                            className={`py-2 pl-2.5 text-right font-bold whitespace-nowrap ${
                              d.isGrowing ? 'text-[#0E8A6D]' : 'text-[#DC2626]'
                            }`}
                          >
                            {d.isGrowing ? 'Bertumbuh' : 'Tidak Bertumbuh'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Scannable Insight & Review Prose */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t border-white/55">
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#1D2B45]">
              {activeTab === 'cluster_2025_2026'
                ? 'Kesimpulan Departemen 2025 vs 2026'
                : activeTab === 'weekly_smt'
                  ? weeklyMode === 'store'
                    ? 'Ringkasan Weekly Store (Des 2026 vs Des 2025)'
                    : 'Ringkasan Weekly SMT'
                  : activeTab === 'tren_desember'
                    ? trenDesMode === 'yoy_2025_2024'
                      ? 'Kesimpulan Tren Desember 2025 vs 2024'
                      : 'Insight Kunci Desember 2025 → 2026'
                    : 'Ringkasan Insight'}
            </h3>
            <ol className="space-y-2 text-[13px] leading-relaxed text-stone-800 list-decimal pl-5">
              {currentInsights.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </div>
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#0E8A6D]">
              {activeTab === 'cluster_2025_2026'
                ? 'Strategi & Tindak Lanjut Cluster'
                : activeTab === 'weekly_smt'
                  ? weeklyMode === 'store'
                    ? 'Tindak Lanjut Weekly Store'
                    : 'Tindak Lanjut Mingguan SMT'
                  : activeTab === 'tren_desember'
                    ? trenDesMode === 'yoy_2025_2024'
                      ? 'Insight & Fokus Strategi Tindak Lanjut'
                      : 'Strategi yang Harus Dilakukan (Desember 2026)'
                    : 'Review & Action Plan'}
            </h3>
            <ol className="space-y-2 text-[13px] leading-relaxed text-stone-800 list-decimal pl-5">
              {currentReviews.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
