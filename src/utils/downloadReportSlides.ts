import type { DownloadReportPayload } from '../types/dashboard';

export type DownloadSlideKey =
  | 'pencapaian'
  | 'people'
  | 'furnipro_comser'
  | 'ruparupa'
  | 'smt_dept_bottom'
  | 'smt_dept_top'
  | 'tren_desember'
  | 'tren_desember_sales'
  | 'tren_desember_yoy'
  | 'cluster_2025_2026'
  | 'weekly_smt'
  | 'weekly_store';

const SLIDE_W = 1920;
const SLIDE_H = 1080;
const SLIDE_TEMPLATE_URL =
  '/assets/aistudio/file_00000000b5ac82119a03025059b14e0f_4542f06c.png';

// Official Corporate Executive Palette matching Spark 2027 / HCI template
const NAVY = '#0F294A';
const NAVY_MID = '#163A66';
const ROYAL = '#1D4ED8';
const ROYAL_LIGHT = '#3B82F6';
const EMERALD = '#0E8A6D';
const EMERALD_SOFT = '#DCFCE7';
const AMBER = '#D97706';
const AMBER_SOFT = '#FEF3C7';
const CRIMSON = '#DC2626';
const CRIMSON_SOFT = '#FEE2E2';
const BLUE_SOFT = '#DBEAFE';
const SLATE_DARK = '#1E293B';
const SLATE_TEXT = '#475569';
const SLATE_MUTED = '#64748B';
const BORDER_SOFT = '#D9E4F2';
const BG_PANEL = '#F8FAFC';

const FONT_FAMILY =
  '"Plus Jakarta Sans", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif';

let cachedTemplatePromise: Promise<HTMLImageElement | null> | null = null;

function loadSlideTemplateImage(): Promise<HTMLImageElement | null> {
  if (cachedTemplatePromise) return cachedTemplatePromise;
  cachedTemplatePromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      cachedTemplatePromise = null;
      resolve(null);
    };
    img.src = SLIDE_TEMPLATE_URL;
  });
  return cachedTemplatePromise;
}

function fmtNum(val: number): string {
  return Math.round(val || 0).toLocaleString('id-ID');
}

function fmtPct(val: number, decimals = 1): string {
  return `${(val || 0).toFixed(decimals).replace('.', ',')}%`;
}

function fmtSignedPct(val: number): string {
  const sign = val > 0 ? '+' : '';
  return `${sign}${(val || 0).toFixed(1).replace('.', ',')}%`;
}

function fmtRpShort(val: number): string {
  const n = Number(val || 0);
  if (n === 0) return 'Rp0';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    const jt = abs / 1_000_000;
    const dec = jt >= 100 ? 1 : 2;
    return `${sign}Rp${jt.toFixed(dec).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1')} Jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    if (rb >= 1_000) {
      return `${sign}Rp${(abs / 1_000_000).toFixed(2).replace('.', ',')} Jt`;
    }
    return `${sign}Rp${rb.toLocaleString('id-ID')} Rb`;
  }
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
}

function fmtRpUltra(val: number): string {
  const abs = Math.abs(val || 0);
  if (abs === 0) return '0';
  if (abs >= 1_000_000_000) return `${(abs / 1_000_000_000).toFixed(2).replace('.', ',')}M`;
  if (abs >= 1_000_000) {
    const jt = abs / 1_000_000;
    return `${jt.toFixed(jt >= 10 ? 1 : 2).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1')}Jt`;
  }
  if (abs >= 1_000) return `${Math.round(abs / 1_000)}Rb`;
  return `${Math.round(abs)}`;
}

function fmtSqm(val: number, decimals = 2): string {
  return `${((val || 0) / 1_000_000).toFixed(decimals).replace('.', ',')} Jt/m²`;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | { tl: number; tr: number; br: number; bl: number }
) {
  const rad = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
  ctx.beginPath();
  ctx.moveTo(x + rad.tl, y);
  ctx.lineTo(x + w - rad.tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad.tr);
  ctx.lineTo(x + w, y + h - rad.br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad.br, y + h);
  ctx.lineTo(x + rad.bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad.bl);
  ctx.lineTo(x, y + rad.tl);
  ctx.quadraticCurveTo(x, y, x + rad.tl, y);
  ctx.closePath();
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 16,
  fill: string | CanvasGradient = '#FFFFFF',
  borderColor = BORDER_SOFT
) {
  ctx.save();
  ctx.shadowColor = 'rgba(15, 41, 74, 0.07)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 4;
  drawRoundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();

  if (borderColor) {
    drawRoundRect(ctx, x, y, w, h, radius);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string {
  if (!text) return '';
  if (ctx.measureText(text).width <= maxW) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxW) {
    s = s.slice(0, -1);
  }
  return `${s}…`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines = 4): string[] {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width <= maxW) {
      cur = test;
    } else if (lines.length < maxLines - 1) {
      if (cur) lines.push(cur);
      cur = w;
    } else {
      const remainder = cur ? `${cur} ${words.slice(i).join(' ')}` : words.slice(i).join(' ');
      lines.push(truncateText(ctx, remainder, maxW));
      cur = '';
      break;
    }
  }
  if (cur && lines.length < maxLines) {
    lines.push(truncateText(ctx, cur, maxW));
  }
  return lines;
}

async function createBaseSlideCanvas(
  title: string,
  metaSubtitle: string,
  opts?: { titleFontSize?: number }
): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }> {
  const canvas = document.createElement('canvas');
  canvas.width = SLIDE_W;
  canvas.height = SLIDE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);

  const tpl = await loadSlideTemplateImage();
  if (tpl) {
    ctx.drawImage(tpl, 0, 0, SLIDE_W, SLIDE_H);
  } else {
    // Fallback corporate divider & bottom bar if template ever fails
    const grad = ctx.createLinearGradient(0, 0, 1400, 0);
    grad.addColorStop(0, '#EA580C');
    grad.addColorStop(1, '#1D4ED8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 102, 1400, 6);
    ctx.fillStyle = NAVY;
    ctx.fillRect(0, 980, SLIDE_W, 100);
  }

  // Title strictly inside measured white top-header zone (x=344..1380, y=24..88)
  ctx.fillStyle = NAVY;
  let titleSize = opts?.titleFontSize ?? 38;
  ctx.font = `800 ${titleSize}px ${FONT_FAMILY}`;
  while (titleSize > 24 && ctx.measureText(title).width > 1030) {
    titleSize -= 1;
    ctx.font = `800 ${titleSize}px ${FONT_FAMILY}`;
  }
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(truncateText(ctx, title, 1030), 346, 58);

  // Meta strip strictly inside white strip below divider & left of Spark 2027 logo (x=46..1435, y=126..164)
  ctx.fillStyle = SLATE_TEXT;
  ctx.font = `600 19px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(truncateText(ctx, metaSubtitle, 1380), 48, 146);

  return { canvas, ctx };
}

function drawKpiCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    label: string;
    value: string;
    sub: string;
    accent: string;
    subColor?: string;
    highlightBg?: boolean;
  }
) {
  if (opts.highlightBg) {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, NAVY);
    grad.addColorStop(1, NAVY_MID);
    drawCard(ctx, x, y, w, h, 16, grad, '');
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = `600 16px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText(truncateText(ctx, opts.label, w - 36), x + 20, y + 14);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 32px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, opts.value, w - 36), x + 20, y + 38);

    ctx.fillStyle = '#FCD34D';
    ctx.font = `600 15px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, opts.sub, w - 36), x + 20, y + 78);
    return;
  }

  drawCard(ctx, x, y, w, h, 16, '#FFFFFF', BORDER_SOFT);
  // Subtle top hairline accent bar
  drawRoundRect(ctx, x + 20, y + 12, 42, 4, 2);
  ctx.fillStyle = opts.accent;
  ctx.fill();

  ctx.fillStyle = SLATE_MUTED;
  ctx.font = `600 15.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(truncateText(ctx, opts.label, w - 40), x + 20, y + 22);

  ctx.fillStyle = NAVY;
  ctx.font = `800 30px ${FONT_FAMILY}`;
  ctx.fillText(truncateText(ctx, opts.value, w - 40), x + 20, y + 44);

  ctx.fillStyle = opts.subColor || SLATE_TEXT;
  ctx.font = `600 14.5px ${FONT_FAMILY}`;
  ctx.fillText(truncateText(ctx, opts.sub, w - 40), x + 20, y + 81);
}

function drawInsightReviewPanel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    insightTitle: string;
    insights: string[];
    reviewTitle: string;
    reviews: string[];
    topHeaderSlot?: (startY: number) => number;
  }
) {
  drawCard(ctx, x, y, w, h, 18, '#FFFFFF', BORDER_SOFT);
  const padX = 24;
  const innerW = w - padX * 2;
  let curY = y + 20;

  if (opts.topHeaderSlot) {
    curY = opts.topHeaderSlot(curY);
  }

  // Insights section
  ctx.fillStyle = NAVY;
  ctx.font = `800 20px ${FONT_FAMILY}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillText(opts.insightTitle, x + padX, curY);
  curY += 32;

  const maxInsightY = y + h * 0.54;
  ctx.font = `500 14.5px ${FONT_FAMILY}`;
  opts.insights.forEach((text, idx) => {
    if (curY > maxInsightY) return;
    // Number circle
    ctx.beginPath();
    ctx.arc(x + padX + 11, curY + 10, 11, 0, Math.PI * 2);
    ctx.fillStyle = BLUE_SOFT;
    ctx.fill();
    ctx.fillStyle = ROYAL;
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), x + padX + 11, curY + 10.5);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `500 14.5px ${FONT_FAMILY}`;
    const lines = wrapLines(ctx, text, innerW - 32, 4);
    lines.forEach((line, lIdx) => {
      ctx.fillText(line, x + padX + 30, curY + lIdx * 19.5);
    });
    curY += lines.length * 19.5 + 10;
  });

  // Hairline divider
  const divY = Math.max(curY + 4, y + h * 0.53);
  ctx.strokeStyle = BORDER_SOFT;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + padX, divY);
  ctx.lineTo(x + w - padX, divY);
  ctx.stroke();

  // Reviews section
  let revY = divY + 14;
  ctx.fillStyle = EMERALD;
  ctx.font = `800 19px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(opts.reviewTitle, x + padX, revY);
  revY += 30;

  opts.reviews.forEach((text, idx) => {
    if (revY > y + h - 22) return;
    drawRoundRect(ctx, x + padX, revY + 1, 22, 22, 6);
    ctx.fillStyle = EMERALD_SOFT;
    ctx.fill();
    ctx.fillStyle = EMERALD;
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`R${idx + 1}`, x + padX + 11, revY + 12.5);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `500 14.5px ${FONT_FAMILY}`;
    const lines = wrapLines(ctx, text, innerW - 32, 4);
    lines.forEach((line, lIdx) => {
      if (revY + lIdx * 19.5 <= y + h - 16) {
        ctx.fillText(line, x + padX + 30, revY + lIdx * 19.5);
      }
    });
    revY += lines.length * 19.5 + 9;
  });
}

