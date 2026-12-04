import { AlertCircle, CheckCircle2, FileSpreadsheet, X } from 'lucide-react';

interface ConfirmSyncModalProps {
  open: boolean;
  title: string;
  sheetTab: string;
  summaryItems: Array<{ label: string; value: string }>;
  isGoogleConnected: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmSyncModal({
  open,
  title,
  sheetTab,
  summaryItems,
  isGoogleConnected,
  isSubmitting,
  onCancel,
  onConfirm,
}: ConfirmSyncModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-sync-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1e4b7a]/10 text-[#1e4b7a]">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 id="confirm-sync-title" className="text-base font-bold text-slate-900">
                {title}
              </h3>
              <p className="text-xs text-slate-500">Tab target: {sheetTab}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Tutup dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          <p className="text-sm text-slate-600 leading-relaxed">
            {isGoogleConnected
              ? `Perubahan berikut akan disimpan ke aplikasi dan ditulis langsung ke Google Sheets pada tab "${sheetTab}".`
              : `Anda belum masuk dengan akun Google. Data akan disimpan secara real-time di dashboard aplikasi ini dan dapat disinkronkan ke Google Sheets setelah Anda masuk.`}
          </p>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 divide-y divide-slate-200/70">
            {summaryItems.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-sm">
                <span className="text-slate-500 shrink-0">{item.label}</span>
                <span className="font-semibold text-slate-900 text-right truncate tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          {!isGoogleConnected && (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200/80 p-3 text-xs text-amber-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                Mode lokal aktif. Masuk dengan Google di bagian atas untuk menulis langsung ke Google Spreadsheet Anda.
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-5 py-3.5 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 min-h-[40px] rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-200/70 transition-colors whitespace-nowrap"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl text-sm font-semibold text-white bg-[#1e4b7a] hover:bg-[#163a60] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isSubmitting
              ? 'Menyimpan...'
              : isGoogleConnected
              ? 'Konfirmasi & Simpan ke Sheets'
              : 'Konfirmasi & Simpan Data'}
          </button>
        </div>
      </div>
    </div>
  );
}
