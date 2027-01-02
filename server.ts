import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type {
  CategoryItem,
  Cluster2025vs2026Code,
  Cluster2025vs2026DeptRow,
  Cluster2025vs2026Payload,
  Cluster2025vs2026PeriodDeptRow,
  Cluster2025vs2026PeriodSnapshot,
  Cluster2025vs2026Summary,
  DashboardPayload,
  DeadstockDeptSummary,
  DeadstockItem,
  DepartmentOption,
  DepartmentTarget,
  Final2026ParetoPayload,
  Pareto2025Vs2026DeptRow,
  Pareto2025Vs2026Row,
  ParetoNewStar2026Row,
  PeriodOption,
  SaleTransaction,
  TrenDesemberCardSummary,
  TrenDesemberDailySales,
  TrenDesemberHourlyRow,
  TrenDesemberPayload,
  TrenDesemberWeekContribution,
  TrenDesemberWeekFinancing,
  TrenDesemberWeekSales,
  TrenDesemberYoyComparison,
  TrenDesemberYoyDeptRow,
  TrenDesemberYoyWeekRow,
  WeeklyBasketClusterGroup,
  WeeklyKamusPairRow,
  WeeklySmtReportPayload,
  WeeklySmtRow,
  WeeklyStoreDayPoint,
  WeeklyStoreDayTypeSummary,
  WeeklyStoreDeptRow,
  WeeklyStoreHighlightItem,
  WeeklyStoreReportPayload,
  WeeklyStoreTopArticle,
  WeeklyZeroDeptRow,
} from './src/types/dashboard.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SPREADSHEET_ID = '1NWPME_1D0U174U1ao5jSQkRTkiPx1qoC9bgo3eKlj0Q';
const GIDS = {
  TARGET: '0',
  DETAIL_SALES: '767002422',
  SALES_2025_MINUS_DES: '1044123837',
  KATEGORI: '1394997530',
  DEADSTOCK: '415734860',
  PAYMENT_TYPE: '878390261',
  TREN_DESEMBER: '1080937260',
  MIGRASI_LUASAN: '1844718967',
  FINAL_2026: '1519108250',
};

const FINANCING_PROVIDERS: Array<{ code: string; name: string; matchers: string[] }> = [
  { code: 'AEON', name: 'AEON', matchers: ['AEON'] },
  { code: 'DANA_KINI', name: 'DANA KINI', matchers: ['DANA KINI', 'DANAKINI'] },
  { code: 'INDODANA', name: 'INDODANA', matchers: ['INDODANA'] },
  { code: 'HOME_CREDIT', name: 'HOME CREDIT', matchers: ['HOME CREDIT', 'HOMECREDIT'] },
  { code: 'KREDIVO', name: 'KREDIVO', matchers: ['KREDIVO'] },
  { code: 'KREDIT_PLUS', name: 'KREDIT PLUS', matchers: ['KREDIT PLUS', 'KREDITPLUS'] },
  { code: 'ADIRA', name: 'ADIRA', matchers: ['ADIRA'] },
  { code: 'SPEKTRA', name: 'SPEKTRA', matchers: ['SPEKTRA'] },
];

const MONTH_NAMES_ID: Record<number, string> = {
  1: 'Jan 26',
  2: 'Feb 26',
  3: 'Mar 26',
  4: 'Apr 26',
  5: 'Mei 26',
  6: 'Jun 26',
  7: 'Jul 26',
  8: 'Agu 26',
  9: 'Sep 26',
  10: 'Okt 26',
  11: 'Nov 26',
  12: 'Des 26',
};

const MONTH_SHORT_ID: Record<number, string> = {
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

const MONTH_FULL_ID: Record<number, string> = {
  1: 'Januari',
  2: 'Februari',
  3: 'Maret',
  4: 'April',
  5: 'Mei',
  6: 'Juni',
  7: 'Juli',
  8: 'Agustus',
  9: 'September',
  10: 'Oktober',
  11: 'November',
  12: 'Desember',
};

const DEPT_NAMES: Record<string, string> = {
  BA: 'Sofa & Chair',
  BB: 'Table & Cabinet',
  BC: 'Home Classic',
  BD: 'Dining',
  BE: 'Kitchen',
  BF: 'Bedroom',
  BG: 'Mattress',
  BH: 'Bathroom',
  BI: 'Kids Space',
  BJ: 'Textile Bedding',
  BK: 'Home Decor',
  BL: 'Home Textile',
  BM: 'Home Organizer',
  BN: 'Homeware',
  BO: 'Decorative Lighting',
  BP: 'Office',
  BQ: 'Office Seating',
  BR: 'Commercial & Business',
  DA: 'KELS Major Domestic',
  DB: 'KELS Small Domestic',
  DC: 'KELS Health Care',
  DD: 'KELS Beauty Care',
  FA: 'Bags',
  FB: 'Eyewear',
  AJ: 'Service & Installation',
  AL: 'Lainnya',
  STORE: 'Store Total',
};

// Mapping konsep departemen 2025 (berlaku s/d Maret 2026) -> konsep departemen 2026 (berlaku mulai April 2026)
const LEGACY_2025_TO_2026_DEPT: Record<string, string> = {
  A: 'BA',
  AC: 'BB',
  K: 'BB',
  AB: 'BC',
  C: 'BD',
  D: 'BE',
  B: 'BF',
  J: 'BG',
  P: 'BH',
  F: 'BI',
  AK: 'BJ',
  N: 'BK',
  M: 'BL',
  AO: 'BM',
  AP: 'BN',
  O: 'BN',
  I: 'BO',
  AR: 'BP',
  E: 'BP',
  AE: 'BQ',
  AD: 'BR',
  H: 'BR',
  L: 'DA',
  AS: 'FA',
};

const STORE_SQM_2025_DEFAULT = 6825.37;
const STORE_SQM_2026_DEFAULT = 2801.18;

const DEPT_CONCEPT_2025_DEFAULT: Record<
  string,
  { oldCodeLabel: string; oldDeptName: string; sqm2025: number; sqm2026: number }
> = {
  BA: { oldCodeLabel: 'A', oldDeptName: 'Living Upholstered', sqm2025: 675.91, sqm2026: 222.35 },
  BB: { oldCodeLabel: 'AC+K', oldDeptName: 'Living Non-Upholstered & Kept Concept', sqm2025: 267.61, sqm2026: 137.25 },
  BC: { oldCodeLabel: 'AB', oldDeptName: 'Home Classic', sqm2025: 242.80, sqm2026: 84.02 },
  BD: { oldCodeLabel: 'C', oldDeptName: 'Dining', sqm2025: 255.03, sqm2026: 121.50 },
  BE: { oldCodeLabel: 'D', oldDeptName: 'Kitchen & Washbasin', sqm2025: 106.05, sqm2026: 50.00 },
  BF: { oldCodeLabel: 'B', oldDeptName: 'Bedroom', sqm2025: 369.88, sqm2026: 164.32 },
  BG: { oldCodeLabel: 'J', oldDeptName: 'Mattress', sqm2025: 179.57, sqm2026: 91.18 },
  BH: { oldCodeLabel: 'P', oldDeptName: 'Bathroom', sqm2025: 15.64, sqm2026: 17.77 },
  BI: { oldCodeLabel: 'F', oldDeptName: 'Kids & Baby', sqm2025: 217.94, sqm2026: 120.51 },
  BJ: { oldCodeLabel: 'AK', oldDeptName: 'Textile Bedding', sqm2025: 166.12, sqm2026: 91.52 },
  BK: { oldCodeLabel: 'N', oldDeptName: 'Home Decore', sqm2025: 173.34, sqm2026: 117.69 },
  BL: { oldCodeLabel: 'M', oldDeptName: 'Home Textile', sqm2025: 173.05, sqm2026: 119.47 },
  BM: { oldCodeLabel: 'AO', oldDeptName: 'Home Organizer', sqm2025: 154.75, sqm2026: 90.55 },
  BN: { oldCodeLabel: 'AP+O', oldDeptName: 'Home Kitchen & Home Ware', sqm2025: 227.34, sqm2026: 84.66 },
  BO: { oldCodeLabel: 'I', oldDeptName: 'Lighting', sqm2025: 27.38, sqm2026: 21.12 },
  BP: { oldCodeLabel: 'AR+E', oldDeptName: 'Metal Office & Office', sqm2025: 320.38, sqm2026: 162.21 },
  BQ: { oldCodeLabel: 'AE', oldDeptName: 'Office Seating', sqm2025: 218.21, sqm2026: 29.54 },
  BR: { oldCodeLabel: 'AD+H', oldDeptName: 'Banquet & Comm Chair Table', sqm2025: 192.24, sqm2026: 90.91 },
  DA: { oldCodeLabel: 'L', oldDeptName: 'Beauty Commercial', sqm2025: 27.38, sqm2026: 41.17 },
  DB: { oldCodeLabel: 'L', oldDeptName: 'Beauty Commercial', sqm2025: 27.38, sqm2026: 41.17 },
  DC: { oldCodeLabel: 'L', oldDeptName: 'Beauty Commercial', sqm2025: 27.38, sqm2026: 41.17 },
  DD: { oldCodeLabel: 'L', oldDeptName: 'Beauty Commercial', sqm2025: 27.38, sqm2026: 41.17 },
  FA: { oldCodeLabel: 'AS', oldDeptName: 'Fashion', sqm2025: 0, sqm2026: 0 },
  AJ: { oldCodeLabel: 'AJ', oldDeptName: 'Service', sqm2025: 0, sqm2026: 0 },
};

function normalizeDeptCode2026(raw: string): string {
  const clean = (raw || '').trim().toUpperCase();
  if (!clean) return '';
  return LEGACY_2025_TO_2026_DEPT[clean] || clean;
}

const KAMUS_ZONES: Array<{
  id: 'living' | 'dining' | 'sleeping' | 'commercial';
  name: string;
  deptCodes: string[];
}> = [
  {
    id: 'living',
    name: 'Living Zone',
    deptCodes: ['BA', 'BB', 'BC', 'BK', 'BM', 'BL', 'BO'],
  },
  {
    id: 'dining',
    name: 'Dining Zone',
    deptCodes: ['BE', 'BD', 'BN', 'BH'],
  },
  {
    id: 'sleeping',
    name: 'Sleeping Zone',
    deptCodes: ['BG', 'BF', 'BI', 'BJ'],
  },
  {
    id: 'commercial',
    name: 'Commercial Zone',
    deptCodes: ['BR', 'BP', 'BQ'],
  },
];

const DATA_DIR = process.env.VERCEL ? path.join('/tmp', 'dashboard-data') : path.join(__dirname, 'data');
const CACHE_FILE = path.join(DATA_DIR, 'sheet-cache.json');
const FINAL_2026_CACHE_FILE = path.join(DATA_DIR, 'final-2026-cache.json');
const EDITS_FILE = path.join(DATA_DIR, 'local-edits.json');

interface LocalEditsStore {
  addedSales: SaleTransaction[];
  targetOverrides: Array<{
    deptCode: string;
    month?: number;
    target?: number;
    areaSqm?: number;
    category?: string;
    syncedToSheet?: boolean;
  }>;
  deadstockEdits: DeadstockItem[];
  categoryEdits: CategoryItem[];
}

interface FinancingRecord {
  providerCode: string;
  month: number;
  year: number;
  amount: number;
}

interface RuparupaRecord {
  month: number;
  year: number;
  amount: number;
}

interface CurrentMonthSaleRecord {
  articleCode: string;
  articleName: string;
  quantity: number;
  amount: number;
  dept: string;
  month: number;
  year: number;
  receiveNo?: string;
  cardId?: string;
  transdate?: string;
}

interface SmtTargetRecord {
  nik: string;
  name: string;
  monthly: Record<number, number>; // 1..12
  ytdTarget: number;
}

interface JanMar2026ArticleRecord {
  month: number; // 1..3
  oldCode: string;
  dept: string; // normalized 2026 dept code
  articleCode: string;
  articleName: string;
  qty: number;
  netSales: number;
}

interface SheetState {
  targets: DepartmentTarget[];
  storeTargetRow: DepartmentTarget | null;
  smtTargets: SmtTargetRecord[];
  sheetSales: SaleTransaction[];
  janMar2026ArticleSales: JanMar2026ArticleRecord[];
  currentMonthSales: CurrentMonthSaleRecord[];
  weeklyArticleSales: CurrentMonthSaleRecord[];
  currentMonthHeader: string;
  categories: CategoryItem[];
  deadstockItems: DeadstockItem[];
  deadstockSummary: DeadstockDeptSummary[];
  deadstockPeriodBanner: string;
  financingRecords: FinancingRecord[];
  ruparupaRecords: RuparupaRecord[];
  trenDesember: TrenDesemberPayload | null;
  cluster2025vs2026: Cluster2025vs2026Payload | null;
  weeklySmt: WeeklySmtReportPayload | null;
  weeklyStore: WeeklyStoreReportPayload | null;
  paymentTypeByMonth: Record<string, Array<{ payBy: string; count: number; amount: number }>>;
  cashPointLatest: {
    year: number;
    month: number;
    totalAmount: number;
    totalReceipts: number;
    bySmt: Array<{ nik: string; name: string; amount: number; receipts: number }>;
    nonSmt: Array<{ name: string; amount: number; receipts: number }>;
    nonSmtTotal: number;
    nonSmtReceipts: number;
  } | null;
  financingBySmt2026: Record<
    string,
    {
      totalAmount: number;
      totalTransactions: number;
      bySmt: Array<{ nik: string; name: string; amount: number; count: number }>;
      nonSmt: Array<{ name: string; amount: number; count: number }>;
    }
  >;
  weeklyDailyExact: Array<{
    date: string;
    day: number;
    netExclX: number;
    grossExclX: number;
    grossDeptX: number;
    netDeptX: number;
    receipts: number;
    qty: number;
  }>;
  final2026Pareto: Final2026ParetoPayload | null;
  lastSyncedAt: string;
  isSyncing: boolean;
  syncError: string | null;
}

const state: SheetState = {
  targets: [],
  storeTargetRow: null,
  smtTargets: [],
  sheetSales: [],
  janMar2026ArticleSales: [],
  currentMonthSales: [],
  weeklyArticleSales: [],
  currentMonthHeader: '',
  categories: [],
  deadstockItems: [],
  deadstockSummary: [],
  deadstockPeriodBanner: 'DEADSTOCK OKTOBER',
  financingRecords: [],
  ruparupaRecords: [],
  trenDesember: null,
  cluster2025vs2026: null,
  weeklySmt: null,
  weeklyStore: null,
  paymentTypeByMonth: {},
  cashPointLatest: null,
  financingBySmt2026: {},
  weeklyDailyExact: [],
  final2026Pareto: null,
  lastSyncedAt: '',
  isSyncing: false,
  syncError: null,
};

let localEdits: LocalEditsStore = {
  addedSales: [],
  targetOverrides: [],
  deadstockEdits: [],
  categoryEdits: [],
};

// SSE clients
const sseClients = new Set<express.Response>();

function broadcastEvent(eventName: string, payload: Record<string, unknown>) {
  const msg = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(msg);
    } catch {
      sseClients.delete(res);
    }
  }
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadLocalEdits() {
  try {
    if (fs.existsSync(EDITS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(EDITS_FILE, 'utf8')) as Partial<LocalEditsStore>;
      localEdits = {
        addedSales: parsed.addedSales || [],
        targetOverrides: parsed.targetOverrides || [],
        deadstockEdits: parsed.deadstockEdits || [],
        categoryEdits: parsed.categoryEdits || [],
      };
    }
  } catch (err) {
    console.error('Failed to load local edits:', err);
  }
}

function saveLocalEdits() {
  try {
    ensureDataDir();
    fs.writeFileSync(EDITS_FILE, JSON.stringify(localEdits, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to save local edits:', err);
  }
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        result.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
  }
  result.push(current);
  return result;
}

function parseCsv(text: string): string[][] {
  const lines = text.split(/\r?\n/);
  const rows: string[][] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    rows.push(parseCsvLine(line));
  }
  return rows;
}

function parseNumberSafe(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  let str = String(val).trim();
  if (!str) return 0;
  // Handle Indonesian/Mixed formatting:
  // If string has dots as thousand separators and comma as decimal (e.g. "222,35" or "1.337.427")
  if (str.includes('%')) str = str.replace('%', '').trim();
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(str)) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d+,\d+$/.test(str)) {
    str = str.replace(',', '.');
  }
  const n = Number(str);
  return Number.isFinite(n) ? n : 0;
}

// Parse numbers that may use US formatting ("109,000.00", "1.00") or ID formatting ("109.000,00")
function parseUsOrIdNumber(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  let str = String(val).trim();
  if (!str) return 0;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(str)) {
    str = str.replace(/,/g, '');
  } else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(str)) {
    str = str.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d+,\d+$/.test(str)) {
    str = str.replace(',', '.');
  }
  const n = Number(str);
  return Number.isFinite(n) ? n : 0;
}

// Parse AMOUNT in PAYMENT TYPE (Col G): handles US thousand-grouped strings ("14,036,600")
// and Indonesian-locale parsed numbers where single-comma values like "956,600" or "338,000" became "956,6" / "338" (× 1,000).
function parsePaymentTypeAmount(raw: unknown): number {
  const s = String(raw || '').trim();
  if (!s) return 0;
  if (/^-?\d{1,3}(,\d{3}){2,}(\.\d+)?$/.test(s)) {
    return Number(s.replace(/,/g, '')) || 0;
  }
  if (/^-?\d{1,3}(\.\d{3}){2,}(,\d+)?$/.test(s)) {
    return Number(s.replace(/\./g, '').replace(',', '.')) || 0;
  }
  if (/^-?\d{1,3}(,\d{1,3})?$/.test(s)) {
    const num = Number(s.replace(',', '.'));
    if (!Number.isFinite(num)) return 0;
    return Math.abs(num) > 0 && Math.abs(num) < 1000 ? Math.round(num * 1000) : num;
  }
  const clean = Number(s.replace(/,/g, ''));
  if (!Number.isFinite(clean)) return 0;
  return Math.abs(clean) > 0 && Math.abs(clean) < 1000 ? Math.round(clean * 1000) : clean;
}

function matchFinancingProvider(payByRaw: string): string | null {
  const upper = (payByRaw || '').trim().toUpperCase();
  if (!upper) return null;
  for (const p of FINANCING_PROVIDERS) {
    if (p.matchers.some((m) => upper === m || upper.includes(m))) {
      return p.code;
    }
  }
  return null;
}

function isRuparupaPayBy(payByRaw: string): boolean {
  const normalized = (payByRaw || '').trim().replace(/\s+/g, ' ').toUpperCase();
  return normalized === 'E-VOUCHER RR' || normalized === 'E VOUCHER RR';
}

function extractDeptCode(raw: string): string {
  const clean = (raw || '').trim();
  if (!clean) return '';
  const code = clean.split(/[\s·-]+/)[0].toUpperCase();
  return normalizeDeptCode2026(code);
}

function parseSaleDateAndMonth(transdate: string, receiveNo: string): { month: number; year: number; formatted: string } {
  // Priority 1: receive_no pattern e.g. "47.3.20260104.30" -> 2026-01-04
  const recMatch = (receiveNo || '').match(/\.(\d{4})(\d{2})(\d{2})\./);
  if (recMatch) {
    const year = parseInt(recMatch[1], 10);
    const month = parseInt(recMatch[2], 10);
    const day = parseInt(recMatch[3], 10);
    if (month >= 1 && month <= 12) {
      return { month, year, formatted: `${day}/${month}/${year}` };
    }
  }
  // Priority 2: D/M/YYYY string
  const parts = (transdate || '').trim().split(/[/-]/);
  if (parts.length >= 3) {
    const p1 = parseInt(parts[0], 10);
    const p2 = parseInt(parts[1], 10);
    const p3 = parseInt(parts[2], 10);
    if (p3 > 1000) {
      // D/M/YYYY
      const month = p2 >= 1 && p2 <= 12 ? p2 : p1 >= 1 && p1 <= 12 ? p1 : 10;
      return { month, year: p3, formatted: `${p1}/${p2}/${p3}` };
    }
    if (p1 > 1000) {
      // YYYY-MM-DD
      return { month: p2, year: p1, formatted: `${p3}/${p2}/${p1}` };
    }
  }
  return { month: 10, year: 2026, formatted: transdate || '1/10/2026' };
}

async function fetchGvizJson(gid: string): Promise<{ cols: Array<{ id: string; label: string }>; rows: Array<{ c: Array<{ v?: unknown; f?: string } | null> }> }> {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:json&gid=${gid}&_ts=${Date.now()}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching gid=${gid}`);
  const text = await res.text();
  const match = text.match(/setResponse\((.*)\);?$/s);
  if (!match) throw new Error(`Invalid gviz response for gid=${gid}`);
  const parsed = JSON.parse(match[1]);
  return parsed.table;
}

async function fetchCsvTab(gid: string): Promise<string[][]> {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}&_ts=${Date.now()}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching CSV gid=${gid}`);
  const text = await res.text();
  return parseCsv(text);
}

async function fetchCsvBySheetName(sheetName: string): Promise<string[][]> {
  const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}&_ts=${Date.now()}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching CSV sheet=${sheetName}`);
  const text = await res.text();
  return parseCsv(text);
}

function parseWeeklySheetRows(
  rows: string[][],
  targets: DepartmentTarget[],
  smtTargets: SmtTargetRecord[]
): WeeklySmtReportPayload {
  const emptyPayload: WeeklySmtReportPayload = {
    hasData: false,
    monthLabel: 'Desember',
    monthNum: 12,
    year: 2026,
    dateRangeLabel: '-',
    standardPct: 23,
    totalSmt: smtTargets.length,
    achievedStandardCount: 0,
    totalNettSales: 0,
    totalStoreNettSales: 0,
    totalMonthlyTarget: 0,
    totalWeeklyTarget: 0,
    overallAchievementPct: 0,
    overallDiffRp: 0,
    overallDiffPct: 0,
    totalCoreDepts: 0,
    totalKamusCount: 0,
    totalKamusSessions: 0,
    storeBasketSize: 0,
    totalStoreReceipts: 0,
    smts: [],
    top5ZeroDepts: [],
    allZeroDepts: [],
    kamusPairs: [],
    basketClusters: [],
  };
  if (!rows || rows.length < 3 || smtTargets.length === 0) return emptyPayload;

  // Row 0 metadata e.g. ["DESEMBER", "STDANDAR", "23%", ...]
  const metaRow = rows[0] || [];
  let monthNum = 12;
  let standardPct = 23;
  const resolveMonthFromText = (raw: string): number | null => {
    const s = (raw || '').trim().toUpperCase();
    if (!s) return null;
    if (s.includes('JAN')) return 1;
    if (s.includes('FEB')) return 2;
    if (s.includes('MAR')) return 3;
    if (s.includes('APR')) return 4;
    if (s === 'MEI' || s === 'MAY') return 5;
    if (s.includes('JUN')) return 6;
    if (s.includes('JUL')) return 7;
    if (s.includes('AGU') || s.includes('AUG')) return 8;
    if (s.includes('SEP')) return 9;
    if (s.includes('OKT') || s.includes('OCT')) return 10;
    if (s.includes('NOV')) return 11;
    if (s.includes('DES') || s.includes('DEC')) return 12;
    return null;
  };
  for (const cell of metaRow) {
    const m = resolveMonthFromText(cell);
    if (m !== null) {
      monthNum = m;
    }
    const pctMatch = (cell || '').trim().match(/^(\d+(?:[.,]\d+)?)\s*%$/);
    if (pctMatch) {
      const parsedPct = parseFloat(pctMatch[1].replace(',', '.'));
      if (Number.isFinite(parsedPct) && parsedPct > 0 && parsedPct <= 100) {
        standardPct = parsedPct;
      }
    }
  }
  const monthLabel = MONTH_FULL_ID[monthNum] || 'Desember';

  // Detect header row (where col 1 is karyawan or col 4 is amount)
  let dataStartIdx = 2;
  for (let i = 0; i < Math.min(5, rows.length); i++) {
    const r = rows[i] || [];
    const c1 = (r[1] || '').trim().toLowerCase();
    const c4 = (r[4] || '').trim().toLowerCase();
    if (c1 === 'karyawan' || c4 === 'amount') {
      dataStartIdx = i + 1;
      break;
    }
  }

  // Build SMT lookup by NIK and normalized name
  const normName = (raw: string): string =>
    (raw || '').trim().toUpperCase().replace(/\.+/g, '').replace(/\s+/g, ' ').trim();
  const shortSmtDisplay = (raw: string): string => {
    const clean = (raw || '').trim().replace(/\.+/g, '').replace(/\s+/g, ' ');
    const parts = clean.split(' ').filter(Boolean);
    if (parts.length <= 2) return parts.join(' ');
    return `${parts[0]} ${parts[1]}`;
  };

  const smtByNik = new Map<string, SmtTargetRecord>();
  const smtByName = new Map<string, SmtTargetRecord>();
  for (const s of smtTargets) {
    if (s.nik) smtByNik.set(s.nik.trim(), s);
    const nk = normName(s.name);
    if (nk) smtByName.set(nk, s);
  }
  const resolveWeeklySmt = (rawKary: string): SmtTargetRecord | null => {
    const clean = (rawKary || '').trim();
    if (!clean) return null;
    const nikMatch = clean.match(/^(\d+)/);
    if (nikMatch && smtByNik.has(nikMatch[1])) return smtByNik.get(nikMatch[1])!;
    const dashIdx = clean.indexOf(' - ');
    const namePart = dashIdx >= 0 ? clean.slice(dashIdx + 3) : clean;
    const nk = normName(namePart);
    if (nk && smtByName.has(nk)) return smtByName.get(nk)!;
    return null;
  };

  // Furniture departments only, with KELS (DA, DB, DC, DD) merged into a single group
  const KELS_CODES = new Set(['DA', 'DB', 'DC', 'DD']);
  const FURNITURE_DEPT_CODES = [
    'BA', 'BB', 'BC', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BP', 'BQ', 'BR',
  ];
  const targetNameByCode = new Map<string, string>();
  for (const t of targets) {
    if (t.deptCode) targetNameByCode.set(t.deptCode.toUpperCase(), t.deptName || t.deptCode);
  }
  const activeCoreDepts: Array<{ code: string; name: string; category: string }> = [
    ...FURNITURE_DEPT_CODES.map((code) => ({
      code,
      name: DEPT_NAMES[code] || targetNameByCode.get(code) || code,
      category: 'FURNITURE',
    })),
    {
      code: 'KELS',
      name: 'KELS (DA–DD)',
      category: 'KELS',
    },
  ];
  const normalizeFurnitureOrKelsKey = (deptCode: string): string => {
    const up = (deptCode || '').trim().toUpperCase();
    return KELS_CODES.has(up) ? 'KELS' : up;
  };

  // Per-SMT accumulators (STRICTLY NETT = amount / 1.11)
  type SmtAcc = {
    nettSales: number;
    qty: number;
    receipts: Set<string>;
    deptNett: Map<string, number>;
    kamusTrx: number;
    kamusSessionSet: Set<string>;
    kamusReceiptSet: Set<string>;
    kamusZones: { living: number; sleeping: number; dining: number };
    kamusPairCounts: Map<string, number>;
    kamusMatchedTagKeys: Set<string>;
    kamusNettSales: number;
  };
  const smtAccMap = new Map<string, SmtAcc>();
  for (const s of smtTargets) {
    smtAccMap.set(s.nik, {
      nettSales: 0,
      qty: 0,
      receipts: new Set<string>(),
      deptNett: new Map<string, number>(),
      kamusTrx: 0,
      kamusSessionSet: new Set<string>(),
      kamusReceiptSet: new Set<string>(),
      kamusZones: { living: 0, sleeping: 0, dining: 0 },
      kamusPairCounts: new Map<string, number>(),
      kamusMatchedTagKeys: new Set<string>(),
      kamusNettSales: 0,
    });
  }

  const deptStoreNett = new Map<string, number>();
  const storeReceipts = new Set<string>();
  let totalStoreNettSales = 0;
  let detectedYear = 2026;
  let minDay = 99;
  let maxDay = 0;

  // Kamus Departemen exact People Card rule (same day + same member card_id even across U47 & 47)
  const classifyWeeklyKamusTags = (deptRaw: string, articleRaw: string): string[] => {
    const dept = (deptRaw || '').trim().toUpperCase();
    const tags: string[] = [];
    if (dept === 'BA' || dept === 'BC') {
      tags.push('BA_BC');
    } else if (
      dept === 'BB' ||
      dept === 'BK' ||
      dept === 'BL' ||
      dept === 'BM' ||
      dept === 'BO' ||
      dept === 'BG' ||
      dept === 'BF' ||
      dept === 'BJ' ||
      dept === 'BD' ||
      dept === 'BE' ||
      dept === 'BN'
    ) {
      tags.push(dept);
    } else if (dept === 'BI') {
      const hay = (articleRaw || '').toUpperCase();
      if (/BEDDING/.test(hay)) {
        tags.push('BI_BEDDING');
      } else if (/BED\s*SET|BUNKBED|\bBED\b/.test(hay)) {
        tags.push('BI_BED');
      }
    }
    return tags;
  };

  type WeeklyCrossSession = {
    u47Tags: Set<string>;
    allTags: Set<string>;
    tagNett: Map<string, number>;
    tagSmts: Map<string, Set<string>>;
    smtTagNett: Map<string, Map<string, number>>;
    tagRecsBySmt: Map<string, Map<string, Set<string>>>;
    hasU47: boolean;
    has47: boolean;
  };
  const crossSessions = new Map<string, WeeklyCrossSession>();

  const extractWeeklyDayKey = (receiveNo: string, dateRaw: string): { dayKey: string; dayNum: number; yearNum: number } => {
    const recMatch = (receiveNo || '').match(/\.(\d{4})(\d{2})(\d{2})\./);
    if (recMatch) {
      return {
        dayKey: `${recMatch[1]}-${recMatch[2]}-${recMatch[3]}`,
        dayNum: parseInt(recMatch[3], 10),
        yearNum: parseInt(recMatch[1], 10),
      };
    }
    const clean = (dateRaw || '').trim();
    const dmy = clean.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (dmy) {
      const d = parseInt(dmy[1], 10);
      const m = parseInt(dmy[2], 10);
      const y = parseInt(dmy[3], 10);
      return {
        dayKey: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNum: d,
        yearNum: y,
      };
    }
    return { dayKey: clean || 'unknown', dayNum: 0, yearNum: 2026 };
  };

  for (let i = dataStartIdx; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 8) continue;
    const karyawanRaw = (row[1] || '').trim();
    const articleRaw = (row[2] || '').trim();
    const qty = parseUsOrIdNumber(row[3]);
    const grossAmount = parseUsOrIdNumber(row[4]);
    const dateRaw = (row[5] || '').trim();
    const receiveNo = (row[6] || '').trim();
    const dept = normalizeDeptCode2026(row[7] || '');
    const cardId = (row[8] || '').trim().toUpperCase();

    if (!dept && !articleRaw && grossAmount === 0) continue;

    // STRICTLY NETT (exclude PPN 11%)
    const nettAmount = grossAmount / 1.11;
    totalStoreNettSales += nettAmount;
    if (receiveNo) storeReceipts.add(receiveNo);
    const groupedDeptKey = normalizeFurnitureOrKelsKey(dept);
    if (groupedDeptKey) {
      deptStoreNett.set(groupedDeptKey, (deptStoreNett.get(groupedDeptKey) || 0) + nettAmount);
    }

    const { dayKey, dayNum, yearNum } = extractWeeklyDayKey(receiveNo, dateRaw);
    if (dayNum >= 1 && dayNum <= 31) {
      if (dayNum < minDay) minDay = dayNum;
      if (dayNum > maxDay) maxDay = dayNum;
    }
    if (yearNum >= 2024 && yearNum <= 2030) detectedYear = yearNum;

    const smt = resolveWeeklySmt(karyawanRaw);
    if (smt) {
      const acc = smtAccMap.get(smt.nik)!;
      acc.nettSales += nettAmount;
      acc.qty += qty;
      if (receiveNo) acc.receipts.add(receiveNo);
      if (groupedDeptKey) {
        acc.deptNett.set(groupedDeptKey, (acc.deptNett.get(groupedDeptKey) || 0) + nettAmount);
      }
    }

    // Ingest into Kamus Departemen session map
    const isU47 = /^U47/i.test(receiveNo);
    const is47 = /^47/i.test(receiveNo);
    if (isU47 || is47) {
      const hasMember = cardId !== '' && cardId !== '0' && cardId !== '-';
      // Non-member hanya dihitung jika berada dalam 1 receipt U47... yang sama
      if (hasMember || isU47) {
        const sessionKey = hasMember ? `${dayKey}|MEM:${cardId}` : `${dayKey}|REC:${receiveNo}`;
        let sess = crossSessions.get(sessionKey);
        if (!sess) {
          sess = {
            u47Tags: new Set<string>(),
            allTags: new Set<string>(),
            tagNett: new Map<string, number>(),
            tagSmts: new Map<string, Set<string>>(),
            smtTagNett: new Map<string, Map<string, number>>(),
            tagRecsBySmt: new Map<string, Map<string, Set<string>>>(),
            hasU47: false,
            has47: false,
          };
          crossSessions.set(sessionKey, sess);
        }
        if (isU47) sess.hasU47 = true;
        if (is47) sess.has47 = true;
        const tags = classifyWeeklyKamusTags(dept, articleRaw);
        for (const tag of tags) {
          sess.allTags.add(tag);
          if (isU47) sess.u47Tags.add(tag);
          sess.tagNett.set(tag, (sess.tagNett.get(tag) || 0) + nettAmount);
          if (smt) {
            let nikSet = sess.tagSmts.get(tag);
            if (!nikSet) {
              nikSet = new Set<string>();
              sess.tagSmts.set(tag, nikSet);
            }
            nikSet.add(smt.nik);
            let smtMap = sess.smtTagNett.get(tag);
            if (!smtMap) {
              smtMap = new Map<string, number>();
              sess.smtTagNett.set(tag, smtMap);
            }
            smtMap.set(smt.nik, (smtMap.get(smt.nik) || 0) + nettAmount);
            if (receiveNo) {
              let recBySmt = sess.tagRecsBySmt.get(tag);
              if (!recBySmt) {
                recBySmt = new Map<string, Set<string>>();
                sess.tagRecsBySmt.set(tag, recBySmt);
              }
              let recSet = recBySmt.get(smt.nik);
              if (!recSet) {
                recSet = new Set<string>();
                recBySmt.set(smt.nik, recSet);
              }
              recSet.add(receiveNo);
            }
          }
        }
      }
    }
  }

  // Build Kamus Departemen pairs sorted highest to lowest & attribute per-SMT Kamus performance
  const WEEKLY_KAMUS_PAIRS: Array<{
    id: string;
    zoneId: 'living' | 'sleeping' | 'dining';
    zoneName: string;
    label: string;
    sublabel: string;
    a: string;
    b: string;
  }> = [
    { id: 'ba_bc_x_bb', zoneId: 'living', zoneName: 'Living Zone', label: 'BA/BC × BB', sublabel: 'Sofa/Classic × Table', a: 'BA_BC', b: 'BB' },
    { id: 'ba_bc_x_bk', zoneId: 'living', zoneName: 'Living Zone', label: 'BA/BC × BK', sublabel: 'Sofa/Classic × Decor', a: 'BA_BC', b: 'BK' },
    { id: 'ba_bc_x_bl', zoneId: 'living', zoneName: 'Living Zone', label: 'BA/BC × BL', sublabel: 'Sofa/Classic × Textile', a: 'BA_BC', b: 'BL' },
    { id: 'ba_bc_x_bm', zoneId: 'living', zoneName: 'Living Zone', label: 'BA/BC × BM', sublabel: 'Sofa/Classic × Organizer', a: 'BA_BC', b: 'BM' },
    { id: 'ba_bc_x_bo', zoneId: 'living', zoneName: 'Living Zone', label: 'BA/BC × BO', sublabel: 'Sofa/Classic × Lighting', a: 'BA_BC', b: 'BO' },
    { id: 'bg_x_bf', zoneId: 'sleeping', zoneName: 'Sleeping Zone', label: 'BG × BF', sublabel: 'Mattress × Bedroom', a: 'BG', b: 'BF' },
    { id: 'bg_x_bj', zoneId: 'sleeping', zoneName: 'Sleeping Zone', label: 'BG × BJ', sublabel: 'Mattress × Bedding', a: 'BG', b: 'BJ' },
    { id: 'bf_x_bj', zoneId: 'sleeping', zoneName: 'Sleeping Zone', label: 'BF × BJ', sublabel: 'Bedroom × Bedding', a: 'BF', b: 'BJ' },
    { id: 'bi_bed_x_bi_bedding', zoneId: 'sleeping', zoneName: 'Sleeping Zone', label: 'BI (FURNI) × BI (ACCS)', sublabel: 'Kids Bed × Kids Bedding', a: 'BI_BED', b: 'BI_BEDDING' },
    { id: 'bd_x_be', zoneId: 'dining', zoneName: 'Dining Zone', label: 'BD × BE', sublabel: 'Dining × Kitchen', a: 'BD', b: 'BE' },
    { id: 'bd_x_bn', zoneId: 'dining', zoneName: 'Dining Zone', label: 'BD × BN', sublabel: 'Dining × Homeware', a: 'BD', b: 'BN' },
    { id: 'be_x_bn', zoneId: 'dining', zoneName: 'Dining Zone', label: 'BE × BN', sublabel: 'Kitchen × Homeware', a: 'BE', b: 'BN' },
  ];

  const matchedSessionKeys = new Set<string>();
  const kamusPairs: WeeklyKamusPairRow[] = WEEKLY_KAMUS_PAIRS.map((p) => {
    let count = 0;
    let crossReceiptCount = 0;
    let nettSales = 0;
    for (const [sKey, sess] of crossSessions.entries()) {
      if (
        sess.allTags.has(p.a) &&
        sess.allTags.has(p.b) &&
        (sess.u47Tags.has(p.a) || sess.u47Tags.has(p.b))
      ) {
        count += 1;
        matchedSessionKeys.add(sKey);
        if (sess.hasU47 && sess.has47) crossReceiptCount += 1;
        nettSales += (sess.tagNett.get(p.a) || 0) + (sess.tagNett.get(p.b) || 0);

        const involvedSmts = new Set<string>();
        const smtsA = sess.tagSmts.get(p.a);
        const smtsB = sess.tagSmts.get(p.b);
        if (smtsA) for (const nik of smtsA) involvedSmts.add(nik);
        if (smtsB) for (const nik of smtsB) involvedSmts.add(nik);
        for (const nik of involvedSmts) {
          const st = smtAccMap.get(nik);
          if (!st) continue;
          st.kamusTrx += 1;
          st.kamusSessionSet.add(sKey);
          st.kamusZones[p.zoneId] += 1;
          st.kamusPairCounts.set(p.label, (st.kamusPairCounts.get(p.label) || 0) + 1);

          const recsA = sess.tagRecsBySmt.get(p.a)?.get(nik);
          if (recsA) for (const rNo of recsA) st.kamusReceiptSet.add(rNo);
          const recsB = sess.tagRecsBySmt.get(p.b)?.get(nik);
          if (recsB) for (const rNo of recsB) st.kamusReceiptSet.add(rNo);

          const keyA = `${sKey}::${p.a}`;
          if (!st.kamusMatchedTagKeys.has(keyA)) {
            st.kamusMatchedTagKeys.add(keyA);
            st.kamusNettSales += sess.smtTagNett.get(p.a)?.get(nik) || 0;
          }
          const keyB = `${sKey}::${p.b}`;
          if (!st.kamusMatchedTagKeys.has(keyB)) {
            st.kamusMatchedTagKeys.add(keyB);
            st.kamusNettSales += sess.smtTagNett.get(p.b)?.get(nik) || 0;
          }
        }
      }
    }
    return {
      rank: 0,
      id: p.id,
      zoneId: p.zoneId,
      zoneName: p.zoneName,
      label: p.label,
      sublabel: p.sublabel,
      count,
      crossReceiptCount,
      nettSales,
    };
  })
    .sort((a, b) => b.count - a.count || b.nettSales - a.nettSales)
    .map((row, idx) => ({ ...row, rank: idx + 1 }));

  // Build per-SMT rows sorted by Achievement % DESC (then Nett Sales DESC)
  const smtRows: WeeklySmtRow[] = smtTargets
    .map((smt) => {
      const acc = smtAccMap.get(smt.nik)!;
      const monthlyTarget = smt.monthly[monthNum] || 0;
      const weeklyTarget = monthlyTarget * (standardPct / 100);
      const achievementPct = monthlyTarget > 0 ? (acc.nettSales / monthlyTarget) * 100 : 0;
      const diffRp = acc.nettSales - weeklyTarget;
      const diffPct = achievementPct - standardPct;
      const recCount = acc.receipts.size;
      const basketSize = recCount > 0 ? acc.nettSales / recCount : 0;
      const kamusSessions = acc.kamusSessionSet.size;
      const kamusReceipts = acc.kamusReceiptSet.size;
      const failedKamusTrx = Math.max(0, recCount - kamusReceipts);
      const kamusRatePct = recCount > 0 ? (kamusSessions / recCount) * 100 : 0;

      let topPairLabel = '-';
      let topPairCount = 0;
      for (const [label, c] of acc.kamusPairCounts.entries()) {
        if (c > topPairCount) {
          topPairCount = c;
          topPairLabel = `${label} (${c})`;
        }
      }

      const zeroDeptCodes = activeCoreDepts
        .filter((d) => (acc.deptNett.get(d.code) || 0) <= 0)
        .map((d) => d.code);
      const soldDeptCount = activeCoreDepts.length - zeroDeptCodes.length;

      return {
        rank: 0,
        nik: smt.nik,
        name: shortSmtDisplay(smt.name),
        fullName: smt.name.replace(/\.+$/, '').trim(),
        nettSales: acc.nettSales,
        monthlyTarget,
        weeklyTarget,
        achievementPct,
        diffRp,
        diffPct,
        qty: acc.qty,
        receipts: recCount,
        soldDeptCount,
        zeroDeptCount: zeroDeptCodes.length,
        zeroDeptCodes,
        basketSize,
        kamusTrx: acc.kamusTrx,
        kamusSessions,
        kamusReceipts,
        failedKamusTrx,
        kamusNettSales: acc.kamusNettSales,
        kamusRatePct,
        kamusZones: { ...acc.kamusZones },
        topKamusPair: topPairLabel,
      };
    })
    .sort((a, b) => b.achievementPct - a.achievementPct || b.nettSales - a.nettSales)
    .map((row, idx) => ({ ...row, rank: idx + 1 }));

  const totalNettSales = smtRows.reduce((s, r) => s + r.nettSales, 0);
  const totalMonthlyTarget = smtRows.reduce((s, r) => s + r.monthlyTarget, 0);
  const totalWeeklyTarget = smtRows.reduce((s, r) => s + r.weeklyTarget, 0);
  const overallAchievementPct =
    totalMonthlyTarget > 0 ? (totalNettSales / totalMonthlyTarget) * 100 : 0;
  const overallDiffRp = totalNettSales - totalWeeklyTarget;
  const overallDiffPct = overallAchievementPct - standardPct;
  const achievedStandardCount = smtRows.filter((r) => r.achievementPct >= standardPct).length;

  const totalStoreReceipts = storeReceipts.size;
  const storeBasketSize = totalStoreReceipts > 0 ? totalStoreNettSales / totalStoreReceipts : 0;

  // Build 4-tier Cluster Basket Size (exact same brackets as People tab)
  const weeklyClusterDefs: Array<{
    id: 'hijau' | 'biru' | 'kuning' | 'merah';
    label: string;
    rangeLabel: string;
    test: (bs: number) => boolean;
  }> = [
    { id: 'hijau', label: 'Cluster Hijau', rangeLabel: '≥ 2 Jt', test: (bs) => bs >= 2_000_000 },
    { id: 'biru', label: 'Cluster Biru', rangeLabel: '1,5 – 2 Jt', test: (bs) => bs >= 1_500_000 && bs < 2_000_000 },
    { id: 'kuning', label: 'Cluster Kuning', rangeLabel: '1 – 1,5 Jt', test: (bs) => bs >= 1_000_000 && bs < 1_500_000 },
    { id: 'merah', label: 'Cluster Merah', rangeLabel: '< 1 Jt', test: (bs) => bs > 0 && bs < 1_000_000 },
  ];

  const basketClusters: WeeklyBasketClusterGroup[] = weeklyClusterDefs.map((cd) => {
    const members = smtRows
      .filter((r) => cd.test(r.basketSize || 0))
      .sort((a, b) => (b.basketSize || 0) - (a.basketSize || 0) || (b.kamusTrx || 0) - (a.kamusTrx || 0));
    const cnt = members.length;
    return {
      id: cd.id,
      label: cd.label,
      rangeLabel: cd.rangeLabel,
      smtCount: cnt,
      avgBasketSize: cnt > 0 ? members.reduce((s, m) => s + (m.basketSize || 0), 0) / cnt : 0,
      avgAchievementPct: cnt > 0 ? members.reduce((s, m) => s + m.achievementPct, 0) / cnt : 0,
      totalNettSales: members.reduce((s, m) => s + m.nettSales, 0),
      totalKamusTrx: members.reduce((s, m) => s + (m.kamusTrx || 0), 0),
      smts: members.map((m) => ({
        nik: m.nik,
        name: m.name,
        fullName: m.fullName,
        basketSize: m.basketSize || 0,
        nettSales: m.nettSales,
        receipts: m.receipts,
        achievementPct: m.achievementPct,
        kamusTrx: m.kamusTrx || 0,
      })),
    };
  });

  // Build Zero-Sale Core Departments ranked by zeroSmtCount DESC, tie-break storeNettSales ASC
  const allZeroDepts: WeeklyZeroDeptRow[] = activeCoreDepts
    .map((d) => {
      const zeroSmts = smtTargets.filter(
        (smt) => ((smtAccMap.get(smt.nik)?.deptNett.get(d.code) || 0) <= 0)
      );
      const zeroSmtCount = zeroSmts.length;
      return {
        rank: 0,
        deptCode: d.code,
        deptName: d.name,
        category: d.category,
        zeroSmtCount,
        totalSmtCount: smtTargets.length,
        zeroSharePct: smtTargets.length > 0 ? (zeroSmtCount / smtTargets.length) * 100 : 0,
        soldSmtCount: smtTargets.length - zeroSmtCount,
        storeNettSales: deptStoreNett.get(d.code) || 0,
        zeroSmtNames: zeroSmts.map((s) => shortSmtDisplay(s.name)),
      };
    })
    .sort((a, b) => b.zeroSmtCount - a.zeroSmtCount || a.storeNettSales - b.storeNettSales)
    .map((d, idx) => ({ ...d, rank: idx + 1 }));

  const top5ZeroDepts = allZeroDepts.slice(0, 5);

  const totalKamusCount = kamusPairs.reduce((s, r) => s + r.count, 0);
  const shortMon = MONTH_SHORT_ID[monthNum] || monthLabel.slice(0, 3);
  const dateRangeLabel =
    minDay <= maxDay && maxDay > 0
      ? `${String(minDay).padStart(2, '0')}–${String(maxDay).padStart(2, '0')} ${shortMon} ${detectedYear}`
      : `${monthLabel} ${detectedYear}`;

  return {
    hasData: totalStoreNettSales > 0 || smtRows.some((r) => r.nettSales > 0),
    monthLabel,
    monthNum,
    year: detectedYear,
    dateRangeLabel,
    standardPct,
    totalSmt: smtRows.length,
    achievedStandardCount,
    totalNettSales,
    totalStoreNettSales,
    totalMonthlyTarget,
    totalWeeklyTarget,
    overallAchievementPct,
    overallDiffRp,
    overallDiffPct,
    totalCoreDepts: activeCoreDepts.length,
    totalKamusCount,
    totalKamusSessions: matchedSessionKeys.size,
    storeBasketSize,
    totalStoreReceipts,
    smts: smtRows,
    top5ZeroDepts,
    allZeroDepts,
    kamusPairs,
    basketClusters,
  };
}

function parseWeeklyStoreReport(
  weeklyRows: string[][],
  trenDesemberRows: string[][],
  migrasiRows: string[][],
  targets: DepartmentTarget[],
  storeRow: DepartmentTarget | null,
  fallbackTargetDes2026: number = 0
): WeeklyStoreReportPayload {
  const emptyDayType: WeeklyStoreDayTypeSummary = {
    days2025: 0,
    days2026: 0,
    total2025: 0,
    total2026: 0,
    avgPerDay2025: 0,
    avgPerDay2026: 0,
    share2025Pct: 0,
    share2026Pct: 0,
    totalGrowthPct: 0,
    avgGrowthPct: 0,
    fullDes2025Days: 0,
    fullDes2025Total: 0,
    fullDes2025AvgPerDay: 0,
    fullDes2025SharePct: 0,
  };
  const emptyPayload: WeeklyStoreReportPayload = {
    hasData: false,
    monthLabel: 'Desember',
    year2026: 2026,
    year2025: 2025,
    minDay: 0,
    maxDay: 0,
    dateRangeLabel: '-',
    standardPct: 39,
    storeSales2025: 0,
    storeSales2026: 0,
    storeDiffRp: 0,
    storeGrowthPct: 0,
    storeTargetDes2026: 0,
    storeAchvDes2026Pct: 0,
    storeFullDes2025: 0,
    furniture2025: 0,
    furniture2026: 0,
    furnitureGrowthPct: 0,
    furnitureShare2025Pct: 0,
    furnitureShare2026Pct: 0,
    aksesoris2025: 0,
    aksesoris2026: 0,
    aksesorisGrowthPct: 0,
    aksesorisShare2025Pct: 0,
    aksesorisShare2026Pct: 0,
    weekdays: { ...emptyDayType },
    weekend: { ...emptyDayType },
    dailyPoints: [],
    totalDepts: 0,
    growingCount: 0,
    decliningCount: 0,
    departments: [],
    growingDepts: [],
    decliningDepts: [],
    topArticles2026: [],
    highlights: [],
    insights: [],
    reviews: [],
  };

  if (!weeklyRows || weeklyRows.length < 3) return emptyPayload;

  const fmtCompact = (v: number): string => {
    const abs = Math.abs(v);
    const sign = v < 0 ? '-' : '';
    if (abs >= 1_000_000_000) return `${sign}Rp${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
    if (abs >= 1_000_000) return `${sign}Rp${(abs / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
    if (abs >= 1_000) return `${sign}Rp${Math.round(abs / 1_000).toLocaleString('id-ID')} Rb`;
    return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
  };
  const fmtSignedCompact = (v: number): string => {
    const sign = v > 0 ? '+' : '';
    return `${sign}${fmtCompact(v)}`;
  };
  const fmtSignedPct = (v: number): string => {
    if (!Number.isFinite(v)) return '0,0%';
    const sign = v > 0 ? '+' : '';
    return `${sign}${v.toFixed(1).replace('.', ',')}%`;
  };

  // 1. Parse header metadata from WEEKLY row 0
  let standardPct = 39;
  const metaRow = weeklyRows[0] || [];
  for (const cell of metaRow) {
    const pctMatch = (cell || '').trim().match(/^(\d+(?:[.,]\d+)?)\s*%$/);
    if (pctMatch) {
      const parsed = parseFloat(pctMatch[1].replace(',', '.'));
      if (Number.isFinite(parsed) && parsed > 0 && parsed <= 100) {
        standardPct = parsed;
      }
    }
  }
  let dataStartIdx = 2;
  for (let i = 0; i < Math.min(5, weeklyRows.length); i++) {
    const r = weeklyRows[i] || [];
    const c1 = (r[1] || '').trim().toLowerCase();
    const c4 = (r[4] || '').trim().toLowerCase();
    if (c1 === 'karyawan' || c4 === 'amount') {
      dataStartIdx = i + 1;
      break;
    }
  }

  // 2. Build official migration mapping from MIGRASI DAN LUASAN
  const oldToGroup = new Map<string, string>();
  const newToGroup = new Map<string, string>();
  const groupMeta = new Map<
    string,
    { deptName: string; category: string; oldCodes: Set<string> }
  >();

  let migStartCol = 1;
  let migStartRow = 2;
  for (let r = 0; r < Math.min(6, migrasiRows.length); r++) {
    const row = migrasiRows[r] || [];
    const idxSeb = row.findIndex((c) => (c || '').trim().toUpperCase() === 'SEBELUM');
    if (idxSeb >= 0) {
      migStartCol = idxSeb;
      migStartRow = r + 1;
      break;
    }
  }

  for (let r = migStartRow; r < migrasiRows.length; r++) {
    const row = migrasiRows[r] || [];
    const c0 = (row[migStartCol] || '').trim().toUpperCase();
    const c1 = (row[migStartCol + 1] || '').trim();
    const c3 = (row[migStartCol + 3] || '').trim().toUpperCase();
    const c4 = (row[migStartCol + 4] || '').trim();
    const c6 = (row[migStartCol + 6] || '').trim().toUpperCase();
    if (c0.includes('LUASAN STORE')) break;
    if (!c0 || !c3) continue;

    const groupKey = c0 === 'L' || ['DA', 'DB', 'DC', 'DD'].includes(c3) ? 'DA-DD' : c3;
    const deptName = groupKey === 'DA-DD' ? 'KELS (DA–DD)' : c4 || DEPT_NAMES[c3] || c1 || c3;
    const cat = c6 === 'FURNITURE' || c6 === 'AKSESORIS' ? c6 : 'FURNITURE';

    oldToGroup.set(c0, groupKey);
    newToGroup.set(c3, groupKey);

    let gm = groupMeta.get(groupKey);
    if (!gm) {
      gm = { deptName, category: cat, oldCodes: new Set<string>() };
      groupMeta.set(groupKey, gm);
    }
    gm.oldCodes.add(c0);
  }
  // Ensure KELS & AJ Protection are mapped cleanly
  for (const kc of ['DA', 'DB', 'DC', 'DD']) {
    newToGroup.set(kc, 'DA-DD');
  }
  oldToGroup.set('L', 'DA-DD');
  if (!groupMeta.has('DA-DD')) {
    groupMeta.set('DA-DD', {
      deptName: 'KELS (DA–DD)',
      category: 'AKSESORIS',
      oldCodes: new Set(['L']),
    });
  }
  oldToGroup.set('AJ', 'AJ');
  newToGroup.set('AJ', 'AJ');
  if (!groupMeta.has('AJ')) {
    groupMeta.set('AJ', {
      deptName: 'Furniture Protection',
      category: 'LAINNYA',
      oldCodes: new Set(['AJ']),
    });
  }

  // Fallback from targets for any missing 2026 dept names/categories
  for (const t of targets) {
    const code = (t.deptCode || '').trim().toUpperCase();
    if (!code || ['DA', 'DB', 'DC', 'DD', 'X'].includes(code)) continue;
    if (!groupMeta.has(code) && /^B[A-R]$/.test(code)) {
      groupMeta.set(code, {
        deptName: t.deptName || DEPT_NAMES[code] || code,
        category: t.category === 'AKSESORIS' ? 'AKSESORIS' : 'FURNITURE',
        oldCodes: new Set<string>(t.oldCodeLabel ? t.oldCodeLabel.split('+') : [code]),
      });
      newToGroup.set(code, code);
    }
  }

  // 3. Parse WEEKLY (Desember 2026, STRICTLY NETT = amount / 1.11, exclude X)
  const daySales2026 = new Map<number, number>();
  const deptSales2026 = new Map<string, number>();
  const artAcc2026 = new Map<
    string,
    { code: string; name: string; deptCode: string; qty: number; sales: number }
  >();
  let minDay = 99;
  let maxDay = 0;
  let detectedYear = 2026;
  let storeSales2026 = 0;

  for (let i = dataStartIdx; i < weeklyRows.length; i++) {
    const row = weeklyRows[i];
    if (!row || row.length < 8) continue;
    const articleRaw = (row[2] || '').trim();
    const qty = parseUsOrIdNumber(row[3]);
    const grossAmount = parseUsOrIdNumber(row[4]);
    const dateRaw = (row[5] || '').trim();
    const receiveNo = (row[6] || '').trim();
    const rawDept = normalizeDeptCode2026(row[7] || '');
    if (!rawDept || rawDept === 'X') continue;

    let dayNum = 0;
    let yearNum = 2026;
    const recMatch = receiveNo.match(/\.(\d{4})(\d{2})(\d{2})\./);
    if (recMatch) {
      yearNum = parseInt(recMatch[1], 10);
      dayNum = parseInt(recMatch[3], 10);
    } else {
      const dmy = dateRaw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      if (dmy) {
        dayNum = parseInt(dmy[1], 10);
        yearNum = parseInt(dmy[3], 10);
      }
    }
    if (dayNum < 1 || dayNum > 31) continue;
    if (dayNum < minDay) minDay = dayNum;
    if (dayNum > maxDay) maxDay = dayNum;
    if (yearNum >= 2025 && yearNum <= 2030) detectedYear = yearNum;

    const nettAmount = grossAmount / 1.11;
    storeSales2026 += nettAmount;
    daySales2026.set(dayNum, (daySales2026.get(dayNum) || 0) + nettAmount);

    const gk = newToGroup.get(rawDept) || rawDept;
    deptSales2026.set(gk, (deptSales2026.get(gk) || 0) + nettAmount);

    if (articleRaw) {
      const dashIdx = articleRaw.indexOf(' - ');
      const aCode = dashIdx > -1 ? articleRaw.slice(0, dashIdx).trim() : articleRaw.split(/\s+/)[0] || articleRaw;
      const aName = dashIdx > -1 ? articleRaw.slice(dashIdx + 3).trim() : articleRaw;
      const existing = artAcc2026.get(aCode);
      if (existing) {
        existing.qty += qty;
        existing.sales += nettAmount;
      } else {
        artAcc2026.set(aCode, {
          code: aCode,
          name: aName,
          deptCode: gk,
          qty,
          sales: nettAmount,
        });
      }
    }
  }

  if (maxDay === 0 || storeSales2026 <= 0) return emptyPayload;
  if (minDay > maxDay) minDay = 1;

  // 4. Parse TREN DESEMBER Block 1 (Desember 2025, already Nett, exclude X)
  const daySales2025Full = new Map<number, number>();
  const deptSales2025 = new Map<string, number>();
  const artSales2025 = new Map<string, number>();
  let storeSales2025 = 0;
  let storeFullDes2025 = 0;

  for (let i = 2; i < trenDesemberRows.length; i++) {
    const row = trenDesemberRows[i];
    if (!row || row.length < 7) continue;
    const dateRaw = (row[0] || '').trim();
    const rawDept25 = (row[1] || '').trim().toUpperCase();
    if (!dateRaw || !rawDept25 || rawDept25 === 'X') continue;

    let dayNum = 0;
    const dmy = dateRaw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (dmy) {
      dayNum = parseInt(dmy[1], 10);
    }
    if (dayNum < 1 || dayNum > 31) continue;

    const valNett = parseUsOrIdNumber(row[6]);
    storeFullDes2025 += valNett;
    daySales2025Full.set(dayNum, (daySales2025Full.get(dayNum) || 0) + valNett);

    if (dayNum >= minDay && dayNum <= maxDay) {
      storeSales2025 += valNett;
      const gk = oldToGroup.get(rawDept25) || rawDept25;
      deptSales2025.set(gk, (deptSales2025.get(gk) || 0) + valNett);
      const aCode = (row[3] || '').trim();
      if (aCode) {
        artSales2025.set(aCode, (artSales2025.get(aCode) || 0) + valNett);
      }
    }
  }

  // 5. Daily Points & Weekend vs Weekdays Summary
  const DOW_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const dailyPoints: WeeklyStoreDayPoint[] = [];

  let wd25Days = 0, wd25Total = 0, wd26Days = 0, wd26Total = 0;
  let we25Days = 0, we25Total = 0, we26Days = 0, we26Total = 0;

  for (let d = minDay; d <= maxDay; d++) {
    const dow25Idx = new Date(Date.UTC(2025, 11, d)).getUTCDay();
    const dow26Idx = new Date(Date.UTC(detectedYear, 11, d)).getUTCDay();
    const isWe25 = dow25Idx === 0 || dow25Idx === 6;
    const isWe26 = dow26Idx === 0 || dow26Idx === 6;
    const s25 = daySales2025Full.get(d) || 0;
    const s26 = daySales2026.get(d) || 0;
    const diff = s26 - s25;
    const gPct = s25 > 0 ? (diff / s25) * 100 : s26 > 0 ? 100 : 0;

    if (isWe25) { we25Days++; we25Total += s25; } else { wd25Days++; wd25Total += s25; }
    if (isWe26) { we26Days++; we26Total += s26; } else { wd26Days++; wd26Total += s26; }

    dailyPoints.push({
      day: d,
      label: String(d).padStart(2, '0'),
      dow2025: DOW_SHORT[dow25Idx],
      dow2026: DOW_SHORT[dow26Idx],
      isWeekend2025: isWe25,
      isWeekend2026: isWe26,
      sales2025: s25,
      sales2026: s26,
      diffRp: diff,
      growthPct: gPct,
    });
  }

  let fullWd25Days = 0, fullWd25Total = 0, fullWe25Days = 0, fullWe25Total = 0;
  for (let d = 1; d <= 31; d++) {
    const val = daySales2025Full.get(d) || 0;
    const dow25Idx = new Date(Date.UTC(2025, 11, d)).getUTCDay();
    const isWe25 = dow25Idx === 0 || dow25Idx === 6;
    if (isWe25) { fullWe25Days++; fullWe25Total += val; } else { fullWd25Days++; fullWd25Total += val; }
  }

  const buildDayType = (
    d25: number, t25: number, d26: number, t26: number,
    fD25: number, fT25: number
  ): WeeklyStoreDayTypeSummary => {
    const avg25 = d25 > 0 ? t25 / d25 : 0;
    const avg26 = d26 > 0 ? t26 / d26 : 0;
    return {
      days2025: d25,
      days2026: d26,
      total2025: t25,
      total2026: t26,
      avgPerDay2025: avg25,
      avgPerDay2026: avg26,
      share2025Pct: storeSales2025 > 0 ? (t25 / storeSales2025) * 100 : 0,
      share2026Pct: storeSales2026 > 0 ? (t26 / storeSales2026) * 100 : 0,
      totalGrowthPct: t25 > 0 ? ((t26 - t25) / t25) * 100 : 0,
      avgGrowthPct: avg25 > 0 ? ((avg26 - avg25) / avg25) * 100 : 0,
      fullDes2025Days: fD25,
      fullDes2025Total: fT25,
      fullDes2025AvgPerDay: fD25 > 0 ? fT25 / fD25 : 0,
      fullDes2025SharePct: storeFullDes2025 > 0 ? (fT25 / storeFullDes2025) * 100 : 0,
    };
  };

  const weekdays = buildDayType(wd25Days, wd25Total, wd26Days, wd26Total, fullWd25Days, fullWd25Total);
  const weekend = buildDayType(we25Days, we25Total, we26Days, we26Total, fullWe25Days, fullWe25Total);

  // 6. Department comparison (19 official migrated core groups + AJ Protection)
  let furniture2025 = 0, furniture2026 = 0, aksesoris2025 = 0, aksesoris2026 = 0;
  const deptRows: WeeklyStoreDeptRow[] = [];

  for (const [gk, gm] of groupMeta.entries()) {
    const s25 = deptSales2025.get(gk) || 0;
    const s26 = deptSales2026.get(gk) || 0;
    if (s25 <= 0 && s26 <= 0) continue;

    if (gm.category === 'FURNITURE') {
      furniture2025 += s25;
      furniture2026 += s26;
    } else if (gm.category === 'AKSESORIS') {
      aksesoris2025 += s25;
      aksesoris2026 += s26;
    }

    const diff = s26 - s25;
    const growthPct = s25 > 0 ? (diff / s25) * 100 : s26 > 0 ? 100 : 0;
    const share25 = storeSales2025 > 0 ? (s25 / storeSales2025) * 100 : 0;
    const share26 = storeSales2026 > 0 ? (s26 / storeSales2026) * 100 : 0;

    deptRows.push({
      rank: 0,
      deptCode: gk,
      deptName: gm.deptName,
      oldCodeLabel: Array.from(gm.oldCodes).join('+'),
      category: gm.category,
      sales2025: s25,
      sales2026: s26,
      diffRp: diff,
      growthPct,
      share2025Pct: share25,
      share2026Pct: share26,
      shareDeltaPp: share26 - share25,
      isGrowing: diff > 0,
    });
  }

  deptRows.sort((a, b) => b.growthPct - a.growthPct || b.diffRp - a.diffRp);
  deptRows.forEach((d, idx) => { d.rank = idx + 1; });

  const growingDepts = deptRows.filter((d) => d.isGrowing);
  const decliningDepts = deptRows.filter((d) => !d.isGrowing);

  const storeDiffRp = storeSales2026 - storeSales2025;
  const storeGrowthPct = storeSales2025 > 0 ? (storeDiffRp / storeSales2025) * 100 : 0;
  const storeTargetDes2026 = storeRow?.monthly?.[12]?.target || fallbackTargetDes2026 || 0;
  const storeAchvDes2026Pct = storeTargetDes2026 > 0 ? (storeSales2026 / storeTargetDes2026) * 100 : 0;

  const furnitureGrowthPct = furniture2025 > 0 ? ((furniture2026 - furniture2025) / furniture2025) * 100 : 0;
  const aksesorisGrowthPct = aksesoris2025 > 0 ? ((aksesoris2026 - aksesoris2025) / aksesoris2025) * 100 : 0;
  const catBase25 = furniture2025 + aksesoris2025;
  const catBase26 = furniture2026 + aksesoris2026;
  const furnitureShare2025Pct = catBase25 > 0 ? (furniture2025 / catBase25) * 100 : 0;
  const furnitureShare2026Pct = catBase26 > 0 ? (furniture2026 / catBase26) * 100 : 0;
  const aksesorisShare2025Pct = catBase25 > 0 ? (aksesoris2025 / catBase25) * 100 : 0;
  const aksesorisShare2026Pct = catBase26 > 0 ? (aksesoris2026 / catBase26) * 100 : 0;

  // 7. Top Articles Des 2026
  const topArticles2026: WeeklyStoreTopArticle[] = Array.from(artAcc2026.values())
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 6)
    .map((item, idx) => {
      const s25 = artSales2025.get(item.code) || 0;
      return {
        rank: idx + 1,
        articleCode: item.code,
        articleName: item.name,
        deptCode: item.deptCode,
        deptName: groupMeta.get(item.deptCode)?.deptName || item.deptCode,
        qty2026: item.qty,
        sales2026: item.sales,
        sales2025: s25,
        diffRp: item.sales - s25,
      };
    });

  // 8. Build Standout Highlights ("Apa yang Menonjol di Desember 2026 dibanding Desember 2025")
  const dateRangeLabel = `${String(minDay).padStart(2, '0')}–${String(maxDay).padStart(2, '0')} Des`;
  const highlights: WeeklyStoreHighlightItem[] = [];

  // H1: Departemen yang Tumbuh Lebih Tinggi
  if (growingDepts.length > 0) {
    const topByVal = [...growingDepts].sort((a, b) => b.diffRp - a.diffRp)[0];
    const topByPct = growingDepts[0];
    const extraGrowing = growingDepts
      .slice(0, 3)
      .map((d) => `${d.deptCode} ${d.deptName} (${fmtSignedPct(d.growthPct)} / ${fmtSignedCompact(d.diffRp)})`)
      .join(' · ');
    highlights.push({
      id: 'growth-leaders',
      category: 'positif',
      title: `${growingDepts.length} Departemen Tumbuh Lebih Tinggi dari 2025`,
      metric: `${topByVal.deptCode} ${fmtSignedCompact(topByVal.diffRp)} (${fmtSignedPct(topByVal.growthPct)})`,
      detail:
        topByPct.deptCode !== topByVal.deptCode
          ? `Kenaikan tertinggi secara persen ada di ${topByPct.deptCode} (${fmtSignedPct(topByPct.growthPct)}), sementara tambahan penjualan terbesar datang dari ${topByVal.deptCode} ${topByVal.deptName}. Departemen yang naik: ${extraGrowing}.`
          : `${extraGrowing}. Ikut membantu menahan penurunan store (${fmtSignedPct(storeGrowthPct)}).`,
    });
  } else {
    const mostResilient = deptRows[0];
    highlights.push({
      id: 'most-resilient',
      category: 'positif',
      title: 'Departemen dengan Penurunan Paling Kecil',
      metric: mostResilient ? `${mostResilient.deptCode} ${fmtSignedPct(mostResilient.growthPct)}` : '-',
      detail: mostResilient
        ? `Belum ada departemen yang naik dibanding 2025; ${mostResilient.deptCode} ${mostResilient.deptName} mencatat penurunan paling kecil (${fmtSignedCompact(mostResilient.diffRp)}).`
        : 'Belum ada data pembanding departemen.',
    });
  }

  // H2: Perbandingan Hari Kerja vs Akhir Pekan
  const peakDay26 = [...dailyPoints].sort((a, b) => b.sales2026 - a.sales2026)[0];
  const bestWd26 = [...dailyPoints].filter((d) => !d.isWeekend2026).sort((a, b) => b.sales2026 - a.sales2026)[0];
  const wdShareDelta = weekdays.share2026Pct - weekdays.share2025Pct;
  let wdWeTitle: string;
  if (weekend.avgGrowthPct >= weekdays.avgGrowthPct && wdShareDelta < 0) {
    wdWeTitle = 'Akhir Pekan Lebih Kuat · Porsi Naik';
  } else if (weekdays.avgGrowthPct >= weekend.avgGrowthPct && wdShareDelta >= 0) {
    wdWeTitle = 'Hari Kerja Lebih Stabil · Porsi Naik';
  } else if (weekdays.avgGrowthPct > weekend.avgGrowthPct && wdShareDelta < 0) {
    wdWeTitle = 'Hari Kerja Lebih Stabil · Rata-rata Akhir Pekan Turun';
  } else {
    wdWeTitle = 'Rata-rata Akhir Pekan Lebih Terjaga · Porsi Hari Kerja Naik';
  }
  highlights.push({
    id: 'wd-we-shift',
    category: 'pergeseran',
    title: wdWeTitle,
    metric: `WD Avg ${fmtSignedPct(weekdays.avgGrowthPct)} vs WE Avg ${fmtSignedPct(weekend.avgGrowthPct)}`,
    detail: `Porsi Weekdays berubah ${weekdays.share2025Pct.toFixed(1).replace('.', ',')}% → ${weekdays.share2026Pct.toFixed(1).replace('.', ',')}% (${weekdays.days2026} vs ${weekdays.days2025} hari kerja; ${weekend.days2026} vs ${weekend.days2025} hari akhir pekan). Penjualan harian tertinggi Des 2026 jatuh pada Tgl ${peakDay26?.label || '-'} (${peakDay26?.dow2026 || '-'}) ${fmtCompact(peakDay26?.sales2026 || 0)}${bestWd26 && bestWd26.day !== peakDay26?.day ? `; tertinggi di hari kerja Tgl ${bestWd26.label} (${bestWd26.dow2026}) ${fmtCompact(bestWd26.sales2026)}` : ''}.`,
  });

  // H3: Produk Terlaris di Des 2026
  const top3Art = topArticles2026.slice(0, 3);
  const topArt1 = top3Art[0];
  highlights.push({
    id: 'standout-products',
    category: 'produk',
    title: 'Produk Terlaris di Des 2026',
    metric: topArt1 ? `${topArt1.deptCode} · ${fmtCompact(topArt1.sales2026)} (${Math.round(topArt1.qty2026)} u)` : '-',
    detail:
      top3Art.length > 0
        ? top3Art
            .map((a) => `${a.articleName} [${a.deptCode}] ${Math.round(a.qty2026)} u (${fmtCompact(a.sales2026)})`)
            .join(' · ')
        : 'Belum ada rincian produk Des 2026.',
  });

  // H4: Departemen dengan Penurunan Terbesar
  const topDropsByVal = [...decliningDepts].sort((a, b) => a.diffRp - b.diffRp).slice(0, 4);
  const topDropSum = topDropsByVal.reduce((s, d) => s + Math.abs(Math.min(0, d.diffRp)), 0);
  const totalDropAbs = Math.abs(Math.min(0, storeDiffRp));
  const dropConcPct = totalDropAbs > 0 ? Math.min(100, (topDropSum / totalDropAbs) * 100) : 0;
  const aksDeltaPp = aksesorisShare2026Pct - aksesorisShare2025Pct;
  highlights.push({
    id: 'contraction-focus',
    category: 'perhatian',
    title: 'Departemen dengan Penurunan Terbesar',
    metric:
      topDropsByVal[0]
        ? `${topDropsByVal.slice(0, 3).map((d) => d.deptCode).join(', ')} (${dropConcPct.toFixed(0)}% selisih)`
        : 'Stabil',
    detail: `Penurunan penjualan terbesar terjadi di ${topDropsByVal
      .map((d) => `${d.deptCode} (${fmtSignedCompact(d.diffRp)} / ${fmtSignedPct(d.growthPct)})`)
      .join(', ')}. Porsi Aksesoris ${aksDeltaPp >= 0 ? 'naik' : 'turun'} ${aksesorisShare2025Pct.toFixed(1).replace('.', ',')}% → ${aksesorisShare2026Pct.toFixed(1).replace('.', ',')}%.`,
  });

  const insights = highlights.map((h) => `${h.title} (${h.metric}): ${h.detail}`);
  const reviews = [
    `Kejar kekurangan penjualan Store sebesar ${fmtCompact(Math.abs(Math.min(0, storeDiffRp)))} dibanding periode sama Des 2025 dengan memaksimalkan kunjungan akhir pekan berikutnya (rata-rata weekend 2026 baru ${fmtCompact(weekend.avgPerDay2026)}/hari vs ${fmtCompact(weekend.avgPerDay2025)}/hari di Des 2025).`,
    topDropsByVal.length > 0
      ? `Fokus bantu 4 departemen yang turun paling dalam (${topDropsByVal.map((d) => `${d.deptCode} ${d.deptName}`).join(', ')}) lewat penawaran proyek/B2B dan paket bundling furniture utama.`
      : 'Jaga tren positif di seluruh departemen aktif sampai akhir Desember.',
    growingDepts.length > 0
      ? `Terapkan cara jual dari departemen yang sedang naik (${growingDepts.map((d) => d.deptCode).join(', ')}) dan pastikan stok produk terlaris Des 2026 tetap aman.`
      : 'Dorong transaksi besar di akhir pekan dan tambah penjualan silang Aksesoris.',
  ];

  return {
    hasData: true,
    monthLabel: 'Desember',
    year2026: detectedYear,
    year2025: 2025,
    minDay,
    maxDay,
    dateRangeLabel,
    standardPct,
    storeSales2025,
    storeSales2026,
    storeDiffRp,
    storeGrowthPct,
    storeTargetDes2026,
    storeAchvDes2026Pct,
    storeFullDes2025,
    furniture2025,
    furniture2026,
    furnitureGrowthPct,
    furnitureShare2025Pct,
    furnitureShare2026Pct,
    aksesoris2025,
    aksesoris2026,
    aksesorisGrowthPct,
    aksesorisShare2025Pct,
    aksesorisShare2026Pct,
    weekdays,
    weekend,
    dailyPoints,
    totalDepts: deptRows.length,
    growingCount: growingDepts.length,
    decliningCount: decliningDepts.length,
    departments: deptRows,
    growingDepts,
    decliningDepts,
    topArticles2026,
    highlights,
    insights,
    reviews,
  };
}

function parseTrenDesemberRows(
  rows: string[][],
  targets: DepartmentTarget[]
): TrenDesemberPayload {
  const fmtRp = (v: number): string => {
    const abs = Math.abs(v || 0);
    if (abs >= 1_000_000_000) {
      return `Rp${(v / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
    }
    if (abs >= 1_000_000) {
      return `Rp${(v / 1_000_000).toFixed(2).replace('.', ',')} Jt`;
    }
    return `Rp${Math.round(v || 0).toLocaleString('id-ID')}`;
  };
  const fmtPct = (v: number): string => `${(v || 0).toFixed(1).replace('.', ',')}%`;
  const fmtSigned = (v: number): string =>
    `${v > 0 ? '+' : ''}${(v || 0).toFixed(1).replace('.', ',')}%`;

  const WEEK_META = [
    { week: 1, label: 'Week 1', rangeLabel: '1–7 Des', daysCount: 7 },
    { week: 2, label: 'Week 2', rangeLabel: '8–14 Des', daysCount: 7 },
    { week: 3, label: 'Week 3', rangeLabel: '15–21 Des', daysCount: 7 },
    { week: 4, label: 'Week 4', rangeLabel: '22–28 Des', daysCount: 7 },
    { week: 5, label: 'Week 5', rangeLabel: '29–31 Des', daysCount: 3 },
  ];

  // Build Furniture & Aksesoris sets + Dept Names from TARGET 2026 + ERP Tren Desember codes
  const furnitureSet = new Set<string>([
    // Legacy TARGET 2026 codes
    'BA', 'BB', 'BC', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BP', 'BQ', 'BR',
    // ERP Tren Desember codes
    'A', 'AB', 'AC', 'AD', 'AE', 'AR', 'B', 'C', 'D', 'E', 'F', 'H', 'J', 'K', 'P',
  ]);
  const aksesorisSet = new Set<string>([
    // Legacy TARGET 2026 codes
    'BJ', 'BK', 'BL', 'BM', 'BN', 'BO',
    // ERP Tren Desember codes
    'AK', 'AO', 'AP', 'I', 'M', 'N', 'O',
  ]);
  const deptNameMap = new Map<string, string>([
    ['BA', 'Sofa & Chair'],
    ['BB', 'Table & Cabinet'],
    ['BC', 'Home Classic'],
    ['BD', 'Dining'],
    ['BE', 'Kitchen'],
    ['BF', 'Bedroom'],
    ['BG', 'Mattress'],
    ['BH', 'Bathroom'],
    ['BI', 'Kids Space'],
    ['BJ', 'Textile Bedding'],
    ['BK', 'Home Decor'],
    ['BL', 'Home Textile'],
    ['BM', 'Home Organizer'],
    ['BN', 'Homeware'],
    ['BO', 'Decorative Lighting'],
    ['BP', 'Office'],
    ['BQ', 'Office Seating'],
    ['BR', 'Commercial & Business'],
    ['DA', 'KELS Major Domestic'],
    ['DB', 'KELS Small Domestic'],
    ['DC', 'KELS Health Care'],
    ['DD', 'KELS Beauty Care'],
    ['FA', 'Bags'],
    ['FB', 'Eyewear'],
    ['AJ', 'Service & Installation'],
    ['AL', 'Special Transaction'],
    // ERP Tren Desember names (overridden dynamically by Name column in sheet)
    ['A', 'Living Upholstered'],
    ['AB', 'Home Classic'],
    ['AC', 'Living Non-Upholstered'],
    ['AD', 'Medical & Hospitality'],
    ['AE', 'Office Seating'],
    ['AG', 'White Goods'],
    ['AK', 'Textile Bedding'],
    ['AO', 'Home Organizer'],
    ['AP', 'Home Kitchen'],
    ['AR', 'Metal Office'],
    ['AS', 'Fashion'],
    ['B', 'Bedroom'],
    ['C', 'Dining'],
    ['D', 'Kitchen'],
    ['E', 'Office'],
    ['F', 'Junior Series'],
    ['H', 'Comm Chair Table'],
    ['I', 'Lighting'],
    ['J', 'Mattress'],
    ['K', 'Storage Furniture'],
    ['L', 'Beauty & Wellness'],
    ['M', 'Home Textile'],
    ['N', 'Home Decore'],
    ['O', 'Homeware'],
    ['P', 'ID Counter'],
  ]);
  for (const t of targets) {
    const code = (t.deptCode || '').trim().toUpperCase();
    const name = (t.deptName || '').trim();
    const cat = (t.category || '').trim().toUpperCase();
    if (!code) continue;
    if (name) deptNameMap.set(code, name);
    if (!cat) continue;
    if (cat.includes('FURN')) {
      furnitureSet.add(code);
      aksesorisSet.delete(code);
    } else if (cat.includes('AKSES') || cat.includes('ACCES')) {
      aksesorisSet.add(code);
      furnitureSet.delete(code);
    }
  }

  const getWeekIndex = (day: number): number => {
    if (day <= 7) return 0;
    if (day <= 14) return 1;
    if (day <= 21) return 2;
    if (day <= 28) return 3;
    return 4;
  };

  // Accumulators for Block 1 (Detail Sales Des 2025, Cols A..I)
  const wkAcc = WEEK_META.map((m) => ({
    ...m,
    salesAmount: 0,
    weekdaysSales: 0,
    weekendSales: 0,
    furnitureSales: 0,
    aksesorisSales: 0,
    otherSales: 0,
    receipts: new Set<string>(),
    wdReceipts: new Set<string>(),
    weReceipts: new Set<string>(),
    wdDaySet: new Set<number>(),
    weDaySet: new Set<number>(),
    trafficAmount: 0,
    trafficTransactions: 0,
  }));

  const DAY_NAMES_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const dailyMap = new Map<
    number,
    {
      day: number;
      dow: number;
      week: number;
      isWeekend: boolean;
      salesAmount: number;
      receipts: Set<string>;
    }
  >();

  const wdDaySet = new Set<number>();
  const weDaySet = new Set<number>();
  let wdSalesTotal = 0;
  let weSalesTotal = 0;
  const allReceipts = new Set<string>();
  const allWdReceipts = new Set<string>();
  const allWeReceipts = new Set<string>();

  // Dynamic column detection from Row 0 headers (supports legacy layout and new ERP Nett layout)
  const headerRow = rows[0] || [];
  let col2025 = 0;
  let col2024 = -1;
  let colPayment = -1;
  let colTraffic = -1;
  for (let c = 0; c < headerRow.length; c++) {
    const h = (headerRow[c] || '').trim().toUpperCase();
    if (!h) continue;
    if (h.includes('2025') && h.includes('DES')) col2025 = c;
    else if (h.includes('2024') && h.includes('DES')) col2024 = c;
    else if (h.includes('PAYMENT')) colPayment = c;
    else if (h.includes('TRAFFIC')) colTraffic = c;
  }
  if (colPayment < 0) colPayment = col2024 >= 0 ? 16 : 10;
  if (colTraffic < 0) colTraffic = col2024 >= 0 ? 27 : 21;

  // Detect whether Block 1 (2025) & Block 1B (2024) use the new ERP Nett layout:
  // [Tanggal, Dept, Name, Article, Description, Qty, Value] (already ex-PPN 11%)
  const isNewErpLayout = (baseCol: number): boolean => {
    if (baseCol < 0) return false;
    for (let r = 1; r <= Math.min(3, rows.length - 1); r++) {
      const c0 = (rows[r]?.[baseCol] || '').trim().toUpperCase();
      const c1 = (rows[r]?.[baseCol + 1] || '').trim().toUpperCase();
      const c6 = (rows[r]?.[baseCol + 6] || '').trim().toUpperCase();
      if ((c0 === 'TANGGAL' || c0 === 'DATE') && (c1 === 'DEPT' || c6 === 'VALUE')) {
        return true;
      }
    }
    return false;
  };
  const erp2025 = isNewErpLayout(col2025);
  const erp2024 = isNewErpLayout(col2024);

  const extractTargetAtCol = (baseCol: number): number => {
    if (baseCol < 0) return 0;
    for (let r = 0; r <= Math.min(3, rows.length - 1); r++) {
      const cell = (rows[r]?.[baseCol] || '').trim();
      const m = cell.match(/target\s*[:=]?\s*([0-9.,]+)/i);
      if (m && m[1]) {
        const val = parseUsOrIdNumber(m[1]);
        if (val > 0) return val;
      }
    }
    return 0;
  };
  const targetSales2025 = extractTargetAtCol(col2025);
  const targetSales2024 = extractTargetAtCol(col2024);

  // Per-department sales accumulators (2025 vs 2024)
  const deptSales2025 = new Map<string, number>();
  const deptSales2024 = new Map<string, number>();

  // Accumulators for Desember 2024 YoY Comparison Block
  const wkAcc2024 = WEEK_META.map((m) => ({
    ...m,
    salesAmount: 0,
    furnitureSales: 0,
    aksesorisSales: 0,
    otherSales: 0,
    receipts: new Set<string>(),
  }));
  const allReceipts2024 = new Set<string>();
  const wdDaySet2024 = new Set<number>();
  const weDaySet2024 = new Set<number>();
  let wdSales2024 = 0;
  let weSales2024 = 0;

  // Accumulators for Block 2 (Payment Type Des 2025 — also provides exact daily/weekly receipt IDs)
  const finAcc = WEEK_META.map((m) => ({
    ...m,
    danaKiniTransactions: 0,
    danaKiniAmount: 0,
    ruparupaTransactions: 0,
    ruparupaAmount: 0,
  }));
  const payReceiptsByDay = new Map<number, { dow: number; isWeekend: boolean; receipts: Set<string> }>();

  // Accumulators for Block 3 (Traffic Hour/Week)
  const trafficHourByWeek = new Map<number, Map<number, { transactions: number; amount: number }>>();
  let currentTrafficWeek = 0;

  let periodLabel = 'Desember 2025';
  if (rows[0]?.[col2025]?.trim()) {
    periodLabel = rows[0][col2025].trim();
  }

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!row) continue;

    // --- Block 1: Detail Sales Des 2025 (already Nett in new ERP layout; excludes Dept X) ---
    if (r >= 1 && row.length >= col2025 + (erp2025 ? 7 : 8)) {
      const dateStr = (row[col2025 + (erp2025 ? 0 : 5)] || '').trim();
      const dm = dateStr.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      if (dm) {
        const day = parseInt(dm[1], 10);
        const month = parseInt(dm[2], 10);
        const year = parseInt(dm[3], 10);
        const dept = (row[col2025 + (erp2025 ? 1 : 7)] || '').trim().toUpperCase();
        if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && dept !== 'X') {
          const wIdx = getWeekIndex(day);
          const amt = parseUsOrIdNumber(row[col2025 + (erp2025 ? 6 : 4)]);
          const rec = erp2025 ? '' : (row[col2025 + 6] || '').trim();
          if (erp2025 && dept) {
            const sheetDeptName = (row[col2025 + 2] || '').trim();
            if (sheetDeptName) deptNameMap.set(dept, sheetDeptName);
          }
          const dow = new Date(year, month - 1, day).getDay(); // 0=Sun, 6=Sat
          const isWeekend = dow === 0 || dow === 6;

          const acc = wkAcc[wIdx];
          acc.salesAmount += amt;
          if (dept) {
            deptSales2025.set(dept, (deptSales2025.get(dept) || 0) + amt);
          }
          if (furnitureSet.has(dept)) {
            acc.furnitureSales += amt;
          } else if (aksesorisSet.has(dept)) {
            acc.aksesorisSales += amt;
          } else {
            acc.otherSales += amt;
          }

          if (isWeekend) {
            weDaySet.add(day);
            acc.weDaySet.add(day);
            acc.weekendSales += amt;
            weSalesTotal += amt;
          } else {
            wdDaySet.add(day);
            acc.wdDaySet.add(day);
            acc.weekdaysSales += amt;
            wdSalesTotal += amt;
          }

          let dayEntry = dailyMap.get(day);
          if (!dayEntry) {
            dayEntry = {
              day,
              dow,
              week: wIdx + 1,
              isWeekend,
              salesAmount: 0,
              receipts: new Set<string>(),
            };
            dailyMap.set(day, dayEntry);
          }
          dayEntry.salesAmount += amt;

          if (rec) {
            acc.receipts.add(rec);
            allReceipts.add(rec);
            dayEntry.receipts.add(rec);
            if (isWeekend) {
              acc.weReceipts.add(rec);
              allWeReceipts.add(rec);
            } else {
              acc.wdReceipts.add(rec);
              allWdReceipts.add(rec);
            }
          }
        }
      }
    }

    // --- Block 1B: Detail Sales Des 2024 (already Nett in new ERP layout; excludes Dept X) ---
    if (col2024 >= 0 && r >= 1 && row.length >= col2024 + (erp2024 ? 7 : 8)) {
      const dateStr24 = (row[col2024 + (erp2024 ? 0 : 5)] || '').trim();
      const dm24 = dateStr24.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      if (dm24) {
        const day = parseInt(dm24[1], 10);
        const month = parseInt(dm24[2], 10);
        const year = parseInt(dm24[3], 10);
        const dept = (row[col2024 + (erp2024 ? 1 : 7)] || '').trim().toUpperCase();
        if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && dept !== 'X') {
          const wIdx = getWeekIndex(day);
          const amt = parseUsOrIdNumber(row[col2024 + (erp2024 ? 6 : 4)]);
          const rec = erp2024 ? '' : (row[col2024 + 6] || '').trim();
          if (erp2024 && dept && !deptNameMap.has(dept)) {
            const sheetDeptName = (row[col2024 + 2] || '').trim();
            if (sheetDeptName) deptNameMap.set(dept, sheetDeptName);
          }
          const dow = new Date(year, month - 1, day).getDay();
          const isWeekend = dow === 0 || dow === 6;

          const acc24 = wkAcc2024[wIdx];
          acc24.salesAmount += amt;
          if (dept) {
            deptSales2024.set(dept, (deptSales2024.get(dept) || 0) + amt);
          }
          if (furnitureSet.has(dept)) {
            acc24.furnitureSales += amt;
          } else if (aksesorisSet.has(dept)) {
            acc24.aksesorisSales += amt;
          } else {
            acc24.otherSales += amt;
          }
          if (isWeekend) {
            weDaySet2024.add(day);
            weSales2024 += amt;
          } else {
            wdDaySet2024.add(day);
            wdSales2024 += amt;
          }
          if (rec) {
            acc24.receipts.add(rec);
            allReceipts2024.add(rec);
          }
        }
      }
    }

    // --- Block 2: Payment Type (colPayment +0=Date DD/MM/YYYY, +1=Receipt, +3=PAY BY, +5=AMOUNT) ---
    if (r >= 1 && row.length >= colPayment + 6) {
      const payDateStr = (row[colPayment] || '').trim();
      const payRec = (row[colPayment + 1] || '').trim();
      const payByRaw = (row[colPayment + 3] || '').trim();
      if (payDateStr) {
        const pm = payDateStr.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
        if (pm) {
          const day = parseInt(pm[1], 10);
          const month = parseInt(pm[2], 10);
          const year = parseInt(pm[3], 10);
          if (day >= 1 && day <= 31 && month >= 1 && month <= 12) {
            const wIdx = getWeekIndex(day);
            if (payRec) {
              let prEntry = payReceiptsByDay.get(day);
              if (!prEntry) {
                const dow = new Date(year, month - 1, day).getDay();
                prEntry = { dow, isWeekend: dow === 0 || dow === 6, receipts: new Set<string>() };
                payReceiptsByDay.set(day, prEntry);
              }
              prEntry.receipts.add(payRec);
            }
            if (payByRaw) {
              const upper = payByRaw.toUpperCase().replace(/\s+/g, ' ').trim();
              const isDanaKini = upper.includes('DANA KINI') || upper.includes('DANAKINI');
              const isRR = isRuparupaPayBy(payByRaw);
              if (isDanaKini || isRR) {
                const payAmt = parsePaymentTypeAmount(row[colPayment + 5]);
                if (isDanaKini) {
                  finAcc[wIdx].danaKiniTransactions += 1;
                  finAcc[wIdx].danaKiniAmount += payAmt;
                } else if (isRR) {
                  finAcc[wIdx].ruparupaTransactions += 1;
                  finAcc[wIdx].ruparupaAmount += payAmt;
                }
              }
            }
          }
        }
      }
    }

    // --- Block 3: Traffic Hour / Week (colTraffic +0=Week label or Hour, +1=Trx, +2=Amount) ---
    if (row.length >= colTraffic + 1) {
      const cTr = (row[colTraffic] || '').trim();
      const wm = cTr.match(/^WEEK\s*(\d)$/i);
      if (wm) {
        currentTrafficWeek = parseInt(wm[1], 10);
      } else if (currentTrafficWeek >= 1 && currentTrafficWeek <= 5 && /^\d{1,2}$/.test(cTr)) {
        const hour = parseInt(cTr, 10);
        const trx = Math.round(parseUsOrIdNumber(row[colTraffic + 1]));
        const amt = parseUsOrIdNumber(row[colTraffic + 2]);
        if (hour >= 0 && hour <= 23) {
          if (!trafficHourByWeek.has(hour)) {
            trafficHourByWeek.set(hour, new Map());
          }
          trafficHourByWeek.get(hour)!.set(currentTrafficWeek, { transactions: trx, amount: amt });
          wkAcc[currentTrafficWeek - 1].trafficTransactions += trx;
          wkAcc[currentTrafficWeek - 1].trafficAmount += amt;
        }
      }
    }
  }

  // If Block 1 (new ERP layout) has no receipt column, merge exact daily/weekly receipts from Payment Type
  if (allReceipts.size === 0 && payReceiptsByDay.size > 0) {
    for (const [day, pr] of payReceiptsByDay.entries()) {
      const wIdx = getWeekIndex(day);
      const acc = wkAcc[wIdx];
      let dayEntry = dailyMap.get(day);
      if (!dayEntry) {
        dayEntry = {
          day,
          dow: pr.dow,
          week: wIdx + 1,
          isWeekend: pr.isWeekend,
          salesAmount: 0,
          receipts: new Set<string>(),
        };
        dailyMap.set(day, dayEntry);
      }
      for (const rec of pr.receipts) {
        acc.receipts.add(rec);
        allReceipts.add(rec);
        dayEntry.receipts.add(rec);
        if (pr.isWeekend) {
          acc.weReceipts.add(rec);
          allWeReceipts.add(rec);
        } else {
          acc.wdReceipts.add(rec);
          allWdReceipts.add(rec);
        }
      }
    }
  }

  const totalSales = wkAcc.reduce((s, w) => s + w.salesAmount, 0);
  const totalTransactions = allReceipts.size;
  const totalTrafficTransactions = wkAcc.reduce((s, w) => s + w.trafficTransactions, 0);
  const totalTrafficAmount = wkAcc.reduce((s, w) => s + w.trafficAmount, 0);
  const hasData = totalSales > 0 || totalTrafficTransactions > 0;

  const weekdaysDays = Math.max(1, wdDaySet.size);
  const weekendDays = Math.max(1, weDaySet.size);
  const weekdaysTransactions = allWdReceipts.size;
  const weekendTransactions = allWeReceipts.size;
  const weekdaysAvgDailySales = wdSalesTotal / weekdaysDays;
  const weekendAvgDailySales = weSalesTotal / weekendDays;
  const weekdaysAvgDailyTrx = weekdaysTransactions / weekdaysDays;
  const weekendAvgDailyTrx = weekendTransactions / weekendDays;

  // Weekly Sales series
  const weeklySales: TrenDesemberWeekSales[] = wkAcc.map((w, idx) => {
    const prev = idx > 0 ? wkAcc[idx - 1] : null;
    const wowGrowthPct =
      prev && prev.salesAmount > 0 ? ((w.salesAmount - prev.salesAmount) / prev.salesAmount) * 100 : null;
    return {
      week: w.week,
      label: w.label,
      rangeLabel: w.rangeLabel,
      daysCount: w.daysCount,
      salesAmount: Math.round(w.salesAmount),
      dailyAvgSales: Math.round(w.salesAmount / w.daysCount),
      sharePct: totalSales > 0 ? (w.salesAmount / totalSales) * 100 : 0,
      transactions: w.receipts.size,
      wowGrowthPct,
      trafficAmount: Math.round(w.trafficAmount),
      trafficTransactions: w.trafficTransactions,
      weekdaysTransactions: w.wdReceipts.size,
      weekendTransactions: w.weReceipts.size,
      weekdaysSales: Math.round(w.weekdaysSales),
      weekendSales: Math.round(w.weekendSales),
      weekdaysDays: w.wdDaySet.size,
      weekendDays: w.weDaySet.size,
    };
  });

  const totalDaysCount = Math.max(1, weekdaysDays + weekendDays);
  const dailyTargetSales = targetSales2025 > 0 ? targetSales2025 / totalDaysCount : 0;

  const dailySales: TrenDesemberDailySales[] = Array.from(dailyMap.values())
    .sort((a, b) => a.day - b.day)
    .map((d) => {
      const amt = Math.round(d.salesAmount);
      const targetPct = targetSales2025 > 0 ? (amt / targetSales2025) * 100 : undefined;
      return {
        day: d.day,
        dateLabel: `${String(d.day).padStart(2, '0')} Des`,
        dayName: DAY_NAMES_ID[d.dow] || '',
        week: d.week,
        isWeekend: d.isWeekend,
        salesAmount: amt,
        transactions: d.receipts.size,
        targetPct,
      };
    });

  // Hourly series (total + per week + Weekdays vs Weekend split weighted by each week's exact WD/WE receipt share)
  const weekWdShares = wkAcc.map((w) => {
    const tot = w.wdReceipts.size + w.weReceipts.size;
    if (tot <= 0) return w.week === 5 ? 1 : 5 / 7;
    return w.wdReceipts.size / tot;
  });

  const sortedHours = Array.from(trafficHourByWeek.keys()).sort((a, b) => a - b);
  const hourly: TrenDesemberHourlyRow[] = sortedHours.map((hour) => {
    const wkMap = trafficHourByWeek.get(hour)!;
    let totalTrx = 0;
    let totalAmt = 0;
    let wdTrxFloat = 0;
    let weTrxFloat = 0;
    const byWeek: Record<number, { transactions: number; amount: number }> = {};

    for (let w = 1; w <= 5; w++) {
      const entry = wkMap.get(w) || { transactions: 0, amount: 0 };
      byWeek[w] = { transactions: entry.transactions, amount: Math.round(entry.amount) };
      totalTrx += entry.transactions;
      totalAmt += entry.amount;
      const wdShare = weekWdShares[w - 1];
      wdTrxFloat += entry.transactions * wdShare;
      weTrxFloat += entry.transactions * (1 - wdShare);
    }

    const wdTrx = Math.round(wdTrxFloat);
    const weTrx = Math.max(0, totalTrx - wdTrx);

    return {
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      totalTransactions: totalTrx,
      totalAmount: Math.round(totalAmt),
      weekdaysTransactions: wdTrx,
      weekendTransactions: weTrx,
      weekdaysAvgPerDay: Number((wdTrxFloat / weekdaysDays).toFixed(2)),
      weekendAvgPerDay: Number((weTrxFloat / weekendDays).toFixed(2)),
      byWeek,
    };
  });

  // Peak Week & Peak Hours
  const peakWeekObj = weeklySales.reduce(
    (best, cur) => (cur.salesAmount > best.salesAmount ? cur : best),
    weeklySales[0]
  );

  const peakHourOverallObj = hourly.reduce(
    (best, cur) => (cur.totalTransactions > best.totalTransactions ? cur : best),
    hourly[0] || { hour: 19, label: '19:00', totalTransactions: 0, totalAmount: 0 }
  );

  const peakHourWdObj = hourly.reduce(
    (best, cur) => (cur.weekdaysAvgPerDay > best.weekdaysAvgPerDay ? cur : best),
    hourly[0] || { hour: 17, label: '17:00', weekdaysTransactions: 0, weekdaysAvgPerDay: 0 }
  );

  const peakHourWeObj = hourly.reduce(
    (best, cur) => (cur.weekendAvgPerDay > best.weekendAvgPerDay ? cur : best),
    hourly[0] || { hour: 19, label: '19:00', weekendTransactions: 0, weekendAvgPerDay: 0 }
  );

  const goldenWindowTrx = hourly
    .filter((h) => h.hour >= 14 && h.hour <= 21)
    .reduce((s, h) => s + h.totalTransactions, 0);
  const goldenWindowSharePct =
    totalTrafficTransactions > 0 ? (goldenWindowTrx / totalTrafficTransactions) * 100 : 0;

  // Weekly Contribution & Dept Growth (Furniture vs Aksesoris)
  const weeklyContribution: TrenDesemberWeekContribution[] = wkAcc.map((w, idx) => {
    const prev = idx > 0 ? wkAcc[idx - 1] : null;
    const faTotal = w.furnitureSales + w.aksesorisSales;
    return {
      week: w.week,
      label: w.label,
      rangeLabel: w.rangeLabel,
      daysCount: w.daysCount,
      totalSales: Math.round(w.salesAmount),
      furnitureSales: Math.round(w.furnitureSales),
      aksesorisSales: Math.round(w.aksesorisSales),
      otherSales: Math.round(w.otherSales),
      furniturePct: w.salesAmount > 0 ? (w.furnitureSales / w.salesAmount) * 100 : 0,
      aksesorisPct: w.salesAmount > 0 ? (w.aksesorisSales / w.salesAmount) * 100 : 0,
      otherPct: w.salesAmount > 0 ? (w.otherSales / w.salesAmount) * 100 : 0,
      furnitureShareFaPct: faTotal > 0 ? (w.furnitureSales / faTotal) * 100 : 0,
      aksesorisShareFaPct: faTotal > 0 ? (w.aksesorisSales / faTotal) * 100 : 0,
      furnitureWowPct:
        prev && prev.furnitureSales > 0
          ? ((w.furnitureSales - prev.furnitureSales) / prev.furnitureSales) * 100
          : null,
      aksesorisWowPct:
        prev && prev.aksesorisSales > 0
          ? ((w.aksesorisSales - prev.aksesorisSales) / prev.aksesorisSales) * 100
          : null,
      furnitureDailyAvg: Math.round(w.furnitureSales / w.daysCount),
      aksesorisDailyAvg: Math.round(w.aksesorisSales / w.daysCount),
    };
  });

  const decFurn = wkAcc.reduce((s, w) => s + w.furnitureSales, 0);
  const decAks = wkAcc.reduce((s, w) => s + w.aksesorisSales, 0);
  const decOther = wkAcc.reduce((s, w) => s + w.otherSales, 0);
  const decFa = decFurn + decAks;

  const decemberContribution = {
    totalSales: Math.round(totalSales),
    furnitureSales: Math.round(decFurn),
    aksesorisSales: Math.round(decAks),
    otherSales: Math.round(decOther),
    furniturePct: totalSales > 0 ? (decFurn / totalSales) * 100 : 0,
    aksesorisPct: totalSales > 0 ? (decAks / totalSales) * 100 : 0,
    otherPct: totalSales > 0 ? (decOther / totalSales) * 100 : 0,
    furnitureShareFaPct: decFa > 0 ? (decFurn / decFa) * 100 : 0,
    aksesorisShareFaPct: decFa > 0 ? (decAks / decFa) * 100 : 0,
  };

  // Weekly Financing (Dana Kini & Rupa-Rupa)
  const weeklyFinancing: TrenDesemberWeekFinancing[] = finAcc.map((f, idx) => {
    const prev = idx > 0 ? finAcc[idx - 1] : null;
    const dkWow =
      prev && prev.danaKiniTransactions > 0
        ? ((f.danaKiniTransactions - prev.danaKiniTransactions) / prev.danaKiniTransactions) * 100
        : null;
    const rrWow =
      prev && prev.ruparupaTransactions > 0
        ? ((f.ruparupaTransactions - prev.ruparupaTransactions) / prev.ruparupaTransactions) * 100
        : null;
    return {
      week: f.week,
      label: f.label,
      rangeLabel: f.rangeLabel,
      daysCount: f.daysCount,
      danaKiniTransactions: f.danaKiniTransactions,
      danaKiniAmount: Math.round(f.danaKiniAmount),
      danaKiniWowTrxPct: dkWow,
      ruparupaTransactions: f.ruparupaTransactions,
      ruparupaAmount: Math.round(f.ruparupaAmount),
      ruparupaWowTrxPct: rrWow,
      totalTransactions: f.danaKiniTransactions + f.ruparupaTransactions,
      totalAmount: Math.round(f.danaKiniAmount + f.ruparupaAmount),
    };
  });

  const dkTotalTrx = weeklyFinancing.reduce((s, f) => s + f.danaKiniTransactions, 0);
  const dkTotalAmt = weeklyFinancing.reduce((s, f) => s + f.danaKiniAmount, 0);
  const rrTotalTrx = weeklyFinancing.reduce((s, f) => s + f.ruparupaTransactions, 0);
  const rrTotalAmt = weeklyFinancing.reduce((s, f) => s + f.ruparupaAmount, 0);
  const peakDkWeek = weeklyFinancing.reduce(
    (best, cur) =>
      cur.danaKiniTransactions > best.danaKiniTransactions ||
      (cur.danaKiniTransactions === best.danaKiniTransactions && cur.danaKiniAmount > best.danaKiniAmount)
        ? cur
        : best,
    weeklyFinancing[0]
  );
  const peakRrWeek = weeklyFinancing.reduce(
    (best, cur) =>
      cur.ruparupaTransactions > best.ruparupaTransactions ||
      (cur.ruparupaTransactions === best.ruparupaTransactions && cur.ruparupaAmount > best.ruparupaAmount)
        ? cur
        : best,
    weeklyFinancing[0]
  );

  // Compute best daily run-rate week & W4 growth
  const w4Sales = weeklySales[3];
  const w5Sales = weeklySales[4];
  const w4Contrib = weeklyContribution[3];
  const w3Sales = weeklySales[2];
  const weVsWdMultiplier =
    weekdaysAvgDailyTrx > 0 ? weekendAvgDailyTrx / weekdaysAvgDailyTrx : 1;

  // Build 5 Executive Card Summaries
  const cardSummaries: TrenDesemberCardSummary[] = [
    {
      id: 'pergerakan_sales',
      title: '1. Pergerakan Sales Mingguan',
      headline: `Total ${fmtRp(totalSales)} · Puncak ${peakWeekObj.label} (${fmtRp(peakWeekObj.salesAmount)})`,
      summary: `Sales bergerak dari ${fmtRp(weeklySales[0].salesAmount)} (W1) ke ${fmtRp(weeklySales[2].salesAmount)} (W3), lalu meningkat ${w4Sales?.wowGrowthPct !== null ? fmtSigned(w4Sales.wowGrowthPct) : ''} pada ${peakWeekObj.label} (${peakWeekObj.rangeLabel}) menyumbang ${fmtPct(peakWeekObj.sharePct)} sales bulan. W5 (3 hari) menjaga laju harian tinggi ${fmtRp(w5Sales.dailyAvgSales)}/hari.`,
    },
    {
      id: 'per_hour',
      title: '2. Per Hour (Weekdays vs Weekend)',
      headline: `Peak Jam ${peakHourOverallObj.label} (${peakHourOverallObj.totalTransactions} trx) · Weekend ${weVsWdMultiplier.toFixed(1).replace('.', ',')}× lebih padat`,
      summary: `Rata-rata Weekend mencapai ${weekendAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hari (${fmtRp(weekendAvgDailySales)}/hari) dibanding Weekdays ${weekdaysAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hari. Golden window 14:00–21:00 menyerap ${fmtPct(goldenWindowSharePct)} dari ${totalTrafficTransactions.toLocaleString('id-ID')} total transaksi.`,
    },
    {
      id: 'kontribusi',
      title: '3. Kontribusi Furniture & Aksesoris',
      headline: `Desember: Furniture ${fmtPct(decemberContribution.furniturePct)} · Aksesoris ${fmtPct(decemberContribution.aksesorisPct)}`,
      summary: `Sepanjang Desember 2025, Furniture mendominasi ${fmtRp(decemberContribution.furnitureSales)} (${fmtPct(decemberContribution.furnitureShareFaPct)} dari F+A) dengan porsi naik hingga ${fmtPct(weeklyContribution[4].furniturePct)} di W5. Aksesoris (${fmtRp(decemberContribution.aksesorisSales)}) berkontribusi tertinggi di W1 (${fmtPct(weeklyContribution[0].aksesorisPct)}) & W3 (${fmtPct(weeklyContribution[2].aksesorisPct)}).`,
    },
    {
      id: 'departemen',
      title: '4. Peningkatan Sales Departemen',
      headline: `W4 Peningkatan Tertinggi: Furn ${w4Contrib?.furnitureWowPct !== null ? fmtSigned(w4Contrib.furnitureWowPct) : ''} · Aks ${w4Contrib?.aksesorisWowPct !== null ? fmtSigned(w4Contrib.aksesorisWowPct) : ''}`,
      summary: `Furniture naik dari ${fmtRp(weeklyContribution[0].furnitureSales)} (W1) ke puncak ${fmtRp(w4Contrib.furnitureSales)} (W4) dengan run-rate W5 mencapai ${fmtRp(weeklyContribution[4].furnitureDailyAvg)}/hari. Aksesoris tumbuh dari W1 (${fmtRp(weeklyContribution[0].aksesorisSales)}) hingga puncak W4 (${fmtRp(w4Contrib.aksesorisSales)}).`,
    },
    {
      id: 'financing',
      title: '5. Financing (Dana Kini & Rupa-Rupa)',
      headline: `Dana Kini ${dkTotalTrx} trx (${fmtRp(dkTotalAmt)}) · Rupa-Rupa ${rrTotalTrx} trx (${fmtRp(rrTotalAmt)})`,
      summary: `Dana Kini baru akselerasi di paruh kedua bulan (W3–W4 masing-masing 6 trx, puncak value W3 ${fmtRp(weeklyFinancing[2].danaKiniAmount)}). Rupa-Rupa konsisten tinggi 41–45 trx/minggu di W1–W4 dengan puncak value W2 (${fmtRp(weeklyFinancing[1].ruparupaAmount)}) dan run-rate tertinggi W5 (7,7 trx/hari).`,
    },
  ];

  // Actionable Insights & Action Plan for December 2026
  const w3TrendNote =
    w3Sales.wowGrowthPct !== null && w3Sales.wowGrowthPct < 0
      ? `sementara W3 (${fmtRp(w3Sales.salesAmount)}) sempat menurun ${fmtSigned(w3Sales.wowGrowthPct)}`
      : `dengan akselerasi bertahap dari W1 (${fmtRp(weeklySales[0].salesAmount)}) hingga W3 (${fmtRp(w3Sales.salesAmount)}, ${w3Sales.wowGrowthPct !== null ? fmtSigned(w3Sales.wowGrowthPct) : ''})`;

  const december2026Insights: string[] = [
    `Pola Peningkatan Nataru di W4 (${peakWeekObj.rangeLabel}): ${peakWeekObj.label} menyumbang ${fmtPct(peakWeekObj.sharePct)} total sales (${fmtRp(peakWeekObj.salesAmount)}), ${w3TrendNote}. Perkuat promo pre-Christmas di W3 dan stok puncak W4 pada Desember 2026.`,
    `Dominasi Jam Emas & Weekend: Traffic Weekend ${weVsWdMultiplier.toFixed(1).replace('.', ',')}× lebih tinggi per hari (${weekendAvgDailyTrx.toFixed(1).replace('.', ',')} vs ${weekdaysAvgDailyTrx.toFixed(1).replace('.', ',')} trx/hari), dengan ${fmtPct(goldenWindowSharePct)} transaksi di jam 14:00–21:00 (puncak jam ${peakHourOverallObj.label}).`,
    `Komposisi Furniture vs Aksesoris: Furniture menyumbang ${fmtPct(decemberContribution.furniturePct)} sales dan meningkat ${w4Contrib?.furnitureWowPct !== null ? fmtSigned(w4Contrib.furnitureWowPct) : ''} di W4, sementara Aksesoris ${weeklyContribution[2].aksesorisPct > w4Contrib.aksesorisPct ? `turun dari ${fmtPct(weeklyContribution[2].aksesorisPct)} (W3) ke ${fmtPct(w4Contrib.aksesorisPct)} (W4)` : `di ${fmtPct(w4Contrib.aksesorisPct)} pada W4`} — peluang cross-selling di W4.`,
    `Peluang Besar Financing Awal Bulan: Dana Kini hanya mencatat ${weeklyFinancing[0].danaKiniTransactions + weeklyFinancing[1].danaKiniTransactions} transaksi di W1–W2 sebelum naik ke ${weeklyFinancing[2].danaKiniTransactions + weeklyFinancing[3].danaKiniTransactions} transaksi di W3–W4. Aktivasi penawaran cicilan sejak W1 berpotensi menggandakan Dana Kini.`,
  ];

  const december2026Actions: string[] = [
    `Kunci Stok & Promo Bertahap Sejak W1–W3 Des 2026: Pastikan ketersediaan stok hero Furniture (Living, Bedroom, Mattress, Comm & Office) sebelum 15 Des, luncurkan promo "Early Christmas & Gifting" di W1–W3, dan siapkan pengiriman ekstra di W4–W5.`,
    `Optimalkan Jadwal Shift SMT pada Jam 14:00–21:00 & Full Team di Weekend: Terapkan split-shift mulai pukul 13:30–21:30 terutama Jumat–Minggu dan pekan W4, serta jadwalkan briefing & replenishing di jam low-traffic (10:00–12:00).`,
    `Wajibkan Bundling Kamus Kategori (Furniture + Aksesoris) di W4–W5: Setiap pembelian Furniture ≥Rp5 Jt di pekan puncak W4–W5 diarahkan bundling dengan Textile Bedding, Home Decor, atau Home Kitchen/Organizer agar Aksesoris di atas 20%.`,
    `Akselerasi Dana Kini Sejak Minggu Pertama & Ekspansi Rupa-Rupa: Targetkan Dana Kini minimal 4–6 trx sejak W1–W2 (script wajib cicilan untuk transaksi ≥Rp3 Jt) dan dorong E-Voucher Rupa-Rupa untuk SKU kosong di toko sepanjang Desember 2026.`,
  ];

  // Build YoY Desember 2025 vs 2024 Comparison
  const total2024 = wkAcc2024.reduce((s, w) => s + w.salesAmount, 0);
  const furn2024 = wkAcc2024.reduce((s, w) => s + w.furnitureSales, 0);
  const aks2024 = wkAcc2024.reduce((s, w) => s + w.aksesorisSales, 0);
  const other2024 = wkAcc2024.reduce((s, w) => s + w.otherSales, 0);
  const trx2024 = allReceipts2024.size;
  const hasYoyData = total2024 > 0;

  const calcYoy = (cur: number, prev: number): number =>
    prev > 0 ? ((cur - prev) / prev) * 100 : cur > 0 ? 100 : 0;

  const diffTotal = totalSales - total2024;
  const yoyTotalPct = calcYoy(totalSales, total2024);
  const avgBasket2024 = trx2024 > 0 ? total2024 / trx2024 : 0;
  const avgBasket2025 = totalTransactions > 0 ? totalSales / totalTransactions : 0;

  const furn2025 = decemberContribution.furnitureSales;
  const aks2025 = decemberContribution.aksesorisSales;
  const other2025 = decemberContribution.otherSales;

  const furnDiff = furn2025 - furn2024;
  const aksDiff = aks2025 - aks2024;
  const otherDiff = other2025 - other2024;

  const yoyWeekly: TrenDesemberYoyWeekRow[] = wkAcc.map((w25, idx) => {
    const w24 = wkAcc2024[idx];
    const s24 = Math.round(w24.salesAmount);
    const s25 = Math.round(w25.salesAmount);
    const f24 = Math.round(w24.furnitureSales);
    const f25 = Math.round(w25.furnitureSales);
    const a24 = Math.round(w24.aksesorisSales);
    const a25 = Math.round(w25.aksesorisSales);
    return {
      week: w25.week,
      label: w25.label,
      rangeLabel: w25.rangeLabel,
      sales2024: s24,
      sales2025: s25,
      diffAmount: s25 - s24,
      yoyPct: calcYoy(s25, s24),
      transactions2024: w24.receipts.size,
      transactions2025: w25.receipts.size,
      furniture2024: f24,
      furniture2025: f25,
      furnitureYoyPct: calcYoy(f25, f24),
      aksesoris2024: a24,
      aksesoris2025: a25,
      aksesorisYoyPct: calcYoy(a25, a24),
    };
  });

  const allDeptCodes = new Set<string>([...deptSales2024.keys(), ...deptSales2025.keys()]);
  const deptYoyAll: TrenDesemberYoyDeptRow[] = Array.from(allDeptCodes)
    .filter((code) => furnitureSet.has(code) || aksesorisSet.has(code) || deptNameMap.has(code))
    .map((code) => {
      const v24 = Math.round(deptSales2024.get(code) || 0);
      const v25 = Math.round(deptSales2025.get(code) || 0);
      const category: 'FURNITURE' | 'AKSESORIS' | 'OTHER' = furnitureSet.has(code)
        ? 'FURNITURE'
        : aksesorisSet.has(code)
          ? 'AKSESORIS'
          : 'OTHER';
      return {
        deptCode: code,
        deptName: deptNameMap.get(code) || code,
        category,
        sales2024: v24,
        sales2025: v25,
        diffAmount: v25 - v24,
        yoyPct: v24 > 0 ? ((v25 - v24) / v24) * 100 : null,
      };
    });

  const topGrowingDepts = deptYoyAll
    .filter((d) => d.diffAmount > 0 && (d.category === 'FURNITURE' || d.category === 'AKSESORIS'))
    .sort((a, b) => b.diffAmount - a.diffAmount)
    .slice(0, 8);

  const decliningDepts = deptYoyAll
    .filter((d) => d.diffAmount < 0 && (d.category === 'FURNITURE' || d.category === 'AKSESORIS'))
    .sort((a, b) => a.diffAmount - b.diffAmount)
    .slice(0, 5);

  const fastestYoyWeek =
    yoyWeekly.reduce((best, cur) => (cur.yoyPct > best.yoyPct ? cur : best), yoyWeekly[0]) ||
    yoyWeekly[0];
  const slowestYoyWeek =
    yoyWeekly.reduce((best, cur) => (cur.yoyPct < best.yoyPct ? cur : best), yoyWeekly[0]) ||
    yoyWeekly[0];
  const largestRpWeek =
    yoyWeekly.reduce(
      (best, cur) => (cur.diffAmount > best.diffAmount ? cur : best),
      yoyWeekly[0]
    ) || yoyWeekly[0];
  const furnGrowthShare = diffTotal > 0 ? (furnDiff / diffTotal) * 100 : 0;
  const aksGrowthShare = diffTotal > 0 ? (aksDiff / diffTotal) * 100 : 0;
  const topFurnDept = topGrowingDepts.find((d) => d.category === 'FURNITURE');
  const topAksDept = topGrowingDepts.find((d) => d.category === 'AKSESORIS');
  const worstDecline = decliningDepts[0];

  const yoyComparison: TrenDesemberYoyComparison = {
    hasData: hasYoyData,
    total2024: Math.round(total2024),
    total2025: Math.round(totalSales),
    diffAmount: Math.round(diffTotal),
    yoyPct: yoyTotalPct,
    transactions2024: trx2024,
    transactions2025: totalTransactions,
    transactionsYoyPct: calcYoy(totalTransactions, trx2024),
    avgBasket2024: Math.round(avgBasket2024),
    avgBasket2025: Math.round(avgBasket2025),
    avgBasketYoyPct: calcYoy(avgBasket2025, avgBasket2024),
    weekdaysSales2024: Math.round(wdSales2024),
    weekendSales2024: Math.round(weSales2024),
    weekdaysDays2024: wdDaySet2024.size,
    weekendDays2024: weDaySet2024.size,
    furniture: {
      sales2024: Math.round(furn2024),
      sales2025: Math.round(furn2025),
      diffAmount: Math.round(furnDiff),
      yoyPct: calcYoy(furn2025, furn2024),
      share2024Pct: total2024 > 0 ? (furn2024 / total2024) * 100 : 0,
      share2025Pct: decemberContribution.furniturePct,
      growthContributionPct: furnGrowthShare,
    },
    aksesoris: {
      sales2024: Math.round(aks2024),
      sales2025: Math.round(aks2025),
      diffAmount: Math.round(aksDiff),
      yoyPct: calcYoy(aks2025, aks2024),
      share2024Pct: total2024 > 0 ? (aks2024 / total2024) * 100 : 0,
      share2025Pct: decemberContribution.aksesorisPct,
      growthContributionPct: aksGrowthShare,
    },
    other: {
      sales2024: Math.round(other2024),
      sales2025: Math.round(other2025),
      diffAmount: Math.round(otherDiff),
      yoyPct: calcYoy(other2025, other2024),
      share2024Pct: total2024 > 0 ? (other2024 / total2024) * 100 : 0,
      share2025Pct: decemberContribution.otherPct,
      growthContributionPct: diffTotal > 0 ? (otherDiff / diffTotal) * 100 : 0,
    },
    weekly: yoyWeekly,
    topGrowingDepts,
    decliningDepts,
    conclusions: hasYoyData
      ? [
          `Pertumbuhan Positif ${yoyWeekly.filter((w) => w.diffAmount >= 0).length} dari 5 Minggu (${fmtSigned(yoyTotalPct)}): Sales naik ${fmtRp(diffTotal)} dari ${fmtRp(total2024)} (Des 24) menjadi ${fmtRp(totalSales)} (Des 25)${trx2024 > 0 ? `, didukung ${totalTransactions.toLocaleString('id-ID')} receipt (${fmtSigned(calcYoy(totalTransactions, trx2024))})` : `, dengan ${totalTransactions.toLocaleString('id-ID')} receipt (basket ${fmtRp(avgBasket2025)}/receipt)`}.`,
          `Keduanya Meningkat, Furniture Mendominasi: Furniture tumbuh ${fmtSigned(calcYoy(furn2025, furn2024))} (+${fmtRp(furnDiff)}) menyumbang ${fmtPct(furnGrowthShare)} tambahan sales, sementara Aksesoris tumbuh ${fmtSigned(calcYoy(aks2025, aks2024))} (${aksDiff >= 0 ? '+' : ''}${fmtRp(aksDiff)}).`,
          `Pergerakan Mingguan: Peningkatan tertinggi di ${fastestYoyWeek.label} (${fmtSigned(fastestYoyWeek.yoyPct)}) ${fastestYoyWeek.week === largestRpWeek.week ? `dengan tambahan value terbesar (+${fmtRp(largestRpWeek.diffAmount)})` : `dan tambahan value terbesar di ${largestRpWeek.label} (+${fmtRp(largestRpWeek.diffAmount)})`}, sedangkan ${slowestYoyWeek.label} ${slowestYoyWeek.yoyPct >= 0 ? `tumbuh paling tipis (${fmtSigned(slowestYoyWeek.yoyPct)})` : `mengalami penurunan (${fmtSigned(slowestYoyWeek.yoyPct)})`}.`,
          `Kontribusi Utama Departemen: ${topFurnDept ? `${topFurnDept.deptCode} ${topFurnDept.deptName} (+${fmtRp(topFurnDept.diffAmount)})` : 'Furniture'} dan ${topGrowingDepts[1] ? `${topGrowingDepts[1].deptCode} ${topGrowingDepts[1].deptName} (+${fmtRp(topGrowingDepts[1].diffAmount)})` : 'Office Seating'} memimpin Furniture, sedangkan ${topAksDept ? `${topAksDept.deptCode} ${topAksDept.deptName} (+${fmtRp(topAksDept.diffAmount)})` : 'Aksesoris'} memimpin Aksesoris.`,
        ]
      : [],
    insights: hasYoyData
      ? [
          `Celah Momentum di ${slowestYoyWeek.label} (${slowestYoyWeek.rangeLabel}): Pertumbuhan paling tipis terjadi di ${slowestYoyWeek.label} (${fmtSigned(slowestYoyWeek.yoyPct)}), dengan Furniture ${fmtSigned(slowestYoyWeek.furnitureYoyPct)} & Aksesoris ${fmtSigned(slowestYoyWeek.aksesorisYoyPct)}. Perkuat promo & stok hero di ${slowestYoyWeek.label}.`,
          `Replikasi Keberhasilan B2B & Core Furniture: Peningkatan ${topGrowingDepts
            .filter((d) => d.category === 'FURNITURE')
            .slice(0, 3)
            .map((d) => `${d.deptCode} ${d.deptName} (${d.yoyPct !== null ? fmtSigned(d.yoyPct) : '+' + fmtRp(d.diffAmount)})`)
            .join(', ')} menunjukkan kuatnya permintaan proyek & upgrade ruang—kunci stok sejak November.`,
          `Dongkrak Cross-Selling Aksesoris saat Peak Furniture: Meski Aksesoris tumbuh ${fmtSigned(calcYoy(aks2025, aks2024))}, porsinya bergerak dari ${fmtPct(total2024 > 0 ? (aks2024 / total2024) * 100 : 0)} ke ${fmtPct(decemberContribution.aksesorisPct)}. Pasangkan bundling ${topAksDept ? `${topAksDept.deptCode} ${topAksDept.deptName}` : 'Textile Bedding'} & Home Kitchen pada transaksi Furniture W4–W5.`,
          `Fokus Pemulihan Departemen: ${
            decliningDepts.length > 0
              ? decliningDepts
                  .slice(0, 3)
                  .map((d) => `${d.deptCode} ${d.deptName} (${fmtRp(d.diffAmount)})`)
                  .join(', ')
              : worstDecline
                ? `${worstDecline.deptCode} ${worstDecline.deptName} (${fmtRp(worstDecline.diffAmount)})`
                : 'Departemen minor'
          } perlu refresh display, ketersediaan SKU fast-moving, dan paket promo bundling di Desember 2026.`,
        ]
      : [],
  };

  return {
    periodLabel,
    hasData,
    totalSales: Math.round(totalSales),
    targetSales: targetSales2025 > 0 ? Math.round(targetSales2025) : undefined,
    dailyTargetSales: dailyTargetSales > 0 ? Math.round(dailyTargetSales) : undefined,
    targetSales2024: targetSales2024 > 0 ? Math.round(targetSales2024) : undefined,
    totalTransactions,
    totalTrafficTransactions,
    totalTrafficAmount: Math.round(totalTrafficAmount),
    weekdaysDays,
    weekendDays,
    weekdaysSales: Math.round(wdSalesTotal),
    weekendSales: Math.round(weSalesTotal),
    weekdaysTransactions,
    weekendTransactions,
    weekdaysAvgDailySales: Math.round(weekdaysAvgDailySales),
    weekendAvgDailySales: Math.round(weekendAvgDailySales),
    weekdaysAvgDailyTrx: Number(weekdaysAvgDailyTrx.toFixed(1)),
    weekendAvgDailyTrx: Number(weekendAvgDailyTrx.toFixed(1)),
    peakWeek: {
      week: peakWeekObj.week,
      label: peakWeekObj.label,
      rangeLabel: peakWeekObj.rangeLabel,
      salesAmount: peakWeekObj.salesAmount,
      sharePct: peakWeekObj.sharePct,
    },
    peakHourOverall: {
      hour: peakHourOverallObj.hour,
      label: peakHourOverallObj.label,
      transactions: peakHourOverallObj.totalTransactions,
      amount: peakHourOverallObj.totalAmount,
    },
    peakHourWeekdays: {
      hour: peakHourWdObj.hour,
      label: peakHourWdObj.label,
      transactions: peakHourWdObj.weekdaysTransactions,
      avgPerDay: peakHourWdObj.weekdaysAvgPerDay,
    },
    peakHourWeekend: {
      hour: peakHourWeObj.hour,
      label: peakHourWeObj.label,
      transactions: peakHourWeObj.weekendTransactions,
      avgPerDay: peakHourWeObj.weekendAvgPerDay,
    },
    goldenWindowSharePct,
    weeklySales,
    dailySales,
    hourly,
    weeklyContribution,
    decemberContribution,
    weeklyFinancing,
    financingTotals: {
      danaKiniTransactions: dkTotalTrx,
      danaKiniAmount: Math.round(dkTotalAmt),
      ruparupaTransactions: rrTotalTrx,
      ruparupaAmount: Math.round(rrTotalAmt),
      peakDanaKiniWeek: peakDkWeek.label,
      peakRuparupaWeek: peakRrWeek.label,
    },
    yoyComparison,
    cardSummaries,
    december2026Insights,
    december2026Actions,
  };
}

function parseDecimalSqm(val: unknown): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const s = String(val || '').trim().replace(/\s+/g, '');
  if (!s) return 0;
  // Format with both dot and comma: infer decimal by last separator
  if (s.includes('.') && s.includes(',')) {
    const lastDot = s.lastIndexOf('.');
    const lastComma = s.lastIndexOf(',');
    if (lastComma > lastDot) {
      return Number(s.replace(/\./g, '').replace(',', '.')) || 0;
    }
    return Number(s.replace(/,/g, '')) || 0;
  }
  if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length === 2 && parts[1].length <= 2) {
      return Number(s.replace(',', '.')) || 0;
    }
    return Number(s.replace(/,/g, '')) || 0;
  }
  return Number(s) || 0;
}

function parseMigrasiAndCluster2025vs2026(
  migrasiRows: string[][],
  sales2025Rows: string[][],
  targetCsvRows: string[][],
  targets: DepartmentTarget[],
  storeRow: DepartmentTarget | null
): Cluster2025vs2026Payload {
  const fmtRp = (v: number): string => {
    const abs = Math.abs(v);
    const sign = v < 0 ? '-' : '';
    if (abs >= 1_000_000_000) return `${sign}Rp${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
    if (abs >= 1_000_000) return `${sign}Rp${(abs / 1_000_000).toFixed(2).replace('.', ',')} Jt`;
    if (abs >= 1_000) return `${sign}Rp${Math.round(abs / 1_000).toLocaleString('id-ID')} Rb`;
    return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
  };
  const fmtPct = (v: number): string => `${v.toFixed(1).replace('.', ',')}%`;

  // 1. Parse MIGRASI DAN LUASAN (supports column offset B..H or A..G)
  let storeSqm2025 = 6825.37;
  let storeSqm2026 = storeRow?.areaSqm || 2801.18;

  interface MigGroupAcc {
    groupKey: string;
    deptName: string;
    categories: Set<string>;
    oldCodes: Map<string, { name: string; sqm: number }>;
    newCodes: string[];
    newSqm: number;
  }
  const groups = new Map<string, MigGroupAcc>();
  const newDeptSqmMap = new Map<string, number>();
  const newDeptCatMap = new Map<string, string>();

  // Detect header row & column offset
  let startCol = 1;
  let dataStartRow = 2;
  for (let r = 0; r < Math.min(6, migrasiRows.length); r++) {
    const row = migrasiRows[r] || [];
    const idxSeb = row.findIndex((c) => (c || '').trim().toUpperCase() === 'SEBELUM');
    if (idxSeb >= 0) {
      startCol = idxSeb;
      dataStartRow = r + 1;
      break;
    }
  }

  let inStoreSqmSection = false;
  for (let r = dataStartRow; r < migrasiRows.length; r++) {
    const row = migrasiRows[r] || [];
    const c0 = (row[startCol] || '').trim().toUpperCase();
    const c1 = (row[startCol + 1] || '').trim();
    const c2 = parseDecimalSqm(row[startCol + 2]);
    const c3 = (row[startCol + 3] || '').trim().toUpperCase();
    const c4 = (row[startCol + 4] || '').trim();
    const c5 = parseDecimalSqm(row[startCol + 5]);
    const c6 = (row[startCol + 6] || '').trim().toUpperCase();

    if (c0.includes('LUASAN STORE')) {
      inStoreSqmSection = true;
      continue;
    }
    if (inStoreSqmSection) {
      const sqmVal = parseDecimalSqm(row[startCol + 1]) || c2;
      if (c0.includes('2025') && sqmVal > 0) storeSqm2025 = sqmVal;
      else if (c0.includes('2026') && sqmVal > 0) storeSqm2026 = sqmVal;
      continue;
    }

    if (!c0 || !c3) continue;

    // Record exact 2026 SQM & Category per new code (do not overwrite non-zero SQM with 0)
    if (c5 > 0 && !newDeptSqmMap.has(c3)) {
      newDeptSqmMap.set(c3, c5);
    }
    if (c6 === 'FURNITURE' || c6 === 'AKSESORIS') {
      newDeptCatMap.set(c3, c6);
    }

    // Group one-to-many L -> DA/DB/DC/DD under 'DA-DD' (KELS) and many-to-one under newCode
    const groupKey = c0 === 'L' ? 'DA-DD' : c3;
    let g = groups.get(groupKey);
    if (!g) {
      g = {
        groupKey,
        deptName: c0 === 'L' ? 'KELS (DA–DD)' : c4 || DEPT_NAMES[c3] || c3,
        categories: new Set<string>(),
        oldCodes: new Map<string, { name: string; sqm: number }>(),
        newCodes: [],
        newSqm: 0,
      };
      groups.set(groupKey, g);
    }
    if (!g.oldCodes.has(c0)) {
      g.oldCodes.set(c0, { name: c1 || c0, sqm: c2 });
    }
    if (!g.newCodes.includes(c3)) {
      g.newCodes.push(c3);
    }
    if (c5 > 0 && g.newSqm === 0) {
      g.newSqm = c5;
    }
    if (c6 === 'FURNITURE' || c6 === 'AKSESORIS') {
      g.categories.add(c6);
    }
  }

  // 2. Apply updated SQM (2025 & 2026), oldCodeLabel, oldDeptName & Category from MIGRASI DAN LUASAN onto TARGET 2026 rows & Store total!
  const oldConceptByNewCode = new Map<
    string,
    { oldCodeLabel: string; oldDeptName: string; sqm2025: number; sqm2026: number }
  >();
  for (const g of groups.values()) {
    const oldCodesArr = Array.from(g.oldCodes.keys());
    const oldNamesArr = Array.from(g.oldCodes.values()).map((x) => x.name);
    let sqm25 = 0;
    for (const info of g.oldCodes.values()) {
      sqm25 += info.sqm;
    }
    for (const nc of g.newCodes) {
      oldConceptByNewCode.set(nc, {
        oldCodeLabel: oldCodesArr.join('+'),
        oldDeptName: oldNamesArr.join(' & '),
        sqm2025: Number(sqm25.toFixed(2)),
        sqm2026: Number(g.newSqm.toFixed(2)),
      });
    }
  }

  for (const t of targets) {
    const updatedSqm = newDeptSqmMap.get(t.deptCode);
    if (updatedSqm && updatedSqm > 0) {
      t.areaSqm = updatedSqm;
    }
    const concept25 =
      oldConceptByNewCode.get(t.deptCode) || DEPT_CONCEPT_2025_DEFAULT[t.deptCode];
    if (concept25) {
      t.oldCodeLabel = concept25.oldCodeLabel;
      t.oldDeptName = concept25.oldDeptName;
      if (t.deptCode === 'DA' || (t.areaSqm > 0 && concept25.sqm2025 > 0)) {
        t.areaSqm2025 = concept25.sqm2025;
      }
    }
    const updatedCat = newDeptCatMap.get(t.deptCode);
    if (updatedCat) {
      t.category = updatedCat;
    }
  }
  if (storeRow) {
    if (storeSqm2026 > 0) storeRow.areaSqm = storeSqm2026;
    if (storeSqm2025 > 0) storeRow.areaSqm2025 = storeSqm2025;
  }

  // 3. Parse 2025 MINUS DES (Januari - November 2025 Nett, excludes Dept X) — both YTD and per month
  const MONTH_FULL_NAMES: Record<number, string> = {
    1: 'Januari',
    2: 'Februari',
    3: 'Maret',
    4: 'April',
    5: 'Mei',
    6: 'Juni',
    7: 'Juli',
    8: 'Agustus',
    9: 'September',
    10: 'Oktober',
    11: 'November',
    12: 'Desember',
  };
  const MONTH_SHORT_NAMES: Record<number, string> = {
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
  const monthPatterns: Array<{ m: number; re: RegExp }> = [
    { m: 1, re: /^JAN/i },
    { m: 2, re: /^FEB/i },
    { m: 3, re: /^MAR/i },
    { m: 4, re: /^APR/i },
    { m: 5, re: /^(MEI|MAY)/i },
    { m: 6, re: /^JUN/i },
    { m: 7, re: /^JUL/i },
    { m: 8, re: /^(AGU|AUG)/i },
    { m: 9, re: /^SEP/i },
    { m: 10, re: /^(OKT|OCT)/i },
    { m: 11, re: /^NOV/i },
    { m: 12, re: /^(DES|DEC)/i },
  ];
  const parseMonthNum = (raw: string): number => {
    const txt = (raw || '').trim();
    for (const mp of monthPatterns) {
      if (mp.re.test(txt)) return mp.m;
    }
    return 0;
  };

  const sales2025ByOldCode = new Map<string, number>();
  const sales2025ByMonthOldCode = new Map<number, Map<string, number>>();
  const storeSales2025ByMonth = new Map<number, number>();
  const months2025Set = new Set<number>();
  let totalStoreSales2025 = 0;

  // Also detect right-side Jan–Mar 2026 table in sheet 2025 MINUS DES (Cols I–O: BULAN TAHUN, CODE, NAMA DEPARTEMEN, ARTICLE, DESCRIPTION, QTY, VALUE NETT)
  const s25Header = sales2025Rows[0] || [];
  let rightBulanCol = -1;
  let rightCodeCol = -1;
  let rightValCol = -1;
  for (let c = 7; c < s25Header.length; c++) {
    const h = (s25Header[c] || '').trim().toUpperCase();
    if (!h) continue;
    if (rightBulanCol < 0 && h.includes('BULAN')) rightBulanCol = c;
    else if (rightCodeCol < 0 && (h === 'CODE' || h === 'KODE')) rightCodeCol = c;
    else if (rightValCol < 0 && (h.includes('VALUE') || h.includes('NETT'))) rightValCol = c;
  }
  if (rightBulanCol < 0 && s25Header.length >= 15) {
    rightBulanCol = 8;
    rightCodeCol = 9;
    rightValCol = 14;
  }

  const sales2026JanMarByMonthOldCode = new Map<number, Map<string, number>>();
  const storeSales2026JanMarByMonth = new Map<number, number>();

  for (let r = 1; r < sales2025Rows.length; r++) {
    const row = sales2025Rows[r];
    if (!row) continue;

    // Left table (Cols A..G): 2025 Jan–Nov Nett
    if (row.length >= 7) {
      const bulanRaw = (row[0] || '').trim();
      const mNum = parseMonthNum(bulanRaw);
      const code = (row[1] || '').trim().toUpperCase();
      if (code && code !== 'X' && code !== 'CODE') {
        const val = parseUsOrIdNumber(row[6]);
        if (mNum >= 1 && mNum <= 12) {
          months2025Set.add(mNum);
          let mMap = sales2025ByMonthOldCode.get(mNum);
          if (!mMap) {
            mMap = new Map<string, number>();
            sales2025ByMonthOldCode.set(mNum, mMap);
          }
          mMap.set(code, (mMap.get(code) || 0) + val);
          storeSales2025ByMonth.set(mNum, (storeSales2025ByMonth.get(mNum) || 0) + val);
        }
        sales2025ByOldCode.set(code, (sales2025ByOldCode.get(code) || 0) + val);
        totalStoreSales2025 += val;
      }
    }

    // Right table (Cols I..O): 2026 Jan–Mar Nett in Konsep 2025 codes
    if (rightBulanCol >= 0 && rightCodeCol >= 0 && rightValCol >= 0 && row.length > rightValCol) {
      const bulan26Raw = (row[rightBulanCol] || '').trim();
      const mNum26 = parseMonthNum(bulan26Raw);
      const code26 = (row[rightCodeCol] || '').trim().toUpperCase();
      if (mNum26 >= 1 && mNum26 <= 3 && code26 && code26 !== 'X' && code26 !== 'CODE') {
        const val26 = parseUsOrIdNumber(row[rightValCol]);
        let mMap26 = sales2026JanMarByMonthOldCode.get(mNum26);
        if (!mMap26) {
          mMap26 = new Map<string, number>();
          sales2026JanMarByMonthOldCode.set(mNum26, mMap26);
        }
        mMap26.set(code26, (mMap26.get(code26) || 0) + val26);
        storeSales2026JanMarByMonth.set(mNum26, (storeSales2026JanMarByMonth.get(mNum26) || 0) + val26);
      }
    }
  }

  // 3b. Parse Target Departemen 2025 block inside TARGET 2026 CSV (monthly Jan..Des + YTD)
  const target2025JanNovByOldCode = new Map<string, number>();
  const target2025ByMonthOldCode = new Map<number, Map<string, number>>();
  const storeTarget2025ByMonth = new Map<number, number>();
  let totalStoreTarget2025JanNov = 0;

  let t25HeaderRowIdx = -1;
  for (let r = 0; r < targetCsvRows.length; r++) {
    const row = targetCsvRows[r] || [];
    if (row.some((cell) => /TARGET\s+DEPARTEMEN\s+2025/i.test(cell || ''))) {
      for (let hr = r + 1; hr <= Math.min(r + 3, targetCsvRows.length - 1); hr++) {
        const hRow = targetCsvRows[hr] || [];
        if (hRow.some((cell) => /^(DEPARTMENT|DEPT)$/i.test((cell || '').trim()))) {
          t25HeaderRowIdx = hr;
          break;
        }
      }
      break;
    }
  }

  // Determine 2026 YTD months count from TARGET 2026 (dynamically updates when new months have netSales > 0)
  const activeMonthsWithSales2026 = storeRow
    ? Object.entries(storeRow.monthly)
        .filter(([, m]) => (m.netSales || 0) > 0)
        .map(([k]) => Number(k))
    : [];
  const activeMonthsAny2026 = storeRow
    ? Object.entries(storeRow.monthly)
        .filter(([, m]) => (m.netSales || 0) > 0 || (m.target || 0) > 0)
        .map(([k]) => Number(k))
    : [];
  const detectedMaxMonth2026 =
    activeMonthsWithSales2026.length > 0
      ? Math.max(...activeMonthsWithSales2026)
      : activeMonthsAny2026.length || months2025Set.size || 11;
  const monthsCount = Math.max(1, Math.min(12, detectedMaxMonth2026));
  const ytdRangeShort =
    monthsCount <= 1 ? 'Jan' : `Jan–${MONTH_SHORT_NAMES[monthsCount] || `B${monthsCount}`}`;

  const maxMonth2025 =
    months2025Set.size > 0
      ? Math.max(...Array.from(months2025Set))
      : monthsCount;
  const ytdRangeShort2025 =
    maxMonth2025 <= 1 ? 'Jan' : `Jan–${MONTH_SHORT_NAMES[maxMonth2025] || `B${maxMonth2025}`}`;

  if (t25HeaderRowIdx >= 0) {
    const hRow = targetCsvRows[t25HeaderRowIdx] || [];
    const codeCol = hRow.findIndex((cell) => /^(DEPARTMENT|DEPT)$/i.test((cell || '').trim()));
    const monthColMap = new Map<number, number>();
    hRow.forEach((cell, cIdx) => {
      const mNum = parseMonthNum(cell || '');
      if (mNum >= 1 && mNum <= 12 && !monthColMap.has(mNum)) {
        monthColMap.set(mNum, cIdx);
      }
    });

    const effectiveCodeCol = codeCol >= 0 ? codeCol : 2;
    for (let r = t25HeaderRowIdx + 1; r < targetCsvRows.length; r++) {
      const row = targetCsvRows[r] || [];
      const code = (row[effectiveCodeCol] || '').trim().toUpperCase();
      if (!code || code === 'TOTAL' || code === 'STORE') continue;
      let sumJanNov = 0;
      for (let m = 1; m <= monthsCount; m++) {
        const mc = monthColMap.get(m);
        if (mc !== undefined) {
          const mv = parseUsOrIdNumber(row[mc]);
          if (months2025Set.size === 0 || months2025Set.has(m)) {
            sumJanNov += mv;
          }
          let mMap = target2025ByMonthOldCode.get(m);
          if (!mMap) {
            mMap = new Map<string, number>();
            target2025ByMonthOldCode.set(m, mMap);
          }
          mMap.set(code, (mMap.get(code) || 0) + mv);
          storeTarget2025ByMonth.set(m, (storeTarget2025ByMonth.get(m) || 0) + mv);
        }
      }
      target2025JanNovByOldCode.set(code, sumJanNov);
      totalStoreTarget2025JanNov += sumJanNov;
    }
  }

  // Index 2026 Net Sales & Target per new department code
  const targetByNewCode = new Map<string, DepartmentTarget>();
  for (const t of targets) {
    targetByNewCode.set(t.deptCode, t);
  }

  // 3c. Override Jan–Mar 2026 Net Sales on TARGET 2026 rows & Store total using sheet 2025 MINUS DES (Cols I–O)
  // Targets remain strictly from TARGET 2026; Apr–Des 2026 Net Sales remain strictly from TARGET 2026.
  if (sales2026JanMarByMonthOldCode.size > 0) {
    const distributeAcrossCodes = (m: number, totalVal: number, codes: string[]) => {
      const present = codes
        .map((c) => targetByNewCode.get(c))
        .filter((x): x is DepartmentTarget => Boolean(x));
      if (present.length === 0) return;
      if (present.length === 1) {
        if (!present[0].monthly[m]) present[0].monthly[m] = { netSales: 0, target: 0 };
        present[0].monthly[m].netSales = Math.round(totalVal);
        return;
      }
      const origSum = present.reduce((s, t) => s + Math.max(0, t.monthly[m]?.netSales || 0), 0);
      let remaining = Math.round(totalVal);
      present.forEach((t, idx) => {
        if (!t.monthly[m]) t.monthly[m] = { netSales: 0, target: 0 };
        if (idx === present.length - 1) {
          t.monthly[m].netSales = remaining;
        } else if (origSum > 0) {
          const share = Math.round((Math.max(0, t.monthly[m].netSales || 0) / origSum) * totalVal);
          t.monthly[m].netSales = share;
          remaining -= share;
        } else {
          const share = idx === 0 ? remaining : 0;
          t.monthly[m].netSales = share;
          remaining -= share;
        }
      });
    };

    for (const m of [1, 2, 3]) {
      const mMap26 = sales2026JanMarByMonthOldCode.get(m);
      if (!mMap26 || mMap26.size === 0) continue;

      for (const g of groups.values()) {
        let gVal = 0;
        for (const oc of g.oldCodes.keys()) {
          gVal += mMap26.get(oc) || 0;
        }
        distributeAcrossCodes(m, gVal, g.newCodes);
      }

      // Non-migrated codes (AJ Service, AL Special Transaction, AS Fashion -> FA+FB)
      if (mMap26.has('AJ')) distributeAcrossCodes(m, mMap26.get('AJ') || 0, ['AJ']);
      if (mMap26.has('AL')) distributeAcrossCodes(m, mMap26.get('AL') || 0, ['AL']);
      if (mMap26.has('AS')) distributeAcrossCodes(m, mMap26.get('AS') || 0, ['FA', 'FB']);

      const stVal26 = storeSales2026JanMarByMonth.get(m);
      if (storeRow && typeof stVal26 === 'number' && stVal26 > 0) {
        if (!storeRow.monthly[m]) storeRow.monthly[m] = { netSales: 0, target: 0 };
        storeRow.monthly[m].netSales = Math.round(stVal26);
      }
    }

    // Recalculate YTD Net Sales across months 1..monthsCount so YTD is 100% consistent
    for (const t of targets) {
      let sumYtd = 0;
      for (let m = 1; m <= monthsCount; m++) {
        sumYtd += t.monthly[m]?.netSales || 0;
      }
      t.ytdNetSales = Math.round(sumYtd);
    }
    if (storeRow) {
      let sumStoreYtd = 0;
      for (let m = 1; m <= monthsCount; m++) {
        sumStoreYtd += storeRow.monthly[m]?.netSales || 0;
      }
      storeRow.ytdNetSales = Math.round(sumStoreYtd);
    }
  }

  // 4. Build migrated department comparison & 4-cluster assignment (2025 Ach% vs 2026 Ach%, benchmark >= 100%)
  const CLUSTER_ORDER: Record<Cluster2025vs2026Code, number> = {
    HIJAU: 1,
    BIRU: 2,
    KUNING: 3,
    MERAH: 4,
  };
  const CLUSTER_LABELS: Record<Cluster2025vs2026Code, string> = {
    HIJAU: 'GOOD-GOOD',
    BIRU: 'GOOD-POOR',
    KUNING: 'POOR-GOOD',
    MERAH: 'POOR-POOR',
  };

  const deptRows: Cluster2025vs2026DeptRow[] = [];
  for (const g of groups.values()) {
    const oldCodesArr = Array.from(g.oldCodes.keys());
    const oldNamesArr = Array.from(g.oldCodes.values()).map((x) => x.name);
    let sales2025 = 0;
    let target2025 = 0;
    let sqm2025 = 0;
    for (const [oc, info] of g.oldCodes.entries()) {
      sales2025 += sales2025ByOldCode.get(oc) || 0;
      target2025 += target2025JanNovByOldCode.get(oc) || 0;
      sqm2025 += info.sqm;
    }

    let sales2026 = 0;
    let target2026 = 0;
    for (let m = 1; m <= monthsCount; m++) {
      const mMap26 = m <= 3 ? sales2026JanMarByMonthOldCode.get(m) : undefined;
      if (mMap26 && mMap26.size > 0) {
        for (const oc of g.oldCodes.keys()) {
          sales2026 += mMap26.get(oc) || 0;
        }
      } else {
        for (const nc of g.newCodes) {
          sales2026 += targetByNewCode.get(nc)?.monthly[m]?.netSales || 0;
        }
      }
      for (const nc of g.newCodes) {
        target2026 += targetByNewCode.get(nc)?.monthly[m]?.target || 0;
      }
    }

    const sqm2026 = g.newSqm;
    const sqmDiff = Number((sqm26Round(sqm2026) - sqm26Round(sqm2025)).toFixed(2));
    const sqmChangePct = sqm2025 > 0 ? ((sqm2026 - sqm2025) / sqm2025) * 100 : 0;
    const ach2025Pct = target2025 > 0 ? (sales2025 / target2025) * 100 : 0;
    const ach2026Pct = target2026 > 0 ? (sales2026 / target2026) * 100 : 0;

    const status2025: 'GOOD' | 'POOR' = ach2025Pct >= 100 ? 'GOOD' : 'POOR';
    const status2026: 'GOOD' | 'POOR' = ach2026Pct >= 100 ? 'GOOD' : 'POOR';
    const cluster: Cluster2025vs2026Code =
      status2025 === 'GOOD' && status2026 === 'GOOD'
        ? 'HIJAU'
        : status2025 === 'GOOD' && status2026 === 'POOR'
          ? 'BIRU'
          : status2025 === 'POOR' && status2026 === 'GOOD'
            ? 'KUNING'
            : 'MERAH';

    const catStr =
      g.categories.size === 1
        ? Array.from(g.categories)[0]
        : g.categories.size > 1
          ? 'FURN & AKS'
          : 'FURNITURE';

    deptRows.push({
      groupKey: g.groupKey,
      oldCodes: oldCodesArr,
      oldNames: oldNamesArr,
      newCodes: g.newCodes,
      deptName: g.deptName,
      migrationLabel: `${oldCodesArr.join('+')} → ${g.groupKey}`,
      category: catStr,
      sqm2025: Number(sqm2025.toFixed(2)),
      sqm2026: Number(sqm2026.toFixed(2)),
      sqmDiff,
      sqmChangePct,
      sales2025: Math.round(sales2025),
      target2025: Math.round(target2025),
      ach2025Pct,
      sales2026: Math.round(sales2026),
      target2026: Math.round(target2026),
      ach2026Pct,
      status2025,
      status2026,
      cluster,
      clusterLabel: CLUSTER_LABELS[cluster],
    });
  }

  function sqm26Round(v: number): number {
    return Number((v || 0).toFixed(2));
  }

  // Sort by Cluster priority (GOOD-GOOD -> GOOD-POOR -> POOR-GOOD -> POOR-POOR), then by 2026 Ach% desc, then 2025 Ach% desc
  deptRows.sort(
    (a, b) =>
      CLUSTER_ORDER[a.cluster] - CLUSTER_ORDER[b.cluster] ||
      b.ach2026Pct - a.ach2026Pct ||
      b.ach2025Pct - a.ach2025Pct
  );

  // Store-level totals (Jan-Nov 2025 vs Jan-Nov 2026)
  const storeSales2025 = Math.round(totalStoreSales2025);
  const storeTarget2025 = Math.round(totalStoreTarget2025JanNov);
  const storeAch2025Pct = storeTarget2025 > 0 ? (storeSales2025 / storeTarget2025) * 100 : 0;
  const storeSales2026 = Math.round(
    storeRow?.ytdNetSales || targets.reduce((s, t) => s + (t.ytdNetSales || 0), 0)
  );
  const storeTarget2026 = Math.round(
    storeRow?.ytdTarget || targets.reduce((s, t) => s + (t.ytdTarget || 0), 0)
  );
  const storeAch2026Pct = storeTarget2026 > 0 ? (storeSales2026 / storeTarget2026) * 100 : 0;
  const storeSqmDiff = Number((storeSqm2026 - storeSqm2025).toFixed(2));
  const storeSqmChangePct = storeSqm2025 > 0 ? ((storeSqm2026 - storeSqm2025) / storeSqm2025) * 100 : 0;
  const storeCluster: Cluster2025vs2026Code =
    storeAch2025Pct >= 100 && storeAch2026Pct >= 100
      ? 'HIJAU'
      : storeAch2025Pct >= 100
        ? 'BIRU'
        : storeAch2026Pct >= 100
          ? 'KUNING'
          : 'MERAH';

  const clusterDefs: Array<{
    code: Cluster2025vs2026Code;
    order: number;
    label: string;
    criteria: string;
  }> = [
    {
      code: 'HIJAU',
      order: 1,
      label: 'GOOD-GOOD',
      criteria: '2025 ≥ 100% & 2026 ≥ 100%',
    },
    {
      code: 'BIRU',
      order: 2,
      label: 'GOOD-POOR',
      criteria: '2025 ≥ 100% & 2026 < 100%',
    },
    {
      code: 'KUNING',
      order: 3,
      label: 'POOR-GOOD',
      criteria: '2025 < 100% & 2026 ≥ 100%',
    },
    {
      code: 'MERAH',
      order: 4,
      label: 'POOR-POOR',
      criteria: '2025 < 100% & 2026 < 100%',
    },
  ];

  const clusters: Cluster2025vs2026Summary[] = clusterDefs.map((cd) => {
    const matched = deptRows.filter((d) => d.cluster === cd.code);
    return {
      ...cd,
      count: matched.length,
      deptCodes: matched.map((d) => d.groupKey),
      totalSales2025: matched.reduce((s, d) => s + d.sales2025, 0),
      totalSales2026: matched.reduce((s, d) => s + d.sales2026, 0),
    };
  });

  const ggList = deptRows.filter((d) => d.cluster === 'HIJAU');
  const gpList = deptRows.filter((d) => d.cluster === 'BIRU');
  const pgList = deptRows.filter((d) => d.cluster === 'KUNING');
  const ppList = deptRows.filter((d) => d.cluster === 'MERAH');
  const closestTo100In2026 = [...deptRows].sort((a, b) => b.ach2026Pct - a.ach2026Pct).slice(0, 3);
  const sharpestDropGp = [...gpList].sort((a, b) => (a.ach2026Pct - a.ach2025Pct) - (b.ach2026Pct - b.ach2025Pct)).slice(0, 2);
  const expandedAreaDepts = deptRows.filter((d) => d.sqmDiff > 0);
  const lowestPp = [...ppList].sort((a, b) => a.ach2026Pct - b.ach2026Pct).slice(0, 3);

  const hasData = deptRows.length > 0 && storeSales2025 > 0;

  const insights: string[] = hasData
    ? [
        `Pergeseran Pencapaian Store: Pada ${ytdRangeShort2025} 2025 store mencapai ${fmtPct(storeAch2025Pct)} (${fmtRp(storeSales2025)} vs target ${fmtRp(storeTarget2025)}), sedangkan ${ytdRangeShort} 2026 berada di ${fmtPct(storeAch2026Pct)} (${fmtRp(storeSales2026)} vs target ${fmtRp(storeTarget2026)}) dengan konsep 2025 di Jan–Mar (${storeSqm2025.toLocaleString('id-ID')} m²) dan konsep 2026 mulai April (${storeSqm2026.toLocaleString('id-ID')} m², ${fmtPct(storeSqmChangePct)}).`,
        `Cluster GOOD–POOR (${gpList.length} Dept): ${gpList.length > 0 ? `${gpList.map((d) => d.deptName).slice(0, 4).join(', ')}${gpList.length > 4 ? `, dan ${gpList.length - 4} dept lainnya` : ''} sebelumnya achieve di 2025 namun tertahan di 2026` : 'Nihil'}${sharpestDropGp.length > 0 ? `, penurunan terdalam di ${sharpestDropGp.map((d) => `${d.deptName} (${fmtPct(d.ach2025Pct)} → ${fmtPct(d.ach2026Pct)})`).join(' & ')}` : ''}.`,
        `Cluster POOR–POOR (${ppList.length} Dept) & Kandidat Terdekat 100%: Belum ada dept di GOOD–GOOD (${ggList.length}) maupun POOR–GOOD (${pgList.length}), namun ${closestTo100In2026.map((d) => `${d.deptName} (${fmtPct(d.ach2026Pct)})`).join(', ')} paling dekat menembus 100% di 2026.`,
        `Dampak Perubahan Luasan (Mulai April 2026): Sebanyak ${deptRows.filter((d) => d.sqmDiff < 0).length} dari ${deptRows.length} departemen mengalami pengurangan luasan (terbesar BQ Office Seating -86,5% & BA Sofa & Chair -67,1%), sementara hanya ${expandedAreaDepts.map((d) => `${d.deptName} (+${fmtPct(d.sqmChangePct)})`).join(' & ') || 'nihil'} yang bertambah luas.`,
      ]
    : [];

  const reviews: string[] = hasData
    ? [
        `Dorong Kandidat Terdekat Tembus 100% (${closestTo100In2026.map((d) => d.deptName).join(', ')}): Fokuskan promo penutup, ketersediaan stok hero, dan cross-selling agar segera naik ke cluster GOOD–GOOD / POOR–GOOD.`,
        `Pulihkan Eks-Achiever GOOD–POOR (${gpList.slice(0, 4).map((d) => d.deptName).join(', ')}): Kompensasi pengurangan luasan display dengan katalog digital/Rupa-Rupa, akselerasi proyek B2B (Commercial & Office), serta refresh hero display.`,
        `Evaluasi Prioritas POOR–POOR Terendah (${lowestPp.map((d) => d.deptName).join(', ')}): Lakukan kurasi ulang assortment, pangkas stok slow-moving/deadstock, dan perkuat paket bundling bersama Furniture utama.`,
        `Optimalkan Departemen dengan Tambahan Luasan (${expandedAreaDepts.map((d) => d.deptName).join(', ') || '-'}): Maksimalkan ruang ekstra yang sudah diberikan dengan penataan display unggulan dan edukasi produk SMT agar pencapaian segera ≥ 100%.`,
      ]
    : [];

  // 5. Build period snapshots (YTD, Jan–Mar Konsep 2025, Apr–Nov Konsep 2026, + Months 1..monthsCount)
  // Rules:
  // - Months 1..3 (Jan–Mar 2026) still use Konsep 2025 (old dept codes/names and 2025 SQM = LUASAN SEBELUM / Store 6.825,37 m²)
  // - Months 4..12 (Apr–Des 2026) use Konsep 2026 (new dept codes/names and 2026 SQM = LUASAN SESUDAH / Store 2.801,18 m²)
  // - YTD (1..monthsCount) computes 2026 monthly SQM productivity per month using that month's active concept SQM, then averages across monthsCount
  const classifyCluster = (a25: number, a26: number): Cluster2025vs2026Code =>
    a25 >= 100 && a26 >= 100
      ? 'HIJAU'
      : a25 >= 100
        ? 'BIRU'
        : a26 >= 100
          ? 'KUNING'
          : 'MERAH';

  const buildPeriodSnapshot = (
    key: string,
    label: string,
    shortLabel: string,
    monthsList: number[]
  ): Cluster2025vs2026PeriodSnapshot => {
    const divisor = Math.max(1, monthsList.length);
    const isAllPreMigration2026 = monthsList.every((m) => m >= 1 && m <= 3);

    const pDepts: Cluster2025vs2026PeriodDeptRow[] = [];
    for (const g of groups.values()) {
      const oldCodesArr = Array.from(g.oldCodes.keys());
      const oldNamesArr = Array.from(g.oldCodes.values()).map((x) => x.name);
      let s25 = 0;
      let t25 = 0;
      let sqm25 = 0;
      for (const [oc, info] of g.oldCodes.entries()) {
        sqm25 += info.sqm;
        for (const m of monthsList) {
          s25 += sales2025ByMonthOldCode.get(m)?.get(oc) || 0;
          if (key !== 'YTD' || months2025Set.size === 0 || months2025Set.has(m)) {
            t25 += target2025ByMonthOldCode.get(m)?.get(oc) || 0;
          }
        }
      }

      let s26 = 0;
      let t26 = 0;
      let sumMonthlyProd26 = 0;
      for (const m of monthsList) {
        let mSales26 = 0;
        let mTarget26 = 0;
        const mMap26 = m <= 3 ? sales2026JanMarByMonthOldCode.get(m) : undefined;
        if (mMap26 && mMap26.size > 0) {
          for (const oc of g.oldCodes.keys()) {
            mSales26 += mMap26.get(oc) || 0;
          }
          for (const nc of g.newCodes) {
            mTarget26 += targetByNewCode.get(nc)?.monthly[m]?.target || 0;
          }
        } else {
          for (const nc of g.newCodes) {
            const t = targetByNewCode.get(nc);
            if (!t) continue;
            mSales26 += t.monthly[m]?.netSales || 0;
            mTarget26 += t.monthly[m]?.target || 0;
          }
        }
        s26 += mSales26;
        t26 += mTarget26;
        // Jan–Mar 2026 uses Konsep 2025 SQM (sqm25); Apr–Des 2026 uses Konsep 2026 SQM (g.newSqm)
        const mSqm26 = m <= 3 ? sqm25 : g.newSqm;
        if (mSqm26 > 0) {
          sumMonthlyProd26 += mSales26 / mSqm26;
        }
      }

      const displaySqm26 = isAllPreMigration2026 ? sqm25 : g.newSqm;
      const sqmD = Number((displaySqm26 - sqm25).toFixed(2));
      const sqmChg = sqm25 > 0 ? ((displaySqm26 - sqm25) / sqm25) * 100 : 0;
      const a25 = t25 > 0 ? (s25 / t25) * 100 : 0;
      const a26 = t26 > 0 ? (s26 / t26) * 100 : 0;
      const prod25 = sqm25 > 0 ? s25 / divisor / sqm25 : 0;
      const prod26 = sumMonthlyProd26 / divisor;
      const prodChg = prod25 > 0 ? ((prod26 - prod25) / prod25) * 100 : 0;
      const cl = classifyCluster(a25, a26);
      const catStr =
        g.categories.size === 1
          ? Array.from(g.categories)[0]
          : g.categories.size > 1
            ? 'FURN & AKS'
            : 'FURNITURE';

      const displayGroupKey = isAllPreMigration2026
        ? `${oldCodesArr.join('+')} (${g.groupKey})`
        : g.groupKey;
      const displayDeptName = isAllPreMigration2026
        ? oldNamesArr.join(' & ')
        : g.deptName;

      pDepts.push({
        groupKey: displayGroupKey,
        deptName: displayDeptName,
        migrationLabel: `${oldCodesArr.join('+')} → ${g.groupKey}`,
        category: catStr,
        sqm2025: Number(sqm25.toFixed(2)),
        sqm2026: Number(displaySqm26.toFixed(2)),
        sqmDiff: sqmD,
        sqmChangePct: sqmChg,
        sales2025: Math.round(s25),
        target2025: Math.round(t25),
        ach2025Pct: a25,
        prodSqm2025: Math.round(prod25),
        sales2026: Math.round(s26),
        target2026: Math.round(t26),
        ach2026Pct: a26,
        prodSqm2026: Math.round(prod26),
        prodSqmChangePct: prodChg,
        cluster: cl,
        clusterLabel: CLUSTER_LABELS[cl],
      });
    }

    pDepts.sort((a, b) => b.ach2026Pct - a.ach2026Pct || b.ach2025Pct - a.ach2025Pct);

    let rawStS25 = 0;
    let rawStT25 = 0;
    let rawStS26 = 0;
    let rawStT26 = 0;
    let sumStoreMonthlyProd26 = 0;

    for (const m of monthsList) {
      rawStS25 += storeSales2025ByMonth.get(m) || 0;
      if (key !== 'YTD' || months2025Set.size === 0 || months2025Set.has(m)) {
        rawStT25 += storeTarget2025ByMonth.get(m) || 0;
      }
      const mStoreSales26FromSheet25 = m <= 3 ? storeSales2026JanMarByMonth.get(m) : undefined;
      const mStoreSales26 =
        typeof mStoreSales26FromSheet25 === 'number' && mStoreSales26FromSheet25 > 0
          ? mStoreSales26FromSheet25
          : storeRow?.monthly[m]?.netSales ||
            targets.reduce((s, t) => s + (t.monthly[m]?.netSales || 0), 0);
      const mStoreTarget26 =
        storeRow?.monthly[m]?.target ||
        targets.reduce((s, t) => s + (t.monthly[m]?.target || 0), 0);
      rawStS26 += mStoreSales26;
      rawStT26 += mStoreTarget26;

      const mStoreSqm26 = m <= 3 ? storeSqm2025 : storeSqm2026;
      if (mStoreSqm26 > 0) {
        sumStoreMonthlyProd26 += mStoreSales26 / mStoreSqm26;
      }
    }

    const stS25 = Math.round(rawStS25);
    const stT25 = Math.round(rawStT25);
    const stA25 = stT25 > 0 ? (stS25 / stT25) * 100 : 0;

    const stS26 = Math.round(rawStS26);
    const stT26 = Math.round(rawStT26);
    const stA26 = stT26 > 0 ? (stS26 / stT26) * 100 : 0;

    const displayStoreSqm26 = isAllPreMigration2026 ? storeSqm2025 : storeSqm2026;
    const displayStoreSqmDiff = Number((displayStoreSqm26 - storeSqm2025).toFixed(2));
    const displayStoreSqmChg =
      storeSqm2025 > 0 ? ((displayStoreSqm26 - storeSqm2025) / storeSqm2025) * 100 : 0;

    const stProd25 = storeSqm2025 > 0 ? Math.round(stS25 / divisor / storeSqm2025) : 0;
    const stProd26 = Math.round(sumStoreMonthlyProd26 / divisor);
    const stProdChg = stProd25 > 0 ? ((stProd26 - stProd25) / stProd25) * 100 : 0;
    const stCl = classifyCluster(stA25, stA26);

    return {
      key,
      label,
      shortLabel,
      monthsDivisor: divisor,
      storeSqm2025: Number(storeSqm2025.toFixed(2)),
      storeSqm2026: Number(displayStoreSqm26.toFixed(2)),
      storeSqmDiff: displayStoreSqmDiff,
      storeSqmChangePct: displayStoreSqmChg,
      storeSales2025: stS25,
      storeTarget2025: stT25,
      storeAch2025Pct: stA25,
      storeProdSqm2025: stProd25,
      storeSales2026: stS26,
      storeTarget2026: stT26,
      storeAch2026Pct: stA26,
      storeProdSqm2026: stProd26,
      storeProdSqmChangePct: stProdChg,
      storeCluster: stCl,
      storeClusterLabel: CLUSTER_LABELS[stCl],
      departments: pDepts,
    };
  };

  const periods: Cluster2025vs2026PeriodSnapshot[] = [];
  if (hasData) {
    const allYtdMonths = Array.from({ length: monthsCount }, (_, idx) => idx + 1);
    periods.push(buildPeriodSnapshot('YTD', `YTD (${ytdRangeShort})`, 'YTD', allYtdMonths));
    if (monthsCount >= 3) {
      periods.push(
        buildPeriodSnapshot('JAN_MAR', 'Jan–Mar (Konsep 2025)', 'Jan–Mar', [1, 2, 3])
      );
    }
    if (monthsCount >= 4) {
      const aprMonths = Array.from({ length: monthsCount - 3 }, (_, idx) => idx + 4);
      const endShort = MONTH_SHORT_NAMES[monthsCount] || `B${monthsCount}`;
      periods.push(
        buildPeriodSnapshot(
          'APR_YTD',
          `Apr–${endShort} (Konsep 2026)`,
          `Apr–${endShort}`,
          aprMonths
        )
      );
    }
    for (let m = 1; m <= monthsCount; m++) {
      periods.push(
        buildPeriodSnapshot(
          String(m),
          MONTH_FULL_NAMES[m] || `Bulan ${m}`,
          MONTH_SHORT_NAMES[m] || `B${m}`,
          [m]
        )
      );
    }
  }

  return {
    hasData,
    periodLabel: `${ytdRangeShort2025} 2025 vs ${ytdRangeShort} 2026`,
    monthsCount,
    storeSqm2025: Number(storeSqm2025.toFixed(2)),
    storeSqm2026: Number(storeSqm2026.toFixed(2)),
    storeSqmDiff,
    storeSqmChangePct,
    storeSales2025,
    storeTarget2025,
    storeAch2025Pct,
    storeSales2026,
    storeTarget2026,
    storeAch2026Pct,
    storeCluster,
    storeClusterLabel: CLUSTER_LABELS[storeCluster],
    clusters,
    departments: deptRows,
    periods,
    insights,
    reviews,
  };
}

async function loadSpreadsheetData(forceRefresh = false): Promise<void> {
  if (state.isSyncing) return;
  state.isSyncing = true;
  state.syncError = null;

  try {
    // Load cached snapshot first if state is empty and not forcing
    if (!forceRefresh && state.targets.length === 0 && fs.existsSync(CACHE_FILE)) {
      try {
        const cached = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
        if (cached && Array.isArray(cached.targets) && cached.targets.length > 0) {
          state.targets = cached.targets;
          state.storeTargetRow = cached.storeTargetRow || null;
          state.smtTargets = Array.isArray(cached.smtTargets) ? cached.smtTargets : [];
          state.sheetSales = cached.sheetSales || [];
          state.janMar2026ArticleSales = Array.isArray(cached.janMar2026ArticleSales)
            ? cached.janMar2026ArticleSales
            : [];
          state.currentMonthSales = cached.currentMonthSales || [];
          state.weeklyArticleSales = Array.isArray(cached.weeklyArticleSales)
            ? cached.weeklyArticleSales
            : [];
          state.currentMonthHeader = cached.currentMonthHeader || '';
          state.categories = cached.categories || [];
          state.deadstockItems = cached.deadstockItems || [];
          state.deadstockSummary = cached.deadstockSummary || [];
          state.deadstockPeriodBanner = cached.deadstockPeriodBanner || 'DEADSTOCK DESEMBER';
          state.financingRecords = cached.financingRecords || [];
          state.ruparupaRecords = cached.ruparupaRecords || [];
          state.trenDesember = cached.trenDesember || null;
          state.cluster2025vs2026 = cached.cluster2025vs2026 || null;
          state.weeklySmt = cached.weeklySmt || null;
          state.weeklyStore = cached.weeklyStore || null;
          state.paymentTypeByMonth = cached.paymentTypeByMonth || {};
          state.cashPointLatest = cached.cashPointLatest || null;
          state.financingBySmt2026 = cached.financingBySmt2026 || {};
          state.weeklyDailyExact = Array.isArray(cached.weeklyDailyExact)
            ? cached.weeklyDailyExact
            : [];
          state.lastSyncedAt = cached.lastSyncedAt || '';
        }
        if (!state.final2026Pareto && fs.existsSync(FINAL_2026_CACHE_FILE)) {
          const f26 = JSON.parse(fs.readFileSync(FINAL_2026_CACHE_FILE, 'utf-8'));
          if (f26 && f26.hasData && f26.sourceSheet === 'FINAL 2026') {
            state.final2026Pareto = f26;
          }
        }
      } catch {
        // ignore bad cache
      }
    }

    // Fetch all tabs in parallel from live Google Sheets (use CSV for DEADSTOCK so X-prefixed articles are never dropped by gviz)
    const [
      targetTable,
      targetCsvRows,
      kategoriTable,
      deadstockRows,
      detailSalesRows,
      paymentTypeRows,
      trenDesemberRows,
      sales2025Rows,
      migrasiLuasanRows,
      weeklyRows,
      final2026Rows,
    ] = await Promise.all([
      fetchGvizJson(GIDS.TARGET),
      fetchCsvTab(GIDS.TARGET),
      fetchGvizJson(GIDS.KATEGORI),
      fetchCsvTab(GIDS.DEADSTOCK),
      fetchCsvTab(GIDS.DETAIL_SALES),
      fetchCsvTab(GIDS.PAYMENT_TYPE),
      fetchCsvTab(GIDS.TREN_DESEMBER).catch((err) => {
        console.warn('[Sheets Sync] TREN DESEMBER fetch skipped:', err instanceof Error ? err.message : err);
        return [] as string[][];
      }),
      fetchCsvTab(GIDS.SALES_2025_MINUS_DES).catch((err) => {
        console.warn('[Sheets Sync] 2025 MINUS DES fetch skipped:', err instanceof Error ? err.message : err);
        return [] as string[][];
      }),
      fetchCsvTab(GIDS.MIGRASI_LUASAN).catch((err) => {
        console.warn('[Sheets Sync] MIGRASI DAN LUASAN fetch skipped:', err instanceof Error ? err.message : err);
        return [] as string[][];
      }),
      fetchCsvBySheetName('WEEKLY').catch((err) => {
        console.warn('[Sheets Sync] WEEKLY fetch skipped:', err instanceof Error ? err.message : err);
        return [] as string[][];
      }),
      fetchCsvTab(GIDS.FINAL_2026).catch((err) => {
        console.warn('[Sheets Sync] FINAL 2026 fetch skipped:', err instanceof Error ? err.message : err);
        return [] as string[][];
      }),
    ]);

    // 1. Parse TARGET 2026 (Dynamic month columns 1..12 + YTD from header labels; stop before TARGET SMT block)
    const parsedTargets: DepartmentTarget[] = [];
    let storeRow: DepartmentTarget | null = null;
    let reachedStoreSummary = false;

    const MONTH_HEADER_PATTERNS: Array<{ month: number; re: RegExp }> = [
      { month: 1, re: /\bJAN/i },
      { month: 2, re: /\bFEB/i },
      { month: 3, re: /\bMAR/i },
      { month: 4, re: /\bAPR/i },
      { month: 5, re: /\b(MAY|MEI)\b/i },
      { month: 6, re: /\bJUN/i },
      { month: 7, re: /\bJUL/i },
      { month: 8, re: /\b(AUG|AGU)/i },
      { month: 9, re: /\bSEP/i },
      { month: 10, re: /\b(OCT|OKT)/i },
      { month: 11, re: /\bNOV/i },
      { month: 12, re: /\b(DEC|DES)/i },
    ];
    const targetMonthCols: Array<{ month: number; netCol: number; targetCol: number; achCol: number }> = [];
    let ytdNetCol = -1;
    let ytdTargetCol = -1;

    targetTable.cols.forEach((col, cIdx) => {
      if (cIdx < 4) return;
      const lbl = (col?.label || '').trim();
      if (!lbl) return;
      if (/\bYTD\b/i.test(lbl)) {
        if (/NET\s*SALES/i.test(lbl) && ytdNetCol < 0) ytdNetCol = cIdx;
        else if (/TARGET/i.test(lbl) && ytdTargetCol < 0) ytdTargetCol = cIdx;
        return;
      }
      if (/NET\s*SALES/i.test(lbl)) {
        const matched = MONTH_HEADER_PATTERNS.find((p) => p.re.test(lbl));
        if (matched && !targetMonthCols.some((x) => x.month === matched.month)) {
          targetMonthCols.push({
            month: matched.month,
            netCol: cIdx,
            targetCol: cIdx + 1,
            achCol: cIdx + 2,
          });
        }
      }
    });

    // Fallback to classic layout if gviz header labels were absent
    if (targetMonthCols.length === 0) {
      for (let m = 1; m <= 11; m++) {
        const baseCol = 4 + (m - 1) * 3;
        targetMonthCols.push({ month: m, netCol: baseCol, targetCol: baseCol + 1, achCol: baseCol + 2 });
      }
    }
    if (ytdNetCol < 0) {
      const lastEnd = Math.max(...targetMonthCols.map((x) => x.achCol)) + 1;
      ytdNetCol = lastEnd;
      ytdTargetCol = lastEnd + 1;
    }

    targetTable.rows.forEach((r, idx) => {
      if (reachedStoreSummary) return;
      const cells = r.c || [];
      const col2Raw = String(cells[2]?.v || '').trim().toUpperCase();
      const deptCode = String(cells[3]?.v || '').trim().toUpperCase();
      if (col2Raw === 'TARGET SMT' || col2Raw === 'NIK' || deptCode === 'NAMA') {
        reachedStoreSummary = true;
        return;
      }
      if (!deptCode) return;

      const monthly: Record<number, { netSales: number; target: number; achievementStr?: string }> = {};
      for (const mc of targetMonthCols) {
        monthly[mc.month] = {
          netSales: parseNumberSafe(cells[mc.netCol]?.v),
          target: parseNumberSafe(cells[mc.targetCol]?.v),
          achievementStr: cells[mc.achCol]?.f
            ? String(cells[mc.achCol]?.f)
            : cells[mc.achCol]?.v
              ? String(cells[mc.achCol]?.v)
              : undefined,
        };
      }

      const concept25 = DEPT_CONCEPT_2025_DEFAULT[deptCode];
      const item: DepartmentTarget = {
        rowIndex: idx + 2,
        deptCode,
        deptName: DEPT_NAMES[deptCode] || deptCode,
        category: String(cells[1]?.v || '').trim(),
        areaSqm: parseNumberSafe(cells[2]?.v),
        areaSqm2025: deptCode === 'STORE' ? STORE_SQM_2025_DEFAULT : concept25?.sqm2025 || 0,
        oldCodeLabel: concept25?.oldCodeLabel,
        oldDeptName: concept25?.oldDeptName,
        productivitySqm: parseNumberSafe(cells[0]?.v),
        monthly,
        ytdNetSales: parseNumberSafe(cells[ytdNetCol]?.v),
        ytdTarget: parseNumberSafe(cells[ytdTargetCol]?.v),
      };

      if (deptCode === 'STORE') {
        storeRow = item;
        reachedStoreSummary = true;
      } else {
        parsedTargets.push(item);
      }
    });

    // 1b. Parse TARGET SMT (Sheet TARGET 2026 range C32:Q49) from CSV
    const parsedSmtTargets: SmtTargetRecord[] = [];
    const resolveSmtMonthCol = (headerRaw: string): number | 'YTD' | null => {
      const h = headerRaw.trim().toUpperCase();
      if (!h) return null;
      if (h === 'YTD' || h.startsWith('YTD')) return 'YTD';
      if (h.startsWith('JAN')) return 1;
      if (h.startsWith('FEB')) return 2;
      if (h.startsWith('MAR')) return 3;
      if (h.startsWith('APR')) return 4;
      if (h.startsWith('MEI') || h.startsWith('MAY')) return 5;
      if (h.startsWith('JUN')) return 6;
      if (h.startsWith('JUL')) return 7;
      if (h.startsWith('AGU') || h.startsWith('AUG')) return 8;
      if (h.startsWith('SEP')) return 9;
      if (h.startsWith('OKT') || h.startsWith('OCT')) return 10;
      if (h.startsWith('NOV')) return 11;
      if (h.startsWith('DES') || h.startsWith('DEC')) return 12;
      return null;
    };
    const parseCurrencyCell = (raw: string | undefined): number => {
      if (!raw) return 0;
      const cleaned = raw.replace(/rp/gi, '').replace(/\s+/g, '').trim();
      if (!cleaned || cleaned === '-') return 0;
      return parseUsOrIdNumber(cleaned);
    };

    let smtHeaderIdx = -1;
    for (let i = 0; i < targetCsvRows.length; i++) {
      const row = targetCsvRows[i];
      const c2 = (row[2] || '').trim().toUpperCase();
      const c3 = (row[3] || '').trim().toUpperCase();
      if (c2 === 'NIK' && c3 === 'NAMA') {
        smtHeaderIdx = i;
        break;
      }
    }

    if (smtHeaderIdx >= 0) {
      const headerRow = targetCsvRows[smtHeaderIdx];
      const monthColMap: Array<{ colIdx: number; key: number | 'YTD' }> = [];
      for (let col = 4; col <= Math.min(20, headerRow.length - 1); col++) {
        const mapped = resolveSmtMonthCol(headerRow[col] || '');
        if (mapped !== null) {
          monthColMap.push({ colIdx: col, key: mapped });
        }
      }

      for (let i = smtHeaderIdx + 1; i < targetCsvRows.length; i++) {
        const row = targetCsvRows[i];
        const nik = (row[2] || '').trim();
        const rawName = (row[3] || '').trim();
        if (!nik && !rawName) {
          if (parsedSmtTargets.length > 0) break;
          continue;
        }
        const upperNik = nik.toUpperCase();
        const upperName = rawName.toUpperCase();
        if (
          upperNik === 'TOTAL' ||
          upperName === 'TOTAL' ||
          upperNik === 'NIK' ||
          upperNik === 'DEPARTMENT' ||
          upperNik.startsWith('TARGET') ||
          !/^\d+$/.test(nik)
        ) {
          if (parsedSmtTargets.length > 0) break;
          continue;
        }
        if (!rawName) continue;

        const monthly: Record<number, number> = {};
        let ytdTarget = 0;
        for (const { colIdx, key } of monthColMap) {
          const val = parseCurrencyCell(row[colIdx]);
          if (key === 'YTD') {
            ytdTarget = val;
          } else {
            monthly[key] = val;
          }
        }
        if (ytdTarget <= 0) {
          ytdTarget = Object.values(monthly).reduce((s, v) => s + v, 0);
        }

        parsedSmtTargets.push({
          nik,
          name: rawName,
          monthly,
          ytdTarget,
        });
      }
    }

    // 2. Parse KATEGORI SOFA N CHAIR (supports Col D CMH and Col C CORE/MEDIUM/HIGH for all departments)
    const normalizeCmhLabel = (raw: string): string => {
      const u = raw.trim().toUpperCase();
      if (u === 'CORE') return 'Core';
      if (u === 'MEDIUM') return 'Medium';
      if (u === 'HIGH') return 'High';
      return raw.trim();
    };
    const isStandardCmhValue = (raw: string): boolean => {
      const u = raw.trim().toUpperCase();
      return u === 'CORE' || u === 'MEDIUM' || u === 'HIGH';
    };

    const parsedCategories: CategoryItem[] = [];
    kategoriTable.rows.forEach((r, idx) => {
      const cells = r.c || [];
      const article = String(cells[0]?.v ?? '').trim();
      const description = String(cells[1]?.v ?? '').trim();
      const col2 = String(cells[2]?.v ?? '').trim();
      const col3 = String(cells[3]?.v ?? '').trim();
      if (!article && !description) return;

      const cmh = col3
        ? normalizeCmhLabel(col3)
        : isStandardCmhValue(col2)
          ? normalizeCmhLabel(col2)
          : '';
      const brandCategory = !col3 && isStandardCmhValue(col2) ? '' : col2;

      parsedCategories.push({
        rowIndex: idx + 2,
        article,
        description,
        brandCategory,
        cmh,
      });
    });

    // 3. Parse DEADSTOCK UPDATE (CSV preserves all alphanumeric articles e.g. X127666)
    const parsedDeadstock: DeadstockItem[] = [];
    const parsedDsSummary: DeadstockDeptSummary[] = [];
    let dsBanner = 'DEADSTOCK OKTOBER';

    for (let r = 0; r < Math.min(3, deadstockRows.length); r++) {
      const c0 = (deadstockRows[r]?.[0] || '').trim();
      if (c0.toUpperCase().includes('DEADSTOCK')) {
        dsBanner = c0.replace(/Period/i, '').trim().toUpperCase();
        break;
      }
    }

    // Detect header row (where col 3 is "Department" and col 4 is "Article")
    let dsStartRow = 2;
    for (let r = 0; r < Math.min(5, deadstockRows.length); r++) {
      const c3 = (deadstockRows[r]?.[3] || '').trim().toLowerCase();
      const c4 = (deadstockRows[r]?.[4] || '').trim().toLowerCase();
      if (c3 === 'department' || c4 === 'article') {
        dsStartRow = r + 1;
        break;
      }
    }

    for (let idx = dsStartRow; idx < deadstockRows.length; idx++) {
      const row = deadstockRows[idx];
      if (!row) continue;
      const deptFull = (row[3] || '').trim();
      const article = (row[4] || '').trim();
      const unit = (row[6] || '').trim();
      if (deptFull && (article || unit)) {
        const ds3Val = (row[10] || 'N').trim().toUpperCase() === 'Y' ? 'Y' : 'N';
        const ds6Val = (row[11] || 'N').trim().toUpperCase() === 'Y' ? 'Y' : 'N';
        const ds12Val = (row[12] || 'N').trim().toUpperCase() === 'Y' ? 'Y' : 'N';
        parsedDeadstock.push({
          rowIndex: idx + 1,
          periodLabel: (row[0] || dsBanner).trim(),
          am: (row[1] || '').trim(),
          store: (row[2] || '').trim(),
          department: deptFull,
          deptCode: extractDeptCode(deptFull),
          article: article || unit,
          description: (row[5] || '').trim(),
          unit,
          unitDescription: (row[7] || '').trim(),
          series: (row[8] || '').trim(),
          stockQty: parseUsOrIdNumber(row[9]),
          ds3: ds3Val,
          ds6: ds6Val,
          ds12: ds12Val,
          imageUrl: (row[13] || '').trim(),
        });
      }

      // Summary table in cols 15..18
      const sumDept = (row[15] || '').trim();
      if (sumDept && sumDept.toLowerCase() !== 'total' && sumDept.toLowerCase() !== 'department') {
        const rawPctStr = (row[18] || '').trim().replace('%', '');
        const pctNum = parseUsOrIdNumber(rawPctStr);
        parsedDsSummary.push({
          department: sumDept,
          deptCode: extractDeptCode(sumDept),
          allSku: parseUsOrIdNumber(row[16]),
          skuDs: parseUsOrIdNumber(row[17]),
          pctSkuDs: pctNum,
        });
      }
    }

    // 4. Parse DETAIL SALES CSV (A:J closed/all sales + L:T current running month sales)
    const parsedSales: SaleTransaction[] = [];
    const parsedCurrentMonthSales: CurrentMonthSaleRecord[] = [];
    const currentMonthHeader = (detailSalesRows[0]?.[11] || '').trim();
    for (let i = 1; i < detailSalesRows.length; i++) {
      const row = detailSalesRows[i];
      if (!row) continue;

      // Left table A:J
      if (row.length >= 9) {
        const company = (row[0] || '').trim();
        const companyCode = (row[1] || '').trim();
        const karyawan = (row[2] || '').trim();
        const article = (row[3] || '').trim();
        const quantity = parseUsOrIdNumber(row[4]);
        const amount = parseUsOrIdNumber(row[5]);
        const transdateRaw = (row[6] || '').trim();
        const receiveNo = (row[7] || '').trim();
        const dept = normalizeDeptCode2026(row[8] || '');
        const cardId = (row[9] || '').trim();

        if (dept) {
          const { month, year, formatted } = parseSaleDateAndMonth(transdateRaw, receiveNo);
          const dashIdx = article.indexOf(' - ');
          const articleCode = dashIdx > -1 ? article.slice(0, dashIdx).trim() : article.split(/\s+/)[0] || '';
          const articleName = dashIdx > -1 ? article.slice(dashIdx + 3).trim() : article;

          parsedSales.push({
            id: `sheet-${i + 1}`,
            rowIndex: i + 1,
            company,
            companyCode,
            karyawan,
            article,
            articleCode,
            articleName,
            quantity,
            amount,
            transdate: formatted,
            month,
            year,
            receiveNo,
            dept,
            cardId,
            syncedToSheet: true,
          });
        }
      }

      // Right table L:T (index 11..19): Col N (13)=Article, Col O (14)=Qty, Col P (15)=Amount, Col Q (16)=Date, Col R (17)=Receipt, Col S (18)=Dept
      if (row.length >= 19) {
        const curArtRaw = (row[13] || '').trim();
        const curDept = normalizeDeptCode2026(row[18] || '');
        if (curArtRaw && curDept) {
          const dashIdx = curArtRaw.indexOf(' - ');
          const curArtCode = (
            dashIdx > -1 ? curArtRaw.slice(0, dashIdx) : curArtRaw.split(/\s+/)[0] || ''
          )
            .trim()
            .toUpperCase();
          const curArtName = (dashIdx > -1 ? curArtRaw.slice(dashIdx + 3) : curArtRaw).trim();
          const curQty = parseUsOrIdNumber(row[14]);
          const curAmt = parseUsOrIdNumber(row[15]);
          const curDateRaw = (row[16] || '').trim().replace(/-/g, '/');
          const curReceipt = (row[17] || '').trim();
          const curCardId = (row[19] || '').trim();
          const { month: curMonth, year: curYear, formatted: curFormatted } = parseSaleDateAndMonth(
            curDateRaw,
            curReceipt
          );
          if (curArtCode) {
            parsedCurrentMonthSales.push({
              articleCode: curArtCode,
              articleName: curArtName,
              quantity: curQty,
              amount: curAmt,
              dept: curDept,
              month: curMonth,
              year: curYear,
              receiveNo: curReceipt,
              cardId: curCardId,
              transdate: curFormatted,
            });
          }
        }
      }
    }

    // 5. Parse PAYMENT TYPE CSV (Col B=DATE, Col C=RECEIPT, Col E=PAY BY, Col G=AMOUNT)
    const parsedFinancing: FinancingRecord[] = [];
    const parsedRuparupa: RuparupaRecord[] = [];
    for (let i = 1; i < paymentTypeRows.length; i++) {
      const row = paymentTypeRows[i];
      if (!row || row.length < 7) continue;
      const payByRaw = row[4] || '';
      const providerCode = matchFinancingProvider(payByRaw);
      const isRR = !providerCode && isRuparupaPayBy(payByRaw);
      if (!providerCode && !isRR) continue;
      const dateRaw = (row[1] || '').trim();
      const receipt = (row[2] || '').trim();
      const { month, year } = parseSaleDateAndMonth(dateRaw, receipt);
      const amount = parsePaymentTypeAmount(row[6]);
      if (providerCode) {
        parsedFinancing.push({
          providerCode,
          month,
          year,
          amount,
        });
      } else if (isRR) {
        parsedRuparupa.push({
          month,
          year,
          amount,
        });
      }
    }

    // 6. Parse TREN DESEMBER CSV & 7. Parse MIGRASI DAN LUASAN + 2025 MINUS DES + Target 2025 (also updates store & dept SQM and Jan-Mar 2026 Net Sales)
    const parsedCluster2025vs2026 = parseMigrasiAndCluster2025vs2026(
      migrasiLuasanRows,
      sales2025Rows,
      targetCsvRows,
      parsedTargets,
      storeRow
    );

    // 6b. Extract article-level Jan–Mar 2026 Net Sales from sheet 2025 MINUS DES (Cols I–O) for Top 5 Produk & Pencarian Produk
    const parsedJanMar2026Articles: JanMar2026ArticleRecord[] = [];
    const s25Hdr = sales2025Rows[0] || [];
    let rBulanCol = -1;
    let rCodeCol = -1;
    let rArtCol = -1;
    let rDescCol = -1;
    let rQtyCol = -1;
    let rValCol = -1;
    for (let c = 7; c < s25Hdr.length; c++) {
      const h = (s25Hdr[c] || '').trim().toUpperCase();
      if (!h) continue;
      if (rBulanCol < 0 && h.includes('BULAN')) rBulanCol = c;
      else if (rCodeCol < 0 && (h === 'CODE' || h === 'KODE')) rCodeCol = c;
      else if (rArtCol < 0 && h.includes('ARTICLE')) rArtCol = c;
      else if (rDescCol < 0 && h.includes('DESC')) rDescCol = c;
      else if (rQtyCol < 0 && h.includes('QTY')) rQtyCol = c;
      else if (rValCol < 0 && (h.includes('VALUE') || h.includes('NETT'))) rValCol = c;
    }
    if (rBulanCol < 0 && s25Hdr.length >= 15) {
      rBulanCol = 8;
      rCodeCol = 9;
      rArtCol = 11;
      rDescCol = 12;
      rQtyCol = 13;
      rValCol = 14;
    }
    if (rBulanCol >= 0 && rCodeCol >= 0 && rValCol >= 0) {
      for (let i = 1; i < sales2025Rows.length; i++) {
        const row = sales2025Rows[i];
        if (!row || row.length <= rValCol) continue;
        const bTxt = (row[rBulanCol] || '').trim().toUpperCase();
        const mNum = bTxt.startsWith('JAN') ? 1 : bTxt.startsWith('FEB') ? 2 : bTxt.startsWith('MAR') ? 3 : 0;
        const oldCode = (row[rCodeCol] || '').trim().toUpperCase();
        if (mNum < 1 || mNum > 3 || !oldCode || oldCode === 'X' || oldCode === 'CODE') continue;
        const netSales = parseUsOrIdNumber(row[rValCol]);
        const articleCode = rArtCol >= 0 ? (row[rArtCol] || '').trim() : '';
        const articleName = rDescCol >= 0 ? (row[rDescCol] || '').trim() : '';
        const qty = rQtyCol >= 0 ? parseUsOrIdNumber(row[rQtyCol]) : 0;
        if (!articleCode && !articleName && netSales === 0) continue;
        parsedJanMar2026Articles.push({
          month: mNum,
          oldCode,
          dept: normalizeDeptCode2026(oldCode),
          articleCode: articleCode || articleName,
          articleName: articleName || articleCode,
          qty,
          netSales,
        });
      }
    }

    const parsedTrenDesember = parseTrenDesemberRows(trenDesemberRows, parsedTargets);
    const parsedWeeklySmt = parseWeeklySheetRows(weeklyRows, parsedTargets, parsedSmtTargets);
    const parsedWeeklyStore = parseWeeklyStoreReport(
      weeklyRows,
      trenDesemberRows,
      migrasiLuasanRows,
      parsedTargets,
      storeRow,
      parsedWeeklySmt.totalMonthlyTarget
    );

    // Parse article-level Nett ex-PPN sales from WEEKLY tab (e.g. December 2026) for Deadstock Terjual matching
    const parsedWeeklyArticleSales: CurrentMonthSaleRecord[] = [];
    let weeklyDataStartIdx = 2;
    for (let i = 0; i < Math.min(5, weeklyRows.length); i++) {
      const r = weeklyRows[i] || [];
      const c1 = (r[1] || '').trim().toLowerCase();
      const c4 = (r[4] || '').trim().toLowerCase();
      if (c1 === 'karyawan' || c4 === 'amount') {
        weeklyDataStartIdx = i + 1;
        break;
      }
    }
    for (let i = weeklyDataStartIdx; i < weeklyRows.length; i++) {
      const row = weeklyRows[i];
      if (!row || row.length < 8) continue;
      const articleRaw = (row[2] || '').trim();
      const rawDept = normalizeDeptCode2026(row[7] || '');
      if (!articleRaw || !rawDept || rawDept === 'X') continue;
      const qty = parseUsOrIdNumber(row[3]);
      const grossAmount = parseUsOrIdNumber(row[4]);
      const dateRaw = (row[5] || '').trim();
      const receiveNo = (row[6] || '').trim();
      const cardId = (row[8] || '').trim();
      const recMatch = receiveNo.match(/\.(\d{4})(\d{2})(\d{2})\./);
      const dmyMatch = dateRaw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      const ymdMatch = dateRaw.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
      if (!recMatch && !dmyMatch && !ymdMatch) continue;
      const { month: wMonth, year: wYear, formatted: wFormatted } = parseSaleDateAndMonth(
        dateRaw,
        receiveNo
      );
      if (wYear < 2020 || wMonth < 1 || wMonth > 12) continue;
      const dashIdx = articleRaw.indexOf(' - ');
      const articleCode = (
        dashIdx > -1 ? articleRaw.slice(0, dashIdx) : articleRaw.split(/\s+/)[0] || ''
      )
        .trim()
        .toUpperCase();
      const articleName = (dashIdx > -1 ? articleRaw.slice(dashIdx + 3) : articleRaw).trim();
      if (!articleCode) continue;
      parsedWeeklyArticleSales.push({
        articleCode,
        articleName,
        quantity: qty,
        amount: grossAmount / 1.11, // STRICTLY Nett ex-PPN
        dept: rawDept,
        month: wMonth,
        year: wYear,
        receiveNo,
        cardId,
        transdate: wFormatted,
      });
    }

    state.targets = parsedTargets;
    state.storeTargetRow = storeRow;
    state.smtTargets = parsedSmtTargets;
    state.categories = parsedCategories;
    state.deadstockItems = parsedDeadstock;
    state.deadstockSummary = parsedDsSummary;
    state.deadstockPeriodBanner = dsBanner;
    state.sheetSales = parsedSales;
    state.janMar2026ArticleSales = parsedJanMar2026Articles;
    state.currentMonthSales = parsedCurrentMonthSales;
    if (parsedWeeklyArticleSales.length > 0) {
      state.weeklyArticleSales = parsedWeeklyArticleSales;
    }
    state.currentMonthHeader = currentMonthHeader;
    state.financingRecords = parsedFinancing;
    state.ruparupaRecords = parsedRuparupa;
    state.trenDesember = parsedTrenDesember;
    state.cluster2025vs2026 = parsedCluster2025vs2026;
    // Build compact Payment Type summary by month & latest Cash Point per SMT (joined with WEEKLY)
    const parsedPayByMonth: Record<string, Map<string, { count: number; amount: number }>> = {};
    let latestPayYm = 0;
    for (let i = 1; i < paymentTypeRows.length; i++) {
      const row = paymentTypeRows[i];
      if (!row || row.length < 7) continue;
      const dateRaw = (row[1] || '').trim();
      const receipt = (row[2] || '').trim();
      const payBy = (row[4] || '').trim();
      if (!payBy) continue;
      const { month, year } = parseSaleDateAndMonth(dateRaw, receipt);
      if (year < 2020 || month < 1 || month > 12) continue;
      const ym = year * 100 + month;
      if (ym > latestPayYm) latestPayYm = ym;
      const ymKey = `${year}-${String(month).padStart(2, '0')}`;
      if (!parsedPayByMonth[ymKey]) parsedPayByMonth[ymKey] = new Map();
      const map = parsedPayByMonth[ymKey];
      const amt = parsePaymentTypeAmount(row[6]);
      const cur = map.get(payBy) || { count: 0, amount: 0 };
      cur.count += 1;
      cur.amount += amt;
      map.set(payBy, cur);
    }
    const serializedPayByMonth: Record<string, Array<{ payBy: string; count: number; amount: number }>> = {};
    for (const [k, m] of Object.entries(parsedPayByMonth)) {
      serializedPayByMonth[k] = Array.from(m.entries())
        .map(([payBy, v]) => ({ payBy, count: v.count, amount: Math.round(v.amount) }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 30);
    }

    // Build exact daily breakdown from WEEKLY (incl/excl dept X) for QNA exact reconciliations
    const dailyMap = new Map<
      string,
      { day: number; grossExclX: number; grossDeptX: number; receipts: Set<string>; qty: number }
    >();
    const recToKarWeekly = new Map<string, Map<string, number>>();
    for (let i = weeklyDataStartIdx; i < weeklyRows.length; i++) {
      const row = weeklyRows[i];
      if (!row || row.length < 8) continue;
      const kar = (row[1] || '').trim();
      const qty = parseUsOrIdNumber(row[3]);
      const gross = parseUsOrIdNumber(row[4]);
      const dateRaw = (row[5] || '').trim();
      const rec = (row[6] || '').trim();
      const dept = normalizeDeptCode2026(row[7] || '');
      if (rec && kar) {
        if (!recToKarWeekly.has(rec)) recToKarWeekly.set(rec, new Map());
        const km = recToKarWeekly.get(rec)!;
        km.set(kar, (km.get(kar) || 0) + (dept === 'X' ? 0 : gross));
      }
      const recMatch = rec.match(/\.(\d{4})(\d{2})(\d{2})\./);
      const dmyMatch = dateRaw.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
      if (!recMatch && !dmyMatch) continue;
      const { month: wM, year: wY, formatted: wFmt } = parseSaleDateAndMonth(dateRaw, rec);
      if (wY < 2020 || wM < 1 || wM > 12) continue;
      const dayNum = parseInt(wFmt.split('/')[0], 10) || 0;
      const key = `${wY}-${String(wM).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const dCur = dailyMap.get(key) || {
        day: dayNum,
        grossExclX: 0,
        grossDeptX: 0,
        receipts: new Set<string>(),
        qty: 0,
      };
      if (dept === 'X') {
        dCur.grossDeptX += gross;
      } else {
        dCur.grossExclX += gross;
        dCur.qty += qty;
        if (rec) dCur.receipts.add(rec);
      }
      dailyMap.set(key, dCur);
    }
    const parsedWeeklyDailyExact = Array.from(dailyMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, v]) => ({
        date,
        day: v.day,
        netExclX: Math.round(v.grossExclX / 1.11),
        grossExclX: Math.round(v.grossExclX),
        grossDeptX: Math.round(v.grossDeptX),
        netDeptX: Math.round(v.grossDeptX / 1.11),
        receipts: v.receipts.size,
        qty: Math.round(v.qty),
      }));

    // Build Cash Point per SMT for the latest month in PAYMENT TYPE
    let parsedCashPointLatest: SheetState['cashPointLatest'] = null;
    if (latestPayYm > 0) {
      const cpYear = Math.floor(latestPayYm / 100);
      const cpMonth = latestPayYm % 100;
      const smtSet = new Set(parsedSmtTargets.map((s) => String(s.nik).trim()));
      const smtAcc = new Map<string, { nik: string; name: string; amount: number; receipts: number }>();
      for (const s of parsedSmtTargets) {
        smtAcc.set(String(s.nik).trim(), {
          nik: String(s.nik).trim(),
          name: s.name,
          amount: 0,
          receipts: 0,
        });
      }
      const nonSmtAcc = new Map<string, { name: string; amount: number; receipts: number }>();
      let cpTotalAmt = 0;
      let cpTotalRecs = 0;
      let nonSmtTotalAmt = 0;
      let nonSmtTotalRecs = 0;
      for (let i = 1; i < paymentTypeRows.length; i++) {
        const row = paymentTypeRows[i];
        if (!row || row.length < 7) continue;
        const payBy = (row[4] || '').trim();
        if (!/cash\s*point/i.test(payBy)) continue;
        const dateRaw = (row[1] || '').trim();
        const receipt = (row[2] || '').trim();
        const { month, year } = parseSaleDateAndMonth(dateRaw, receipt);
        if (year !== cpYear || month !== cpMonth) continue;
        const amt = parsePaymentTypeAmount(row[6]);
        cpTotalAmt += amt;
        cpTotalRecs += 1;
        const km = recToKarWeekly.get(receipt);
        let chosen = (row[3] || '').trim() || '(Kasir)';
        if (km && km.size > 0) {
          chosen = Array.from(km.entries()).sort((a, b) => b[1] - a[1])[0][0];
        }
        const nik = chosen.split(' - ')[0].trim();
        if (smtSet.has(nik)) {
          const e = smtAcc.get(nik)!;
          e.amount += amt;
          e.receipts += 1;
        } else {
          const cleanName = chosen.includes(' - ') ? chosen.split(' - ').slice(1).join(' - ').trim() : chosen;
          const ne = nonSmtAcc.get(cleanName) || { name: cleanName, amount: 0, receipts: 0 };
          ne.amount += amt;
          ne.receipts += 1;
          nonSmtAcc.set(cleanName, ne);
          nonSmtTotalAmt += amt;
          nonSmtTotalRecs += 1;
        }
      }
      if (cpTotalRecs > 0) {
        parsedCashPointLatest = {
          year: cpYear,
          month: cpMonth,
          totalAmount: Math.round(cpTotalAmt),
          totalReceipts: cpTotalRecs,
          bySmt: Array.from(smtAcc.values())
            .map((x) => ({ ...x, amount: Math.round(x.amount) }))
            .sort((a, b) => b.amount - a.amount),
          nonSmt: Array.from(nonSmtAcc.values())
            .map((x) => ({ ...x, amount: Math.round(x.amount) }))
            .sort((a, b) => b.amount - a.amount),
          nonSmtTotal: Math.round(nonSmtTotalAmt),
          nonSmtReceipts: nonSmtTotalRecs,
        };
      }
    }

    // Build 2026 Financing per SMT (DANA KINI, INDODANA, KREDIVO, dll.) joined with DETAIL SALES + WEEKLY
    const parsedFinancingBySmt2026: SheetState['financingBySmt2026'] = {};
    if (paymentTypeRows.length > 1) {
      const recToKarAll = new Map<string, Map<string, number>>();
      const addKarAll = (rec: string, kar: string, amt: number) => {
        if (!rec || !kar) return;
        let km = recToKarAll.get(rec);
        if (!km) {
          km = new Map();
          recToKarAll.set(rec, km);
        }
        km.set(kar, (km.get(kar) || 0) + Math.abs(amt || 1));
      };
      for (let i = 1; i < detailSalesRows.length; i++) {
        const r = detailSalesRows[i];
        if (!r || r.length < 8) continue;
        addKarAll((r[7] || '').trim(), (r[2] || '').trim(), parsePaymentTypeAmount(r[5]));
      }
      recToKarWeekly.forEach((km, rec) => {
        km.forEach((amt, kar) => addKarAll(rec, kar, amt));
      });

      const smtNameMap = new Map(parsedSmtTargets.map((s) => [String(s.nik).trim(), s.name]));
      const finAcc = new Map<
        string,
        {
          totalAmount: number;
          totalTransactions: number;
          smt: Map<string, { nik: string; name: string; amount: number; count: number }>;
          nonSmt: Map<string, { name: string; amount: number; count: number }>;
        }
      >();
      for (let i = 1; i < paymentTypeRows.length; i++) {
        const row = paymentTypeRows[i];
        if (!row || row.length < 7) continue;
        const payByUpper = (row[4] || '').trim().toUpperCase();
        const provider = FINANCING_PROVIDERS.find((p) =>
          p.matchers.some((m) => payByUpper.includes(m))
        );
        if (!provider) continue;
        const dateRaw = (row[1] || '').trim();
        const receipt = (row[2] || '').trim();
        const { year } = parseSaleDateAndMonth(dateRaw, receipt);
        if (year !== 2026) continue;
        const amt = parsePaymentTypeAmount(row[6]);
        let bucket = finAcc.get(provider.code);
        if (!bucket) {
          bucket = { totalAmount: 0, totalTransactions: 0, smt: new Map(), nonSmt: new Map() };
          finAcc.set(provider.code, bucket);
        }
        bucket.totalAmount += amt;
        bucket.totalTransactions += 1;

        const km = recToKarAll.get(receipt);
        let chosen = (row[3] || '').trim() || '(Kasir)';
        if (km && km.size > 0) {
          chosen = Array.from(km.entries()).sort((a, b) => b[1] - a[1])[0][0];
        }
        const nik = chosen.split(' - ')[0].trim();
        if (smtNameMap.has(nik)) {
          const cur = bucket.smt.get(nik) || { nik, name: smtNameMap.get(nik)!, amount: 0, count: 0 };
          cur.amount += amt;
          cur.count += 1;
          bucket.smt.set(nik, cur);
        } else {
          const cleanName = chosen.includes(' - ') ? chosen.split(' - ').slice(1).join(' - ').trim() : chosen;
          const cur = bucket.nonSmt.get(cleanName) || { name: cleanName, amount: 0, count: 0 };
          cur.amount += amt;
          cur.count += 1;
          bucket.nonSmt.set(cleanName, cur);
        }
      }
      finAcc.forEach((b, code) => {
        parsedFinancingBySmt2026[code] = {
          totalAmount: Math.round(b.totalAmount),
          totalTransactions: b.totalTransactions,
          bySmt: Array.from(b.smt.values())
            .map((x) => ({ ...x, amount: Math.round(x.amount) }))
            .sort((a, b2) => b2.amount - a.amount),
          nonSmt: Array.from(b.nonSmt.values())
            .map((x) => ({ ...x, amount: Math.round(x.amount) }))
            .sort((a, b2) => b2.amount - a.amount),
        };
      });
    }

    state.weeklySmt = parsedWeeklySmt;
    state.weeklyStore = parsedWeeklyStore;
    if (Object.keys(serializedPayByMonth).length > 0) {
      state.paymentTypeByMonth = serializedPayByMonth;
    }
    if (parsedCashPointLatest) {
      state.cashPointLatest = parsedCashPointLatest;
    }
    if (Object.keys(parsedFinancingBySmt2026).length > 0) {
      state.financingBySmt2026 = parsedFinancingBySmt2026;
    }
    if (parsedWeeklyDailyExact.length > 0) {
      state.weeklyDailyExact = parsedWeeklyDailyExact;
    }
    state.lastSyncedAt = new Date().toISOString();

    // Build Final 2026 Pareto 70/30 directly from official sheet FINAL 2026 (gid=1519108250)
    // Using CSV (not gviz) so X-prefixed SKUs and formatted numbers are never dropped or corrupted.
    if (final2026Rows.length > 0) {
      const parseFinal2025Net = (raw: string): { value: number; normalized: boolean } => {
        const s = String(raw || '').trim().replace(/Rp/gi, '').replace(/\s+/g, '');
        if (!s) return { value: 0, normalized: false };
        // Indonesian-locale Sheets stripped trailing zeros when US-formatted values < 1,000,000 were pasted:
        // e.g. "990,09" -> 990090 (375 rows), "DDD,D" -> DDD.D00 (3 rows), "900" -> 900000 (54 rows).
        if (/^\d{1,3}$/.test(s)) {
          return { value: Number(s) * 1000, normalized: true };
        }
        if (/^\d{1,3},\d{1,2}$/.test(s)) {
          const [intPart, decPart] = s.split(',');
          return { value: Number(intPart + decPart.padEnd(3, '0')), normalized: true };
        }
        if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
          return { value: Number(s.replace(/\./g, '')) || 0, normalized: false };
        }
        return { value: Number(s.replace(/,/g, '')) || 0, normalized: false };
      };

      const parseFinal2026Net = (raw: string): number => {
        const s = String(raw || '').trim().replace(/Rp/gi, '').replace(/\s+/g, '');
        if (!s) return 0;
        // Indonesian-locale Sheets stripped trailing ",000" on values < 1,000,000 (e.g. "999" -> 999000, "116" -> 116000)
        if (/^\d{1,3}$/.test(s)) return Number(s) * 1000;
        if (/^\d{1,3},\d{1,2}$/.test(s)) {
          const [intPart, decPart] = s.split(',');
          return Number(intPart + decPart.padEnd(3, '0'));
        }
        if (/^\d{1,3}(,\d{3})+$/.test(s)) return Number(s.replace(/,/g, '')) || 0;
        if (/^\d{1,3}(\.\d{3})+$/.test(s)) return Number(s.replace(/\./g, '')) || 0;
        return Number(s.replace(/,/g, '')) || 0;
      };

      const parseFinalQty = (raw: string): number => {
        const s = String(raw || '').trim();
        if (!s) return 0;
        return Number(s.replace(/[.,\s]/g, '')) || 0;
      };

      const parsePctCell = (raw: string): number => {
        const s = String(raw || '').trim().replace('%', '').replace(/\s+/g, '');
        if (!s) return 0;
        return Number(s.replace(/\./g, '').replace(',', '.')) || 0;
      };

      // Lookup SKU -> normalized department code from all synced operational sheets
      const skuDeptMap = new Map<string, string>();
      const registerSkuDept = (rawCode: string, rawDept: string) => {
        const code = (rawCode || '').trim().toUpperCase();
        const dept = normalizeDeptCode2026(rawDept || '');
        if (!code || !dept) return;
        if (!skuDeptMap.has(code) || (skuDeptMap.get(code) === 'X' && dept !== 'X')) {
          skuDeptMap.set(code, dept);
        }
      };

      for (let i = 1; i < sales2025Rows.length; i++) {
        const r = sales2025Rows[i];
        if (!r || r.length < 4) continue;
        registerSkuDept(r[3] || '', r[1] || '');
      }
      for (let i = 4; i < trenDesemberRows.length; i++) {
        const r = trenDesemberRows[i];
        if (!r || r.length < 4) continue;
        registerSkuDept(r[3] || '', r[1] || '');
      }
      for (const s of parsedSales) {
        registerSkuDept(s.articleCode, s.dept);
      }
      const weeklyDesSource =
        state.weeklyArticleSales.length > 0 ? state.weeklyArticleSales : parsedWeeklyArticleSales;
      for (const s of weeklyDesSource) {
        registerSkuDept(s.articleCode, s.dept);
      }
      for (const d of parsedDeadstock) {
        registerSkuDept(d.article, d.deptCode || d.department);
      }

      // Dynamically locate the header row where both column A and G contain "SKU"
      let headerIdx = final2026Rows.findIndex(
        (r) =>
          (r?.[0] || '').trim().toUpperCase() === 'SKU' &&
          (r?.[6] || '').trim().toUpperCase() === 'SKU'
      );
      if (headerIdx < 0) headerIdx = 2;

      const map2025 = new Map<string, { name: string; dept: string; qty: number; net: number }>();
      const map2026 = new Map<string, { name: string; dept: string; qty: number; net: number }>();
      let rawRows2025 = 0;
      let rawRows2026 = 0;
      let normalizedRows2025 = 0;
      let xSkus2025Count = 0;
      let xSkus2025Net = 0;
      let sheetTotal2025Implied = 0;
      let sheetTotal2026Implied = 0;

      for (let i = headerIdx + 1; i < final2026Rows.length; i++) {
        const r = final2026Rows[i];
        if (!r) continue;

        const code25 = (r[0] || '').trim().toUpperCase();
        if (code25) {
          rawRows2025++;
          const desc25 = (r[1] || '').trim();
          const qty25 = parseFinalQty(r[2] || '');
          const { value: net25, normalized } = parseFinal2025Net(r[3] || '');
          if (normalized) normalizedRows2025++;
          if (net25 > 0) {
            if (sheetTotal2025Implied === 0) {
              const p = parsePctCell(r[4] || '');
              if (p > 0) sheetTotal2025Implied = Math.round(net25 / (p / 100));
            }
            const dept25 = skuDeptMap.get(code25) || (code25.startsWith('X') ? 'X' : 'LAIN');
            const cur = map2025.get(code25) || { name: desc25, dept: dept25, qty: 0, net: 0 };
            cur.qty += qty25;
            cur.net += net25;
            if (!cur.name && desc25) cur.name = desc25;
            map2025.set(code25, cur);
          }
        }

        const code26 = (r[6] || '').trim().toUpperCase();
        if (code26) {
          rawRows2026++;
          const desc26 = (r[7] || '').trim();
          const qty26 = parseFinalQty(r[8] || '');
          const net26 = parseFinal2026Net(r[9] || '');
          if (net26 > 0) {
            if (sheetTotal2026Implied === 0) {
              const p = parsePctCell(r[10] || '');
              if (p > 0) sheetTotal2026Implied = Math.round(net26 / (p / 100));
            }
            const dept26 = skuDeptMap.get(code26) || (code26.startsWith('X') ? 'X' : 'LAIN');
            const cur = map2026.get(code26) || { name: desc26, dept: dept26, qty: 0, net: 0 };
            cur.qty += qty26;
            cur.net += net26;
            if (!cur.name && desc26) cur.name = desc26;
            map2026.set(code26, cur);
          }
        }
      }

      if (map2025.size > 0) {
        const deptNameMap = new Map<string, string>(Object.entries(DEPT_NAMES));
        for (const t of parsedTargets) {
          if (t.deptCode && t.deptName) deptNameMap.set(t.deptCode, t.deptName);
        }
        deptNameMap.set('X', 'Kode X / Discontinued');
        deptNameMap.set('LAIN', 'Lainnya');

        const valid2025 = Array.from(map2025.entries())
          .filter(([, v]) => v.net > 0)
          .sort((a, b) => b[1].net - a[1].net);
        const valid2026 = Array.from(map2026.entries())
          .filter(([, v]) => v.net > 0)
          .sort((a, b) => b[1].net - a[1].net);

        for (const [code, v] of valid2025) {
          if (code.startsWith('X')) {
            xSkus2025Count++;
            xSkus2025Net += v.net;
          }
        }
        let xSkus2026Count = 0;
        let xSkus2026Net = 0;
        for (const [code, v] of valid2026) {
          if (code.startsWith('X')) {
            xSkus2026Count++;
            xSkus2026Net += v.net;
          }
        }

        const totalNet2025 = valid2025.reduce((acc, [, v]) => acc + v.net, 0);
        const totalNet2026 = valid2026.reduce((acc, [, v]) => acc + v.net, 0);

        const pareto2026Set = new Set<string>();
        const rank2026Map = new Map<string, { rank: number; cumPct: number }>();
        let cum26 = 0;
        valid2026.forEach(([code, v], idx) => {
          const prevRatio = totalNet2026 > 0 ? cum26 / totalNet2026 : 1;
          cum26 += v.net;
          rank2026Map.set(code, {
            rank: idx + 1,
            cumPct: totalNet2026 > 0 ? (cum26 / totalNet2026) * 100 : 0,
          });
          if (prevRatio < 0.7) {
            pareto2026Set.add(code);
          }
        });

        const pareto2025Set = new Set<string>();
        const rows: Pareto2025Vs2026Row[] = [];
        let cum25 = 0;
        let paretoSkuCount = 0;
        let paretoNet2025 = 0;
        let paretoNet2026 = 0;
        let nonParetoSkuCount = 0;
        let nonParetoNet2025 = 0;
        let nonParetoNet2026 = 0;
        const statusCounts = { naik: 0, turun: 0, stabil: 0, zero2026: 0 };

        const deptAgg = new Map<
          string,
          {
            deptName: string;
            paretoSkuCount: number;
            nonParetoSkuCount: number;
            paretoNet2025: number;
            paretoNet2026: number;
            zero2026Count: number;
            naikCount: number;
            turunCount: number;
            totalNet2025: number;
            totalNet2026: number;
          }
        >();

        const getDeptAgg = (code: string) => {
          let d = deptAgg.get(code);
          if (!d) {
            d = {
              deptName: deptNameMap.get(code) || code,
              paretoSkuCount: 0,
              nonParetoSkuCount: 0,
              paretoNet2025: 0,
              paretoNet2026: 0,
              zero2026Count: 0,
              naikCount: 0,
              turunCount: 0,
              totalNet2025: 0,
              totalNet2026: 0,
            };
            deptAgg.set(code, d);
          }
          return d;
        };

        valid2025.forEach(([code, v25], idx) => {
          const prevRatio = totalNet2025 > 0 ? cum25 / totalNet2025 : 1;
          const isPareto70 = prevRatio < 0.7;
          cum25 += v25.net;
          if (isPareto70) pareto2025Set.add(code);

          const v26 = map2026.get(code);
          const net26 = v26 && v26.net > 0 ? v26.net : 0;
          const qty26 = v26 && v26.qty > 0 ? v26.qty : 0;
          const diffNet = net26 - v25.net;
          const growthPct = net26 <= 0 ? -100 : (diffNet / v25.net) * 100;
          const status: Pareto2025Vs2026Row['status'] =
            net26 <= 0 ? 'ZERO_2026' : growthPct >= 2 ? 'NAIK' : growthPct <= -2 ? 'TURUN' : 'STABIL';

          const deptCode = v25.dept || v26?.dept || (code.startsWith('X') ? 'X' : 'LAIN');
          const deptName = deptNameMap.get(deptCode) || deptCode;
          const dAgg = getDeptAgg(deptCode);
          dAgg.totalNet2025 += v25.net;
          dAgg.totalNet2026 += net26;

          if (isPareto70) {
            paretoSkuCount++;
            paretoNet2025 += v25.net;
            paretoNet2026 += net26;
            dAgg.paretoSkuCount++;
            dAgg.paretoNet2025 += v25.net;
            dAgg.paretoNet2026 += net26;
            if (status === 'NAIK') {
              statusCounts.naik++;
              dAgg.naikCount++;
            } else if (status === 'TURUN') {
              statusCounts.turun++;
              dAgg.turunCount++;
            } else if (status === 'ZERO_2026') {
              statusCounts.zero2026++;
              dAgg.zero2026Count++;
            } else {
              statusCounts.stabil++;
            }
          } else {
            nonParetoSkuCount++;
            nonParetoNet2025 += v25.net;
            nonParetoNet2026 += net26;
            dAgg.nonParetoSkuCount++;
          }

          rows.push({
            rank2025: idx + 1,
            articleCode: code,
            articleName: v25.name || v26?.name || code,
            deptCode,
            deptName,
            group: isPareto70 ? 'PARETO_70' : 'NON_PARETO_30',
            qty2025: Math.round(v25.qty),
            net2025: Math.round(v25.net),
            share2025Pct: totalNet2025 > 0 ? (v25.net / totalNet2025) * 100 : 0,
            cumShare2025Pct: totalNet2025 > 0 ? (cum25 / totalNet2025) * 100 : 0,
            qty2026: Math.round(qty26),
            net2026: Math.round(net26),
            share2026Pct: totalNet2026 > 0 ? (net26 / totalNet2026) * 100 : 0,
            diffNet: Math.round(diffNet),
            growthPct: Number.isFinite(growthPct) ? growthPct : null,
            status,
            isPareto2026: pareto2026Set.has(code),
          });
        });

        const newStars2026: ParetoNewStar2026Row[] = [];
        let newStars2026Net = 0;
        for (const [code, v26] of valid2026) {
          if (!map2025.has(code)) {
            getDeptAgg(v26.dept || (code.startsWith('X') ? 'X' : 'LAIN')).totalNet2026 += v26.net;
          }
          if (pareto2026Set.has(code) && !pareto2025Set.has(code)) {
            const v25 = map2025.get(code);
            const net25 = v25 && v25.net > 0 ? v25.net : 0;
            const r26 = rank2026Map.get(code);
            const deptCode = v26.dept || v25?.dept || (code.startsWith('X') ? 'X' : 'LAIN');
            newStars2026Net += v26.net;
            newStars2026.push({
              rank2026: r26?.rank || 0,
              articleCode: code,
              articleName: v26.name || v25?.name || code,
              deptCode,
              deptName: deptNameMap.get(deptCode) || deptCode,
              qty2025: Math.round(v25?.qty || 0),
              net2025: Math.round(net25),
              qty2026: Math.round(v26.qty),
              net2026: Math.round(v26.net),
              share2026Pct: totalNet2026 > 0 ? (v26.net / totalNet2026) * 100 : 0,
              cumShare2026Pct: r26?.cumPct || 0,
              diffNet: Math.round(v26.net - net25),
              prevGroup: net25 > 0 ? 'NON_PARETO_30' : 'BARU_2026',
            });
          }
        }
        newStars2026.sort((a, b) => b.net2026 - a.net2026);

        const byDepartment: Pareto2025Vs2026DeptRow[] = Array.from(deptAgg.entries())
          .map(([deptCode, d]) => ({
            deptCode,
            deptName: d.deptName,
            paretoSkuCount: d.paretoSkuCount,
            nonParetoSkuCount: d.nonParetoSkuCount,
            paretoNet2025: Math.round(d.paretoNet2025),
            paretoNet2026: Math.round(d.paretoNet2026),
            paretoGrowthPct:
              d.paretoNet2025 > 0 ? ((d.paretoNet2026 - d.paretoNet2025) / d.paretoNet2025) * 100 : 0,
            zero2026Count: d.zero2026Count,
            naikCount: d.naikCount,
            turunCount: d.turunCount,
            totalNet2025: Math.round(d.totalNet2025),
            totalNet2026: Math.round(d.totalNet2026),
            totalGrowthPct:
              d.totalNet2025 > 0 ? ((d.totalNet2026 - d.totalNet2025) / d.totalNet2025) * 100 : 0,
          }))
          .filter((d) => d.paretoSkuCount > 0 || d.totalNet2025 > 0 || d.totalNet2026 > 0)
          .sort((a, b) => b.paretoNet2025 - a.paretoNet2025);

        state.final2026Pareto = {
          hasData: true,
          sourceSheet: 'FINAL 2026',
          period2025Label: 'Penjualan 2025',
          period2026Label: 'Penjualan 2026',
          totalNet2025: Math.round(totalNet2025),
          totalNet2026: Math.round(totalNet2026),
          totalGrowthPct: totalNet2025 > 0 ? ((totalNet2026 - totalNet2025) / totalNet2025) * 100 : 0,
          totalSkus2025: valid2025.length,
          totalSkus2026: valid2026.length,
          paretoSkuCount,
          paretoSkuSharePct: valid2025.length > 0 ? (paretoSkuCount / valid2025.length) * 100 : 0,
          paretoNet2025: Math.round(paretoNet2025),
          paretoShare2025Pct: totalNet2025 > 0 ? (paretoNet2025 / totalNet2025) * 100 : 0,
          paretoNet2026: Math.round(paretoNet2026),
          paretoShareOf2026Pct: totalNet2026 > 0 ? (paretoNet2026 / totalNet2026) * 100 : 0,
          paretoGrowthPct:
            paretoNet2025 > 0 ? ((paretoNet2026 - paretoNet2025) / paretoNet2025) * 100 : 0,
          nonParetoSkuCount,
          nonParetoNet2025: Math.round(nonParetoNet2025),
          nonParetoShare2025Pct: totalNet2025 > 0 ? (nonParetoNet2025 / totalNet2025) * 100 : 0,
          nonParetoNet2026: Math.round(nonParetoNet2026),
          nonParetoShareOf2026Pct: totalNet2026 > 0 ? (nonParetoNet2026 / totalNet2026) * 100 : 0,
          nonParetoGrowthPct:
            nonParetoNet2025 > 0 ? ((nonParetoNet2026 - nonParetoNet2025) / nonParetoNet2025) * 100 : 0,
          pareto2026SkuCount: pareto2026Set.size,
          statusCounts,
          newStars2026Count: newStars2026.length,
          newStars2026Net: Math.round(newStars2026Net),
          byDepartment,
          rows,
          newStars2026,
          lastSyncedAt: state.lastSyncedAt,
          rawRows2025,
          rawRows2026,
          mergedDuplicates2026: Math.max(0, rawRows2026 - valid2026.length),
          normalizedRows2025,
          xSkus2025Count,
          xSkus2026Count,
          xSkus2025Net: Math.round(xSkus2025Net),
          xSkus2026Net: Math.round(xSkus2026Net),
          sheetTotal2025Implied: sheetTotal2025Implied || Math.round(totalNet2025),
          sheetTotal2026Implied: sheetTotal2026Implied || Math.round(totalNet2026),
        };
      }
    }

    // Save disk cache for instant restarts
    try {
      ensureDataDir();
      fs.writeFileSync(
        CACHE_FILE,
        JSON.stringify({
          targets: state.targets,
          storeTargetRow: state.storeTargetRow,
          smtTargets: state.smtTargets,
          categories: state.categories,
          deadstockItems: state.deadstockItems,
          deadstockSummary: state.deadstockSummary,
          deadstockPeriodBanner: state.deadstockPeriodBanner,
          sheetSales: state.sheetSales,
          janMar2026ArticleSales: state.janMar2026ArticleSales,
          currentMonthSales: state.currentMonthSales,
          weeklyArticleSales: state.weeklyArticleSales,
          currentMonthHeader: state.currentMonthHeader,
          financingRecords: state.financingRecords,
          ruparupaRecords: state.ruparupaRecords,
          trenDesember: state.trenDesember,
          cluster2025vs2026: state.cluster2025vs2026,
          weeklySmt: state.weeklySmt,
          weeklyStore: state.weeklyStore,
          paymentTypeByMonth: state.paymentTypeByMonth,
          cashPointLatest: state.cashPointLatest,
          financingBySmt2026: state.financingBySmt2026,
          weeklyDailyExact: state.weeklyDailyExact,
          lastSyncedAt: state.lastSyncedAt,
        })
      );
      if (state.final2026Pareto) {
        fs.writeFileSync(FINAL_2026_CACHE_FILE, JSON.stringify(state.final2026Pareto));
      }
    } catch (err) {
      console.error('Cache write error:', err);
    }

    state.isSyncing = false;
    broadcastEvent('sync-complete', {
      lastSyncedAt: state.lastSyncedAt,
      totalTransactions: state.sheetSales.length + localEdits.addedSales.length,
    });
    console.log(
      `[Sheets Sync] Loaded ${parsedTargets.length} depts, ${parsedSmtTargets.length} SMT targets, ${parsedSales.length} sales, ${parsedCurrentMonthSales.length} current-month sales (${currentMonthHeader || 'N/A'}), ${parsedCategories.length} categories, ${parsedDeadstock.length} deadstock SKUs, ${parsedFinancing.length} financing tx, ${parsedRuparupa.length} RR tx, Tren Des 25 (${parsedTrenDesember.hasData ? parsedTrenDesember.totalTransactions + ' trx' : 'empty'}), Cluster 25v26 (${parsedCluster2025vs2026.departments.length} depts), Weekly SMT (${parsedWeeklySmt.hasData ? parsedWeeklySmt.smts.length + ' SMT, ' + parsedWeeklySmt.totalKamusCount + ' kamus' : 'empty'}).`
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal sinkronisasi spreadsheet';
    state.syncError = msg;
    console.error('[Sheets Sync Error]:', msg);
  } finally {
    state.isSyncing = false;
  }
}

function getEffectiveData() {
  // Clone targets and apply overrides
  const targets = state.targets.map((t) => {
    const clonedMonthly: Record<number, { netSales: number; target: number; achievementStr?: string }> = {};
    for (const [mKey, mVal] of Object.entries(t.monthly)) {
      clonedMonthly[Number(mKey)] = { ...mVal };
    }
    return { ...t, monthly: clonedMonthly };
  });

  const targetMap = new Map<string, DepartmentTarget>();
  for (const t of targets) {
    targetMap.set(t.deptCode, t);
  }

  for (const ov of localEdits.targetOverrides) {
    const t = targetMap.get(ov.deptCode);
    if (!t) continue;
    if (typeof ov.areaSqm === 'number') t.areaSqm = ov.areaSqm;
    if (typeof ov.category === 'string') t.category = ov.category;
    if (typeof ov.month === 'number' && typeof ov.target === 'number') {
      if (!t.monthly[ov.month]) {
        t.monthly[ov.month] = { netSales: 0, target: ov.target };
      } else {
        t.monthly[ov.month].target = ov.target;
      }
    }
  }

  // Merge categories (never overwrite a valid Core/Medium/High CMH with an empty value)
  const normalizeCmh = (raw?: string): string => {
    const u = String(raw || '').trim().toUpperCase();
    if (u === 'CORE') return 'Core';
    if (u === 'MEDIUM') return 'Medium';
    if (u === 'HIGH') return 'High';
    return String(raw || '').trim();
  };
  const isStdCmh = (raw?: string): boolean => {
    const u = String(raw || '').trim().toUpperCase();
    return u === 'CORE' || u === 'MEDIUM' || u === 'HIGH';
  };
  const resolveCategoryCmh = (c: CategoryItem): CategoryItem => {
    const resolved = normalizeCmh(c.cmh) || (isStdCmh(c.brandCategory) ? normalizeCmh(c.brandCategory) : '');
    return resolved === c.cmh ? c : { ...c, cmh: resolved };
  };

  const cleanDescKey = (raw?: string): string =>
    String(raw || '')
      .trim()
      .toUpperCase()
      .replace(/\s*\([^)]*\)\s*/g, ' ')
      .replace(/[^A-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const catByArticle = new Map<string, CategoryItem>();
  const catByDesc = new Map<string, CategoryItem>();
  const catByCleanDesc = new Map<string, CategoryItem>();
  const catByDescPrefix = new Map<string, CategoryItem>();

  const upsertCategory = (rawCat: CategoryItem, forceOverride = false) => {
    const c = resolveCategoryCmh(rawCat);
    const artKey = c.article.trim();
    const descKey = c.description.trim().toUpperCase();
    const cleanedKey = cleanDescKey(c.description);
    const hasStd = isStdCmh(c.cmh);

    if (artKey) {
      const prev = catByArticle.get(artKey);
      if (forceOverride || !prev || (!isStdCmh(prev.cmh) && (hasStd || (!prev.cmh && c.cmh)))) {
        catByArticle.set(artKey, c);
      }
    }
    if (descKey) {
      const prev = catByDesc.get(descKey);
      if (forceOverride || !prev || (!isStdCmh(prev.cmh) && (hasStd || (!prev.cmh && c.cmh)))) {
        catByDesc.set(descKey, c);
      }
      if (cleanedKey) {
        const prevClean = catByCleanDesc.get(cleanedKey);
        if (forceOverride || !prevClean || (!isStdCmh(prevClean.cmh) && (hasStd || (!prevClean.cmh && c.cmh)))) {
          catByCleanDesc.set(cleanedKey, c);
        }
      }
      if (descKey.length >= 24 && c.cmh) {
        const p36 = descKey.slice(0, 36);
        const p28 = descKey.slice(0, 28);
        const p24 = descKey.slice(0, 24);
        if (forceOverride || !catByDescPrefix.has(p36)) catByDescPrefix.set(p36, c);
        if (forceOverride || !catByDescPrefix.has(p28)) catByDescPrefix.set(p28, c);
        if (forceOverride || !catByDescPrefix.has(p24)) catByDescPrefix.set(p24, c);
      }
      if (cleanedKey.length >= 20 && c.cmh) {
        const cp28 = cleanedKey.slice(0, 28);
        const cp20 = cleanedKey.slice(0, 20);
        if (forceOverride || !catByDescPrefix.has(cp28)) catByDescPrefix.set(cp28, c);
        if (forceOverride || !catByDescPrefix.has(cp20)) catByDescPrefix.set(cp20, c);
      }
    }
  };

  for (const c of state.categories) {
    upsertCategory(c, false);
  }
  for (const c of localEdits.categoryEdits) {
    upsertCategory(c, true);
  }

  // Merge deadstock
  const dsMap = new Map<string, DeadstockItem>();
  for (const d of state.deadstockItems) {
    dsMap.set(`${d.deptCode}::${d.article || d.unit || d.rowIndex}`, { ...d });
  }
  for (const d of localEdits.deadstockEdits) {
    dsMap.set(`${d.deptCode}::${d.article || d.unit || d.rowIndex}`, { ...d });
  }

  // Merge sales (local added sales + sheet sales; deduplicate if already synced in sheet)
  const allSales = [...localEdits.addedSales, ...state.sheetSales];

  return {
    targets,
    targetMap,
    catByArticle,
    catByDesc,
    catByCleanDesc,
    catByDescPrefix,
    deadstockItems: Array.from(dsMap.values()),
    allSales,
  };
}

function normalizeDescForCmhMatch(raw?: string): string {
  return String(raw || '')
    .trim()
    .toUpperCase()
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/[^A-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCmhForSale(
  sale: SaleTransaction,
  catByArticle: Map<string, CategoryItem>,
  catByDesc: Map<string, CategoryItem>,
  catByDescPrefix?: Map<string, CategoryItem>
): string {
  const byCode = catByArticle.get(sale.articleCode);
  if (byCode?.cmh) return byCode.cmh;
  const upper = sale.articleName.toUpperCase();
  const byDesc = catByDesc.get(upper);
  if (byDesc?.cmh) return byDesc.cmh;
  // O(1) prefix fallback since DETAIL SALES truncates long article names around 36 chars
  if (catByDescPrefix && upper.length >= 24) {
    const byP36 = catByDescPrefix.get(upper.slice(0, 36));
    if (byP36?.cmh) return byP36.cmh;
    const byP28 = catByDescPrefix.get(upper.slice(0, 28));
    if (byP28?.cmh) return byP28.cmh;
  }
  return 'Other';
}

function getCmhForInventoryItem(
  item: DeadstockItem,
  catByArticle: Map<string, CategoryItem>,
  catByDesc: Map<string, CategoryItem>,
  catByCleanDesc: Map<string, CategoryItem>,
  catByDescPrefix: Map<string, CategoryItem>
): string {
  // 1. Prioritas Kolom E (article)
  const artE = String(item.article || '').trim();
  if (artE) {
    const byE = catByArticle.get(artE);
    if (byE?.cmh) return byE.cmh;
  }
  // 2. Fallback Kolom G (unit)
  const unitG = String(item.unit || '').trim();
  if (unitG) {
    const byG = catByArticle.get(unitG);
    if (byG?.cmh) return byG.cmh;
  }
  // 3. Fallback Kolom F (description) & Kolom H (unitDescription) exact match
  const descF = String(item.description || '').trim().toUpperCase();
  const descH = String(item.unitDescription || '').trim().toUpperCase();
  if (descF) {
    const byF = catByDesc.get(descF);
    if (byF?.cmh) return byF.cmh;
  }
  if (descH) {
    const byH = catByDesc.get(descH);
    if (byH?.cmh) return byH.cmh;
  }
  // 4. Fallback kombinasi deskripsi bersih (tanpa (P1/2), (U/3), tanda baca) & prefix match
  const cleanF = normalizeDescForCmhMatch(item.description);
  const cleanH = normalizeDescForCmhMatch(item.unitDescription);
  if (cleanF) {
    const byCleanF = catByCleanDesc.get(cleanF);
    if (byCleanF?.cmh) return byCleanF.cmh;
  }
  if (cleanH) {
    const byCleanH = catByCleanDesc.get(cleanH);
    if (byCleanH?.cmh) return byCleanH.cmh;
  }
  for (const rawStr of [descF, descH]) {
    if (rawStr.length >= 24) {
      const m36 = catByDescPrefix.get(rawStr.slice(0, 36));
      if (m36?.cmh) return m36.cmh;
      const m28 = catByDescPrefix.get(rawStr.slice(0, 28));
      if (m28?.cmh) return m28.cmh;
      const m24 = catByDescPrefix.get(rawStr.slice(0, 24));
      if (m24?.cmh) return m24.cmh;
    }
  }
  for (const cStr of [cleanF, cleanH]) {
    if (cStr.length >= 20) {
      const m28 = catByDescPrefix.get(cStr.slice(0, 28));
      if (m28?.cmh) return m28.cmh;
      const m20 = catByDescPrefix.get(cStr.slice(0, 20));
      if (m20?.cmh) return m20.cmh;
    }
  }
  return 'Other';
}

function detectLatestFullMonth(allSales: SaleTransaction[], fallbackMonth = 10): {
  activeYear: number;
  latestFullMonth: number;
  latestFullMonthName: string;
} {
  const ymStats = new Map<string, { year: number; month: number; days: Set<number>; maxDay: number }>();
  for (const s of allSales) {
    if (!Number.isFinite(s.year) || s.year < 2020 || s.month < 1 || s.month > 12) continue;
    const key = `${s.year}-${s.month}`;
    let entry = ymStats.get(key);
    if (!entry) {
      entry = { year: s.year, month: s.month, days: new Set<number>(), maxDay: 0 };
      ymStats.set(key, entry);
    }
    const day = parseInt(String(s.transdate || '').split('/')[0], 10);
    if (Number.isFinite(day) && day >= 1 && day <= 31) {
      entry.days.add(day);
      if (day > entry.maxDay) entry.maxDay = day;
    }
  }

  const sortedYm = Array.from(ymStats.values()).sort((a, b) =>
    a.year !== b.year ? b.year - a.year : b.month - a.month
  );

  // A month is closed (sudah tutup 1 bulan) when DETAIL SALES either:
  // 1) covers the full month up to end-of-month, OR
  // 2) already contains sales in a subsequent month (proving the earlier month has rolled over).
  for (const item of sortedYm) {
    const daysInMonth = new Date(item.year, item.month, 0).getDate();
    const hasLaterMonthInSheet = sortedYm.some(
      (other) => other.year > item.year || (other.year === item.year && other.month > item.month)
    );
    const hasFullMonthCoverage =
      item.maxDay >= daysInMonth - 1 && item.days.size >= Math.max(20, daysInMonth - 4);
    const hasClosedByRollover = hasLaterMonthInSheet && item.days.size >= 15;

    if (hasFullMonthCoverage || hasClosedByRollover) {
      return {
        activeYear: item.year,
        latestFullMonth: item.month,
        latestFullMonthName: MONTH_FULL_ID[item.month] || `Bulan ${item.month}`,
      };
    }
  }

  const fallbackYear = sortedYm[0]?.year || 2026;
  const fallbackM = sortedYm[0]?.month || fallbackMonth || 10;
  return {
    activeYear: fallbackYear,
    latestFullMonth: fallbackM,
    latestFullMonthName: MONTH_FULL_ID[fallbackM] || 'Oktober',
  };
}

function searchProductsInPeriod(params: {
  dept: string;
  cmh: string;
  periode?: string;
  topProdRange?: 'ytd' | 'month';
  query: string;
}) {
  const { catByArticle, catByDesc, catByDescPrefix, allSales } = getEffectiveData();
  const rawDeptParam = (params.dept || 'BA').trim().toUpperCase();
  const selectedDept = rawDeptParam === 'ALL' ? 'ALL' : normalizeDeptCode2026(rawDeptParam);
  const selectedCmh = params.cmh || 'Semua CMH';
  const isAllDepts = selectedDept === 'ALL';
  const rawQuery = params.query.trim().toLowerCase();
  const tokens = rawQuery.split(/\s+/).filter(Boolean);

  const { activeYear, latestFullMonth } = detectLatestFullMonth(allSales, 10);
  const rawPeriode = String(params.periode || '').trim().toUpperCase();
  const parsedMonth = rawPeriode && rawPeriode !== 'YTD' ? parseInt(rawPeriode, 10) : 0;
  const isSearchYtd = rawPeriode === 'YTD' && params.topProdRange === 'ytd';
  const targetMonth =
    parsedMonth >= 1 && parsedMonth <= 12 ? parsedMonth : latestFullMonth;
  const targetMonthLabel = isSearchYtd
    ? 'YTD'
    : MONTH_NAMES_ID[targetMonth] || `Bln ${targetMonth}`;

  const prodTotals = new Map<string, { code: string; name: string; qty: number; value: number }>();
  let periodTotalSales = 0;
  const hasJanMar2026Articles = state.janMar2026ArticleSales.length > 0;
  const KELS_SET_SEARCH = new Set(['DA', 'DB', 'DC', 'DD']);
  const FASHION_SET_SEARCH = new Set(['FA', 'FB']);

  // Months 1..3 from sheet 2025 MINUS DES (Cols I–O) when available
  if (hasJanMar2026Articles && (isSearchYtd || (targetMonth >= 1 && targetMonth <= 3))) {
    for (const a of state.janMar2026ArticleSales) {
      const include = isSearchYtd ? a.month >= 1 && a.month <= Math.min(3, latestFullMonth) : a.month === targetMonth;
      if (!include) continue;
      if (!isAllDepts) {
        const matchesDept =
          a.dept === selectedDept ||
          (KELS_SET_SEARCH.has(selectedDept) && a.oldCode === 'L') ||
          (FASHION_SET_SEARCH.has(selectedDept) && a.oldCode === 'AS');
        if (!matchesDept) continue;
      }
      if (selectedCmh !== 'Semua CMH') {
        const fakeSale = { articleCode: a.articleCode, articleName: a.articleName } as SaleTransaction;
        const c = getCmhForSale(fakeSale, catByArticle, catByDesc, catByDescPrefix);
        if (c.toLowerCase() !== selectedCmh.toLowerCase()) continue;
      }
      periodTotalSales += a.netSales;
      const key = a.articleCode || a.articleName;
      const existing = prodTotals.get(key);
      if (existing) {
        existing.qty += a.qty;
        existing.value += a.netSales;
      } else {
        prodTotals.set(key, {
          code: a.articleCode,
          name: a.articleName,
          qty: a.qty,
          value: a.netSales,
        });
      }
    }
  }

  for (const s of allSales) {
    if (hasJanMar2026Articles && s.month >= 1 && s.month <= 3) continue;
    const sDept = normalizeDeptCode2026(s.dept);
    if (!isAllDepts && sDept !== selectedDept) continue;
    if (selectedCmh !== 'Semua CMH') {
      const c = getCmhForSale(s, catByArticle, catByDesc, catByDescPrefix);
      if (c.toLowerCase() !== selectedCmh.toLowerCase()) continue;
    }
    if (s.year !== activeYear) continue;
    const include = isSearchYtd
      ? s.month >= 1 && s.month <= latestFullMonth
      : s.month === targetMonth;
    if (!include) continue;

    const netAmt = s.amount / 1.11;
    periodTotalSales += netAmt;
    const key = s.articleCode || s.article;
    const existing = prodTotals.get(key);
    if (existing) {
      existing.qty += s.quantity;
      existing.value += netAmt;
    } else {
      prodTotals.set(key, {
        code: s.articleCode,
        name: s.articleName || s.article,
        qty: s.quantity,
        value: netAmt,
      });
    }
  }

  const matched = Array.from(prodTotals.values())
    .filter((p) => {
      if (tokens.length === 0) return true;
      const hay = `${p.code} ${p.name}`.toLowerCase();
      return hay.includes(rawQuery) || tokens.every((t) => hay.includes(t));
    })
    .sort((a, b) => b.value - a.value);

  const rows = matched.slice(0, 100).map((p, idx) => ({
    rank: idx + 1,
    articleCode: p.code,
    articleName: p.name,
    qty: p.qty,
    value: p.value,
    contributionPct: periodTotalSales > 0 ? (p.value / periodTotalSales) * 100 : 0,
  }));

  return {
    month: isSearchYtd ? 0 : targetMonth,
    monthLabel: targetMonthLabel,
    year: activeYear,
    totalMatches: matched.length,
    rows,
  };
}

function computeDashboard(params: {
  dept: string;
  cmh: string;
  periode: string;
  dsType: 'DS3' | 'DS6' | 'DS12';
  topProdRange: 'ytd' | 'month';
}): DashboardPayload {
  const { targets, targetMap, catByArticle, catByDesc, catByCleanDesc, catByDescPrefix, deadstockItems, allSales } = getEffectiveData();

  const rawDeptParam = (params.dept || 'BA').trim().toUpperCase();
  const selectedDept = rawDeptParam === 'ALL' ? 'ALL' : normalizeDeptCode2026(rawDeptParam);
  const selectedCmh = params.cmh || 'Semua CMH';
  // Build list of available months from TARGET 2026 + sales
  const availableMonths = new Set<number>();
  for (let m = 1; m <= 10; m++) availableMonths.add(m);
  if (state.storeTargetRow) {
    for (const mKey of Object.keys(state.storeTargetRow.monthly)) {
      const mNum = Number(mKey);
      if (mNum >= 1 && mNum <= 12) availableMonths.add(mNum);
    }
  }
  for (const t of targets) {
    for (const mKey of Object.keys(t.monthly)) {
      const mNum = Number(mKey);
      if (mNum >= 1 && mNum <= 12) availableMonths.add(mNum);
    }
  }
  for (const s of allSales) {
    if (s.month >= 1 && s.month <= 12) availableMonths.add(s.month);
  }
  const sortedMonths = Array.from(availableMonths).sort((a, b) => a - b);

  // Detect latest full closed month early so 'AUTO' periode resolves dynamically
  const detectedLatestFull = detectLatestFullMonth(allSales, sortedMonths[sortedMonths.length - 1] || 11);
  const rawPeriodeParam = (params.periode || '').trim().toUpperCase();
  const selectedPeriode =
    !rawPeriodeParam || rawPeriodeParam === 'AUTO'
      ? String(detectedLatestFull.latestFullMonth)
      : params.periode;
  const dsType = params.dsType || 'DS3';
  const topProdRange: 'ytd' | 'month' = params.topProdRange === 'month' ? 'month' : 'ytd';

  const isAllDepts = selectedDept === 'ALL';
  const isYtd = selectedPeriode === 'YTD';
  const periodMonth = isYtd ? 0 : parseInt(selectedPeriode, 10) || detectedLatestFull.latestFullMonth;
  const isPreMigrationPeriod = !isYtd && periodMonth >= 1 && periodMonth <= 3;
  const periodLabel = isYtd ? 'YTD 2026' : MONTH_NAMES_ID[periodMonth] || `Bln ${periodMonth}`;

  // Department sales (with CMH filter supported for all departments)
  const matchesDeptAndCmh = (s: SaleTransaction): boolean => {
    const sDept = normalizeDeptCode2026(s.dept);
    if (!isAllDepts && sDept !== selectedDept) return false;
    if (selectedCmh !== 'Semua CMH') {
      const c = getCmhForSale(s, catByArticle, catByDesc, catByDescPrefix);
      if (c.toLowerCase() !== selectedCmh.toLowerCase()) return false;
    }
    return true;
  };

  // Strictly NET SALES for all Store, Department, and Monthly Table achievements
  // Priority: TARGET 2026 Net Sales (+ local added net sales) when available; fallback to DETAIL SALES / 1.11 for any new/unlisted month.
  const localSalesNetByDeptMonth: Record<string, Record<number, number>> = {};
  const localStoreNetByMonth: Record<number, number> = {};
  for (const s of localEdits.addedSales) {
    const sDept = normalizeDeptCode2026(s.dept);
    const netAmt = s.amount / 1.11;
    if (!localSalesNetByDeptMonth[sDept]) localSalesNetByDeptMonth[sDept] = {};
    localSalesNetByDeptMonth[sDept][s.month] = (localSalesNetByDeptMonth[sDept][s.month] || 0) + netAmt;
    localStoreNetByMonth[s.month] = (localStoreNetByMonth[s.month] || 0) + netAmt;
  }

  const detailStoreNetByMonth: Record<number, number> = {};
  const detailDeptNetByMonth: Record<string, Record<number, number>> = {};
  const filteredDetailNetByMonth: Record<number, number> = {};

  for (const s of allSales) {
    const sDept = normalizeDeptCode2026(s.dept);
    const netAmt = s.amount / 1.11;
    detailStoreNetByMonth[s.month] = (detailStoreNetByMonth[s.month] || 0) + netAmt;
    if (!detailDeptNetByMonth[sDept]) detailDeptNetByMonth[sDept] = {};
    detailDeptNetByMonth[sDept][s.month] = (detailDeptNetByMonth[sDept][s.month] || 0) + netAmt;

    if (matchesDeptAndCmh(s)) {
      filteredDetailNetByMonth[s.month] = (filteredDetailNetByMonth[s.month] || 0) + netAmt;
    }
  }

  const deptSalesByMonth: Record<number, number> = {};
  const allDeptSalesByMonth: Record<string, Record<number, number>> = {};
  const storeSalesByMonthMap: Record<number, number> = {};

  for (const m of sortedMonths) {
    const baseStoreNet = state.storeTargetRow?.monthly[m]?.netSales;
    const localStoreNet = localStoreNetByMonth[m] || 0;
    storeSalesByMonthMap[m] =
      typeof baseStoreNet === 'number' && baseStoreNet > 0
        ? baseStoreNet + localStoreNet
        : detailStoreNetByMonth[m] || 0;

    for (const t of targets) {
      if (!allDeptSalesByMonth[t.deptCode]) allDeptSalesByMonth[t.deptCode] = {};
      const baseDeptNet = t.monthly[m]?.netSales;
      const localDeptNet = localSalesNetByDeptMonth[t.deptCode]?.[m] || 0;
      allDeptSalesByMonth[t.deptCode][m] =
        typeof baseDeptNet === 'number' && baseDeptNet > 0
          ? baseDeptNet + localDeptNet
          : detailDeptNetByMonth[t.deptCode]?.[m] || 0;
    }

    // Include any extra dept present only in DETAIL SALES
    for (const [dCode, byM] of Object.entries(detailDeptNetByMonth)) {
      if (!allDeptSalesByMonth[dCode]) allDeptSalesByMonth[dCode] = {};
      if (!(allDeptSalesByMonth[dCode][m] > 0) && byM[m] > 0) {
        allDeptSalesByMonth[dCode][m] = byM[m];
      }
    }

    if (selectedCmh === 'Semua CMH') {
      deptSalesByMonth[m] = isAllDepts
        ? storeSalesByMonthMap[m] || 0
        : allDeptSalesByMonth[selectedDept]?.[m] || 0;
    } else {
      deptSalesByMonth[m] = filteredDetailNetByMonth[m] || 0;
    }
  }

  // Store total NET sales & target for selected period
  let storeSalesNet = 0;
  if (isYtd) {
    for (const m of sortedMonths) {
      storeSalesNet += storeSalesByMonthMap[m] || 0;
    }
  } else {
    storeSalesNet = storeSalesByMonthMap[periodMonth] || 0;
  }

  let storeTarget = 0;
  if (state.storeTargetRow) {
    if (isYtd) {
      storeTarget = sortedMonths.reduce(
        (sum, m) => sum + (state.storeTargetRow?.monthly[m]?.target || 0),
        0
      );
      for (const ov of localEdits.targetOverrides) {
        if (typeof ov.month === 'number' && typeof ov.target === 'number') {
          const orig = state.targets.find((t) => t.deptCode === ov.deptCode)?.monthly[ov.month]?.target || 0;
          storeTarget += ov.target - orig;
        }
      }
    } else {
      storeTarget = state.storeTargetRow.monthly[periodMonth]?.target || 0;
      for (const ov of localEdits.targetOverrides) {
        if (ov.month === periodMonth && typeof ov.target === 'number') {
          const orig = state.targets.find((t) => t.deptCode === ov.deptCode)?.monthly[periodMonth]?.target || 0;
          storeTarget += ov.target - orig;
        }
      }
    }
  } else {
    storeTarget = targets.reduce((sum, t) => {
      if (isYtd) {
        return sum + sortedMonths.reduce((ms, m) => ms + (t.monthly[m]?.target || 0), 0);
      }
      return sum + (t.monthly[periodMonth]?.target || 0);
    }, 0);
  }

  const storeAchievementPct = storeTarget > 0 ? (storeSalesNet / storeTarget) * 100 : 0;

  const selectedTargetRow = targetMap.get(selectedDept);
  const deptName = isAllDepts
    ? 'Semua Departemen'
    : isPreMigrationPeriod && selectedTargetRow?.oldCodeLabel && selectedTargetRow?.oldDeptName
      ? `${selectedTargetRow.oldCodeLabel} · ${selectedTargetRow.oldDeptName}`
      : DEPT_NAMES[selectedDept] || selectedTargetRow?.deptName || selectedDept;

  // Selected dept NET sales & target for selected period
  let deptPeriodSalesNet = 0;
  let deptPeriodTarget = 0;
  if (isYtd) {
    for (const m of sortedMonths) {
      deptPeriodSalesNet += deptSalesByMonth[m] || 0;
      if (isAllDepts) {
        deptPeriodTarget = storeTarget;
      } else {
        deptPeriodTarget += targetMap.get(selectedDept)?.monthly[m]?.target || 0;
      }
    }
  } else {
    deptPeriodSalesNet = deptSalesByMonth[periodMonth] || 0;
    deptPeriodTarget = isAllDepts
      ? storeTarget
      : targetMap.get(selectedDept)?.monthly[periodMonth]?.target || 0;
  }
  const deptAchievementPct = deptPeriodTarget > 0 ? (deptPeriodSalesNet / deptPeriodTarget) * 100 : 0;

  // Concept-aware SQM helpers:
  // - Jan–Mar 2026 (months 1..3): Konsep 2025 (LUASAN SEBELUM = 6.825,37 m² & kode/nama departemen 2025)
  // - Apr–Des 2026 (months 4..12): Konsep 2026 (LUASAN SESUDAH = 2.801,18 m² & kode/nama departemen 2026)
  // - KELS (DA, DB, DC, DD — formerly L · Beauty Commercial): combines DA+DB+DC+DD sales over the KELS area
  const KELS_CODES_SET = new Set(['DA', 'DB', 'DC', 'DD']);
  const getDeptSalesForSqmMonth = (deptCode: string, m: number): number => {
    if (KELS_CODES_SET.has(deptCode)) {
      return (
        (allDeptSalesByMonth['DA']?.[m] || 0) +
        (allDeptSalesByMonth['DB']?.[m] || 0) +
        (allDeptSalesByMonth['DC']?.[m] || 0) +
        (allDeptSalesByMonth['DD']?.[m] || 0)
      );
    }
    return allDeptSalesByMonth[deptCode]?.[m] || 0;
  };
  const getDeptTargetForSqmMonth = (deptCode: string, m: number): number => {
    if (KELS_CODES_SET.has(deptCode)) {
      return (
        (targetMap.get('DA')?.monthly[m]?.target || 0) +
        (targetMap.get('DB')?.monthly[m]?.target || 0) +
        (targetMap.get('DC')?.monthly[m]?.target || 0) +
        (targetMap.get('DD')?.monthly[m]?.target || 0)
      );
    }
    return targetMap.get(deptCode)?.monthly[m]?.target || 0;
  };
  const getDeptSqmForMonth = (t: DepartmentTarget, m: number): number => {
    const sqm25 =
      t.areaSqm2025 && t.areaSqm2025 > 0
        ? t.areaSqm2025
        : DEPT_CONCEPT_2025_DEFAULT[t.deptCode]?.sqm2025 || t.areaSqm;
    const sqm26 = t.areaSqm;
    return m >= 1 && m <= 3 ? sqm25 : sqm26;
  };

  const storeSqm2026 =
    state.storeTargetRow?.areaSqm && state.storeTargetRow.areaSqm > 0
      ? state.storeTargetRow.areaSqm
      : STORE_SQM_2026_DEFAULT;
  const storeSqm2025 =
    state.storeTargetRow?.areaSqm2025 && state.storeTargetRow.areaSqm2025 > 0
      ? state.storeTargetRow.areaSqm2025
      : STORE_SQM_2025_DEFAULT;
  const getStoreSqmForMonth = (m: number): number => (m >= 1 && m <= 3 ? storeSqm2025 : storeSqm2026);

  // Productivity SQM: Net Sales / Active Concept Area SQM
  const rankedDepts = targets
    .filter((t) => t.areaSqm > 0 || (t.areaSqm2025 && t.areaSqm2025 > 0))
    .map((t) => {
      let productivitySqm = 0;
      let activeAreaSqm = t.areaSqm;
      if (isYtd) {
        let sumMonthlyProd = 0;
        for (const m of sortedMonths) {
          const mSqm = getDeptSqmForMonth(t, m);
          const mSales = getDeptSalesForSqmMonth(t.deptCode, m);
          if (mSqm > 0) sumMonthlyProd += mSales / mSqm;
        }
        productivitySqm = sumMonthlyProd / Math.max(1, sortedMonths.length);
        activeAreaSqm = t.areaSqm;
      } else {
        activeAreaSqm = getDeptSqmForMonth(t, periodMonth);
        const mSales = getDeptSalesForSqmMonth(t.deptCode, periodMonth);
        productivitySqm = activeAreaSqm > 0 ? mSales / activeAreaSqm : 0;
      }
      const displayName =
        isPreMigrationPeriod && t.oldCodeLabel && t.oldDeptName
          ? `${t.oldCodeLabel} · ${t.oldDeptName}`
          : t.deptCode === 'DA'
            ? 'KELS (DA–DD)'
            : t.deptName;
      return {
        rank: 0,
        deptCode: t.deptCode,
        deptName: displayName,
        productivitySqm,
        areaSqm: activeAreaSqm,
      };
    })
    .sort((a, b) => b.productivitySqm - a.productivitySqm)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const storeAreaSqm = isPreMigrationPeriod ? storeSqm2025 : storeSqm2026;

  let storeProdSqmForPeriod = 0;
  if (isYtd) {
    let sumStoreMonthlyProd = 0;
    for (const m of sortedMonths) {
      const mStoreSqm = getStoreSqmForMonth(m);
      const mStoreSales = storeSalesByMonthMap[m] || 0;
      if (mStoreSqm > 0) sumStoreMonthlyProd += mStoreSales / mStoreSqm;
    }
    storeProdSqmForPeriod = sumStoreMonthlyProd / Math.max(1, sortedMonths.length);
  } else {
    storeProdSqmForPeriod = storeAreaSqm > 0 ? storeSalesNet / storeAreaSqm : 0;
  }

  const prodLookupCode = KELS_CODES_SET.has(selectedDept) ? 'DA' : selectedDept;
  const currentProd = isAllDepts
    ? storeProdSqmForPeriod
    : rankedDepts.find((d) => d.deptCode === prodLookupCode)?.productivitySqm || 0;

  // Deadstock calculation
  const deptDeadstockAll = deadstockItems.filter((d) => isAllDepts || d.deptCode === selectedDept);
  const filteredDsItems = deptDeadstockAll.filter((d) => {
    if (dsType === 'DS3') return d.ds3 === 'Y';
    if (dsType === 'DS6') return d.ds6 === 'Y';
    return d.ds12 === 'Y';
  });
  filteredDsItems.sort((a, b) => b.stockQty - a.stockQty);

  const summaryMatch = state.deadstockSummary.find((s) => s.deptCode === selectedDept);
  const allSkuCount = isAllDepts
    ? state.deadstockSummary.reduce((s, x) => s + x.allSku, 0) || deptDeadstockAll.length
    : Math.max(summaryMatch?.allSku || 0, deptDeadstockAll.length);
  const dsSkuCount = filteredDsItems.length;
  const pctSkuDs = allSkuCount > 0 ? (dsSkuCount / allSkuCount) * 100 : 0;
  const totalDsStock = filteredDsItems.reduce((s, d) => s + d.stockQty, 0);
  const dsLabel = dsType === 'DS3' ? 'DS 3 BLN' : dsType === 'DS6' ? 'DS 6 BLN' : 'DS 12 BLN';

  // If article (col E) is a part (has col G Unit / col H Unit Description), display Unit & Unit Description
  // and deduplicate parts sharing the same Unit, while preserving SKU count from col E.
  const displayDsMap = new Map<string, DeadstockItem>();
  for (const d of filteredDsItems) {
    const hasUnit = Boolean(d.unit && d.unit.trim());
    const displayArticle = hasUnit ? d.unit!.trim() : d.article;
    const displayDesc =
      hasUnit && d.unitDescription && d.unitDescription.trim()
        ? d.unitDescription.trim()
        : d.description;
    const key = `${d.deptCode}::${displayArticle}`;
    const existing = displayDsMap.get(key);
    if (existing) {
      existing.stockQty = Math.min(existing.stockQty, d.stockQty);
      if (!existing.imageUrl && d.imageUrl) {
        existing.imageUrl = d.imageUrl;
      }
    } else {
      displayDsMap.set(key, {
        ...d,
        article: displayArticle,
        description: displayDesc,
      });
    }
  }
  const displayDsItems = Array.from(displayDsMap.values()).sort((a, b) => b.stockQty - a.stockQty);

  // Detect latest month that has closed a full 1 month (penjualan bulan sebelumnya ketika sudah tutup 1 bulan)
  const {
    activeYear: topProdActiveYear,
    latestFullMonth,
    latestFullMonthName,
  } = detectLatestFullMonth(allSales, sortedMonths[sortedMonths.length - 1] || 10);
  const cmhPeriodLabel = MONTH_SHORT_ID[latestFullMonth]
    ? `${MONTH_SHORT_ID[latestFullMonth]} ${String(topProdActiveYear).slice(-2)}`
    : MONTH_NAMES_ID[latestFullMonth] || `Bln ${latestFullMonth}`;

  // CMH Composition: enabled for ALL departments, strictly calculated on previous closed full month (latestFullMonth)
  let cmhCore = 0;
  let cmhMedium = 0;
  let cmhHigh = 0;

  for (const s of allSales) {
    if (!isAllDepts && s.dept !== selectedDept) continue;
    if (s.year !== topProdActiveYear || s.month !== latestFullMonth) continue;
    const netAmt = s.amount / 1.11;
    const c = getCmhForSale(s, catByArticle, catByDesc, catByDescPrefix).toLowerCase();
    if (c === 'core') cmhCore += netAmt;
    else if (c === 'medium') cmhMedium += netAmt;
    else if (c === 'high') cmhHigh += netAmt;
  }
  const cmhTotal = cmhCore + cmhMedium + cmhHigh;
  const hasCmhData = cmhTotal > 0;
  const cmhItems = [
    {
      label: 'Core',
      amount: cmhCore,
      pct: cmhTotal > 0 ? (cmhCore / cmhTotal) * 100 : 0,
      color: '#1e4b7a',
    },
    {
      label: 'Medium',
      amount: cmhMedium,
      pct: cmhTotal > 0 ? (cmhMedium / cmhTotal) * 100 : 0,
      color: '#d97706',
    },
    {
      label: 'High',
      amount: cmhHigh,
      pct: cmhTotal > 0 ? (cmhHigh / cmhTotal) * 100 : 0,
      color: '#3b9b74',
    },
  ];

  // Inventory CMH from DEADSTOCK UPDATE (all inventory items regardless of K/L/M being N or Y)
  // Deduplicates multi-part items sharing the same Unit (Col G) and resolves CMH via Col E -> Col G -> Col F/H -> clean/prefix combinations
  const inventoryCmhByKey = new Map<string, string>();
  for (const d of deptDeadstockAll) {
    const hasUnit = Boolean(d.unit && d.unit.trim());
    const invKey = `${d.deptCode}::${hasUnit ? d.unit!.trim() : d.article.trim()}`;
    const resolvedCmh = getCmhForInventoryItem(
      d,
      catByArticle,
      catByDesc,
      catByCleanDesc,
      catByDescPrefix
    ).toLowerCase();
    const isStd = resolvedCmh === 'core' || resolvedCmh === 'medium' || resolvedCmh === 'high';
    const existing = inventoryCmhByKey.get(invKey);
    if (!existing || (existing === 'other' && isStd)) {
      inventoryCmhByKey.set(invKey, isStd ? resolvedCmh : 'other');
    }
  }

  let invCore = 0;
  let invMedium = 0;
  let invHigh = 0;
  for (const c of inventoryCmhByKey.values()) {
    if (c === 'core') invCore += 1;
    else if (c === 'medium') invMedium += 1;
    else if (c === 'high') invHigh += 1;
  }
  const invTotal = invCore + invMedium + invHigh;
  const inventoryCmhItems = [
    {
      label: 'Core',
      amount: invCore,
      pct: invTotal > 0 ? (invCore / invTotal) * 100 : 0,
      color: '#1e4b7a',
    },
    {
      label: 'Medium',
      amount: invMedium,
      pct: invTotal > 0 ? (invMedium / invTotal) * 100 : 0,
      color: '#d97706',
    },
    {
      label: 'High',
      amount: invHigh,
      pct: invTotal > 0 ? (invHigh / invTotal) * 100 : 0,
      color: '#3b9b74',
    },
  ];

  // Top 5 Sales People (Karyawan) — strictly NET SALES (AMOUNT / 1.11)
  const karyTotals = new Map<string, number>();
  let totalPeriodDeptSales = 0;
  for (const s of allSales) {
    if (!matchesDeptAndCmh(s)) continue;
    if (!isYtd && s.month !== periodMonth) continue;
    const netAmt = s.amount / 1.11;
    totalPeriodDeptSales += netAmt;
    if (s.karyawan) {
      karyTotals.set(s.karyawan, (karyTotals.get(s.karyawan) || 0) + netAmt);
    }
  }
  const topSalesPeopleItems = Array.from(karyTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([rawName, amount], idx) => {
      const parts = rawName.split(' - ');
      const displayName = parts.length > 1 ? parts.slice(1).join(' - ').trim() : rawName;
      return {
        rank: idx + 1,
        name: displayName,
        fullName: rawName,
        amount,
        pct: totalPeriodDeptSales > 0 ? (amount / totalPeriodDeptSales) * 100 : 0,
      };
    });

  // Monthly Table (Jan..Okt + any Nov/Des) & YTD
  const monthlyRows = sortedMonths.map((m) => {
    const salesGross = deptSalesByMonth[m] || 0;
    let target = 0;
    if (isAllDepts) {
      target =
        state.storeTargetRow?.monthly[m]?.target ||
        targets.reduce((sum, t) => sum + (t.monthly[m]?.target || 0), 0);
      for (const ov of localEdits.targetOverrides) {
        if (ov.month === m && typeof ov.target === 'number') {
          const orig = state.targets.find((t) => t.deptCode === ov.deptCode)?.monthly[m]?.target || 0;
          target += ov.target - orig;
        }
      }
    } else {
      target = targetMap.get(selectedDept)?.monthly[m]?.target || 0;
    }
    return {
      month: m,
      label: MONTH_NAMES_ID[m] || `Bln ${m}`,
      salesGross,
      target,
      achievementPct: target > 0 ? (salesGross / target) * 100 : 0,
    };
  });

  const ytdSalesGross = monthlyRows.reduce((s, r) => s + r.salesGross, 0);
  const ytdTarget = monthlyRows.reduce((s, r) => s + r.target, 0);
  const ytdMonthList = monthlyRows.map((r) => MONTH_SHORT_ID[r.month] || r.label).join(', ');

  // Sync Top 5 Kontribusi Produk month with selected Periode dropdown (fallback to latest full month if YTD)
  const selectedTopProdMonth =
    !isYtd && periodMonth >= 1 && periodMonth <= 12 ? periodMonth : latestFullMonth;
  const selectedTopProdMonthLabel =
    MONTH_NAMES_ID[selectedTopProdMonth] || `Bln ${selectedTopProdMonth}`;
  const selectedTopProdMonthFull =
    MONTH_FULL_ID[selectedTopProdMonth] || selectedTopProdMonthLabel;

  // Top 5 Kontribusi Produk (YTD = Jan s/d latest full month, Month = selected Periode month)
  // Jan–Mar 2026 uses sheet 2025 MINUS DES (Cols I–O) when available; Apr–Des 2026 uses DETAIL SALES / 1.11
  const prodTotals = new Map<string, { code: string; name: string; value: number }>();
  let prodRangeTotal = 0;
  const hasJanMar2026Articles = state.janMar2026ArticleSales.length > 0;
  const FASHION_CODES_SET = new Set(['FA', 'FB']);

  if (
    hasJanMar2026Articles &&
    (topProdRange === 'ytd' || (selectedTopProdMonth >= 1 && selectedTopProdMonth <= 3))
  ) {
    for (const a of state.janMar2026ArticleSales) {
      const include =
        topProdRange === 'ytd'
          ? a.month >= 1 && a.month <= Math.min(3, latestFullMonth)
          : a.month === selectedTopProdMonth;
      if (!include) continue;
      if (!isAllDepts) {
        const matchesDept =
          a.dept === selectedDept ||
          (KELS_CODES_SET.has(selectedDept) && a.oldCode === 'L') ||
          (FASHION_CODES_SET.has(selectedDept) && a.oldCode === 'AS');
        if (!matchesDept) continue;
      }
      if (selectedCmh !== 'Semua CMH') {
        const fakeSale = { articleCode: a.articleCode, articleName: a.articleName } as SaleTransaction;
        const c = getCmhForSale(fakeSale, catByArticle, catByDesc, catByDescPrefix);
        if (c.toLowerCase() !== selectedCmh.toLowerCase()) continue;
      }
      prodRangeTotal += a.netSales;
      const key = a.articleCode || a.articleName;
      const existing = prodTotals.get(key);
      if (existing) {
        existing.value += a.netSales;
      } else {
        prodTotals.set(key, {
          code: a.articleCode,
          name: a.articleName,
          value: a.netSales,
        });
      }
    }
  }

  for (const s of allSales) {
    if (hasJanMar2026Articles && s.month >= 1 && s.month <= 3) continue;
    if (!matchesDeptAndCmh(s)) continue;
    if (s.year !== topProdActiveYear) continue;
    const include =
      topProdRange === 'ytd'
        ? s.month >= 1 && s.month <= latestFullMonth
        : s.month === selectedTopProdMonth;
    if (!include) continue;
    const netAmt = s.amount / 1.11;
    prodRangeTotal += netAmt;
    const key = s.articleCode || s.article;
    const existing = prodTotals.get(key);
    if (existing) {
      existing.value += netAmt;
    } else {
      prodTotals.set(key, {
        code: s.articleCode,
        name: s.articleName || s.article,
        value: netAmt,
      });
    }
  }

  const topProdRows = Array.from(prodTotals.values())
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map((p, idx) => ({
      rank: idx + 1,
      articleCode: p.code,
      articleName: p.name,
      value: p.value,
      contributionPct: prodRangeTotal > 0 ? (p.value / prodRangeTotal) * 100 : 0,
    }));

  const topProdSubtitle =
    topProdRange === 'ytd'
      ? `Akumulasi YTD Jan–${MONTH_SHORT_ID[latestFullMonth] || latestFullMonthName} ${topProdActiveYear}`
      : `Bulan ${selectedTopProdMonthFull} ${topProdActiveYear}`;

  // Metadata lists for filters & autocomplete: Store (ALL) first, regular depts next, AJ & AL at the very bottom
  const bottomDeptOrder = ['AJ', 'AL'];
  const regularTargetDepts = targets.filter((t) => !bottomDeptOrder.includes(t.deptCode));
  const bottomTargetDepts = bottomDeptOrder
    .map((code) => targets.find((t) => t.deptCode === code))
    .filter((t): t is DepartmentTarget => Boolean(t));

  const deptOptions: DepartmentOption[] = [
    {
      code: 'ALL',
      name: 'Store',
      label: 'Store',
      category: 'ALL',
      areaSqm: storeAreaSqm,
    },
    ...[...regularTargetDepts, ...bottomTargetDepts].map((t) => {
      const use25Label = isPreMigrationPeriod && t.oldCodeLabel && t.oldDeptName;
      return {
        code: t.deptCode,
        name: use25Label ? t.oldDeptName! : t.deptName,
        label: use25Label
          ? `${t.oldCodeLabel} (${t.deptCode}) · ${t.oldDeptName}`
          : `${t.deptCode} · ${t.deptName}`,
        category: t.category,
        areaSqm: isPreMigrationPeriod && t.areaSqm2025 ? t.areaSqm2025 : t.areaSqm,
      };
    }),
  ];

  const periodOptions: PeriodOption[] = [
    ...sortedMonths.map((m) => ({
      value: String(m),
      label: MONTH_NAMES_ID[m] || `Bln ${m}`,
    })),
    { value: 'YTD', label: 'YTD' },
  ];

  // Unique employees & articles for easy Input Data autocomplete
  const empSet = new Set<string>();
  const artMap = new Map<string, { code: string; name: string; dept: string; cmh?: string }>();
  for (const s of allSales) {
    if (s.karyawan) empSet.add(s.karyawan);
    if (s.articleCode && !artMap.has(s.articleCode)) {
      const cat = catByArticle.get(s.articleCode);
      artMap.set(s.articleCode, {
        code: s.articleCode,
        name: s.articleName,
        dept: s.dept,
        cmh: cat?.cmh,
      });
    }
  }
  for (const c of catByArticle.values()) {
    if (c.article && !artMap.has(c.article)) {
      artMap.set(c.article, {
        code: c.article,
        name: c.description,
        dept: 'BA',
        cmh: c.cmh,
      });
    }
  }

  const pendingLocalCount =
    localEdits.addedSales.filter((s) => !s.syncedToSheet).length +
    localEdits.targetOverrides.filter((t) => !t.syncedToSheet).length +
    localEdits.deadstockEdits.filter((d) => !d.syncedToSheet).length +
    localEdits.categoryEdits.filter((c) => !c.syncedToSheet).length;

  return {
    filters: {
      dept: selectedDept,
      cmh: selectedCmh,
      periode: selectedPeriode,
      dsType,
      topProdRange,
    },
    storeAchievement: {
      totalSalesGross: storeSalesNet,
      totalTarget: storeTarget,
      achievementPct: storeAchievementPct,
      periodLabel,
    },
    deptSales: {
      deptCode: selectedDept,
      deptName,
      salesGross: deptPeriodSalesNet,
      target: deptPeriodTarget,
      achievementPct: deptAchievementPct,
    },
    productivity: {
      currentSqmValue: currentProd,
      rankedDepts,
    },
    deadstock: {
      bannerText: `${state.deadstockPeriodBanner} · ${dsLabel} · TOTAL ${totalDsStock} PCS`,
      deptCode: selectedDept,
      deptName,
      dsType,
      dsLabel,
      skuCount: dsSkuCount,
      allSku: allSkuCount,
      pctSkuDs,
      totalStockQty: totalDsStock,
      items: displayDsItems,
      sold: (() => {
        const soldByDeptArt = new Map<string, { qty: number; amount: number; articleName: string }>();
        const soldByArt = new Map<
          string,
          { qty: number; amount: number; dept: string; articleName: string }
        >();
        let detectedMonth = 0;
        let detectedYear = 0;

        // Pick the newest running month sales source:
        // 1. LIVE WEEKLY tab (Nett ex-PPN, e.g. December 2026) vs DETAIL SALES cols L:T (whichever has the newer year/month; prefer WEEKLY on tie).
        // 2. Fallback to latestFullMonth in DETAIL SALES A:J when both are empty.
        const getLatestYm = (recs: Array<{ year: number; month: number }>): number => {
          let maxYm = 0;
          for (const r of recs) {
            if (r.year > 0 && r.month >= 1 && r.month <= 12) {
              const ym = r.year * 100 + r.month;
              if (ym > maxYm) maxYm = ym;
            }
          }
          return maxYm;
        };
        const curYm = getLatestYm(state.currentMonthSales);
        const weeklyYm = getLatestYm(state.weeklyArticleSales);

        const rawSourceRecords: Array<{
          dept: string;
          articleCode: string;
          articleName: string;
          quantity: number;
          amount: number;
          month: number;
          year: number;
        }> =
          weeklyYm > 0 && weeklyYm >= curYm
            ? state.weeklyArticleSales
            : curYm > 0
              ? state.currentMonthSales.map((r) => ({
                  ...r,
                  amount: r.amount / 1.11, // Ensure Nett ex-PPN consistency if DETAIL SALES L:T is newer
                }))
              : allSales
                  .filter((s) => s.year === topProdActiveYear && s.month === latestFullMonth)
                  .map((s) => ({
                    dept: (s.dept || '').trim().toUpperCase(),
                    articleCode: (s.articleCode || '').trim().toUpperCase(),
                    articleName: s.articleName || s.article,
                    quantity: s.quantity,
                    amount: s.amount / 1.11,
                    month: s.month,
                    year: s.year,
                  }));

        // Strictly isolate the latest running (year, month) so stray previous-month rows never mix in
        const activeYm = getLatestYm(rawSourceRecords);
        const activeYear = activeYm > 0 ? Math.floor(activeYm / 100) : 0;
        const activeMonth = activeYm > 0 ? activeYm % 100 : 0;
        const soldSourceRecords =
          activeYm > 0
            ? rawSourceRecords.filter((r) => r.year === activeYear && r.month === activeMonth)
            : rawSourceRecords;
        detectedYear = activeYear;
        detectedMonth = activeMonth;

        for (const rec of soldSourceRecords) {
          const dk = `${rec.dept}::${rec.articleCode}`;
          const curD = soldByDeptArt.get(dk) || {
            qty: 0,
            amount: 0,
            articleName: rec.articleName,
          };
          curD.qty += rec.quantity;
          curD.amount += rec.amount;
          if (!curD.articleName && rec.articleName) curD.articleName = rec.articleName;
          soldByDeptArt.set(dk, curD);

          const curA = soldByArt.get(rec.articleCode) || {
            qty: 0,
            amount: 0,
            dept: rec.dept,
            articleName: rec.articleName,
          };
          curA.qty += rec.quantity;
          curA.amount += rec.amount;
          if (!curA.articleName && rec.articleName) curA.articleName = rec.articleName;
          soldByArt.set(rec.articleCode, curA);
        }

        // Deduplicate all-store deadstock for active dsType by (deptCode, unit || article)
        const allTypeDsItems = deadstockItems.filter((d) => {
          if (dsType === 'DS3') return d.ds3 === 'Y';
          if (dsType === 'DS6') return d.ds6 === 'Y';
          return d.ds12 === 'Y';
        });

        const dedupDs = new Map<
          string,
          {
            deptCode: string;
            displayArt: string;
            description: string;
            stockQty: number;
            rawArticles: Set<string>;
          }
        >();
        for (const d of allTypeDsItems) {
          const hasUnit = Boolean(d.unit && d.unit.trim());
          const displayArt = (hasUnit ? d.unit!.trim() : d.article).trim().toUpperCase();
          const displayDesc =
            hasUnit && d.unitDescription && d.unitDescription.trim()
              ? d.unitDescription.trim()
              : (d.description || '').trim();
          const rawArt = (d.article || '').trim().toUpperCase();
          const key = `${d.deptCode}::${displayArt}`;
          const existing = dedupDs.get(key);
          if (existing) {
            existing.stockQty = Math.min(existing.stockQty, d.stockQty);
            if (!existing.description && displayDesc) existing.description = displayDesc;
            if (rawArt) existing.rawArticles.add(rawArt);
          } else {
            dedupDs.set(key, {
              deptCode: d.deptCode,
              displayArt,
              description: displayDesc,
              stockQty: d.stockQty,
              rawArticles: new Set(rawArt ? [rawArt] : []),
            });
          }
        }

        const deptNameLookup = new Map<string, string>();
        for (const t of targets) {
          deptNameLookup.set(t.deptCode, t.deptName);
        }

        const byDeptMap = new Map<
          string,
          {
            deptCode: string;
            deptName: string;
            prevDsQty: number;
            soldQty: number;
            soldSkus: number;
            soldAmount: number;
            items: Array<{
              article: string;
              description: string;
              prevDsQty: number;
              soldQty: number;
              soldAmount: number;
            }>;
          }
        >();

        let totalPrevDsQty = 0;
        let totalSoldQty = 0;
        let totalSoldSkus = 0;
        let totalSoldAmount = 0;

        for (const item of dedupDs.values()) {
          const dCode = item.deptCode;
          const entry = byDeptMap.get(dCode) || {
            deptCode: dCode,
            deptName: deptNameLookup.get(dCode) || DEPT_NAMES[dCode] || dCode,
            prevDsQty: 0,
            soldQty: 0,
            soldSkus: 0,
            soldAmount: 0,
            items: [],
          };
          entry.prevDsQty += item.stockQty;
          totalPrevDsQty += item.stockQty;

          // Match Col N article + Col S dept (displayArt = unit or article first, then fallback to raw part articles)
          let matched = soldByDeptArt.get(`${dCode}::${item.displayArt}`);
          if (!matched || matched.qty <= 0) {
            const artFallback = soldByArt.get(item.displayArt);
            if (artFallback && artFallback.qty > 0 && (!artFallback.dept || artFallback.dept === dCode)) {
              matched = artFallback;
            }
          }
          if (!matched || matched.qty <= 0) {
            for (const rawArt of item.rawArticles) {
              const m = soldByDeptArt.get(`${dCode}::${rawArt}`);
              if (m && m.qty > 0) {
                matched = m;
                break;
              }
            }
          }

          if (matched && matched.qty > 0) {
            entry.soldQty += matched.qty;
            entry.soldAmount += matched.amount;
            entry.soldSkus += 1;
            entry.items.push({
              article: item.displayArt,
              description: item.description || matched.articleName || item.displayArt,
              prevDsQty: item.stockQty,
              soldQty: matched.qty,
              soldAmount: matched.amount,
            });
            totalSoldQty += matched.qty;
            totalSoldAmount += matched.amount;
            totalSoldSkus += 1;
          }

          byDeptMap.set(dCode, entry);
        }

        const byDepartment = Array.from(byDeptMap.values())
          .map((d) => ({
            ...d,
            items: d.items.sort((a, b) =>
              b.soldAmount !== a.soldAmount
                ? b.soldAmount - a.soldAmount
                : b.soldQty !== a.soldQty
                  ? b.soldQty - a.soldQty
                  : a.article.localeCompare(b.article)
            ),
          }))
          .sort((a, b) =>
            b.soldAmount !== a.soldAmount
              ? b.soldAmount - a.soldAmount
              : b.soldQty !== a.soldQty
                ? b.soldQty - a.soldQty
                : b.prevDsQty - a.prevDsQty
          );

        const yrShort = detectedYear ? String(detectedYear).slice(-2) : '26';
        const headerShort = state.currentMonthHeader
          ? `${state.currentMonthHeader.slice(0, 3)} ${yrShort}`
          : `Bln Berjalan`;
        const monthLabel =
          detectedMonth >= 1 && detectedMonth <= 12
            ? `${MONTH_SHORT_ID[detectedMonth]} ${yrShort}`
            : headerShort;
        const monthFullLabel =
          detectedMonth >= 1 && detectedMonth <= 12
            ? `${MONTH_FULL_ID[detectedMonth]} ${detectedYear || 2026}`
            : state.currentMonthHeader || 'Bulan Berjalan';

        return {
          monthLabel,
          monthFullLabel,
          totalPrevDsQty,
          totalSoldQty,
          totalSoldSkus,
          totalSoldAmount,
          byDepartment,
        };
      })(),
    },
    cmhComposition: {
      deptCode: isAllDepts ? 'STORE' : selectedDept,
      title: isAllDepts
        ? 'CMH - Semua Departemen (Store)'
        : `CMH - ${selectedDept} · ${deptName}`,
      periodLabel: cmhPeriodLabel,
      isSofaChair: hasCmhData,
      hasCmhData,
      totalAmount: cmhTotal,
      items: cmhItems,
      inventory: {
        totalCount: invTotal,
        hasData: invTotal > 0,
        items: inventoryCmhItems,
      },
    },
    topSalesPeople: {
      deptCode: isAllDepts ? 'STORE' : selectedDept,
      periodLabel,
      totalDeptSales: totalPeriodDeptSales,
      items: topSalesPeopleItems,
    },
    monthlyTable: {
      deptCode: selectedDept,
      deptName,
      rows: monthlyRows,
      ytd: {
        label: `YTD (${ytdMonthList})`,
        salesGross: ytdSalesGross,
        target: ytdTarget,
        achievementPct: ytdTarget > 0 ? (ytdSalesGross / ytdTarget) * 100 : 0,
      },
    },
    topProducts: {
      deptCode: selectedDept,
      deptName,
      subtitle: topProdSubtitle,
      monthLabel: selectedTopProdMonthLabel,
      latestFullMonth,
      rows: topProdRows,
    },
    financing: (() => {
      let latestFinMonth = 0;
      for (const rec of state.financingRecords) {
        if (rec.year === topProdActiveYear && rec.month >= 1 && rec.month <= latestFullMonth) {
          if (rec.month > latestFinMonth) latestFinMonth = rec.month;
        }
      }
      const finRefMonth = latestFinMonth || latestFullMonth;
      const finPrevLabel = `${MONTH_SHORT_ID[finRefMonth] || `Bln ${finRefMonth}`} ${String(topProdActiveYear).slice(-2)}`;

      const agg = new Map<
        string,
        { ytdAmount: number; ytdTx: number; prevAmount: number; prevTx: number }
      >();
      for (const p of FINANCING_PROVIDERS) {
        agg.set(p.code, { ytdAmount: 0, ytdTx: 0, prevAmount: 0, prevTx: 0 });
      }
      for (const rec of state.financingRecords) {
        if (rec.year !== topProdActiveYear) continue;
        const entry = agg.get(rec.providerCode);
        if (!entry) continue;
        entry.ytdAmount += rec.amount;
        entry.ytdTx += 1;
        if (rec.month === finRefMonth) {
          entry.prevAmount += rec.amount;
          entry.prevTx += 1;
        }
      }
      let totalYtdAmount = 0;
      let totalYtdTransactions = 0;
      let totalPrevMonthAmount = 0;
      let totalPrevMonthTransactions = 0;
      for (const v of agg.values()) {
        totalYtdAmount += v.ytdAmount;
        totalYtdTransactions += v.ytdTx;
        totalPrevMonthAmount += v.prevAmount;
        totalPrevMonthTransactions += v.prevTx;
      }
      const items = FINANCING_PROVIDERS.map((p, origIdx) => {
        const stat = agg.get(p.code) || { ytdAmount: 0, ytdTx: 0, prevAmount: 0, prevTx: 0 };
        return {
          origIdx,
          code: p.code,
          name: p.name,
          ytdAmount: stat.ytdAmount,
          ytdTransactions: stat.ytdTx,
          prevMonthAmount: stat.prevAmount,
          prevMonthTransactions: stat.prevTx,
        };
      })
        .sort((a, b) =>
          b.ytdAmount !== a.ytdAmount
            ? b.ytdAmount - a.ytdAmount
            : b.prevMonthAmount !== a.prevMonthAmount
              ? b.prevMonthAmount - a.prevMonthAmount
              : b.ytdTransactions !== a.ytdTransactions
                ? b.ytdTransactions - a.ytdTransactions
                : a.origIdx - b.origIdx
        )
        .map((item, idx) => ({
          rank: idx + 1,
          code: item.code,
          name: item.name,
          ytdAmount: item.ytdAmount,
          ytdTransactions: item.ytdTransactions,
          prevMonthAmount: item.prevMonthAmount,
          prevMonthTransactions: item.prevMonthTransactions,
        }));

      return {
        ytdLabel: `YTD ${topProdActiveYear}`,
        prevMonthLabel: finPrevLabel,
        totalYtdAmount,
        totalYtdTransactions,
        totalPrevMonthAmount,
        totalPrevMonthTransactions,
        items,
      };
    })(),
    ruparupa: (() => {
      const monthAgg = new Map<number, { amount: number; transactions: number }>();
      let latestRrMonth = 0;
      for (const rec of state.ruparupaRecords) {
        if (rec.year !== topProdActiveYear) continue;
        if (rec.month >= 1 && rec.month <= 12) {
          if (rec.month <= latestFullMonth && rec.month > latestRrMonth) latestRrMonth = rec.month;
          const cur = monthAgg.get(rec.month) || { amount: 0, transactions: 0 };
          cur.amount += rec.amount;
          cur.transactions += 1;
          monthAgg.set(rec.month, cur);
        }
      }
      const rrRefMonth = latestRrMonth || latestFullMonth;
      const yrShort = String(topProdActiveYear).slice(-2);
      const rrPrevLabel = `${MONTH_SHORT_ID[rrRefMonth] || `Bln ${rrRefMonth}`} ${yrShort}`;

      let totalYtdAmount = 0;
      let totalYtdTransactions = 0;
      for (const stat of monthAgg.values()) {
        totalYtdAmount += stat.amount;
        totalYtdTransactions += stat.transactions;
      }
      const totalPrevMonthAmount = monthAgg.get(rrRefMonth)?.amount || 0;
      const totalPrevMonthTransactions = monthAgg.get(rrRefMonth)?.transactions || 0;

      const maxMonthToShow = Math.max(rrRefMonth, ...Array.from(monthAgg.keys(), (m) => m));
      const monthlyRows: Array<{
        month: number;
        label: string;
        amount: number;
        transactions: number;
      }> = [];
      for (let m = 1; m <= maxMonthToShow; m++) {
        const stat = monthAgg.get(m);
        if (!stat && m > rrRefMonth) continue;
        monthlyRows.push({
          month: m,
          label: `${MONTH_SHORT_ID[m] || `Bln ${m}`} ${yrShort}`,
          amount: stat?.amount || 0,
          transactions: stat?.transactions || 0,
        });
      }

      return {
        ytdLabel: `YTD ${topProdActiveYear}`,
        prevMonthLabel: rrPrevLabel,
        totalYtdAmount,
        totalYtdTransactions,
        totalPrevMonthAmount,
        totalPrevMonthTransactions,
        monthlyRows,
      };
    })(),
    people: (() => {
      const normalizeNameKey = (raw: string): string =>
        (raw || '')
          .trim()
          .toUpperCase()
          .replace(/\.+/g, '')
          .replace(/\s+/g, ' ')
          .trim();

      const parseSmtIdentity = (raw: string): { nik: string; name: string; fullName: string } => {
        const cleanRaw = (raw || '').trim();
        const parts = cleanRaw.split(' - ');
        if (parts.length > 1) {
          const nik = parts[0].trim();
          const name = parts.slice(1).join(' - ').trim();
          return { nik, name: name || cleanRaw, fullName: cleanRaw };
        }
        return { nik: '', name: cleanRaw || 'Unknown', fullName: cleanRaw };
      };

      // Strict SMT roster from Sheet TARGET 2026 C32:Q49
      const smtRoster = state.smtTargets || [];
      const rosterByNik = new Map<string, SmtTargetRecord>();
      const rosterByName = new Map<string, SmtTargetRecord>();
      for (const smt of smtRoster) {
        if (smt.nik) rosterByNik.set(smt.nik.trim(), smt);
        const normName = normalizeNameKey(smt.name);
        if (normName) rosterByName.set(normName, smt);
      }

      const resolveAllowedSmt = (rawKaryawan: string): SmtTargetRecord | null => {
        if (!rawKaryawan) return null;
        const parsed = parseSmtIdentity(rawKaryawan);
        if (parsed.nik && rosterByNik.has(parsed.nik)) {
          return rosterByNik.get(parsed.nik)!;
        }
        const norm = normalizeNameKey(parsed.name);
        if (norm && rosterByName.has(norm)) {
          return rosterByName.get(norm)!;
        }
        return null;
      };

      const yrShort = String(topProdActiveYear).slice(-2);
      const ytdRangeLabel = `Jan–${MONTH_SHORT_ID[latestFullMonth] || latestFullMonthName} ${yrShort}`;
      const prevFullLabel = `${MONTH_FULL_ID[latestFullMonth] || latestFullMonthName} ${topProdActiveYear}`;
      const selectedSmtPeriodLabel = isYtd
        ? `YTD (${ytdRangeLabel})`
        : `${MONTH_SHORT_ID[periodMonth] || MONTH_NAMES_ID[periodMonth] || `Bln ${periodMonth}`} ${yrShort}`;

      // 1. Pencapaian SMT (sesuai Periode dropdown: bulan terpilih atau YTD Jan..latestFullMonth)
      const periodSmtMap = new Map<
        string,
        { sales: number; qty: number; receipts: Set<string> }
      >();
      for (const smt of smtRoster) {
        periodSmtMap.set(smt.nik, { sales: 0, qty: 0, receipts: new Set<string>() });
      }
      let periodTotalSales = 0;
      let periodTotalQty = 0;
      const periodStoreReceipts = new Set<string>();

      // 1b. Furnipro per SMT (sesuai Periode dropdown: bulan terpilih atau YTD Jan..latestFullMonth, Nett = AMOUNT / 1.11)
      const furniproSmtMap = new Map<
        string,
        { sales: number; qty: number; receipts: Set<string> }
      >();
      for (const smt of smtRoster) {
        furniproSmtMap.set(smt.nik, { sales: 0, qty: 0, receipts: new Set<string>() });
      }
      let furniproTotalGross = 0;
      let furniproTotalQty = 0;
      const furniproStoreReceipts = new Set<string>();

      // 1c. Comser per SMT (Dept AJ non-Furnipro: Clean & Care, Jasa AC/Sofa/Mattress, Percepatan, Inhome Pro, dll., Nett = AMOUNT / 1.11)
      const comserSmtMap = new Map<
        string,
        { sales: number; qty: number; receipts: Set<string> }
      >();
      for (const smt of smtRoster) {
        comserSmtMap.set(smt.nik, { sales: 0, qty: 0, receipts: new Set<string>() });
      }
      let comserTotalGross = 0;
      let comserTotalQty = 0;
      const comserStoreReceipts = new Set<string>();

      // 2 & 3. Bulan sebelumnya tutup 1 bulan full (latestFullMonth): UPT, APT, Basket Size
      const prevStoreReceipts = new Map<
        string,
        { amount: number; qty: number; articles: Set<string>; smts: Set<string> }
      >();
      const prevSmtMap = new Map<
        string,
        {
          sales: number;
          qty: number;
          receipts: Map<string, { amount: number; qty: number; articles: Set<string> }>;
        }
      >();
      for (const smt of smtRoster) {
        prevSmtMap.set(smt.nik, { sales: 0, qty: 0, receipts: new Map() });
      }

      // 4. Kamus Kategori aggregates per department
      const deptSalesPrev = new Map<string, number>();
      const deptSalesYtd = new Map<string, number>();
      const deptArtSet = new Map<string, Map<string, { cmh: string; brand: string }>>();

      const IGNORED_BRAND_TAGS = new Set([
        '',
        'CORE',
        'MEDIUM',
        'HIGH',
        '#N/A',
        'N/A',
        'OTHER',
        'DISCONTINUE',
        'UNCATEGORIZED',
      ]);

      for (const s of allSales) {
        if (s.year !== topProdActiveYear) continue;

        const recKey = (s.receiveNo || '').trim();
        const smtRaw = (s.karyawan || '').trim();
        const deptCode = (s.dept || '').trim().toUpperCase();
        const artKey = (s.articleCode || s.article || '').trim();
        const matchedSmt = resolveAllowedSmt(smtRaw);

        // Selected Periode SMT Achvmnt, UPT/APT, & Basket Size accumulation (strictly SMTs from TARGET 2026 C32:Q49)
        const matchesSelectedPeriod = isYtd
          ? s.month >= 1 && s.month <= latestFullMonth
          : s.month === periodMonth;
        if (matchesSelectedPeriod) {
          const effectiveRec = recKey || `ROW-${s.id}`;
          let sr = prevStoreReceipts.get(effectiveRec);
          if (!sr) {
            sr = { amount: 0, qty: 0, articles: new Set<string>(), smts: new Set<string>() };
            prevStoreReceipts.set(effectiveRec, sr);
          }
          sr.amount += s.amount;
          sr.qty += s.quantity;
          if (artKey) sr.articles.add(artKey);
          if (smtRaw) sr.smts.add(smtRaw);

          if (matchedSmt) {
            periodTotalSales += s.amount;
            periodTotalQty += s.quantity;
            if (recKey) periodStoreReceipts.add(recKey);
            const pEntry = periodSmtMap.get(matchedSmt.nik)!;
            pEntry.sales += s.amount;
            pEntry.qty += s.quantity;
            if (recKey) pEntry.receipts.add(recKey);

            // Basket size & UPT/APT per SMT: strictly each SMT's own value & unique receive_no.
            const sm = prevSmtMap.get(matchedSmt.nik)!;
            sm.sales += s.amount;
            sm.qty += s.quantity;
            let smRec = sm.receipts.get(effectiveRec);
            if (!smRec) {
              smRec = { amount: 0, qty: 0, articles: new Set<string>() };
              sm.receipts.set(effectiveRec, smRec);
            }
            smRec.amount += s.amount;
            smRec.qty += s.quantity;
            if (artKey) smRec.articles.add(artKey);
          }

          // Furnipro & Comser accumulation (Dept AJ split: Furnipro vs Commercial Services / Comser)
          const isFurnipro =
            /FURNIPRO/i.test(s.article || '') || /FURNIPRO/i.test(s.articleName || '');
          if (isFurnipro) {
            furniproTotalGross += s.amount;
            furniproTotalQty += s.quantity;
            furniproStoreReceipts.add(effectiveRec);
            if (matchedSmt) {
              const fpEntry = furniproSmtMap.get(matchedSmt.nik)!;
              fpEntry.sales += s.amount;
              fpEntry.qty += s.quantity;
              fpEntry.receipts.add(effectiveRec);
            }
          } else if (deptCode === 'AJ') {
            comserTotalGross += s.amount;
            comserTotalQty += s.quantity;
            comserStoreReceipts.add(effectiveRec);
            if (matchedSmt) {
              const csEntry = comserSmtMap.get(matchedSmt.nik)!;
              csEntry.sales += s.amount;
              csEntry.qty += s.quantity;
              csEntry.receipts.add(effectiveRec);
            }
          }
        }

        if (s.month < 1 || s.month > latestFullMonth) continue;

        // Kamus Kategori department aggregates (YTD + CMH + Brands)
        if (deptCode) {
          deptSalesYtd.set(deptCode, (deptSalesYtd.get(deptCode) || 0) + s.amount);
          if (s.month === latestFullMonth) {
            deptSalesPrev.set(deptCode, (deptSalesPrev.get(deptCode) || 0) + s.amount);
          }
          if (artKey) {
            let dArts = deptArtSet.get(deptCode);
            if (!dArts) {
              dArts = new Map();
              deptArtSet.set(deptCode, dArts);
            }
            if (!dArts.has(artKey)) {
              const upperName = (s.articleName || '').trim().toUpperCase();
              const cat =
                catByArticle.get(artKey) ||
                catByDesc.get(upperName) ||
                (upperName.length >= 24
                  ? catByDescPrefix.get(upperName.slice(0, 36)) ||
                    catByDescPrefix.get(upperName.slice(0, 28))
                  : undefined);
              const cmhBucket = getCmhForSale(s, catByArticle, catByDesc, catByDescPrefix);
              const rawBrand = (cat?.brandCategory || '').trim();
              const cleanBrand = IGNORED_BRAND_TAGS.has(rawBrand.toUpperCase()) ? '' : rawBrand;
              dArts.set(artKey, { cmh: cmhBucket, brand: cleanBrand });
            }
          }
        }
      }

      // Build SMT Achievement (Net Sales = AMOUNT / 1.11, exclude PPN 11%) vs Target list strictly from TARGET 2026 C32:Q49
      const periodTotalNetSales = periodTotalSales / 1.11;
      const activePeriodSmtCount = smtRoster.filter(
        (smt) => (periodSmtMap.get(smt.nik)?.sales || 0) > 0
      ).length;
      const periodFallbackStoreTarget =
        !isYtd && state.storeTargetRow?.monthly[periodMonth]?.target
          ? state.storeTargetRow.monthly[periodMonth].target /
            Math.max(1, activePeriodSmtCount || smtRoster.length)
          : 0;
      let periodTotalTarget = 0;
      const ytdSmtItems = smtRoster
        .map((smt) => {
          const stat = periodSmtMap.get(smt.nik) || {
            sales: 0,
            qty: 0,
            receipts: new Set<string>(),
          };
          const achvmnt = stat.sales / 1.11;
          let targetVal = 0;
          if (isYtd) {
            if (smt.ytdTarget > 0) {
              targetVal = smt.ytdTarget;
            } else {
              for (let m = 1; m <= latestFullMonth; m++) {
                targetVal += smt.monthly[m] || 0;
              }
            }
          } else {
            targetVal = smt.monthly[periodMonth] || (stat.sales > 0 ? periodFallbackStoreTarget : 0);
          }
          periodTotalTarget += targetVal;
          const achievementPct = targetVal > 0 ? (achvmnt / targetVal) * 100 : 0;
          return {
            nik: smt.nik,
            name: smt.name,
            fullName: `${smt.nik} - ${smt.name}`,
            achvmnt,
            target: targetVal,
            achievementPct,
            sales: achvmnt,
            qty: stat.qty,
            receipts: stat.receipts.size,
            sharePct: periodTotalNetSales > 0 ? (achvmnt / periodTotalNetSales) * 100 : 0,
          };
        })
        .sort(
          (a, b) =>
            b.achievementPct - a.achievementPct ||
            b.achvmnt - a.achvmnt ||
            a.name.localeCompare(b.name)
        )
        .map((item, idx) => ({ rank: idx + 1, ...item }));

      // Build Furnipro per SMT (Nett = AMOUNT / 1.11) strictly from TARGET 2026 C32:Q49
      const furniproTotalNetSales = furniproTotalGross / 1.11;
      const furniproSmtTotalNet = Array.from(furniproSmtMap.values()).reduce(
        (acc, v) => acc + v.sales / 1.11,
        0
      );
      const furniproItems = smtRoster
        .map((smt) => {
          const stat = furniproSmtMap.get(smt.nik) || {
            sales: 0,
            qty: 0,
            receipts: new Set<string>(),
          };
          const netSales = stat.sales / 1.11;
          return {
            nik: smt.nik,
            name: smt.name,
            fullName: `${smt.nik} - ${smt.name}`,
            sales: netSales,
            qty: stat.qty,
            receipts: stat.receipts.size,
            sharePct: furniproSmtTotalNet > 0 ? (netSales / furniproSmtTotalNet) * 100 : 0,
          };
        })
        .sort(
          (a, b) =>
            b.sales - a.sales ||
            b.qty - a.qty ||
            b.receipts - a.receipts ||
            a.name.localeCompare(b.name)
        )
        .map((item, idx) => ({ rank: idx + 1, ...item }));

      // Build Comser per SMT (Nett = AMOUNT / 1.11) strictly from TARGET 2026 C32:Q49
      const comserTotalNetSales = comserTotalGross / 1.11;
      const comserSmtTotalNet = Array.from(comserSmtMap.values()).reduce(
        (acc, v) => acc + v.sales / 1.11,
        0
      );
      const comserItems = smtRoster
        .map((smt) => {
          const stat = comserSmtMap.get(smt.nik) || {
            sales: 0,
            qty: 0,
            receipts: new Set<string>(),
          };
          const netSales = stat.sales / 1.11;
          return {
            nik: smt.nik,
            name: smt.name,
            fullName: `${smt.nik} - ${smt.name}`,
            sales: netSales,
            qty: stat.qty,
            receipts: stat.receipts.size,
            sharePct: comserSmtTotalNet > 0 ? (netSales / comserSmtTotalNet) * 100 : 0,
          };
        })
        .sort(
          (a, b) =>
            b.sales - a.sales ||
            b.qty - a.qty ||
            b.receipts - a.receipts ||
            a.name.localeCompare(b.name)
        )
        .map((item, idx) => ({ rank: idx + 1, ...item }));

      // Build Store UPT / APT / Basket Size totals for latestFullMonth
      let prevTotalQty = 0;
      let prevTotalArticles = 0;
      let prevTotalSales = 0;
      let multiSmtReceiptCount = 0;
      for (const [recNo, sr] of prevStoreReceipts.entries()) {
        prevTotalQty += sr.qty;
        prevTotalArticles += sr.articles.size;
        prevTotalSales += sr.amount;
        const upRec = recNo.toUpperCase();
        if ((upRec.startsWith('U47') || upRec.startsWith('47')) && sr.smts.size > 1) {
          multiSmtReceiptCount += 1;
        }
      }
      const prevTotalReceipts = prevStoreReceipts.size;
      const prevTotalNetSales = prevTotalSales / 1.11;
      const storeUpt = prevTotalReceipts > 0 ? prevTotalQty / prevTotalReceipts : 0;
      const storeApt = prevTotalReceipts > 0 ? prevTotalArticles / prevTotalReceipts : 0;
      const storeBasketSize = prevTotalReceipts > 0 ? prevTotalNetSales / prevTotalReceipts : 0;

      // Build Per-SMT UPT/APT and Basket Size (Nett = AMOUNT / 1.11) strictly from TARGET 2026 C32:Q49
      const smtPrevRows = smtRoster.map((smt) => {
        const stat = prevSmtMap.get(smt.nik) || {
          sales: 0,
          qty: 0,
          receipts: new Map<string, { amount: number; qty: number; articles: Set<string> }>(),
        };
        let artSum = 0;
        let ownReceiptSales = 0;
        for (const r of stat.receipts.values()) {
          artSum += r.articles.size;
          ownReceiptSales += r.amount;
        }
        const ownReceiptNetSales = ownReceiptSales / 1.11;
        const recCount = stat.receipts.size;
        return {
          nik: smt.nik,
          name: smt.name,
          fullName: `${smt.nik} - ${smt.name}`,
          receipts: recCount,
          qty: stat.qty,
          articles: artSum,
          sales: ownReceiptNetSales,
          upt: recCount > 0 ? stat.qty / recCount : 0,
          apt: recCount > 0 ? artSum / recCount : 0,
          basketSize: recCount > 0 ? ownReceiptNetSales / recCount : 0,
        };
      });

      const uptAptBySmt = [...smtPrevRows]
        .sort((a, b) => b.upt - a.upt || b.apt - a.apt || b.sales - a.sales)
        .map((item, idx) => ({
          rank: idx + 1,
          nik: item.nik,
          name: item.name,
          fullName: item.fullName,
          receipts: item.receipts,
          qty: item.qty,
          articles: item.articles,
          upt: item.upt,
          apt: item.apt,
        }));

      const basketSizeItems = [...smtPrevRows]
        .sort(
          (a, b) =>
            b.basketSize - a.basketSize ||
            b.sales - a.sales ||
            a.name.localeCompare(b.name)
        )
        .map((item, idx) => ({
          rank: idx + 1,
          nik: item.nik,
          name: item.name,
          fullName: item.fullName,
          sales: item.sales,
          receipts: item.receipts,
          basketSize: item.basketSize,
        }));

      // Build Kamus Kategori Cross-Selling Monthly Transaction Counts
      // Syarat transaksi per bulan:
      // 1) Dalam 1 receipt berawalan U47... yang sama di hari yang sama
      // 2) Boleh beda receipt U47... jika nomor member (cardId) sama di hari yang sama
      // 3) Kombinasi receipt U47... dengan 47... jika nomor member (cardId) sama di hari yang sama
      const extractDayKey = (receiveNo: string, transdate: string, year: number, month: number): string => {
        const recMatch = (receiveNo || '').match(/\.(\d{4})(\d{2})(\d{2})\./);
        if (recMatch) {
          return `${recMatch[1]}-${recMatch[2]}-${recMatch[3]}`;
        }
        const td = (transdate || '').trim();
        const slash = td.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
        if (slash) {
          const d = slash[1].padStart(2, '0');
          const m = slash[2].padStart(2, '0');
          const y = slash[3].length === 2 ? `20${slash[3]}` : slash[3];
          return `${y}-${m}-${d}`;
        }
        return `${year}-${String(month).padStart(2, '0')}-${td || '00'}`;
      };

      const classifyCrossSellTags = (deptRaw: string, articleRaw: string, articleNameRaw: string): string[] => {
        const dept = (deptRaw || '').trim().toUpperCase();
        const tags: string[] = [];
        if (dept === 'BA' || dept === 'BC') {
          tags.push('BA_BC');
        } else if (
          dept === 'BB' ||
          dept === 'BK' ||
          dept === 'BL' ||
          dept === 'BM' ||
          dept === 'BO' ||
          dept === 'BG' ||
          dept === 'BF' ||
          dept === 'BJ' ||
          dept === 'BD' ||
          dept === 'BE' ||
          dept === 'BN'
        ) {
          tags.push(dept);
        } else if (dept === 'BI') {
          const hay = `${articleRaw || ''} ${articleNameRaw || ''}`.toUpperCase();
          if (/BEDDING/.test(hay)) {
            tags.push('BI_BEDDING');
          } else if (/BED\s*SET|BUNKBED|\bBED\b/.test(hay)) {
            tags.push('BI_BED');
          }
        }
        return tags;
      };

      type CrossSellSession = {
        month: number;
        u47Tags: Set<string>;
        allTags: Set<string>;
      };
      const crossSellSessions = new Map<string, CrossSellSession>();
      const coveredMonthsInAllSales = new Set<number>();

      const ingestCrossSellRow = (
        year: number,
        month: number,
        receiveNoRaw: string,
        cardIdRaw: string,
        transdateRaw: string,
        deptRaw: string,
        articleRaw: string,
        articleNameRaw: string
      ) => {
        if (year !== topProdActiveYear || month < 1 || month > 12) return;
        const rec = (receiveNoRaw || '').trim();
        const isU47 = /^U47/i.test(rec);
        const is47 = /^47/i.test(rec);
        if (!isU47 && !is47) return;

        const card = (cardIdRaw || '').trim().toUpperCase();
        const hasMember = card !== '' && card !== '0' && card !== '-';
        // Non-member hanya dihitung bila berada dalam 1 receipt U47... yang sama
        if (!hasMember && !isU47) return;

        const dayKey = extractDayKey(rec, transdateRaw, year, month);
        const sessionKey = hasMember
          ? `${month}|${dayKey}|MEM:${card}`
          : `${month}|${dayKey}|REC:${rec}`;

        let sess = crossSellSessions.get(sessionKey);
        if (!sess) {
          sess = { month, u47Tags: new Set<string>(), allTags: new Set<string>() };
          crossSellSessions.set(sessionKey, sess);
        }

        const tags = classifyCrossSellTags(deptRaw, articleRaw, articleNameRaw);
        for (const tag of tags) {
          sess.allTags.add(tag);
          if (isU47) sess.u47Tags.add(tag);
        }
      };

      for (const s of allSales) {
        if (s.year === topProdActiveYear && s.month >= 1 && s.month <= 12) {
          coveredMonthsInAllSales.add(s.month);
          ingestCrossSellRow(
            s.year,
            s.month,
            s.receiveNo,
            s.cardId,
            s.transdate,
            s.dept,
            s.article,
            s.articleName
          );
        }
      }

      // Include currentMonthSales (e.g., November right-hand table L:T) if it has receipt/card info and isn't already in allSales
      let maxCrossSellMonth = latestFullMonth;
      for (const cs of state.currentMonthSales || []) {
        if (
          cs.year === topProdActiveYear &&
          cs.month >= 1 &&
          cs.month <= 12 &&
          !coveredMonthsInAllSales.has(cs.month) &&
          cs.receiveNo
        ) {
          if (cs.month > maxCrossSellMonth) maxCrossSellMonth = cs.month;
          ingestCrossSellRow(
            cs.year,
            cs.month,
            cs.receiveNo,
            cs.cardId || '',
            cs.transdate || '',
            cs.dept,
            cs.articleCode,
            cs.articleName
          );
        }
      }

      const kamusMonths: Array<{ month: number; label: string }> = [];
      for (let m = 1; m <= maxCrossSellMonth; m++) {
        kamusMonths.push({ month: m, label: MONTH_SHORT_ID[m] || `Bln ${m}` });
      }

      const KAMUS_PAIR_ZONES: Array<{
        id: 'living' | 'sleeping' | 'dining';
        name: string;
        pairs: Array<{ id: string; label: string; sublabel: string; a: string; b: string }>;
      }> = [
        {
          id: 'living',
          name: 'Living Zone',
          pairs: [
            { id: 'ba_bc_x_bb', label: 'BA/BC × BB', sublabel: 'Sofa/Classic × Table', a: 'BA_BC', b: 'BB' },
            { id: 'ba_bc_x_bk', label: 'BA/BC × BK', sublabel: 'Sofa/Classic × Decor', a: 'BA_BC', b: 'BK' },
            { id: 'ba_bc_x_bl', label: 'BA/BC × BL', sublabel: 'Sofa/Classic × Textile', a: 'BA_BC', b: 'BL' },
            { id: 'ba_bc_x_bm', label: 'BA/BC × BM', sublabel: 'Sofa/Classic × Organizer', a: 'BA_BC', b: 'BM' },
            { id: 'ba_bc_x_bo', label: 'BA/BC × BO', sublabel: 'Sofa/Classic × Lighting', a: 'BA_BC', b: 'BO' },
          ],
        },
        {
          id: 'sleeping',
          name: 'Sleeping Zone',
          pairs: [
            { id: 'bg_x_bf', label: 'BG × BF', sublabel: 'Mattress × Bedroom', a: 'BG', b: 'BF' },
            { id: 'bg_x_bj', label: 'BG × BJ', sublabel: 'Mattress × Bedding', a: 'BG', b: 'BJ' },
            { id: 'bf_x_bj', label: 'BF × BJ', sublabel: 'Bedroom × Bedding', a: 'BF', b: 'BJ' },
            {
              id: 'bi_bed_x_bi_bedding',
              label: 'BI (FURNI) X BI (ACCS)',
              sublabel: 'Kids Bed × Kids Bedding',
              a: 'BI_BED',
              b: 'BI_BEDDING',
            },
          ],
        },
        {
          id: 'dining',
          name: 'Dining Zone',
          pairs: [
            { id: 'bd_x_be', label: 'BD × BE', sublabel: 'Dining × Kitchen', a: 'BD', b: 'BE' },
            { id: 'bd_x_bn', label: 'BD × BN', sublabel: 'Dining × Homeware', a: 'BD', b: 'BN' },
            { id: 'be_x_bn', label: 'BE × BN', sublabel: 'Kitchen × Homeware', a: 'BE', b: 'BN' },
          ],
        },
      ];

      const kamusZones = KAMUS_PAIR_ZONES.map((z) => {
        const monthlyTotals: Record<number, number> = {};
        for (const mObj of kamusMonths) monthlyTotals[mObj.month] = 0;

        let zoneSelectedTotal = 0;
        let zoneGrandTotal = 0;

        const pairs = z.pairs.map((p) => {
          const monthly: Record<number, number> = {};
          for (const mObj of kamusMonths) monthly[mObj.month] = 0;

          for (const sess of crossSellSessions.values()) {
            if (
              sess.allTags.has(p.a) &&
              sess.allTags.has(p.b) &&
              (sess.u47Tags.has(p.a) || sess.u47Tags.has(p.b))
            ) {
              if (monthly[sess.month] !== undefined) {
                monthly[sess.month] += 1;
              }
            }
          }

          let pairTotal = 0;
          let pairYtd = 0;
          for (const mObj of kamusMonths) {
            const c = monthly[mObj.month] || 0;
            monthlyTotals[mObj.month] = (monthlyTotals[mObj.month] || 0) + c;
            pairTotal += c;
            if (mObj.month <= latestFullMonth) pairYtd += c;
          }

          const selectedPeriodCount = isYtd ? pairYtd : monthly[periodMonth] || 0;
          zoneSelectedTotal += selectedPeriodCount;
          zoneGrandTotal += pairTotal;

          return {
            id: p.id,
            label: p.label,
            sublabel: p.sublabel,
            monthly,
            selectedPeriodCount,
            totalCount: pairTotal,
          };
        });

        return {
          id: z.id,
          name: z.name,
          selectedPeriodTotal: zoneSelectedTotal,
          totalCount: zoneGrandTotal,
          monthlyTotals,
          pairs,
        };
      });

      return {
        activeYear: topProdActiveYear,
        latestFullMonth,
        ytdLabel: ytdRangeLabel,
        prevMonthLabel: cmhPeriodLabel,
        prevMonthFullLabel: prevFullLabel,
        ytdSmt: {
          periodLabel: selectedSmtPeriodLabel,
          totalSales: periodTotalNetSales,
          totalTarget: periodTotalTarget,
          totalQty: periodTotalQty,
          totalReceipts: periodStoreReceipts.size,
          smtCount: ytdSmtItems.length,
          items: ytdSmtItems,
        },
        furnipro: {
          periodLabel: selectedSmtPeriodLabel,
          totalSales: furniproTotalNetSales,
          totalQty: furniproTotalQty,
          totalReceipts: furniproStoreReceipts.size,
          smtCount: furniproItems.filter((x) => x.sales > 0 || x.qty > 0).length,
          items: furniproItems,
        },
        comser: {
          periodLabel: selectedSmtPeriodLabel,
          totalSales: comserTotalNetSales,
          totalQty: comserTotalQty,
          totalReceipts: comserStoreReceipts.size,
          smtCount: comserItems.filter((x) => x.sales > 0 || x.qty > 0).length,
          items: comserItems,
        },
        uptApt: {
          monthLabel: selectedSmtPeriodLabel,
          storeUpt,
          storeApt,
          totalQty: prevTotalQty,
          totalArticles: prevTotalArticles,
          totalReceipts: prevTotalReceipts,
          bySmt: uptAptBySmt,
        },
        basketSize: {
          monthLabel: selectedSmtPeriodLabel,
          storeBasketSize,
          totalSales: prevTotalNetSales,
          totalReceipts: prevTotalReceipts,
          multiSmtReceiptCount,
          items: basketSizeItems,
        },
        kamusKategori: {
          monthLabel: selectedSmtPeriodLabel,
          selectedMonth: isYtd ? 0 : periodMonth,
          months: kamusMonths,
          zones: kamusZones,
        },
      };
    })(),
    downloadReport: (() => {
      const fmtRpJt = (v: number): string => {
        const abs = Math.abs(v || 0);
        if (abs >= 1_000_000_000) {
          return `Rp${(v / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
        }
        if (abs >= 1_000_000) {
          return `Rp${(v / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
        }
        if (abs >= 1_000) {
          return `Rp${Math.round(v / 1_000).toLocaleString('id-ID')} Rb`;
        }
        return `Rp${Math.round(v).toLocaleString('id-ID')}`;
      };
      const fmtPct1 = (v: number): string => `${(v || 0).toFixed(1).replace('.', ',')}%`;
      const fmtSqmVal = (v: number): string => `${(v / 1_000_000).toFixed(2).replace('.', ',')} Jt/m²`;

      const prevMonth = latestFullMonth;
      const priorMonth = prevMonth > 1 ? prevMonth - 1 : 0;
      const yrShort = String(topProdActiveYear).slice(-2);
      const prevShortLabel = `${MONTH_SHORT_ID[prevMonth] || `Bln ${prevMonth}`} ${yrShort}`;
      const prevFullLabel = `${MONTH_FULL_ID[prevMonth] || latestFullMonthName} ${topProdActiveYear}`;
      const priorShortLabel =
        priorMonth >= 1 ? `${MONTH_SHORT_ID[priorMonth] || `Bln ${priorMonth}`} ${yrShort}` : '-';
      const ytdRangeLabel = `Jan–${MONTH_SHORT_ID[prevMonth] || latestFullMonthName} ${yrShort}`;

      // Store NET sales by month for activeYear (TARGET 2026 Net Sales + local net; fallback DETAIL SALES / 1.11)
      const storeNetByMonth = new Map<number, number>();
      const detailStoreNetMap = new Map<number, number>();
      for (const s of allSales) {
        if (s.year !== topProdActiveYear || s.month < 1 || s.month > 12) continue;
        detailStoreNetMap.set(s.month, (detailStoreNetMap.get(s.month) || 0) + s.amount / 1.11);
      }
      for (let m = 1; m <= prevMonth; m++) {
        const baseNet = state.storeTargetRow?.monthly[m]?.netSales;
        const localNet = localStoreNetByMonth[m] || 0;
        const monthNet =
          typeof baseNet === 'number' && baseNet > 0
            ? baseNet + localNet
            : detailStoreNetMap.get(m) || 0;
        storeNetByMonth.set(m, monthNet);
      }

      const getStoreTargetForMonth = (m: number): number => {
        if (state.storeTargetRow) {
          let tVal = state.storeTargetRow.monthly[m]?.target || 0;
          for (const ov of localEdits.targetOverrides) {
            if (ov.month === m && typeof ov.target === 'number') {
              const orig = state.targets.find((t) => t.deptCode === ov.deptCode)?.monthly[m]?.target || 0;
              tVal += ov.target - orig;
            }
          }
          return tVal;
        }
        return targets.reduce((acc, t) => acc + (t.monthly[m]?.target || 0), 0);
      };

      // ===== 1. PENCAPAIAN BULAN SEBELUMNYA (NET SALES) VS PRODUKTIVITAS SQM =====
      const prevStoreNet = storeNetByMonth.get(prevMonth) || 0;
      const priorStoreNet = priorMonth >= 1 ? storeNetByMonth.get(priorMonth) || 0 : 0;
      const prevStoreTarget = getStoreTargetForMonth(prevMonth);
      const prevStoreAchPct = prevStoreTarget > 0 ? (prevStoreNet / prevStoreTarget) * 100 : 0;
      const momGrowthPct =
        priorStoreNet > 0 ? ((prevStoreNet - priorStoreNet) / priorStoreNet) * 100 : 0;

      let ytdStoreNet = 0;
      let ytdStoreTarget = 0;
      for (let m = 1; m <= prevMonth; m++) {
        ytdStoreNet += storeNetByMonth.get(m) || 0;
        ytdStoreTarget += getStoreTargetForMonth(m);
      }
      const ytdStoreAchPct = ytdStoreTarget > 0 ? (ytdStoreNet / ytdStoreTarget) * 100 : 0;
      const prevStoreSqm = getStoreSqmForMonth(prevMonth);
      const prevIsPreMigration = prevMonth >= 1 && prevMonth <= 3;
      const prevStoreProdSqm = prevStoreSqm > 0 ? prevStoreNet / prevStoreSqm : 0;

      const deptSqmList = targets
        .filter((t) => getDeptSqmForMonth(t, prevMonth) > 0)
        .map((t) => {
          const dSqm = getDeptSqmForMonth(t, prevMonth);
          const dNet = getDeptSalesForSqmMonth(t.deptCode, prevMonth);
          const dTarget = getDeptTargetForSqmMonth(t.deptCode, prevMonth);
          const dProdSqm = dSqm > 0 ? dNet / dSqm : 0;
          const dAchPct = dTarget > 0 ? (dNet / dTarget) * 100 : 0;
          const quadrant: 'star' | 'high_ach_low_sqm' | 'low_ach_high_sqm' | 'focus' =
            dAchPct >= 100 && dProdSqm >= prevStoreProdSqm
              ? 'star'
              : dAchPct >= 100
                ? 'high_ach_low_sqm'
                : dProdSqm >= prevStoreProdSqm
                  ? 'low_ach_high_sqm'
                  : 'focus';
          const rptDeptCode =
            prevIsPreMigration && t.oldCodeLabel
              ? `${t.oldCodeLabel} (${t.deptCode === 'DA' ? 'DA–DD' : t.deptCode})`
              : t.deptCode === 'DA'
                ? 'DA–DD'
                : t.deptCode;
          const rptDeptName =
            prevIsPreMigration && t.oldDeptName
              ? t.oldDeptName
              : t.deptCode === 'DA'
                ? 'KELS'
                : t.deptName;
          return {
            rank: 0,
            deptCode: rptDeptCode,
            deptName: rptDeptName,
            salesGross: dNet,
            salesNet: dNet,
            target: dTarget,
            achievementPct: dAchPct,
            areaSqm: dSqm,
            productivitySqm: dProdSqm,
            quadrant,
          };
        })
        .sort((a, b) => b.productivitySqm - a.productivitySqm || b.achievementPct - a.achievementPct)
        .map((d, idx) => ({ ...d, rank: idx + 1 }));

      const over2JtDepts = deptSqmList.filter((d) => d.productivitySqm >= 2_000_000);
      const achieved100Depts = deptSqmList.filter((d) => d.achievementPct >= 100);
      const starDepts = deptSqmList.filter((d) => d.quadrant === 'star');
      const focusDepts = [...deptSqmList]
        .filter((d) => d.target > 0 && d.achievementPct < 100)
        .sort((a, b) => (b.target - b.salesNet) - (a.target - a.salesNet));
      const lowSqmLargeAreaDepts = [...deptSqmList]
        .filter((d) => d.areaSqm >= 100 && d.productivitySqm < prevStoreProdSqm)
        .sort((a, b) => a.productivitySqm - b.productivitySqm);
      const topProdDept = deptSqmList[0];
      const topAchDept = [...deptSqmList]
        .filter((d) => d.target > 0)
        .sort((a, b) => b.achievementPct - a.achievementPct)[0];

      const pencapaianInsights: string[] = [];
      pencapaianInsights.push(
        `Store ${prevShortLabel} mencatat Net Sales ${fmtRpJt(prevStoreNet)} (${fmtPct1(prevStoreAchPct)} dari target ${fmtRpJt(prevStoreTarget)}), ${momGrowthPct >= 0 ? 'tumbuh' : 'terkoreksi'} ${momGrowthPct >= 0 ? '+' : ''}${fmtPct1(momGrowthPct)} MoM vs ${priorShortLabel}, dengan YTD Nett ${fmtPct1(ytdStoreAchPct)}.`
      );
      if (topProdDept) {
        pencapaianInsights.push(
          `Produktivitas Store berada di ${fmtSqmVal(prevStoreProdSqm)} (${Math.round(prevStoreSqm).toLocaleString('id-ID')} m²); ${over2JtDepts.length} departemen menembus ≥2 Jt/m², dipimpin ${topProdDept.deptCode} ${topProdDept.deptName} (${fmtSqmVal(topProdDept.productivitySqm)} · Ach ${fmtPct1(topProdDept.achievementPct)}).`
        );
      }
      if (topAchDept) {
        pencapaianInsights.push(
          `${achieved100Depts.length} dari ${deptSqmList.length} departemen mencapai target ≥100% (${starDepts.length} masuk kuadran Star: Ach ≥100% & SQM di atas rata-rata Store), dengan pencapaian tertinggi di ${topAchDept.deptCode} ${topAchDept.deptName} (${fmtPct1(topAchDept.achievementPct)}).`
        );
      }
      if (focusDepts.length > 0) {
        const topGap = focusDepts.slice(0, 2).map((d) => `${d.deptCode} (${fmtPct1(d.achievementPct)}, ${fmtSqmVal(d.productivitySqm)})`).join(' & ');
        pencapaianInsights.push(
          `Gap pencapaian terbesar terhadap target ada pada ${topGap} sehingga menjadi prioritas akselerasi bulan berjalan.`
        );
      }

      const pencapaianReviews: string[] = [];
      if (lowSqmLargeAreaDepts.length > 0) {
        const targetsArea = lowSqmLargeAreaDepts.slice(0, 2).map((d) => `${d.deptCode} ${d.deptName} (${Math.round(d.areaSqm)} m²)`).join(' dan ');
        pencapaianReviews.push(
          `Evaluasi efektivitas layout & display pada area luas ber-SQM rendah (${targetsArea}): rapatkan assortment fast-moving dan pasang focal point hero SKU.`
        );
      } else {
        pencapaianReviews.push(
          `Pertahankan rasio produktivitas ruang di atas ${fmtSqmVal(prevStoreProdSqm)} dengan menjaga ketersediaan stok hero SKU di area utama.`
        );
      }
      if (focusDepts.length > 0) {
        const fNames = focusDepts.slice(0, 3).map((d) => d.deptCode).join(', ');
        pencapaianReviews.push(
          `Jalankan program promo bundling & active selling pada departemen under-target (${fNames}) untuk menutup shortfall target bulan berikutnya.`
        );
      }
      if (starDepts.length > 0) {
        const sNames = starDepts.slice(0, 3).map((d) => d.deptCode).join(', ');
        pencapaianReviews.push(
          `Replikasi pola display, stock depth, dan cross-selling dari departemen Kuadran Star (${sNames}) ke departemen kategori berdekatan.`
        );
      }

      // ===== 2. PEOPLE BULAN SEBELUMNYA: CLUSTER BASKET SIZE × KAMUS KATEGORI =====
      const normNameKey = (raw: string): string =>
        (raw || '').trim().toUpperCase().replace(/\.+/g, '').replace(/\s+/g, ' ').trim();
      const parseSmtId = (raw: string): { nik: string; name: string } => {
        const cleanRaw = (raw || '').trim();
        const parts = cleanRaw.split(' - ');
        if (parts.length > 1) {
          return { nik: parts[0].trim(), name: parts.slice(1).join(' - ').trim() || cleanRaw };
        }
        return { nik: '', name: cleanRaw || 'Unknown' };
      };
      const smtRoster = state.smtTargets || [];
      const rosterByNik = new Map<string, SmtTargetRecord>();
      const rosterByName = new Map<string, SmtTargetRecord>();
      for (const smt of smtRoster) {
        if (smt.nik) rosterByNik.set(smt.nik.trim(), smt);
        const nk = normNameKey(smt.name);
        if (nk) rosterByName.set(nk, smt);
      }
      const resolveSmt = (rawKary: string): SmtTargetRecord | null => {
        if (!rawKary) return null;
        const p = parseSmtId(rawKary);
        if (p.nik && rosterByNik.has(p.nik)) return rosterByNik.get(p.nik)!;
        const nk = normNameKey(p.name);
        if (nk && rosterByName.has(nk)) return rosterByName.get(nk)!;
        return null;
      };

      // Strictly prevMonth SMT metrics + Store Basket Size + Kamus Kategori cross-selling sessions
      const prevSmtAcc = new Map<
        string,
        { salesGross: number; receipts: Set<string>; kamusTrx: number; kamusSessionSet: Set<string> }
      >();
      for (const smt of smtRoster) {
        prevSmtAcc.set(smt.nik, {
          salesGross: 0,
          receipts: new Set<string>(),
          kamusTrx: 0,
          kamusSessionSet: new Set<string>(),
        });
      }

      const prevStoreRecTotals = new Map<string, number>();

      const extractDayKeyRpt = (receiveNo: string, transdate: string, year: number, month: number): string => {
        const recMatch = (receiveNo || '').match(/\.(\d{4})(\d{2})(\d{2})\./);
        if (recMatch) return `${recMatch[1]}-${recMatch[2]}-${recMatch[3]}`;
        const td = (transdate || '').trim();
        const slash = td.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
        if (slash) {
          const d = slash[1].padStart(2, '0');
          const m = slash[2].padStart(2, '0');
          const y = slash[3].length === 2 ? `20${slash[3]}` : slash[3];
          return `${y}-${m}-${d}`;
        }
        return `${year}-${String(month).padStart(2, '0')}-${td || '00'}`;
      };

      const classifyTagsRpt = (deptRaw: string, articleRaw: string, articleNameRaw: string): string[] => {
        const dept = (deptRaw || '').trim().toUpperCase();
        const tags: string[] = [];
        if (dept === 'BA' || dept === 'BC') {
          tags.push('BA_BC');
        } else if (
          dept === 'BB' || dept === 'BK' || dept === 'BL' || dept === 'BM' || dept === 'BO' ||
          dept === 'BG' || dept === 'BF' || dept === 'BJ' || dept === 'BD' || dept === 'BE' || dept === 'BN'
        ) {
          tags.push(dept);
        } else if (dept === 'BI') {
          const hay = `${articleRaw || ''} ${articleNameRaw || ''}`.toUpperCase();
          if (/BEDDING/.test(hay)) tags.push('BI_BEDDING');
          else if (/BED\s*SET|BUNKBED|\bBED\b/.test(hay)) tags.push('BI_BED');
        }
        return tags;
      };

      type PrevCrossSession = {
        u47Tags: Set<string>;
        allTags: Set<string>;
        tagSmts: Map<string, Set<string>>;
      };
      const prevCrossSessions = new Map<string, PrevCrossSession>();

      // Also track Furnipro & Comser across all months 1..prevMonth in one pass!
      const furniproByMonth = new Map<number, { gross: number; qty: number; receipts: Set<string> }>();
      const comserByMonth = new Map<number, { gross: number; qty: number; receipts: Set<string> }>();
      const furniproSmtPrev = new Map<string, { gross: number; qty: number; receipts: Set<string> }>();
      const furniproSmtYtd = new Map<string, { gross: number; qty: number; receipts: Set<string> }>();
      const comserSmtPrev = new Map<string, { gross: number; qty: number; receipts: Set<string> }>();
      const comserSmtYtd = new Map<string, { gross: number; qty: number; receipts: Set<string> }>();
      for (let m = 1; m <= prevMonth; m++) {
        furniproByMonth.set(m, { gross: 0, qty: 0, receipts: new Set<string>() });
        comserByMonth.set(m, { gross: 0, qty: 0, receipts: new Set<string>() });
      }
      for (const smt of smtRoster) {
        furniproSmtPrev.set(smt.nik, { gross: 0, qty: 0, receipts: new Set<string>() });
        furniproSmtYtd.set(smt.nik, { gross: 0, qty: 0, receipts: new Set<string>() });
        comserSmtPrev.set(smt.nik, { gross: 0, qty: 0, receipts: new Set<string>() });
        comserSmtYtd.set(smt.nik, { gross: 0, qty: 0, receipts: new Set<string>() });
      }

      for (const s of allSales) {
        if (s.year !== topProdActiveYear || s.month < 1 || s.month > prevMonth) continue;
        const recKey = (s.receiveNo || '').trim();
        const effectiveRec = recKey || `ROW-${s.id}`;
        const deptCode = (s.dept || '').trim().toUpperCase();
        const matchedSmt = resolveSmt(s.karyawan);

        // Furnipro & Comser (YTD & Monthly)
        const isFurnipro = /FURNIPRO/i.test(s.article || '') || /FURNIPRO/i.test(s.articleName || '');
        if (isFurnipro) {
          const fm = furniproByMonth.get(s.month)!;
          fm.gross += s.amount;
          fm.qty += s.quantity;
          fm.receipts.add(effectiveRec);
          if (matchedSmt) {
            const fy = furniproSmtYtd.get(matchedSmt.nik)!;
            fy.gross += s.amount;
            fy.qty += s.quantity;
            fy.receipts.add(effectiveRec);
            if (s.month === prevMonth) {
              const fp = furniproSmtPrev.get(matchedSmt.nik)!;
              fp.gross += s.amount;
              fp.qty += s.quantity;
              fp.receipts.add(effectiveRec);
            }
          }
        } else if (deptCode === 'AJ') {
          const cm = comserByMonth.get(s.month)!;
          cm.gross += s.amount;
          cm.qty += s.quantity;
          cm.receipts.add(effectiveRec);
          if (matchedSmt) {
            const cy = comserSmtYtd.get(matchedSmt.nik)!;
            cy.gross += s.amount;
            cy.qty += s.quantity;
            cy.receipts.add(effectiveRec);
            if (s.month === prevMonth) {
              const cp = comserSmtPrev.get(matchedSmt.nik)!;
              cp.gross += s.amount;
              cp.qty += s.quantity;
              cp.receipts.add(effectiveRec);
            }
          }
        }

        // PrevMonth People & Kamus Kategori
        if (s.month === prevMonth) {
          prevStoreRecTotals.set(effectiveRec, (prevStoreRecTotals.get(effectiveRec) || 0) + s.amount);
          if (matchedSmt) {
            const entry = prevSmtAcc.get(matchedSmt.nik)!;
            entry.salesGross += s.amount;
            entry.receipts.add(effectiveRec);
          }

          const isU47 = /^U47/i.test(recKey);
          const is47 = /^47/i.test(recKey);
          if (isU47 || is47) {
            const card = (s.cardId || '').trim().toUpperCase();
            const hasMember = card !== '' && card !== '0' && card !== '-';
            if (hasMember || isU47) {
              const dayKey = extractDayKeyRpt(recKey, s.transdate, s.year, s.month);
              const sessionKey = hasMember ? `${s.month}|${dayKey}|MEM:${card}` : `${s.month}|${dayKey}|REC:${recKey}`;
              let sess = prevCrossSessions.get(sessionKey);
              if (!sess) {
                sess = { u47Tags: new Set<string>(), allTags: new Set<string>(), tagSmts: new Map() };
                prevCrossSessions.set(sessionKey, sess);
              }
              const tags = classifyTagsRpt(s.dept, s.article, s.articleName);
              for (const tag of tags) {
                sess.allTags.add(tag);
                if (isU47) sess.u47Tags.add(tag);
                if (matchedSmt) {
                  let sSet = sess.tagSmts.get(tag);
                  if (!sSet) {
                    sSet = new Set<string>();
                    sess.tagSmts.set(tag, sSet);
                  }
                  sSet.add(matchedSmt.nik);
                }
              }
            }
          }
        }
      }

      const RPT_ZONES: Array<{
        id: 'living' | 'sleeping' | 'dining';
        name: string;
        pairs: Array<{ label: string; a: string; b: string }>;
      }> = [
        {
          id: 'living',
          name: 'Living Zone',
          pairs: [
            { label: 'BA/BC × BB', a: 'BA_BC', b: 'BB' },
            { label: 'BA/BC × BK', a: 'BA_BC', b: 'BK' },
            { label: 'BA/BC × BL', a: 'BA_BC', b: 'BL' },
            { label: 'BA/BC × BM', a: 'BA_BC', b: 'BM' },
            { label: 'BA/BC × BO', a: 'BA_BC', b: 'BO' },
          ],
        },
        {
          id: 'sleeping',
          name: 'Sleeping Zone',
          pairs: [
            { label: 'BG × BF', a: 'BG', b: 'BF' },
            { label: 'BG × BJ', a: 'BG', b: 'BJ' },
            { label: 'BF × BJ', a: 'BF', b: 'BJ' },
            { label: 'BI (FURNI) X BI (ACCS)', a: 'BI_BED', b: 'BI_BEDDING' },
          ],
        },
        {
          id: 'dining',
          name: 'Dining Zone',
          pairs: [
            { label: 'BD × BE', a: 'BD', b: 'BE' },
            { label: 'BD × BN', a: 'BD', b: 'BN' },
            { label: 'BE × BN', a: 'BE', b: 'BN' },
          ],
        },
      ];

      let totalKamusTrxPrev = 0;
      const globalKamusSessionKeys = new Set<string>();
      const zoneSummaryRaw = RPT_ZONES.map((z) => {
        let zCount = 0;
        let topPairLabel = z.pairs[0]?.label || '-';
        let topPairCount = 0;
        for (const p of z.pairs) {
          let pCount = 0;
          for (const [sessKey, sess] of prevCrossSessions.entries()) {
            if (
              sess.allTags.has(p.a) &&
              sess.allTags.has(p.b) &&
              (sess.u47Tags.has(p.a) || sess.u47Tags.has(p.b))
            ) {
              pCount += 1;
              globalKamusSessionKeys.add(sessKey);
              const involvedSmts = new Set<string>();
              const smtsA = sess.tagSmts.get(p.a);
              const smtsB = sess.tagSmts.get(p.b);
              if (smtsA) for (const nik of smtsA) involvedSmts.add(nik);
              if (smtsB) for (const nik of smtsB) involvedSmts.add(nik);
              for (const nik of involvedSmts) {
                const st = prevSmtAcc.get(nik);
                if (st) {
                  st.kamusTrx += 1;
                  st.kamusSessionSet.add(sessKey);
                }
              }
            }
          }
          zCount += pCount;
          if (pCount > topPairCount) {
            topPairCount = pCount;
            topPairLabel = p.label;
          }
        }
        totalKamusTrxPrev += zCount;
        return { id: z.id, name: z.name, count: zCount, topPairLabel, topPairCount };
      });

      const zoneSummary = zoneSummaryRaw.map((z) => ({
        ...z,
        sharePct: totalKamusTrxPrev > 0 ? (z.count / totalKamusTrxPrev) * 100 : 0,
      }));

      let peoplePrevTotalSalesNet = 0;
      let peoplePrevTotalTarget = 0;
      const activePrevSmtCount = smtRoster.filter(
        (smt) => (prevSmtAcc.get(smt.nik)?.salesGross || 0) > 0
      ).length;
      const fallbackSmtPrevTarget =
        prevStoreTarget > 0 ? prevStoreTarget / Math.max(1, activePrevSmtCount || smtRoster.length) : 0;
      const smtClusterRows = smtRoster.map((smt) => {
        const acc = prevSmtAcc.get(smt.nik)!;
        const achvmnt = acc.salesGross / 1.11;
        const targetVal = smt.monthly[prevMonth] || (acc.salesGross > 0 ? fallbackSmtPrevTarget : 0);
        const recCount = acc.receipts.size;
        const basketSize = recCount > 0 ? achvmnt / recCount : 0;
        const kamusSessions = acc.kamusSessionSet.size;
        const kamusRatePct = recCount > 0 ? (kamusSessions / recCount) * 100 : 0;
        peoplePrevTotalSalesNet += achvmnt;
        peoplePrevTotalTarget += targetVal;
        return {
          nik: smt.nik,
          name: smt.name,
          achvmnt,
          target: targetVal,
          achievementPct: targetVal > 0 ? (achvmnt / targetVal) * 100 : 0,
          basketSize,
          receipts: recCount,
          kamusTrx: acc.kamusTrx,
          kamusSessions,
          kamusRatePct,
        };
      });

      const activeSmtRows = smtClusterRows.filter((x) => x.basketSize > 0);
      const achievedSmtCount = smtClusterRows.filter((x) => x.target > 0 && x.achievementPct >= 100).length;
      const peopleOverallAchPct =
        peoplePrevTotalTarget > 0 ? (peoplePrevTotalSalesNet / peoplePrevTotalTarget) * 100 : 0;

      let prevStoreRecSum = 0;
      for (const amt of prevStoreRecTotals.values()) prevStoreRecSum += amt;
      const peopleStoreBasketSize =
        prevStoreRecTotals.size > 0 ? prevStoreRecSum / 1.11 / prevStoreRecTotals.size : 0;

      // Pearson correlation r between SMT Basket Size and SMT Kamus Kategori Trx
      let correlationR = 0;
      if (activeSmtRows.length >= 3) {
        const n = activeSmtRows.length;
        const meanX = activeSmtRows.reduce((s, r) => s + r.basketSize, 0) / n;
        const meanY = activeSmtRows.reduce((s, r) => s + r.kamusTrx, 0) / n;
        let num = 0;
        let denX = 0;
        let denY = 0;
        for (const r of activeSmtRows) {
          const dx = r.basketSize - meanX;
          const dy = r.kamusTrx - meanY;
          num += dx * dy;
          denX += dx * dx;
          denY += dy * dy;
        }
        correlationR = denX > 0 && denY > 0 ? num / Math.sqrt(denX * denY) : 0;
      }
      const correlationLabel =
        correlationR >= 0.6
          ? 'Korelasi Positif Kuat'
          : correlationR >= 0.3
            ? 'Korelasi Positif Moderat'
            : correlationR > 0.05
              ? 'Korelasi Positif Ringan'
              : correlationR < -0.2
                ? 'Korelasi Negatif'
                : 'Korelasi Netral';

      const clusterDefs: Array<{
        id: 'hijau' | 'biru' | 'kuning' | 'merah';
        label: string;
        rangeLabel: string;
        test: (bs: number) => boolean;
      }> = [
        { id: 'hijau', label: 'Cluster Hijau', rangeLabel: '≥ 2 Jt', test: (bs) => bs >= 2_000_000 },
        {
          id: 'biru',
          label: 'Cluster Biru',
          rangeLabel: '1,5 – 2 Jt',
          test: (bs) => bs >= 1_500_000 && bs < 2_000_000,
        },
        {
          id: 'kuning',
          label: 'Cluster Kuning',
          rangeLabel: '1 – 1,5 Jt',
          test: (bs) => bs >= 1_000_000 && bs < 1_500_000,
        },
        { id: 'merah', label: 'Cluster Merah', rangeLabel: '< 1 Jt', test: (bs) => bs > 0 && bs < 1_000_000 },
      ];

      const clusters = clusterDefs.map((cd) => {
        const members = activeSmtRows
          .filter((x) => cd.test(x.basketSize))
          .sort((a, b) => b.basketSize - a.basketSize || b.kamusTrx - a.kamusTrx);
        const cnt = members.length;
        const avgBasketSize = cnt > 0 ? members.reduce((s, m) => s + m.basketSize, 0) / cnt : 0;
        const avgAchievementPct = cnt > 0 ? members.reduce((s, m) => s + m.achievementPct, 0) / cnt : 0;
        const totalSalesNet = members.reduce((s, m) => s + m.achvmnt, 0);
        const totalKamusTrx = members.reduce((s, m) => s + m.kamusTrx, 0);
        const avgKamusTrxPerSmt = cnt > 0 ? totalKamusTrx / cnt : 0;
        const avgKamusRatePct = cnt > 0 ? members.reduce((s, m) => s + m.kamusRatePct, 0) / cnt : 0;
        return {
          id: cd.id,
          label: cd.label,
          rangeLabel: cd.rangeLabel,
          smtCount: cnt,
          avgBasketSize,
          avgAchievementPct,
          totalSalesNet,
          totalKamusTrx,
          avgKamusTrxPerSmt,
          avgKamusRatePct,
          smts: members,
        };
      });

      const topKamusSmts = [...activeSmtRows]
        .sort((a, b) => b.kamusTrx - a.kamusTrx || b.basketSize - a.basketSize)
        .slice(0, 6);

      const cHijau = clusters[0];
      const cBiru = clusters[1];
      const cKuning = clusters[2];
      const cMerah = clusters[3];
      const topZone = [...zoneSummary].sort((a, b) => b.count - a.count)[0];
      const highClusterAvgKamus =
        cHijau.smtCount + cBiru.smtCount > 0
          ? (cHijau.totalKamusTrx + cBiru.totalKamusTrx) / (cHijau.smtCount + cBiru.smtCount)
          : 0;
      const lowClusterAvgKamus =
        cKuning.smtCount + cMerah.smtCount > 0
          ? (cKuning.totalKamusTrx + cMerah.totalKamusTrx) / (cKuning.smtCount + cMerah.smtCount)
          : 0;

      const peopleInsights: string[] = [];
      peopleInsights.push(
        `Tim People (${activeSmtRows.length} SMT aktif) mencatat total Nett ${fmtRpJt(peoplePrevTotalSalesNet)} (${fmtPct1(peopleOverallAchPct)} dari target), dengan ${achievedSmtCount} SMT mencapai ≥100% dan Basket Size Store ${fmtRpJt(peopleStoreBasketSize)}.`
      );
      peopleInsights.push(
        `Sebaran Cluster Basket Size: Hijau (≥2 Jt) ${cHijau.smtCount} SMT, Biru (1,5–2 Jt) ${cBiru.smtCount} SMT, Kuning (1–1,5 Jt) ${cKuning.smtCount} SMT, dan Merah (<1 Jt) ${cMerah.smtCount} SMT.`
      );
      peopleInsights.push(
        `Korelasi Basket Size vs Kamus Kategori menunjukkan ${correlationLabel} (r = ${correlationR.toFixed(2).replace('.', ',')}): SMT Cluster Hijau–Biru rata-rata membukukan ${highClusterAvgKamus.toFixed(1).replace('.', ',')} trx Kamus/SMT vs ${lowClusterAvgKamus.toFixed(1).replace('.', ',')} trx/SMT di Cluster Kuning–Merah.`
      );
      if (topZone) {
        peopleInsights.push(
          `Total ${totalKamusTrxPrev} transaksi cross-selling Kamus Kategori di ${prevShortLabel} didominasi ${topZone.name} (${topZone.count} trx · ${fmtPct1(topZone.sharePct)}), kombinasi terkuat ${topZone.topPairLabel} (${topZone.topPairCount} trx).`
        );
      }

      const peopleReviews: string[] = [];
      if (cKuning.smtCount + cMerah.smtCount > 0) {
        const lowerSmts = [...cMerah.smts, ...cKuning.smts].slice(0, 3).map((s) => s.name.split(' ')[0]).join(', ');
        peopleReviews.push(
          `Coaching intensif cross-selling Kamus Kategori untuk SMT Cluster Kuning & Merah (${lowerSmts}) agar konsisten menawarkan produk pendamping (table, decor, bedding, homeware) pada setiap transaksi utama.`
        );
      } else {
        peopleReviews.push(
          `Pertahankan eksekusi cross-selling seluruh SMT di atas Rp1,5 Jt dengan standar bundling produk utama + aksesoris ruangan.`
        );
      }
      if (topKamusSmts[0]) {
        peopleReviews.push(
          `Jadikan ${topKamusSmts[0].name} (${topKamusSmts[0].kamusTrx} trx Kamus · BS ${fmtRpJt(topKamusSmts[0].basketSize)}) sebagai role-model roleplay pagi untuk menduplikasi teknik bundling antar departemen.`
        );
      }
      const weakestZone = [...zoneSummary].sort((a, b) => a.count - b.count)[0];
      if (weakestZone) {
        peopleReviews.push(
          `Aktifkan dorongan cross-selling pada ${weakestZone.name} (${weakestZone.count} trx) melalui penempatan produk komplementer di jalur display utama.`
        );
      }

      // ===== 3. FURNIPRO & COMSER =====
      const buildServiceSeries = (
        byMonthMap: Map<number, { gross: number; qty: number; receipts: Set<string> }>,
        smtPrevMap: Map<string, { gross: number; qty: number; receipts: Set<string> }>,
        smtYtdMap: Map<string, { gross: number; qty: number; receipts: Set<string> }>
      ) => {
        const monthlyRows: Array<{ month: number; label: string; salesNet: number; qty: number; receipts: number }> = [];
        let ytdSalesNet = 0;
        let ytdQty = 0;
        let ytdReceipts = 0;
        for (let m = 1; m <= prevMonth; m++) {
          const st = byMonthMap.get(m)!;
          const net = st.gross / 1.11;
          ytdSalesNet += net;
          ytdQty += st.qty;
          ytdReceipts += st.receipts.size;
          monthlyRows.push({
            month: m,
            label: `${MONTH_SHORT_ID[m] || `Bln ${m}`}`,
            salesNet: net,
            qty: st.qty,
            receipts: st.receipts.size,
          });
        }
        const prevSt = byMonthMap.get(prevMonth)!;
        const prevNet = prevSt.gross / 1.11;
        const priorNet = priorMonth >= 1 ? (byMonthMap.get(priorMonth)?.gross || 0) / 1.11 : 0;
        const momPct = priorNet > 0 ? ((prevNet - priorNet) / priorNet) * 100 : 0;

        const mapRank = (srcMap: Map<string, { gross: number; qty: number; receipts: Set<string> }>) => {
          const totNet = Array.from(srcMap.values()).reduce((a, v) => a + v.gross / 1.11, 0);
          return smtRoster
            .map((smt) => {
              const st = srcMap.get(smt.nik)!;
              const sales = st.gross / 1.11;
              return {
                nik: smt.nik,
                name: smt.name,
                sales,
                qty: st.qty,
                receipts: st.receipts.size,
                sharePct: totNet > 0 ? (sales / totNet) * 100 : 0,
              };
            })
            .sort((a, b) => b.sales - a.sales || b.qty - a.qty || a.name.localeCompare(b.name))
            .map((x, idx) => ({ rank: idx + 1, ...x }));
        };

        const rankedPrev = mapRank(smtPrevMap);
        const rankedYtd = mapRank(smtYtdMap);
        return {
          prevMonthSalesNet: prevNet,
          prevMonthQty: prevSt.qty,
          prevMonthReceipts: prevSt.receipts.size,
          prevMonthActiveSmt: rankedPrev.filter((x) => x.sales > 0 || x.qty > 0).length,
          priorMonthSalesNet: priorNet,
          momGrowthPct: momPct,
          ytdSalesNet,
          ytdQty,
          ytdReceipts,
          monthlyRows,
          topSmtsPrevMonth: rankedPrev.slice(0, 8),
          topSmtsYtd: rankedYtd.slice(0, 6),
        };
      };

      const furniproSeries = buildServiceSeries(furniproByMonth, furniproSmtPrev, furniproSmtYtd);
      const comserSeries = buildServiceSeries(comserByMonth, comserSmtPrev, comserSmtYtd);
      const combinedPrevMonthNet = furniproSeries.prevMonthSalesNet + comserSeries.prevMonthSalesNet;
      const combinedYtdNet = furniproSeries.ytdSalesNet + comserSeries.ytdSalesNet;
      const furniproSharePrevPct =
        combinedPrevMonthNet > 0 ? (furniproSeries.prevMonthSalesNet / combinedPrevMonthNet) * 100 : 0;
      const comserSharePrevPct =
        combinedPrevMonthNet > 0 ? (comserSeries.prevMonthSalesNet / combinedPrevMonthNet) * 100 : 0;
      const serviceShareOfStorePrevPct =
        prevStoreNet > 0 ? (combinedPrevMonthNet / prevStoreNet) * 100 : 0;

      const fcInsights: string[] = [];
      fcInsights.push(
        `Gabungan Furnipro & Comser di ${prevShortLabel} mencapai Nett ${fmtRpJt(combinedPrevMonthNet)} (${fmtPct1(serviceShareOfStorePrevPct)} dari Store Nett) dan kumulatif ${ytdRangeLabel} sebesar ${fmtRpJt(combinedYtdNet)}.`
      );
      fcInsights.push(
        `Furnipro membukukan ${fmtRpJt(furniproSeries.prevMonthSalesNet)} (${furniproSeries.prevMonthReceipts} trx, ${furniproSeries.momGrowthPct >= 0 ? '+' : ''}${fmtPct1(furniproSeries.momGrowthPct)} MoM) dengan partisipasi ${furniproSeries.prevMonthActiveSmt}/${smtRoster.length} SMT; top SMT: ${furniproSeries.topSmtsPrevMonth[0]?.name || '-'} (${fmtRpJt(furniproSeries.topSmtsPrevMonth[0]?.sales || 0)}).`
      );
      fcInsights.push(
        `Comser (Clean & Care, Jasa, Percepatan, dll.) menyumbang ${fmtRpJt(comserSeries.prevMonthSalesNet)} (${comserSeries.prevMonthReceipts} trx, ${comserSeries.momGrowthPct >= 0 ? '+' : ''}${fmtPct1(comserSeries.momGrowthPct)} MoM) dengan partisipasi ${comserSeries.prevMonthActiveSmt}/${smtRoster.length} SMT; top SMT: ${comserSeries.topSmtsPrevMonth[0]?.name || '-'} (${fmtRpJt(comserSeries.topSmtsPrevMonth[0]?.sales || 0)}).`
      );
      const fcReviews: string[] = [
        `Wajibkan penawaran proteksi Furnipro pada setiap transaksi Sofa, Mattress, & Dining bernilai tinggi agar partisipasi SMT naik menuju 100% roster aktif.`,
        `Optimalkan upsell Comser (jasa cuci/perawatan & percepatan kirim) saat closing di area kasir dan follow-up pelanggan member eksisting.`,
        `Adakan sharing session dari top kontributor (${furniproSeries.topSmtsPrevMonth[0]?.name || 'Top Furnipro'} & ${comserSeries.topSmtsPrevMonth[0]?.name || 'Top Comser'}) untuk menyamakan script penawaran jasa.`,
      ];

      // ===== 4. RUPA-RUPA (anchored to latest available month in PAYMENT TYPE up to prevMonth) =====
      const rrMonthAgg = new Map<number, { amount: number; transactions: number }>();
      let rrLatestMonth = 0;
      for (const rec of state.ruparupaRecords) {
        if (rec.year !== topProdActiveYear) continue;
        if (rec.month >= 1 && rec.month <= 12) {
          if (rec.month <= prevMonth && rec.month > rrLatestMonth) rrLatestMonth = rec.month;
          const cur = rrMonthAgg.get(rec.month) || { amount: 0, transactions: 0 };
          cur.amount += rec.amount;
          cur.transactions += 1;
          rrMonthAgg.set(rec.month, cur);
        }
      }
      const rrRefMonth = rrLatestMonth || prevMonth;
      const rrPriorMonth = rrRefMonth > 1 ? rrRefMonth - 1 : 0;
      const rrPrevShortLabel = `${MONTH_SHORT_ID[rrRefMonth] || `Bln ${rrRefMonth}`} ${yrShort}`;
      const rrPrevFullLabel = `${MONTH_FULL_ID[rrRefMonth] || MONTH_NAMES_ID[rrRefMonth]} ${topProdActiveYear}`;
      const rrPriorShortLabel =
        rrPriorMonth >= 1 ? `${MONTH_SHORT_ID[rrPriorMonth] || `Bln ${rrPriorMonth}`} ${yrShort}` : '-';
      const rrYtdRangeLabel = `Jan–${MONTH_SHORT_ID[rrRefMonth] || `Bln ${rrRefMonth}`} ${yrShort}`;

      let rrYtdAmount = 0;
      let rrYtdTx = 0;
      let rrYtdStoreNet = 0;
      for (let m = 1; m <= rrRefMonth; m++) {
        const st = rrMonthAgg.get(m);
        if (st) {
          rrYtdAmount += st.amount;
          rrYtdTx += st.transactions;
        }
        rrYtdStoreNet += storeNetByMonth.get(m) || 0;
      }
      const rrPrevAmount = rrMonthAgg.get(rrRefMonth)?.amount || 0;
      const rrPrevTx = rrMonthAgg.get(rrRefMonth)?.transactions || 0;
      const rrPriorAmount = rrPriorMonth >= 1 ? rrMonthAgg.get(rrPriorMonth)?.amount || 0 : 0;
      const rrMomGrowthPct =
        rrPriorAmount > 0 ? ((rrPrevAmount - rrPriorAmount) / rrPriorAmount) * 100 : 0;
      const rrPrevAvgTicket = rrPrevTx > 0 ? rrPrevAmount / rrPrevTx : 0;
      const rrYtdAvgTicket = rrYtdTx > 0 ? rrYtdAmount / rrYtdTx : 0;
      const rrRefStoreNet = storeNetByMonth.get(rrRefMonth) || 0;
      const rrPrevSharePct = rrRefStoreNet > 0 ? (rrPrevAmount / rrRefStoreNet) * 100 : 0;
      const rrYtdSharePct = rrYtdStoreNet > 0 ? (rrYtdAmount / rrYtdStoreNet) * 100 : 0;
      const rrAvgMonthly = rrRefMonth > 0 ? rrYtdAmount / rrRefMonth : 0;

      const rrMonthlyRows: Array<{
        month: number;
        label: string;
        amount: number;
        transactions: number;
        avgTicket: number;
        storeSharePct: number;
      }> = [];
      let peakRow = { label: '-', amount: -1 };
      let lowRow = { label: '-', amount: Number.POSITIVE_INFINITY };
      for (let m = 1; m <= rrRefMonth; m++) {
        const st = rrMonthAgg.get(m) || { amount: 0, transactions: 0 };
        const stStoreNet = storeNetByMonth.get(m) || 0;
        const lbl = `${MONTH_SHORT_ID[m] || `Bln ${m}`} ${yrShort}`;
        const row = {
          month: m,
          label: lbl,
          amount: st.amount,
          transactions: st.transactions,
          avgTicket: st.transactions > 0 ? st.amount / st.transactions : 0,
          storeSharePct: stStoreNet > 0 ? (st.amount / stStoreNet) * 100 : 0,
        };
        rrMonthlyRows.push(row);
        if (row.amount > peakRow.amount) peakRow = { label: lbl, amount: row.amount };
        if (row.amount > 0 && row.amount < lowRow.amount) lowRow = { label: lbl, amount: row.amount };
      }
      if (lowRow.amount === Number.POSITIVE_INFINITY) lowRow = { label: '-', amount: 0 };

      const rrInsights: string[] = [
        `Penjualan Rupa-Rupa ${rrPrevShortLabel} mencapai ${fmtRpJt(rrPrevAmount)} dari ${rrPrevTx.toLocaleString('id-ID')} transaksi (rata-rata ${fmtRpJt(rrPrevAvgTicket)}/trx), ${rrMomGrowthPct >= 0 ? 'naik' : 'turun'} ${rrMomGrowthPct >= 0 ? '+' : ''}${fmtPct1(rrMomGrowthPct)} MoM vs ${rrPriorShortLabel}.`,
        `Secara akumulasi ${rrYtdRangeLabel}, Rupa-Rupa membukukan ${fmtRpJt(rrYtdAmount)} (${rrYtdTx.toLocaleString('id-ID')} trx · kontribusi ${fmtPct1(rrYtdSharePct)} terhadap total Store Nett) dengan rata-rata ${fmtRpJt(rrAvgMonthly)}/bulan.`,
        `Performa tertinggi tercatat pada ${peakRow.label} sebesar ${fmtRpJt(peakRow.amount)}, sedangkan kontribusi ${rrPrevShortLabel} berada di ${fmtPct1(rrPrevSharePct)} dari Store Net Sales.`,
      ];
      const rrReviews: string[] = [
        `Dorong transaksi Scan & Shop / Omni-channel Rupa-Rupa saat stok display kosong di toko (out-of-stock rescue) agar tidak kehilangan potensi sales.`,
        `Aktifkan edukasi voucher & promo aplikasi Rupa-Rupa oleh seluruh SMT untuk menjaga rata-rata nilai transaksi di atas ${fmtRpJt(Math.max(rrPrevAvgTicket, rrYtdAvgTicket))}.`,
        `Replika momentum promo puncak ${peakRow.label} dengan jadwal aktivasi member digital di pekan gajian dan akhir pekan.`,
      ];

      // ===== 5. PENCAPAIAN SMT BY DEPT (5 SMT TERBAWAH & 5 SMT TERATAS + NAMA SERING MUNCUL) =====
      const activePrevSmtList = (() => {
        const rawList = smtRoster.map((smt) => ({
          smt,
          target: smt.monthly[prevMonth] || 0,
        }));
        const sumAssigned = rawList.reduce((acc, item) => acc + item.target, 0);
        if (sumAssigned > 0) {
          return rawList.filter((item) => item.target > 0);
        }
        const fallbackTgt = smtRoster.length > 0 && prevStoreTarget > 0 ? prevStoreTarget / smtRoster.length : 0;
        return rawList.map((item) => ({ smt: item.smt, target: fallbackTgt }));
      })();

      const totalActivePrevSmtTarget = activePrevSmtList.reduce((acc, item) => acc + item.target, 0);
      const prevSmtWeightMap = new Map<string, { target: number; weight: number }>();
      for (const item of activePrevSmtList) {
        const weight =
          totalActivePrevSmtTarget > 0
            ? item.target / totalActivePrevSmtTarget
            : activePrevSmtList.length > 0
              ? 1 / activePrevSmtList.length
              : 0;
        prevSmtWeightMap.set(item.smt.nik, { target: item.target, weight });
      }

      const prevCellSalesNet = new Map<string, number>();
      const prevOverallSmtSalesNet = new Map<string, number>();
      for (const s of allSales) {
        if (s.year !== topProdActiveYear || s.month !== prevMonth) continue;
        const matchedSmt = resolveSmt(s.karyawan);
        if (!matchedSmt) continue;
        const dCode = (s.dept || '').trim().toUpperCase();
        if (!dCode) continue;
        const netAmt = s.amount / 1.11;
        prevOverallSmtSalesNet.set(
          matchedSmt.nik,
          (prevOverallSmtSalesNet.get(matchedSmt.nik) || 0) + netAmt
        );
        const key = `${dCode}::${matchedSmt.nik}`;
        prevCellSalesNet.set(key, (prevCellSalesNet.get(key) || 0) + netAmt);
      }

      const prevOverallSmtAchPct = new Map<string, number>();
      for (const { smt, target } of activePrevSmtList) {
        const net = prevOverallSmtSalesNet.get(smt.nik) || 0;
        prevOverallSmtAchPct.set(smt.nik, target > 0 ? (net / target) * 100 : 0);
      }

      const smtByDeptTargetList = regularTargetDepts.filter(
        (t) => (t.monthly[prevMonth]?.target || 0) > 0
      );

      type FreqAcc = {
        nik: string;
        name: string;
        fullName: string;
        count: number;
        sumAchPct: number;
        totalSalesNet: number;
        deptCodes: string[];
      };
      const bottomFreqMap = new Map<string, FreqAcc>();
      const topFreqMap = new Map<string, FreqAcc>();

      const smtByDeptRows = smtByDeptTargetList.map((t) => {
        const dCode = t.deptCode;
        const dTarget = t.monthly[prevMonth]?.target || 0;
        const dNetSales = allDeptSalesByMonth[dCode]?.[prevMonth] || 0;
        const dAchPct = dTarget > 0 ? (dNetSales / dTarget) * 100 : 0;

        const evaluated = activePrevSmtList.map(({ smt }) => {
          const wInfo = prevSmtWeightMap.get(smt.nik) || { target: 0, weight: 0 };
          const breakdownTarget = dTarget * wInfo.weight;
          const salesNet = prevCellSalesNet.get(`${dCode}::${smt.nik}`) || 0;
          const achievementPct = breakdownTarget > 0 ? (salesNet / breakdownTarget) * 100 : 0;
          const gap = salesNet - breakdownTarget;
          const overallAch = prevOverallSmtAchPct.get(smt.nik) || 0;
          return {
            nik: smt.nik,
            name: smt.name,
            fullName: `${smt.nik} - ${smt.name}`,
            salesNet,
            target: breakdownTarget,
            achievementPct,
            gap,
            overallAch,
          };
        });

        const top5 = [...evaluated]
          .sort(
            (a, b) =>
              b.achievementPct - a.achievementPct ||
              b.salesNet - a.salesNet ||
              b.overallAch - a.overallAch ||
              a.name.localeCompare(b.name)
          )
          .slice(0, 5)
          .map((item, idx) => ({
            rank: idx + 1,
            nik: item.nik,
            name: item.name,
            salesNet: item.salesNet,
            target: item.target,
            achievementPct: item.achievementPct,
          }));

        const bottom5 = [...evaluated]
          .sort(
            (a, b) =>
              a.achievementPct - b.achievementPct ||
              a.salesNet - b.salesNet ||
              a.gap - b.gap ||
              a.overallAch - b.overallAch ||
              a.name.localeCompare(b.name)
          )
          .slice(0, 5)
          .map((item, idx) => ({
            rank: idx + 1,
            nik: item.nik,
            name: item.name,
            salesNet: item.salesNet,
            target: item.target,
            achievementPct: item.achievementPct,
          }));

        for (const item of bottom5) {
          let acc = bottomFreqMap.get(item.nik);
          if (!acc) {
            acc = {
              nik: item.nik,
              name: item.name,
              fullName: `${item.nik} - ${item.name}`,
              count: 0,
              sumAchPct: 0,
              totalSalesNet: 0,
              deptCodes: [],
            };
            bottomFreqMap.set(item.nik, acc);
          }
          acc.count += 1;
          acc.sumAchPct += item.achievementPct;
          acc.totalSalesNet += item.salesNet;
          acc.deptCodes.push(dCode);
        }

        for (const item of top5) {
          let acc = topFreqMap.get(item.nik);
          if (!acc) {
            acc = {
              nik: item.nik,
              name: item.name,
              fullName: `${item.nik} - ${item.name}`,
              count: 0,
              sumAchPct: 0,
              totalSalesNet: 0,
              deptCodes: [],
            };
            topFreqMap.set(item.nik, acc);
          }
          acc.count += 1;
          acc.sumAchPct += item.achievementPct;
          acc.totalSalesNet += item.salesNet;
          acc.deptCodes.push(dCode);
        }

        return {
          deptCode: dCode,
          deptName: t.deptName,
          deptTarget: dTarget,
          deptNetSales: dNetSales,
          deptAchievementPct: dAchPct,
          bottom5,
          top5,
        };
      });

      const totalSmtByDeptCount = smtByDeptRows.length;

      const frequentBottom = Array.from(bottomFreqMap.values())
        .map((acc) => ({
          rank: 0,
          nik: acc.nik,
          name: acc.name,
          fullName: acc.fullName,
          count: acc.count,
          totalDepts: totalSmtByDeptCount,
          sharePct: totalSmtByDeptCount > 0 ? (acc.count / totalSmtByDeptCount) * 100 : 0,
          avgAchievementPct: acc.count > 0 ? acc.sumAchPct / acc.count : 0,
          totalSalesNet: acc.totalSalesNet,
          deptCodes: acc.deptCodes,
        }))
        .sort(
          (a, b) =>
            b.count - a.count ||
            a.avgAchievementPct - b.avgAchievementPct ||
            a.totalSalesNet - b.totalSalesNet ||
            a.name.localeCompare(b.name)
        )
        .map((item, idx) => ({ ...item, rank: idx + 1 }));

      const frequentTop = Array.from(topFreqMap.values())
        .map((acc) => ({
          rank: 0,
          nik: acc.nik,
          name: acc.name,
          fullName: acc.fullName,
          count: acc.count,
          totalDepts: totalSmtByDeptCount,
          sharePct: totalSmtByDeptCount > 0 ? (acc.count / totalSmtByDeptCount) * 100 : 0,
          avgAchievementPct: acc.count > 0 ? acc.sumAchPct / acc.count : 0,
          totalSalesNet: acc.totalSalesNet,
          deptCodes: acc.deptCodes,
        }))
        .sort(
          (a, b) =>
            b.count - a.count ||
            b.avgAchievementPct - a.avgAchievementPct ||
            b.totalSalesNet - a.totalSalesNet ||
            a.name.localeCompare(b.name)
        )
        .map((item, idx) => ({ ...item, rank: idx + 1 }));

      const top3FreqBottom = frequentBottom.slice(0, 3);
      const top3FreqTop = frequentTop.slice(0, 3);

      const smtDeptBottomInsights: string[] = [
        top3FreqBottom.length > 0
          ? `Nama paling sering muncul di 5 SMT Terbawah (${prevShortLabel}): ${top3FreqBottom
              .map((s) => `${s.name} (${s.count}/${totalSmtByDeptCount} dept)`)
              .join(', ')}.`
          : `Belum terdapat data frekuensi 5 SMT terbawah pada periode ${prevShortLabel}.`,
        frequentBottom[0]
          ? `${frequentBottom[0].name} masuk 5 terbawah di ${fmtPct1(frequentBottom[0].sharePct)} departemen aktif (${frequentBottom[0].deptCodes.slice(0, 8).join(', ')}${frequentBottom[0].deptCodes.length > 8 ? ', dll.' : ''}) dengan rata-rata pencapaian ${fmtPct1(frequentBottom[0].avgAchievementPct)}.`
          : `Pemetaan 5 terbawah mencakup ${totalSmtByDeptCount} departemen bertarget.`,
        `Sebanyak ${frequentBottom.filter((s) => s.count >= 5).length} dari ${activePrevSmtList.length} SMT aktif tercatat berulang ≥5 kali pada kelompok 5 terbawah lintas departemen.`,
      ];

      const smtDeptBottomReviews: string[] = [
        top3FreqBottom.length > 0
          ? `Prioritaskan coaching 1-on-1 & pendampingan product knowledge lintas departemen bagi ${top3FreqBottom.map((s) => s.name).join(', ')} terutama pada departemen dengan kontribusi target besar.`
          : `Lakukan review berkala pencapaian SMT per departemen setiap pekan.`,
        `Terapkan target harian cross-department (minimal 2 departemen aktif per shift) agar SMT tidak hanya terfokus di 1–2 kategori produk saja.`,
        `Pasangkan SMT dengan frekuensi terbawah tinggi bersama top performer lintas departemen melalui sesi shadowing di jam sibuk akhir pekan.`,
      ];

      const smtDeptTopInsights: string[] = [
        top3FreqTop.length > 0
          ? `Nama paling sering muncul di 5 SMT Teratas (${prevShortLabel}): ${top3FreqTop
              .map((s) => `${s.name} (${s.count}/${totalSmtByDeptCount} dept)`)
              .join(', ')}.`
          : `Belum terdapat data frekuensi 5 SMT teratas pada periode ${prevShortLabel}.`,
        frequentTop[0]
          ? `${frequentTop[0].name} konsisten masuk 5 besar di ${fmtPct1(frequentTop[0].sharePct)} departemen (${frequentTop[0].deptCodes.slice(0, 8).join(', ')}${frequentTop[0].deptCodes.length > 8 ? ', dll.' : ''}) dengan rata-rata pencapaian ${fmtPct1(frequentTop[0].avgAchievementPct)}.`
          : `Pemetaan 5 teratas mencakup ${totalSmtByDeptCount} departemen bertarget.`,
        `Terdapat ${frequentTop.filter((s) => s.count >= 5).length} SMT unggulan yang rutin masuk 5 besar di ≥5 departemen berbeda dan jadi penyumbang penjualan utama di banyak kategori.`,
      ];

      const smtDeptTopReviews: string[] = [
        top3FreqTop.length > 0
          ? `Jadikan ${top3FreqTop.map((s) => s.name).join(', ')} sebagai mentor/role model cross-selling untuk membagikan teknik pendekatan pelanggan di berbagai departemen.`
          : `Dokumentasikan pola penjualan terbaik dari SMT berprestasi di tiap departemen.`,
        `Berikan apresiasi & rekognisi mingguan bagi SMT yang konsisten masuk 5 teratas di ≥5 departemen guna menjaga momentum tim.`,
        `Replika kombinasi penawaran produk dari 5 SMT teratas pada departemen yang pencapaiannya masih di bawah 100%.`,
      ];

      return {
        activeYear: topProdActiveYear,
        latestFullMonth: prevMonth,
        prevMonthLabel: prevShortLabel,
        prevMonthFullLabel: prevFullLabel,
        ytdLabel: ytdRangeLabel,
        pencapaianVsSqm: {
          prevMonthLabel: prevShortLabel,
          prevMonthFullLabel: prevFullLabel,
          priorMonthLabel: priorShortLabel,
          ytdLabel: ytdRangeLabel,
          storeSalesGross: prevStoreNet,
          storeSalesNet: prevStoreNet,
          storeTarget: prevStoreTarget,
          storeAchievementPct: prevStoreAchPct,
          priorMonthSalesGross: priorStoreNet,
          momGrowthPct,
          ytdSalesGross: ytdStoreNet,
          ytdTarget: ytdStoreTarget,
          ytdAchievementPct: ytdStoreAchPct,
          storeAreaSqm: prevStoreSqm,
          storeProductivitySqm: prevStoreProdSqm,
          over2JtCount: over2JtDepts.length,
          achieved100Count: achieved100Depts.length,
          departments: deptSqmList,
          insights: pencapaianInsights,
          reviews: pencapaianReviews,
        },
        peopleClusterKamus: {
          prevMonthLabel: prevShortLabel,
          prevMonthFullLabel: prevFullLabel,
          ytdLabel: ytdRangeLabel,
          totalSmt: smtRoster.length,
          activeSmtCount: activeSmtRows.length,
          achievedSmtCount,
          totalSalesNet: peoplePrevTotalSalesNet,
          totalTarget: peoplePrevTotalTarget,
          overallAchievementPct: peopleOverallAchPct,
          storeBasketSize: peopleStoreBasketSize,
          totalKamusTrx: totalKamusTrxPrev,
          totalKamusSessions: globalKamusSessionKeys.size,
          correlationR,
          correlationLabel,
          clusters,
          zones: zoneSummary,
          topKamusSmts,
          insights: peopleInsights,
          reviews: peopleReviews,
        },
        furniproComser: {
          prevMonthLabel: prevShortLabel,
          prevMonthFullLabel: prevFullLabel,
          priorMonthLabel: priorShortLabel,
          ytdLabel: ytdRangeLabel,
          totalSmtRoster: smtRoster.length,
          combinedPrevMonthNet,
          combinedYtdNet,
          furniproSharePrevPct,
          comserSharePrevPct,
          serviceShareOfStorePrevPct,
          furnipro: furniproSeries,
          comser: comserSeries,
          insights: fcInsights,
          reviews: fcReviews,
        },
        ruparupa: {
          prevMonthLabel: rrPrevShortLabel,
          prevMonthFullLabel: rrPrevFullLabel,
          priorMonthLabel: rrPriorShortLabel,
          ytdLabel: rrYtdRangeLabel,
          prevMonthAmount: rrPrevAmount,
          prevMonthTransactions: rrPrevTx,
          prevMonthAvgTicket: rrPrevAvgTicket,
          prevMonthShareOfStorePct: rrPrevSharePct,
          priorMonthAmount: rrPriorAmount,
          momGrowthPct: rrMomGrowthPct,
          ytdAmount: rrYtdAmount,
          ytdTransactions: rrYtdTx,
          ytdAvgTicket: rrYtdAvgTicket,
          ytdShareOfStorePct: rrYtdSharePct,
          avgMonthlyAmount: rrAvgMonthly,
          peakMonthLabel: peakRow.label,
          peakMonthAmount: peakRow.amount,
          lowestMonthLabel: lowRow.label,
          lowestMonthAmount: lowRow.amount,
          monthlyRows: rrMonthlyRows,
          insights: rrInsights,
          reviews: rrReviews,
        },
        smtByDept: {
          prevMonthLabel: prevShortLabel,
          prevMonthFullLabel: prevFullLabel,
          ytdLabel: ytdRangeLabel,
          totalDepts: totalSmtByDeptCount,
          activeSmtCount: activePrevSmtList.length,
          departments: smtByDeptRows,
          frequentBottom,
          frequentTop,
          bottomInsights: smtDeptBottomInsights,
          bottomReviews: smtDeptBottomReviews,
          topInsights: smtDeptTopInsights,
          topReviews: smtDeptTopReviews,
        },
        trenDesember: state.trenDesember || undefined,
        cluster2025vs2026: state.cluster2025vs2026 || undefined,
        weeklySmt: state.weeklySmt || undefined,
        weeklyStore: state.weeklyStore || undefined,
      };
    })(),
    smtDeptBreakdown: (() => {
      const smtRoster = state.smtTargets || [];
      const normNameKey = (raw: string): string =>
        (raw || '').trim().toUpperCase().replace(/\.+/g, '').replace(/\s+/g, ' ').trim();
      const parseSmtId = (raw: string): { nik: string; name: string } => {
        const cleanRaw = (raw || '').trim();
        const parts = cleanRaw.split(' - ');
        if (parts.length > 1) {
          return { nik: parts[0].trim(), name: parts.slice(1).join(' - ').trim() || cleanRaw };
        }
        return { nik: '', name: cleanRaw || 'Unknown' };
      };

      const rosterByNik = new Map<string, SmtTargetRecord>();
      const rosterByName = new Map<string, SmtTargetRecord>();
      for (const smt of smtRoster) {
        if (smt.nik) rosterByNik.set(smt.nik.trim(), smt);
        const nk = normNameKey(smt.name);
        if (nk) rosterByName.set(nk, smt);
      }
      const resolveSmt = (rawKary: string): SmtTargetRecord | null => {
        if (!rawKary) return null;
        const p = parseSmtId(rawKary);
        if (p.nik && rosterByNik.has(p.nik)) return rosterByNik.get(p.nik)!;
        const nk = normNameKey(p.name);
        if (nk && rosterByName.has(nk)) return rosterByName.get(nk)!;
        return null;
      };

      // Resolve each SMT's assigned target for the selected period (month or YTD)
      const rawSmtTargets = smtRoster.map((smt) => {
        let tgt = 0;
        if (isYtd) {
          if (smt.ytdTarget > 0) {
            tgt = smt.ytdTarget;
          } else {
            for (const m of sortedMonths) {
              tgt += smt.monthly[m] || 0;
            }
          }
        } else {
          tgt = smt.monthly[periodMonth] || 0;
        }
        return { smt, target: tgt };
      });

      const sumAssignedSmtTarget = rawSmtTargets.reduce((acc, x) => acc + x.target, 0);
      const fallbackPerSmt =
        smtRoster.length > 0 && storeTarget > 0 ? storeTarget / smtRoster.length : 0;

      const smtTargetInfo = rawSmtTargets.map(({ smt, target }) => {
        const effectiveTarget = sumAssignedSmtTarget > 0 ? target : fallbackPerSmt;
        return { smt, target: effectiveTarget };
      });

      const totalSmtTarget = smtTargetInfo.reduce((acc, x) => acc + x.target, 0);
      const smtWeights = new Map<string, { target: number; weight: number; weightPct: number }>();
      for (const { smt, target } of smtTargetInfo) {
        const weight =
          totalSmtTarget > 0
            ? target / totalSmtTarget
            : smtRoster.length > 0
              ? 1 / smtRoster.length
              : 0;
        smtWeights.set(smt.nik, { target, weight, weightPct: weight * 100 });
      }

      // Accumulate Net Sales (AMOUNT / 1.11) per (deptCode, smtNik) for the selected period
      const cellMap = new Map<
        string,
        { salesNet: number; qty: number; receipts: Set<string> }
      >();
      const smtTotalsMap = new Map<string, number>();
      let periodDetailTxCount = 0;

      for (const s of allSales) {
        if (!isYtd && s.month !== periodMonth) continue;
        if (isYtd && (s.month < 1 || s.month > latestFullMonth)) continue;
        periodDetailTxCount += 1;

        const matchedSmt = resolveSmt(s.karyawan);
        if (!matchedSmt) continue;

        const dCode = (s.dept || '').trim().toUpperCase();
        if (!dCode) continue;

        const netAmt = s.amount / 1.11;
        smtTotalsMap.set(matchedSmt.nik, (smtTotalsMap.get(matchedSmt.nik) || 0) + netAmt);

        const cellKey = `${dCode}::${matchedSmt.nik}`;
        let cell = cellMap.get(cellKey);
        if (!cell) {
          cell = { salesNet: 0, qty: 0, receipts: new Set<string>() };
          cellMap.set(cellKey, cell);
        }
        cell.salesNet += netAmt;
        cell.qty += s.quantity;
        const recKey = (s.receiveNo || '').trim() || s.id;
        cell.receipts.add(recKey);
      }

      // Build ordered department list (regular depts first, AJ/AL at bottom)
      const orderedTargetDepts = [...regularTargetDepts, ...bottomTargetDepts];
      const smtAchievedDeptCounts = new Map<string, number>();
      for (const smt of smtRoster) smtAchievedDeptCounts.set(smt.nik, 0);

      let deptCountWithTarget = 0;
      let achievedDeptBySmtCount = 0;

      const departments = orderedTargetDepts
        .map((t) => {
          const dCode = t.deptCode;
          let dTarget = 0;
          let dNetSales = 0;
          if (isYtd) {
            for (const m of sortedMonths) {
              dTarget += t.monthly[m]?.target || 0;
              dNetSales += allDeptSalesByMonth[dCode]?.[m] || 0;
            }
          } else {
            dTarget = t.monthly[periodMonth]?.target || 0;
            dNetSales = allDeptSalesByMonth[dCode]?.[periodMonth] || 0;
          }

          let smtTotalNetSales = 0;
          let achievedSmtCount = 0;

          const smtRows = smtRoster
            .map((smt) => {
              const wInfo = smtWeights.get(smt.nik) || { target: 0, weight: 0, weightPct: 0 };
              const deptBreakdownTarget = dTarget * wInfo.weight;
              const cell = cellMap.get(`${dCode}::${smt.nik}`);
              const salesNet = cell?.salesNet || 0;
              const achievementPct =
                deptBreakdownTarget > 0 ? (salesNet / deptBreakdownTarget) * 100 : 0;
              const gap = salesNet - deptBreakdownTarget;

              smtTotalNetSales += salesNet;
              if (deptBreakdownTarget > 0 && achievementPct >= 100) {
                achievedSmtCount += 1;
                smtAchievedDeptCounts.set(
                  smt.nik,
                  (smtAchievedDeptCounts.get(smt.nik) || 0) + 1
                );
              }

              return {
                nik: smt.nik,
                name: smt.name,
                fullName: `${smt.nik} - ${smt.name}`,
                smtTarget: wInfo.target,
                weightPct: wInfo.weightPct,
                deptBreakdownTarget,
                salesNet,
                achievementPct,
                gap,
                qty: cell?.qty || 0,
                receipts: cell?.receipts.size || 0,
              };
            })
            .sort(
              (a, b) =>
                b.achievementPct - a.achievementPct ||
                b.salesNet - a.salesNet ||
                a.name.localeCompare(b.name)
            )
            .map((row, idx) => ({ rank: idx + 1, ...row }));

          const smtTotalAchievementPct = dTarget > 0 ? (smtTotalNetSales / dTarget) * 100 : 0;
          if (dTarget > 0) {
            deptCountWithTarget += 1;
            if (smtTotalAchievementPct >= 100) {
              achievedDeptBySmtCount += 1;
            }
          }

          return {
            deptCode: dCode,
            deptName: t.deptName,
            category: t.category,
            deptTarget: dTarget,
            deptShareOfStorePct: storeTarget > 0 ? (dTarget / storeTarget) * 100 : 0,
            deptNetSales: dNetSales,
            deptAchievementPct: dTarget > 0 ? (dNetSales / dTarget) * 100 : 0,
            smtTotalNetSales,
            smtTotalAchievementPct,
            achievedSmtCount,
            smts: smtRows,
          };
        })
        .filter((d) => d.deptTarget > 0 || d.smtTotalNetSales > 0 || d.deptNetSales > 0);

      const totalSmtNetSales = Array.from(smtTotalsMap.values()).reduce((a, b) => a + b, 0);
      const overallSmtAchievementPct =
        totalSmtTarget > 0 ? (totalSmtNetSales / totalSmtTarget) * 100 : 0;

      const smtSummaries = smtRoster
        .map((smt) => {
          const wInfo = smtWeights.get(smt.nik) || { target: 0, weight: 0, weightPct: 0 };
          const totalNet = smtTotalsMap.get(smt.nik) || 0;
          const achPct = wInfo.target > 0 ? (totalNet / wInfo.target) * 100 : 0;
          return {
            nik: smt.nik,
            name: smt.name,
            fullName: `${smt.nik} - ${smt.name}`,
            target: wInfo.target,
            weightPct: wInfo.weightPct,
            totalNetSales: totalNet,
            achievementPct: achPct,
            gap: totalNet - wInfo.target,
            achievedDeptCount: smtAchievedDeptCounts.get(smt.nik) || 0,
            deptCountWithTarget,
          };
        })
        .sort(
          (a, b) =>
            b.achievementPct - a.achievementPct ||
            b.totalNetSales - a.totalNetSales ||
            a.name.localeCompare(b.name)
        )
        .map((row, idx) => ({ rank: idx + 1, ...row }));

      return {
        periodLabel,
        isYtd,
        hasDetailData: periodDetailTxCount > 0,
        storeTarget,
        storeNetSales: storeSalesNet,
        storeAchievementPct,
        totalSmtTarget,
        totalSmtNetSales,
        overallSmtAchievementPct,
        smtCount: smtRoster.length,
        deptCountWithTarget,
        achievedDeptBySmtCount,
        smts: smtSummaries,
        departments,
      };
    })(),
    trenDesember: state.trenDesember || undefined,
    meta: {
      departments: deptOptions,
      periods: periodOptions,
      employees: Array.from(empSet).sort(),
      articles: Array.from(artMap.values()).slice(0, 1500),
      lastSyncedAt: state.lastSyncedAt,
      isSyncing: state.isSyncing,
      syncError: state.syncError,
      totalTransactions: allSales.length,
      pendingLocalCount,
    },
  };
}

// Helper to write to Google Sheets API v4 using user's OAuth Bearer token
async function appendToGoogleSheet(
  bearerToken: string,
  sheetName: string,
  values: Array<Array<string | number>>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const range = encodeURIComponent(`${sheetName}!A1`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: bearerToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    });
    if (!res.ok) {
      const errBody = await res.text();
      return { ok: false, error: `Google Sheets API (${res.status}): ${errBody}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Sheets API error' };
  }
}

async function updateGoogleSheetRange(
  bearerToken: string,
  rangeA1: string,
  values: Array<Array<string | number>>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const range = encodeURIComponent(rangeA1);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`;
    const res = await fetch(url, {
      method: 'PUT',
      headers: {
        Authorization: bearerToken,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values }),
    });
    if (!res.ok) {
      const errBody = await res.text();
      return { ok: false, error: `Google Sheets API (${res.status}): ${errBody}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Sheets API error' };
  }
}

function colIndexToLetter(index0: number): string {
  let n = index0;
  let s = '';
  while (n >= 0) {
    s = String.fromCharCode((n % 26) + 65) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

export const app = express();
app.use(express.json({ limit: '5mb' }));

let routesRegistered = false;
export function registerApiRoutes() {
  if (routesRegistered) return app;
  routesRegistered = true;
  loadLocalEdits();

  // SSE stream for real-time updates
  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();
    res.write(`event: connected\ndata: ${JSON.stringify({ lastSyncedAt: state.lastSyncedAt })}\n\n`);
    if (process.env.VERCEL) {
      res.end();
      return;
    }
    sseClients.add(res);
    req.on('close', () => {
      sseClients.delete(res);
    });
  });

  // Main dashboard endpoint
  app.get('/api/dashboard', async (req, res) => {
    if (state.targets.length === 0 && !state.isSyncing) {
      await loadSpreadsheetData();
    }
    const dept = String(req.query.dept || 'ALL').toUpperCase();
    const cmh = String(req.query.cmh || 'Semua CMH');
    const periode = String(req.query.periode || '12');
    const dsTypeRaw = String(req.query.dsType || 'DS3').toUpperCase();
    const dsType: 'DS3' | 'DS6' | 'DS12' =
      dsTypeRaw === 'DS6' ? 'DS6' : dsTypeRaw === 'DS12' ? 'DS12' : 'DS3';
    const topProdRaw = String(req.query.topProdRange || 'ytd');
    const topProdRange: 'ytd' | 'month' =
      topProdRaw === 'month' || topProdRaw === 'period' ? 'month' : 'ytd';

    const payload = computeDashboard({ dept, cmh, periode, dsType, topProdRange });
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.json(payload);
  });

  // Search products sold in the selected period/month (for Top 5 Kontribusi Produk search box)
  app.get('/api/top-products-search', async (req, res) => {
    if (state.targets.length === 0 && !state.isSyncing) {
      await loadSpreadsheetData();
    }
    const dept = String(req.query.dept || 'ALL').toUpperCase();
    const cmh = String(req.query.cmh || 'Semua CMH');
    const periode = String(req.query.periode || '');
    const topProdRaw = String(req.query.topProdRange || 'month');
    const topProdRange: 'ytd' | 'month' =
      topProdRaw === 'ytd' ? 'ytd' : 'month';
    const query = String(req.query.q || '');

    const result = searchProductsInPeriod({ dept, cmh, periode, topProdRange, query });
    res.json(result);
  });

  // Search products/categories inside a Kamus Kategori Zone (for People -> Card Kamus Kategori)
  app.get('/api/people/kamus-search', async (req, res) => {
    if (state.targets.length === 0 && !state.isSyncing) {
      await loadSpreadsheetData();
    }
    const zoneId = String(req.query.zone || 'living').toLowerCase();
    const rawQuery = String(req.query.q || '').trim().toLowerCase();
    const zoneDef = KAMUS_ZONES.find((z) => z.id === zoneId) || KAMUS_ZONES[0];
    const allowedDepts = new Set(zoneDef.deptCodes);

    if (!rawQuery) {
      return res.json({ zoneId: zoneDef.id, zoneName: zoneDef.name, rows: [] });
    }

    const tokens = rawQuery.split(/\s+/).filter(Boolean);
    const { allSales, catByArticle, catByDesc, catByDescPrefix } = getEffectiveData();
    const byArt = new Map<
      string,
      {
        articleCode: string;
        articleName: string;
        deptCode: string;
        deptName: string;
        brandCategory: string;
        cmh: string;
        sales: number;
      }
    >();

    for (const s of allSales) {
      const dCode = (s.dept || '').trim().toUpperCase();
      if (!allowedDepts.has(dCode)) continue;
      const artCode = (s.articleCode || '').trim();
      if (!artCode) continue;
      let cur = byArt.get(artCode);
      if (!cur) {
        const upperName = (s.articleName || '').trim().toUpperCase();
        const cat =
          catByArticle.get(artCode) ||
          catByDesc.get(upperName) ||
          (upperName.length >= 24
            ? catByDescPrefix.get(upperName.slice(0, 36)) ||
              catByDescPrefix.get(upperName.slice(0, 28))
            : undefined);
        const cmh = getCmhForSale(s, catByArticle, catByDesc, catByDescPrefix);
        const rawBrand = (cat?.brandCategory || '').trim();
        const isGeneric = ['CORE', 'MEDIUM', 'HIGH', '#N/A', 'N/A', ''].includes(rawBrand.toUpperCase());
        cur = {
          articleCode: artCode,
          articleName: (s.articleName || cat?.description || artCode).trim(),
          deptCode: dCode,
          deptName: DEPT_NAMES[dCode] || dCode,
          brandCategory: isGeneric ? '' : rawBrand,
          cmh: cmh === 'Other' ? '-' : cmh,
          sales: 0,
        };
        byArt.set(artCode, cur);
      }
      cur.sales += s.amount / 1.11;
    }

    const matches = Array.from(byArt.values())
      .filter((item) => {
        const haystack =
          `${item.articleCode} ${item.articleName} ${item.deptCode} ${item.deptName} ${item.brandCategory} ${item.cmh}`.toLowerCase();
        return tokens.every((tok) => haystack.includes(tok));
      })
      .sort((a, b) => b.sales - a.sales)
      .slice(0, 25);

    res.json({
      zoneId: zoneDef.id,
      zoneName: zoneDef.name,
      rows: matches,
    });
  });

  // Force refresh from Google Sheets
  app.post('/api/sync', async (_req, res) => {
    await loadSpreadsheetData(true);
    res.json({
      ok: !state.syncError,
      lastSyncedAt: state.lastSyncedAt,
      error: state.syncError,
      totalTransactions: state.sheetSales.length + localEdits.addedSales.length,
    });
  });

  // Spreadsheet views (paginated/searchable)
  app.get('/api/transactions', async (req, res) => {
    if (state.targets.length === 0 && !state.isSyncing) {
      await loadSpreadsheetData();
    }
    const { allSales } = getEffectiveData();
    const dept = String(req.query.dept || '').toUpperCase();
    const month = parseInt(String(req.query.month || '0'), 10);
    const search = String(req.query.search || '').trim().toLowerCase();
    const limit = Math.min(200, Math.max(10, parseInt(String(req.query.limit || '50'), 10)));
    const offset = Math.max(0, parseInt(String(req.query.offset || '0'), 10));

    const filtered = allSales.filter((s) => {
      if (dept && dept !== 'ALL' && s.dept !== dept) return false;
      if (month > 0 && s.month !== month) return false;
      if (search) {
        const hay = `${s.article} ${s.karyawan} ${s.receiveNo} ${s.dept}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    res.json({
      total: filtered.length,
      items: filtered.slice(offset, offset + limit),
    });
  });

  app.get('/api/targets', async (_req, res) => {
    if (state.targets.length === 0 && !state.isSyncing) {
      await loadSpreadsheetData();
    }
    const { targets } = getEffectiveData();
    res.json({ targets, storeTargetRow: state.storeTargetRow });
  });

  app.get('/api/deadstock', async (req, res) => {
    if (state.targets.length === 0 && !state.isSyncing) {
      await loadSpreadsheetData();
    }
    const { deadstockItems } = getEffectiveData();
    const dept = String(req.query.dept || '').toUpperCase();
    const search = String(req.query.search || '').trim().toLowerCase();
    const filtered = deadstockItems.filter((d) => {
      if (dept && dept !== 'ALL' && d.deptCode !== dept) return false;
      if (search) {
        const hay = `${d.article} ${d.description} ${d.series} ${d.department}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });
    res.json({
      total: filtered.length,
      items: filtered.slice(0, 300),
      summary: state.deadstockSummary,
    });
  });

  app.get('/api/categories', async (req, res) => {
    if (state.targets.length === 0 && !state.isSyncing) {
      await loadSpreadsheetData();
    }
    const { catByArticle } = getEffectiveData();
    const search = String(req.query.search || '').trim().toLowerCase();
    const all = Array.from(catByArticle.values()).filter((c) => {
      if (!search) return true;
      return `${c.article} ${c.description} ${c.brandCategory} ${c.cmh}`.toLowerCase().includes(search);
    });
    res.json({ total: all.length, items: all.slice(0, 300) });
  });

  // Lookup product image & page URL via ruparupa.com for Deadstock preview modal
  const ruparupaCache = new Map<
    string,
    {
      found: boolean;
      imageUrl: string | null;
      productUrl: string;
      title?: string;
    }
  >();

  app.get('/api/ruparupa-product', async (req, res) => {
    const article = String(req.query.article || '')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '');
    if (!article) {
      res.status(400).json({ error: 'Article code is required.' });
      return;
    }

    const cached = ruparupaCache.get(article);
    if (cached) {
      res.json(cached);
      return;
    }

    const browserHeaders = {
      'user-agent':
        'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
      accept:
        'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'accept-language': 'id-ID,id;q=0.9,en;q=0.8',
    };

    const candidateImages = [
      `https://cdn.ruparupa.io/fit-in/800x800/filters:format(webp)/filters:quality(90)/ruparupa-com/image/upload/Products/${article}_1.jpg`,
      `https://cdn.ruparupa.io/fit-in/800x800/filters:format(webp)/filters:quality(90)/ruparupa-com/image/upload/Products/${article}_1.png`,
      `https://cdn.ruparupa.io/fit-in/800x800/filters:format(webp)/filters:quality(90)/ruparupa-com/image/upload/Products/${article}_2.jpg`,
      `https://cdn.ruparupa.io/fit-in/800x800/filters:format(webp)/filters:quality(90)/ruparupa-com/image/upload/Products/${article}.jpg`,
    ];

    let imageUrl: string | null = null;
    for (const url of candidateImages) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 3500);
        const headRes = await fetch(url, {
          method: 'HEAD',
          headers: browserHeaders,
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (headRes.ok) {
          imageUrl = url;
          break;
        }
      } catch {
        // try next candidate
      }
    }

    let productUrl = `https://www.ruparupa.com/jual/${article}.html`;
    let title: string | undefined;

    if (!imageUrl) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4500);
        const pageRes = await fetch(productUrl, {
          headers: browserHeaders,
          redirect: 'follow',
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (pageRes.ok) {
          const html = await pageRes.text();
          const ogImgMatch =
            html.match(/property=["']og:image["'][^>]*content=["']([^"']+)/i) ||
            html.match(/content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
          if (ogImgMatch?.[1] && ogImgMatch[1].includes('Products/')) {
            imageUrl = ogImgMatch[1].replace('/fit-in/240x240/', '/fit-in/800x800/');
          }
          const ogTitleMatch =
            html.match(/property=["']og:title["'][^>]*content=["']([^"']+)/i) ||
            html.match(/content=["']([^"']+)["'][^>]*property=["']og:title["']/i);
          if (ogTitleMatch?.[1]) {
            title = ogTitleMatch[1];
          }
          const canonicalMatch = html.match(
            /rel=["']canonical["'][^>]*href=["']([^"']+)/i
          );
          if (canonicalMatch?.[1]) {
            productUrl = canonicalMatch[1];
          }
        }
      } catch {
        // fallback cleanly
      }
    }

    const payload = {
      found: Boolean(imageUrl),
      imageUrl,
      productUrl,
      title,
    };
    ruparupaCache.set(article, payload);
    res.json(payload);
  });

  // INPUT 1: Add Sales Transaction (DETAIL SALES)
  app.post('/api/input/sale', async (req, res) => {
    const body = req.body || {};
    const dept = String(body.dept || 'BA').trim().toUpperCase();
    const karyawan = String(body.karyawan || '').trim();
    const articleCode = String(body.articleCode || '').trim();
    const articleName = String(body.articleName || '').trim();
    const quantity = Math.max(1, parseNumberSafe(body.quantity || 1));
    const amount = parseNumberSafe(body.amount);
    const dateInput = String(body.date || '').trim(); // YYYY-MM-DD
    const cardId = String(body.cardId || '0').trim() || '0';

    if (!dept || !karyawan || !articleName || amount <= 0) {
      res.status(400).json({ error: 'Departemen, Karyawan, Produk, dan Nominal harus diisi dengan benar.' });
      return;
    }

    const dObj = dateInput ? new Date(`${dateInput}T00:00:00`) : new Date();
    const year = Number.isNaN(dObj.getTime()) ? 2026 : dObj.getFullYear();
    const month = Number.isNaN(dObj.getTime()) ? 10 : dObj.getMonth() + 1;
    const day = Number.isNaN(dObj.getTime()) ? 16 : dObj.getDate();

    const yyyymmdd = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
    const receiveNo = String(body.receiveNo || '').trim() || `47.3.${yyyymmdd}.${Math.floor(10 + Math.random() * 89)}`;
    const transdate = `${day}/${month}/${year}`;
    const fullArticle = articleCode ? `${articleCode} - ${articleName}` : articleName;

    let syncedToSheet = false;
    let sheetSyncMessage = 'Tersimpan di aplikasi (mode lokal real-time).';

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const sheetRes = await appendToGoogleSheet(authHeader, 'DETAIL SALES', [
        [
          '47 - HCIR INFORMA LIVING PLAZA CINERE',
          '47',
          karyawan,
          fullArticle,
          quantity,
          amount,
          transdate,
          receiveNo,
          dept,
          cardId,
        ],
      ]);
      if (sheetRes.ok) {
        syncedToSheet = true;
        sheetSyncMessage = 'Berhasil tersimpan & tersinkronisasi ke Google Sheets (DETAIL SALES).';
      } else {
        sheetSyncMessage = `Tersimpan lokal. Sinkron Google Sheets tertunda: ${sheetRes.error}`;
      }
    }

    const newSale: SaleTransaction = {
      id: `local-${Date.now()}`,
      company: '47 - HCIR INFORMA LIVING PLAZA CINERE',
      companyCode: '47',
      karyawan,
      article: fullArticle,
      articleCode: articleCode || 'NEW',
      articleName,
      quantity,
      amount,
      transdate,
      month,
      year,
      receiveNo,
      dept,
      cardId,
      isLocal: true,
      syncedToSheet,
    };

    localEdits.addedSales.unshift(newSale);
    saveLocalEdits();
    broadcastEvent('data-updated', { type: 'sale', dept, month, item: newSale });

    res.json({ ok: true, item: newSale, syncedToSheet, message: sheetSyncMessage });
  });

  // INPUT 2: Update Target & Area (TARGET 2026)
  app.post('/api/input/target', async (req, res) => {
    const body = req.body || {};
    const deptCode = String(body.deptCode || '').trim().toUpperCase();
    const month = body.month ? parseInt(String(body.month), 10) : undefined;
    const target = body.target !== undefined ? parseNumberSafe(body.target) : undefined;
    const areaSqm = body.areaSqm !== undefined ? parseNumberSafe(body.areaSqm) : undefined;
    const category = body.category !== undefined ? String(body.category).trim().toUpperCase() : undefined;

    if (!deptCode) {
      res.status(400).json({ error: 'Kode departemen wajib dipilih.' });
      return;
    }

    const deptRow = state.targets.find((t) => t.deptCode === deptCode);
    let syncedToSheet = false;
    let sheetSyncMessage = 'Perubahan target tersimpan & aktif secara real-time.';

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ') && deptRow) {
      const updates: Array<Promise<{ ok: boolean; error?: string }>> = [];
      if (typeof areaSqm === 'number') {
        updates.push(updateGoogleSheetRange(authHeader, `TARGET 2026!C${deptRow.rowIndex}`, [[areaSqm]]));
      }
      if (typeof category === 'string') {
        updates.push(updateGoogleSheetRange(authHeader, `TARGET 2026!B${deptRow.rowIndex}`, [[category]]));
      }
      if (typeof month === 'number' && month >= 1 && month <= 10 && typeof target === 'number') {
        const targetColIdx = 4 + (month - 1) * 3 + 1;
        const colLetter = colIndexToLetter(targetColIdx);
        updates.push(
          updateGoogleSheetRange(authHeader, `TARGET 2026!${colLetter}${deptRow.rowIndex}`, [[target]])
        );
      }
      if (updates.length > 0) {
        const results = await Promise.all(updates);
        const failed = results.find((r) => !r.ok);
        if (!failed) {
          syncedToSheet = true;
          sheetSyncMessage = 'Target & area berhasil diperbarui langsung di Google Sheets (TARGET 2026).';
        } else {
          sheetSyncMessage = `Tersimpan lokal. Sinkron Google Sheets tertunda: ${failed.error}`;
        }
      }
    }

    localEdits.targetOverrides.push({
      deptCode,
      month,
      target,
      areaSqm,
      category,
      syncedToSheet,
    });
    saveLocalEdits();
    broadcastEvent('data-updated', { type: 'target', deptCode, month });

    res.json({ ok: true, syncedToSheet, message: sheetSyncMessage });
  });

  // INPUT 3: Add / Update Deadstock (DEADSTOCK UPDATE)
  app.post('/api/input/deadstock', async (req, res) => {
    const body = req.body || {};
    const deptCode = String(body.deptCode || 'BA').trim().toUpperCase();
    const article = String(body.article || '').trim();
    const description = String(body.description || '').trim();
    const series = String(body.series || '').trim();
    const stockQty = Math.max(0, parseNumberSafe(body.stockQty ?? 1));
    const ds3 = String(body.ds3 || 'N').toUpperCase() === 'Y' ? 'Y' : 'N';
    const ds6 = String(body.ds6 || 'N').toUpperCase() === 'Y' ? 'Y' : 'N';
    const ds12 = String(body.ds12 || 'N').toUpperCase() === 'Y' ? 'Y' : 'N';
    const imageUrl = String(body.imageUrl || '').trim();

    if (!deptCode || !article || !description) {
      res.status(400).json({ error: 'Departemen, Kode Article, dan Deskripsi wajib diisi.' });
      return;
    }

    const deptFull = `${deptCode} ${DEPT_NAMES[deptCode] || deptCode}`;
    const existing = state.deadstockItems.find((d) => d.deptCode === deptCode && d.article === article);

    let syncedToSheet = false;
    let sheetSyncMessage = 'Status deadstock tersimpan secara real-time.';

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      if (existing?.rowIndex) {
        const resUpdate = await updateGoogleSheetRange(
          authHeader,
          `DEADSTOCK UPDATE!J${existing.rowIndex}:N${existing.rowIndex}`,
          [[stockQty, ds3, ds6, ds12, imageUrl]]
        );
        if (resUpdate.ok) {
          syncedToSheet = true;
          sheetSyncMessage = 'Deadstock berhasil diperbarui di Google Sheets (DEADSTOCK UPDATE).';
        } else {
          sheetSyncMessage = `Tersimpan lokal. Sinkron Google Sheets tertunda: ${resUpdate.error}`;
        }
      } else {
        const resAppend = await appendToGoogleSheet(authHeader, 'DEADSTOCK UPDATE', [
          [
            state.deadstockPeriodBanner,
            'STORE',
            'J384 ST HCIR INFORMA LP CINERE',
            deptFull,
            article,
            description,
            '',
            '',
            series,
            stockQty,
            ds3,
            ds6,
            ds12,
            imageUrl,
          ],
        ]);
        if (resAppend.ok) {
          syncedToSheet = true;
          sheetSyncMessage = 'Item deadstock baru berhasil ditambahkan ke Google Sheets.';
        } else {
          sheetSyncMessage = `Tersimpan lokal. Sinkron Google Sheets tertunda: ${resAppend.error}`;
        }
      }
    }

    const item: DeadstockItem = {
      rowIndex: existing?.rowIndex,
      periodLabel: existing?.periodLabel || state.deadstockPeriodBanner,
      am: existing?.am || 'STORE',
      store: existing?.store || 'J384 ST HCIR INFORMA LP CINERE',
      department: existing?.department || deptFull,
      deptCode,
      article,
      description,
      series,
      stockQty,
      ds3,
      ds6,
      ds12,
      imageUrl,
      isLocal: true,
      syncedToSheet,
    };

    const idx = localEdits.deadstockEdits.findIndex((d) => d.deptCode === deptCode && d.article === article);
    if (idx >= 0) localEdits.deadstockEdits[idx] = item;
    else localEdits.deadstockEdits.unshift(item);

    saveLocalEdits();
    broadcastEvent('data-updated', { type: 'deadstock', deptCode, article });

    res.json({ ok: true, item, syncedToSheet, message: sheetSyncMessage });
  });

  // INPUT 4: Add / Update CMH Category (KATEGORI SOFA N CHAIR)
  app.post('/api/input/category', async (req, res) => {
    const body = req.body || {};
    const article = String(body.article || '').trim();
    const description = String(body.description || '').trim();
    const brandCategory = String(body.brandCategory || 'CHEERS').trim().toUpperCase();
    const cmh = String(body.cmh || 'Core').trim();

    if (!article || !description || !cmh) {
      res.status(400).json({ error: 'Article, Deskripsi, dan CMH wajib diisi.' });
      return;
    }

    const existing = state.categories.find((c) => c.article === article);
    let syncedToSheet = false;
    let sheetSyncMessage = 'Kategori CMH tersimpan secara real-time.';

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      if (existing?.rowIndex) {
        const resUpdate = await updateGoogleSheetRange(
          authHeader,
          `KATEGORI SOFA N CHAIR!A${existing.rowIndex}:D${existing.rowIndex}`,
          [[article, description, brandCategory, cmh]]
        );
        if (resUpdate.ok) {
          syncedToSheet = true;
          sheetSyncMessage = 'Kategori CMH berhasil diperbarui di Google Sheets.';
        } else {
          sheetSyncMessage = `Tersimpan lokal. Sinkron Google Sheets tertunda: ${resUpdate.error}`;
        }
      } else {
        const resAppend = await appendToGoogleSheet(authHeader, 'KATEGORI SOFA N CHAIR', [
          [article, description, brandCategory, cmh],
        ]);
        if (resAppend.ok) {
          syncedToSheet = true;
          sheetSyncMessage = 'Kategori CMH baru berhasil ditambahkan ke Google Sheets.';
        } else {
          sheetSyncMessage = `Tersimpan lokal. Sinkron Google Sheets tertunda: ${resAppend.error}`;
        }
      }
    }

    const item: CategoryItem = {
      rowIndex: existing?.rowIndex,
      article,
      description,
      brandCategory,
      cmh,
      isLocal: true,
      syncedToSheet,
    };

    const idx = localEdits.categoryEdits.findIndex((c) => c.article === article);
    if (idx >= 0) localEdits.categoryEdits[idx] = item;
    else localEdits.categoryEdits.unshift(item);

    saveLocalEdits();
    broadcastEvent('data-updated', { type: 'category', article, cmh });

    res.json({ ok: true, item, syncedToSheet, message: sheetSyncMessage });
  });

  // Push pending local edits to Google Sheets when user connects Google account
  app.post('/api/sync-pending', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Silakan Sign in with Google terlebih dahulu.' });
      return;
    }

    let syncedCount = 0;
    let lastError: string | null = null;

    for (const s of localEdits.addedSales) {
      if (s.syncedToSheet) continue;
      const r = await appendToGoogleSheet(authHeader, 'DETAIL SALES', [
        [
          s.company,
          s.companyCode,
          s.karyawan,
          s.article,
          s.quantity,
          s.amount,
          s.transdate,
          s.receiveNo,
          s.dept,
          s.cardId,
        ],
      ]);
      if (r.ok) {
        s.syncedToSheet = true;
        syncedCount++;
      } else {
        lastError = r.error || 'Gagal menulis DETAIL SALES';
      }
    }

    saveLocalEdits();
    broadcastEvent('data-updated', { type: 'sync-pending', syncedCount });

    res.json({ ok: !lastError, syncedCount, error: lastError });
  });

  // Server-side QNA endpoint powered by Gemini API (@google/genai Interactions API)
  const qnaAi = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const buildQnaContext = (
    question: string,
    ctx: { dept: string; periode: string; dsType: 'DS3' | 'DS6' | 'DS12' }
  ): string => {
    const fmtRp = (n: number) => `Rp${Math.round(n || 0).toLocaleString('id-ID')}`;
    const fmtPct = (n: number) => `${(Number.isFinite(n) ? n : 0).toFixed(2).replace('.', ',')}%`;

    const storePayload = computeDashboard({
      dept: 'ALL',
      cmh: 'Semua CMH',
      periode: ctx.periode || '11',
      dsType: 'DS3',
      topProdRange: ctx.periode === 'YTD' ? 'ytd' : 'month',
    });
    const ds6Payload = computeDashboard({
      dept: 'ALL',
      cmh: 'Semua CMH',
      periode: ctx.periode || '11',
      dsType: 'DS6',
      topProdRange: 'month',
    });
    const ds12Payload = computeDashboard({
      dept: 'ALL',
      cmh: 'Semua CMH',
      periode: ctx.periode || '11',
      dsType: 'DS12',
      topProdRange: 'month',
    });

    const lines: string[] = [];
    lines.push(`=== STATUS SINKRONISASI ===`);
    lines.push(`Terakhir disinkronkan: ${state.lastSyncedAt || 'belum diketahui'}`);
    lines.push(`Filter aktif pengguna: Dept=${ctx.dept}, Periode=${ctx.periode}, Deadstock=${ctx.dsType}`);

    // 1. Store Monthly & YTD (TARGET 2026)
    lines.push(`\n=== RINGKASAN STORE 2026 (TAB TARGET 2026, NETT EX-PPN) ===`);
    if (state.storeTargetRow) {
      for (let m = 1; m <= 12; m++) {
        const mv = state.storeTargetRow.monthly[m];
        if (!mv) continue;
        lines.push(
          `- ${MONTH_SHORT_ID[m]} 2026: Net Sales=${fmtRp(mv.netSales)}, Target=${fmtRp(mv.target)}, Achv=${mv.achievementStr || fmtPct(mv.target > 0 ? (mv.netSales / mv.target) * 100 : 0)}`
        );
      }
      lines.push(
        `- YTD 2026: Net Sales=${fmtRp(state.storeTargetRow.ytdNetSales)}, Target=${fmtRp(state.storeTargetRow.ytdTarget)}, Achv=${fmtPct(state.storeTargetRow.ytdTarget > 0 ? (state.storeTargetRow.ytdNetSales / state.storeTargetRow.ytdTarget) * 100 : 0)}, Luas=${state.storeTargetRow.areaSqm} m2`
      );
    }

    // 2. All Departments (selected period + YTD + SQM)
    lines.push(`\n=== PERFORMA SEMUA DEPARTEMEN (PERIODE YTD 2026 & LUAS SQM) ===`);
    for (const t of state.targets) {
      const m11 = t.monthly[11];
      const m12 = t.monthly[12];
      const ytdAchv = t.ytdTarget > 0 ? (t.ytdNetSales / t.ytdTarget) * 100 : 0;
      const prodSqm = t.areaSqm > 0 ? t.ytdNetSales / t.areaSqm : 0;
      lines.push(
        `- ${t.deptCode} ${t.deptName} (${t.category || '-'}): YTD=${fmtRp(t.ytdNetSales)}/${fmtRp(t.ytdTarget)} (${fmtPct(ytdAchv)}), Nov=${fmtRp(m11?.netSales || 0)}/${fmtRp(m11?.target || 0)}, Des(TargetTab)=${fmtRp(m12?.netSales || 0)}/${fmtRp(m12?.target || 0)}, Luas=${t.areaSqm}m2, ProdSQM_YTD=${fmtRp(prodSqm)}/m2`
      );
    }

    // 3. Weekly Store (live running month, e.g. 01-28 Des 2026)
    const ws = state.weeklyStore;
    if (ws && ws.hasData) {
      lines.push(`\n=== WEEKLY STORE LIVE (${ws.dateRangeLabel} ${ws.year2026}, STRICTLY NETT EX-PPN, TANPA DEPT X) ===`);
      lines.push(
        `Store Nett ${ws.year2026}=${fmtRp(ws.storeSales2026)} vs ${ws.year2025}=${fmtRp(ws.storeSales2025)} (Growth=${fmtPct(ws.storeGrowthPct)}), Target ${ws.monthLabel} ${ws.year2026}=${fmtRp(ws.storeTargetDes2026)}, Achv=${fmtPct(ws.storeAchvDes2026Pct)}`
      );
      lines.push(
        `Furniture: 2026=${fmtRp(ws.furniture2026)} (share ${fmtPct(ws.furnitureShare2026Pct)}, growth ${fmtPct(ws.furnitureGrowthPct)}) | Aksesoris: 2026=${fmtRp(ws.aksesoris2026)} (share ${fmtPct(ws.aksesorisShare2026Pct)}, growth ${fmtPct(ws.aksesorisGrowthPct)})`
      );
      lines.push(
        `Weekdays: avg/hari 2026=${fmtRp(ws.weekdays.avgPerDay2026)} (${ws.weekdays.days2026} hari, total ${fmtRp(ws.weekdays.total2026)}) vs 2025=${fmtRp(ws.weekdays.avgPerDay2025)} (growth ${fmtPct(ws.weekdays.avgGrowthPct)})`
      );
      lines.push(
        `Weekend: avg/hari 2026=${fmtRp(ws.weekend.avgPerDay2026)} (${ws.weekend.days2026} hari, total ${fmtRp(ws.weekend.total2026)}) vs 2025=${fmtRp(ws.weekend.avgPerDay2025)} (growth ${fmtPct(ws.weekend.avgGrowthPct)})`
      );
      lines.push(`Per Departemen Weekly (${ws.dateRangeLabel}):`);
      for (const d of ws.departments) {
        lines.push(
          `  - ${d.deptCode} ${d.deptName}: 2026=${fmtRp(d.sales2026)}, 2025=${fmtRp(d.sales2025)}, Growth=${fmtPct(d.growthPct)}, Share2026=${fmtPct(d.share2026Pct)}`
        );
      }
      if (ws.topArticles2026?.length > 0) {
        lines.push(`Top 10 Artikel Weekly ${ws.monthLabel} ${ws.year2026}:`);
        for (const a of ws.topArticles2026.slice(0, 10)) {
          lines.push(`  - ${a.articleCode} ${a.articleName} (${a.deptCode}): qty=${a.qty2026}, net=${fmtRp(a.sales2026)}`);
        }
      }
    }

    // 4. Exact daily sales from WEEKLY (incl. Dept X comparison)
    if (state.weeklyDailyExact.length > 0) {
      lines.push(`\n=== PENJUALAN HARIAN EXACT DARI SHEET WEEKLY (EX-PPN & GROSS) ===`);
      for (const day of state.weeklyDailyExact) {
        lines.push(
          `- ${day.date}: Nett_excl_X=${fmtRp(day.netExclX)}, Gross_excl_X=${fmtRp(day.grossExclX)}, DeptX_Nett=${fmtRp(day.netDeptX)} (Gross=${fmtRp(day.grossDeptX)}), Nett_incl_X=${fmtRp(day.netExclX + day.netDeptX)}, Struk=${day.receipts}, Qty=${day.qty}`
        );
      }
    }

    // 5. Weekly SMT
    if (state.weeklySmt && state.weeklySmt.hasData) {
      const wm = state.weeklySmt;
      lines.push(`\n=== WEEKLY SMT (${wm.dateRangeLabel} ${wm.monthLabel}) ===`);
      lines.push(
        `Total Nett=${fmtRp(wm.totalNettSales)}, Total Target=${fmtRp(wm.totalMonthlyTarget)}, Achv=${fmtPct(wm.overallAchievementPct)}, Standar=${wm.standardPct}%, BasketSizeStore=${fmtRp(wm.storeBasketSize || 0)}`
      );
      for (const s of wm.smts) {
        lines.push(
          `  - ${s.name} (${s.nik}): Nett=${fmtRp(s.nettSales)}, Target=${fmtRp(s.monthlyTarget)}, Achv=${fmtPct(s.achievementPct)}, Qty=${s.qty}, Struk=${s.receipts}, ZeroDept=${s.zeroDeptCount}, BasketSize=${fmtRp(s.basketSize || 0)}`
        );
      }
    }

    // 6. Deadstock & Deadstock Terjual (DS3 / DS6 / DS12)
    lines.push(`\n=== DEADSTOCK & DEADSTOCK TERJUAL (PERIODE: ${state.deadstockPeriodBanner}) ===`);
    for (const [label, p] of [
      ['DS3 (3 Bln)', storePayload.deadstock],
      ['DS6 (6 Bln)', ds6Payload.deadstock],
      ['DS12 (12 Bln)', ds12Payload.deadstock],
    ] as const) {
      const s = p.sold;
      lines.push(
        `${label}: TotalSKU=${p.skuCount}/${p.allSku} (${fmtPct(p.pctSkuDs)}), StockQty=${p.totalStockQty} pcs | Terjual ${s?.monthFullLabel || '-'}: ${s?.totalSoldQty || 0} pcs / ${s?.totalPrevDsQty || 0} QtyDS (${s?.totalSoldSkus || 0} SKU), Nett=${fmtRp(s?.totalSoldAmount || 0)}`
      );
      const topDepts = (s?.byDepartment || []).slice(0, 8);
      if (topDepts.length > 0) {
        lines.push(
          `  Top Dept Terjual: ${topDepts.map((d) => `${d.deptCode}(${d.soldQty}pcs/${d.soldSkus}SKU/${fmtRp(d.soldAmount)})`).join(', ')}`
        );
      }
    }

    // 7. People & SMT (Active Period + full YTD 2026)
    const ytdPeoplePayload = computeDashboard({
      dept: 'ALL',
      cmh: 'Semua CMH',
      periode: 'YTD',
      dsType: 'DS3',
      topProdRange: 'ytd',
    });
    if (ytdPeoplePayload.people?.ytdSmt) {
      const psYtd = ytdPeoplePayload.people.ytdSmt;
      lines.push(`\n=== PEOPLE & PERFORMA 18 SMT (YTD 2026: ${psYtd.periodLabel}) ===`);
      for (const smt of psYtd.items.slice(0, 18)) {
        lines.push(
          `  - ${smt.name}: Sales=${fmtRp(smt.achvmnt)}, Target=${fmtRp(smt.target)}, Achv=${fmtPct(smt.achievementPct)}, Qty=${smt.qty}, Struk=${smt.receipts}`
        );
      }
    }
    if (storePayload.people?.ytdSmt && storePayload.people.ytdSmt.periodLabel !== ytdPeoplePayload.people?.ytdSmt?.periodLabel) {
      const ps = storePayload.people.ytdSmt;
      lines.push(`\n=== PEOPLE & PERFORMA 18 SMT (PERIODE AKTIF: ${ps.periodLabel}) ===`);
      for (const smt of ps.items.slice(0, 18)) {
        lines.push(
          `  - ${smt.name}: Sales=${fmtRp(smt.achvmnt)}, Target=${fmtRp(smt.target)}, Achv=${fmtPct(smt.achievementPct)}, Qty=${smt.qty}, Struk=${smt.receipts}`
        );
      }
    }

    // 8. Financing (incl. live current running month) & Ruparupa
    if (storePayload.financing) {
      const fin = storePayload.financing;
      lines.push(`\n=== FINANCING (YTD 2026 & BULAN TERAKHIR) ===`);
      lines.push(
        `YTD: ${fmtRp(fin.totalYtdAmount)} (${fin.totalYtdTransactions} trx) | ${fin.prevMonthLabel}: ${fmtRp(fin.totalPrevMonthAmount)} (${fin.totalPrevMonthTransactions} trx)`
      );
      for (const it of fin.items) {
        lines.push(
          `  - ${it.name}: YTD=${fmtRp(it.ytdAmount)} (${it.ytdTransactions} trx), ${fin.prevMonthLabel}=${fmtRp(it.prevMonthAmount)} (${it.prevMonthTransactions} trx)`
        );
      }
    }
    const finDes = state.financingRecords.filter((r) => r.year === 2026 && r.month === 12);
    if (finDes.length > 0) {
      const byProv = new Map<string, { amount: number; count: number }>();
      let totalDes = 0;
      for (const r of finDes) {
        totalDes += r.amount;
        const cur = byProv.get(r.providerCode) || { amount: 0, count: 0 };
        cur.amount += r.amount;
        cur.count += 1;
        byProv.set(r.providerCode, cur);
      }
      const provList = Array.from(byProv.entries())
        .sort((a, b) => b[1].amount - a[1].amount)
        .map(([code, v]) => `${code}=${fmtRp(v.amount)} (${v.count} trx)`)
        .join(', ');
      lines.push(`Financing LIVE Des 2026: Total=${fmtRp(totalDes)} (${finDes.length} trx) | Rincian: ${provList}`);
    }
    const rrDes = state.ruparupaRecords.filter((r) => r.year === 2026 && r.month === 12);
    const rrNov = state.ruparupaRecords.filter((r) => r.year === 2026 && r.month === 11);
    const rrYtd = state.ruparupaRecords.filter((r) => r.year === 2026);
    lines.push(
      `Ruparupa 2026: YTD=${fmtRp(rrYtd.reduce((a, b) => a + b.amount, 0))} (${rrYtd.length} trx), Nov=${fmtRp(rrNov.reduce((a, b) => a + b.amount, 0))} (${rrNov.length} trx), Des=${fmtRp(rrDes.reduce((a, b) => a + b.amount, 0))} (${rrDes.length} trx)`
    );

    // 9. Payment Type breakdown (latest 2 months) & Cash Point per SMT
    const payMonths = Object.keys(state.paymentTypeByMonth).sort().slice(-2);
    for (const ym of payMonths) {
      lines.push(`\n=== PAYMENT TYPE (${ym}) ===`);
      for (const pt of (state.paymentTypeByMonth[ym] || []).slice(0, 30)) {
        lines.push(`  - ${pt.payBy}: ${fmtRp(pt.amount)} (${pt.count} baris)`);
      }
    }
    if (state.cashPointLatest) {
      const cp = state.cashPointLatest;
      lines.push(
        `\n=== CASH POINT PER SMT (${cp.year}-${String(cp.month).padStart(2, '0')}, TOTAL ${fmtRp(cp.totalAmount)} / ${cp.totalReceipts} STRUK) ===`
      );
      cp.bySmt.forEach((s, idx) => {
        lines.push(`  ${idx + 1}. ${s.name}: ${fmtRp(s.amount)} (${s.receipts} struk)`);
      });
      lines.push(
        `  Non-SMT / Kasir (${fmtRp(cp.nonSmtTotal)} / ${cp.nonSmtReceipts} struk): ${cp.nonSmt.map((n) => `${n.name} ${fmtRp(n.amount)} (${n.receipts})`).join(', ')}`
      );
    }
    const finSmtKeys = Object.keys(state.financingBySmt2026 || {});
    if (finSmtKeys.length > 0) {
      lines.push(`\n=== FINANCING PER SMT YTD 2026 (DARI PAYMENT TYPE + DETAIL SALES + WEEKLY) ===`);
      for (const code of finSmtKeys) {
        const fb = state.financingBySmt2026[code];
        const label = FINANCING_PROVIDERS.find((p) => p.code === code)?.name || code;
        lines.push(`${label} 2026: Total=${fmtRp(fb.totalAmount)} (${fb.totalTransactions} trx)`);
        fb.bySmt.slice(0, 18).forEach((s, idx) => {
          lines.push(`  ${idx + 1}. ${s.name}: ${fmtRp(s.amount)} (${s.count} trx)`);
        });
        if (fb.nonSmt.length > 0) {
          lines.push(
            `  Non-SMT: ${fb.nonSmt.map((n) => `${n.name} ${fmtRp(n.amount)} (${n.count} trx)`).join(', ')}`
          );
        }
      }
    }

    // 10. Active filter CMH & Top Products
    lines.push(`\n=== CMH & TOP PRODUK (PERIODE AKTIF: ${storePayload.topProducts.monthLabel}) ===`);
    lines.push(
      `CMH Store (${storePayload.cmhComposition.periodLabel}): ${storePayload.cmhComposition.items.map((c) => `${c.label}=${fmtRp(c.amount)} (${fmtPct(c.pct)})`).join(', ')}`
    );
    for (const p of storePayload.topProducts.rows.slice(0, 8)) {
      lines.push(`  - TopProd ${p.rank}: ${p.articleCode} ${p.articleName} = ${fmtRp(p.value)} (${fmtPct(p.contributionPct)})`);
    }

    // 11. 2025 vs 2026 Cluster Summary & Per-Department Comparison
    const cl = state.cluster2025vs2026;
    if (cl && cl.hasData) {
      lines.push(`\n=== PERBANDINGAN 2025 VS 2026 PER DEPARTEMEN (CLUSTER: ${cl.periodLabel}) ===`);
      lines.push(
        `Store Total: 2025=${fmtRp(cl.storeSales2025)}/${fmtRp(cl.storeTarget2025)} (${fmtPct(cl.storeAch2025Pct)}, ${cl.storeSqm2025}m2) vs 2026=${fmtRp(cl.storeSales2026)}/${fmtRp(cl.storeTarget2026)} (${fmtPct(cl.storeAch2026Pct)}, ${cl.storeSqm2026}m2, SQM ${fmtPct(cl.storeSqmChangePct)}), Cluster=${cl.storeClusterLabel}`
      );
      for (const d of cl.departments || []) {
        const codes = d.newCodes?.length ? d.newCodes.join('+') : d.oldCodes.join('+');
        lines.push(
          `  - ${codes} ${d.deptName} (${d.category || '-'}): 2025=${fmtRp(d.sales2025)}/${fmtRp(d.target2025)} (${fmtPct(d.ach2025Pct)}, ${d.sqm2025}m2) | 2026=${fmtRp(d.sales2026)}/${fmtRp(d.target2026)} (${fmtPct(d.ach2026Pct)}, ${d.sqm2026}m2) | Cluster=${d.clusterLabel}`
        );
      }
    }

    // 12. Dynamic keyword lookup for specific article codes or product names
    const artMatches = question.match(/\b(1\d{7}|7\d{7}|X\d{6})\b/gi);
    if (artMatches && artMatches.length > 0) {
      const uniqueCodes = Array.from(new Set(artMatches.map((x) => x.toUpperCase()))).slice(0, 5);
      lines.push(`\n=== DETAIL ARTIKEL YANG DISEBUT ===`);
      for (const code of uniqueCodes) {
        const wRows = state.weeklyArticleSales.filter((r) => r.articleCode === code);
        const wQty = wRows.reduce((a, b) => a + b.quantity, 0);
        const wNet = wRows.reduce((a, b) => a + b.amount, 0);
        const dsRow = state.deadstockItems.find(
          (d) => d.article.toUpperCase() === code || (d.unit || '').toUpperCase() === code
        );
        lines.push(
          `- ${code}: WeeklyQty=${wQty}, WeeklyNett=${fmtRp(wNet)}${dsRow ? `, Deadstock=${dsRow.description} (dept=${dsRow.deptCode}, stock=${dsRow.stockQty}, DS3=${dsRow.ds3}, DS6=${dsRow.ds6}, DS12=${dsRow.ds12})` : ''}`
        );
      }
    }

    return lines.join('\n');
  };

  app.post('/api/qna', async (req, res) => {
    try {
      const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
      if (!rawQuestion) {
        return res.status(400).json({ error: 'Pertanyaan tidak boleh kosong.' });
      }
      if (rawQuestion.length > 1000) {
        return res.status(400).json({ error: 'Pertanyaan terlalu panjang (maksimal 1.000 karakter).' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'Layanan QNA belum terkonfigurasi. Silakan periksa GEMINI_API_KEY di pengaturan Secrets.',
        });
      }

      if (state.targets.length === 0 && !state.isSyncing) {
        await loadSpreadsheetData();
      }

      const rawCtx = req.body?.context || {};
      const dept = String(rawCtx.dept || 'ALL').toUpperCase();
      const periode = String(rawCtx.periode || '11');
      const dsRaw = String(rawCtx.dsType || 'DS3').toUpperCase();
      const dsType: 'DS3' | 'DS6' | 'DS12' =
        dsRaw === 'DS6' ? 'DS6' : dsRaw === 'DS12' ? 'DS12' : 'DS3';

      const dataSnapshot = buildQnaContext(rawQuestion, { dept, periode, dsType });

      const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
      const historyText = rawHistory
        .filter(
          (h: unknown): h is { role: 'user' | 'assistant'; text: string } =>
            Boolean(h) &&
            typeof h === 'object' &&
            ((h as { role?: string }).role === 'user' || (h as { role?: string }).role === 'assistant') &&
            typeof (h as { text?: string }).text === 'string'
        )
        .map((h: { role: 'user' | 'assistant'; text: string }) =>
          `${h.role === 'user' ? 'Pengguna' : 'Asisten'}: ${h.text.slice(0, 800)}`
        )
        .join('\n');

      const systemInstruction = [
        'Kamu adalah asisten analitik internal untuk Dashboard Sales per Departemen (Informa Living Plaza Cinere).',
        'Jawab SEMUA pertanyaan dalam Bahasa Indonesia yang santai, jelas, langsung ke inti, dan profesional.',
        'Gunakan HANYA angka dan fakta dari DATA DASHBOARD LIVE yang diberikan. Jangan mengarang angka yang tidak ada.',
        'Jika pengguna menanyakan angka yang tidak tersedia di snapshot, jelaskan secara singkat apa yang tersedia dan sebutkan keterbatasannya.',
        'Secara default, angka penjualan adalah Nett ex-PPN (tanpa dept X); jika relevan (misalnya saat membandingkan dengan sistem atau ditanya Gross), sebutkan keduanya dengan jelas.',
        'Format jawaban rapi menggunakan poin singkat atau tabel Markdown sederhana (bila membandingkan banyak item). Jangan bungkus kalimat catatan atau label dengan tanda bintang tunggal (*...*); gunakan teks biasa atau **tebal** secukupnya. Hindari kalimat bertele-tele dan jangan pernah gunakan frasa "Motor Pertumbuhan".',
      ].join(' ');

      const promptInput = [
        `DATA DASHBOARD LIVE:\n${dataSnapshot}`,
        historyText ? `\nRIWAYAT PERCAKAPAN:\n${historyText}` : '',
        `\nPERTANYAAN PENGGUNA:\n${rawQuestion}`,
      ]
        .filter(Boolean)
        .join('\n');

      const timeoutMs = 30_000;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const interaction = await Promise.race([
        qnaAi.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: promptInput,
          system_instruction: systemInstruction,
          store: false,
        }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('QNA_TIMEOUT')), timeoutMs);
        }),
      ]).finally(() => {
        if (timer) clearTimeout(timer);
      });

      const answer = (interaction.output_text || '').trim();
      if (!answer) {
        return res.status(502).json({
          error: 'Tidak ada jawaban yang dihasilkan. Silakan coba rumuskan ulang pertanyaan.',
        });
      }

      return res.json({
        answer,
        lastSyncedAt: state.lastSyncedAt,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[/api/qna] error:', msg);
      if (msg === 'QNA_TIMEOUT') {
        return res.status(504).json({
          error: 'Jawaban terlalu lama diproses (server sedang sibuk). Silakan kirim ulang pertanyaan Anda.',
        });
      }
      if (/503|UNAVAILABLE|high demand|overloaded/i.test(msg)) {
        return res.status(503).json({
          error: 'Server AI sedang sibuk sesaat. Silakan coba kirim ulang beberapa detik lagi.',
        });
      }
      if (/403|PERMISSION_DENIED|API_KEY_INVALID|API key/i.test(msg)) {
        return res.status(403).json({
          error: 'Kunci API Gemini tidak valid atau belum aktif. Silakan periksa di Settings > Secrets.',
        });
      }
      if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
        return res.status(429).json({
          error: 'Kuota API sedang penuh. Silakan coba lagi sebentar atau periksa paket API di Settings > Secrets.',
        });
      }
      return res.status(500).json({
        error: 'Gagal memproses pertanyaan saat ini. Silakan coba beberapa saat lagi.',
      });
    }
  });

  app.get('/api/final-2026', async (_req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');

      if ((!state.final2026Pareto || state.final2026Pareto.sourceSheet !== 'FINAL 2026') && !state.isSyncing) {
        await loadSpreadsheetData(true);
      }
      if (!state.final2026Pareto) {
        return res.status(503).json({
          error: 'Data Final 2026 Pareto sedang disiapkan. Silakan coba muat ulang sebentar lagi.',
        });
      }
      return res.json(state.final2026Pareto);
    } catch (err) {
      console.error('[/api/final-2026] error:', err);
      return res.status(500).json({ error: 'Gagal memuat data Final 2026 Pareto.' });
    }
  });

  return app;
}

registerApiRoutes();

async function startServer() {
  // Vite / Static serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      plugins: [
        {
          name: 'disable-hmr-client-ws',
          transform(code, id) {
            if (id.includes('vite/dist/client/client.mjs') || id.endsWith('/@vite/client')) {
              return code.replace(
                /transport\.connect\([^;]*\);/g,
                '/* HMR WebSocket disabled in middlewareMode */'
              );
            }
            return null;
          },
        },
      ],
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
    // Preload spreadsheet data right after server starts
    loadSpreadsheetData();
    // Auto-refresh from Google Sheets every 60 seconds so updates in DETAIL SALES & DEADSTOCK UPDATE automatically refresh Card CMH
    setInterval(() => {
      loadSpreadsheetData(true);
    }, 60_000);
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error('Fatal server error:', err);
    process.exit(1);
  });
}
