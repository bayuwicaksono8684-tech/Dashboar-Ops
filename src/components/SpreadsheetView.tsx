import { useEffect, useState } from 'react';
import { Download, ExternalLink, Search } from 'lucide-react';
import type {
  CategoryItem,
  DeadstockItem,
  DepartmentTarget,
  SaleTransaction,
} from '../types/dashboard';
import {
  formatNumberId,
  formatRupiahCompact,
  SPREADSHEET_URL,
} from '../lib/sheetsApi';

type SheetTabId = 'TARGET 2026' | 'DETAIL SALES' | 'KATEGORI SOFA N CHAIR' | 'DEADSTOCK UPDATE';

export function SpreadsheetView() {
  const [activeTab, setActiveTab] = useState<SheetTabId>('TARGET 2026');
  const [search, setSearch] = useState('');
  const [targets, setTargets] = useState<DepartmentTarget[]>([]);
  const [sales, setSales] = useState<SaleTransaction[]>([]);
  const [salesTotal, setSalesTotal] = useState(0);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [deadstock, setDeadstock] = useState<DeadstockItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    if (activeTab === 'TARGET 2026') {
      fetch('/api/targets')
        .then((r) => r.json())
        .then((d) => setTargets(d.targets || []))
        .finally(() => setLoading(false));
    } else if (activeTab === 'DETAIL SALES') {
      fetch(`/api/transactions?limit=100&search=${encodeURIComponent(search)}`)
        .then((r) => r.json())
        .then((d) => {
          setSales(d.items || []);
          setSalesTotal(d.total || 0);
        })
        .finally(() => setLoading(false));
    } else if (activeTab === 'KATEGORI SOFA N CHAIR') {
      fetch(`/api/categories?search=${encodeURIComponent(search)}`)
        .then((r) => r.json())
        .then((d) => setCategories(d.items || []))
        .finally(() => setLoading(false));
    } else {
      fetch(`/api/deadstock?search=${encodeURIComponent(search)}`)
        .then((r) => r.json())
        .then((d) => setDeadstock(d.items || []))
        .finally(() => setLoading(false));
    }
  }, [activeTab, search]);

  const exportCurrentCsv = () => {
    let csv = '';
    if (activeTab === 'TARGET 2026') {
      csv = 'Dept,Kategori,Area SQM,Okt Net Sales,Okt Target,YTD Net Sales,YTD Target\n';
      csv += targets
        .map(
          (t) =>
            `"${t.deptCode} - ${t.deptName}","${t.category}",${t.areaSqm},${t.monthly[10]?.netSales || 0},${t.monthly[10]?.target || 0},${t.ytdNetSales},${t.ytdTarget}`
        )
        .join('\n');
    } else if (activeTab === 'DETAIL SALES') {
      csv = 'Tanggal,Dept,Karyawan,Article,Qty,Amount,Receive No\n';
      csv += sales
        .map(
          (s) =>
            `"${s.transdate}","${s.dept}","${s.karyawan}","${s.article}",${s.quantity},${s.amount},"${s.receiveNo}"`
        )
        .join('\n');
    } else if (activeTab === 'KATEGORI SOFA N CHAIR') {
      csv = 'Article,Description,Brand/Category,CMH\n';
      csv += categories
        .map((c) => `"${c.article}","${c.description}","${c.brandCategory}","${c.cmh}"`)
        .join('\n');
    } else {
      csv = 'Department,Article,Description,Stock Qty,DS 3 BLN,DS 6 BLN,DS 12 BLN\n';
      csv += deadstock
        .map(
          (d) =>
            `"${d.department}","${d.article}","${d.description}",${d.stockQty},${d.ds3},${d.ds6},${d.ds12}`
        )
        .join('\n');
    }

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTab.toLowerCase().replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-12 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Tampilan Data Spreadsheet
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Mencerminkan seluruh tab Google Spreadsheet secara langsung dan real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={exportCurrentCsv}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Unduh CSV</span>
          </button>
          <a
            href={SPREADSHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#24577C] text-white hover:bg-[#163a60] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span>Buka Google Sheet</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Sheet Tab Switcher + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white/85 rounded-2xl border border-slate-200/80">
          {(
            [
              'TARGET 2026',
              'DETAIL SALES',
              'KATEGORI SOFA N CHAIR',
              'DEADSTOCK UPDATE',
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-[#24577C] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab !== 'TARGET 2026' && (
          <div className="relative w-full md:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari data di tab ini..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#24577C]"
            />
          </div>
        )}
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200/60">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Memuat data tab...</div>
        ) : activeTab === 'TARGET 2026' ? (
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-[#24577C] text-white">
                  <th className="py-2.5 px-3 text-center font-bold rounded-tl-lg">Dept</th>
                  <th className="py-2.5 px-3 text-center font-bold">Kategori</th>
                  <th className="py-2.5 px-3 text-center font-bold">Luasan Area</th>
                  <th className="py-2.5 px-3 text-center font-bold">Okt Net Sales</th>
                  <th className="py-2.5 px-3 text-center font-bold">Okt Target</th>
                  <th className="py-2.5 px-3 text-center font-bold">YTD Net Sales</th>
                  <th className="py-2.5 px-3 text-center font-bold rounded-tr-lg">YTD Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {targets.map((t) => (
                  <tr key={t.deptCode} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-bold text-slate-900 whitespace-nowrap">
                      {t.deptCode} · {t.deptName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{t.category || '—'}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                      {t.areaSqm ? `${t.areaSqm} m²` : '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-medium text-slate-900">
                      {formatRupiahCompact(t.monthly[10]?.netSales || 0, 'jt')}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                      {formatRupiahCompact(t.monthly[10]?.target || 0, 'jt')}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-900">
                      {formatRupiahCompact(t.ytdNetSales, 'jt')}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-slate-700">
                      {formatRupiahCompact(t.ytdTarget, 'jt')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === 'DETAIL SALES' ? (
          <div className="space-y-3">
            <div className="text-xs text-slate-500">
              Menampilkan {sales.length} dari {formatNumberId(salesTotal)} transaksi
            </div>
            <div className="overflow-x-auto max-h-[560px] custom-scrollbar">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#24577C] text-white sticky top-0">
                    <th className="py-2.5 px-3 text-center font-bold">Tanggal</th>
                    <th className="py-2.5 px-3 text-center font-bold">Dept</th>
                    <th className="py-2.5 px-3 text-center font-bold">Karyawan</th>
                    <th className="py-2.5 px-3 text-center font-bold">Article</th>
                    <th className="py-2.5 px-3 text-center font-bold">Qty</th>
                    <th className="py-2.5 px-3 text-center font-bold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  {sales.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 tabular-nums whitespace-nowrap text-slate-600">
                        {s.transdate}
                      </td>
                      <td className="py-2 px-3 font-bold text-slate-900">{s.dept}</td>
                      <td className="py-2 px-3 text-slate-700 truncate max-w-[180px]">
                        {s.karyawan}
                      </td>
                      <td className="py-2 px-3 text-slate-900 truncate max-w-[260px]">
                        {s.article}
                      </td>
                      <td className="py-2 px-3 text-right tabular-nums">{s.quantity}</td>
                      <td className="py-2 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                        Rp {formatNumberId(s.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'KATEGORI SOFA N CHAIR' ? (
          <div className="overflow-x-auto max-h-[560px] custom-scrollbar">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-[#24577C] text-white sticky top-0">
                  <th className="py-2.5 px-3 text-center font-bold">Article</th>
                  <th className="py-2.5 px-3 text-center font-bold">Description</th>
                  <th className="py-2.5 px-3 text-center font-bold">Brand / Category</th>
                  <th className="py-2.5 px-3 text-center font-bold">CMH</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {categories.map((c, idx) => (
                  <tr key={`${c.article}-${idx}`} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono text-slate-700 tabular-nums">
                      {c.article || '—'}
                    </td>
                    <td className="py-2 px-3 font-medium text-slate-900">{c.description}</td>
                    <td className="py-2 px-3 text-slate-600">{c.brandCategory}</td>
                    <td className="py-2 px-3 font-bold text-[#1e4b7a]">{c.cmh || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[560px] custom-scrollbar">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="bg-[#1e4b7a] text-white sticky top-0">
                  <th className="py-2.5 px-3 text-center font-bold">Departemen</th>
                  <th className="py-2.5 px-3 text-center font-bold">Article</th>
                  <th className="py-2.5 px-3 text-center font-bold">Deskripsi</th>
                  <th className="py-2.5 px-3 text-center font-bold">Stok</th>
                  <th className="py-2.5 px-3 text-center font-bold">DS 3</th>
                  <th className="py-2.5 px-3 text-center font-bold">DS 6</th>
                  <th className="py-2.5 px-3 text-center font-bold">DS 12</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {deadstock.map((d, idx) => (
                  <tr key={`${d.article}-${idx}`} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-medium text-slate-700 whitespace-nowrap">
                      {d.department}
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-700 tabular-nums">
                      {d.article}
                    </td>
                    <td className="py-2 px-3 text-slate-900 truncate max-w-[260px]">
                      {d.description}
                    </td>
                    <td className="py-2 px-3 text-right font-bold tabular-nums">{d.stockQty}</td>
                    <td className="py-2 px-3 text-center font-semibold">{d.ds3}</td>
                    <td className="py-2 px-3 text-center font-semibold">{d.ds6}</td>
                    <td className="py-2 px-3 text-center font-semibold">{d.ds12}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
