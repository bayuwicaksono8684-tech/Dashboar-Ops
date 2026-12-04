import { useState } from 'react';
import { formatPercentId, formatRupiahHalfUp } from '../lib/sheetsApi';

export interface MonthlyChartRow {
  month: number;
  label: string;
  salesGross: number;
  target: number;
  achievementPct: number;
}

interface MonthlyTrendChartProps {
  rows: MonthlyChartRow[];
  activePeriode: string;
  onSelectMonth?: (monthStr: string) => void;
}

const MONTH_SHORT: Record<number, string> = {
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

function formatAxisValue(val: number): string {
  if (val <= 0) return '0';
  if (val >= 1_000_000_000) {
    const m = val / 1_000_000_000;
    const formatted = m >= 10 ? m.toFixed(0) : m.toFixed(1).replace('.', ',');
    return `${formatted} M`;
  }
  const jt = val / 1_000_000;
  const formatted = jt >= 100 ? jt.toFixed(0) : jt.toFixed(1).replace('.', ',');
  return `${formatted} jt`;
}

function getAchievementColor(pct: number): string {
  if (pct >= 100) return 'text-[#369E83]';
  if (pct >= 65) return 'text-[#E58A20]';
  return 'text-[#DC2626]';
}

export function MonthlyTrendChart({
  rows,
  activePeriode,
  onSelectMonth,
}: MonthlyTrendChartProps) {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  if (rows.length === 0) return null;

  const activeNumeric = parseInt(activePeriode, 10);
  const defaultFocusMonth =
    rows.find((r) => r.month === activeNumeric)?.month ?? rows[rows.length - 1].month;
  const focusedMonth = hoveredMonth ?? defaultFocusMonth;
  const focusedRow = rows.find((r) => r.month === focusedMonth) ?? rows[rows.length - 1];

  const firstShort = MONTH_SHORT[rows[0].month] ?? rows[0].label;
  const lastShort = MONTH_SHORT[rows[rows.length - 1].month] ?? rows[rows.length - 1].label;
  const rangeLabel =
    rows.length === 1 ? rows[0].label : `${firstShort} – ${lastShort} 2026`;

  const svgWidth = 480;
  const svgHeight = 196;
  const padL = 50;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = svgWidth - padL - padR;
  const plotH = svgHeight - padT - padB;

  const rawMax = Math.max(
    1,
    ...rows.map((r) => Math.max(r.salesGross, r.target))
  );
  const yMax = rawMax * 1.12;
  const yTicks = [0, 0.33, 0.66, 1];

  const getX = (idx: number) => {
    if (rows.length === 1) return padL + plotW / 2;
    return padL + (idx / (rows.length - 1)) * plotW;
  };

  const getY = (val: number) => {
    const ratio = Math.max(0, Math.min(1, val / yMax));
    return padT + plotH - ratio * plotH;
  };

  const salesPoints = rows.map((r, i) => ({ x: getX(i), y: getY(r.salesGross), row: r }));
  const targetPoints = rows.map((r, i) => ({ x: getX(i), y: getY(r.target), row: r }));

  const buildPolyline = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  const salesLine = buildPolyline(salesPoints);
  const targetLine = buildPolyline(targetPoints);

  const areaPath =
    salesPoints.length > 1
      ? `M ${salesPoints[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} ` +
        salesPoints.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
        ` L ${salesPoints[salesPoints.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';

  const hitColWidth = rows.length > 1 ? plotW / (rows.length - 1) : plotW;

  return (
    <div className="pt-3 border-t border-white/45 space-y-2.5">
      {/* Legend (Left-aligned) */}
      <div className="flex items-center justify-start gap-3.5 text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1D293B]">
          <span className="w-3 h-0.5 bg-[#24577C] rounded-full inline-block" />
          Sales
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-[#1D293B]">
          <span className="w-3 border-t-2 border-dashed border-[#E58A20] inline-block" />
          Target
        </span>
      </div>

      {/* Focused Month Summary Strip (1 Baris) */}
      <div className="flex items-center justify-between gap-1.5 bg-white/40 backdrop-blur-md border border-white/55 rounded-xl px-2.5 sm:px-3 py-2 text-[10px] min-[380px]:text-[11px] sm:text-xs tabular-nums whitespace-nowrap overflow-hidden">
        <span className="font-bold text-[#1D2B45] shrink-0">{focusedRow.label}</span>
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
          <span className="text-[#1D293B] shrink-0">
            Sales:{' '}
            <strong className="text-[#1E4B6B]">
              {formatRupiahHalfUp(focusedRow.salesGross, 'jt')}
            </strong>
          </span>
          <span className="text-[#475569] shrink-0">
            Target:{' '}
            <strong className="text-[#1D293B]">
              {formatRupiahHalfUp(focusedRow.target, 'jt')}
            </strong>
            <span className="text-[#475569]"> - </span>
            <span className={`font-extrabold ${getAchievementColor(focusedRow.achievementPct)}`}>
              {formatPercentId(focusedRow.achievementPct)}
            </span>
          </span>
        </div>
      </div>

      {/* Responsive SVG Line Chart */}
      <div className="w-full">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Grafik garis pencapaian Sales vs Target periode ${rangeLabel}`}
        >
          <defs>
            <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#24577C" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#24577C" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {yTicks.map((t) => {
            const val = yMax * t;
            const y = padT + plotH - t * plotH;
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={svgWidth - padR}
                  y2={y}
                  stroke={t === 0 ? 'rgba(29, 43, 69, 0.22)' : 'rgba(29, 43, 69, 0.11)'}
                  strokeWidth={1}
                  strokeDasharray={t === 0 ? undefined : '3 3'}
                />
                <text
                  x={padL - 6}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-[#334155] text-[10px] font-medium tabular-nums"
                >
                  {formatAxisValue(val)}
                </text>
              </g>
            );
          })}

          {/* Focused Vertical Guide Line */}
          {salesPoints.map((pt) =>
            pt.row.month === focusedMonth ? (
              <line
                key={`guide-${pt.row.month}`}
                x1={pt.x}
                y1={padT}
                x2={pt.x}
                y2={padT + plotH}
                stroke="#24577C"
                strokeOpacity={0.22}
                strokeWidth={1.5}
                strokeDasharray="3 3"
              />
            ) : null
          )}

          {/* Sales Area Fill */}
          {areaPath && <path d={areaPath} fill="url(#salesAreaGrad)" />}

          {/* Target Line (Orange Dashed) */}
          {targetPoints.length > 1 && (
            <polyline
              fill="none"
              stroke="#E58A20"
              strokeWidth={2}
              strokeDasharray="5 4"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={targetLine}
            />
          )}

          {/* Sales Line (Navy/Blue Solid) */}
          {salesPoints.length > 1 && (
            <polyline
              fill="none"
              stroke="#24577C"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={salesLine}
            />
          )}

          {/* Data Dots */}
          {targetPoints.map((pt) => {
            const isFocused = pt.row.month === focusedMonth;
            return (
              <circle
                key={`t-${pt.row.month}`}
                cx={pt.x}
                cy={pt.y}
                r={isFocused ? 4 : 2.5}
                fill="#FFFFFF"
                stroke="#E58A20"
                strokeWidth={isFocused ? 2 : 1.5}
              />
            );
          })}

          {salesPoints.map((pt) => {
            const isFocused = pt.row.month === focusedMonth;
            return (
              <circle
                key={`s-${pt.row.month}`}
                cx={pt.x}
                cy={pt.y}
                r={isFocused ? 5 : 3.2}
                fill={isFocused ? '#24577C' : '#FFFFFF'}
                stroke="#24577C"
                strokeWidth={2}
              />
            );
          })}

          {/* X-Axis Month Labels */}
          {salesPoints.map((pt) => {
            const isFocused = pt.row.month === focusedMonth;
            return (
              <text
                key={`x-${pt.row.month}`}
                x={pt.x}
                y={svgHeight - 6}
                textAnchor="middle"
                className={`text-[10px] ${
                  isFocused ? 'fill-[#1D2B45] font-bold' : 'fill-[#334155] font-medium'
                }`}
              >
                {MONTH_SHORT[pt.row.month] ?? pt.row.label}
              </text>
            );
          })}

          {/* Invisible Interactive Hit Columns */}
          {salesPoints.map((pt, idx) => {
            const xStart =
              rows.length === 1
                ? padL
                : idx === 0
                  ? padL - 6
                  : pt.x - hitColWidth / 2;
            const w =
              rows.length === 1
                ? plotW
                : idx === 0 || idx === rows.length - 1
                  ? hitColWidth / 2 + 6
                  : hitColWidth;
            return (
              <rect
                key={`hit-${pt.row.month}`}
                x={xStart}
                y={padT}
                width={Math.max(16, w)}
                height={plotH + padB}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredMonth(pt.row.month)}
                onMouseLeave={() => setHoveredMonth(null)}
                onClick={() => {
                  setHoveredMonth(pt.row.month);
                  onSelectMonth?.(String(pt.row.month));
                }}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
