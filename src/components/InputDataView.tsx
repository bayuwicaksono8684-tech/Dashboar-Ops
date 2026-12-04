import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  Plus,
  Search,
  AlertCircle,
} from 'lucide-react';
import type {
  DashboardPayload,
  DepartmentTarget,
  DeadstockItem,
  SaleTransaction,
} from '../types/dashboard';
import {
  formatNumberId,
  formatPercentId,
  formatRupiahCompact,
} from '../lib/sheetsApi';
import { getAccessToken } from '../lib/firebaseAuth';
import { ConfirmSyncModal } from './ConfirmSyncModal';

export type InputTab = 'sale' | 'target' | 'deadstock' | 'category';

interface InputDataViewProps {
  initialTab?: InputTab;
  dashboardData: DashboardPayload | null;
  selectedDept: string;
  selectedPeriode: string;
  isGoogleConnected: boolean;
  onGoogleLogin: () => void;
  onBackToDashboard: () => void;
  onDataMutated: (targetDept?: string, targetMonth?: number) => void;
}

interface PendingConfirmAction {
  title: string;
  sheetTab: string;
  summaryItems: Array<{ label: string; value: string }>;
  execute: () => Promise<{ ok: boolean; message?: string; error?: string }>;
}

export function InputDataView({
  initialTab = 'sale',
  dashboardData,
  selectedDept,
  selectedPeriode,
  isGoogleConnected,
  onGoogleLogin,
  onBackToDashboard,
  onDataMutated,
}: InputDataViewProps) {
  const [activeTab, setActiveTab] = useState<InputTab>(initialTab);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<PendingConfirmAction | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- SALE FORM STATE ---
  const defaultDept = selectedDept && selectedDept !== 'ALL' ? selectedDept : 'BA';
  const defaultMonthNum =
    selectedPeriode && selectedPeriode !== 'YTD' ? parseInt(selectedPeriode, 10) || 10 : 10;
  const [saleDept, setSaleDept] = useState(defaultDept);
  const [saleKaryawan, setSaleKaryawan] = useState('');
  const [saleArticleQuery, setSaleArticleQuery] = useState('');
  const [saleArticleCode, setSaleArticleCode] = useState('');
  const [saleArticleName, setSaleArticleName] = useState('');
  const [saleQty, setSaleQty] = useState('1');
  const [saleAmount, setSaleAmount] = useState('');
  const [saleDate, setSaleDate] = useState(
    `2026-${String(defaultMonthNum).padStart(2, '0')}-16`
  );
  const [saleCardId, setSaleCardId] = useState('0');
  const [recentSales, setRecentSales] = useState<SaleTransaction[]>([]);

  // --- TARGET FORM STATE ---
  const [targetsList, setTargetsList] = useState<DepartmentTarget[]>([]);
  const [targetDept, setTargetDept] = useState(defaultDept);
  const [targetMonth, setTargetMonth] = useState(String(defaultMonthNum));
  const [targetValue, setTargetValue] = useState('');
  const [targetAreaSqm, setTargetAreaSqm] = useState('');
  const [targetCategory, setTargetCategory] = useState('FURNITURE');

  // --- DEADSTOCK FORM STATE ---
  const [dsDept, setDsDept] = useState(defaultDept);
  const [dsSearch, setDsSearch] = useState('');
  const [dsItems, setDsItems] = useState<DeadstockItem[]>([]);
  const [dsArticle, setDsArticle] = useState('');
  const [dsDescription, setDsDescription] = useState('');
  const [dsSeries, setDsSeries] = useState('');
  const [dsStockQty, setDsStockQty] = useState('1');
  const [ds3, setDs3] = useState<'Y' | 'N'>('Y');
  const [ds6, setDs6] = useState<'Y' | 'N'>('N');
  const [ds12, setDs12] = useState<'Y' | 'N'>('N');
  const [dsImageUrl, setDsImageUrl] = useState('');

  // --- CATEGORY CMH FORM STATE ---
  const [catArticle, setCatArticle] = useState('');
  const [catDescription, setCatDescription] = useState('');
  const [catBrand, setCatBrand] = useState('CHEERS');
  const [catCmh, setCatCmh] = useState('Medium');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Fetch recent sales & targets when tab opens
  useEffect(() => {
    fetch(`/api/transactions?dept=${encodeURIComponent(saleDept)}&limit=12`)
      .then((r) => r.json())
      .then((d) => setRecentSales(d.items || []))
      .catch(() => {});
  }, [saleDept, feedback]);

  useEffect(() => {
    fetch('/api/targets')
      .then((r) => r.json())
      .then((d) => {
        const list: DepartmentTarget[] = d.targets || [];
        setTargetsList(list);
      })
      .catch(() => {});
  }, [feedback]);

  useEffect(() => {
    const t = targetsList.find((x) => x.deptCode === targetDept);
    if (t) {
      const m = parseInt(targetMonth, 10) || 10;
      setTargetValue(String(t.monthly[m]?.target || 0));
      setTargetAreaSqm(String(t.areaSqm || 0));
      setTargetCategory(t.category || 'FURNITURE');
    }
  }, [targetsList, targetDept, targetMonth]);

  useEffect(() => {
    fetch(`/api/deadstock?dept=${encodeURIComponent(dsDept)}&search=${encodeURIComponent(dsSearch)}`)
      .then((r) => r.json())
      .then((d) => setDsItems(d.items || []))
      .catch(() => {});
  }, [dsDept, dsSearch, feedback]);

  const filteredArticles = useMemo(() => {
    const list = dashboardData?.meta.articles || [];
    const q = saleArticleQuery.trim().toLowerCase();
    if (!q) return list.filter((a) => a.dept === saleDept).slice(0, 8);
    return list
      .filter(
        (a) =>
          a.code.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [dashboardData?.meta.articles, saleArticleQuery, saleDept]);

  const numericAmount = Number(saleAmount.replace(/\D/g, '')) || 0;
  const estimatedNetSales = numericAmount / 1.11;

  const authHeaders = (): Record<string, string> => {
    const token = getAccessToken();
    const h: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
  };

  const handleConfirmExecute = async () => {
    if (!confirmModal) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await confirmModal.execute();
      if (res.ok) {
        setFeedback({
          type: 'success',
          text: res.message || 'Data berhasil disimpan dan tersinkronisasi.',
        });
        setConfirmModal(null);
      } else {
        setFeedback({
          type: 'error',
          text: res.error || 'Gagal menyimpan data.',
        });
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan data.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saleKaryawan.trim() || !saleArticleName.trim() || numericAmount <= 0) {
      setFeedback({
        type: 'error',
        text: 'Mohon lengkapi nama karyawan, nama produk, dan nominal penjualan.',
      });
      return;
    }

    setConfirmModal({
      title: 'Konfirmasi Input Transaksi Sales',
      sheetTab: 'DETAIL SALES',
      summaryItems: [
        { label: 'Departemen', value: saleDept },
        { label: 'Karyawan', value: saleKaryawan },
        {
          label: 'Produk',
          value: saleArticleCode ? `${saleArticleCode} - ${saleArticleName}` : saleArticleName,
        },
        { label: 'Qty & Tanggal', value: `${saleQty} pcs · ${saleDate}` },
        { label: 'Nominal Gross', value: `Rp ${formatNumberId(numericAmount)}` },
        { label: 'Estimasi Net (/1,11)', value: `Rp ${formatNumberId(estimatedNetSales)}` },
      ],
      execute: async () => {
        const res = await fetch('/api/input/sale', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            dept: saleDept,
            karyawan: saleKaryawan,
            articleCode: saleArticleCode,
            articleName: saleArticleName,
            quantity: Number(saleQty) || 1,
            amount: numericAmount,
            date: saleDate,
            cardId: saleCardId,
          }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error };
        const monthNum = new Date(`${saleDate}T00:00:00`).getMonth() + 1;
        setSaleAmount('');
        onDataMutated(saleDept, monthNum);
        return { ok: true, message: data.message };
      },
    });
  };

  const submitTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const tVal = Number(targetValue.replace(/\D/g, '')) || 0;
    const areaVal = Number(targetAreaSqm.replace(',', '.')) || 0;

    setConfirmModal({
      title: 'Konfirmasi Pembaruan Target',
      sheetTab: 'TARGET 2026',
      summaryItems: [
        { label: 'Departemen', value: targetDept },
        { label: 'Bulan', value: `Bulan ${targetMonth} (2026)` },
        { label: 'Target Bulanan', value: `Rp ${formatNumberId(tVal)}` },
        { label: 'Luasan Area', value: `${areaVal} m²` },
        { label: 'Kategori', value: targetCategory },
      ],
      execute: async () => {
        const res = await fetch('/api/input/target', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            deptCode: targetDept,
            month: Number(targetMonth),
            target: tVal,
            areaSqm: areaVal,
            category: targetCategory,
          }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error };
        onDataMutated(targetDept, Number(targetMonth));
        return { ok: true, message: data.message };
      },
    });
  };

  const submitDeadstock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dsArticle.trim() || !dsDescription.trim()) {
      setFeedback({
        type: 'error',
        text: 'Kode Article dan Deskripsi Produk wajib diisi.',
      });
      return;
    }

    setConfirmModal({
      title: 'Konfirmasi Update Deadstock',
      sheetTab: 'DEADSTOCK UPDATE',
      summaryItems: [
        { label: 'Departemen', value: dsDept },
        { label: 'Article', value: `${dsArticle} · ${dsDescription}` },
        { label: 'Stok', value: `${dsStockQty} pcs` },
        { label: 'Status DS (3 / 6 / 12)', value: `${ds3} / ${ds6} / ${ds12}` },
      ],
      execute: async () => {
        const res = await fetch('/api/input/deadstock', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            deptCode: dsDept,
            article: dsArticle,
            description: dsDescription,
            series: dsSeries,
            stockQty: Number(dsStockQty) || 0,
            ds3,
            ds6,
            ds12,
            imageUrl: dsImageUrl,
          }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error };
        onDataMutated(dsDept);
        return { ok: true, message: data.message };
      },
    });
  };

  const submitCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catArticle.trim() || !catDescription.trim()) {
      setFeedback({
        type: 'error',
        text: 'Kode Article dan Deskripsi wajib diisi.',
      });
      return;
    }

    setConfirmModal({
      title: 'Konfirmasi Kategori CMH',
      sheetTab: 'KATEGORI SOFA N CHAIR',
      summaryItems: [
        { label: 'Article', value: catArticle },
        { label: 'Deskripsi', value: catDescription },
        { label: 'Brand / Kategori', value: catBrand },
        { label: 'CMH', value: catCmh },
      ],
      execute: async () => {
        const res = await fetch('/api/input/category', {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            article: catArticle,
            description: catDescription,
            brandCategory: catBrand,
            cmh: catCmh,
          }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error };
        onDataMutated('BA');
        return { ok: true, message: data.message };
      },
    });
  };

  const handleSyncPending = async () => {
    const token = getAccessToken();
    if (!token) {
      onGoogleLogin();
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/sync-pending', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({
          type: 'success',
          text: `${data.syncedCount} entri tertunda berhasil disinkronkan ke Google Sheets.`,
        });
        onDataMutated();
      } else {
        setFeedback({ type: 'error', text: data.error || 'Gagal menyinkronkan data tertunda.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const departments = (dashboardData?.meta.departments || []).filter((d) => d.code !== 'ALL');
  const pendingCount = dashboardData?.meta.pendingLocalCount || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="Kembali ke Dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Input &amp; Kelola Data
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Setiap perubahan otomatis memperbarui dashboard secara real-time.
            </p>
          </div>
        </div>

        {pendingCount > 0 && (
          <button
            type="button"
            onClick={handleSyncPending}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <CloudUpload className="h-4 w-4" />
            <span>
              {isGoogleConnected
                ? `Kirim ${pendingCount} Data Tertunda ke Sheets`
                : `Masuk Google untuk Sinkron (${pendingCount})`}
            </span>
          </button>
        )}
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white/80 rounded-2xl border border-slate-200/80 w-fit">
        {(
          [
            { id: 'sale', label: 'Transaksi Sales' },
            { id: 'target', label: 'Target & SQM' },
            { id: 'deadstock', label: 'Deadstock SKU' },
            { id: 'category', label: 'Kategori CMH' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setFeedback(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#24577C] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: INPUT TRANSAKSI SALES */}
      {activeTab === 'sale' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={submitSale}
            className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/60 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">
              Tambah Penjualan Baru (DETAIL SALES)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Departemen
                </label>
                <select
                  value={saleDept}
                  onChange={(e) => setSaleDept(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium bg-white focus:outline-none focus:border-[#24577C]"
                >
                  {departments.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tanggal Transaksi
                </label>
                <input
                  type="date"
                  value={saleDate}
                  onChange={(e) => setSaleDate(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium tabular-nums focus:outline-none focus:border-[#24577C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Karyawan / Sales
              </label>
              <input
                type="text"
                list="karyawan-options"
                value={saleKaryawan}
                onChange={(e) => setSaleKaryawan(e.target.value)}
                placeholder="Pilih atau ketik nama sales (mis. 165823 - RESY ANGRAINI)"
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#24577C]"
              />
              <datalist id="karyawan-options">
                {(dashboardData?.meta.employees || []).map((emp) => (
                  <option key={emp} value={emp} />
                ))}
              </datalist>
            </div>

            {/* Quick Product Picker */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600">
                Cari Produk dari Katalog (Opsional)
              </label>
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={saleArticleQuery}
                  onChange={(e) => setSaleArticleQuery(e.target.value)}
                  placeholder="Cari kode atau nama sofa / produk..."
                  className="w-full h-11 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:border-[#24577C]"
                />
              </div>
              {filteredArticles.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {filteredArticles.slice(0, 5).map((art) => (
                    <button
                      key={art.code}
                      type="button"
                      onClick={() => {
                        setSaleArticleCode(art.code);
                        setSaleArticleName(art.name);
                        if (art.dept) setSaleDept(art.dept);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#24577C]/10 hover:text-[#24577C] text-xs font-medium text-slate-700 transition-colors truncate max-w-[220px]"
                    >
                      {art.code} · {art.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Kode Article
                </label>
                <input
                  type="text"
                  value={saleArticleCode}
                  onChange={(e) => setSaleArticleCode(e.target.value)}
                  placeholder="10560291"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 font-mono text-sm focus:outline-none focus:border-[#24577C]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nama Produk
                </label>
                <input
                  type="text"
                  value={saleArticleName}
                  onChange={(e) => setSaleArticleName(e.target.value)}
                  placeholder="CLOUD SLEEPER SOFA CREAM"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm uppercase focus:outline-none focus:border-[#24577C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Qty
                </label>
                <input
                  type="number"
                  min={1}
                  value={saleQty}
                  onChange={(e) => setSaleQty(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#24577C]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Nominal Penjualan Gross (Rp)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={saleAmount}
                  onChange={(e) => setSaleAmount(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="12500000"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-bold tabular-nums focus:outline-none focus:border-[#24577C]"
                />
              </div>
            </div>

            {/* Quick Nominal Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">Tambah cepat:</span>
              {[1_000_000, 5_000_000, 10_000_000, 25_000_000].map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() => setSaleAmount(String(numericAmount + inc))}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 tabular-nums"
                >
                  +{formatRupiahCompact(inc)}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500">Gross: </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  Rp {formatNumberId(numericAmount)}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Net Sales (/1,11): </span>
                <span className="font-bold text-[#1e4b7a] tabular-nums">
                  Rp {formatNumberId(estimatedNetSales)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <input
                type="text"
                value={saleCardId}
                onChange={(e) => setSaleCardId(e.target.value)}
                placeholder="Member Card ID (opsional)"
                className="w-40 h-11 px-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#1e4b7a]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1e4b7a] hover:bg-[#163a60] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Simpan Transaksi</span>
              </button>
            </div>
          </form>

          {/* Recent Transactions Live Preview */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/60 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                Transaksi Terbaru · Dept {saleDept}
              </h2>
              <span className="text-xs text-slate-500">Live sinkronisasi</span>
            </div>

            <div className="overflow-x-auto custom-scrollbar max-h-[520px]">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#1e4b7a] text-white">
                    <th className="py-2 px-2.5 text-center font-bold rounded-tl-lg">Tgl</th>
                    <th className="py-2 px-2.5 text-center font-bold">Produk &amp; Sales</th>
                    <th className="py-2 px-2.5 text-center font-bold rounded-tr-lg">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {recentSales.map((s) => (
                    <tr key={s.id} className={s.isLocal ? 'bg-amber-50/60' : 'hover:bg-slate-50'}>
                      <td className="py-2.5 px-2.5 tabular-nums text-slate-600 whitespace-nowrap align-top">
                        {s.transdate}
                      </td>
                      <td className="py-2.5 px-2.5 min-w-0">
                        <div className="font-semibold text-slate-900 truncate max-w-[240px]">
                          {s.article}
                        </div>
                        <div className="text-xs text-slate-500 truncate max-w-[240px]">
                          {s.karyawan} · {s.quantity} pcs
                          {s.isLocal && (
                            <span className="ml-1.5 text-amber-700 font-semibold">
                              · {s.syncedToSheet ? 'Tersinkron ke Sheets' : 'Lokal'}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap align-top">
                        Rp {formatNumberId(s.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TARGET & LUASAN AREA */}
      {activeTab === 'target' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={submitTarget}
            className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/60 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">
              Update Target &amp; Luasan Area (TARGET 2026)
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Departemen
                </label>
                <select
                  value={targetDept}
                  onChange={(e) => setTargetDept(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Bulan Target
                </label>
                <select
                  value={targetMonth}
                  onChange={(e) => setTargetMonth(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-medium bg-white"
                >
                  {(dashboardData?.meta.periods || [])
                    .filter((p) => p.value !== 'YTD')
                    .map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Target Penjualan Bulanan (Rp)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value.replace(/[^\d]/g, ''))}
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-bold tabular-nums"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Luasan Area (m² / SQM)
                </label>
                <input
                  type="text"
                  value={targetAreaSqm}
                  onChange={(e) => setTargetAreaSqm(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Kategori
                </label>
                <select
                  value={targetCategory}
                  onChange={(e) => setTargetCategory(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="FURNITURE">FURNITURE</option>
                  <option value="AKSESORIS">AKSESORIS</option>
                  <option value="ELEKTRONIK">ELEKTRONIK</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#1e4b7a] hover:bg-[#163a60] text-white text-sm font-semibold transition-colors"
            >
              Simpan Pembaruan Target
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/60 space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">
              Ringkasan Target Bulan {targetMonth} · Semua Departemen
            </h2>
            <div className="overflow-x-auto max-h-[440px] custom-scrollbar">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#1e4b7a] text-white">
                    <th className="py-2 px-3 text-center font-bold rounded-tl-lg">Dept</th>
                    <th className="py-2 px-3 text-center font-bold">Area m²</th>
                    <th className="py-2 px-3 text-center font-bold">Target</th>
                    <th className="py-2 px-3 text-center font-bold rounded-tr-lg">YTD Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {targetsList.map((t) => {
                    const m = parseInt(targetMonth, 10) || 10;
                    const isSelected = t.deptCode === targetDept;
                    return (
                      <tr
                        key={t.deptCode}
                        onClick={() => setTargetDept(t.deptCode)}
                        className={`cursor-pointer ${
                          isSelected ? 'bg-amber-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2 px-3 font-semibold text-slate-900">
                          {t.deptCode} · {t.deptName}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums text-slate-600">
                          {t.areaSqm || '—'}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums font-bold text-slate-900">
                          {formatRupiahCompact(t.monthly[m]?.target || 0, 'jt')}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums text-slate-700">
                          {formatRupiahCompact(t.ytdTarget, 'jt')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: UPDATE DEADSTOCK */}
      {activeTab === 'deadstock' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={submitDeadstock}
            className="lg:col-span-5 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/60 space-y-4"
          >
            <h2 className="text-lg font-extrabold text-slate-900">
              Tambah / Update Deadstock SKU
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Departemen
                </label>
                <select
                  value={dsDept}
                  onChange={(e) => setDsDept(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Kode Article
                </label>
                <input
                  type="text"
                  value={dsArticle}
                  onChange={(e) => setDsArticle(e.target.value)}
                  placeholder="10551095"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Deskripsi Produk
              </label>
              <input
                type="text"
                value={dsDescription}
                onChange={(e) => setDsDescription(e.target.value)}
                placeholder="OAKLAND RELAX SOFA PVC..."
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm uppercase"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Stock Qty (pcs)
                </label>
                <input
                  type="number"
                  min={0}
                  value={dsStockQty}
                  onChange={(e) => setDsStockQty(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Series
                </label>
                <input
                  type="text"
                  value={dsSeries}
                  onChange={(e) => setDsSeries(e.target.value)}
                  placeholder="ALDEN / OAKLAND"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { label: 'DS 3 BLN', val: ds3, set: setDs3 },
                  { label: 'DS 6 BLN', val: ds6, set: setDs6 },
                  { label: 'DS 12 BLN', val: ds12, set: setDs12 },
                ] as const
              ).map((f) => (
                <div key={f.label}>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {f.label}
                  </label>
                  <select
                    value={f.val}
                    onChange={(e) => f.set(e.target.value as 'Y' | 'N')}
                    className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                  >
                    <option value="Y">Y (Ya)</option>
                    <option value="N">N (Tidak)</option>
                  </select>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                URL Gambar Produk (Opsional)
              </label>
              <input
                type="url"
                value={dsImageUrl}
                onChange={(e) => setDsImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#1e4b7a] hover:bg-[#163a60] text-white text-sm font-semibold transition-colors"
            >
              Simpan Status Deadstock
            </button>
          </form>

          <div className="lg:col-span-7 bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/60 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-slate-900">
                Daftar SKU Deadstock · Dept {dsDept}
              </h2>
              <input
                type="text"
                value={dsSearch}
                onChange={(e) => setDsSearch(e.target.value)}
                placeholder="Cari SKU..."
                className="h-9 px-3 rounded-xl border border-slate-200 text-xs w-48"
              />
            </div>

            <div className="max-h-[460px] overflow-y-auto custom-scrollbar divide-y divide-slate-200/70">
              {dsItems.map((item) => (
                <button
                  key={`${item.deptCode}-${item.article}`}
                  type="button"
                  onClick={() => {
                    setDsArticle(item.article);
                    setDsDescription(item.description);
                    setDsSeries(item.series);
                    setDsStockQty(String(item.stockQty));
                    setDs3(item.ds3);
                    setDs6(item.ds6);
                    setDs12(item.ds12);
                    setDsImageUrl(item.imageUrl);
                  }}
                  className="w-full flex items-center justify-between gap-3 py-2.5 px-2 text-left text-xs sm:text-sm hover:bg-slate-50 rounded-lg"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      <span className="font-mono text-slate-500 mr-2">{item.article}</span>
                      {item.description}
                    </div>
                    <div className="text-xs text-slate-500">
                      Stok: {item.stockQty} · DS 3/6/12: {item.ds3}/{item.ds6}/{item.ds12}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#1e4b7a] shrink-0">Pilih</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: KATEGORI CMH */}
      {activeTab === 'category' && (
        <div className="max-w-2xl bg-white rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200/60 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Atur Kategori CMH (KATEGORI SOFA N CHAIR)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Menentukan komposisi Core, Medium, dan High pada grafik donat Departemen BA · Sofa &amp; Chair.
          </p>

          <form onSubmit={submitCategory} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Kode Article
                </label>
                <input
                  type="text"
                  value={catArticle}
                  onChange={(e) => setCatArticle(e.target.value)}
                  placeholder="10032367"
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Klasifikasi CMH
                </label>
                <select
                  value={catCmh}
                  onChange={(e) => setCatCmh(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
                >
                  <option value="Core">Core</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Deskripsi Produk
              </label>
              <input
                type="text"
                value={catDescription}
                onChange={(e) => setCatDescription(e.target.value)}
                placeholder="MACLAINE ARMLESS SOFA 1S BROWN-803"
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm uppercase"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Brand / Category
              </label>
              <input
                type="text"
                value={catBrand}
                onChange={(e) => setCatBrand(e.target.value)}
                placeholder="CHEERS"
                className="w-full h-11 px-3 rounded-xl border border-slate-300 text-sm uppercase"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#1e4b7a] hover:bg-[#163a60] text-white text-sm font-semibold transition-colors"
            >
              Simpan Kategori CMH
            </button>
          </form>
        </div>
      )}

      <ConfirmSyncModal
        open={Boolean(confirmModal)}
        title={confirmModal?.title || ''}
        sheetTab={confirmModal?.sheetTab || ''}
        summaryItems={confirmModal?.summaryItems || []}
        isGoogleConnected={isGoogleConnected}
        isSubmitting={isSubmitting}
        onCancel={() => setConfirmModal(null)}
        onConfirm={handleConfirmExecute}
      />
    </div>
  );
}
