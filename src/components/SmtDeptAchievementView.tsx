import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { SmtDeptBreakdownPayload } from '../types/dashboard';
import {
  formatPercentId,
  formatRupiahCompact,
  formatRupiahRbJt,
} from '../lib/sheetsApi';

interface SmtDeptAchievementViewProps {
  data: SmtDeptBreakdownPayload;
  initialDeptCode?: string;
}

type ViewDropdownMode = 'smt' | 'departemen';

function getAchTextColor(pct: number): string {
  if (pct >= 100) return 'text-[#1E7E5E]';
  if (pct >= 65) return 'text-[#B45309]';
  return 'text-[#DC2626]';
}

function formatRupiahDetailed(value: number): string {
  const abs = Math.abs(value || 0);
  if (abs === 0) return 'Rp0';
  if (abs >= 1_000_000_000) return formatRupiahCompact(value);
  return formatRupiahRbJt(value);
}

export function SmtDeptAchievementView({
  data,
  initialDeptCode,
}: SmtDeptAchievementViewProps) {
  const [viewMode, setViewMode] = useState<ViewDropdownMode>('smt');

  const [selectedSmtNik, setSelectedSmtNik] = useState<string>(
    () => data.smts[0]?.nik || ''
  );

  const [selectedDeptCode, setSelectedDeptCode] = useState<string>(() => {
    if (
      initialDeptCode &&
      initialDeptCode !== 'ALL' &&
      data.departments.some((d) => d.deptCode === initialDeptCode)
    ) {
      return initialDeptCode;
    }
    return data.departments[0]?.deptCode || '';
  });

  const detailSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (selectedSmtNik && data.smts.some((s) => s.nik === selectedSmtNik)) {
      return;
    }
    setSelectedSmtNik(data.smts[0]?.nik || '');
  }, [data.smts, selectedSmtNik]);

  useEffect(() => {
    if (
      selectedDeptCode &&
      data.departments.some((d) => d.deptCode === selectedDeptCode)
    ) {
      return;
    }
    setSelectedDeptCode(data.departments[0]?.deptCode || '');
  }, [data.departments, selectedDeptCode]);

  const sortedSmts = useMemo(() => {
    return [...data.smts].sort(
      (a, b) =>
        b.achievementPct - a.achievementPct || b.totalNetSales - a.totalNetSales
    );
  }, [data.smts]);

  const activeSmt = useMemo(() => {
    return (
      data.smts.find((s) => s.nik === selectedSmtNik) ||
      sortedSmts[0] ||
      null
    );
  }, [data.smts, sortedSmts, selectedSmtNik]);

  const activeSmtDeptRows = useMemo(() => {
    if (!activeSmt) return [];
    return data.departments
      .map((dept) => {
        const smtRow = dept.smts.find((r) => r.nik === activeSmt.nik);
        return {
          deptCode: dept.deptCode,
          deptName: dept.deptName,
          deptTarget: dept.deptTarget,
          deptBreakdownTarget: smtRow?.deptBreakdownTarget || 0,
          salesNet: smtRow?.salesNet || 0,
          achievementPct: smtRow?.achievementPct || 0,
          gap: smtRow?.gap || 0,
          qty: smtRow?.qty || 0,
          receipts: smtRow?.receipts || 0,
        };
      })
      .sort(
        (a, b) =>
          b.achievementPct - a.achievementPct ||
          b.salesNet - a.salesNet ||
          b.deptBreakdownTarget - a.deptBreakdownTarget
      );
  }, [data.departments, activeSmt]);

  const sortedDepartments = useMemo(() => {
    return [...data.departments].sort(
      (a, b) =>
        b.deptTarget - a.deptTarget || a.deptCode.localeCompare(b.deptCode)
    );
  }, [data.departments]);

  const activeDept = useMemo(() => {
    return (
      data.departments.find((d) => d.deptCode === selectedDeptCode) ||
      sortedDepartments[0] ||
      null
    );
  }, [data.departments, sortedDepartments, selectedDeptCode]);

  const shouldScrollSmt = sortedSmts.length > 5;
  const smtScrollDurationSec = Math.max(18, Math.round(sortedSmts.length * 1.9));

  const shouldScrollDept = sortedDepartments.length > 5;
  const deptScrollDurationSec = Math.max(
    22,
    Math.round(sortedDepartments.length * 1.8)
  );

  const handleSelectSmt = (nik: string) => {
    setSelectedSmtNik(nik);
    requestAnimationFrame(() => {
      detailSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  const handleSelectDept = (deptCode: string) => {
    setSelectedDeptCode(deptCode);
    requestAnimationFrame(() => {
      detailSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Card: Merged Dropdown (SMT / DEPARTEMEN) + Running-Text Scroll-Up Table */}
      <section className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/48 rounded-[24px] p-4 sm:p-5 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-3.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-12 liquid-glass-sheen"
        />

        {/* Card Header with Embedded Dropdown (SMT / DEPARTEMEN) */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm sm:text-base font-extrabold text-[#1D2B45]">
            {viewMode === 'smt'
              ? `Pencapaian SMT · ${data.periodLabel}`
              : `Pencapaian per Departemen · ${data.periodLabel}`}
          </h2>

          <div className="relative inline-flex items-center">
            <select
              aria-label="Pilih tampilan SMT atau Departemen"
              value={viewMode}
              onChange={(e) =>
                setViewMode(e.target.value as ViewDropdownMode)
              }
              className="appearance-none min-h-[38px] pl-3.5 pr-9 py-1.5 rounded-xl bg-[#24577C] text-white text-xs sm:text-[13px] font-bold tracking-wide shadow-sm hover:bg-[#1E4B6B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#24577C]/50 cursor-pointer transition-colors"
            >
              <option value="smt" className="bg-white text-[#1D2B45]">
                SMT
              </option>
              <option value="departemen" className="bg-white text-[#1D2B45]">
                DEPARTEMEN
              </option>
            </select>
            <ChevronDown className="h-4 w-4 text-white/90 pointer-events-none absolute right-2.5" />
          </div>
        </div>

        {/* MODE 1: SMT (3 Kolom: # | NAMA SMT | %ACHV) */}
        {viewMode === 'smt' && (
          <div className="relative z-10 w-full text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/55">
            <div className="grid grid-cols-[44px_minmax(0,1fr)_96px] sm:grid-cols-[56px_minmax(0,1fr)_128px] items-center rounded-t-[11px] bg-[#24577C]/94 text-white font-bold border-b border-white/25">
              <div className="py-2.5 px-2 text-center">#</div>
              <div className="py-2.5 px-2 sm:px-3 text-left">NAMA SMT</div>
              <div className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">
                %ACHV
              </div>
            </div>

            <div
              className={`scroll-up-viewport relative h-[240px] rounded-b-[11px] bg-white/30 ${
                shouldScrollSmt
                  ? 'overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                  : 'overflow-y-auto custom-scrollbar'
              }`}
            >
              {sortedSmts.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                  Belum ada data SMT untuk periode ini.
                </div>
              ) : (
                <div
                  key={`smt-${data.periodLabel}`}
                  className={shouldScrollSmt ? 'animate-scroll-up' : ''}
                  style={
                    shouldScrollSmt
                      ? { animationDuration: `${smtScrollDurationSec}s` }
                      : undefined
                  }
                >
                  {(shouldScrollSmt ? [0, 1] : [0]).map((passIdx) => (
                    <div
                      key={passIdx}
                      aria-hidden={passIdx === 1 || undefined}
                    >
                      {sortedSmts.map((s, idx) => {
                        const isSelected = activeSmt?.nik === s.nik;
                        const altBg =
                          idx % 2 === 1 ? 'bg-white/24' : 'bg-white/46';
                        const displayRank = idx + 1;

                        return (
                          <button
                            key={`${passIdx}-${s.nik}`}
                            type="button"
                            tabIndex={passIdx === 1 ? -1 : undefined}
                            onClick={() => handleSelectSmt(s.nik)}
                            className={`w-full h-[48px] grid grid-cols-[44px_minmax(0,1fr)_96px] sm:grid-cols-[56px_minmax(0,1fr)_128px] items-center border-b border-white/40 transition-colors cursor-pointer text-left ${
                              isSelected
                                ? 'bg-[#24577C]/16 hover:bg-[#24577C]/22'
                                : `${altBg} hover:bg-white/70`
                            }`}
                          >
                            <div className="px-1.5 flex items-center justify-center">
                              <span
                                className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-[11px] font-bold tabular-nums ${
                                  displayRank <= 3
                                    ? 'bg-[#24577C] text-[#FCD34D]'
                                    : 'text-[#475569]'
                                }`}
                              >
                                {displayRank}
                              </span>
                            </div>

                            <div className="px-2 sm:px-3 min-w-0">
                              <div className="font-bold text-[#1D2B45] truncate leading-tight">
                                {s.name}
                              </div>
                            </div>

                            <div
                              className={`px-3 sm:px-4 text-right font-extrabold tabular-nums whitespace-nowrap ${getAchTextColor(
                                s.achievementPct
                              )}`}
                            >
                              {formatPercentId(s.achievementPct)}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODE 2: DEPARTEMEN (Format Kolom: DEPT - % ACHV, Running-Text Scroll-Up) */}
        {viewMode === 'departemen' && (
          <div className="relative z-10 w-full text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/55">
            <div className="grid grid-cols-[minmax(0,1fr)_110px] sm:grid-cols-[minmax(0,1fr)_140px] items-center rounded-t-[11px] bg-[#24577C]/94 text-white font-bold border-b border-white/25">
              <div className="py-2.5 px-3 sm:px-4 text-left">DEPT</div>
              <div className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">
                % ACHV
              </div>
            </div>

            <div
              className={`scroll-up-viewport relative h-[240px] rounded-b-[11px] bg-white/30 ${
                shouldScrollDept
                  ? 'overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                  : 'overflow-y-auto custom-scrollbar'
              }`}
            >
              {sortedDepartments.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                  Belum ada data departemen untuk periode ini.
                </div>
              ) : (
                <div
                  key={`dept-${data.periodLabel}`}
                  className={shouldScrollDept ? 'animate-scroll-up' : ''}
                  style={
                    shouldScrollDept
                      ? { animationDuration: `${deptScrollDurationSec}s` }
                      : undefined
                  }
                >
                  {(shouldScrollDept ? [0, 1] : [0]).map((passIdx) => (
                    <div
                      key={passIdx}
                      aria-hidden={passIdx === 1 || undefined}
                    >
                      {sortedDepartments.map((d, idx) => {
                        const isSelected = activeDept?.deptCode === d.deptCode;
                        const altBg =
                          idx % 2 === 1 ? 'bg-white/24' : 'bg-white/46';

                        return (
                          <button
                            key={`${passIdx}-${d.deptCode}`}
                            type="button"
                            tabIndex={passIdx === 1 ? -1 : undefined}
                            onClick={() => handleSelectDept(d.deptCode)}
                            className={`w-full h-[48px] grid grid-cols-[minmax(0,1fr)_110px] sm:grid-cols-[minmax(0,1fr)_140px] items-center border-b border-white/40 transition-colors cursor-pointer text-left ${
                              isSelected
                                ? 'bg-[#24577C]/16 hover:bg-[#24577C]/22'
                                : `${altBg} hover:bg-white/70`
                            }`}
                          >
                            <div className="px-3 sm:px-4 min-w-0 truncate">
                              <span className="font-extrabold text-[#24577C]">
                                {d.deptCode}
                              </span>
                              <span
                                aria-hidden="true"
                                className="mx-1.5 text-stone-400"
                              >
                                ·
                              </span>
                              <span className="font-bold text-[#1D2B45]">
                                {d.deptName}
                              </span>
                            </div>

                            <div
                              className={`px-3 sm:px-4 text-right font-extrabold tabular-nums whitespace-nowrap ${
                                d.deptTarget > 0
                                  ? getAchTextColor(d.smtTotalAchievementPct)
                                  : 'text-[#64748B]'
                              }`}
                            >
                              {d.deptTarget > 0
                                ? formatPercentId(d.smtTotalAchievementPct)
                                : '—'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Bottom Panel (Kolom Terbawah): Detail SMT or Detail Departemen */}
      {viewMode === 'smt' ? (
        <section
          ref={detailSectionRef}
          className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/48 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
          />

          {!activeSmt ? (
            <div className="py-10 text-center text-sm text-[#475569]">
              Klik salah satu SMT di atas untuk melihat detail pencapaian per
              departemen.
            </div>
          ) : (
            (() => {
              const soldDeptCount = activeSmtDeptRows.filter(
                (r) => r.deptTarget > 0 && r.salesNet > 0
              ).length;
              const totalTargetDepts = activeSmt.deptCountWithTarget;
              const shouldScrollSmtDepts = activeSmtDeptRows.length > 5;
              const smtDeptScrollSec = Math.max(
                22,
                Math.round(activeSmtDeptRows.length * 1.8)
              );

              return (
                <>
                  <div className="relative z-10 pb-3 border-b border-white/55">
                    <div className="space-y-0.5">
                      <h3 className="text-lg sm:text-xl font-extrabold text-[#1D2B45]">
                        {activeSmt.name}
                      </h3>
                      <div className="text-xs font-semibold text-[#24577C] tabular-nums">
                        Penjualan Departemen: {soldDeptCount}/{totalTargetDepts}
                      </div>
                    </div>
                  </div>

                  {!data.hasDetailData && (
                    <div className="relative z-10 rounded-xl bg-amber-50/85 border border-amber-200/80 px-4 py-3 text-xs sm:text-sm text-amber-900">
                      Transaksi detail untuk periode{' '}
                      <strong>{data.periodLabel}</strong> belum tersedia di tab{' '}
                      <em>DETAIL SALES</em>, sehingga realisasi per SMT tampil
                      Rp0 sementara target breakdown departemen tetap
                      ditampilkan.
                    </div>
                  )}

                  {/* 3-Column (DEPARTEMEN | SALES | % ACHV) 5-Row Running-Text Scroll-Up Table */}
                  <div className="relative z-10 w-full text-[11px] min-[390px]:text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/55">
                    <div className="grid grid-cols-[minmax(0,1fr)_92px_72px] sm:grid-cols-[minmax(0,1fr)_148px_108px] items-center rounded-t-[11px] bg-[#24577C]/94 text-white font-bold border-b border-white/25">
                      <div className="py-2.5 px-3 sm:px-4 text-left">
                        DEPARTEMEN
                      </div>
                      <div className="py-2.5 px-2 text-right whitespace-nowrap">
                        SALES
                      </div>
                      <div className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">
                        % ACHV
                      </div>
                    </div>

                    <div
                      className={`scroll-up-viewport relative h-[240px] bg-white/30 ${
                        shouldScrollSmtDepts
                          ? 'overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                          : 'overflow-y-auto custom-scrollbar'
                      }`}
                    >
                      {activeSmtDeptRows.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                          Belum ada data departemen untuk SMT ini.
                        </div>
                      ) : (
                        <div
                          key={`smt-detail-${data.periodLabel}-${activeSmt.nik}`}
                          className={
                            shouldScrollSmtDepts ? 'animate-scroll-up' : ''
                          }
                          style={
                            shouldScrollSmtDepts
                              ? { animationDuration: `${smtDeptScrollSec}s` }
                              : undefined
                          }
                        >
                          {(shouldScrollSmtDepts ? [0, 1] : [0]).map(
                            (passIdx) => (
                              <div
                                key={passIdx}
                                aria-hidden={passIdx === 1 || undefined}
                              >
                                {activeSmtDeptRows.map((row, idx) => {
                                  const rowBg =
                                    idx % 2 === 1
                                      ? 'bg-white/24'
                                      : 'bg-white/46';
                                  return (
                                    <button
                                      key={`${passIdx}-${row.deptCode}`}
                                      type="button"
                                      tabIndex={passIdx === 1 ? -1 : undefined}
                                      onClick={() => {
                                        setSelectedDeptCode(row.deptCode);
                                        setViewMode('departemen');
                                      }}
                                      title="Klik untuk melihat seluruh SMT di departemen ini"
                                      className={`w-full h-[48px] grid grid-cols-[minmax(0,1fr)_92px_72px] sm:grid-cols-[minmax(0,1fr)_148px_108px] items-center border-b border-white/40 transition-colors cursor-pointer text-left ${rowBg} hover:bg-[#24577C]/12`}
                                    >
                                      <div className="px-3 sm:px-4 min-w-0 truncate">
                                        <span className="font-extrabold text-[#24577C]">
                                          {row.deptCode}
                                        </span>
                                        <span
                                          aria-hidden="true"
                                          className="mx-1.5 text-stone-400"
                                        >
                                          ·
                                        </span>
                                        <span className="font-bold text-[#1D2B45]">
                                          {row.deptName}
                                        </span>
                                      </div>

                                      <div className="px-2 text-right font-bold text-[#1E4B6B] tabular-nums whitespace-nowrap">
                                        {formatRupiahDetailed(row.salesNet)}
                                      </div>

                                      <div
                                        className={`px-3 sm:px-4 text-right font-extrabold tabular-nums whitespace-nowrap ${
                                          row.deptBreakdownTarget > 0
                                            ? getAchTextColor(row.achievementPct)
                                            : 'text-[#64748B]'
                                        }`}
                                      >
                                        {row.deptBreakdownTarget > 0
                                          ? formatPercentId(row.achievementPct)
                                          : '—'}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-[minmax(0,1fr)_92px_72px] sm:grid-cols-[minmax(0,1fr)_148px_108px] items-center bg-[#1D2B45]/92 text-white font-bold rounded-b-[11px]">
                      <div className="py-2.5 px-3 sm:px-4 text-left truncate">
                        Total {activeSmt.name}
                      </div>
                      <div className="py-2.5 px-2 text-right tabular-nums whitespace-nowrap">
                        {formatRupiahDetailed(activeSmt.totalNetSales)}
                      </div>
                      <div className="py-2.5 px-3 sm:px-4 text-right tabular-nums whitespace-nowrap">
                        {formatPercentId(activeSmt.achievementPct)}
                      </div>
                    </div>
                  </div>
                </>
              );
            })()
          )}
        </section>
      ) : (
        <section
          ref={detailSectionRef}
          className="relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/48 rounded-[24px] p-5 sm:p-6 border border-white/55 border-t-white/80 border-l-white/70 liquid-glass-card space-y-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen"
          />

          {!activeDept ? (
            <div className="py-10 text-center text-sm text-[#475569]">
              Klik salah satu departemen di atas untuk melihat rincian
              pencapaian masing-masing SMT.
            </div>
          ) : (
            <>
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-4 border-b border-white/55">
                <div className="space-y-1">
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#1D2B45]">
                    {activeDept.deptCode} · {activeDept.deptName}
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-6 w-full sm:w-auto items-end shrink-0 tabular-nums">
                  <div className="min-w-0">
                    <div className="text-[10.5px] sm:text-[11px] font-medium text-[#475569] whitespace-nowrap">
                      Target Dept
                    </div>
                    <div className="text-sm sm:text-lg font-extrabold text-[#1D2B45] whitespace-nowrap">
                      {formatRupiahDetailed(activeDept.deptTarget)}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10.5px] sm:text-[11px] font-medium text-[#475569] whitespace-nowrap">
                      Net Sales SMT
                    </div>
                    <div className="text-sm sm:text-lg font-extrabold text-[#1E4B6B] whitespace-nowrap">
                      {formatRupiahDetailed(activeDept.smtTotalNetSales)}
                    </div>
                  </div>
                  <div className="min-w-0 text-right sm:text-left">
                    <div className="text-[10.5px] sm:text-[11px] font-medium text-[#475569] whitespace-nowrap">
                      % SMT vs Dept
                    </div>
                    <div
                      className={`text-sm sm:text-lg font-extrabold whitespace-nowrap ${
                        activeDept.deptTarget > 0
                          ? getAchTextColor(activeDept.smtTotalAchievementPct)
                          : 'text-[#64748B]'
                      }`}
                    >
                      {activeDept.deptTarget > 0
                        ? formatPercentId(activeDept.smtTotalAchievementPct)
                        : '—'}
                    </div>
                  </div>
                </div>
              </div>

              {!data.hasDetailData && (
                <div className="relative z-10 rounded-xl bg-amber-50/85 border border-amber-200/80 px-4 py-3 text-xs sm:text-sm text-amber-900">
                  Transaksi detail untuk periode{' '}
                  <strong>{data.periodLabel}</strong> belum tersedia di tab{' '}
                  <em>DETAIL SALES</em>, sehingga realisasi per SMT tampil Rp0
                  sementara target breakdown departemen tetap ditampilkan.
                </div>
              )}

              {/* 4-Column (# | NAMA SMT | NETT SALES | % ACHV) 5-Row Running-Text Scroll-Up Table */}
              {(() => {
                const shouldScrollDetailSmts = activeDept.smts.length > 5;
                const detailScrollSec = Math.max(
                  18,
                  Math.round(activeDept.smts.length * 1.9)
                );
                return (
                  <div className="relative z-10 w-full text-[11px] min-[390px]:text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/55">
                    <div className="grid grid-cols-[34px_minmax(0,1fr)_88px_68px] sm:grid-cols-[48px_minmax(0,1fr)_140px_104px] items-center rounded-t-[11px] bg-[#24577C]/94 text-white font-bold border-b border-white/25">
                      <div className="py-2.5 px-1.5 text-center">#</div>
                      <div className="py-2.5 px-2 sm:px-3 text-left">
                        NAMA SMT
                      </div>
                      <div className="py-2.5 px-2 text-right whitespace-nowrap">
                        NETT SALES
                      </div>
                      <div className="py-2.5 px-2 sm:px-3 text-right whitespace-nowrap">
                        % ACHV
                      </div>
                    </div>

                    <div
                      className={`scroll-up-viewport relative h-[240px] bg-white/30 ${
                        shouldScrollDetailSmts
                          ? 'overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                          : 'overflow-y-auto custom-scrollbar'
                      }`}
                    >
                      {activeDept.smts.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                          Belum ada data SMT untuk departemen ini.
                        </div>
                      ) : (
                        <div
                          key={`dept-detail-${data.periodLabel}-${activeDept.deptCode}`}
                          className={
                            shouldScrollDetailSmts ? 'animate-scroll-up' : ''
                          }
                          style={
                            shouldScrollDetailSmts
                              ? { animationDuration: `${detailScrollSec}s` }
                              : undefined
                          }
                        >
                          {(shouldScrollDetailSmts ? [0, 1] : [0]).map(
                            (passIdx) => (
                              <div
                                key={passIdx}
                                aria-hidden={passIdx === 1 || undefined}
                              >
                                {activeDept.smts.map((row, idx) => {
                                  const rowBg =
                                    idx % 2 === 1
                                      ? 'bg-white/24'
                                      : 'bg-white/46';
                                  return (
                                    <button
                                      key={`${passIdx}-${row.nik}`}
                                      type="button"
                                      tabIndex={passIdx === 1 ? -1 : undefined}
                                      onClick={() => {
                                        setSelectedSmtNik(row.nik);
                                        setViewMode('smt');
                                      }}
                                      title="Klik untuk melihat seluruh departemen SMT ini"
                                      className={`w-full h-[48px] grid grid-cols-[34px_minmax(0,1fr)_88px_68px] sm:grid-cols-[48px_minmax(0,1fr)_140px_104px] items-center border-b border-white/40 transition-colors cursor-pointer text-left ${rowBg} hover:bg-[#24577C]/12`}
                                    >
                                      <div className="px-1 flex items-center justify-center">
                                        <span
                                          className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-[11px] font-bold tabular-nums ${
                                            row.rank <= 3
                                              ? 'bg-[#24577C] text-[#FCD34D]'
                                              : 'text-[#475569]'
                                          }`}
                                        >
                                          {row.rank}
                                        </span>
                                      </div>

                                      <div className="px-2 sm:px-3 min-w-0">
                                        <div className="font-bold text-[#1D2B45] truncate leading-tight">
                                          {row.name}
                                        </div>
                                      </div>

                                      <div className="px-2 text-right font-bold text-[#1E4B6B] tabular-nums whitespace-nowrap">
                                        {formatRupiahDetailed(row.salesNet)}
                                      </div>

                                      <div
                                        className={`px-2 sm:px-3 text-right font-extrabold tabular-nums whitespace-nowrap ${
                                          row.deptBreakdownTarget > 0
                                            ? getAchTextColor(row.achievementPct)
                                            : 'text-[#64748B]'
                                        }`}
                                      >
                                        {row.deptBreakdownTarget > 0
                                          ? formatPercentId(row.achievementPct)
                                          : '—'}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-[minmax(0,1fr)_88px_68px] sm:grid-cols-[minmax(0,1fr)_140px_104px] items-center bg-[#1D2B45]/92 text-white font-bold rounded-b-[11px]">
                      <div className="py-2.5 px-3 text-left truncate">
                        Total {activeDept.deptCode} ({data.smtCount} SMT)
                      </div>
                      <div className="py-2.5 px-2 text-right tabular-nums whitespace-nowrap">
                        {formatRupiahDetailed(activeDept.smtTotalNetSales)}
                      </div>
                      <div className="py-2.5 px-2 sm:px-3 text-right tabular-nums whitespace-nowrap">
                        {activeDept.deptTarget > 0
                          ? formatPercentId(activeDept.smtTotalAchievementPct)
                          : '—'}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </>
          )}
        </section>
      )}
    </div>
  );
}