// ============================================================================
// SLIDE 1: PENCAPAIAN BULAN SEBELUMNYA VS PRODUKTIVITAS SQM + INSIGHT & REVIEW
// ============================================================================
export async function renderPencapaianSqmSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const d = report.pencapaianVsSqm;
  const { canvas, ctx } = await createBaseSlideCanvas(
    'Pencapaian vs Produktivitas SQM',
    `Periode ${d.prevMonthFullLabel}  ·  Pembanding ${d.priorMonthLabel} & ${d.ytdLabel}  ·  Total Area ${fmtNum(d.storeAreaSqm)} m²`
  );

  // Top KPI Strip (y=180..286)
  const kpiY = 180;
  const kpiH = 106;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Pencapaian Store Nett (${d.prevMonthLabel})`,
    value: `${fmtRpShort(d.storeSalesNet)} · ${fmtPct(d.storeAchievementPct)}`,
    sub: `Target ${fmtRpShort(d.storeTarget)} · MoM ${fmtSignedPct(d.momGrowthPct)} vs ${d.priorMonthLabel}`,
    accent: NAVY,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: `Produktivitas SQM Store (${d.prevMonthLabel})`,
    value: fmtSqm(d.storeProductivitySqm),
    sub: `Nett ${fmtRpShort(d.storeSalesNet)} / ${fmtNum(d.storeAreaSqm)} m²`,
    accent: ROYAL,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: 'Departemen ≥ 2 Jt/m² & Capai Target',
    value: `${d.over2JtCount} Dept ≥ 2 Jt/m²`,
    sub: `${d.achieved100Count} dari ${d.departments.length} Dept mencapai ≥100% target`,
    accent: EMERALD,
    subColor: EMERALD,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: `Pencapaian YTD Nett (${d.ytdLabel})`,
    value: `${fmtRpShort(d.ytdSalesGross)} · ${fmtPct(d.ytdAchievementPct)}`,
    sub: `Target YTD ${fmtRpShort(d.ytdTarget)}`,
    accent: AMBER,
    subColor: d.ytdAchievementPct >= 100 ? EMERALD : AMBER,
  });

  // Main Body (y=302..946, h=644)
  const bodyY = 302;
  const bodyH = 644;
  const leftW = 1172;
  const rightX = 46 + leftW + 18;
  const rightW = 1874 - rightX;

  // LEFT TOP: Quadrant Scatter Chart (Pencapaian % vs Produktivitas SQM)
  const chartH = 342;
  drawCard(ctx, 46, bodyY, leftW, chartH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 20px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Matriks Kuadran: Pencapaian (%) vs Produktivitas SQM (${d.prevMonthLabel})`, 68, bodyY + 16);

  // Legend top-right of chart
  const qLegend = [
    { label: 'Star (Ach ≥100% & SQM ≥Store)', color: EMERALD },
    { label: 'Ach ≥100% · SQM <Store', color: ROYAL },
    { label: 'Ach <100% · SQM ≥Store', color: AMBER },
    { label: 'Prioritas Fokus', color: CRIMSON },
  ];
  let legX = 68;
  const legY = bodyY + 46;
  ctx.font = `600 13px ${FONT_FAMILY}`;
  for (const ql of qLegend) {
    ctx.beginPath();
    ctx.arc(legX + 6, legY + 7, 5, 0, Math.PI * 2);
    ctx.fillStyle = ql.color;
    ctx.fill();
    ctx.fillStyle = SLATE_TEXT;
    ctx.textBaseline = 'middle';
    ctx.fillText(ql.label, legX + 16, legY + 7.5);
    legX += ctx.measureText(ql.label).width + 36;
  }

  const plotX = 118;
  const plotY = bodyY + 74;
  const plotW = leftW - 102;
  const plotH = chartH - 118;

  const validDepts = d.departments.filter((x) => x.target > 0 || x.productivitySqm > 0);
  const maxAch = Math.max(150, ...validDepts.map((x) => Math.min(240, x.achievementPct * 1.1)));
  const maxSqm = Math.max(3_200_000, ...validDepts.map((x) => x.productivitySqm * 1.15));

  const mapX = (ach: number) => plotX + (Math.min(maxAch, Math.max(0, ach)) / maxAch) * plotW;
  const mapY = (sqm: number) => plotY + plotH - (Math.min(maxSqm, Math.max(0, sqm)) / maxSqm) * plotH;

  // Subtle quadrant backgrounds
  const x100 = mapX(100);
  const yAvg = mapY(d.storeProductivitySqm);

  // Star quadrant (top-right)
  ctx.fillStyle = 'rgba(14, 138, 109, 0.06)';
  ctx.fillRect(x100, plotY, plotX + plotW - x100, yAvg - plotY);
  // Focus quadrant (bottom-left)
  ctx.fillStyle = 'rgba(220, 38, 38, 0.045)';
  ctx.fillRect(plotX, yAvg, x100 - plotX, plotY + plotH - yAvg);

  // Grid lines
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gy = plotY + (plotH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();

    const sqmVal = maxSqm * (1 - i / 4);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${(sqmVal / 1_000_000).toFixed(1).replace('.', ',')} Jt`, plotX - 10, gy);
  }
  const xTicks = [0, 50, 100, 150, Math.round(maxAch / 50) * 50].filter(
    (v, idx, arr) => v <= maxAch && arr.indexOf(v) === idx
  );
  for (const xt of xTicks) {
    const gx = mapX(xt);
    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(gx, plotY);
    ctx.lineTo(gx, plotY + plotH);
    ctx.stroke();

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`${xt}%`, gx, plotY + plotH + 8);
  }

  // Reference dashed lines: 100% target & Store Avg SQM
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x100, plotY);
  ctx.lineTo(x100, plotY + plotH);
  ctx.stroke();

  ctx.strokeStyle = ROYAL;
  ctx.beginPath();
  ctx.moveTo(plotX, yAvg);
  ctx.lineTo(plotX + plotW, yAvg);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = ROYAL;
  ctx.font = `700 12px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`Avg Store ${fmtSqm(d.storeProductivitySqm)}`, plotX + plotW - 6, yAvg - 4);

  ctx.fillStyle = NAVY;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Target 100%', x100 + 6, plotY + 4);

  // Plot department points with collision-aware label offsets
  const placedLabels: Array<{ x: number; y: number }> = [];
  for (const dept of validDepts) {
    const px = mapX(dept.achievementPct);
    const py = mapY(dept.productivitySqm);
    const radius = Math.max(6, Math.min(13, 5 + Math.sqrt(dept.areaSqm) * 0.42));
    const color =
      dept.quadrant === 'star'
        ? EMERALD
        : dept.quadrant === 'high_ach_low_sqm'
          ? ROYAL
          : dept.quadrant === 'low_ach_high_sqm'
            ? AMBER
            : CRIMSON;

    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.86;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Label placement nudge
    let ly = py - radius - 10;
    let lx = px;
    for (const prev of placedLabels) {
      if (Math.abs(prev.x - lx) < 28 && Math.abs(prev.y - ly) < 14) {
        ly = py + radius + 12;
      }
    }
    placedLabels.push({ x: lx, y: ly });
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 12px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(dept.deptCode, lx, Math.max(plotY + 10, Math.min(plotY + plotH - 8, ly)));
  }

  // Axis captions
  ctx.fillStyle = SLATE_MUTED;
  ctx.font = `600 12px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'top';
  ctx.fillText('Pencapaian Target (%) →', plotX + plotW, plotY + plotH + 24);

  // LEFT BOTTOM: Side-by-side Tables (Top 6 SQM vs Top 6 Gap / Fokus)
  const tblY = bodyY + chartH + 16;
  const tblH = bodyH - chartH - 16;
  const halfTblW = (leftW - 16) / 2;

  const drawDeptTable = (
    tx: number,
    title: string,
    accent: string,
    rows: DownloadReportPayload['pencapaianVsSqm']['departments']
  ) => {
    drawCard(ctx, tx, tblY, halfTblW, tblH, 16, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = NAVY;
    ctx.font = `800 17px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, tx + 18, tblY + 14);

    // Table header
    const hdrY = tblY + 42;
    drawRoundRect(ctx, tx + 14, hdrY, halfTblW - 28, 28, 8);
    ctx.fillStyle = BG_PANEL;
    ctx.fill();

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 12.5px ${FONT_FAMILY}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('Departemen', tx + 24, hdrY + 14);
    ctx.textAlign = 'right';
    ctx.fillText('Net Sales', tx + halfTblW - 208, hdrY + 14);
    ctx.fillText('Ach %', tx + halfTblW - 126, hdrY + 14);
    ctx.fillText('Prod/SQM', tx + halfTblW - 24, hdrY + 14);

    const rowH = 33;
    rows.slice(0, 6).forEach((r, idx) => {
      const ry = hdrY + 32 + idx * rowH;
      if (idx % 2 === 1) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(tx + 14, ry, halfTblW - 28, rowH);
      }
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = accent;
      ctx.font = `800 13.5px ${FONT_FAMILY}`;
      ctx.fillText(r.deptCode, tx + 24, ry + rowH / 2);

      ctx.fillStyle = SLATE_DARK;
      ctx.font = `600 13.5px ${FONT_FAMILY}`;
      ctx.fillText(truncateText(ctx, r.deptName, halfTblW - 310), tx + 56, ry + rowH / 2);

      ctx.textAlign = 'right';
      ctx.fillStyle = SLATE_TEXT;
      ctx.font = `600 13px ${FONT_FAMILY}`;
      ctx.fillText(fmtRpUltra(r.salesNet), tx + halfTblW - 208, ry + rowH / 2);

      ctx.fillStyle = r.achievementPct >= 100 ? EMERALD : r.achievementPct >= 75 ? AMBER : CRIMSON;
      ctx.font = `800 13.5px ${FONT_FAMILY}`;
      ctx.fillText(fmtPct(r.achievementPct), tx + halfTblW - 126, ry + rowH / 2);

      ctx.fillStyle = r.productivitySqm >= 2_000_000 ? AMBER : NAVY;
      ctx.font = `800 13.5px ${FONT_FAMILY}`;
      ctx.fillText(fmtSqm(r.productivitySqm, 2), tx + halfTblW - 24, ry + rowH / 2);
    });
  };

  const topSqmRows = d.departments.slice(0, 6);
  const focusGapRows = [...d.departments]
    .filter((x) => x.target > 0)
    .sort((a, b) => a.achievementPct - b.achievementPct || a.productivitySqm - b.productivitySqm)
    .slice(0, 6);

  drawDeptTable(46, `Top 6 Produktivitas SQM (${d.prevMonthLabel})`, EMERALD, topSqmRows);
  drawDeptTable(46 + halfTblW + 16, `6 Departemen Fokus Pencapaian (${d.prevMonthLabel})`, CRIMSON, focusGapRows);

  // RIGHT: Executive Insight & Review
  drawInsightReviewPanel(ctx, rightX, bodyY, rightW, bodyH, {
    insightTitle: `Insight Pencapaian & SQM · ${d.prevMonthLabel}`,
    insights: d.insights,
    reviewTitle: 'Review & Action Plan',
    reviews: d.reviews,
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 2: PEOPLE BULAN SEBELUMNYA (CLUSTER BASKET SIZE × KAMUS KATEGORI)
// ============================================================================
export async function renderPeopleClusterKamusSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const p = report.peopleClusterKamus;
  const { canvas, ctx } = await createBaseSlideCanvas(
    'People: Cluster Basket Size & Kamus Kategori',
    `Periode ${p.prevMonthFullLabel}  ·  ${p.activeSmtCount}/${p.totalSmt} SMT Aktif  ·  Korelasi r = ${p.correlationR.toFixed(2).replace('.', ',')} (${p.correlationLabel})`
  );

  // Top KPI Strip (y=180..286)
  const kpiY = 180;
  const kpiH = 106;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Pencapaian People Nett (${p.prevMonthLabel})`,
    value: `${fmtRpShort(p.totalSalesNet)} · ${fmtPct(p.overallAchievementPct)}`,
    sub: `${p.achievedSmtCount} dari ${p.totalSmt} SMT mencapai ≥100% target`,
    accent: NAVY,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: `Basket Size Store (${p.prevMonthLabel})`,
    value: fmtRpShort(p.storeBasketSize),
    sub: `Nett rata-rata per receipt transaksi`,
    accent: ROYAL,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: `Penjualan Kamus Kategori (${p.prevMonthLabel})`,
    value: `${fmtNum(p.totalKamusTrx)} Trx`,
    sub: `Dari ${fmtNum(p.totalKamusSessions)} sesi cross-selling terverifikasi`,
    accent: EMERALD,
    subColor: EMERALD,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: 'Korelasi Basket Size × Kamus Kategori',
    value: `r = ${p.correlationR >= 0 ? '+' : ''}${p.correlationR.toFixed(2).replace('.', ',')}`,
    sub: p.correlationLabel,
    accent: p.correlationR >= 0.3 ? EMERALD : AMBER,
    subColor: p.correlationR >= 0.3 ? EMERALD : AMBER,
  });

  const bodyY = 302;
  const bodyH = 644;
  const leftW = 1172;
  const rightX = 46 + leftW + 18;
  const rightW = 1874 - rightX;

  const CLUSTER_COLORS: Record<'hijau' | 'biru' | 'kuning' | 'merah', { main: string; soft: string; text: string }> = {
    hijau: { main: EMERALD, soft: EMERALD_SOFT, text: '#065F46' },
    biru: { main: ROYAL, soft: BLUE_SOFT, text: '#1E3A8A' },
    kuning: { main: AMBER, soft: AMBER_SOFT, text: '#92400E' },
    merah: { main: CRIMSON, soft: CRIMSON_SOFT, text: '#991B1B' },
  };

  // LEFT TOP: 4 Cluster Basket Size vs Kamus Kategori Card (h=316)
  const topCardH = 316;
  drawCard(ctx, 46, bodyY, leftW, topCardH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 19.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `Analisa 4 Cluster Basket Size vs Rata-Rata Kamus Kategori / SMT (${p.prevMonthLabel})`,
    68,
    bodyY + 16
  );

  // Left half of top card: Dual-Bar Cluster Chart (Avg BS vs Avg Kamus Trx)
  const cChartX = 86;
  const cChartY = bodyY + 62;
  const cChartW = 510;
  const cChartH = 204;

  const maxBs = Math.max(2_500_000, ...p.clusters.map((c) => c.avgBasketSize * 1.2));
  const maxKamusAvg = Math.max(5, ...p.clusters.map((c) => c.avgKamusTrxPerSmt * 1.25));

  // Chart legend
  ctx.fillStyle = ROYAL;
  ctx.fillRect(cChartX, bodyY + 44, 14, 10);
  ctx.fillStyle = SLATE_TEXT;
  ctx.font = `600 12.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('Avg Basket Size (Jt)', cChartX + 20, bodyY + 49);

  ctx.fillStyle = AMBER;
  ctx.fillRect(cChartX + 175, bodyY + 44, 14, 10);
  ctx.fillStyle = SLATE_TEXT;
  ctx.fillText('Avg Kamus Trx / SMT', cChartX + 195, bodyY + 49);

  // Horizontal gridlines
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gy = cChartY + (cChartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(cChartX, gy);
    ctx.lineTo(cChartX + cChartW, gy);
    ctx.stroke();
  }

  const slotW = cChartW / 4;
  p.clusters.forEach((c, idx) => {
    const sx = cChartX + idx * slotW + 16;
    const barW = 36;
    const cc = CLUSTER_COLORS[c.id];

    // Bar 1: Avg Basket Size (colored by cluster)
    const bsH = Math.max(4, (c.avgBasketSize / maxBs) * (cChartH - 18));
    drawRoundRect(ctx, sx, cChartY + cChartH - bsH, barW, bsH, { tl: 7, tr: 7, br: 0, bl: 0 });
    ctx.fillStyle = cc.main;
    ctx.fill();

    ctx.fillStyle = cc.text;
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      c.avgBasketSize > 0 ? `${(c.avgBasketSize / 1_000_000).toFixed(2).replace('.', ',')}Jt` : '0',
      sx + barW / 2,
      cChartY + cChartH - bsH - 4
    );

    // Bar 2: Avg Kamus Trx / SMT (Amber Gold)
    const kmH = Math.max(4, (c.avgKamusTrxPerSmt / maxKamusAvg) * (cChartH - 18));
    drawRoundRect(ctx, sx + barW + 8, cChartY + cChartH - kmH, barW, kmH, { tl: 7, tr: 7, br: 0, bl: 0 });
    ctx.fillStyle = '#F59E0B';
    ctx.fill();

    ctx.fillStyle = '#92400E';
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillText(
      `${c.avgKamusTrxPerSmt.toFixed(1).replace('.', ',')}x`,
      sx + barW + 8 + barW / 2,
      cChartY + cChartH - kmH - 4
    );

    // Cluster X label
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 13px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.fillText(c.label.replace('Cluster ', ''), sx + barW + 4, cChartY + cChartH + 8);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    ctx.fillText(`${c.rangeLabel} (${c.smtCount})`, sx + barW + 4, cChartY + cChartH + 25);
  });

  // Right half of top card: 4 Cluster Summary Table
  const sumX = 626;
  const sumW = leftW - (sumX - 46) - 20;
  const sumHdrY = bodyY + 56;
  drawRoundRect(ctx, sumX, sumHdrY, sumW, 28, 8);
  ctx.fillStyle = BG_PANEL;
  ctx.fill();

  ctx.fillStyle = SLATE_MUTED;
  ctx.font = `700 12.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Cluster Basket Size', sumX + 12, sumHdrY + 14);
  ctx.textAlign = 'right';
  ctx.fillText('SMT', sumX + 224, sumHdrY + 14);
  ctx.fillText('Avg Ach', sumX + 308, sumHdrY + 14);
  ctx.fillText('Kamus Trx', sumX + 412, sumHdrY + 14);
  ctx.fillText('Avg/SMT', sumX + sumW - 12, sumHdrY + 14);

  p.clusters.forEach((c, idx) => {
    const ry = sumHdrY + 34 + idx * 54;
    const cc = CLUSTER_COLORS[c.id];
    drawRoundRect(ctx, sumX, ry, sumW, 48, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = BORDER_SOFT;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Color dot + name
    ctx.beginPath();
    ctx.arc(sumX + 16, ry + 17, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = cc.main;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 14px ${FONT_FAMILY}`;
    ctx.fillText(`${c.label.replace('Cluster ', '')} (${c.rangeLabel})`, sumX + 28, ry + 17);

    // Members preview under cluster label
    const memberNames =
      c.smts.length > 0
        ? c.smts.map((m) => m.name.split(' ')[0]).join(', ')
        : 'Belum ada SMT';
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `500 11.5px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, memberNames, 240), sumX + 28, ry + 35);

    ctx.textAlign = 'right';
    ctx.fillStyle = NAVY;
    ctx.font = `800 14px ${FONT_FAMILY}`;
    ctx.fillText(`${c.smtCount}`, sumX + 224, ry + 24);

    ctx.fillStyle = c.avgAchievementPct >= 100 ? EMERALD : c.avgAchievementPct >= 75 ? AMBER : CRIMSON;
    ctx.fillText(fmtPct(c.avgAchievementPct), sumX + 308, ry + 24);

    ctx.fillStyle = NAVY;
    ctx.fillText(`${fmtNum(c.totalKamusTrx)}`, sumX + 412, ry + 24);

    ctx.fillStyle = cc.text;
    ctx.font = `800 14.5px ${FONT_FAMILY}`;
    ctx.fillText(`${c.avgKamusTrxPerSmt.toFixed(1).replace('.', ',')}x`, sumX + sumW - 12, ry + 24);
  });

  // LEFT BOTTOM: Top 6 SMT Kamus Kategori + Komposisi Zona
  const botY = bodyY + topCardH + 16;
  const botH = bodyH - topCardH - 16;
  const smtTblW = 706;
  const zoneCardW = leftW - smtTblW - 16;

  // Sub-card 1: Top 6 SMT Cross-Selling Kamus Kategori
  drawCard(ctx, 46, botY, smtTblW, botH, 16, '#FFFFFF', BORDER_SOFT);
  ctx.fillStyle = NAVY;
  ctx.font = `800 17.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Top 6 SMT Penjualan Kamus Kategori (${p.prevMonthLabel})`, 66, botY + 14);

  const sHdrY = botY + 44;
  drawRoundRect(ctx, 60, sHdrY, smtTblW - 28, 28, 8);
  ctx.fillStyle = BG_PANEL;
  ctx.fill();
  ctx.fillStyle = SLATE_MUTED;
  ctx.font = `700 12.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('Nama SMT', 72, sHdrY + 14);
  ctx.textAlign = 'right';
  ctx.fillText('Ach %', 400, sHdrY + 14);
  ctx.fillText('Basket Size', 526, sHdrY + 14);
  ctx.fillText('Kamus Trx', 626, sHdrY + 14);
  ctx.fillText('Attach', 716, sHdrY + 14);

  const sRowH = 37;
  p.topKamusSmts.slice(0, 6).forEach((s, idx) => {
    const ry = sHdrY + 32 + idx * sRowH;
    if (idx % 2 === 1) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(60, ry, smtTblW - 28, sRowH);
    }
    const dotCol =
      s.basketSize >= 2_000_000
        ? EMERALD
        : s.basketSize >= 1_500_000
          ? ROYAL
          : s.basketSize >= 1_000_000
            ? AMBER
            : CRIMSON;

    ctx.beginPath();
    ctx.arc(78, ry + sRowH / 2, 5, 0, Math.PI * 2);
    ctx.fillStyle = dotCol;
    ctx.fill();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 13.5px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, `${idx + 1}. ${s.name}`, 250), 92, ry + sRowH / 2);

    ctx.textAlign = 'right';
    ctx.fillStyle = s.achievementPct >= 100 ? EMERALD : s.achievementPct >= 75 ? AMBER : CRIMSON;
    ctx.font = `700 13.5px ${FONT_FAMILY}`;
    ctx.fillText(fmtPct(s.achievementPct), 400, ry + sRowH / 2);

    ctx.fillStyle = NAVY;
    ctx.font = `800 13.5px ${FONT_FAMILY}`;
    ctx.fillText(fmtRpShort(s.basketSize), 526, ry + sRowH / 2);

    ctx.fillStyle = ROYAL;
    ctx.font = `800 14px ${FONT_FAMILY}`;
    ctx.fillText(`${fmtNum(s.kamusTrx)} trx`, 626, ry + sRowH / 2);

    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `600 13px ${FONT_FAMILY}`;
    ctx.fillText(fmtPct(s.kamusRatePct), 716, ry + sRowH / 2);
  });

  // Sub-card 2: Komposisi Zona Kamus Kategori
  const zX = 46 + smtTblW + 16;
  drawCard(ctx, zX, botY, zoneCardW, botH, 16, '#FFFFFF', BORDER_SOFT);
  ctx.fillStyle = NAVY;
  ctx.font = `800 17.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Zona Kamus Kategori', zX + 20, botY + 14);

  const zColors = [NAVY, ROYAL, EMERALD];
  p.zones.forEach((z, idx) => {
    const zy = botY + 56 + idx * 82;
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 15px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(z.name, zX + 20, zy);

    ctx.fillStyle = zColors[idx % zColors.length];
    ctx.font = `800 15.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${fmtNum(z.count)} trx (${fmtPct(z.sharePct)})`, zX + zoneCardW - 20, zy);

    // Progress bar
    const barW = zoneCardW - 40;
    drawRoundRect(ctx, zX + 20, zy + 24, barW, 12, 6);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    drawRoundRect(ctx, zX + 20, zy + 24, Math.max(8, (z.sharePct / 100) * barW), 12, 6);
    ctx.fillStyle = zColors[idx % zColors.length];
    ctx.fill();

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText(
      `Kombinasi tertinggi: ${z.topPairLabel} (${fmtNum(z.topPairCount)} trx)`,
      zX + 20,
      zy + 44
    );
  });

  // RIGHT: Executive Insight & Review People
  drawInsightReviewPanel(ctx, rightX, bodyY, rightW, bodyH, {
    insightTitle: `Insight Korelasi Basket Size × Kamus`,
    insights: p.insights,
    reviewTitle: 'Review & Coaching People',
    reviews: p.reviews,
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 3: FURNIPRO DAN COMSER
// ============================================================================
export async function renderFurniproComserSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const fc = report.furniproComser;
  const { canvas, ctx } = await createBaseSlideCanvas(
    'Pencapaian Furnipro & Comser',
    `Periode ${fc.prevMonthFullLabel} & YTD ${fc.ytdLabel}  ·  Nett Exclude PPN 11%  ·  Partisipasi ${fc.totalSmtRoster} SMT Roster`
  );

  // Top KPI Strip (y=180..286)
  const kpiY = 180;
  const kpiH = 106;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Total Gabungan (${fc.prevMonthLabel})`,
    value: fmtRpShort(fc.combinedPrevMonthNet),
    sub: `YTD ${fmtRpShort(fc.combinedYtdNet)} · ${fmtPct(fc.serviceShareOfStorePrevPct)} dari Store Nett`,
    accent: NAVY,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: `Furnipro (${fc.prevMonthLabel})`,
    value: fmtRpShort(fc.furnipro.prevMonthSalesNet),
    sub: `${fmtNum(fc.furnipro.prevMonthReceipts)} trx · MoM ${fmtSignedPct(fc.furnipro.momGrowthPct)} · YTD ${fmtRpShort(fc.furnipro.ytdSalesNet)}`,
    accent: ROYAL,
    subColor: fc.furnipro.momGrowthPct >= 0 ? EMERALD : CRIMSON,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: `Comser (${fc.prevMonthLabel})`,
    value: fmtRpShort(fc.comser.prevMonthSalesNet),
    sub: `${fmtNum(fc.comser.prevMonthReceipts)} trx · MoM ${fmtSignedPct(fc.comser.momGrowthPct)} · YTD ${fmtRpShort(fc.comser.ytdSalesNet)}`,
    accent: EMERALD,
    subColor: fc.comser.momGrowthPct >= 0 ? EMERALD : CRIMSON,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: `Partisipasi SMT Aktif (${fc.prevMonthLabel})`,
    value: `FP ${fc.furnipro.prevMonthActiveSmt}/${fc.totalSmtRoster} · CS ${fc.comser.prevMonthActiveSmt}/${fc.totalSmtRoster}`,
    sub: `Mix: Furnipro ${fmtPct(fc.furniproSharePrevPct)} · Comser ${fmtPct(fc.comserSharePrevPct)}`,
    accent: AMBER,
  });

  const bodyY = 302;
  const bodyH = 644;
  const leftW = 1192;
  const rightX = 46 + leftW + 18;
  const rightW = 1874 - rightX;

  // LEFT TOP: Grouped Monthly Bar Chart (Furnipro vs Comser Jan..latestFullMonth)
  const chartH = 278;
  drawCard(ctx, 46, bodyY, leftW, chartH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 19px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Tren Bulanan Furnipro vs Comser (${fc.ytdLabel} · Nett)`, 68, bodyY + 14);

  // Legend
  ctx.fillStyle = ROYAL;
  ctx.fillRect(leftW - 210, bodyY + 18, 14, 12);
  ctx.fillStyle = SLATE_DARK;
  ctx.font = `700 13px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('Furnipro', leftW - 190, bodyY + 24);

  ctx.fillStyle = EMERALD;
  ctx.fillRect(leftW - 96, bodyY + 18, 14, 12);
  ctx.fillStyle = SLATE_DARK;
  ctx.fillText('Comser', leftW - 76, bodyY + 24);

  const months = fc.furnipro.monthlyRows;
  const plotX = 112;
  const plotY = bodyY + 54;
  const plotW = leftW - 92;
  const plotH = chartH - 96;

  const maxVal = Math.max(
    1_000_000,
    ...months.map((m, i) => Math.max(m.salesNet, fc.comser.monthlyRows[i]?.salesNet || 0) * 1.18)
  );

  // Gridlines
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const gy = plotY + (plotH / 3) * i;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();

    const lblV = maxVal * (1 - i / 3);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 12px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmtRpUltra(lblV), plotX - 10, gy);
  }

  const mCount = Math.max(1, months.length);
  const groupW = plotW / mCount;
  const bW = Math.min(28, Math.max(12, groupW * 0.32));

  months.forEach((fm, idx) => {
    const cm = fc.comser.monthlyRows[idx];
    const cx = plotX + idx * groupW + groupW / 2;
    const isLatest = idx === months.length - 1;

    const fh = Math.max(2, (fm.salesNet / maxVal) * plotH);
    drawRoundRect(ctx, cx - bW - 2, plotY + plotH - fh, bW, fh, { tl: 5, tr: 5, br: 0, bl: 0 });
    ctx.fillStyle = isLatest ? NAVY : ROYAL_LIGHT;
    ctx.fill();

    const ch = Math.max(2, ((cm?.salesNet || 0) / maxVal) * plotH);
    drawRoundRect(ctx, cx + 2, plotY + plotH - ch, bW, ch, { tl: 5, tr: 5, br: 0, bl: 0 });
    ctx.fillStyle = isLatest ? '#065F46' : EMERALD;
    ctx.fill();

    // Data values above bars
    ctx.font = `700 10.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    if (fm.salesNet > 0) {
      ctx.fillStyle = NAVY;
      ctx.fillText(fmtRpUltra(fm.salesNet), cx - bW / 2 - 2, plotY + plotH - fh - 3);
    }
    if ((cm?.salesNet || 0) > 0) {
      ctx.fillStyle = EMERALD;
      ctx.fillText(fmtRpUltra(cm.salesNet), cx + bW / 2 + 2, plotY + plotH - ch - 3);
    }

    ctx.fillStyle = isLatest ? NAVY : SLATE_MUTED;
    ctx.font = `${isLatest ? '800' : '600'} 12.5px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.fillText(fm.label, cx, plotY + plotH + 8);
  });

  // LEFT BOTTOM: Side-by-side Top 7 SMT Leaderboards (Furnipro vs Comser)
  const tblY = bodyY + chartH + 16;
  const tblH = bodyH - chartH - 16;
  const halfW = (leftW - 16) / 2;

  const drawServiceLeaderboard = (
    tx: number,
    title: string,
    accent: string,
    rows: DownloadReportPayload['furniproComser']['furnipro']['topSmtsPrevMonth']
  ) => {
    drawCard(ctx, tx, tblY, halfW, tblH, 16, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = NAVY;
    ctx.font = `800 17.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, tx + 18, tblY + 14);

    const hdrY = tblY + 44;
    drawRoundRect(ctx, tx + 14, hdrY, halfW - 28, 28, 8);
    ctx.fillStyle = BG_PANEL;
    ctx.fill();

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 12.5px ${FONT_FAMILY}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('Nama SMT', tx + 24, hdrY + 14);
    ctx.textAlign = 'right';
    ctx.fillText('Qty/Trx', tx + halfW - 196, hdrY + 14);
    ctx.fillText('Nett Sales', tx + halfW - 92, hdrY + 14);
    ctx.fillText('Share', tx + halfW - 24, hdrY + 14);

    const rowH = 38;
    const activeRows = rows.slice(0, 7);
    activeRows.forEach((r, idx) => {
      const ry = hdrY + 32 + idx * rowH;
      if (idx % 2 === 1) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(tx + 14, ry, halfW - 28, rowH);
      }
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = idx < 3 ? accent : SLATE_MUTED;
      ctx.font = `800 13.5px ${FONT_FAMILY}`;
      ctx.fillText(`${r.rank}.`, tx + 24, ry + rowH / 2);

      ctx.fillStyle = SLATE_DARK;
      ctx.font = `700 13.5px ${FONT_FAMILY}`;
      ctx.fillText(truncateText(ctx, r.name, halfW - 295), tx + 48, ry + rowH / 2);

      ctx.textAlign = 'right';
      ctx.fillStyle = SLATE_TEXT;
      ctx.font = `600 12.5px ${FONT_FAMILY}`;
      ctx.fillText(`${fmtNum(r.qty)} / ${fmtNum(r.receipts)}`, tx + halfW - 196, ry + rowH / 2);

      ctx.fillStyle = r.sales > 0 ? NAVY : SLATE_MUTED;
      ctx.font = `800 13.5px ${FONT_FAMILY}`;
      ctx.fillText(fmtRpShort(r.sales), tx + halfW - 92, ry + rowH / 2);

      ctx.fillStyle = accent;
      ctx.font = `700 13px ${FONT_FAMILY}`;
      ctx.fillText(fmtPct(r.sharePct), tx + halfW - 24, ry + rowH / 2);
    });
  };

  drawServiceLeaderboard(46, `Top SMT Furnipro (${fc.prevMonthLabel})`, ROYAL, fc.furnipro.topSmtsPrevMonth);
  drawServiceLeaderboard(46 + halfW + 16, `Top SMT Comser (${fc.prevMonthLabel})`, EMERALD, fc.comser.topSmtsPrevMonth);

  // RIGHT: Split bar + Insight & Review
  drawInsightReviewPanel(ctx, rightX, bodyY, rightW, bodyH, {
    insightTitle: `Insight Furnipro & Comser`,
    insights: fc.insights,
    reviewTitle: 'Review & Action Plan',
    reviews: fc.reviews,
    topHeaderSlot: (startY) => {
      const px = rightX + 24;
      const pw = rightW - 48;
      ctx.fillStyle = SLATE_MUTED;
      ctx.font = `700 13.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`Proporsi Nett ${fc.prevMonthLabel}`, px, startY);

      const barY = startY + 22;
      const fpW = Math.max(8, (fc.furniproSharePrevPct / 100) * pw);
      drawRoundRect(ctx, px, barY, pw, 18, 9);
      ctx.fillStyle = EMERALD;
      ctx.fill();
      drawRoundRect(ctx, px, barY, fpW, 18, { tl: 9, bl: 9, tr: fpW > pw - 8 ? 9 : 0, br: fpW > pw - 8 ? 9 : 0 });
      ctx.fillStyle = ROYAL;
      ctx.fill();

      ctx.font = `700 13px ${FONT_FAMILY}`;
      ctx.fillStyle = ROYAL;
      ctx.textAlign = 'left';
      ctx.fillText(`Furnipro ${fmtPct(fc.furniproSharePrevPct)}`, px, barY + 24);
      ctx.fillStyle = EMERALD;
      ctx.textAlign = 'right';
      ctx.fillText(`Comser ${fmtPct(fc.comserSharePrevPct)}`, px + pw, barY + 24);

      return barY + 54;
    },
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 4: RUPA-RUPA
// ============================================================================
export async function renderRupaRupaSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const rr = report.ruparupa;
  const { canvas, ctx } = await createBaseSlideCanvas(
    'Pencapaian Rupa-Rupa',
    `Omnichannel Store  ·  Periode ${rr.prevMonthFullLabel} & Akumulasi ${rr.ytdLabel}`
  );

  // Top KPI Strip (y=180..286)
  const kpiY = 180;
  const kpiH = 106;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Rupa-Rupa Bulan Ini (${rr.prevMonthLabel})`,
    value: fmtRpShort(rr.prevMonthAmount),
    sub: `${fmtNum(rr.prevMonthTransactions)} trx · MoM ${fmtSignedPct(rr.momGrowthPct)} vs ${rr.priorMonthLabel}`,
    accent: NAVY,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: `Akumulasi YTD (${rr.ytdLabel})`,
    value: fmtRpShort(rr.ytdAmount),
    sub: `${fmtNum(rr.ytdTransactions)} trx · Rata-rata ${fmtRpShort(rr.avgMonthlyAmount)}/bln`,
    accent: ROYAL,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: `Rata-Rata Nilai Transaksi (${rr.prevMonthLabel})`,
    value: fmtRpShort(rr.prevMonthAvgTicket),
    sub: `Rata-rata YTD ${fmtRpShort(rr.ytdAvgTicket)} / transaksi`,
    accent: EMERALD,
    subColor: EMERALD,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: 'Kontribusi terhadap Store Nett',
    value: fmtPct(rr.prevMonthShareOfStorePct),
    sub: `Kontribusi YTD ${fmtPct(rr.ytdShareOfStorePct)} · Puncak ${rr.peakMonthLabel}`,
    accent: AMBER,
    subColor: AMBER,
  });

  const bodyY = 302;
  const bodyH = 644;
  const leftW = 1192;
  const rightX = 46 + leftW + 18;
  const rightW = 1874 - rightX;

  // LEFT TOP: Monthly Bar Chart Jan..latestFullMonth with Average Line
  const chartH = 338;
  drawCard(ctx, 46, bodyY, leftW, chartH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 19.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Tren Penjualan Bulanan Rupa-Rupa (${rr.ytdLabel})`, 68, bodyY + 16);

  // Chart legend
  const lY = bodyY + 22;
  ctx.fillStyle = AMBER;
  ctx.fillRect(leftW - 338, lY - 5, 14, 12);
  ctx.fillStyle = SLATE_DARK;
  ctx.font = `600 12.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('Puncak Tertinggi', leftW - 318, lY + 1);

  ctx.fillStyle = NAVY;
  ctx.fillRect(leftW - 196, lY - 5, 14, 12);
  ctx.fillStyle = SLATE_DARK;
  ctx.fillText(`Bulan ${rr.prevMonthLabel}`, leftW - 176, lY + 1);

  ctx.strokeStyle = EMERALD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(leftW - 70, lY + 1);
  ctx.lineTo(leftW - 50, lY + 1);
  ctx.stroke();
  ctx.fillStyle = EMERALD;
  ctx.fillText('Avg', leftW - 44, lY + 1);

  const rows = rr.monthlyRows;
  const plotX = 116;
  const plotY = bodyY + 62;
  const plotW = leftW - 96;
  const plotH = chartH - 114;

  const maxAmt = Math.max(10_000_000, ...rows.map((r) => r.amount * 1.18));

  // Horizontal grid
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const gy = plotY + (plotH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();

    const v = maxAmt * (1 - i / 4);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 12px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmtRpUltra(v), plotX - 10, gy);
  }

  // Average dashed line
  const avgY = plotY + plotH - (rr.avgMonthlyAmount / maxAmt) * plotH;
  ctx.save();
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = EMERALD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(plotX, avgY);
  ctx.lineTo(plotX + plotW, avgY);
  ctx.stroke();
  ctx.restore();

  const colSlot = plotW / Math.max(1, rows.length);
  const barW = Math.min(54, Math.max(24, colSlot * 0.56));

  rows.forEach((r, idx) => {
    const cx = plotX + idx * colSlot + colSlot / 2;
    const bh = Math.max(4, (r.amount / maxAmt) * plotH);
    const isPeak = r.label === rr.peakMonthLabel && r.amount > 0;
    const isLatest = idx === rows.length - 1;

    drawRoundRect(ctx, cx - barW / 2, plotY + plotH - bh, barW, bh, { tl: 8, tr: 8, br: 0, bl: 0 });
    ctx.fillStyle = isLatest ? NAVY : isPeak ? AMBER : ROYAL_LIGHT;
    ctx.fill();

    ctx.fillStyle = isLatest ? NAVY : isPeak ? '#92400E' : SLATE_DARK;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(fmtRpUltra(r.amount), cx, plotY + plotH - bh - 5);

    ctx.fillStyle = isLatest ? NAVY : SLATE_TEXT;
    ctx.font = `${isLatest ? '800' : '600'} 13px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.fillText(r.label.split(' ')[0], cx, plotY + plotH + 8);

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    ctx.fillText(`${fmtNum(r.transactions)} trx`, cx, plotY + plotH + 25);
  });

  // LEFT BOTTOM: 2-Column Compact Monthly Breakdown Table (Jan..Okt)
  const tblY = bodyY + chartH + 16;
  const tblH = bodyH - chartH - 16;
  drawCard(ctx, 46, tblY, leftW, tblH, 16, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Rekap Performa Bulanan Rupa-Rupa (${rr.ytdLabel})`, 66, tblY + 14);

  const midSplit = Math.ceil(rows.length / 2);
  const leftRows = rows.slice(0, midSplit);
  const rightRows = rows.slice(midSplit);
  const subW = (leftW - 52) / 2;

  const drawSubTable = (sx: number, list: typeof rows) => {
    const hdrY = tblY + 44;
    drawRoundRect(ctx, sx, hdrY, subW, 28, 8);
    ctx.fillStyle = BG_PANEL;
    ctx.fill();
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 12.5px ${FONT_FAMILY}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('Bulan', sx + 12, hdrY + 14);
    ctx.textAlign = 'right';
    ctx.fillText('Sales', sx + 225, hdrY + 14);
    ctx.fillText('Trx', sx + 305, hdrY + 14);
    ctx.fillText('Avg/Trx', sx + 432, hdrY + 14);
    ctx.fillText('Share', sx + subW - 12, hdrY + 14);

    const rH = 38;
    list.forEach((r, idx) => {
      const ry = hdrY + 32 + idx * rH;
      const isCur = r.label === rr.prevMonthLabel;
      if (isCur) {
        drawRoundRect(ctx, sx, ry + 2, subW, rH - 4, 8);
        ctx.fillStyle = BLUE_SOFT;
        ctx.fill();
      } else if (idx % 2 === 1) {
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(sx, ry, subW, rH);
      }

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = isCur ? NAVY : SLATE_DARK;
      ctx.font = `${isCur ? '800' : '700'} 13.5px ${FONT_FAMILY}`;
      ctx.fillText(r.label, sx + 12, ry + rH / 2);

      ctx.textAlign = 'right';
      ctx.fillStyle = NAVY;
      ctx.font = `800 13.5px ${FONT_FAMILY}`;
      ctx.fillText(fmtRpShort(r.amount), sx + 225, ry + rH / 2);

      ctx.fillStyle = SLATE_TEXT;
      ctx.font = `600 13px ${FONT_FAMILY}`;
      ctx.fillText(fmtNum(r.transactions), sx + 305, ry + rH / 2);

      ctx.fillStyle = SLATE_DARK;
      ctx.font = `600 13px ${FONT_FAMILY}`;
      ctx.fillText(fmtRpShort(r.avgTicket), sx + 432, ry + rH / 2);

      ctx.fillStyle = EMERALD;
      ctx.font = `700 13px ${FONT_FAMILY}`;
      ctx.fillText(fmtPct(r.storeSharePct), sx + subW - 12, ry + rH / 2);
    });
  };

  drawSubTable(64, leftRows);
  drawSubTable(64 + subW + 16, rightRows);

  // RIGHT: Peak highlight + Insight & Review
  drawInsightReviewPanel(ctx, rightX, bodyY, rightW, bodyH, {
    insightTitle: `Insight Rupa-Rupa · ${rr.prevMonthLabel}`,
    insights: rr.insights,
    reviewTitle: 'Review & Action Plan Omnichannel',
    reviews: rr.reviews,
    topHeaderSlot: (startY) => {
      const px = rightX + 24;
      const pw = rightW - 48;
      const boxW = (pw - 12) / 2;

      drawRoundRect(ctx, px, startY, boxW, 66, 12);
      ctx.fillStyle = AMBER_SOFT;
      ctx.fill();
      ctx.fillStyle = '#92400E';
      ctx.font = `700 12.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`Puncak Tertinggi (${rr.peakMonthLabel})`, px + 14, startY + 10);
      ctx.fillStyle = NAVY;
      ctx.font = `800 22px ${FONT_FAMILY}`;
      ctx.fillText(fmtRpShort(rr.peakMonthAmount), px + 14, startY + 32);

      drawRoundRect(ctx, px + boxW + 12, startY, boxW, 66, 12);
      ctx.fillStyle = EMERALD_SOFT;
      ctx.fill();
      ctx.fillStyle = '#065F46';
      ctx.font = `700 12.5px ${FONT_FAMILY}`;
      ctx.fillText('Rata-Rata Bulanan YTD', px + boxW + 26, startY + 10);
      ctx.fillStyle = NAVY;
      ctx.font = `800 22px ${FONT_FAMILY}`;
      ctx.fillText(fmtRpShort(rr.avgMonthlyAmount), px + boxW + 26, startY + 32);

      return startY + 84;
    },
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 05A & 05B: PENCAPAIAN SMT BY DEPT (5 TERBAWAH & 5 TERATAS + FREKUENSI)
// ============================================================================
async function renderSmtByDeptSlideJpg(
  report: DownloadReportPayload,
  mode: 'bottom' | 'top'
): Promise<string> {
  const s = report.smtByDept;
  const isBottom = mode === 'bottom';
  const accent = isBottom ? CRIMSON : EMERALD;
  const accentSoft = isBottom ? CRIMSON_SOFT : EMERALD_SOFT;
  const accentDark = isBottom ? '#991B1B' : '#065F46';

  const title = isBottom
    ? 'Pencapaian SMT by Dept · 5 SMT Terbawah'
    : 'Pencapaian SMT by Dept · 5 SMT Teratas';

  const { canvas, ctx } = await createBaseSlideCanvas(
    title,
    `Periode ${s.prevMonthFullLabel}  |  ${s.totalDepts} Departemen Aktif  |  ${s.activeSmtCount} SMT  |  Rekap 5 ${isBottom ? 'Terbawah' : 'Teratas'} & Nama Sering Muncul`
  );

  const bodyY = 176;
  const bodyH = 780;

  // LEFT CARD: 2-column grid of all departments (up to 24 depts = 12 rows x 2 cols)
  const leftX = 46;
  const leftW = 1236;
  drawCard(ctx, leftX, bodyY, leftW, bodyH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 18.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `Daftar 5 SMT ${isBottom ? 'Terbawah' : 'Teratas'} per Departemen (${s.departments.length} Dept)`,
    leftX + 20,
    bodyY + 14
  );

  ctx.fillStyle = SLATE_MUTED;
  ctx.font = `600 12.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillText('Urutan #1–#5 · Nama SMT (% Achv)', leftX + leftW - 20, bodyY + 18);

  const depts = s.departments;
  const half = Math.ceil(depts.length / 2);
  const leftDepts = depts.slice(0, half);
  const rightDepts = depts.slice(half);
  const colGap = 14;
  const colW = (leftW - 40 - colGap) / 2;
  const listStartY = bodyY + 46;
  const availH = bodyH - 58;
  const rowCount = Math.max(1, half);
  const rowPitch = availH / rowCount;
  const rowCardH = Math.max(42, Math.min(56, rowPitch - 4));

  const shortSmtFirst = (raw: string): string => {
    const clean = (raw || '').trim().replace(/\s+/g, ' ');
    const parts = clean.split(' ');
    if (parts.length <= 1) return clean;
    return `${parts[0]} ${parts[1].slice(0, 1)}.`;
  };

  const drawDeptColumn = (colX: number, rows: typeof depts) => {
    rows.forEach((dept, idx) => {
      const ry = listStartY + idx * rowPitch;
      drawRoundRect(ctx, colX, ry, colW, rowCardH, 10);
      ctx.fillStyle = idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Dept code pill on left
      drawRoundRect(ctx, colX + 7, ry + 7, 42, rowCardH - 14, 7);
      ctx.fillStyle = NAVY;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 13px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dept.deptCode, colX + 28, ry + rowCardH / 2);

      // Dept short name + Dept Achv stacked beside badge
      const metaX = colX + 56;
      const metaW = 92;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = SLATE_DARK;
      ctx.font = `700 11.5px ${FONT_FAMILY}`;
      ctx.fillText(truncateText(ctx, dept.deptName, metaW), metaX, ry + rowCardH * 0.34);

      ctx.fillStyle = dept.deptAchievementPct >= 100 ? EMERALD : AMBER;
      ctx.font = `700 10.5px ${FONT_FAMILY}`;
      ctx.fillText(`Dept ${fmtPct(dept.deptAchievementPct, 0)}`, metaX, ry + rowCardH * 0.7);

      // Divider
      ctx.strokeStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.moveTo(metaX + metaW + 4, ry + 7);
      ctx.lineTo(metaX + metaW + 4, ry + rowCardH - 7);
      ctx.stroke();

      // 5 SMT items across 2 compact lines (3 on top line, 2 on bottom line)
      const list = isBottom ? dept.bottom5 : dept.top5;
      const smtAreaX = metaX + metaW + 12;
      const smtAreaW = colX + colW - smtAreaX - 8;
      const topSlotW = smtAreaW / 3;
      const botSlotW = smtAreaW / 2;

      list.slice(0, 5).forEach((item, sIdx) => {
        const isTopRow = sIdx < 3;
        const sx = isTopRow
          ? smtAreaX + sIdx * topSlotW
          : smtAreaX + (sIdx - 3) * botSlotW;
        const sy = isTopRow ? ry + rowCardH * 0.32 : ry + rowCardH * 0.72;
        const maxItemW = (isTopRow ? topSlotW : botSlotW) - 6;

        const pctStr = `${Math.round(item.achievementPct)}%`;
        const label = `${item.rank}.${shortSmtFirst(item.name)} `;

        ctx.font = `700 11px ${FONT_FAMILY}`;
        const pctW = ctx.measureText(pctStr).width;

        ctx.font = `600 11px ${FONT_FAMILY}`;
        ctx.fillStyle = SLATE_DARK;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        const fittedName = truncateText(ctx, label, Math.max(40, maxItemW - pctW - 4));
        ctx.fillText(fittedName, sx, sy);

        const nameW = ctx.measureText(fittedName).width;
        ctx.font = `800 10.8px ${FONT_FAMILY}`;
        ctx.fillStyle = isBottom
          ? item.achievementPct < 30
            ? CRIMSON
            : AMBER
          : item.achievementPct >= 100
            ? EMERALD
            : ROYAL;
        ctx.fillText(pctStr, sx + nameW + 1, sy);
      });
    });
  };

  drawDeptColumn(leftX + 20, leftDepts);
  if (rightDepts.length > 0) {
    drawDeptColumn(leftX + 20 + colW + colGap, rightDepts);
  }

  // RIGHT TOP CARD: Nama Paling Sering Muncul
  const rightX = 1298;
  const rightW = 576;
  const freqH = 472;
  drawCard(ctx, rightX, bodyY, rightW, freqH, 18, '#FFFFFF', BORDER_SOFT);

  drawRoundRect(ctx, rightX + 20, bodyY + 14, rightW - 40, 42, 11);
  ctx.fillStyle = accentSoft;
  ctx.fill();
  ctx.fillStyle = accentDark;
  ctx.font = `800 17px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    `Nama Paling Sering Muncul (${isBottom ? '5 Terbawah' : '5 Teratas'})`,
    rightX + 34,
    bodyY + 35
  );

  const freqList = (isBottom ? s.frequentBottom : s.frequentTop).slice(0, 8);
  const maxFreq = Math.max(1, freqList[0]?.count || 1, s.totalDepts);
  const fStartY = bodyY + 68;
  const fRowH = 48;

  freqList.forEach((f, idx) => {
    const fy = fStartY + idx * fRowH;
    if (idx < 3) {
      drawRoundRect(ctx, rightX + 18, fy + 2, rightW - 36, fRowH - 5, 10);
      ctx.fillStyle = idx === 0 ? accentSoft : '#F8FAFC';
      ctx.fill();
    }

    // Rank badge
    drawRoundRect(ctx, rightX + 26, fy + 10, 28, 26, 7);
    ctx.fillStyle = idx < 3 ? accent : '#E2E8F0';
    ctx.fill();
    ctx.fillStyle = idx < 3 ? '#FFFFFF' : SLATE_DARK;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${f.rank}`, rightX + 40, fy + 23);

    // Name + dept codes
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY;
    ctx.font = `800 13.5px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, f.name, 225), rightX + 64, fy + 16);

    const deptPreview =
      f.deptCodes.length > 7
        ? `${f.deptCodes.slice(0, 7).join(', ')} +${f.deptCodes.length - 7}`
        : f.deptCodes.join(', ');
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 10.8px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, deptPreview, 235), rightX + 64, fy + 33);

    // Frequency bar
    const barX = rightX + 306;
    const barW = 128;
    const barY = fy + 18;
    drawRoundRect(ctx, barX, barY, barW, 10, 5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    const fillW = Math.max(8, (f.count / maxFreq) * barW);
    drawRoundRect(ctx, barX, barY, fillW, 10, 5);
    ctx.fillStyle = idx < 3 ? accent : ROYAL_LIGHT;
    ctx.fill();

    // Count & Avg %
    ctx.textAlign = 'right';
    ctx.fillStyle = idx < 3 ? accentDark : NAVY;
    ctx.font = `800 13.5px ${FONT_FAMILY}`;
    ctx.fillText(`${f.count}/${f.totalDepts} Dept`, rightX + rightW - 24, fy + 16);

    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.fillText(`Avg ${fmtPct(f.avgAchievementPct, 1)}`, rightX + rightW - 24, fy + 33);
  });

  // RIGHT BOTTOM CARD: Compact Insight & Action Plan
  const insY = bodyY + freqH + 14;
  const insH = bodyH - freqH - 14;
  drawCard(ctx, rightX, insY, rightW, insH, 18, '#FFFFFF', BORDER_SOFT);

  const insights = isBottom ? s.bottomInsights : s.topInsights;
  const reviews = isBottom ? s.bottomReviews : s.topReviews;

  let curY = insY + 16;
  ctx.fillStyle = NAVY;
  ctx.font = `800 15px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Insight & Action Plan (${isBottom ? '5 Terbawah' : '5 Teratas'})`, rightX + 20, curY);
  curY += 28;

  const bullets = [
    ...insights.slice(0, 2).map((text) => ({ tag: 'INSIGHT', color: ROYAL, text })),
    ...reviews.slice(0, 2).map((text) => ({ tag: 'ACTION', color: EMERALD, text })),
  ];

  for (const b of bullets) {
    if (curY > insY + insH - 36) break;
    drawRoundRect(ctx, rightX + 20, curY + 2, 64, 19, 5);
    ctx.fillStyle = b.color;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 10px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.tag, rightX + 52, curY + 11.5);

    ctx.fillStyle = SLATE_DARK;
    ctx.font = `600 12.2px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const lines = wrapLines(ctx, b.text, rightW - 114, 3);
    lines.forEach((ln, lIdx) => {
      ctx.fillText(ln, rightX + 94, curY + lIdx * 17);
    });
    curY += Math.max(26, lines.length * 17 + 10);
  }

  return canvas.toDataURL('image/jpeg', 0.94);
}

export async function renderSmtByDeptBottomSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  return renderSmtByDeptSlideJpg(report, 'bottom');
}

export async function renderSmtByDeptTopSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  return renderSmtByDeptSlideJpg(report, 'top');
}

// ============================================================================
// SLIDE 06: TREN DESEMBER 2025 · SUMMARY 5 CARD & INSIGHT DESEMBER 2026
// ============================================================================
export async function renderTrenDesemberSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const t = report.trenDesember;
  const periodLbl = t?.periodLabel || 'Desember 2025';
  const { canvas, ctx } = await createBaseSlideCanvas(
    `Tren ${periodLbl} & Strategi Desember 2026`,
    `Summary 5 Card Performa ${periodLbl}  ·  Insight & Action Plan yang Harus Dilakukan pada Desember 2026`
  );

  if (!t || !t.hasData) {
    drawCard(ctx, 46, 200, 1828, 720, 20, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Data TREN DESEMBER belum tersedia. Lakukan sinkronisasi terlebih dahulu.', SLIDE_W / 2, 560);
    return canvas.toDataURL('image/jpeg', 0.94);
  }

  // Top KPI Strip (y=178..280)
  const kpiY = 178;
  const kpiH = 102;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Total Sales ${periodLbl}`,
    value: fmtRpShort(t.totalSales),
    sub: `${fmtNum(t.totalTransactions)} receipt · Avg ${fmtRpShort(t.totalSales / (t.weekdaysDays + t.weekendDays))}/hr`,
    accent: NAVY,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: `Puncak Mingguan (${t.peakWeek.label})`,
    value: fmtRpShort(t.peakWeek.salesAmount),
    sub: `${t.peakWeek.rangeLabel} · ${fmtPct(t.peakWeek.sharePct)} dari sales bulan`,
    accent: AMBER,
    subColor: '#B45309',
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: 'Kontribusi Furniture vs Aksesoris',
    value: `${fmtPct(t.decemberContribution.furniturePct)} / ${fmtPct(t.decemberContribution.aksesorisPct)}`,
    sub: `Furn ${fmtRpShort(t.decemberContribution.furnitureSales)} · Aks ${fmtRpShort(t.decemberContribution.aksesorisSales)}`,
    accent: ROYAL,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: 'Dana Kini & Rupa-Rupa (Des 25)',
    value: `${fmtNum(t.financingTotals.danaKiniTransactions)} & ${fmtNum(t.financingTotals.ruparupaTransactions)} Trx`,
    sub: `DK ${fmtRpShort(t.financingTotals.danaKiniAmount)} · RR ${fmtRpShort(t.financingTotals.ruparupaAmount)}`,
    accent: EMERALD,
    subColor: EMERALD,
  });

  // Main Body (y=296..950, height=654)
  const bodyY = 296;
  const bodyH = 654;
  const leftW = 1110;
  const rightX = 46 + leftW + 18;
  const rightW = 1874 - rightX;

  // LEFT TOP: Compact Weekly Sales Chart + Per Hour Highlight (height=218)
  const topChartH = 218;
  drawCard(ctx, 46, bodyY, leftW, topChartH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`Pergerakan Sales Mingguan ${periodLbl} (W1–W5)`, 66, bodyY + 14);

  const chartAreaW = 680;
  const plotX = 72;
  const plotY = bodyY + 52;
  const plotW = chartAreaW - 24;
  const plotH = topChartH - 96;
  const maxWkAmt = Math.max(100_000_000, ...t.weeklySales.map((w) => w.salesAmount * 1.2));
  const slotW = plotW / Math.max(1, t.weeklySales.length);
  const barW = Math.min(68, slotW * 0.56);

  // Baseline
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(plotX, plotY + plotH);
  ctx.lineTo(plotX + plotW, plotY + plotH);
  ctx.stroke();

  t.weeklySales.forEach((w, idx) => {
    const cx = plotX + idx * slotW + slotW / 2;
    const bh = Math.max(6, (w.salesAmount / maxWkAmt) * plotH);
    const isPeak = w.week === t.peakWeek.week;
    drawRoundRect(ctx, cx - barW / 2, plotY + plotH - bh, barW, bh, { tl: 7, tr: 7, bl: 0, br: 0 });
    ctx.fillStyle = isPeak ? AMBER : ROYAL_LIGHT;
    ctx.fill();

    ctx.fillStyle = isPeak ? '#92400E' : NAVY;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(fmtRpShort(w.salesAmount), cx, plotY + plotH - bh - 4);

    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 12.5px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.fillText(`${w.label} (${w.rangeLabel})`, cx, plotY + plotH + 7);

    ctx.fillStyle = w.wowGrowthPct !== null && w.wowGrowthPct > 0 ? EMERALD : w.wowGrowthPct !== null && w.wowGrowthPct < 0 ? CRIMSON : SLATE_MUTED;
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillText(
      w.wowGrowthPct === null ? `${fmtPct(w.sharePct)}` : `${fmtSignedPct(w.wowGrowthPct)} WoW`,
      cx,
      plotY + plotH + 24
    );
  });

  // Mini right panel inside top card: Per Hour & Weekend Multiplier
  const miniX = 46 + chartAreaW + 18;
  const miniW = leftW - chartAreaW - 36;
  drawRoundRect(ctx, miniX, bodyY + 18, miniW, topChartH - 36, 14);
  ctx.fillStyle = BG_PANEL;
  ctx.fill();
  ctx.strokeStyle = BORDER_SOFT;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = NAVY;
  ctx.font = `800 14.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Traffic Per Hour · Weekdays vs Weekend', miniX + 16, bodyY + 30);

  const weMult = t.weekdaysAvgDailyTrx > 0 ? t.weekendAvgDailyTrx / t.weekdaysAvgDailyTrx : 1;
  const miniRows = [
    {
      label: 'Peak Jam Transaksi',
      val: `${t.peakHourOverall.label} (${fmtNum(t.peakHourOverall.transactions)} trx)`,
      color: NAVY,
    },
    {
      label: 'Golden Window 14–21',
      val: `${fmtPct(t.goldenWindowSharePct)} dari total trx`,
      color: '#B45309',
    },
    {
      label: `Weekdays (${t.weekdaysDays} hr)`,
      val: `${t.weekdaysAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hr · ${fmtRpShort(t.weekdaysAvgDailySales)}`,
      color: ROYAL,
    },
    {
      label: `Weekend (${t.weekendDays} hr)`,
      val: `${t.weekendAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hr (${weMult.toFixed(1).replace('.', ',')}× WD)`,
      color: EMERALD,
    },
  ];
  miniRows.forEach((mr, i) => {
    const ry = bodyY + 62 + i * 33;
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText(mr.label, miniX + 16, ry);
    ctx.fillStyle = mr.color;
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.fillText(mr.val, miniX + miniW - 16, ry);
  });

  // LEFT BOTTOM: Summary Masing-Masing Point dari 5 Card (height=420)
  const sumY = bodyY + topChartH + 16;
  const sumH = bodyH - topChartH - 16;
  drawCard(ctx, 46, sumY, leftW, sumH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Summary Masing-Masing Point Card Tren Desember 2025', 66, sumY + 14);

  const cardColors = [NAVY, EMERALD, AMBER, ROYAL, '#0F766E'];
  const rowStartY = sumY + 46;
  const eachH = Math.floor((sumH - 60) / Math.max(1, t.cardSummaries.length));

  t.cardSummaries.forEach((cs, idx) => {
    const cy = rowStartY + idx * eachH;
    const accent = cardColors[idx % cardColors.length];
    drawRoundRect(ctx, 64, cy, leftW - 36, eachH - 8, 12);
    ctx.fillStyle = idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = BORDER_SOFT;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Accent strip on left
    drawRoundRect(ctx, 64, cy, 6, eachH - 8, { tl: 12, bl: 12, tr: 0, br: 0 });
    ctx.fillStyle = accent;
    ctx.fill();

    // Title + Headline
    ctx.fillStyle = accent;
    ctx.font = `800 13.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(cs.title, 82, cy + 8);

    ctx.fillStyle = NAVY;
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.fillText(truncateText(ctx, cs.headline, 620), 64 + leftW - 50, cy + 8);

    // Summary prose (2 lines max)
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `600 12.2px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    const lines = wrapLines(ctx, cs.summary, leftW - 72, 2);
    lines.forEach((ln, li) => {
      ctx.fillText(ln, 82, cy + 28 + li * 16.5);
    });
  });

  // RIGHT PANEL: Insight & Action Plan Desember 2026
  drawInsightReviewPanel(ctx, rightX, bodyY, rightW, bodyH, {
    insightTitle: 'Insight Kunci Desember 2025 → 2026',
    insights: t.december2026Insights,
    reviewTitle: 'Strategi yang Harus Dilakukan (Desember 2026)',
    reviews: t.december2026Actions,
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 06B: PERGERAKAN SALES WEEKEND, WEEKDAYS & KESELURUHAN BULANAN
// ============================================================================
export async function renderTrenDesemberSalesMovementSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const t = report.trenDesember;
  const periodLbl = t?.periodLabel || 'Desember 2025';
  const { canvas, ctx } = await createBaseSlideCanvas(
    `Pergerakan Sales Weekend, Weekdays & Bulanan · ${periodLbl}`,
    `Pergerakan Harian (1–31 Des), Perbandingan Weekdays vs Weekend per Minggu (W1–W5) & Akumulasi Keseluruhan Bulanan`
  );

  if (!t || !t.hasData) {
    drawCard(ctx, 46, 200, 1828, 720, 20, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Data TREN DESEMBER belum tersedia. Lakukan sinkronisasi terlebih dahulu.',
      SLIDE_W / 2,
      560
    );
    return canvas.toDataURL('image/jpeg', 0.94);
  }

  const totalDays = Math.max(1, t.weekdaysDays + t.weekendDays);
  const avgAllDailySales = t.totalSales / totalDays;
  const wdSharePct = t.totalSales > 0 ? (t.weekdaysSales / t.totalSales) * 100 : 0;
  const weSharePct = t.totalSales > 0 ? (t.weekendSales / t.totalSales) * 100 : 0;
  const weSalesMult =
    t.weekdaysAvgDailySales > 0 ? t.weekendAvgDailySales / t.weekdaysAvgDailySales : 1;

  const dailyList = Array.isArray(t.dailySales) ? t.dailySales : [];
  const peakDay =
    dailyList.length > 0
      ? dailyList.reduce((best, cur) => (cur.salesAmount > best.salesAmount ? cur : best), dailyList[0])
      : null;

  // Normalize weekly WD/WE sales (fallback to receipt ratio only if older cache lacks fields)
  const weeklyRows = t.weeklySales.map((w) => {
    const hasExactSplit = typeof w.weekdaysSales === 'number' && typeof w.weekendSales === 'number';
    let wdAmt = hasExactSplit ? w.weekdaysSales! : 0;
    let weAmt = hasExactSplit ? w.weekendSales! : 0;
    if (!hasExactSplit) {
      const totTrx = w.weekdaysTransactions + w.weekendTransactions;
      const ratio = totTrx > 0 ? w.weekdaysTransactions / totTrx : w.week === 5 ? 1 : 5 / 7;
      wdAmt = Math.round(w.salesAmount * ratio);
      weAmt = Math.max(0, w.salesAmount - wdAmt);
    }
    const wdDays =
      typeof w.weekdaysDays === 'number' ? w.weekdaysDays : w.week === 5 ? w.daysCount : 5;
    const weDays =
      typeof w.weekendDays === 'number' ? w.weekendDays : w.week === 5 ? 0 : Math.max(0, w.daysCount - 5);
    return {
      ...w,
      wdSales: wdAmt,
      weSales: weAmt,
      wdDays,
      weDays,
    };
  });

  // --------------------------------------------------------------------------
  // 1. TOP KPI STRIP (y=178..278, h=100)
  // --------------------------------------------------------------------------
  const kpiY = 178;
  const kpiH = 100;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Total Sales Bulanan (${periodLbl})`,
    value: fmtRpShort(t.totalSales),
    sub: `${fmtNum(t.totalTransactions)} receipt · Avg ${fmtRpShort(avgAllDailySales)}/hr (${totalDays} hr)`,
    accent: NAVY,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: `Total Sales Weekdays (${t.weekdaysDays} Hari)`,
    value: fmtRpShort(t.weekdaysSales),
    sub: `${fmtPct(wdSharePct)} share · Avg ${fmtRpShort(t.weekdaysAvgDailySales)}/hr`,
    accent: ROYAL,
    subColor: ROYAL,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: `Total Sales Weekend (${t.weekendDays} Hari)`,
    value: fmtRpShort(t.weekendSales),
    sub: `${fmtPct(weSharePct)} share · Avg ${fmtRpShort(t.weekendAvgDailySales)}/hr (${weSalesMult.toFixed(2).replace('.', ',')}× WD)`,
    accent: AMBER,
    subColor: '#B45309',
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: 'Puncak Harian & Mingguan',
    value: peakDay
      ? `${peakDay.dateLabel} · ${fmtRpShort(peakDay.salesAmount)}`
      : `${t.peakWeek.label} · ${fmtRpShort(t.peakWeek.salesAmount)}`,
    sub: `Peak Minggu: ${t.peakWeek.label} (${fmtRpShort(t.peakWeek.salesAmount)} · ${fmtPct(t.peakWeek.sharePct)})`,
    accent: EMERALD,
    subColor: EMERALD,
  });

  // --------------------------------------------------------------------------
  // 2. TOP FULL-WIDTH DAILY + CUMULATIVE MONTHLY CHART (y=294..610, h=316)
  // --------------------------------------------------------------------------
  const topCardY = 294;
  const topCardH = 316;
  drawCard(ctx, 46, topCardY, 1828, topCardH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    `Pergerakan Sales Harian (Weekdays vs Weekend) & Akumulasi Keseluruhan Bulanan · ${periodLbl}`,
    66,
    topCardY + 13
  );

  const monthlyTarget =
    t.targetSales && t.targetSales > 0
      ? t.targetSales
      : t.dailyTargetSales && t.dailyTargetSales > 0
        ? t.dailyTargetSales * totalDays
        : 0;
  const dailyPacePct = totalDays > 0 ? 100 / totalDays : 3.23;

  // Top-right inline legend
  const legendItems: Array<{ label: string; color: string; kind: 'box' | 'line' | 'dash' }> = [
    { label: `Weekdays (${t.weekdaysDays} hr)`, color: ROYAL_LIGHT, kind: 'box' },
    { label: `Weekend (${t.weekendDays} hr)`, color: AMBER, kind: 'box' },
    { label: 'Akumulasi Bulanan', color: NAVY, kind: 'line' },
    { label: 'Avg WE / WD', color: '#B45309', kind: 'dash' },
  ];
  let lxCursor = 1852;
  ctx.font = `700 12px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  for (let i = legendItems.length - 1; i >= 0; i--) {
    const item = legendItems[i];
    const tw = ctx.measureText(item.label).width;
    const itemW = tw + 26;
    const ix = lxCursor - itemW;
    const iy = topCardY + 23;

    if (item.kind === 'box') {
      drawRoundRect(ctx, ix, iy - 6, 12, 12, 3);
      ctx.fillStyle = item.color;
      ctx.fill();
    } else if (item.kind === 'line') {
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      ctx.lineTo(ix + 14, iy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ix + 7, iy, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = item.color;
      ctx.fill();
    } else {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      ctx.lineTo(ix + 14, iy);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = SLATE_DARK;
    ctx.textAlign = 'left';
    ctx.fillText(item.label, ix + 18, iy);
    lxCursor = ix - 16;
  }

  // Plot geometry for 31 days
  const dPlotX = 122;
  const dPlotRight = 1796;
  const dPlotW = dPlotRight - dPlotX;
  const dPlotY = topCardY + 58;
  const dPlotH = 202;
  const dPlotBot = dPlotY + dPlotH;

  if (dailyList.length > 0) {
    const rawDailyMax = Math.max(
      t.weekendAvgDailySales * 1.15,
      ...dailyList.map((d) => d.salesAmount)
    );
    const dailyMax = Math.ceil((rawDailyMax * 1.24) / 50_000_000) * 50_000_000 || 400_000_000;
    const cumMax = Math.max(100_000_000, t.totalSales * 1.08);
    const daySlotW = dPlotW / dailyList.length;
    const dBarW = Math.min(32, Math.max(16, daySlotW * 0.62));

    // Soft weekend shading columns behind Saturday & Sunday
    dailyList.forEach((d, idx) => {
      if (d.isWeekend) {
        const sx = dPlotX + idx * daySlotW;
        ctx.fillStyle = 'rgba(254, 243, 199, 0.58)';
        ctx.fillRect(sx, dPlotY, daySlotW, dPlotH);
      }
    });

    // Week zone separators & subtle W1..W5 header tags
    const weekSpans: Array<{ week: number; startIdx: number; endIdx: number }> = [];
    dailyList.forEach((d, idx) => {
      const last = weekSpans[weekSpans.length - 1];
      if (!last || last.week !== d.week) {
        weekSpans.push({ week: d.week, startIdx: idx, endIdx: idx });
      } else {
        last.endIdx = idx;
      }
    });

    weekSpans.forEach((ws, idx) => {
      if (idx > 0) {
        const divX = dPlotX + ws.startIdx * daySlotW;
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(divX, dPlotY - 14);
        ctx.lineTo(divX, dPlotBot);
        ctx.stroke();
        ctx.restore();
      }
      const midX = dPlotX + ((ws.startIdx + ws.endIdx + 1) / 2) * daySlotW;
      ctx.fillStyle = SLATE_MUTED;
      ctx.font = `800 10.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`W${ws.week}`, midX, dPlotY - 4);
    });

    // Horizontal gridlines + Left (Daily) & Right (Cumulative Monthly) Y-Axis labels
    for (let i = 0; i <= 4; i++) {
      const frac = i / 4;
      const gy = dPlotBot - frac * dPlotH;
      ctx.strokeStyle = i === 0 ? '#94A3B8' : '#E2E8F0';
      ctx.lineWidth = i === 0 ? 1.3 : 1;
      ctx.beginPath();
      ctx.moveTo(dPlotX, gy);
      ctx.lineTo(dPlotRight, gy);
      ctx.stroke();

      // Left Y-axis: Daily Rp
      ctx.fillStyle = SLATE_MUTED;
      ctx.font = `600 11px ${FONT_FAMILY}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmtRpUltra(dailyMax * frac), dPlotX - 10, gy);

      // Right Y-axis: Cumulative Monthly Rp
      ctx.fillStyle = NAVY_MID;
      ctx.font = `700 11px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText(fmtRpUltra(cumMax * frac), dPlotRight + 10, gy);
    }

    // Y-axis mini captions
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 10px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Harian', dPlotX - 10, dPlotY - 6);
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'left';
    ctx.fillText('Akumulasi', dPlotRight + 10, dPlotY - 6);

    // Daily Bars + Value Labels + X-axis Date & Day Initial
    let runningCum = 0;
    const cumPoints: Array<{ x: number; y: number; cum: number; day: number; week: number }> = [];

    dailyList.forEach((d, idx) => {
      const cx = dPlotX + idx * daySlotW + daySlotW / 2;
      const bh = d.salesAmount > 0 ? Math.max(4, (d.salesAmount / dailyMax) * dPlotH) : 0;
      const by = dPlotBot - bh;
      const isPeakDay = peakDay && d.day === peakDay.day;

      if (bh > 0) {
        drawRoundRect(ctx, cx - dBarW / 2, by, dBarW, bh, { tl: 5, tr: 5, br: 0, bl: 0 });
        ctx.fillStyle = d.isWeekend ? (isPeakDay ? '#B45309' : AMBER) : isPeakDay ? NAVY : ROYAL_LIGHT;
        ctx.fill();
      }

      // Compact daily value on top of bar + % (Sales Harian / Target Bulanan) directly above value
      if (d.salesAmount > 0) {
        ctx.fillStyle = d.isWeekend ? '#92400E' : SLATE_DARK;
        ctx.font = `${d.isWeekend || isPeakDay ? '800' : '600'} 9.5px ${FONT_FAMILY}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(fmtRpUltra(d.salesAmount), cx, by - 2);

        const pctVal =
          monthlyTarget > 0
            ? (d.salesAmount / monthlyTarget) * 100
            : typeof d.targetPct === 'number'
              ? d.targetPct
              : null;
        if (pctVal !== null && Number.isFinite(pctVal)) {
          const pctLabel = `${pctVal.toFixed(1).replace('.', ',')}%`;
          ctx.fillStyle = pctVal >= dailyPacePct ? EMERALD : ROYAL;
          ctx.font = `800 9.2px ${FONT_FAMILY}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(pctLabel, cx, Math.max(dPlotY + 9, by - 14));
        }
      }

      // X-axis Day Number
      ctx.fillStyle = d.isWeekend ? '#B45309' : SLATE_DARK;
      ctx.font = `${d.isWeekend ? '800' : '700'} 11px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(d.day).padStart(2, '0'), cx, dPlotBot + 7);

      // X-axis Day Name short (Sab/Min highlighted)
      ctx.fillStyle = d.isWeekend ? '#D97706' : SLATE_MUTED;
      ctx.font = `${d.isWeekend ? '700' : '500'} 9.5px ${FONT_FAMILY}`;
      ctx.fillText(d.dayName.slice(0, 3), cx, dPlotBot + 22);

      runningCum += d.salesAmount;
      cumPoints.push({
        x: cx,
        y: dPlotBot - (runningCum / cumMax) * dPlotH,
        cum: runningCum,
        day: d.day,
        week: d.week,
      });
    });

    // Dashed Avg Weekend & Avg Weekdays reference lines
    const avgWeY = dPlotBot - Math.min(1, t.weekendAvgDailySales / dailyMax) * dPlotH;
    const avgWdY = dPlotBot - Math.min(1, t.weekdaysAvgDailySales / dailyMax) * dPlotH;

    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dPlotX, avgWeY);
    ctx.lineTo(dPlotRight, avgWeY);
    ctx.stroke();

    ctx.strokeStyle = ROYAL;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dPlotX, avgWdY);
    ctx.lineTo(dPlotRight, avgWdY);
    ctx.stroke();
    ctx.restore();

    // Small non-overlapping pill tags for Avg WE & Avg WD on left edge of plot
    const drawAvgTag = (yPos: number, text: string, bg: string, fg: string) => {
      ctx.font = `800 10px ${FONT_FAMILY}`;
      const tw = ctx.measureText(text).width + 12;
      drawRoundRect(ctx, dPlotX + 6, yPos - 9, tw, 18, 5);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, dPlotX + 12, yPos);
    };
    const safeWdTagY = Math.abs(avgWdY - avgWeY) < 20 ? avgWeY + 20 : avgWdY;
    drawAvgTag(avgWeY, `Avg WE ${fmtRpUltra(t.weekendAvgDailySales)}`, AMBER_SOFT, '#92400E');
    drawAvgTag(safeWdTagY, `Avg WD ${fmtRpUltra(t.weekdaysAvgDailySales)}`, BLUE_SOFT, ROYAL);

    // Cumulative Monthly Trajectory Line (NAVY with crisp white halo)
    if (cumPoints.length > 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      cumPoints.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      ctx.strokeStyle = NAVY;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      cumPoints.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();

      // Weekly milestone dots (end of W1..W5)
      const milestoneDays = new Set([7, 14, 21, 28, dailyList[dailyList.length - 1].day]);
      cumPoints.forEach((p) => {
        if (!milestoneDays.has(p.day)) return;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = NAVY;
        ctx.stroke();
      });

      // End-of-month total badge
      const lastPt = cumPoints[cumPoints.length - 1];
      const badgeTxt = `Total: ${fmtRpShort(t.totalSales)}`;
      ctx.font = `800 11.5px ${FONT_FAMILY}`;
      const bw = ctx.measureText(badgeTxt).width + 16;
      const bx = Math.min(dPlotRight - bw - 4, lastPt.x - bw - 10);
      const by = Math.max(dPlotY + 4, lastPt.y - 12);
      drawRoundRect(ctx, bx, by, bw, 22, 6);
      ctx.fillStyle = NAVY;
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeTxt, bx + bw / 2, by + 11);
    }
  } else {
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 14px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Rincian harian akan tampil otomatis setelah sinkronisasi ulang data TREN DESEMBER.',
      SLIDE_W / 2,
      dPlotY + dPlotH / 2
    );
  }

  // --------------------------------------------------------------------------
  // 3. BOTTOM ROW (y=626..952, h=326) — WEEKLY GROUPED BAR + SUMMARY TABLE
  // --------------------------------------------------------------------------
  const botY = 626;
  const botH = 326;
  const bLeftW = 918;
  const bRightX = 46 + bLeftW + 18;
  const bRightW = 1874 - bRightX;

  // BOTTOM-LEFT: Grouped Bar Chart W1–W5 (Weekdays vs Weekend vs Total Minggu)
  drawCard(ctx, 46, botY, bLeftW, botH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Pergerakan Mingguan (W1–W5): Weekdays vs Weekend vs Total', 66, botY + 14);

  // Mini Legend top-right of Bottom-Left card
  const wLeg = [
    { lbl: 'Weekdays', col: ROYAL_LIGHT },
    { lbl: 'Weekend', col: AMBER },
    { lbl: 'Total Minggu', col: NAVY },
  ];
  let wlx = 46 + bLeftW - 20;
  ctx.font = `700 11.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  for (let i = wLeg.length - 1; i >= 0; i--) {
    const item = wLeg[i];
    const tw = ctx.measureText(item.lbl).width;
    const ix = wlx - tw - 16;
    drawRoundRect(ctx, ix, botY + 17, 11, 11, 3);
    ctx.fillStyle = item.col;
    ctx.fill();
    ctx.fillStyle = SLATE_DARK;
    ctx.textAlign = 'left';
    ctx.fillText(item.lbl, ix + 15, botY + 22.5);
    wlx = ix - 14;
  }

  const wPlotX = 114;
  const wPlotW = bLeftW - 88;
  const wPlotY = botY + 56;
  const wPlotH = 192;
  const wPlotBot = wPlotY + wPlotH;
  const wMax =
    Math.ceil(
      (Math.max(200_000_000, ...weeklyRows.map((w) => w.salesAmount)) * 1.18) / 200_000_000
    ) * 200_000_000;

  for (let i = 0; i <= 4; i++) {
    const frac = i / 4;
    const gy = wPlotBot - frac * wPlotH;
    ctx.strokeStyle = i === 0 ? '#94A3B8' : '#E2E8F0';
    ctx.lineWidth = i === 0 ? 1.2 : 1;
    ctx.beginPath();
    ctx.moveTo(wPlotX, gy);
    ctx.lineTo(wPlotX + wPlotW, gy);
    ctx.stroke();

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmtRpUltra(wMax * frac), wPlotX - 8, gy);
  }

  const wSlot = wPlotW / Math.max(1, weeklyRows.length);
  const gBarW = 34;
  const gGap = 6;
  const clusterW = gBarW * 3 + gGap * 2;

  weeklyRows.forEach((w, idx) => {
    const cx = wPlotX + idx * wSlot + wSlot / 2;
    const startX = cx - clusterW / 2;
    const bars = [
      { val: w.wdSales, color: ROYAL_LIGHT, txtCol: ROYAL },
      { val: w.weSales, color: AMBER, txtCol: '#92400E' },
      { val: w.salesAmount, color: NAVY, txtCol: NAVY },
    ];

    bars.forEach((b, bi) => {
      const bx = startX + bi * (gBarW + gGap);
      const bh = b.val > 0 ? Math.max(5, (b.val / wMax) * wPlotH) : 0;
      const by = wPlotBot - bh;
      if (bh > 0) {
        drawRoundRect(ctx, bx, by, gBarW, bh, { tl: 6, tr: 6, br: 0, bl: 0 });
        ctx.fillStyle = b.color;
        ctx.fill();
      }
      ctx.fillStyle = b.val > 0 ? b.txtCol : SLATE_MUTED;
      ctx.font = `${bi === 2 ? '800' : '700'} 10.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(b.val > 0 ? fmtRpUltra(b.val) : '—', bx + gBarW / 2, by - 4);
    });

    // Week label + date range + WoW growth
    ctx.fillStyle = NAVY;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`${w.label} (${w.rangeLabel})`, cx, wPlotBot + 8);

    const wowColor =
      w.wowGrowthPct === null
        ? SLATE_MUTED
        : w.wowGrowthPct >= 0
          ? EMERALD
          : CRIMSON;
    ctx.fillStyle = wowColor;
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillText(
      w.wowGrowthPct === null
        ? `Share ${fmtPct(w.sharePct)}`
        : `${fmtSignedPct(w.wowGrowthPct)} WoW · ${fmtPct(w.sharePct)}`,
      cx,
      wPlotBot + 26
    );

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillText(`Avg ${fmtRpUltra(w.dailyAvgSales)}/hr`, cx, wPlotBot + 43);
  });

  // BOTTOM-RIGHT: Weekly Breakdown Table + Monthly Proportion Bar
  drawCard(ctx, bRightX, botY, bRightW, botH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Rekap Mingguan & Proporsi Keseluruhan Bulanan', bRightX + 20, botY + 14);

  const tblX = bRightX + 20;
  const tblW = bRightW - 40;
  const hdrY = botY + 46;
  const hdrH = 28;

  drawRoundRect(ctx, tblX, hdrY, tblW, hdrH, 8);
  ctx.fillStyle = BG_PANEL;
  ctx.fill();

  const colWdX = tblX + 340;
  const colWeX = tblX + 540;
  const colTotX = tblX + 738;
  const colShX = tblX + tblW - 12;

  ctx.font = `700 11.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = SLATE_MUTED;
  ctx.fillText('Minggu (Periode)', tblX + 12, hdrY + hdrH / 2);

  ctx.textAlign = 'right';
  ctx.fillStyle = ROYAL;
  ctx.fillText('Weekdays', colWdX, hdrY + hdrH / 2);
  ctx.fillStyle = '#B45309';
  ctx.fillText('Weekend', colWeX, hdrY + hdrH / 2);
  ctx.fillStyle = NAVY;
  ctx.fillText('Total Sales', colTotX, hdrY + hdrH / 2);
  ctx.fillStyle = SLATE_MUTED;
  ctx.fillText('Share', colShX, hdrY + hdrH / 2);

  const rH = 30;
  weeklyRows.forEach((w, idx) => {
    const ry = hdrY + hdrH + 4 + idx * rH;
    const isPeak = w.week === t.peakWeek.week;
    if (isPeak) {
      drawRoundRect(ctx, tblX, ry + 1, tblW, rH - 2, 7);
      ctx.fillStyle = AMBER_SOFT;
      ctx.fill();
    } else if (idx % 2 === 1) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(tblX, ry, tblW, rH);
    }

    const midY = ry + rH / 2;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY;
    ctx.font = `${isPeak ? '800' : '700'} 12.5px ${FONT_FAMILY}`;
    ctx.fillText(`${w.label} (${w.rangeLabel})`, tblX + 12, midY);

    ctx.textAlign = 'right';
    ctx.fillStyle = ROYAL;
    ctx.font = `700 12.5px ${FONT_FAMILY}`;
    ctx.fillText(`${fmtRpShort(w.wdSales)} (${w.wdDays}h)`, colWdX, midY);

    ctx.fillStyle = w.weSales > 0 ? '#B45309' : SLATE_MUTED;
    ctx.font = `700 12.5px ${FONT_FAMILY}`;
    ctx.fillText(w.weSales > 0 ? `${fmtRpShort(w.weSales)} (${w.weDays}h)` : '— (0h)', colWeX, midY);

    ctx.fillStyle = NAVY;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillText(fmtRpShort(w.salesAmount), colTotX, midY);

    ctx.fillStyle = isPeak ? '#92400E' : EMERALD;
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillText(fmtPct(w.sharePct), colShX, midY);
  });

  // Total Bulanan Row
  const totRowY = hdrY + hdrH + 4 + weeklyRows.length * rH + 4;
  const totRowH = 34;
  drawRoundRect(ctx, tblX, totRowY, tblW, totRowH, 9);
  ctx.fillStyle = BLUE_SOFT;
  ctx.fill();

  const totMidY = totRowY + totRowH / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `800 13px ${FONT_FAMILY}`;
  ctx.fillText(`Total ${periodLbl}`, tblX + 12, totMidY);

  ctx.textAlign = 'right';
  ctx.fillStyle = ROYAL;
  ctx.fillText(`${fmtRpShort(t.weekdaysSales)} (${t.weekdaysDays}h)`, colWdX, totMidY);
  ctx.fillStyle = '#B45309';
  ctx.fillText(`${fmtRpShort(t.weekendSales)} (${t.weekendDays}h)`, colWeX, totMidY);
  ctx.fillStyle = NAVY;
  ctx.fillText(fmtRpShort(t.totalSales), colTotX, totMidY);
  ctx.fillStyle = NAVY;
  ctx.fillText('100,0%', colShX, totMidY);

  // Bottom Monthly Proportion Bar (Weekdays vs Weekend)
  const propY = totRowY + totRowH + 14;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = ROYAL;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillText(
    `Weekdays ${fmtPct(wdSharePct)} (${fmtRpShort(t.weekdaysSales)} · ${fmtNum(t.weekdaysTransactions)} trx)`,
    tblX,
    propY
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = '#B45309';
  ctx.fillText(
    `Weekend ${fmtPct(weSharePct)} (${fmtRpShort(t.weekendSales)} · ${weSalesMult.toFixed(2).replace('.', ',')}×/hr)`,
    tblX + tblW,
    propY
  );

  const pBarY = propY + 20;
  const pBarH = 16;
  const wdBarW = Math.max(12, Math.round((wdSharePct / 100) * tblW));
  const weBarW = Math.max(12, tblW - wdBarW);

  drawRoundRect(ctx, tblX, pBarY, wdBarW, pBarH, { tl: 8, bl: 8, tr: 0, br: 0 });
  ctx.fillStyle = ROYAL_LIGHT;
  ctx.fill();

  drawRoundRect(ctx, tblX + wdBarW, pBarY, weBarW, pBarH, { tl: 0, bl: 0, tr: 8, br: 8 });
  ctx.fillStyle = AMBER;
  ctx.fill();

  // Crisp white seam
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(tblX + wdBarW - 1, pBarY, 2, pBarH);

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 06C: TREN DESEMBER 2025 VS 2024 (MINGGUAN, KATEGORI, DEPT & INSIGHT)
// ============================================================================
export async function renderTrenDesemberYoySlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const t = report.trenDesember;
  const y = t?.yoyComparison;
  const { canvas, ctx } = await createBaseSlideCanvas(
    'Tren Desember 2025 vs 2024 · Pergerakan & Departemen',
    'Perbandingan Sales Mingguan (W1–W5) & Kategori Furniture vs Aksesoris',
    { titleFontSize: 29 }
  );

  if (!t || !t.hasData || !y || !y.hasData) {
    drawCard(ctx, 46, 200, 1828, 720, 20, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Data perbandingan Desember 2024 vs 2025 belum tersedia. Lakukan sinkronisasi terlebih dahulu.',
      SLIDE_W / 2,
      560
    );
    return canvas.toDataURL('image/jpeg', 0.94);
  }

  // --------------------------------------------------------------------------
  // 1. TOP KPI STRIP (y=178..278, h=100)
  // --------------------------------------------------------------------------
  const kpiY = 178;
  const kpiH = 100;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: 'Total Sales Des 2025 vs 2024',
    value: `${fmtRpShort(y.total2025)} (${fmtSignedPct(y.yoyPct)})`,
    sub: `Des 24: ${fmtRpShort(y.total2024)} · Naik ${y.diffAmount >= 0 ? '+' : ''}${fmtRpShort(y.diffAmount)}`,
    accent: NAVY,
    subColor: y.diffAmount >= 0 ? EMERALD : CRIMSON,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: 'Furniture · Kontribusi Utama Pertumbuhan',
    value: `${fmtRpShort(y.furniture.sales2025)} (${fmtSignedPct(y.furniture.yoyPct)})`,
    sub: `Des 24: ${fmtRpShort(y.furniture.sales2024)} · ${fmtPct(y.furniture.growthContributionPct)} dari total kenaikan`,
    accent: ROYAL,
    subColor: ROYAL,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: 'Aksesoris · Tumbuh Sehat',
    value: `${fmtRpShort(y.aksesoris.sales2025)} (${fmtSignedPct(y.aksesoris.yoyPct)})`,
    sub: `Des 24: ${fmtRpShort(y.aksesoris.sales2024)} · Naik ${y.aksesoris.diffAmount >= 0 ? '+' : ''}${fmtRpShort(y.aksesoris.diffAmount)}`,
    accent: AMBER,
    subColor: '#B45309',
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: y.transactions2024 > 0 ? 'Volume Receipt & Rata-Rata Basket' : 'Volume Receipt & Basket Des 25',
    value:
      y.transactions2024 > 0
        ? `${fmtNum(y.transactions2025)} Receipt (${fmtSignedPct(y.transactionsYoyPct)})`
        : `${fmtNum(y.transactions2025)} Receipt`,
    sub:
      y.transactions2024 > 0
        ? `Des 24: ${fmtNum(y.transactions2024)} · Basket ${fmtRpShort(y.avgBasket2025)} (${fmtSignedPct(y.avgBasketYoyPct)})`
        : `Basket ${fmtRpShort(y.avgBasket2025)}/receipt · Avg ${fmtRpShort(y.total2025 / 31)}/hr`,
    accent: EMERALD,
    subColor: EMERALD,
  });

  // --------------------------------------------------------------------------
  // 2. MAIN BODY (y=294..952, h=658)
  // --------------------------------------------------------------------------
  const bodyY = 294;
  const bodyH = 658;
  const leftW = 1116;
  const rightX = 46 + leftW + 18;
  const rightW = 1874 - rightX;

  // LEFT-TOP CARD: Weekly Grouped Bar Chart Des 2024 vs Des 2025 (h=274)
  const wkCardH = 274;
  drawCard(ctx, 46, bodyY, leftW, wkCardH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('Pergerakan Sales Mingguan (W1–W5): Desember 2024 vs Desember 2025', 66, bodyY + 14);

  // Legend top-right
  const legItems = [
    { lbl: 'Desember 2024', col: '#94A3B8' },
    { lbl: 'Desember 2025', col: ROYAL_LIGHT },
    { lbl: 'Puncak W4 (2025)', col: AMBER },
  ];
  let legX = 46 + leftW - 20;
  ctx.font = `700 11.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  for (let i = legItems.length - 1; i >= 0; i--) {
    const item = legItems[i];
    const tw = ctx.measureText(item.lbl).width;
    const ix = legX - tw - 16;
    drawRoundRect(ctx, ix, bodyY + 17, 11, 11, 3);
    ctx.fillStyle = item.col;
    ctx.fill();
    ctx.fillStyle = SLATE_DARK;
    ctx.textAlign = 'left';
    ctx.fillText(item.lbl, ix + 15, bodyY + 22.5);
    legX = ix - 16;
  }

  const wPlotX = 114;
  const wPlotW = leftW - 88;
  const wPlotY = bodyY + 56;
  const wPlotH = 152;
  const wPlotBot = wPlotY + wPlotH;
  const maxWkVal =
    Math.ceil(
      (Math.max(200_000_000, ...y.weekly.map((w) => Math.max(w.sales2024, w.sales2025))) * 1.24) /
        200_000_000
    ) * 200_000_000;

  for (let i = 0; i <= 4; i++) {
    const frac = i / 4;
    const gy = wPlotBot - frac * wPlotH;
    ctx.strokeStyle = i === 0 ? '#94A3B8' : '#E2E8F0';
    ctx.lineWidth = i === 0 ? 1.2 : 1;
    ctx.beginPath();
    ctx.moveTo(wPlotX, gy);
    ctx.lineTo(wPlotX + wPlotW, gy);
    ctx.stroke();

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmtRpUltra(maxWkVal * frac), wPlotX - 10, gy);
  }

  const wSlot = wPlotW / Math.max(1, y.weekly.length);
  const bW = 48;
  const bGap = 10;

  y.weekly.forEach((w, idx) => {
    const cx = wPlotX + idx * wSlot + wSlot / 2;
    const isPeak = w.week === t.peakWeek.week;

    const h24 = w.sales2024 > 0 ? Math.max(5, (w.sales2024 / maxWkVal) * wPlotH) : 0;
    const h25 = w.sales2025 > 0 ? Math.max(5, (w.sales2025 / maxWkVal) * wPlotH) : 0;
    const x24 = cx - bW - bGap / 2;
    const x25 = cx + bGap / 2;
    const y24 = wPlotBot - h24;
    const y25 = wPlotBot - h25;

    if (h24 > 0) {
      drawRoundRect(ctx, x24, y24, bW, h24, { tl: 6, tr: 6, br: 0, bl: 0 });
      ctx.fillStyle = '#94A3B8';
      ctx.fill();
    }
    if (h25 > 0) {
      drawRoundRect(ctx, x25, y25, bW, h25, { tl: 6, tr: 6, br: 0, bl: 0 });
      ctx.fillStyle = isPeak ? AMBER : ROYAL_LIGHT;
      ctx.fill();
    }

    // Value labels directly on top of bars
    ctx.font = `700 10.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = SLATE_MUTED;
    ctx.fillText(fmtRpUltra(w.sales2024), x24 + bW / 2, y24 - 3);

    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = isPeak ? '#92400E' : NAVY;
    ctx.fillText(fmtRpUltra(w.sales2025), x25 + bW / 2, y25 - 3);

    // Growth Pill floating above the taller bar
    const topY = Math.min(y24, y25) - 21;
    const yoyTxt = `${fmtSignedPct(w.yoyPct)}`;
    ctx.font = `800 10.5px ${FONT_FAMILY}`;
    const pillW = ctx.measureText(yoyTxt).width + 14;
    const pillY = Math.max(wPlotY - 12, topY - 16);
    drawRoundRect(ctx, cx - pillW / 2, pillY, pillW, 18, 9);
    ctx.fillStyle = w.yoyPct >= 0 ? EMERALD_SOFT : CRIMSON_SOFT;
    ctx.fill();
    ctx.fillStyle = w.yoyPct >= 0 ? '#065F46' : '#991B1B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(yoyTxt, cx, pillY + 9);

    // X-Axis week title + category YoY micro-line
    ctx.fillStyle = NAVY;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`${w.label} (${w.rangeLabel})`, cx, wPlotBot + 8);

    ctx.font = `700 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = SLATE_TEXT;
    ctx.fillText(
      `Furn ${fmtSignedPct(w.furnitureYoyPct)} · Aks ${fmtSignedPct(w.aksesorisYoyPct)}`,
      cx,
      wPlotBot + 26
    );
  });

  // LEFT-BOTTOM CARD: Kategori + Top Departemen Peningkatan Terbesar (h=368)
  const deptY = bodyY + wkCardH + 16;
  const deptH = bodyH - wkCardH - 16;
  drawCard(ctx, 46, deptY, leftW, deptH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    'Kecenderungan Kategori (Furniture vs Aksesoris) & Top Departemen Meningkat',
    66,
    deptY + 13
  );

  // Two Category Comparison Boxes (y = deptY + 42..100)
  const catY = deptY + 42;
  const catH = 56;
  const catGap = 14;
  const catW = (leftW - 40 - catGap) / 2;

  const drawCatBox = (
    bx: number,
    title: string,
    stat: typeof y.furniture,
    accentCol: string,
    softBg: string
  ) => {
    drawRoundRect(ctx, bx, catY, catW, catH, 12);
    ctx.fillStyle = softBg;
    ctx.fill();
    drawRoundRect(ctx, bx, catY, 6, catH, { tl: 12, bl: 12, tr: 0, br: 0 });
    ctx.fillStyle = accentCol;
    ctx.fill();

    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = accentCol;
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillText(title, bx + 16, catY + 8);

    ctx.textAlign = 'right';
    ctx.fillStyle = EMERALD;
    ctx.font = `800 13.5px ${FONT_FAMILY}`;
    ctx.fillText(
      `${fmtSignedPct(stat.yoyPct)} (+${fmtRpShort(stat.diffAmount)})`,
      bx + catW - 14,
      catY + 8
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 12px ${FONT_FAMILY}`;
    ctx.fillText(
      `Des 24: ${fmtRpShort(stat.sales2024)}  →  Des 25: ${fmtRpShort(stat.sales2025)}`,
      bx + 16,
      catY + 30
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.fillText(
      `Share ${fmtPct(stat.share2024Pct)} → ${fmtPct(stat.share2025Pct)}`,
      bx + catW - 14,
      catY + 30
    );
  };

  drawCatBox(
    66,
    `FURNITURE · ${fmtPct(y.furniture.growthContributionPct)} Kontribusi Kenaikan`,
    y.furniture,
    ROYAL,
    '#EFF6FF'
  );
  drawCatBox(
    66 + catW + catGap,
    `AKSESORIS · ${fmtPct(y.aksesoris.growthContributionPct)} Kontribusi Kenaikan`,
    y.aksesoris,
    '#B45309',
    '#FFFBEB'
  );

  // Top 7 Growing Departments Horizontal Bar Table (fills bottom card cleanly without red strip)
  const rowsTop = y.topGrowingDepts.slice(0, 7);
  const maxDiff = Math.max(1, rowsTop[0]?.diffAmount || 1);
  const dListY = deptY + 110;
  const dRowH = 35;
  const tblLeft = 66;
  const tblRight = 46 + leftW - 20;

  rowsTop.forEach((d, idx) => {
    const ry = dListY + idx * dRowH;
    const midY = ry + dRowH / 2;

    if (idx % 2 === 0) {
      drawRoundRect(ctx, tblLeft, ry + 1, tblRight - tblLeft, dRowH - 2, 8);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
    }

    // Rank circle
    drawRoundRect(ctx, tblLeft + 8, ry + 6.5, 22, 22, 6);
    ctx.fillStyle = idx < 3 ? NAVY : '#E2E8F0';
    ctx.fill();
    ctx.fillStyle = idx < 3 ? '#FFFFFF' : SLATE_DARK;
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${idx + 1}`, tblLeft + 19, midY);

    // Category pill (FURN / AKS)
    const isFurn = d.category === 'FURNITURE';
    drawRoundRect(ctx, tblLeft + 38, ry + 7.5, 46, 20, 5);
    ctx.fillStyle = isFurn ? BLUE_SOFT : AMBER_SOFT;
    ctx.fill();
    ctx.fillStyle = isFurn ? ROYAL : '#92400E';
    ctx.font = `800 10px ${FONT_FAMILY}`;
    ctx.fillText(isFurn ? 'FURN' : 'AKS', tblLeft + 61, midY);

    // Dept Code + Name
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillText(
      truncateText(ctx, `${d.deptCode} · ${d.deptName}`, 230),
      tblLeft + 94,
      midY
    );

    // Des 24 -> Des 25
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `600 11.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.fillText(
      `${fmtRpShort(d.sales2024)} → ${fmtRpShort(d.sales2025)}`,
      tblLeft + 528,
      midY
    );

    // Horizontal growth bar
    const barX = tblLeft + 544;
    const barMaxW = 316;
    drawRoundRect(ctx, barX, midY - 6, barMaxW, 12, 6);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();

    const fillW = Math.max(12, (d.diffAmount / maxDiff) * barMaxW);
    drawRoundRect(ctx, barX, midY - 6, fillW, 12, 6);
    ctx.fillStyle = isFurn ? ROYAL_LIGHT : AMBER;
    ctx.fill();

    // +Rp Delta & +%
    ctx.textAlign = 'right';
    ctx.fillStyle = EMERALD;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    const yoyLabel = d.yoyPct !== null ? ` (${fmtSignedPct(d.yoyPct)})` : '';
    ctx.fillText(`+${fmtRpShort(d.diffAmount)}${yoyLabel}`, tblRight - 10, midY);
  });

  // RIGHT PANEL: Kesimpulan & Insight (Desember 2025 vs 2024)
  drawInsightReviewPanel(ctx, rightX, bodyY, rightW, bodyH, {
    insightTitle: 'Kesimpulan Tren Desember 2025 vs 2024',
    insights: y.conclusions,
    reviewTitle: 'Insight & Fokus Strategi',
    reviews: y.insights,
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 07: DEPARTEMEN 2025 VS 2026 (CLUSTER PENCAPAIAN & PERUBAHAN LUASAN)
// ============================================================================
export async function renderCluster2025vs2026SlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const c = report.cluster2025vs2026;
  const [range25Raw, range26Raw] = (c?.periodLabel || 'Jan–Nov 2025 vs Jan–Des 2026').split(' vs ');
  const range25Label = (range25Raw || 'Jan–Nov 2025').replace(/\s*2025\s*/i, '').trim() || 'Jan–Nov';
  const range26Label = (range26Raw || 'Jan–Des 2026').replace(/\s*2026\s*/i, '').trim() || 'Jan–Des';
  const { canvas, ctx } = await createBaseSlideCanvas(
    'DEPARTEMEN 2025 VS 2026',
    `Perbandingan Pencapaian Target 2025 (${range25Label}) vs 2026 (${range26Label}) & Perubahan Luasan · Good ≥ 100% · Poor < 100%`,
    { titleFontSize: 30 }
  );

  if (!c || !c.hasData) {
    drawCard(ctx, 46, 200, 1828, 720, 20, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Data Departemen 2025 vs 2026 belum tersedia. Lakukan sinkronisasi terlebih dahulu.',
      SLIDE_W / 2,
      560
    );
    return canvas.toDataURL('image/jpeg', 0.94);
  }

  const fmtLuas = (v: number): string =>
    v >= 1000
      ? v.toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
      : v.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 1 });

  const fmtSignedLuas = (v: number): string => {
    const sign = v > 0 ? '+' : v < 0 ? '-' : '';
    return `${sign}${fmtLuas(Math.abs(v))}`;
  };

  const findCluster = (code: 'HIJAU' | 'BIRU' | 'KUNING' | 'MERAH') =>
    c.clusters.find((x) => x.code === code) || {
      code,
      order: 1,
      label: '',
      criteria: '',
      count: 0,
      deptCodes: [],
      totalSales2025: 0,
      totalSales2026: 0,
    };

  const cGoodGood = findCluster('HIJAU');
  const cGoodPoor = findCluster('BIRU');
  const cPoorGood = findCluster('KUNING');
  const cPoorPoor = findCluster('MERAH');

  // --------------------------------------------------------------------------
  // 1. TOP KPI STRIP (y=178..276, h=98)
  // --------------------------------------------------------------------------
  const kpiY = 178;
  const kpiH = 98;
  const kpiGap = 16;
  const kpiW = (1828 - kpiGap * 3) / 4;

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Pencapaian Store 2025 (${range25Label})`,
    value: fmtPct(c.storeAch2025Pct),
    sub: `Sales ${fmtRpShort(c.storeSales2025)} / Target ${fmtRpShort(c.storeTarget2025)} · ${c.storeAch2025Pct >= 100 ? 'GOOD' : 'POOR'}`,
    accent: c.storeAch2025Pct >= 100 ? EMERALD : CRIMSON,
    subColor: c.storeAch2025Pct >= 100 ? EMERALD : CRIMSON,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 1, kpiY, kpiW, kpiH, {
    label: `Pencapaian Store 2026 (${range26Label})`,
    value: fmtPct(c.storeAch2026Pct),
    sub: `Sales ${fmtRpShort(c.storeSales2026)} / Target ${fmtRpShort(c.storeTarget2026)} · ${c.storeAch2026Pct >= 100 ? 'GOOD' : 'POOR'}`,
    accent: c.storeAch2026Pct >= 100 ? EMERALD : ROYAL,
    subColor: c.storeAch2026Pct >= 100 ? EMERALD : CRIMSON,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: 'Perubahan Luasan Store (2025 → 2026)',
    value: fmtSignedPct(c.storeSqmChangePct),
    sub: `${fmtLuas(c.storeSqm2025)} → ${fmtLuas(c.storeSqm2026)} m² (${fmtSignedLuas(c.storeSqmDiff)} m²)`,
    accent: AMBER,
    subColor: SLATE_TEXT,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: `Sebaran 4 Cluster (${c.departments.length} Departemen)`,
    value: `${cGoodGood.count} G–G · ${cGoodPoor.count} G–P · ${cPoorGood.count} P–G · ${cPoorPoor.count} P–P`,
    sub: `Status Store: ${c.storeClusterLabel} · Good ≥ 100% · Poor < 100%`,
    accent: NAVY,
    subColor: NAVY,
  });

  // --------------------------------------------------------------------------
  // 2. MAIN BODY (y=290..954, h=664)
  // --------------------------------------------------------------------------
  const bodyY = 290;
  const bodyH = 664;
  const leftW = 1140;
  const rightX = 46 + leftW + 18;
  const rightW = 1874 - rightX;

  // LEFT FULL CARD: Adaptive 2x2 Cluster Quadrant Grid (h=664)
  drawCard(ctx, 46, bodyY, leftW, bodyH, 18, '#FFFFFF', BORDER_SOFT);

  ctx.fillStyle = NAVY;
  ctx.font = `800 17.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(
    'Cluster Pencapaian Departemen 2025 vs 2026 & Perubahan Luasan',
    66,
    bodyY + 14
  );

  ctx.fillStyle = SLATE_MUTED;
  ctx.font = `700 12px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `Periode ${c.periodLabel} · Good ≥ 100% · Poor < 100%`,
    46 + leftW - 20,
    bodyY + 17
  );

  const qPadX = 18;
  const qGapX = 14;
  const qGapY = 14;
  const qStartX = 46 + qPadX;
  const qStartY = bodyY + 46;
  const qTotalW = leftW - qPadX * 2;
  const qTotalH = bodyH - 46 - 16;

  // Adaptive column widths so populated quadrants get generous space for all columns
  const leftColEmpty = cGoodGood.count === 0 && cPoorGood.count === 0;
  const rightColEmpty = cGoodPoor.count === 0 && cPoorPoor.count === 0;
  const colW: [number, number] =
    leftColEmpty && !rightColEmpty
      ? [290, qTotalW - qGapX - 290]
      : rightColEmpty && !leftColEmpty
        ? [qTotalW - qGapX - 290, 290]
        : [(qTotalW - qGapX) / 2, (qTotalW - qGapX) / 2];

  // Adaptive row heights proportional to max departments in top vs bottom row
  const topRowMax = Math.max(cGoodGood.count, cGoodPoor.count);
  const botRowMax = Math.max(cPoorGood.count, cPoorPoor.count);
  const availH = qTotalH - qGapY;
  const rawTopH =
    topRowMax + botRowMax > 0
      ? Math.round((availH * (topRowMax + 2.5)) / (topRowMax + botRowMax + 5))
      : Math.round(availH / 2);
  const row0H = Math.max(185, Math.min(availH - 185, rawTopH));
  const row1H = availH - row0H;
  const rowHeights: [number, number] = [row0H, row1H];

  const clusterThemes: Record<
    'HIJAU' | 'BIRU' | 'KUNING' | 'MERAH',
    {
      border: string;
      bg: string;
      badgeBg: string;
      titleFg: string;
      headerBg: string;
      rowAltBg: string;
    }
  > = {
    HIJAU: {
      border: '#059669',
      bg: '#ECFDF5',
      badgeBg: '#059669',
      titleFg: '#065F46',
      headerBg: '#D1FAE5',
      rowAltBg: 'rgba(255,255,255,0.68)',
    },
    BIRU: {
      border: '#2563EB',
      bg: '#EFF6FF',
      badgeBg: '#2563EB',
      titleFg: '#1E40AF',
      headerBg: '#DBEAFE',
      rowAltBg: 'rgba(255,255,255,0.72)',
    },
    KUNING: {
      border: '#D97706',
      bg: '#FFFBEB',
      badgeBg: '#D97706',
      titleFg: '#92400E',
      headerBg: '#FEF3C7',
      rowAltBg: 'rgba(255,255,255,0.72)',
    },
    MERAH: {
      border: '#DC2626',
      bg: '#FEF2F2',
      badgeBg: '#DC2626',
      titleFg: '#991B1B',
      headerBg: '#FEE2E2',
      rowAltBg: 'rgba(255,255,255,0.74)',
    },
  };

  const quadSpecs: Array<{
    code: 'HIJAU' | 'BIRU' | 'KUNING' | 'MERAH';
    col: 0 | 1;
    row: 0 | 1;
    title: string;
    subtitle: string;
  }> = [
    {
      code: 'HIJAU',
      col: 0,
      row: 0,
      title: 'GOOD – GOOD',
      subtitle: '2025 ≥ 100% & 2026 ≥ 100%',
    },
    {
      code: 'BIRU',
      col: 1,
      row: 0,
      title: 'GOOD – POOR',
      subtitle: '2025 ≥ 100% & 2026 < 100%',
    },
    {
      code: 'KUNING',
      col: 0,
      row: 1,
      title: 'POOR – GOOD',
      subtitle: '2025 < 100% & 2026 ≥ 100%',
    },
    {
      code: 'MERAH',
      col: 1,
      row: 1,
      title: 'POOR – POOR',
      subtitle: '2025 < 100% & 2026 < 100%',
    },
  ];

  quadSpecs.forEach((qs) => {
    const qx = qStartX + (qs.col === 0 ? 0 : colW[0] + qGapX);
    const qy = qStartY + (qs.row === 0 ? 0 : rowHeights[0] + qGapY);
    const qW = colW[qs.col];
    const qH = rowHeights[qs.row];
    const th = clusterThemes[qs.code];
    const items = c.departments.filter((d) => d.cluster === qs.code);

    drawRoundRect(ctx, qx, qy, qW, qH, 14);
    ctx.fillStyle = th.bg;
    ctx.fill();
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Left thick visual color accent bar
    drawRoundRect(ctx, qx, qy, 8, qH, { tl: 14, bl: 14, tr: 0, br: 0 });
    ctx.fillStyle = th.border;
    ctx.fill();

    // Header inside quadrant (NO color names, only GOOD/POOR labels)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = th.titleFg;
    ctx.font = `800 15px ${FONT_FAMILY}`;
    ctx.fillText(qs.title, qx + 18, qy + 10);

    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `600 11.2px ${FONT_FAMILY}`;
    ctx.fillText(qs.subtitle, qx + 18, qy + 29);

    // Count pill on top-right
    const cntTxt = `${items.length} Dept`;
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    const cntW = ctx.measureText(cntTxt).width + 18;
    drawRoundRect(ctx, qx + qW - cntW - 12, qy + 10, cntW, 24, 12);
    ctx.fillStyle = th.badgeBg;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cntTxt, qx + qW - cntW / 2 - 12, qy + 22);

    const innerX = qx + 16;
    const innerW = qW - 28;
    const contentTopY = qy + 48;

    if (items.length === 0) {
      drawRoundRect(ctx, innerX, contentTopY + 12, innerW, Math.max(64, qH - 76), 10);
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.fill();
      ctx.strokeStyle = th.headerBg;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = SLATE_MUTED;
      ctx.font = `600 12.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        'Tidak ada departemen',
        innerX + innerW / 2,
        contentTopY + 12 + Math.max(64, qH - 76) / 2 - 8
      );
      ctx.font = `500 11px ${FONT_FAMILY}`;
      ctx.fillText(
        'pada cluster ini',
        innerX + innerW / 2,
        contentTopY + 12 + Math.max(64, qH - 76) / 2 + 10
      );
      return;
    }

    // Structured table inside populated cluster box:
    // Columns: DEPARTEMEN | 2025 (%) | 2026 (%) | PERUBAHAN LUASAN
    const wideBox = qW >= 620;
    const tblHeaderH = 22;
    drawRoundRect(ctx, innerX, contentTopY, innerW, tblHeaderH, 6);
    ctx.fillStyle = th.headerBg;
    ctx.fill();

    const col2025X = wideBox ? innerX + innerW - 312 : innerX + innerW - 188;
    const col2026X = wideBox ? innerX + innerW - 224 : innerX + innerW - 122;
    const colAreaX = innerX + innerW - 10;
    const deptMaxW = col2025X - (innerX + 10) - 72;

    const hMid = contentTopY + tblHeaderH / 2;
    ctx.fillStyle = th.titleFg;
    ctx.font = `800 10.5px ${FONT_FAMILY}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText('DEPARTEMEN', innerX + 10, hMid);
    ctx.textAlign = 'right';
    ctx.fillText('2025 (%)', col2025X, hMid);
    ctx.fillText('2026 (%)', col2026X, hMid);
    ctx.fillText(wideBox ? 'PERUBAHAN LUASAN (25→26)' : 'LUASAN (25→26)', colAreaX, hMid);

    const rowsStartY = contentTopY + tblHeaderH + 4;
    const availRowsH = qy + qH - 10 - rowsStartY;
    const rowH = Math.min(26, availRowsH / Math.max(1, items.length));
    const fontSize = rowH >= 22 ? 12 : 11;

    items.forEach((d, rIdx) => {
      const ry = rowsStartY + rIdx * rowH;
      const midY = ry + rowH / 2;

      if (rIdx % 2 === 0) {
        drawRoundRect(ctx, innerX, ry, innerW, Math.max(14, rowH - 2), 6);
        ctx.fillStyle = th.rowAltBg;
        ctx.fill();
      }

      // Dept code + full name
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = NAVY;
      ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
      const deptLabel = `${d.groupKey} · ${d.deptName}`;
      ctx.fillText(truncateText(ctx, deptLabel, Math.max(120, deptMaxW)), innerX + 10, midY);

      // 2025 (%)
      ctx.textAlign = 'right';
      ctx.fillStyle = d.ach2025Pct >= 100 ? EMERALD : CRIMSON;
      ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
      ctx.fillText(fmtPct(d.ach2025Pct), col2025X, midY);

      // 2026 (%)
      ctx.fillStyle = d.ach2026Pct >= 100 ? EMERALD : CRIMSON;
      ctx.font = `800 ${fontSize}px ${FONT_FAMILY}`;
      ctx.fillText(fmtPct(d.ach2026Pct), col2026X, midY);

      // Perubahan Luasan (2025 -> 2026)
      const areaColor = d.sqmChangePct > 0 ? EMERALD : d.sqmChangePct < -50 ? CRIMSON : SLATE_DARK;
      ctx.fillStyle = areaColor;
      ctx.font = `700 ${fontSize - 0.5}px ${FONT_FAMILY}`;
      const areaText = wideBox
        ? `${fmtLuas(d.sqm2025)} → ${fmtLuas(d.sqm2026)} m² (${fmtSignedPct(d.sqmChangePct)})`
        : `${Math.round(d.sqm2025)}→${Math.round(d.sqm2026)} (${fmtSignedPct(d.sqmChangePct)})`;
      ctx.fillText(areaText, colAreaX, midY);
    });
  });

  // RIGHT PANEL: Kesimpulan & Strategi Departemen 2025 vs 2026
  drawInsightReviewPanel(ctx, rightX, bodyY, rightW, bodyH, {
    insightTitle: 'Kesimpulan Departemen 2025 vs 2026',
    insights: c.insights,
    reviewTitle: 'Strategi & Tindak Lanjut Cluster',
    reviews: c.reviews,
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 08: WEEKLY SMT — PENJUALAN MINGGUAN, 5 DEPT NOL & KAMUS DEPARTEMEN
// ============================================================================
export async function renderWeeklySmtSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const w = report.weeklySmt;
  const stdPct = w?.standardPct || 23;

  const { canvas, ctx } = await createBaseSlideCanvas('Weekly SMT', '');

  if (!w || !w.hasData) {
    drawCard(ctx, 46, 200, 1828, 720, 20, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Data sheet WEEKLY belum tersedia. Klik Sinkronisasi Data untuk memuat data mingguan.',
      SLIDE_W / 2,
      560
    );
    return canvas.toDataURL('image/jpeg', 0.94);
  }

  // Format Rupiah WITHOUT "Rp" prefix (per user spec: "DALAM RUPIAH TANPA SATUAN RP")
  const fmtSignedNoRp = (val: number): string => {
    const rounded = Math.round(val || 0);
    if (rounded === 0) return '0';
    const sign = rounded < 0 ? '-' : '+';
    return `${sign}${Math.abs(rounded).toLocaleString('id-ID')}`;
  };
  const fmtPlainNoRp = (val: number): string => Math.round(val || 0).toLocaleString('id-ID');

  // FULL MAIN BODY (y = 176..956, h = 780 — no top KPI cards)
  const bodyY = 176;
  const bodyH = 780;

  // LEFT CARD: Weekly SMT Performance Table
  const leftX = 46;
  const leftW = 1094;
  drawCard(ctx, leftX, bodyY, leftW, bodyH, 18, '#FFFFFF', BORDER_SOFT);

  // Column x-positions inside Left Card (tW = 1058)
  const tX = leftX + 18;
  const tW = leftW - 36;
  const colRankX = tX + 20;
  const colNameX = tX + 48;
  const colNettX = tX + 488;
  const colAchvX = tX + 606;
  const colBarX = tX + 628;
  const colBarW = 148;
  const colDiffRpX = tX + 944;
  const colDiffPctX = tX + tW - 14;

  const thY = bodyY + 14;
  const thH = 34;
  drawRoundRect(ctx, tX, thY, tW, thH, 8);
  ctx.fillStyle = NAVY;
  ctx.fill();

  const thMid = thY + thH / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 11.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText('#', colRankX, thMid);
  ctx.textAlign = 'left';
  ctx.fillText('NAMA SMT', colNameX, thMid);
  ctx.textAlign = 'right';
  ctx.fillText('NETT SALES', colNettX, thMid);
  ctx.fillText('ACHV %', colAchvX, thMid);
  ctx.textAlign = 'center';
  ctx.fillText(`VS STD ${stdPct}%`, colBarX + colBarW / 2, thMid);
  ctx.textAlign = 'right';
  ctx.fillText('SELISIH MINUS', colDiffRpX, thMid);
  ctx.fillText('MINUS %', colDiffPctX, thMid);

  const smtList = w.smts;
  const rowsTopY = thY + thH + 5;
  const footerH = 38;
  const availRowsH = bodyY + bodyH - 14 - footerH - 6 - rowsTopY;
  const rowPitch = availRowsH / Math.max(1, smtList.length);
  const rowFont = rowPitch >= 32 ? 13 : 12;

  smtList.forEach((s, idx) => {
    const ry = rowsTopY + idx * rowPitch;
    const midY = ry + rowPitch / 2;
    const isHit = s.achievementPct >= stdPct;
    const isClose = !isHit && s.achievementPct >= stdPct * 0.7;

    if (idx % 2 === 0) {
      drawRoundRect(ctx, tX, ry + 1, tW, Math.max(18, rowPitch - 2), 6);
      ctx.fillStyle = idx < 3 ? '#F0F7FF' : '#F8FAFC';
      ctx.fill();
    }

    // Rank badge
    drawRoundRect(ctx, colRankX - 13, midY - 10.5, 26, 21, 5);
    ctx.fillStyle = idx < 3 ? ROYAL : '#E2E8F0';
    ctx.fill();
    ctx.fillStyle = idx < 3 ? '#FFFFFF' : SLATE_DARK;
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${s.rank}`, colRankX, midY);

    // Name
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY;
    ctx.font = `700 ${rowFont}px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, s.fullName, 305), colNameX, midY);

    // Nett Sales (plain number without Rp)
    ctx.textAlign = 'right';
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `700 ${rowFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtPlainNoRp(s.nettSales), colNettX, midY);

    // Achv %
    ctx.fillStyle = isHit ? EMERALD : isClose ? ROYAL : CRIMSON;
    ctx.font = `800 ${rowFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtPct(s.achievementPct, 1), colAchvX, midY);

    // Mini progress bar scaled to max(stdPct * 1.15, maxAchv)
    const barScale = Math.max(stdPct * 1.15, smtList[0]?.achievementPct || stdPct);
    const barH = 10;
    const barY = midY - barH / 2;
    drawRoundRect(ctx, colBarX, barY, colBarW, barH, 5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();

    const fillW = Math.min(colBarW, Math.max(4, (s.achievementPct / barScale) * colBarW));
    drawRoundRect(ctx, colBarX, barY, fillW, barH, 5);
    ctx.fillStyle = isHit ? EMERALD : isClose ? ROYAL_LIGHT : '#EF4444';
    ctx.fill();

    // Standard % marker line
    const stdX = colBarX + Math.min(colBarW - 2, (stdPct / barScale) * colBarW);
    ctx.strokeStyle = NAVY;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(stdX, barY - 3);
    ctx.lineTo(stdX, barY + barH + 3);
    ctx.stroke();

    // Selisih Minus (tanpa satuan Rp)
    ctx.textAlign = 'right';
    ctx.fillStyle = s.diffRp >= 0 ? EMERALD : CRIMSON;
    ctx.font = `800 ${rowFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtSignedNoRp(s.diffRp), colDiffRpX, midY);

    // Minus %
    ctx.fillStyle = s.diffPct >= 0 ? EMERALD : CRIMSON;
    ctx.font = `800 ${rowFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtSignedPct(s.diffPct), colDiffPctX, midY);
  });

  // Total Footer Row inside Left Card
  const footY = bodyY + bodyH - 14 - footerH;
  drawRoundRect(ctx, tX, footY, tW, footerH, 8);
  ctx.fillStyle = '#EEF4FC';
  ctx.fill();
  ctx.strokeStyle = '#BFD3EE';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const footMid = footY + footerH / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `800 13px ${FONT_FAMILY}`;
  ctx.fillText(`TOTAL TIM (${w.totalSmt} SMT)`, colNameX, footMid);

  ctx.textAlign = 'right';
  ctx.fillStyle = NAVY;
  ctx.font = `800 13px ${FONT_FAMILY}`;
  ctx.fillText(fmtPlainNoRp(w.totalNettSales), colNettX, footMid);

  ctx.fillStyle = w.overallAchievementPct >= stdPct ? EMERALD : CRIMSON;
  ctx.fillText(fmtPct(w.overallAchievementPct, 1), colAchvX, footMid);

  ctx.fillStyle = w.overallDiffRp >= 0 ? EMERALD : CRIMSON;
  ctx.fillText(fmtSignedNoRp(w.overallDiffRp), colDiffRpX, footMid);

  ctx.fillStyle = w.overallDiffPct >= 0 ? EMERALD : CRIMSON;
  ctx.fillText(fmtSignedPct(w.overallDiffPct), colDiffPctX, footMid);

  // RIGHT COLUMN (x = 1156, w = 718, h = 780)
  const rightX = 1156;
  const rightW = 718;

  // RIGHT TOP CARD: 5 Departemen Furniture (+ KELS gabungan) yang SMT Belum Berjualan Sama Sekali (h = 334)
  const zeroH = 334;
  drawCard(ctx, rightX, bodyY, rightW, zeroH, 18, '#FFFFFF', BORDER_SOFT);

  drawRoundRect(ctx, rightX + 18, bodyY + 14, rightW - 36, 42, 10);
  ctx.fillStyle = CRIMSON_SOFT;
  ctx.fill();

  ctx.fillStyle = '#991B1B';
  ctx.font = `800 16px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('5 Dept Furniture yang SMT Belum Berjualan Sama Sekali', rightX + 32, bodyY + 35);

  ctx.fillStyle = CRIMSON;
  ctx.font = `800 11.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillText('Furniture & KELS', rightX + rightW - 30, bodyY + 35);

  const zList = w.top5ZeroDepts.slice(0, 5);
  const zStartY = bodyY + 66;
  const zRowH = 51;

  zList.forEach((d, idx) => {
    const zy = zStartY + idx * zRowH;
    const zMid = zy + (zRowH - 5) / 2;

    drawRoundRect(ctx, rightX + 18, zy, rightW - 36, zRowH - 5, 10);
    ctx.fillStyle = idx === 0 ? '#FFF5F5' : idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? '#FECACA' : '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Rank + Dept badge (wider to fit KELS cleanly)
    drawRoundRect(ctx, rightX + 26, zy + 7, 56, zRowH - 19, 8);
    ctx.fillStyle = idx < 2 ? CRIMSON : NAVY;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.deptCode, rightX + 54, zMid);

    // Dept name (cleanly centered, no SMT names list)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = NAVY;
    ctx.font = `800 14.5px ${FONT_FAMILY}`;
    ctx.fillText(
      truncateText(ctx, `#${d.rank} ${d.deptName}`, 248),
      rightX + 92,
      zMid
    );

    // Bar
    const zBarX = rightX + 352;
    const zBarW = 210;
    const zBarY = zMid - 6;
    drawRoundRect(ctx, zBarX, zBarY, zBarW, 12, 6);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    const zFillW = Math.max(6, (d.zeroSmtCount / Math.max(1, d.totalSmtCount)) * zBarW);
    drawRoundRect(ctx, zBarX, zBarY, zFillW, 12, 6);
    ctx.fillStyle = idx < 2 ? CRIMSON : AMBER;
    ctx.fill();

    // Count & %
    ctx.textAlign = 'right';
    ctx.fillStyle = idx < 2 ? CRIMSON : NAVY;
    ctx.font = `800 13.5px ${FONT_FAMILY}`;
    ctx.fillText(`${d.zeroSmtCount}/${d.totalSmtCount} SMT`, rightX + rightW - 28, zy + 15);

    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillText(`${fmtPct(d.zeroSharePct, 0)} belum jual`, rightX + rightW - 28, zy + 33);
  });

  // RIGHT BOTTOM CARD: Kamus Kategori (y = 524, h = 432)
  const kamusY = bodyY + zeroH + 14;
  const kamusH = bodyH - zeroH - 14;
  drawCard(ctx, rightX, kamusY, rightW, kamusH, 18, '#FFFFFF', BORDER_SOFT);

  drawRoundRect(ctx, rightX + 18, kamusY + 14, rightW - 36, 40, 10);
  ctx.fillStyle = BLUE_SOFT;
  ctx.fill();

  ctx.fillStyle = NAVY;
  ctx.font = `800 16.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kamus Kategori', rightX + 32, kamusY + 34);

  ctx.fillStyle = NAVY;
  ctx.font = `800 13.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillText(`${fmtNum(w.totalKamusCount)} Trx`, rightX + rightW - 30, kamusY + 34);

  // Table header inside Kamus card
  const khY = kamusY + 62;
  ctx.fillStyle = SLATE_MUTED;
  ctx.font = `800 10.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('PASANGAN KAMUS KATEGORI', rightX + 52, khY + 8);
  ctx.textAlign = 'center';
  ctx.fillText('ZONA', rightX + 392, khY + 8);
  ctx.textAlign = 'right';
  ctx.fillText('TRX', rightX + 584, khY + 8);
  ctx.fillText('NETT SALES', rightX + rightW - 24, khY + 8);

  const kPairs = w.kamusPairs.slice(0, 12);
  const maxKCount = Math.max(1, kPairs[0]?.count || 1);
  const kStartY = khY + 20;
  const kAvailH = kamusY + kamusH - 12 - kStartY;
  const kRowH = kAvailH / Math.max(1, kPairs.length);

  const zonePillColor = (z: 'living' | 'sleeping' | 'dining') => {
    if (z === 'living') return { bg: '#DBEAFE', fg: '#1D4ED8', short: 'Living' };
    if (z === 'sleeping') return { bg: '#E0E7FF', fg: '#4338CA', short: 'Sleeping' };
    return { bg: '#FEF3C7', fg: '#B45309', short: 'Dining' };
  };

  kPairs.forEach((p, idx) => {
    const ky = kStartY + idx * kRowH;
    const kMid = ky + kRowH / 2;
    const isZero = p.count === 0;

    if (idx % 2 === 0) {
      drawRoundRect(ctx, rightX + 18, ky + 1, rightW - 36, Math.max(18, kRowH - 2), 6);
      ctx.fillStyle = idx < 3 && !isZero ? '#F0F7FF' : '#F8FAFC';
      ctx.fill();
    }

    // Rank
    drawRoundRect(ctx, rightX + 24, kMid - 9.5, 24, 19, 5);
    ctx.fillStyle = idx < 3 && !isZero ? ROYAL : '#E2E8F0';
    ctx.fill();
    ctx.fillStyle = idx < 3 && !isZero ? '#FFFFFF' : SLATE_MUTED;
    ctx.font = `800 10.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${p.rank}`, rightX + 36, kMid);

    // Pair label + sublabel
    ctx.textAlign = 'left';
    ctx.fillStyle = isZero ? SLATE_MUTED : NAVY;
    ctx.font = `800 12px ${FONT_FAMILY}`;
    const pairText = `${p.label}  ·  ${p.sublabel}`;
    ctx.fillText(truncateText(ctx, pairText, 296), rightX + 54, kMid);

    // Zone pill
    const zp = zonePillColor(p.zoneId);
    drawRoundRect(ctx, rightX + 358, kMid - 9.5, 68, 19, 9.5);
    ctx.fillStyle = zp.bg;
    ctx.fill();
    ctx.fillStyle = zp.fg;
    ctx.font = `800 10px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.fillText(zp.short, rightX + 392, kMid);

    // Mini count bar
    const kbX = rightX + 436;
    const kbW = 96;
    drawRoundRect(ctx, kbX, kMid - 4.5, kbW, 9, 4.5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    if (p.count > 0) {
      const kFill = Math.max(6, (p.count / maxKCount) * kbW);
      drawRoundRect(ctx, kbX, kMid - 4.5, kFill, 9, 4.5);
      ctx.fillStyle = idx < 3 ? ROYAL : ROYAL_LIGHT;
      ctx.fill();
    }

    // Trx count
    ctx.textAlign = 'right';
    ctx.fillStyle = isZero ? SLATE_MUTED : idx < 3 ? ROYAL : NAVY;
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillText(`${p.count} trx`, rightX + 584, kMid);

    // Nett Sales (plain without Rp)
    ctx.fillStyle = isZero ? SLATE_MUTED : SLATE_DARK;
    ctx.font = `700 11.5px ${FONT_FAMILY}`;
    ctx.fillText(p.nettSales > 0 ? fmtPlainNoRp(p.nettSales) : '-', rightX + rightW - 24, kMid);
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

// ============================================================================
// SLIDE 08B: WEEKLY STORE — DESEMBER 2026 VS DESEMBER 2025
// ============================================================================
export async function renderWeeklyStoreSlideJpg(
  report: DownloadReportPayload
): Promise<string> {
  const ws = report.weeklyStore;
  const subTitle = ws?.hasData
    ? `Periode Setara ${ws.dateRangeLabel} · Store & Departemen (Nett ex-PPN) · Weekend vs Weekdays · Bertumbuh vs Tidak Bertumbuh`
    : 'Perbandingan Sales Desember 2026 vs Desember 2025 (Store, Departemen, Weekend & Weekdays)';

  const { canvas, ctx } = await createBaseSlideCanvas(
    'Weekly Store · Des 2026 vs Des 2025',
    subTitle,
    { titleFontSize: 34 }
  );

  if (!ws || !ws.hasData) {
    drawCard(ctx, 46, 200, 1828, 720, 20, '#FFFFFF', BORDER_SOFT);
    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      'Data Weekly Store belum tersedia. Klik Sinkronisasi Data untuk memuat data WEEKLY & TREN DESEMBER.',
      SLIDE_W / 2,
      560
    );
    return canvas.toDataURL('image/jpeg', 0.94);
  }

  const fmtSignedRp = (v: number): string => {
    const sign = v > 0 ? '+' : '';
    return `${sign}${fmtRpShort(v)}`;
  };
  const fmtSignedUltra = (v: number): string => {
    const sign = v > 0 ? '+' : v < 0 ? '-' : '';
    return `${sign}${fmtRpUltra(Math.abs(v))}`;
  };

  // 1. TOP 4 KPI STRIP (y = 172, h = 104, gap = 14)
  const kpiY = 172;
  const kpiH = 104;
  const kpiGap = 14;
  const kpiW = (1828 - kpiGap * 3) / 4;

  const topGrow = ws.growingDepts[0];
  const deepestDrop = [...ws.decliningDepts].sort((a, b) => a.diffRp - b.diffRp)[0];

  drawKpiCard(ctx, 46, kpiY, kpiW, kpiH, {
    label: `Store Nett (${ws.dateRangeLabel} 2026)`,
    value: `${fmtRpShort(ws.storeSales2026)} (${fmtSignedPct(ws.storeGrowthPct)})`,
    sub: `vs Des 2025 ${fmtRpShort(ws.storeSales2025)} · Gap ${fmtSignedRp(ws.storeDiffRp)}`,
    accent: ws.storeGrowthPct >= 0 ? EMERALD : CRIMSON,
    subColor: ws.storeDiffRp >= 0 ? EMERALD : CRIMSON,
    highlightBg: true,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap), kpiY, kpiW, kpiH, {
    label: `Weekdays · Rata-Rata Harian (${ws.weekdays.days2026} hr)`,
    value: `${fmtRpShort(ws.weekdays.avgPerDay2026)}/hr (${fmtSignedPct(ws.weekdays.avgGrowthPct)})`,
    sub: `Total ${fmtRpShort(ws.weekdays.total2026)} (${fmtPct(ws.weekdays.share2026Pct)}) vs 2025 ${fmtRpShort(ws.weekdays.avgPerDay2025)}/hr`,
    accent: ROYAL,
    subColor: ws.weekdays.avgGrowthPct >= 0 ? EMERALD : SLATE_TEXT,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 2, kpiY, kpiW, kpiH, {
    label: `Weekend · Rata-Rata Harian (${ws.weekend.days2026} hr)`,
    value: `${fmtRpShort(ws.weekend.avgPerDay2026)}/hr (${fmtSignedPct(ws.weekend.avgGrowthPct)})`,
    sub: `Total ${fmtRpShort(ws.weekend.total2026)} (${fmtPct(ws.weekend.share2026Pct)}) vs 2025 ${fmtRpShort(ws.weekend.avgPerDay2025)}/hr`,
    accent: AMBER,
    subColor: ws.weekend.avgGrowthPct >= 0 ? EMERALD : CRIMSON,
  });

  drawKpiCard(ctx, 46 + (kpiW + kpiGap) * 3, kpiY, kpiW, kpiH, {
    label: `Status Departemen (${ws.totalDepts} Dept Aktif)`,
    value: `${ws.growingCount} Bertumbuh · ${ws.decliningCount} Turun`,
    sub: `${topGrow ? `Tumbuh: ${topGrow.deptCode} ${fmtSignedPct(topGrow.growthPct)}` : 'Belum ada tumbuh'}${deepestDrop ? ` · Turun: ${deepestDrop.deptCode} ${fmtSignedRp(deepestDrop.diffRp)}` : ''}`,
    accent: ws.growingCount > 0 ? EMERALD : CRIMSON,
    subColor: SLATE_TEXT,
  });

  // 2. MAIN 2-COLUMN BODY (y = 290..958, h = 668)
  const bodyY = 290;
  const bodyH = 668;
  const leftX = 46;
  const leftW = 966;
  const rightX = leftX + leftW + 16; // 1028
  const rightW = 1874 - rightX; // 846

  // =========================================================================
  // LEFT TOP CARD: PERGERAKAN HARIAN & WEEKEND VS WEEKDAYS (h = 336)
  // =========================================================================
  const chartCardH = 336;
  drawCard(ctx, leftX, bodyY, leftW, chartCardH, 18, '#FFFFFF', BORDER_SOFT);

  // Card Title + Legend
  ctx.fillStyle = NAVY;
  ctx.font = `800 16px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Pergerakan Sales Harian & Weekend vs Weekdays (${ws.dateRangeLabel})`, leftX + 20, bodyY + 26);

  // Legend on top-right
  const legY = bodyY + 26;
  const drawLegItem = (x: number, color: string, label: string) => {
    drawRoundRect(ctx, x, legY - 5, 11, 11, 3);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 15, legY);
  };
  drawLegItem(leftX + 592, '#94A3B8', 'Des 2025');
  drawLegItem(leftX + 674, ROYAL, 'Des 2026 (WD)');
  drawLegItem(leftX + 784, AMBER, 'Des 2026 (WE)');

  // Plot Area
  const plotX = leftX + 58;
  const plotY = bodyY + 52;
  const plotW = leftW - 78;
  const plotH = 192;
  const days = ws.dailyPoints;
  const maxDayVal = Math.max(
    50_000_000,
    ...days.flatMap((d) => [d.sales2025, d.sales2026])
  );
  const yMax = Math.ceil(maxDayVal / 50_000_000) * 50_000_000;

  // Horizontal Gridlines
  for (let g = 0; g <= 4; g++) {
    const gy = plotY + plotH - (g / 4) * plotH;
    ctx.strokeStyle = g === 0 ? '#CBD5E1' : '#E2E8F0';
    ctx.lineWidth = g === 0 ? 1.2 : 0.8;
    ctx.beginPath();
    ctx.moveTo(plotX, gy);
    ctx.lineTo(plotX + plotW, gy);
    ctx.stroke();

    ctx.fillStyle = SLATE_MUTED;
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmtRpUltra((yMax * g) / 4), plotX - 8, gy);
  }

  // Grouped Bars for each day
  const nDays = Math.max(1, days.length);
  const slotW = plotW / nDays;
  const barW = Math.min(20, Math.max(7, slotW * 0.34));
  const barGap = Math.max(2, Math.min(4, slotW * 0.06));

  days.forEach((pt, idx) => {
    const sx = plotX + idx * slotW;
    const centerX = sx + slotW / 2;

    // Subtle Weekend highlight band (for Weekend 2026)
    if (pt.isWeekend2026) {
      drawRoundRect(ctx, sx + 2, plotY, slotW - 4, plotH, 6);
      ctx.fillStyle = 'rgba(254, 243, 199, 0.55)';
      ctx.fill();
    }

    // Bar 2025 (left)
    const h25 = Math.max(2, (pt.sales2025 / yMax) * plotH);
    const x25 = centerX - barGap / 2 - barW;
    const y25 = plotY + plotH - h25;
    drawRoundRect(ctx, x25, y25, barW, h25, { tl: 4, tr: 4, br: 0, bl: 0 });
    ctx.fillStyle = pt.isWeekend2025 ? '#64748B' : '#CBD5E1';
    ctx.fill();

    // Bar 2026 (right)
    const h26 = Math.max(2, (pt.sales2026 / yMax) * plotH);
    const x26 = centerX + barGap / 2;
    const y26 = plotY + plotH - h26;
    drawRoundRect(ctx, x26, y26, barW, h26, { tl: 4, tr: 4, br: 0, bl: 0 });
    ctx.fillStyle = pt.isWeekend2026 ? AMBER : ROYAL;
    ctx.fill();

    // Compact value label above 2026 bar (when readable)
    if (nDays <= 16 && pt.sales2026 > 0) {
      ctx.fillStyle = pt.isWeekend2026 ? '#B45309' : NAVY;
      ctx.font = `800 9.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(fmtRpUltra(pt.sales2026), x26 + barW / 2, Math.max(plotY + 10, y26 - 3));
    }

    // X-axis Day number & DOW tags
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pt.isWeekend2026 ? '#B45309' : NAVY;
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillText(pt.label, centerX, plotY + plotH + 5);

    if (nDays <= 18) {
      ctx.fillStyle = pt.isWeekend2026 ? '#B45309' : SLATE_MUTED;
      ctx.font = `700 9.5px ${FONT_FAMILY}`;
      ctx.fillText(pt.dow2026, centerX, plotY + plotH + 19);
    }
  });

  // Bottom WD vs WE Summary Strip inside Left Top Card
  const stripY = bodyY + chartCardH - 50;
  const stripH = 38;
  const halfW = (leftW - 48) / 2;

  // Weekdays summary pill-box (clean flat tint)
  drawRoundRect(ctx, leftX + 18, stripY, halfW, stripH, 9);
  ctx.fillStyle = '#F1F5F9';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `800 11.5px ${FONT_FAMILY}`;
  ctx.fillText('WEEKDAYS', leftX + 30, stripY + 13);
  ctx.fillStyle = SLATE_TEXT;
  ctx.font = `700 11px ${FONT_FAMILY}`;
  ctx.fillText(
    `2025 ${fmtRpShort(ws.weekdays.total2025)} → 2026 ${fmtRpShort(ws.weekdays.total2026)}`,
    leftX + 30,
    stripY + 28
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = ws.weekdays.avgGrowthPct >= 0 ? EMERALD : CRIMSON;
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillText(`Avg ${fmtSignedPct(ws.weekdays.avgGrowthPct)}`, leftX + 18 + halfW - 12, stripY + 13);
  ctx.fillStyle = ROYAL;
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillText(
    `Share ${fmtPct(ws.weekdays.share2025Pct)} → ${fmtPct(ws.weekdays.share2026Pct)}`,
    leftX + 18 + halfW - 12,
    stripY + 28
  );

  // Weekend summary box
  const weBoxX = leftX + 18 + halfW + 12;
  drawRoundRect(ctx, weBoxX, stripY, halfW, stripH, 9);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#92400E';
  ctx.font = `800 11.5px ${FONT_FAMILY}`;
  ctx.fillText('WEEKEND', weBoxX + 12, stripY + 13);
  ctx.fillStyle = SLATE_TEXT;
  ctx.font = `700 11px ${FONT_FAMILY}`;
  ctx.fillText(
    `2025 ${fmtRpShort(ws.weekend.total2025)} → 2026 ${fmtRpShort(ws.weekend.total2026)}`,
    weBoxX + 12,
    stripY + 28
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = ws.weekend.avgGrowthPct >= 0 ? EMERALD : CRIMSON;
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillText(`Avg ${fmtSignedPct(ws.weekend.avgGrowthPct)}`, weBoxX + halfW - 12, stripY + 13);
  ctx.fillStyle = '#B45309';
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillText(
    `Share ${fmtPct(ws.weekend.share2025Pct)} → ${fmtPct(ws.weekend.share2026Pct)}`,
    weBoxX + halfW - 12,
    stripY + 28
  );

  // =========================================================================
  // LEFT BOTTOM CARD: APA YANG MENONJOL DI DESEMBER 2026 VS DESEMBER 2025
  // =========================================================================
  const hlY = bodyY + chartCardH + 14;
  const hlH = bodyH - chartCardH - 14; // 318
  drawCard(ctx, leftX, hlY, leftW, hlH, 18, '#FFFFFF', BORDER_SOFT);

  drawRoundRect(ctx, leftX + 18, hlY + 14, leftW - 36, 38, 10);
  ctx.fillStyle = BLUE_SOFT;
  ctx.fill();

  ctx.fillStyle = NAVY;
  ctx.font = `800 15.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Apa yang Menonjol di Desember 2026 dibanding Desember 2025', leftX + 32, hlY + 33);

  ctx.fillStyle = ROYAL;
  ctx.font = `800 11.5px ${FONT_FAMILY}`;
  ctx.textAlign = 'right';
  ctx.fillText(
    `Furniture ${fmtPct(ws.furnitureShare2026Pct)} · Aksesoris ${fmtPct(ws.aksesorisShare2026Pct)}`,
    leftX + leftW - 30,
    hlY + 33
  );

  const hlGridY = hlY + 62;
  const hlGapX = 12;
  const hlGapY = 10;
  const hlItemW = (leftW - 36 - hlGapX) / 2;
  const hlItemH = (hlH - 76 - hlGapY) / 2; // ~116

  const hlPalette: Record<string, { bg: string; border: string; headerBg: string; accent: string }> = {
    positif: { bg: '#F0FDF4', border: '#BBF7D0', headerBg: '#DCFCE7', accent: EMERALD },
    pergeseran: { bg: '#EFF6FF', border: '#BFDBFE', headerBg: '#DBEAFE', accent: ROYAL },
    produk: { bg: '#FFFBEB', border: '#FDE68A', headerBg: '#FEF3C7', accent: '#B45309' },
    perhatian: { bg: '#FEF2F2', border: '#FECACA', headerBg: '#FEE2E2', accent: CRIMSON },
  };

  ws.highlights.slice(0, 4).forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const ix = leftX + 18 + col * (hlItemW + hlGapX);
    const iy = hlGridY + row * (hlItemH + hlGapY);
    const pal = hlPalette[item.category] || hlPalette.pergeseran;

    drawRoundRect(ctx, ix, iy, hlItemW, hlItemH, 12);
    ctx.fillStyle = pal.bg;
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Top mini header strip inside card
    drawRoundRect(ctx, ix + 1, iy + 1, hlItemW - 2, 29, { tl: 11, tr: 11, br: 0, bl: 0 });
    ctx.fillStyle = pal.headerBg;
    ctx.fill();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY;
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, item.title, hlItemW - 24), ix + 12, iy + 15.5);

    // Metric highlight line
    ctx.fillStyle = pal.accent;
    ctx.font = `800 13px ${FONT_FAMILY}`;
    ctx.fillText(truncateText(ctx, item.metric, hlItemW - 24), ix + 12, iy + 44);

    // Wrapped detail text (max 3 lines)
    ctx.fillStyle = SLATE_DARK;
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    const dLines = wrapLines(ctx, item.detail, hlItemW - 24, 3);
    dLines.forEach((ln, li) => {
      ctx.fillText(ln, ix + 12, iy + 57 + li * 16.5);
    });
  });

  // =========================================================================
  // RIGHT FULL-HEIGHT CARD: PERBANDINGAN DEPARTEMEN (BERTUMBUH VS TURUN)
  // =========================================================================
  drawCard(ctx, rightX, bodyY, rightW, bodyH, 18, '#FFFFFF', BORDER_SOFT);

  // Header Banner
  drawRoundRect(ctx, rightX + 16, bodyY + 14, rightW - 32, 40, 10);
  ctx.fillStyle = BG_PANEL;
  ctx.fill();
  ctx.strokeStyle = BORDER_SOFT;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `800 15px ${FONT_FAMILY}`;
  ctx.fillText('Perbandingan Departemen · Bertumbuh vs Tidak Bertumbuh', rightX + 28, bodyY + 34);

  // Right status summary
  ctx.textAlign = 'right';
  ctx.fillStyle = CRIMSON;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  const dropTxt = `${ws.decliningCount} Turun`;
  ctx.fillText(dropTxt, rightX + rightW - 28, bodyY + 34);
  const dropW = ctx.measureText(dropTxt).width;
  ctx.fillStyle = SLATE_MUTED;
  ctx.fillText(' · ', rightX + rightW - 28 - dropW, bodyY + 34);
  const sepW = ctx.measureText(' · ').width;
  ctx.fillStyle = EMERALD;
  ctx.fillText(`${ws.growingCount} Bertumbuh`, rightX + rightW - 28 - dropW - sepW, bodyY + 34);

  // Table Header
  const dtX = rightX + 16;
  const dtW = rightW - 32;
  const dtHeaderY = bodyY + 62;
  const dtHeaderH = 30;
  drawRoundRect(ctx, dtX, dtHeaderY, dtW, dtHeaderH, 7);
  ctx.fillStyle = NAVY;
  ctx.fill();

  const dColDeptX = dtX + 12;
  const dCol25X = dtX + 365;
  const dCol26X = dtX + 472;
  const dColDiffX = dtX + 580;
  const dColBarX = dtX + 596;
  const dColBarW = 104;
  const dColPctX = dtX + dtW - 12;

  const dhMid = dtHeaderY + dtHeaderH / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 10.5px ${FONT_FAMILY}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('DEPARTEMEN (KODE 26 ← 25)', dColDeptX, dhMid);
  ctx.textAlign = 'right';
  ctx.fillText('DES 2025', dCol25X, dhMid);
  ctx.fillText('DES 2026', dCol26X, dhMid);
  ctx.fillText('SELISIH', dColDiffX, dhMid);
  ctx.textAlign = 'center';
  ctx.fillText('TREN', dColBarX + dColBarW / 2, dhMid);
  ctx.textAlign = 'right';
  ctx.fillText('GROWTH', dColPctX, dhMid);

  const dRows = ws.departments;
  const dStartY = dtHeaderY + dtHeaderH + 4;
  const dFootH = 36;
  const dAvailH = bodyY + bodyH - 14 - dFootH - 6 - dStartY;
  const dRowPitch = dAvailH / Math.max(1, dRows.length);
  const dFont = dRowPitch >= 25 ? 11.5 : 10.5;
  const maxAbsPct = Math.max(100, ...dRows.map((d) => Math.min(200, Math.abs(d.growthPct))));

  dRows.forEach((d, idx) => {
    const ry = dStartY + idx * dRowPitch;
    const midY = ry + dRowPitch / 2;
    const isGrow = d.isGrowing;

    // Row background: soft emerald tint for growing depts, zebra slate for declining
    drawRoundRect(ctx, dtX, ry + 0.5, dtW, Math.max(16, dRowPitch - 1.5), 5);
    if (isGrow) {
      ctx.fillStyle = '#ECFDF5';
    } else {
      ctx.fillStyle = idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    }
    ctx.fill();

    // Dept code tag
    const tagW = d.deptCode.length > 3 ? 46 : 32;
    drawRoundRect(ctx, dColDeptX, midY - 8.5, tagW, 17, 4);
    ctx.fillStyle = isGrow ? EMERALD : NAVY_MID;
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 9.5px ${FONT_FAMILY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.deptCode, dColDeptX + tagW / 2, midY);

    // Dept name + old code
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY;
    ctx.font = `700 ${dFont}px ${FONT_FAMILY}`;
    const labelName = d.oldCodeLabel && d.oldCodeLabel !== d.deptCode
      ? `${d.deptName} (${d.oldCodeLabel})`
      : d.deptName;
    ctx.fillText(truncateText(ctx, labelName, 212 - (tagW - 32)), dColDeptX + tagW + 7, midY);

    // Des 2025
    ctx.textAlign = 'right';
    ctx.fillStyle = SLATE_TEXT;
    ctx.font = `600 ${dFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtRpUltra(d.sales2025), dCol25X, midY);

    // Des 2026
    ctx.fillStyle = NAVY;
    ctx.font = `700 ${dFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtRpUltra(d.sales2026), dCol26X, midY);

    // Selisih
    ctx.fillStyle = isGrow ? EMERALD : CRIMSON;
    ctx.font = `700 ${dFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtSignedUltra(d.diffRp), dColDiffX, midY);

    // Diverging mini bar centered inside dColBarX..dColBarX+dColBarW
    const bMidX = dColBarX + dColBarW / 2;
    const halfBar = dColBarW / 2 - 2;
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bMidX, midY - 6);
    ctx.lineTo(bMidX, midY + 6);
    ctx.stroke();

    const clampedRatio = Math.min(1, Math.abs(d.growthPct) / maxAbsPct);
    const segW = Math.max(4, clampedRatio * halfBar);
    drawRoundRect(
      ctx,
      isGrow ? bMidX : bMidX - segW,
      midY - 4,
      segW,
      8,
      3
    );
    ctx.fillStyle = isGrow ? EMERALD : '#EF4444';
    ctx.fill();

    // Growth %
    ctx.textAlign = 'right';
    ctx.fillStyle = isGrow ? EMERALD : CRIMSON;
    ctx.font = `800 ${dFont}px ${FONT_FAMILY}`;
    ctx.fillText(fmtSignedPct(d.growthPct), dColPctX, midY);
  });

  // Total Store Footer Row inside Right Card
  const dFootY = bodyY + bodyH - 14 - dFootH;
  drawRoundRect(ctx, dtX, dFootY, dtW, dFootH, 8);
  ctx.fillStyle = '#EEF4FC';
  ctx.fill();
  ctx.strokeStyle = '#BFD3EE';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const dfMid = dFootY + dFootH / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = NAVY;
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillText(`TOTAL STORE (${ws.dateRangeLabel})`, dColDeptX, dfMid);

  ctx.textAlign = 'right';
  ctx.fillStyle = SLATE_DARK;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillText(fmtRpShort(ws.storeSales2025), dCol25X, dfMid);
  ctx.fillStyle = NAVY;
  ctx.fillText(fmtRpShort(ws.storeSales2026), dCol26X, dfMid);
  ctx.fillStyle = ws.storeDiffRp >= 0 ? EMERALD : CRIMSON;
  ctx.fillText(fmtSignedUltra(ws.storeDiffRp), dColDiffX, dfMid);
  ctx.fillText(fmtSignedPct(ws.storeGrowthPct), dColPctX, dfMid);

  return canvas.toDataURL('image/jpeg', 0.94);
}
