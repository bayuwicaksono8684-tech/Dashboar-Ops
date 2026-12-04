import type { DashboardPayload } from '../types/dashboard';

export interface DeadstockSlideInput {
  dsLabel: string;
  dsType: 'DS3' | 'DS6' | 'DS12';
  sold: NonNullable<DashboardPayload['deadstock']['sold']>;
}

const SLIDE_W = 1920;
const SLIDE_H = 1080;
const SLIDE_TEMPLATE_URL =
  '/assets/aistudio/file_00000000b5ac82119a03025059b14e0f_4542f06c.png';

// Executive Corporate Palette: Navy, Royal Blue, Teal, Gold, Slate accents
const NAVY = '#0F294A';
const NAVY_MID = '#163A66';
const ROYAL = '#1D4ED8';
const ROYAL_LIGHT = '#3B82F6';
const GOLD = '#F5B82E';
const GOLD_BRIGHT = '#FCD34D';
const GOLD_DEEP = '#D97706';
const EMERALD = '#0E8A6D';
const SLATE_DARK = '#1E293B';
const SLATE_TEXT = '#475569';
const SLATE_MUTED = '#64748B';
const BORDER_SOFT = '#D9E4F2';

const DONUT_PALETTE = [
  '#0F294A', // 1. Deep Navy (Top Contributor)
  '#1D4ED8', // 2. Royal Blue
  '#0E8A6D', // 3. Emerald Teal
  '#E59A1A', // 4. Executive Gold
  '#3B82F6', // 5. Sky Royal
  '#5B5BD6', // 6. Corporate Indigo
  '#D96B43', // 7. Warm Terracotta
  '#14B8A6', // 8. Bright Teal
];
const OTHER_DONUT_COLOR = '#94A3B8';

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

function formatNumberId(val: number): string {
  return Math.round(val || 0).toLocaleString('id-ID');
}

function formatRupiahFull(val: number): string {
  const n = Math.round(val || 0);
  const abs = Math.abs(n).toLocaleString('id-ID');
  return `${n < 0 ? '-Rp' : 'Rp'}${abs}`;
}

function formatRupiahShort(val: number): string {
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

function formatRupiahUltraShort(val: number): string {
  const abs = Math.abs(val || 0);
  if (abs === 0) return '0';
  if (abs >= 1_000_000_000) {
    return `${(abs / 1_000_000_000).toFixed(1).replace('.', ',')}M`;
  }
  if (abs >= 1_000_000) {
    const jt = abs / 1_000_000;
    return `${jt.toFixed(jt >= 10 ? 1 : 2).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1')}Jt`;
  }
  if (abs >= 1_000) {
    return `${Math.round(abs / 1_000)}Rb`;
  }
  return `${Math.round(abs)}`;
}

function formatPct(num: number, den: number): string {
  if (!den || den <= 0) return '0,0%';
  const pct = (num / den) * 100;
  if (pct <= 0) return '0,0%';
  return `${pct.toFixed(1).replace('.', ',')}%`;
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
  ctx.shadowColor = 'rgba(15, 41, 74, 0.08)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 5;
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

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const rest = [word, ...words.slice(i + 1)].join(' ');
        lines.push(fitText(ctx, rest, maxWidth));
        return lines;
      }
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(fitText(ctx, current, maxWidth));
  }
  return lines;
}

