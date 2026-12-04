import { useState } from 'react';
import { formatNumberId, formatPercentId, formatRupiahCompact } from '../lib/sheetsApi';

interface CmhSlice {
  label: string;
  amount: number;
  pct: number;
  color: string;
}

interface CmhDonutChartProps {
  centerLabel: string;
  items: CmhSlice[];
  valueMode?: 'currency' | 'sku';
  compact?: boolean;
}

interface NeonTheme {
  base: string;
  light: string;
  glowRgba: string;
}

const CMH_NEON_MAP: Record<string, NeonTheme> = {
  Core: {
    base: '#087BFF',
    light: '#47A4FF',
    glowRgba: 'rgba(8, 123, 255, 0.38)',
  },
  Medium: {
    base: '#FF8A00',
    light: '#FFB547',
    glowRgba: 'rgba(255, 138, 0, 0.38)',
  },
  High: {
    base: '#00DFA5',
    light: '#4DF3C6',
    glowRgba: 'rgba(0, 223, 165, 0.36)',
  },
};

export function CmhDonutChart({
  centerLabel,
  items,
  valueMode = 'currency',
  compact = false,
}: CmhDonutChartProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  const paletteItems = items.map((item) => {
    const theme = CMH_NEON_MAP[item.label] ?? {
      base: item.color,
      light: item.color,
      glowRgba: 'rgba(36, 87, 124, 0.3)',
    };
    return {
      ...item,
      color: theme.base,
      lightColor: theme.light,
      glowRgba: theme.glowRgba,
    };
  });

  const maxPct = Math.max(10, ...paletteItems.map((i) => i.pct));
  const yScaleMax = Math.min(100, Math.max(25, Math.ceil(maxPct / 10) * 10));

  const formatSubValue = (amount: number) => {
    if (valueMode === 'sku') {
      return `${formatNumberId(amount)} SKU`;
    }
    return formatRupiahCompact(amount, 'jt').replace('Jt', 'jt');
  };

  return (
    <div
      className={
        compact
          ? 'w-full flex flex-row items-center justify-center gap-2.5 md:gap-3.5 lg:gap-2 xl:gap-3.5'
          : 'w-full flex flex-row items-center justify-center gap-3.5 min-[400px]:gap-5 sm:gap-7'
      }
    >
      {/* Vertical Bar Chart (Modern Neon Glow Smooth) */}
      <div
        className={
          compact
            ? 'relative shrink-0 w-full max-w-[148px] md:w-[132px] lg:w-[114px] xl:w-[132px] pt-1'
            : 'relative shrink-0 w-[142px] min-[400px]:w-[162px] sm:w-[196px] pt-1'
        }
        role="img"
        aria-label={`Grafik batang vertikal ${valueMode === 'sku' ? 'Inventory' : 'Penjualan'} CMH ${centerLabel}`}
      >
        {/* Plot Area */}
        <div className="relative h-[122px] flex items-end justify-between gap-1.5 sm:gap-2 lg:gap-1 xl:gap-2 px-1 pb-0 border-b border-[#1D2B45]/20">
          {/* Subtle Horizontal Gridlines */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 bottom-0 flex flex-col justify-between"
            aria-hidden="true"
          >
            <div className="border-t border-dashed border-[#1D2B45]/12" />
            <div className="border-t border-dashed border-[#1D2B45]/12" />
            <div className="border-t border-dashed border-[#1D2B45]/12" />
            <div />
          </div>

          {paletteItems.map((item) => {
            const isActive = hovered === item.label;
            const isDimmed = hovered !== null && !isActive;
            const maxBarPx = 92;
            const barHeightPx =
              item.pct <= 0
                ? 4
                : Math.max(6, Math.min(maxBarPx, Math.round((item.pct / yScaleMax) * maxBarPx)));

            return (
              <button
                key={item.label}
                type="button"
                onMouseEnter={() => setHovered(item.label)}
                onMouseLeave={() => setHovered(null)}
                onClick={() =>
                  setHovered((prev) => (prev === item.label ? null : item.label))
                }
                className="relative z-10 flex-1 h-full flex flex-col items-center justify-end group focus:outline-none cursor-pointer"
                aria-label={`${item.label} ${formatPercentId(item.pct)}`}
              >
                {/* Percentage Label + Vertical Glowing Bar */}
                <div className="w-full flex flex-col items-center justify-end h-[116px]">
                  <span
                    className={`mb-1 ${
                      compact
                        ? 'text-[9px] sm:text-[9.5px] xl:text-[10px]'
                        : 'text-[10px] sm:text-[11px]'
                    } leading-none tracking-tight tabular-nums whitespace-nowrap transition-all duration-200 ${
                      isActive
                        ? 'font-bold text-[#1D2B45] scale-105'
                        : item.pct <= 0
                          ? 'font-medium text-[#64748B]'
                          : 'font-semibold text-[#1D293B]'
                    }`}
                    style={{ opacity: isDimmed ? 0.55 : 1 }}
                  >
                    {formatPercentId(item.pct)}
                  </span>
                  <div
                    className={`${
                      compact ? 'w-6 lg:w-5 xl:w-7' : 'w-6 min-[400px]:w-7 sm:w-8'
                    } rounded-t-[8px] transition-all duration-300 ease-out ${
                      item.pct <= 0 ? 'rounded-t-[3px]' : ''
                    }`}
                    style={{
                      height: `${barHeightPx}px`,
                      background:
                        item.pct <= 0
                          ? '#E2E8F0'
                          : `linear-gradient(to top, ${item.color}, ${item.lightColor})`,
                      boxShadow:
                        item.pct <= 0
                          ? 'none'
                          : isActive
                            ? `0 0 14px ${item.glowRgba}, 0 2px 6px rgba(29, 43, 69, 0.14)`
                            : `0 0 9px ${item.glowRgba}, 0 1px 3px rgba(29, 43, 69, 0.08)`,
                      opacity: isDimmed ? 0.45 : 1,
                      transform: isActive && item.pct > 0 ? 'scaleX(1.06)' : 'scaleX(1)',
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* X-Axis Category Labels */}
        <div className="mt-1.5 flex items-center justify-between gap-1 px-1">
          {paletteItems.map((item) => {
            const isActive = hovered === item.label;
            return (
              <span
                key={`x-${item.label}`}
                className={`flex-1 text-center text-[10px] truncate transition-colors ${
                  isActive ? 'font-bold text-[#1D2B45]' : 'font-medium text-[#334155]'
                }`}
              >
                {item.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Index Persentase CMH — Disembunyikan di tampilan HP (< md), tetap tampil di Desktop (md+) */}
      <div className="hidden md:block shrink-0 space-y-[5px]">
        {paletteItems.map((item) => {
          const isActive = hovered === item.label;
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHovered(item.label)}
              onMouseLeave={() => setHovered(null)}
              onClick={() =>
                setHovered((prev) => (prev === item.label ? null : item.label))
              }
              className={`flex items-start gap-1.5 rounded-lg px-1 py-0.5 transition-colors cursor-pointer ${
                isActive ? 'bg-white/55 shadow-xs' : 'hover:bg-white/35'
              }`}
            >
              <span
                className="mt-[3px] h-2 w-2 rounded-full shrink-0 transition-transform duration-200"
                style={{
                  backgroundColor: item.color,
                  boxShadow: `0 0 6px ${item.glowRgba}`,
                  transform: isActive ? 'scale(1.18)' : 'scale(1)',
                }}
                aria-hidden="true"
              />
              <div className="min-w-0 text-[10px] leading-[1.3]">
                <div className="flex items-baseline gap-x-1 whitespace-nowrap">
                  <span className="font-medium text-[#1D293B]">{item.label}</span>
                  <span className="font-bold text-[#1D2B45] tabular-nums">
                    {formatPercentId(item.pct)}
                  </span>
                </div>
                <div className="text-[#475569] tabular-nums whitespace-nowrap">
                  {formatSubValue(item.amount)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
