import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DashboardPayload } from '../types/dashboard';
import { formatNumberId, formatRupiahRbJt } from '../lib/sheetsApi';

interface PeopleViewProps {
  people: NonNullable<DashboardPayload['people']>;
}

type KamusZoneId = 'living' | 'sleeping' | 'dining';

function formatDecimalId(val: number, digits = 2): string {
  return (Number.isFinite(val) ? val : 0).toFixed(digits).replace('.', ',');
}

function formatCompactNoRp(val: number): string {
  return formatRupiahRbJt(val).replace(/^(-?)Rp\s*/i, '$1');
}

export function PeopleView({ people }: PeopleViewProps) {
  const ytdSlideOrder = ['ytd', 'furnipro', 'comser'] as const;
  const [ytdCardSlide, setYtdCardSlide] = useState<'ytd' | 'furnipro' | 'comser'>('ytd');
  const [ytdSlideDirection, setYtdSlideDirection] = useState<1 | -1>(1);
  const ytdTouchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [uptAptSort, setUptAptSort] = useState<'upt' | 'apt'>('upt');
  const [selectedZoneId, setSelectedZoneId] = useState<KamusZoneId>('living');

  const goToYtdCardSlide = (next: 'ytd' | 'furnipro' | 'comser') => {
    if (next === ytdCardSlide) return;
    const prevIdx = ytdSlideOrder.indexOf(ytdCardSlide);
    const nextIdx = ytdSlideOrder.indexOf(next);
    setYtdSlideDirection(nextIdx > prevIdx ? 1 : -1);
    setYtdCardSlide(next);
  };

  const ytdItems = people.ytdSmt.items || [];
  const shouldScrollYtd = ytdItems.length > 5;
  const ytdScrollDurationSec = Math.max(24, ytdItems.length * 1.65);

  const furniproItems = people.furnipro?.items || [];
  const shouldScrollFurnipro = furniproItems.length > 5;
  const furniproScrollDurationSec = Math.max(22, furniproItems.length * 1.65);

  const comserItems = people.comser?.items || [];
  const shouldScrollComser = comserItems.length > 5;
  const comserScrollDurationSec = Math.max(22, comserItems.length * 1.65);

  const uptAptRows = [...(people.uptApt.bySmt || [])].sort((a, b) =>
    uptAptSort === 'upt'
      ? b.upt - a.upt || b.apt - a.apt || b.receipts - a.receipts
      : b.apt - a.apt || b.upt - a.upt || b.receipts - a.receipts
  );
  const shouldScrollUptApt = uptAptRows.length > 5;
  const uptAptScrollDurationSec = Math.max(22, uptAptRows.length * 1.65);

  const basketItems = people.basketSize.items || [];
  const shouldScrollBasket = basketItems.length > 5;
  const basketScrollDurationSec = Math.max(22, basketItems.length * 1.65);

  // 4 Kuadran Cluster Basket Size (hanya SMT dengan Basket Size > 0, terurut tertinggi ke terendah)
  const activeBasketItems = basketItems.filter((item) => item.basketSize > 0);
  const clusterQ1 = activeBasketItems.filter((item) => item.basketSize >= 2_000_000);
  const clusterQ2 = activeBasketItems.filter(
    (item) => item.basketSize >= 1_500_000 && item.basketSize < 2_000_000
  );
  const clusterQ3 = activeBasketItems.filter(
    (item) => item.basketSize >= 1_000_000 && item.basketSize < 1_500_000
  );
  const clusterQ4 = activeBasketItems.filter((item) => item.basketSize < 1_000_000);

  const clusterConfigs = [
    {
      id: 'q1',
      label: '≥ 2 Jt',
      items: clusterQ1,
      cardClass:
        'bg-emerald-500/12 border-emerald-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),0_6px_18px_rgba(16,185,129,0.10)]',
      headerClass: 'bg-emerald-600/50 text-white',
      labelShadowClass: 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]',
      badgeClass: 'bg-white/22 border-white/25',
      itemTextClass: 'text-[#132A23]',
    },
    {
      id: 'q2',
      label: '1,5 Jt – 2 Jt',
      items: clusterQ2,
      cardClass:
        'bg-sky-500/12 border-sky-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),0_6px_18px_rgba(29,91,155,0.10)]',
      headerClass: 'bg-[#1D5B9B]/50 text-white',
      labelShadowClass: 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]',
      badgeClass: 'bg-white/22 border-white/25',
      itemTextClass: 'text-[#15283D]',
    },
    {
      id: 'q3',
      label: '1 Jt – 1,499 Jt',
      items: clusterQ3,
      cardClass:
        'bg-amber-400/14 border-amber-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),0_6px_18px_rgba(245,158,11,0.12)]',
      headerClass: 'bg-amber-400/50 text-[#1D293B]',
      labelShadowClass: '',
      badgeClass: 'bg-white/32 border-white/35',
      itemTextClass: 'text-[#332208]',
    },
    {
      id: 'q4',
      label: '< 1 Jt',
      items: clusterQ4,
      cardClass:
        'bg-rose-500/12 border-rose-300/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),0_6px_18px_rgba(225,29,72,0.10)]',
      headerClass: 'bg-rose-600/50 text-white',
      labelShadowClass: 'drop-shadow-[0_1px_2px_rgba(0,0,0,0.28)]',
      badgeClass: 'bg-white/22 border-white/25',
      itemTextClass: 'text-[#3B1320]',
    },
  ];

  const activeZone =
    people.kamusKategori.zones.find((z) => z.id === selectedZoneId) ||
    people.kamusKategori.zones[0];

  const getPctColorClass = (pct: number) => {
    if (pct >= 100) return 'text-[#1F7A5C]';
    if (pct >= 80) return 'text-[#B45309]';
    return 'text-[#B91C1C]';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Row 1: Pencapaian YTD · SMT & UPT dan APT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Card Pencapaian YTD · SMT (Geser ke kanan -> Furnipro -> Comser, tanpa simbol Rp) */}
        <section
          onTouchStart={(e) => {
            if ((e.target as HTMLElement | null)?.closest('button')) {
              ytdTouchStartRef.current = null;
              return;
            }
            const touch = e.touches[0];
            if (touch) {
              ytdTouchStartRef.current = { x: touch.clientX, y: touch.clientY };
            }
          }}
          onTouchEnd={(e) => {
            if (!ytdTouchStartRef.current) return;
            const touch = e.changedTouches[0];
            const start = ytdTouchStartRef.current;
            ytdTouchStartRef.current = null;
            if (!touch) return;
            const deltaX = touch.clientX - start.x;
            const deltaY = touch.clientY - start.y;
            if (Math.abs(deltaX) < 36 || Math.abs(deltaX) < Math.abs(deltaY) * 1.15) return;
            const curIdx = ytdSlideOrder.indexOf(ytdCardSlide);
            if (deltaX < 0 && curIdx < ytdSlideOrder.length - 1) {
              goToYtdCardSlide(ytdSlideOrder[curIdx + 1]);
            } else if (deltaX > 0 && curIdx > 0) {
              goToYtdCardSlide(ytdSlideOrder[curIdx - 1]);
            }
          }}
          className="overflow-hidden touch-pan-y backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card flex flex-col justify-between gap-3"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

          {ytdCardSlide === 'ytd' ? (
            <motion.div
              key="slide-people-ytd"
              initial={{ opacity: 0.35, x: ytdSlideDirection * 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h2 className="text-[14px] sm:text-[15px] font-semibold text-[#1D293B] leading-snug truncate">
                    Pencapaian YTD · SMT
                  </h2>
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-white/60 border border-white/75 text-[10.5px] font-bold text-[#1E4B6B] whitespace-nowrap shrink-0">
                    {people.ytdSmt.periodLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => goToYtdCardSlide('furnipro')}
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => e.stopPropagation()}
                  className="relative z-20 ml-auto group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[30px] sm:min-h-[32px] px-2.5 sm:px-3 py-1 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[11px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                  aria-label="Geser ke kanan untuk melihat Furnipro"
                >
                  <span>Furnipro</span>
                  <ChevronRight
                    className="h-3.5 w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={2.4}
                  />
                </button>
              </div>

              {/* Table Pencapaian SMT: # | Nama SMT | Achvmnt | Target | % (Running text scroll-up, rata tengah, tanpa Rp) */}
              <div className="w-full text-[10.5px] min-[390px]:text-[11.5px] sm:text-[12.5px] rounded-xl overflow-hidden isolate border border-white/45">
                <div className="grid grid-cols-[24px_minmax(0,1fr)_60px_60px_48px] sm:grid-cols-[34px_minmax(0,1fr)_78px_78px_60px] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
                  <div className="py-2.5 px-1 text-center">#</div>
                  <div className="py-2.5 px-1.5 sm:px-2 text-center">Nama SMT</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Achvmnt</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Target</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">%</div>
                </div>

                <div
                  className={`scroll-up-viewport relative h-[210px] overflow-hidden rounded-b-[11px] bg-white/25 ${
                    shouldScrollYtd
                      ? '[mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                      : ''
                  }`}
                >
                  {ytdItems.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                      Belum ada data SMT pada sheet TARGET 2026.
                    </div>
                  ) : (
                    <div
                      key={people.ytdSmt.periodLabel}
                      className={shouldScrollYtd ? 'animate-scroll-up' : ''}
                      style={
                        shouldScrollYtd
                          ? { animationDuration: `${ytdScrollDurationSec}s` }
                          : undefined
                      }
                    >
                      {(shouldScrollYtd ? [0, 1] : [0]).map((passIdx) => (
                        <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                          {ytdItems.map((item, idx) => {
                            const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                            return (
                              <div
                                key={`${passIdx}-${item.nik || item.fullName}`}
                                className={`w-full h-[42px] grid grid-cols-[24px_minmax(0,1fr)_60px_60px_48px] sm:grid-cols-[34px_minmax(0,1fr)_78px_78px_60px] items-center border-b border-white/35 ${altBg}`}
                              >
                                <div className="px-0.5 flex items-center justify-center">
                                  <span
                                    className={`inline-flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold tabular-nums ${
                                      item.rank <= 3
                                        ? 'bg-[#24577C] text-[#FCD34D]'
                                        : 'text-[#475569]'
                                    }`}
                                  >
                                    {item.rank}
                                  </span>
                                </div>
                                <div className="px-1.5 sm:px-2 min-w-0 text-left">
                                  <div className="font-semibold text-[#1D2B45] truncate leading-tight">
                                    {item.name}
                                  </div>
                                </div>
                                <span className="px-1 text-center font-bold text-[#1E4B6B] tabular-nums whitespace-nowrap">
                                  {formatCompactNoRp(item.achvmnt)}
                                </span>
                                <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                                  {formatCompactNoRp(item.target)}
                                </span>
                                <span
                                  className={`px-1 text-center font-extrabold tabular-nums whitespace-nowrap ${getPctColorClass(
                                    item.achievementPct
                                  )}`}
                                >
                                  {item.achievementPct.toFixed(1).replace('.', ',')}%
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
            </motion.div>
          ) : ytdCardSlide === 'furnipro' ? (
            <motion.div
              key="slide-people-furnipro"
              initial={{ opacity: 0.35, x: ytdSlideDirection * 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex flex-col gap-3.5"
            >
              {/* Header Furnipro: Kiri (< Pencapaian), Tengah (Furnipro), Kanan (Comser >) */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-1.5">
                <div className="justify-self-start">
                  <button
                    type="button"
                    onClick={() => goToYtdCardSlide('ytd')}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    className="relative z-20 group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[30px] sm:min-h-[32px] px-2 sm:px-3 py-1 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[10.5px] sm:text-[11px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                    aria-label="Kembali ke Pencapaian YTD"
                  >
                    <ChevronLeft
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:-translate-x-0.5"
                      strokeWidth={2.4}
                    />
                    <span>Pencapaian</span>
                  </button>
                </div>
                <h2 className="text-[13.5px] sm:text-[15px] font-semibold text-[#1D293B] leading-snug text-center whitespace-nowrap">
                  Furnipro
                </h2>
                <div className="justify-self-end">
                  <button
                    type="button"
                    onClick={() => goToYtdCardSlide('comser')}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    className="relative z-20 group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[30px] sm:min-h-[32px] px-2 sm:px-3 py-1 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[10.5px] sm:text-[11px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                    aria-label="Geser ke kanan untuk melihat Comser"
                  >
                    <span>Comser</span>
                    <ChevronRight
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:translate-x-0.5"
                      strokeWidth={2.4}
                    />
                  </button>
                </div>
              </div>

              {/* Ringkasan Total Furnipro Store (Nett, tanpa Rp) */}
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white/45 border border-white/65 px-3 py-2.5 text-center">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide whitespace-nowrap">
                    Total Nett
                  </div>
                  <div className="mt-0.5 text-[15px] sm:text-[17px] font-extrabold text-[#1E4B6B] tabular-nums leading-tight whitespace-nowrap">
                    {formatCompactNoRp(people.furnipro?.totalSales || 0)}
                  </div>
                </div>
                <div className="min-w-0 border-x border-white/55 px-1">
                  <div className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide whitespace-nowrap">
                    Total Qty
                  </div>
                  <div className="mt-0.5 text-[15px] sm:text-[17px] font-extrabold text-[#1D2B45] tabular-nums leading-tight whitespace-nowrap">
                    {formatNumberId(people.furnipro?.totalQty || 0)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide whitespace-nowrap">
                    Total Trx
                  </div>
                  <div className="mt-0.5 text-[15px] sm:text-[17px] font-extrabold text-[#237A63] tabular-nums leading-tight whitespace-nowrap">
                    {formatNumberId(people.furnipro?.totalReceipts || 0)}
                  </div>
                </div>
              </div>

              {/* Table Furnipro per SMT: # | Nama SMT | Trx | Qty | Value (Running text scroll-up 5 baris, Nett tanpa Rp) */}
              <div className="w-full text-[10.5px] min-[390px]:text-[11.5px] sm:text-[12.5px] rounded-xl overflow-hidden isolate border border-white/45">
                <div className="grid grid-cols-[24px_minmax(0,1fr)_36px_38px_64px] sm:grid-cols-[34px_minmax(0,1fr)_48px_52px_84px] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
                  <div className="py-2.5 px-1 text-center">#</div>
                  <div className="py-2.5 px-1.5 sm:px-2 text-center">Nama SMT</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Trx</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Qty</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Value</div>
                </div>

                <div
                  className={`scroll-up-viewport relative h-[210px] overflow-hidden rounded-b-[11px] bg-white/25 ${
                    shouldScrollFurnipro
                      ? '[mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                      : ''
                  }`}
                >
                  {furniproItems.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                      Belum ada data Furnipro periode {people.furnipro?.periodLabel || people.ytdSmt.periodLabel}.
                    </div>
                  ) : (
                    <div
                      key={people.furnipro?.periodLabel || people.ytdSmt.periodLabel}
                      className={shouldScrollFurnipro ? 'animate-scroll-up' : ''}
                      style={
                        shouldScrollFurnipro
                          ? { animationDuration: `${furniproScrollDurationSec}s` }
                          : undefined
                      }
                    >
                      {(shouldScrollFurnipro ? [0, 1] : [0]).map((passIdx) => (
                        <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                          {furniproItems.map((item, idx) => {
                            const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                            return (
                              <div
                                key={`${passIdx}-${item.nik || item.fullName}`}
                                className={`w-full h-[42px] grid grid-cols-[24px_minmax(0,1fr)_36px_38px_64px] sm:grid-cols-[34px_minmax(0,1fr)_48px_52px_84px] items-center border-b border-white/35 ${altBg}`}
                              >
                                <div className="px-0.5 flex items-center justify-center">
                                  <span
                                    className={`inline-flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold tabular-nums ${
                                      item.rank <= 3
                                        ? 'bg-[#24577C] text-[#FCD34D]'
                                        : 'text-[#475569]'
                                    }`}
                                  >
                                    {item.rank}
                                  </span>
                                </div>
                                <div className="px-1.5 sm:px-2 min-w-0 text-left">
                                  <div className="font-semibold text-[#1D2B45] truncate leading-tight">
                                    {item.name}
                                  </div>
                                </div>
                                <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                                  {formatNumberId(item.receipts)}
                                </span>
                                <span className="px-1 text-center font-semibold text-[#237A63] tabular-nums whitespace-nowrap">
                                  {formatNumberId(item.qty)}
                                </span>
                                <span className="px-1 text-center font-bold text-[#1E4B6B] tabular-nums whitespace-nowrap">
                                  {formatCompactNoRp(item.sales)}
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
            </motion.div>
          ) : (
            <motion.div
              key="slide-people-comser"
              initial={{ opacity: 0.35, x: ytdSlideDirection * 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex flex-col gap-3.5"
            >
              {/* Header Comser: Kiri (< Furnipro), Tengah (Comser), Kanan (Periode) */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1 sm:gap-1.5">
                <div className="justify-self-start">
                  <button
                    type="button"
                    onClick={() => goToYtdCardSlide('furnipro')}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    className="relative z-20 group inline-flex items-center justify-center gap-0.5 sm:gap-1 min-h-[30px] sm:min-h-[32px] px-2 sm:px-3 py-1 rounded-full bg-white/55 hover:bg-white/80 active:bg-white/90 active:scale-95 backdrop-blur-md border border-white/70 text-[10.5px] sm:text-[11px] font-semibold text-[#1E4B6B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_3px_10px_rgba(24,18,12,0.08)] transition-all duration-150 cursor-pointer touch-manipulation select-none whitespace-nowrap shrink-0"
                    aria-label="Kembali ke Furnipro"
                  >
                    <ChevronLeft
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#1E4B6B] transition-transform duration-150 group-hover:-translate-x-0.5"
                      strokeWidth={2.4}
                    />
                    <span>Furnipro</span>
                  </button>
                </div>
                <h2 className="text-[13.5px] sm:text-[15px] font-semibold text-[#1D293B] leading-snug text-center whitespace-nowrap">
                  Comser
                </h2>
                <div className="justify-self-end">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/60 border border-white/75 text-[10.5px] sm:text-[11px] font-bold text-[#1E4B6B] whitespace-nowrap">
                    {people.comser?.periodLabel || people.ytdSmt.periodLabel}
                  </span>
                </div>
              </div>

              {/* Ringkasan Total Comser Store (Nett, tanpa Rp) */}
              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white/45 border border-white/65 px-3 py-2.5 text-center">
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide whitespace-nowrap">
                    Total Nett
                  </div>
                  <div className="mt-0.5 text-[15px] sm:text-[17px] font-extrabold text-[#1E4B6B] tabular-nums leading-tight whitespace-nowrap">
                    {formatCompactNoRp(people.comser?.totalSales || 0)}
                  </div>
                </div>
                <div className="min-w-0 border-x border-white/55 px-1">
                  <div className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide whitespace-nowrap">
                    Total Qty
                  </div>
                  <div className="mt-0.5 text-[15px] sm:text-[17px] font-extrabold text-[#1D2B45] tabular-nums leading-tight whitespace-nowrap">
                    {formatNumberId(people.comser?.totalQty || 0)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wide whitespace-nowrap">
                    Total Trx
                  </div>
                  <div className="mt-0.5 text-[15px] sm:text-[17px] font-extrabold text-[#237A63] tabular-nums leading-tight whitespace-nowrap">
                    {formatNumberId(people.comser?.totalReceipts || 0)}
                  </div>
                </div>
              </div>

              {/* Table Comser per SMT: # | Nama SMT | Trx | Qty | Value (Running text scroll-up 5 baris, Nett tanpa Rp) */}
              <div className="w-full text-[10.5px] min-[390px]:text-[11.5px] sm:text-[12.5px] rounded-xl overflow-hidden isolate border border-white/45">
                <div className="grid grid-cols-[24px_minmax(0,1fr)_36px_38px_64px] sm:grid-cols-[34px_minmax(0,1fr)_48px_52px_84px] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
                  <div className="py-2.5 px-1 text-center">#</div>
                  <div className="py-2.5 px-1.5 sm:px-2 text-center">Nama SMT</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Trx</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Qty</div>
                  <div className="py-2.5 px-1 text-center whitespace-nowrap">Value</div>
                </div>

                <div
                  className={`scroll-up-viewport relative h-[210px] overflow-hidden rounded-b-[11px] bg-white/25 ${
                    shouldScrollComser
                      ? '[mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                      : ''
                  }`}
                >
                  {comserItems.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                      Belum ada data Comser periode {people.comser?.periodLabel || people.ytdSmt.periodLabel}.
                    </div>
                  ) : (
                    <div
                      key={people.comser?.periodLabel || people.ytdSmt.periodLabel}
                      className={shouldScrollComser ? 'animate-scroll-up' : ''}
                      style={
                        shouldScrollComser
                          ? { animationDuration: `${comserScrollDurationSec}s` }
                          : undefined
                      }
                    >
                      {(shouldScrollComser ? [0, 1] : [0]).map((passIdx) => (
                        <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                          {comserItems.map((item, idx) => {
                            const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                            return (
                              <div
                                key={`${passIdx}-${item.nik || item.fullName}`}
                                className={`w-full h-[42px] grid grid-cols-[24px_minmax(0,1fr)_36px_38px_64px] sm:grid-cols-[34px_minmax(0,1fr)_48px_52px_84px] items-center border-b border-white/35 ${altBg}`}
                              >
                                <div className="px-0.5 flex items-center justify-center">
                                  <span
                                    className={`inline-flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold tabular-nums ${
                                      item.rank <= 3
                                        ? 'bg-[#24577C] text-[#FCD34D]'
                                        : 'text-[#475569]'
                                    }`}
                                  >
                                    {item.rank}
                                  </span>
                                </div>
                                <div className="px-1.5 sm:px-2 min-w-0 text-left">
                                  <div className="font-semibold text-[#1D2B45] truncate leading-tight">
                                    {item.name}
                                  </div>
                                </div>
                                <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                                  {formatNumberId(item.receipts)}
                                </span>
                                <span className="px-1 text-center font-semibold text-[#237A63] tabular-nums whitespace-nowrap">
                                  {formatNumberId(item.qty)}
                                </span>
                                <span className="px-1 text-center font-bold text-[#1E4B6B] tabular-nums whitespace-nowrap">
                                  {formatCompactNoRp(item.sales)}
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
            </motion.div>
          )}

          {/* Indikator Pagination Dots (Pencapaian YTD <-> Furnipro <-> Comser) */}
          <div className="relative z-10 flex items-center justify-center gap-1 pt-0.5">
            {(
              [
                { id: 'ytd', label: 'Pencapaian YTD' },
                { id: 'furnipro', label: 'Furnipro' },
                { id: 'comser', label: 'Comser' },
              ] as const
            ).map((dot) => (
              <button
                key={dot.id}
                type="button"
                onClick={() => goToYtdCardSlide(dot.id)}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
                aria-label={dot.label}
                className="group py-1.5 px-1.5 flex items-center justify-center cursor-pointer touch-manipulation select-none"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-150 ${
                    ytdCardSlide === dot.id
                      ? 'w-5 bg-[#24577C]'
                      : 'w-1.5 bg-[#1D2B45]/25 group-hover:bg-[#1D2B45]/45'
                  }`}
                />
              </button>
            ))}
          </div>
        </section>

      {/* 2. Card UPT dan APT (Menyesuaikan Periode Bulan Terpilih) */}
      <section className="overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card flex flex-col gap-4">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug">
            UPT dan APT
          </h2>
          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/60 border border-white/75 text-[11px] font-bold text-[#1E4B6B] whitespace-nowrap shrink-0">
            {people.uptApt.monthLabel}
          </span>
        </div>

        {/* Store UPT & APT Hero Metrics */}
        <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:gap-3">
          <div className="rounded-2xl bg-[#24577C]/92 text-white px-3 sm:px-4 py-3.5 shadow-[0_6px_18px_rgba(36,87,124,0.22)]">
            <div className="text-[10px] sm:text-[11px] font-semibold text-white/75 uppercase tracking-normal sm:tracking-wide whitespace-nowrap">
              UPT (Unit/Trx)
            </div>
            <div className="mt-1 text-[26px] sm:text-[30px] font-extrabold text-[#FCD34D] leading-none tabular-nums">
              {formatDecimalId(people.uptApt.storeUpt)}
            </div>
            <div className="mt-1.5 text-[10.5px] sm:text-[11px] text-white/80 tabular-nums whitespace-nowrap">
              {formatNumberId(people.uptApt.totalQty)} Qty / {formatNumberId(people.uptApt.totalReceipts)} Trx
            </div>
          </div>

          <div className="rounded-2xl bg-white/60 border border-white/75 px-3 sm:px-4 py-3.5">
            <div className="text-[10px] sm:text-[11px] font-semibold text-[#64748B] uppercase tracking-normal sm:tracking-wide whitespace-nowrap">
              APT (Artikel/Trx)
            </div>
            <div className="mt-1 text-[26px] sm:text-[30px] font-extrabold text-[#1E4B6B] leading-none tabular-nums">
              {formatDecimalId(people.uptApt.storeApt)}
            </div>
            <div className="mt-1.5 text-[10.5px] sm:text-[11px] text-[#475569] tabular-nums whitespace-nowrap">
              {formatNumberId(people.uptApt.totalArticles)} Art / {formatNumberId(people.uptApt.totalReceipts)} Trx
            </div>
          </div>
        </div>

        {/* Sort Toggle */}
        <div className="relative z-10 flex items-center justify-end gap-2">
          <div className="inline-flex items-center rounded-full bg-white/55 border border-white/70 p-0.5">
            <button
              type="button"
              onClick={() => setUptAptSort('upt')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                uptAptSort === 'upt'
                  ? 'bg-[#24577C] text-[#FCD34D] shadow-sm'
                  : 'text-[#475569] hover:text-[#1D2B45]'
              }`}
            >
              Urut UPT
            </button>
            <button
              type="button"
              onClick={() => setUptAptSort('apt')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                uptAptSort === 'apt'
                  ? 'bg-[#24577C] text-[#FCD34D] shadow-sm'
                  : 'text-[#475569] hover:text-[#1D2B45]'
              }`}
            >
              Urut APT
            </button>
          </div>
        </div>

        {/* Per-SMT UPT & APT Table (Running Text Scroll-Up 5 baris = 210px) */}
        <div className="relative z-10 w-full text-[11px] min-[390px]:text-xs sm:text-[13px] rounded-xl overflow-hidden isolate border border-white/45">
          <div className="grid grid-cols-[34px_minmax(0,1fr)_48px_56px_56px] sm:grid-cols-[40px_minmax(0,1fr)_58px_68px_68px] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
            <div className="py-2.5 px-1 text-center">#</div>
            <div className="py-2.5 px-2 text-left">Nama SMT</div>
            <div className="py-2.5 px-1 text-center whitespace-nowrap">Trx</div>
            <div className="py-2.5 px-1 text-center whitespace-nowrap">UPT</div>
            <div className="py-2.5 px-1 text-center whitespace-nowrap">APT</div>
          </div>

          <div
            className={`scroll-up-viewport relative h-[210px] overflow-hidden rounded-b-[11px] bg-white/25 ${
              shouldScrollUptApt
                ? '[mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                : ''
            }`}
          >
            {uptAptRows.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                Belum ada data UPT &amp; APT periode {people.uptApt.monthLabel}.
              </div>
            ) : (
              <div
                key={`${uptAptSort}-${people.uptApt.monthLabel}`}
                className={shouldScrollUptApt ? 'animate-scroll-up' : ''}
                style={
                  shouldScrollUptApt
                    ? { animationDuration: `${uptAptScrollDurationSec}s` }
                    : undefined
                }
              >
                {(shouldScrollUptApt ? [0, 1] : [0]).map((passIdx) => (
                  <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                    {uptAptRows.map((row, idx) => {
                      const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                      return (
                        <div
                          key={`${passIdx}-${row.nik || row.fullName}`}
                          className={`w-full h-[42px] grid grid-cols-[34px_minmax(0,1fr)_48px_56px_56px] sm:grid-cols-[40px_minmax(0,1fr)_58px_68px_68px] items-center border-b border-white/35 ${altBg}`}
                        >
                          <div className="px-1 flex items-center justify-center">
                            <span
                              className={`inline-flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold tabular-nums ${
                                idx < 3 ? 'bg-[#24577C] text-[#FCD34D]' : 'text-[#475569]'
                              }`}
                            >
                              {idx + 1}
                            </span>
                          </div>
                          <div className="px-2 min-w-0 text-left">
                            <div className="font-semibold text-[#1D2B45] truncate leading-tight">
                              {row.name}
                            </div>
                          </div>
                          <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                            {formatNumberId(row.receipts)}
                          </span>
                          <span
                            className={`px-1 text-center font-bold tabular-nums whitespace-nowrap ${
                              uptAptSort === 'upt' ? 'text-[#237A63]' : 'text-[#1D293B]'
                            }`}
                          >
                            {formatDecimalId(row.upt)}
                          </span>
                          <span
                            className={`px-1 text-center font-bold tabular-nums whitespace-nowrap ${
                              uptAptSort === 'apt' ? 'text-[#1E4B6B]' : 'text-[#475569]'
                            }`}
                          >
                            {formatDecimalId(row.apt)}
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
      </section>
      </div>

      {/* Row 2+: Mobile (Basket Size -> Cluster Basket Size -> Kamus Kategori) | Desktop (Basket Size + Kamus Kategori, lalu Cluster Basket Size full-width 4 kolom kiri-ke-kanan) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* 3. Card Basket Size (Bulan Sebelumnya Tutup 1 Bulan Full · Running Text Scroll Up 5 Baris) */}
        <section className="order-1 lg:order-1 overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card flex flex-col gap-4">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug">
                Basket Size · {people.basketSize.monthLabel}
              </h2>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/60 border border-white/75 text-[11px] font-bold text-[#1E4B6B] whitespace-nowrap shrink-0">
                {basketItems.length} SMT
              </span>
            </div>

        {/* Store Basket Size KPI Summary (tanpa kolom Tertinggi) */}
        <div className="relative z-10 flex items-center justify-between gap-3 rounded-2xl bg-white/45 border border-white/65 px-4 py-3">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide whitespace-nowrap">
              Basket Size Store
            </div>
            <div className="mt-0.5 text-[19px] sm:text-[22px] font-extrabold text-[#1E4B6B] tabular-nums leading-tight">
              {formatCompactNoRp(people.basketSize.storeBasketSize)}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10.5px] font-semibold text-[#64748B] uppercase tracking-wide">
              Total Receipt Store
            </div>
            <div className="mt-0.5 text-sm font-bold text-[#1D2B45] tabular-nums">
              {formatNumberId(people.basketSize.totalReceipts)} Trx
            </div>
          </div>
        </div>

        {/* Table Keseluruhan SMT Running Text Scroll-Up tepat 5 Baris (5 x 42px = 210px): # | Nama SMT | Trx | Value | Basket Size */}
        <div className="relative z-10 w-full text-[10.5px] min-[390px]:text-[11.5px] sm:text-[12.5px] rounded-xl overflow-hidden isolate border border-white/45">
          <div className="grid grid-cols-[24px_minmax(0,1fr)_34px_56px_78px] sm:grid-cols-[34px_minmax(0,1fr)_48px_78px_96px] items-center rounded-t-[11px] bg-[#24577C]/92 text-white font-bold border-b border-white/25">
            <div className="py-2.5 px-1 text-center">#</div>
            <div className="py-2.5 px-1.5 sm:px-2 text-left">Nama SMT</div>
            <div className="py-2.5 px-1 text-center whitespace-nowrap">Trx</div>
            <div className="py-2.5 px-1 text-center whitespace-nowrap">Value</div>
            <div className="py-2.5 px-1 text-center whitespace-nowrap">Basket Size</div>
          </div>

          <div
            className={`scroll-up-viewport relative h-[210px] overflow-hidden rounded-b-[11px] bg-white/25 ${
              shouldScrollBasket
                ? '[mask-image:linear-gradient(to_bottom,transparent,black_10px,black_calc(100%-14px),transparent)]'
                : ''
            }`}
          >
            {basketItems.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-[#475569]">
                Belum ada data basket size periode {people.basketSize.monthLabel}.
              </div>
            ) : (
              <div
                key={people.basketSize.monthLabel}
                className={shouldScrollBasket ? 'animate-scroll-up' : ''}
                style={
                  shouldScrollBasket
                    ? { animationDuration: `${basketScrollDurationSec}s` }
                    : undefined
                }
              >
                {(shouldScrollBasket ? [0, 1] : [0]).map((passIdx) => (
                  <div key={passIdx} aria-hidden={passIdx === 1 || undefined}>
                    {basketItems.map((item, idx) => {
                      const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                      return (
                        <div
                          key={`${passIdx}-${item.nik || item.fullName}`}
                          className={`w-full h-[42px] grid grid-cols-[24px_minmax(0,1fr)_34px_56px_78px] sm:grid-cols-[34px_minmax(0,1fr)_48px_78px_96px] items-center border-b border-white/35 ${altBg}`}
                        >
                          <div className="px-0.5 flex items-center justify-center">
                            <span
                              className={`inline-flex items-center justify-center h-5 w-5 rounded-full text-[10px] font-bold tabular-nums ${
                                item.rank <= 3
                                  ? 'bg-[#24577C] text-[#FCD34D]'
                                  : 'text-[#475569]'
                              }`}
                            >
                              {item.rank}
                            </span>
                          </div>
                          <div className="px-1.5 sm:px-2 min-w-0 text-left">
                            <div className="font-semibold text-[#1D2B45] truncate leading-tight">
                              {item.name}
                            </div>
                          </div>
                          <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                            {formatNumberId(item.receipts)}
                          </span>
                          <span className="px-1 text-center font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                            {formatCompactNoRp(item.sales)}
                          </span>
                          <span className="px-1 text-center font-bold text-[#1E4B6B] tabular-nums whitespace-nowrap">
                            {formatCompactNoRp(item.basketSize)}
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
          </section>

          {/* 4. Card Cluster Basket Size (Auto-slide mulus ke kiri: Hijau -> Biru -> Kuning -> Merah, lebar proporsional nama karyawan) */}
          <section className="order-2 lg:order-3 lg:col-span-2 overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card flex flex-col gap-4">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

            <div className="relative z-10 flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug">
                Cluster Basket Size · {people.basketSize.monthLabel}
              </h2>
            </div>

            {/* Track auto-slide ke kiri tanpa putus (2 half identik × 2 set agar selalu penuh di layar lebar) */}
            <div className="relative z-10 scroll-left-viewport overflow-hidden py-0.5 [mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)]">
              <div className="animate-scroll-left cluster-slide-duration items-stretch">
                {[0, 1].map((halfIdx) => (
                  <div
                    key={halfIdx}
                    aria-hidden={halfIdx === 1 || undefined}
                    className="flex items-stretch shrink-0"
                  >
                    {[0, 1].map((repeatIdx) => (
                      <div
                        key={`${halfIdx}-${repeatIdx}`}
                        aria-hidden={repeatIdx === 1 || undefined}
                        className="flex items-stretch gap-2.5 sm:gap-3 pr-2.5 sm:pr-3 shrink-0"
                      >
                        {clusterConfigs.map((cluster) => (
                          <div
                            key={`${halfIdx}-${repeatIdx}-${cluster.id}`}
                            className={`shrink-0 w-max min-w-[138px] sm:min-w-[152px] rounded-2xl overflow-hidden backdrop-blur-md backdrop-saturate-150 border border-t-white/60 border-l-white/50 flex flex-col p-2 sm:p-2.5 gap-2 ${cluster.cardClass}`}
                          >
                            <div
                              className={`self-start inline-flex items-center gap-1.5 rounded-xl backdrop-blur-md border border-white/35 px-2.5 py-1 ${cluster.headerClass}`}
                            >
                              <span
                                className={`text-[11px] sm:text-xs font-extrabold tracking-wide leading-tight whitespace-nowrap ${cluster.labelShadowClass}`}
                              >
                                {cluster.label}
                              </span>
                              {cluster.items.length > 0 && (
                                <span
                                  className={`inline-flex items-center px-1.5 py-0.5 rounded-full backdrop-blur-sm border text-[10px] font-bold tabular-nums whitespace-nowrap shrink-0 ${cluster.badgeClass}`}
                                >
                                  {cluster.items.length} SMT
                                </span>
                              )}
                            </div>
                            <ol className="flex flex-col gap-1 flex-1 list-none">
                              {cluster.items.map((item) => (
                                <li
                                  key={`${halfIdx}-${repeatIdx}-${cluster.id}-${item.nik || item.fullName}`}
                                  className={`rounded-lg bg-white/25 backdrop-blur-sm border border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold leading-snug whitespace-nowrap ${cluster.itemTextClass}`}
                                >
                                  {item.name}
                                </li>
                              ))}
                            </ol>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </section>

        {/* 5. Card Kamus Departemen (Kombinasi Cross-Selling per Bulan: Living, Sleeping, Dining Zone) */}
        <section className="order-3 lg:order-2 overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/42 rounded-[24px] p-[22px] sm:p-6 border border-white/50 border-t-white/75 border-l-white/65 liquid-glass-card flex flex-col gap-4">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-14 liquid-glass-sheen" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-[#1D293B] leading-snug">
              Kamus Departemen
            </h2>

            {/* Zone Dropdown */}
            <div className="relative w-fit shrink-0 rounded-full bg-white/60 backdrop-blur-md border border-white/75 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85),0_4px_12px_rgba(24,18,12,0.08)]">
              <select
                aria-label="Pilih Zona Kamus Departemen"
                value={selectedZoneId}
                onChange={(e) => setSelectedZoneId(e.target.value as KamusZoneId)}
                className="h-9 pl-3.5 pr-8 rounded-full bg-transparent text-xs sm:text-sm font-bold text-[#1E4B6B] appearance-none focus:outline-none cursor-pointer"
              >
                <option value="living">Living Zone</option>
                <option value="sleeping">Sleeping Zone</option>
                <option value="dining">Dining Zone</option>
              </select>
              <ChevronDown
                className="h-3.5 w-3.5 text-[#1E4B6B] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>
          </div>

          {/* Monthly Cross-Selling Matrix: Pinned Kombinasi + Auto-Slide-Left Bulan + Pinned Total */}
          {activeZone && (
            <div className="relative z-10 w-full rounded-xl overflow-hidden isolate border border-white/45 bg-white/25 flex text-[11px] sm:text-xs">
              {/* Left Pinned Column: Kombinasi */}
              <div className="shrink-0 z-20 flex flex-col border-r border-white/35 bg-[#f4f1ec]/95">
                <div className="h-9 px-2.5 bg-[#24577C] text-white font-bold flex items-center whitespace-nowrap border-b border-white/25">
                  Kombinasi
                </div>
                {activeZone.pairs.map((pair, idx) => {
                  const stickyBg = idx % 2 === 1 ? 'bg-[#ebe6de]/95' : 'bg-[#f4f1ec]/95';
                  return (
                    <div
                      key={pair.id}
                      className={`h-12 px-2.5 flex flex-col justify-center border-b border-white/35 ${stickyBg}`}
                    >
                      <div className="font-bold text-[#1D2B45] leading-tight whitespace-nowrap">
                        {pair.label}
                      </div>
                      <div className="text-[10px] text-[#64748B] leading-tight whitespace-nowrap">
                        {pair.sublabel}
                      </div>
                    </div>
                  );
                })}
                <div className="h-10 px-2.5 bg-[#dfe5ec]/95 border-t border-[#24577C]/20 font-extrabold text-[#1D2B45] flex items-center whitespace-nowrap">
                  Total {activeZone.name}
                </div>
              </div>

              {/* Center Auto-Sliding Month Columns (Jan..Okt/Nov) */}
              <div className="flex-1 min-w-0 overflow-hidden scroll-left-viewport">
                <div className="animate-scroll-left kamus-month-slide-duration">
                  {[0, 1].map((dupIdx) => (
                    <div
                      key={dupIdx}
                      aria-hidden={dupIdx === 1}
                      className="flex shrink-0"
                    >
                      {people.kamusKategori.months.map((mObj) => {
                        const isSelected = people.kamusKategori.selectedMonth === mObj.month;
                        const totalM = activeZone.monthlyTotals[mObj.month] || 0;
                        return (
                          <div
                            key={`${dupIdx}-${mObj.month}`}
                            className="w-[46px] sm:w-[52px] shrink-0 flex flex-col"
                          >
                            {/* Month Header */}
                            <div
                              className={`h-9 px-1.5 flex items-center justify-center font-bold border-b border-white/25 whitespace-nowrap ${
                                isSelected
                                  ? 'bg-[#24577C] text-[#FCD34D]'
                                  : 'bg-[#24577C]/92 text-white'
                              }`}
                            >
                              {mObj.label}
                            </div>

                            {/* Pair Counts */}
                            {activeZone.pairs.map((pair, idx) => {
                              const count = pair.monthly[mObj.month] || 0;
                              const altBg = idx % 2 === 1 ? 'bg-white/22' : 'bg-white/42';
                              return (
                                <div
                                  key={`${dupIdx}-${mObj.month}-${pair.id}`}
                                  className={`h-12 px-1.5 flex items-center justify-center tabular-nums border-b border-white/35 whitespace-nowrap ${
                                    isSelected
                                      ? 'bg-amber-200/45 font-extrabold text-[#1E4B6B]'
                                      : `${altBg} ${count > 0 ? 'font-semibold text-[#1D293B]' : 'text-[#94A3B8]'}`
                                  }`}
                                >
                                  {count}
                                </div>
                              );
                            })}

                            {/* Month Footer Total */}
                            <div
                              className={`h-10 px-1.5 flex items-center justify-center font-extrabold tabular-nums border-t border-[#24577C]/20 whitespace-nowrap ${
                                isSelected
                                  ? 'bg-amber-200/55 text-[#1E4B6B]'
                                  : 'bg-[#24577C]/12 text-[#1E4B6B]'
                              }`}
                            >
                              {totalM}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Pinned Column: Total */}
              <div className="shrink-0 z-20 w-[52px] sm:w-[58px] flex flex-col border-l border-white/40 bg-[#f4f1ec]/95">
                <div className="h-9 px-2 bg-[#24577C] text-white font-bold flex items-center justify-center whitespace-nowrap border-b border-white/25">
                  Total
                </div>
                {activeZone.pairs.map((pair, idx) => {
                  const stickyBg = idx % 2 === 1 ? 'bg-[#ebe6de]/95' : 'bg-[#f4f1ec]/95';
                  return (
                    <div
                      key={`total-${pair.id}`}
                      className={`h-12 px-2 flex items-center justify-center font-extrabold text-[#1E4B6B] tabular-nums border-b border-white/35 whitespace-nowrap ${stickyBg}`}
                    >
                      {formatNumberId(pair.totalCount)}
                    </div>
                  );
                })}
                <div className="h-10 px-2 bg-[#dfe5ec]/95 border-t border-[#24577C]/20 font-extrabold text-[#237A63] tabular-nums flex items-center justify-center whitespace-nowrap">
                  {formatNumberId(activeZone.totalCount)}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