export async function renderDeadstockSummarySlideJpg(
  input: DeadstockSlideInput
): Promise<string> {
  const { dsLabel, sold } = input;
  const templateImg = await loadSlideTemplateImage();

  const canvas = document.createElement('canvas');
  canvas.width = SLIDE_W;
  canvas.height = SLIDE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context tidak tersedia.');
  }

  const fontSans =
    '"Inter", "Aptos", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  // Preserve 100% of departments from live data, sorted by Sales desc -> Qty desc -> Code
  const depts = [...(sold.byDepartment || [])].sort(
    (a, b) =>
      b.soldAmount - a.soldAmount ||
      b.soldQty - a.soldQty ||
      a.deptCode.localeCompare(b.deptCode)
  );

  const totalSales = sold.totalSoldAmount || 0;
  const totalSoldQty = sold.totalSoldQty || 0;
  const totalPrevDsQty = sold.totalPrevDsQty || 0;
  const totalSoldSku = depts.reduce((acc, d) => acc + (d.items?.length || 0), 0);
  const activeDepts = depts.filter((d) => d.soldAmount > 0 || d.soldQty > 0);
  const sellingAmountDepts = depts.filter((d) => d.soldAmount > 0);
  const zeroDepts = depts.filter((d) => d.soldQty === 0 && d.soldAmount === 0);

  const topSalesDept = depts[0];
  const topQtyDept = [...depts].sort(
    (a, b) => b.soldQty - a.soldQty || b.soldAmount - a.soldAmount
  )[0];
  const topRateDept =
    [...activeDepts]
      .filter((d) => d.prevDsQty > 0)
      .sort(
        (a, b) =>
          b.soldQty / b.prevDsQty - a.soldQty / a.prevDsQty || b.soldQty - a.soldQty
      )[0] || activeDepts[0];

  const top5SalesSum = depts.slice(0, 5).reduce((acc, d) => acc + d.soldAmount, 0);
  const monthLabel = sold.monthLabel || 'Bulan Berjalan';

  // =========================================================================
  // 1. OFFICIAL SPARK 2027 / HCI SLIDE TEMPLATE BACKGROUND (1920 x 1080)
  // =========================================================================
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, SLIDE_W, SLIDE_H);

  if (templateImg) {
    ctx.drawImage(templateImg, 0, 0, SLIDE_W, SLIDE_H);
  }

  // =========================================================================
  // 2. HEADER TITLE BLOCK (Safe white area above top divider: x 340..1380, y 16..92)
  // =========================================================================
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  ctx.font = `700 12px ${fontSans}`;
  ctx.fillStyle = ROYAL;
  ctx.fillText(
    'INFORMA LP CINERE  ·  EXECUTIVE STORE PERFORMANCE SUMMARY',
    340,
    27
  );

  ctx.font = `900 28px ${fontSans}`;
  ctx.fillStyle = NAVY;
  ctx.fillText(
    fitText(ctx, 'LAPORAN HASIL PENJUALAN DEADSTOCK DEPARTEMEN', 1030),
    340,
    56
  );

  ctx.font = `500 13.5px ${fontSans}`;
  ctx.fillStyle = SLATE_TEXT;
  ctx.fillText(
    fitText(
      ctx,
      `Ringkasan penjualan aktual deadstock seluruh ${depts.length} departemen (${activeDepts.length} departemen aktif terjual)`,
      1030
    ),
    340,
    82
  );

  // =========================================================================
  // 3. EXECUTIVE META & TOTAL SUMMARY BAR (Below divider, left of Spark logo)
  //    x: 44..1444 (w: 1400), y: 122..166 (h: 44)
  // =========================================================================
  const metaX = 44;
  const metaY = 122;
  const metaW = 1400;
  const metaH = 44;
  drawCard(ctx, metaX, metaY, metaW, metaH, 12, '#F8FBFF', BORDER_SOFT);

  drawRoundRect(ctx, metaX, metaY + 9, 5, metaH - 18, 2.5);
  ctx.fillStyle = GOLD;
  ctx.fill();

  // Left side: Periode + Category Pill
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 11.5px ${fontSans}`;
  ctx.fillStyle = SLATE_MUTED;
  ctx.fillText('PERIODE:', metaX + 18, metaY + metaH / 2);

  ctx.font = `800 15.5px ${fontSans}`;
  ctx.fillStyle = NAVY;
  const periodX = metaX + 82;
  ctx.fillText(monthLabel, periodX, metaY + metaH / 2);
  const periodW = ctx.measureText(monthLabel).width;

  const pillX = periodX + periodW + 18;
  const pillText = `${dsLabel}  ·  ${depts.length} DEPT`;
  ctx.font = `800 12.5px ${fontSans}`;
  const pillW = Math.max(150, ctx.measureText(pillText).width + 26);
  drawRoundRect(ctx, pillX, metaY + 9, pillW, 26, 8);
  ctx.fillStyle = NAVY;
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText(pillText, pillX + pillW / 2, metaY + metaH / 2);

  // Right side: Overall Total Summary Metrics
  const drawStripMetric = (
    rightEdgeX: number,
    label: string,
    val: string,
    valColor: string
  ) => {
    ctx.textAlign = 'right';
    ctx.font = `800 14px ${fontSans}`;
    ctx.fillStyle = valColor;
    ctx.fillText(val, rightEdgeX, metaY + metaH / 2);
    const valW = ctx.measureText(val).width;

    ctx.font = `600 12px ${fontSans}`;
    ctx.fillStyle = SLATE_MUTED;
    ctx.fillText(`${label}: `, rightEdgeX - valW - 2, metaY + metaH / 2);
  };

  drawStripMetric(
    metaX + metaW - 18,
    'Total Sales',
    `${formatRupiahShort(totalSales)}`,
    ROYAL
  );
  drawStripMetric(
    metaX + metaW - 240,
    'Qty Terjual',
    `${formatNumberId(totalSoldQty)} Qty (${formatPct(totalSoldQty, totalPrevDsQty)})`,
    EMERALD
  );
  drawStripMetric(
    metaX + metaW - 520,
    'Total Qty DS',
    `${formatNumberId(totalPrevDsQty)} Qty`,
    NAVY
  );

  // =========================================================================
  // 4. KPI SUMMARY — 4 EXECUTIVE CARDS (y: 180..268, h: 88, full width below Spark logo)
  // =========================================================================
  const kpiY = 180;
  const kpiH = 88;
  const kpiGap = 18;
  const kpiW = (1832 - kpiGap * 3) / 4; // 444.5px

  // KPI 1: Total Sales Deadstock (Hero Navy-Royal Gradient Card)
  const k1x = 44;
  const k1Grad = ctx.createLinearGradient(k1x, kpiY, k1x + kpiW, kpiY + kpiH);
  k1Grad.addColorStop(0, NAVY);
  k1Grad.addColorStop(1, '#1A4585');
  drawCard(ctx, k1x, kpiY, kpiW, kpiH, 14, k1Grad, 'rgba(255,255,255,0.16)');

  drawRoundRect(ctx, k1x, kpiY + 14, 6, kpiH - 28, 3);
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = `700 11.5px ${fontSans}`;
  ctx.fillStyle = '#BFDBFE';
  ctx.fillText('TOTAL SALES DEADSTOCK', k1x + 22, kpiY + 21);

  ctx.font = `900 30px ${fontSans}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(formatRupiahShort(totalSales), k1x + 22, kpiY + 50);

  ctx.font = `600 12px ${fontSans}`;
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText(`Nilai Aktual: ${formatRupiahFull(totalSales)}`, k1x + 22, kpiY + 73);

  const drawExecutiveKpi = (
    idx: number,
    label: string,
    value: string,
    sub: string,
    accent: string,
    valueColor: string
  ) => {
    const x = 44 + idx * (kpiW + kpiGap);
    drawCard(ctx, x, kpiY, kpiW, kpiH, 14, '#FFFFFF', BORDER_SOFT);

    drawRoundRect(ctx, x, kpiY + 14, 6, kpiH - 28, 3);
    ctx.fillStyle = accent;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `700 11.5px ${fontSans}`;
    ctx.fillStyle = SLATE_MUTED;
    ctx.fillText(label, x + 22, kpiY + 21);

    ctx.font = `900 28px ${fontSans}`;
    ctx.fillStyle = valueColor;
    ctx.fillText(fitText(ctx, value, kpiW - 40), x + 22, kpiY + 50);

    ctx.font = `600 12px ${fontSans}`;
    ctx.fillStyle = SLATE_TEXT;
    ctx.fillText(fitText(ctx, sub, kpiW - 40), x + 22, kpiY + 73);
  };

  drawExecutiveKpi(
    1,
    'TOTAL QTY TERJUAL',
    `${formatNumberId(totalSoldQty)} Qty`,
    `Dari ${formatNumberId(totalPrevDsQty)} Qty DS awal · ${formatNumberId(totalSoldSku)} SKU terjual`,
    ROYAL,
    NAVY
  );

  drawExecutiveKpi(
    2,
    'SELL-THROUGH RATE',
    formatPct(totalSoldQty, totalPrevDsQty),
    `${activeDepts.length} dari ${depts.length} Dept aktif terjual · ${zeroDepts.length} Dept 0 sales`,
    EMERALD,
    EMERALD
  );

  drawExecutiveKpi(
    3,
    'TOP CONTRIBUTOR',
    topSalesDept
      ? `${topSalesDept.deptCode} – ${formatRupiahShort(topSalesDept.soldAmount)}`
      : '-',
    topSalesDept
      ? `${topSalesDept.deptName} (${formatPct(topSalesDept.soldAmount, totalSales)} kontribusi sales)`
      : 'Belum ada penjualan',
    GOLD,
    NAVY
  );

  // =========================================================================
  // 5. MAIN WORKSPACE (y: 282..948, height 666px — safely above HCI bottom ribbon)
  //    LEFT ZONE (x: 44..948, w: 904px): 3 Chart Panels + Analysis Highlights
  //    RIGHT ZONE (x: 964..1876, w: 912px): Full All-Departments Detail Table
  // =========================================================================
  const mainY = 282;
  const mainH = 666;

  const leftX = 44;
  const leftW = 904;

  // --- PANEL 1 (TOP-LEFT): Horizontal Bar Chart — Top 8 Departemen (Sales) ---
  const topChartH = 262;
  const p1W = 466;
  const p2Gap = 16;
  const p2W = leftW - p1W - p2Gap; // 422px
  const p2X = leftX + p1W + p2Gap;

  drawCard(ctx, leftX, mainY, p1W, topChartH, 14, '#FFFFFF', BORDER_SOFT);
  drawRoundRect(ctx, leftX, mainY, p1W, 36, { tl: 14, tr: 14, br: 0, bl: 0 });
  ctx.fillStyle = NAVY;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = `700 14px ${fontSans}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Top 8 Departemen (Sales)', leftX + 16, mainY + 18);

  ctx.textAlign = 'right';
  ctx.font = `700 10.5px ${fontSans}`;
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText('SALES & SHARE', leftX + p1W - 16, mainY + 18);

  const top8 = depts.slice(0, 8);
  const maxSalesTop8 = Math.max(...top8.map((d) => d.soldAmount), 1);
  const barAreaStartY = mainY + 42;
  const barSlotH = 26.8;

  top8.forEach((d, idx) => {
    const ry = barAreaStartY + idx * barSlotH;
    const isTop1 = idx === 0;

    // Rank pill
    drawRoundRect(ctx, leftX + 14, ry + 2.5, 20, 18, 5);
    ctx.fillStyle = isTop1 ? GOLD : idx < 3 ? NAVY : '#E2EAF4';
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = `800 10.5px ${fontSans}`;
    ctx.fillStyle = isTop1 ? NAVY : idx < 3 ? '#FFFFFF' : SLATE_TEXT;
    ctx.fillText(`${idx + 1}`, leftX + 24, ry + 12);

    // Dept label (Code + Name)
    ctx.textAlign = 'left';
    ctx.font = `700 11.5px ${fontSans}`;
    ctx.fillStyle = isTop1 ? NAVY : SLATE_DARK;
    ctx.fillText(fitText(ctx, `${d.deptCode} · ${d.deptName}`, 232), leftX + 42, ry + 8.5);

    // Sales value + % share right-aligned
    ctx.textAlign = 'right';
    ctx.font = `800 11.5px ${fontSans}`;
    ctx.fillStyle = isTop1 ? ROYAL : NAVY;
    ctx.fillText(formatRupiahShort(d.soldAmount), leftX + p1W - 62, ry + 8.5);

    ctx.font = `600 10.5px ${fontSans}`;
    ctx.fillStyle = SLATE_MUTED;
    ctx.fillText(formatPct(d.soldAmount, totalSales), leftX + p1W - 16, ry + 8.5);

    // Horizontal Bar
    const bx = leftX + 42;
    const by = ry + 16.5;
    const bMaxW = p1W - 58;
    const bFillW = d.soldAmount > 0 ? Math.max(6, (d.soldAmount / maxSalesTop8) * bMaxW) : 0;

    drawRoundRect(ctx, bx, by, bMaxW, 6.5, 3.25);
    ctx.fillStyle = '#EBF1F8';
    ctx.fill();

    if (bFillW > 0) {
      const bGrad = ctx.createLinearGradient(bx, by, bx + bFillW, by);
      if (isTop1) {
        bGrad.addColorStop(0, NAVY);
        bGrad.addColorStop(0.72, ROYAL);
        bGrad.addColorStop(1, GOLD);
      } else if (idx < 3) {
        bGrad.addColorStop(0, NAVY_MID);
        bGrad.addColorStop(1, ROYAL_LIGHT);
      } else {
        bGrad.addColorStop(0, '#2B6CB0');
        bGrad.addColorStop(1, '#60A5FA');
      }
      drawRoundRect(ctx, bx, by, bFillW, 6.5, 3.25);
      ctx.fillStyle = bGrad;
      ctx.fill();
    }
  });

  // --- PANEL 2 (TOP-RIGHT OF LEFT ZONE): Donut Chart — Komposisi Kontribusi Sales ---
  drawCard(ctx, p2X, mainY, p2W, topChartH, 14, '#FFFFFF', BORDER_SOFT);
  drawRoundRect(ctx, p2X, mainY, p2W, 36, { tl: 14, tr: 14, br: 0, bl: 0 });
  ctx.fillStyle = NAVY;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = `700 14px ${fontSans}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Komposisi Kontribusi Sales', p2X + 16, mainY + 18);

  ctx.textAlign = 'right';
  ctx.font = `700 10.5px ${fontSans}`;
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText('DONUT CHART', p2X + p2W - 16, mainY + 18);

  const MAX_DONUT_SLICES = 7;
  const donutTop = sellingAmountDepts.slice(0, MAX_DONUT_SLICES);
  const donutOther = sellingAmountDepts.slice(MAX_DONUT_SLICES);
  const donutOtherSum = donutOther.reduce((acc, d) => acc + d.soldAmount, 0);

  const donutSlices: Array<{
    code: string;
    label: string;
    amount: number;
    color: string;
    isOther?: boolean;
  }> = donutTop.map((d, i) => ({
    code: d.deptCode,
    label: `${d.deptCode} · ${d.deptName}`,
    amount: d.soldAmount,
    color: DONUT_PALETTE[i % DONUT_PALETTE.length],
  }));

  if (donutOtherSum > 0) {
    donutSlices.push({
      code: 'Lainnya',
      label: `Lainnya (${donutOther.length} Dept)`,
      amount: donutOtherSum,
      color: OTHER_DONUT_COLOR,
      isOther: true,
    });
  }

  const dCx = p2X + 108;
  const dCy = mainY + 150;
  const dOuterR = 80;
  const dInnerR = 47;

  if (totalSales <= 0 || donutSlices.length === 0) {
    ctx.beginPath();
    ctx.arc(dCx, dCy, dOuterR, 0, Math.PI * 2);
    ctx.fillStyle = '#E2EAF4';
    ctx.fill();
  } else {
    let angle = -Math.PI / 2;
    for (const sl of donutSlices) {
      const sweep = (sl.amount / totalSales) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(dCx, dCy);
      ctx.arc(dCx, dCy, dOuterR, angle, angle + sweep);
      ctx.closePath();
      ctx.fillStyle = sl.color;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();
      angle += sweep;
    }

    ctx.beginPath();
    ctx.arc(dCx, dCy, dInnerR, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(dCx, dCy, dInnerR - 3, 0, Math.PI * 2);
    ctx.strokeStyle = '#EEF3F9';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = `700 9.5px ${fontSans}`;
    ctx.fillStyle = SLATE_MUTED;
    ctx.fillText('TOTAL SALES', dCx, dCy - 15);

    ctx.font = `900 14px ${fontSans}`;
    ctx.fillStyle = NAVY;
    ctx.fillText(formatRupiahShort(totalSales), dCx, dCy + 1);

    ctx.font = `700 10px ${fontSans}`;
    ctx.fillStyle = ROYAL;
    ctx.fillText(`${sellingAmountDepts.length} Dept Aktif`, dCx, dCy + 17);
  }

  // Donut Legend on right side of Panel 2
  const legX = p2X + 206;
  const legRight = p2X + p2W - 14;
  const legRows = Math.max(donutSlices.length, 1);
  const legSpanH = topChartH - 52;
  const legStep = Math.min(25, Math.floor(legSpanH / legRows));
  const legTopY = mainY + 44 + Math.floor((legSpanH - legStep * legRows) / 2);

  donutSlices.forEach((sl, idx) => {
    const ly = legTopY + idx * legStep + legStep / 2;

    drawRoundRect(ctx, legX, ly - 4.5, 9, 9, 2.5);
    ctx.fillStyle = sl.color;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = sl.isOther ? `600 11px ${fontSans}` : `700 11px ${fontSans}`;
    ctx.fillStyle = sl.isOther ? SLATE_TEXT : SLATE_DARK;
    ctx.fillText(fitText(ctx, sl.label, 140), legX + 14, ly);

    ctx.textAlign = 'right';
    ctx.font = `800 11px ${fontSans}`;
    ctx.fillStyle = idx === 0 ? ROYAL : NAVY;
    ctx.fillText(formatPct(sl.amount, totalSales), legRight, ly);
  });

  // --- PANEL 3 (MIDDLE OF LEFT ZONE): Combo Chart — Perbandingan Sales (Bar) & Qty (Line) ---
  const comboY = mainY + topChartH + 14; // 558
  const comboH = 228;
  drawCard(ctx, leftX, comboY, leftW, comboH, 14, '#FFFFFF', BORDER_SOFT);

  drawRoundRect(ctx, leftX, comboY, leftW, 36, { tl: 14, tr: 14, br: 0, bl: 0 });
  ctx.fillStyle = NAVY;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = `700 14px ${fontSans}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('Combo Chart · Perbandingan Sales & Qty Terjual', leftX + 16, comboY + 18);

  // Legend inside Combo header
  drawRoundRect(ctx, leftX + leftW - 248, comboY + 12.5, 11, 11, 3);
  ctx.fillStyle = ROYAL_LIGHT;
  ctx.fill();
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('Sales (Rp)', leftX + leftW - 232, comboY + 18);

  ctx.strokeStyle = GOLD_BRIGHT;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(leftX + leftW - 146, comboY + 18);
  ctx.lineTo(leftX + leftW - 126, comboY + 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(leftX + leftW - 136, comboY + 18, 3.8, 0, Math.PI * 2);
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fill();
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText('Qty Terjual', leftX + leftW - 120, comboY + 18);

  const comboDepts = activeDepts.slice(0, 10);
  const plotLeft = leftX + 66;
  const plotRight = leftX + leftW - 56;
  const plotTop = comboY + 58;
  const plotBottom = comboY + comboH - 30;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  if (comboDepts.length === 0) {
    ctx.textAlign = 'center';
    ctx.font = `600 13.5px ${fontSans}`;
    ctx.fillStyle = SLATE_MUTED;
    ctx.fillText(
      'Data perbandingan Sales & Qty belum tersedia.',
      leftX + leftW / 2,
      comboY + comboH / 2 + 14
    );
  } else {
    const maxComboSales = Math.max(...comboDepts.map((d) => d.soldAmount), 1);
    const maxComboQty = Math.max(...comboDepts.map((d) => d.soldQty), 1);

    const salesCeiling = maxComboSales * 1.18;
    const qtyCeiling = Math.max(Math.ceil(maxComboQty * 1.25), 2);

    const ticks = [0, 0.5, 1];
    ticks.forEach((t) => {
      const gy = plotBottom - t * plotH;
      ctx.strokeStyle = t === 0 ? '#CBD5E1' : '#EDF2F7';
      ctx.lineWidth = t === 0 ? 1.2 : 1;
      ctx.beginPath();
      ctx.moveTo(plotLeft, gy);
      ctx.lineTo(plotRight, gy);
      ctx.stroke();

      ctx.textAlign = 'right';
      ctx.font = `600 10.5px ${fontSans}`;
      ctx.fillStyle = SLATE_MUTED;
      ctx.fillText(
        t === 0 ? '0' : formatRupiahUltraShort(salesCeiling * t),
        plotLeft - 10,
        gy
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = GOLD_DEEP;
      ctx.fillText(`${Math.round(qtyCeiling * t)} Qty`, plotRight + 8, gy);
    });

    const stepX = plotW / comboDepts.length;
    const barW = Math.min(38, stepX * 0.52);

    const linePts: Array<{ x: number; y: number; qty: number }> = [];

    comboDepts.forEach((d, idx) => {
      const cx = plotLeft + stepX * idx + stepX / 2;
      const barH = (d.soldAmount / salesCeiling) * plotH;
      const by = plotBottom - barH;

      if (barH > 0) {
        const vGrad = ctx.createLinearGradient(cx, by, cx, plotBottom);
        if (idx === 0) {
          vGrad.addColorStop(0, NAVY);
          vGrad.addColorStop(1, ROYAL);
        } else {
          vGrad.addColorStop(0, ROYAL);
          vGrad.addColorStop(1, '#93C5FD');
        }
        drawRoundRect(ctx, cx - barW / 2, by, barW, barH, { tl: 5, tr: 5, br: 0, bl: 0 });
        ctx.fillStyle = vGrad;
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.font = `700 10px ${fontSans}`;
      if (barH >= 22) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(formatRupiahUltraShort(d.soldAmount), cx, by + 12);
      } else {
        ctx.fillStyle = NAVY;
        ctx.fillText(formatRupiahUltraShort(d.soldAmount), cx, by - 7);
      }

      ctx.font = `800 11.5px ${fontSans}`;
      ctx.fillStyle = idx === 0 ? ROYAL : NAVY;
      ctx.fillText(d.deptCode, cx, plotBottom + 14);

      const qy = plotBottom - (d.soldQty / qtyCeiling) * plotH;
      linePts.push({ x: cx, y: qy, qty: d.soldQty });
    });

    if (linePts.length > 1) {
      ctx.save();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      linePts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    linePts.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = GOLD_DEEP;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      const qStr = `${pt.qty}`;
      ctx.font = `800 10px ${fontSans}`;
      const tw = Math.max(20, ctx.measureText(qStr).width + 9);
      const pillY = Math.max(plotTop - 15, pt.y - 20);
      drawRoundRect(ctx, pt.x - tw / 2, pillY, tw, 15, 5);
      ctx.fillStyle = '#FEF3C7';
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#92400E';
      ctx.fillText(qStr, pt.x, pillY + 8);
    });
  }

  // --- PANEL 4 (BOTTOM OF LEFT ZONE): Ringkasan Analisis (3 Executive Highlight Columns) ---
  const analY = comboY + comboH + 14; // 800
  const analH = mainY + mainH - analY; // 148px
  drawCard(ctx, leftX, analY, leftW, analH, 14, '#FFFFFF', BORDER_SOFT);

  drawRoundRect(ctx, leftX, analY, leftW, 34, { tl: 14, tr: 14, br: 0, bl: 0 });
  ctx.fillStyle = '#EFF5FC';
  ctx.fill();
  ctx.strokeStyle = BORDER_SOFT;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftX, analY + 34);
  ctx.lineTo(leftX + leftW, analY + 34);
  ctx.stroke();

  drawRoundRect(ctx, leftX + 14, analY + 9, 5, 16, 2.5);
  ctx.fillStyle = GOLD;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = `800 13px ${fontSans}`;
  ctx.fillStyle = NAVY;
  ctx.fillText('RINGKASAN ANALISIS & HIGHLIGHT EKSEKUTIF', leftX + 28, analY + 17.5);

  const colW = (leftW - 48) / 3;
  const analysisBlocks: Array<{
    badgeColor: string;
    title: string;
    metric: string;
    body: string;
  }> = [
    {
      badgeColor: NAVY,
      title: 'Konsentrasi Top 5 Departemen',
      metric: `${formatRupiahShort(top5SalesSum)} (${formatPct(top5SalesSum, totalSales)})`,
      body: `Top 5 dept (${depts
        .slice(0, 5)
        .map((d) => d.deptCode)
        .join(', ')}) mendominasi kontribusi penjualan deadstock ${monthLabel}.`,
    },
    {
      badgeColor: EMERALD,
      title: 'Volume & Efektivitas Tertinggi',
      metric: topQtyDept
        ? `Qty: ${topQtyDept.deptCode} (${formatNumberId(topQtyDept.soldQty)}) · ST: ${
            topRateDept
              ? `${topRateDept.deptCode} (${formatPct(topRateDept.soldQty, topRateDept.prevDsQty)})`
              : '-'
          }`
        : '-',
      body: `Volume penjualan tertinggi dicapai ${
        topQtyDept ? `${topQtyDept.deptName}` : '-'
      }, efektivitas tertinggi di ${topRateDept ? `${topRateDept.deptName}` : '-'}.`,
    },
    {
      badgeColor: GOLD_DEEP,
      title: 'Status Cakupan Departemen',
      metric: `${activeDepts.length} Aktif · ${zeroDepts.length} Belum Terjual`,
      body:
        zeroDepts.length > 0
          ? `Perlu dorongan clearance pada ${zeroDepts.length} dept tanpa sales: ${zeroDepts
              .map((z) => z.deptCode)
              .join(', ')}.`
          : `Seluruh ${depts.length} departemen deadstock telah mencatat penjualan pada periode ${monthLabel}.`,
    },
  ];

  analysisBlocks.forEach((blk, idx) => {
    const bx = leftX + 18 + idx * (colW + 6);
    const by = analY + 46;

    if (idx > 0) {
      ctx.strokeStyle = '#E2EAF4';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx - 6, analY + 42);
      ctx.lineTo(bx - 6, analY + analH - 12);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(bx + 5.5, by + 5, 4, 0, Math.PI * 2);
    ctx.fillStyle = blk.badgeColor;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `800 12px ${fontSans}`;
    ctx.fillStyle = NAVY;
    ctx.fillText(fitText(ctx, blk.title, colW - 22), bx + 15, by + 5);

    ctx.font = `800 13px ${fontSans}`;
    ctx.fillStyle = idx === 0 ? ROYAL : idx === 1 ? EMERALD : GOLD_DEEP;
    ctx.fillText(fitText(ctx, blk.metric, colW - 10), bx + 2, by + 26);

    ctx.font = `500 11.5px ${fontSans}`;
    ctx.fillStyle = SLATE_TEXT;
    const lines = wrapTextLines(ctx, blk.body, colW - 10, 3);
    lines.forEach((line, lIdx) => {
      ctx.fillText(line, bx + 2, by + 48 + lIdx * 16);
    });
  });

  // =========================================================================
  // 6. RIGHT ZONE (x: 964..1876, w: 912px) — TABEL DETAIL SELURUH DEPARTEMEN
  // =========================================================================
  const rightX = 964;
  const rightW = 912;

  drawCard(ctx, rightX, mainY, rightW, mainH, 14, '#FFFFFF', BORDER_SOFT);
  drawRoundRect(ctx, rightX, mainY, rightW, 38, { tl: 14, tr: 14, br: 0, bl: 0 });
  ctx.fillStyle = NAVY;
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.font = `700 14.5px ${fontSans}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    `TABEL DETAIL PENJUALAN DEADSTOCK (${depts.length} DEPARTEMEN)`,
    rightX + 18,
    mainY + 19
  );

  ctx.textAlign = 'right';
  ctx.font = `700 11px ${fontSans}`;
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText('URUT SALES TERTINGGI · ST% = TERJUAL / QTY DS', rightX + rightW - 18, mainY + 19);

  const halfCount = Math.ceil(depts.length / 2);
  const leftRows = depts.slice(0, halfCount);
  const rightRows = depts.slice(halfCount);

  const tblPadX = 14;
  const tblGap = 12;
  const subW = (rightW - tblPadX * 2 - tblGap) / 2; // 436px each
  const tblTopY = mainY + 48;
  const thH = 30;
  const availBodyH = mainH - 48 - thH - 12; // 576px
  const rowH = Math.min(52, Math.floor(availBodyH / Math.max(halfCount, 1)));

  const drawDetailSubTable = (subIdx: number, rows: typeof depts, startRank: number) => {
    const tx = rightX + tblPadX + subIdx * (subW + tblGap);

    const cRank = tx + 16;
    const cDept = tx + 34;
    const cDs = tx + 266;
    const cSold = tx + 314;
    const cSales = tx + 386;
    const cSt = tx + 429;

    drawRoundRect(ctx, tx, tblTopY, subW, thH, { tl: 9, tr: 9, br: 0, bl: 0 });
    ctx.fillStyle = '#E8F0FA';
    ctx.fill();

    ctx.font = `800 10.5px ${fontSans}`;
    ctx.fillStyle = NAVY;
    ctx.textAlign = 'center';
    ctx.fillText('#', cRank, tblTopY + thH / 2);
    ctx.textAlign = 'left';
    ctx.fillText('DEPARTEMEN', cDept, tblTopY + thH / 2);
    ctx.textAlign = 'right';
    ctx.fillText('QTY DS', cDs, tblTopY + thH / 2);
    ctx.fillText('TERJUAL', cSold, tblTopY + thH / 2);
    ctx.fillText('SALES', cSales, tblTopY + thH / 2);
    ctx.fillText('ST%', cSt, tblTopY + thH / 2);

    rows.forEach((row, i) => {
      const rank = startRank + i;
      const ry = tblTopY + thH + i * rowH;
      const isLast = i === rows.length - 1;
      const isTop1 = rank === 1 && row.soldAmount > 0;

      if (isTop1) {
        ctx.fillStyle = '#FFFBEB';
      } else {
        ctx.fillStyle = i % 2 === 1 ? '#F8FAFD' : '#FFFFFF';
      }
      ctx.fillRect(tx, ry, subW, rowH);

      if (isTop1) {
        ctx.fillStyle = GOLD;
        ctx.fillRect(tx, ry, 3.5, rowH);
      }

      if (!isLast) {
        ctx.strokeStyle = '#E6EEF7';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tx, ry + rowH);
        ctx.lineTo(tx + subW, ry + rowH);
        ctx.stroke();
      }

      const midY = ry + rowH / 2;

      if (rank <= 3 && row.soldAmount > 0) {
        drawRoundRect(ctx, cRank - 9.5, midY - 9.5, 19, 19, 5);
        ctx.fillStyle = rank === 1 ? GOLD : NAVY;
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = `800 10.5px ${fontSans}`;
        ctx.fillStyle = rank === 1 ? NAVY : '#FFFFFF';
        ctx.fillText(`${rank}`, cRank, midY + 0.5);
      } else {
        ctx.textAlign = 'center';
        ctx.font = `700 11px ${fontSans}`;
        ctx.fillStyle = SLATE_MUTED;
        ctx.fillText(`${rank}`, cRank, midY);
      }

      ctx.textAlign = 'left';
      const maxDeptW = cDs - cDept - 42;
      ctx.font = `800 12px ${fontSans}`;
      const codeW = ctx.measureText(row.deptCode).width;
      ctx.font = `600 11.5px ${fontSans}`;
      const fullInlineW = codeW + 6 + ctx.measureText(row.deptName).width;

      if (fullInlineW <= maxDeptW) {
        ctx.font = `800 12px ${fontSans}`;
        ctx.fillStyle = NAVY;
        ctx.fillText(row.deptCode, cDept, midY);
        ctx.font = `500 11.5px ${fontSans}`;
        ctx.fillStyle = SLATE_DARK;
        ctx.fillText(` ${row.deptName}`, cDept + codeW + 2, midY);
      } else {
        ctx.font = `800 11.5px ${fontSans}`;
        ctx.fillStyle = NAVY;
        ctx.fillText(row.deptCode, cDept, midY - 7.5);
        ctx.font = `500 11px ${fontSans}`;
        ctx.fillStyle = SLATE_DARK;
        ctx.fillText(fitText(ctx, row.deptName, maxDeptW), cDept, midY + 7.5);
      }

      ctx.textAlign = 'right';
      ctx.font = `600 12px ${fontSans}`;
      ctx.fillStyle = SLATE_TEXT;
      ctx.fillText(formatNumberId(row.prevDsQty), cDs, midY);

      ctx.font = `700 12px ${fontSans}`;
      ctx.fillStyle = row.soldQty > 0 ? EMERALD : '#94A3B8';
      ctx.fillText(formatNumberId(row.soldQty), cSold, midY);

      ctx.font = `800 12px ${fontSans}`;
      ctx.fillStyle = isTop1 ? ROYAL : row.soldAmount > 0 ? NAVY : '#94A3B8';
      ctx.fillText(
        row.soldAmount > 0 ? formatRupiahShort(row.soldAmount) : 'Rp0',
        cSales,
        midY
      );

      ctx.font = `600 11px ${fontSans}`;
      ctx.fillStyle = row.soldQty > 0 ? SLATE_TEXT : '#CBD5E1';
      ctx.fillText(formatPct(row.soldQty, row.prevDsQty), cSt, midY);
    });

    drawRoundRect(ctx, tx, tblTopY, subW, thH + rows.length * rowH, 9);
    ctx.strokeStyle = '#D5E1F0';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  };

  drawDetailSubTable(0, leftRows, 1);
  drawDetailSubTable(1, rightRows, halfCount + 1);

  return canvas.toDataURL('image/jpeg', 0.96);
}
