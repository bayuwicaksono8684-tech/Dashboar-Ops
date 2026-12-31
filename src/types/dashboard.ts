export interface MonthlyTargetSales {
  netSales: number;
  target: number;
  achievementStr?: string;
}

export interface DepartmentTarget {
  rowIndex: number;
  deptCode: string;
  deptName: string;
  category: string;
  areaSqm: number;
  areaSqm2025?: number;
  oldCodeLabel?: string;
  oldDeptName?: string;
  productivitySqm: number;
  monthly: Record<number, MonthlyTargetSales>; // 1..12
  ytdNetSales: number;
  ytdTarget: number;
}

export interface SaleTransaction {
  id: string;
  rowIndex?: number;
  company: string;
  companyCode: string;
  karyawan: string;
  article: string;
  articleCode: string;
  articleName: string;
  quantity: number;
  amount: number;
  transdate: string; // D/M/YYYY
  month: number; // 1..12
  year: number;
  receiveNo: string;
  dept: string;
  cardId: string;
  isLocal?: boolean;
  syncedToSheet?: boolean;
}

export interface CategoryItem {
  rowIndex?: number;
  article: string;
  description: string;
  brandCategory: string;
  cmh: string; // 'Core' | 'Medium' | 'High' | 'Sample' | 'Sparepart' | string
  isLocal?: boolean;
  syncedToSheet?: boolean;
}

export interface DeadstockItem {
  rowIndex?: number;
  periodLabel: string;
  am: string;
  store: string;
  department: string;
  deptCode: string;
  article: string;
  description: string;
  unit?: string;
  unitDescription?: string;
  series: string;
  stockQty: number;
  ds3: 'Y' | 'N';
  ds6: 'Y' | 'N';
  ds12: 'Y' | 'N';
  imageUrl: string;
  isLocal?: boolean;
  syncedToSheet?: boolean;
}

export interface DeadstockDeptSummary {
  department: string;
  deptCode: string;
  allSku: number;
  skuDs: number;
  pctSkuDs: number;
}

export interface DepartmentOption {
  code: string;
  name: string;
  label: string; // e.g., "BA · Sofa & Chair"
  category: string;
  areaSqm: number;
}

export interface PeriodOption {
  value: string; // "1".."12" or "YTD"
  label: string; // "Jan 26".."Des 26" or "YTD 2026"
}

export interface DashboardPayload {
  filters: {
    dept: string;
    cmh: string;
    periode: string;
    dsType: 'DS3' | 'DS6' | 'DS12';
    topProdRange: 'ytd' | 'month';
  };
  storeAchievement: {
    totalSalesGross: number;
    totalTarget: number;
    achievementPct: number;
    periodLabel: string;
  };
  deptSales: {
    deptCode: string;
    deptName: string;
    salesGross: number;
    target: number;
    achievementPct: number;
  };
  productivity: {
    currentSqmValue: number;
    rankedDepts: Array<{
      rank: number;
      deptCode: string;
      deptName: string;
      productivitySqm: number;
      areaSqm: number;
    }>;
  };
  deadstock: {
    bannerText: string;
    deptCode: string;
    deptName: string;
    dsType: 'DS3' | 'DS6' | 'DS12';
    dsLabel: string;
    skuCount: number;
    allSku: number;
    pctSkuDs: number;
    totalStockQty: number;
    items: DeadstockItem[];
    sold?: {
      monthLabel: string;
      monthFullLabel: string;
      totalPrevDsQty: number;
      totalSoldQty: number;
      totalSoldSkus: number;
      totalSoldAmount: number;
      byDepartment: Array<{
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
      }>;
    };
  };
  cmhComposition: {
    deptCode: string;
    title: string;
    periodLabel?: string;
    isSofaChair: boolean;
    hasCmhData?: boolean;
    totalAmount: number;
    items: Array<{
      label: string;
      amount: number;
      pct: number;
      color: string;
    }>;
    inventory?: {
      totalCount: number;
      hasData: boolean;
      items: Array<{
        label: string;
        amount: number;
        pct: number;
        color: string;
      }>;
    };
  };
  topSalesPeople: {
    deptCode: string;
    periodLabel: string;
    totalDeptSales: number;
    items: Array<{
      rank: number;
      name: string;
      fullName: string;
      amount: number;
      pct: number;
    }>;
  };
  monthlyTable: {
    deptCode: string;
    deptName: string;
    rows: Array<{
      month: number;
      label: string;
      salesGross: number;
      target: number;
      achievementPct: number;
    }>;
    ytd: {
      label: string;
      salesGross: number;
      target: number;
      achievementPct: number;
    };
  };
  topProducts: {
    deptCode: string;
    deptName: string;
    subtitle: string;
    monthLabel: string;
    latestFullMonth: number;
    rows: Array<{
      rank: number;
      articleCode: string;
      articleName: string;
      qty?: number;
      value: number;
      contributionPct: number;
    }>;
  };
  financing?: {
    ytdLabel: string;
    prevMonthLabel: string;
    totalYtdAmount: number;
    totalYtdTransactions: number;
    totalPrevMonthAmount: number;
    totalPrevMonthTransactions: number;
    items: Array<{
      rank: number;
      code: string;
      name: string;
      ytdAmount: number;
      ytdTransactions: number;
      prevMonthAmount: number;
      prevMonthTransactions: number;
    }>;
  };
  ruparupa?: {
    ytdLabel: string;
    prevMonthLabel: string;
    totalYtdAmount: number;
    totalYtdTransactions: number;
    totalPrevMonthAmount: number;
    totalPrevMonthTransactions: number;
    monthlyRows: Array<{
      month: number;
      label: string;
      amount: number;
      transactions: number;
    }>;
  };
  people?: {
    activeYear: number;
    latestFullMonth: number;
    ytdLabel: string;
    prevMonthLabel: string;
    prevMonthFullLabel: string;
    ytdSmt: {
      periodLabel: string;
      totalSales: number;
      totalTarget: number;
      totalQty: number;
      totalReceipts: number;
      smtCount: number;
      items: Array<{
        rank: number;
        nik: string;
        name: string;
        fullName: string;
        achvmnt: number;
        target: number;
        achievementPct: number;
        sales: number;
        qty: number;
        receipts: number;
        sharePct: number;
      }>;
    };
    furnipro: {
      periodLabel: string;
      totalSales: number;
      totalQty: number;
      totalReceipts: number;
      smtCount: number;
      items: Array<{
        rank: number;
        nik: string;
        name: string;
        fullName: string;
        sales: number;
        qty: number;
        receipts: number;
        sharePct: number;
      }>;
    };
    comser: {
      periodLabel: string;
      totalSales: number;
      totalQty: number;
      totalReceipts: number;
      smtCount: number;
      items: Array<{
        rank: number;
        nik: string;
        name: string;
        fullName: string;
        sales: number;
        qty: number;
        receipts: number;
        sharePct: number;
      }>;
    };
    uptApt: {
      monthLabel: string;
      storeUpt: number;
      storeApt: number;
      totalQty: number;
      totalArticles: number;
      totalReceipts: number;
      bySmt: Array<{
        rank: number;
        nik: string;
        name: string;
        fullName: string;
        receipts: number;
        qty: number;
        articles: number;
        upt: number;
        apt: number;
      }>;
    };
    basketSize: {
      monthLabel: string;
      storeBasketSize: number;
      totalSales: number;
      totalReceipts: number;
      multiSmtReceiptCount: number;
      items: Array<{
        rank: number;
        nik: string;
        name: string;
        fullName: string;
        sales: number;
        receipts: number;
        basketSize: number;
      }>;
    };
    kamusKategori: {
      monthLabel: string;
      selectedMonth: number;
      months: Array<{ month: number; label: string }>;
      zones: Array<{
        id: 'living' | 'sleeping' | 'dining';
        name: string;
        selectedPeriodTotal: number;
        totalCount: number;
        monthlyTotals: Record<number, number>;
        pairs: Array<{
          id: string;
          label: string;
          sublabel: string;
          monthly: Record<number, number>;
          selectedPeriodCount: number;
          totalCount: number;
        }>;
      }>;
    };
  };
  downloadReport?: DownloadReportPayload;
  smtDeptBreakdown?: SmtDeptBreakdownPayload;
  trenDesember?: TrenDesemberPayload;
  meta: {
    departments: DepartmentOption[];
    periods: PeriodOption[];
    employees: string[];
    articles: Array<{ code: string; name: string; dept: string; cmh?: string }>;
    lastSyncedAt: string;
    isSyncing: boolean;
    syncError: string | null;
    totalTransactions: number;
    pendingLocalCount: number;
  };
}

export interface DownloadReportDeptSqmItem {
  rank: number;
  deptCode: string;
  deptName: string;
  salesGross: number;
  salesNet: number;
  target: number;
  achievementPct: number;
  areaSqm: number;
  productivitySqm: number;
  quadrant: 'star' | 'high_ach_low_sqm' | 'low_ach_high_sqm' | 'focus';
}

export interface DownloadReportClusterSmt {
  nik: string;
  name: string;
  achvmnt: number;
  target: number;
  achievementPct: number;
  basketSize: number;
  receipts: number;
  kamusTrx: number;
  kamusSessions: number;
  kamusRatePct: number;
}

export interface DownloadReportBasketCluster {
  id: 'hijau' | 'biru' | 'kuning' | 'merah';
  label: string;
  rangeLabel: string;
  smtCount: number;
  avgBasketSize: number;
  avgAchievementPct: number;
  totalSalesNet: number;
  totalKamusTrx: number;
  avgKamusTrxPerSmt: number;
  avgKamusRatePct: number;
  smts: DownloadReportClusterSmt[];
}

export interface DownloadReportServiceSeries {
  prevMonthSalesNet: number;
  prevMonthQty: number;
  prevMonthReceipts: number;
  prevMonthActiveSmt: number;
  priorMonthSalesNet: number;
  momGrowthPct: number;
  ytdSalesNet: number;
  ytdQty: number;
  ytdReceipts: number;
  monthlyRows: Array<{
    month: number;
    label: string;
    salesNet: number;
    qty: number;
    receipts: number;
  }>;
  topSmtsPrevMonth: Array<{
    rank: number;
    nik: string;
    name: string;
    sales: number;
    qty: number;
    receipts: number;
    sharePct: number;
  }>;
  topSmtsYtd: Array<{
    rank: number;
    nik: string;
    name: string;
    sales: number;
    qty: number;
    receipts: number;
    sharePct: number;
  }>;
}

export interface DownloadReportPayload {
  activeYear: number;
  latestFullMonth: number;
  prevMonthLabel: string;
  prevMonthFullLabel: string;
  ytdLabel: string;
  pencapaianVsSqm: {
    prevMonthLabel: string;
    prevMonthFullLabel: string;
    priorMonthLabel: string;
    ytdLabel: string;
    storeSalesGross: number;
    storeSalesNet: number;
    storeTarget: number;
    storeAchievementPct: number;
    priorMonthSalesGross: number;
    momGrowthPct: number;
    ytdSalesGross: number;
    ytdTarget: number;
    ytdAchievementPct: number;
    storeAreaSqm: number;
    storeProductivitySqm: number;
    over2JtCount: number;
    achieved100Count: number;
    departments: DownloadReportDeptSqmItem[];
    insights: string[];
    reviews: string[];
  };
  peopleClusterKamus: {
    prevMonthLabel: string;
    prevMonthFullLabel: string;
    ytdLabel: string;
    totalSmt: number;
    activeSmtCount: number;
    achievedSmtCount: number;
    totalSalesNet: number;
    totalTarget: number;
    overallAchievementPct: number;
    storeBasketSize: number;
    totalKamusTrx: number;
    totalKamusSessions: number;
    correlationR: number;
    correlationLabel: string;
    clusters: DownloadReportBasketCluster[];
    zones: Array<{
      id: 'living' | 'sleeping' | 'dining';
      name: string;
      count: number;
      sharePct: number;
      topPairLabel: string;
      topPairCount: number;
    }>;
    topKamusSmts: DownloadReportClusterSmt[];
    insights: string[];
    reviews: string[];
  };
  furniproComser: {
    prevMonthLabel: string;
    prevMonthFullLabel: string;
    priorMonthLabel: string;
    ytdLabel: string;
    totalSmtRoster: number;
    combinedPrevMonthNet: number;
    combinedYtdNet: number;
    furniproSharePrevPct: number;
    comserSharePrevPct: number;
    serviceShareOfStorePrevPct: number;
    furnipro: DownloadReportServiceSeries;
    comser: DownloadReportServiceSeries;
    insights: string[];
    reviews: string[];
  };
  ruparupa: {
    prevMonthLabel: string;
    prevMonthFullLabel: string;
    priorMonthLabel: string;
    ytdLabel: string;
    prevMonthAmount: number;
    prevMonthTransactions: number;
    prevMonthAvgTicket: number;
    prevMonthShareOfStorePct: number;
    priorMonthAmount: number;
    momGrowthPct: number;
    ytdAmount: number;
    ytdTransactions: number;
    ytdAvgTicket: number;
    ytdShareOfStorePct: number;
    avgMonthlyAmount: number;
    peakMonthLabel: string;
    peakMonthAmount: number;
    lowestMonthLabel: string;
    lowestMonthAmount: number;
    monthlyRows: Array<{
      month: number;
      label: string;
      amount: number;
      transactions: number;
      avgTicket: number;
      storeSharePct: number;
    }>;
    insights: string[];
    reviews: string[];
  };
  smtByDept: {
    prevMonthLabel: string;
    prevMonthFullLabel: string;
    ytdLabel: string;
    totalDepts: number;
    activeSmtCount: number;
    departments: DownloadReportSmtByDeptRow[];
    frequentBottom: DownloadReportFrequentSmt[];
    frequentTop: DownloadReportFrequentSmt[];
    bottomInsights: string[];
    bottomReviews: string[];
    topInsights: string[];
    topReviews: string[];
  };
  trenDesember?: TrenDesemberPayload;
  cluster2025vs2026?: Cluster2025vs2026Payload;
  weeklySmt?: WeeklySmtReportPayload;
  weeklyStore?: WeeklyStoreReportPayload;
}

export interface WeeklySmtRow {
  rank: number;
  nik: string;
  name: string;
  fullName: string;
  nettSales: number;
  monthlyTarget: number;
  weeklyTarget: number;
  achievementPct: number;
  diffRp: number;
  diffPct: number;
  qty: number;
  receipts: number;
  soldDeptCount: number;
  zeroDeptCount: number;
  zeroDeptCodes: string[];
  basketSize?: number;
  kamusTrx?: number;
  kamusSessions?: number;
  kamusReceipts?: number;
  failedKamusTrx?: number;
  kamusNettSales?: number;
  kamusRatePct?: number;
  kamusZones?: {
    living: number;
    sleeping: number;
    dining: number;
  };
  topKamusPair?: string;
}

export interface WeeklyBasketClusterGroup {
  id: 'hijau' | 'biru' | 'kuning' | 'merah';
  label: string;
  rangeLabel: string;
  smtCount: number;
  avgBasketSize: number;
  avgAchievementPct: number;
  totalNettSales: number;
  totalKamusTrx: number;
  smts: Array<{
    nik: string;
    name: string;
    fullName: string;
    basketSize: number;
    nettSales: number;
    receipts: number;
    achievementPct: number;
    kamusTrx: number;
  }>;
}

export interface WeeklyZeroDeptRow {
  rank: number;
  deptCode: string;
  deptName: string;
  category: string;
  zeroSmtCount: number;
  totalSmtCount: number;
  zeroSharePct: number;
  soldSmtCount: number;
  storeNettSales: number;
  zeroSmtNames: string[];
}

export interface WeeklyKamusPairRow {
  rank: number;
  id: string;
  zoneId: 'living' | 'sleeping' | 'dining';
  zoneName: string;
  label: string;
  sublabel: string;
  count: number;
  crossReceiptCount: number;
  nettSales: number;
}

export interface WeeklySmtReportPayload {
  hasData: boolean;
  monthLabel: string;
  monthNum: number;
  year: number;
  dateRangeLabel: string;
  standardPct: number;
  totalSmt: number;
  achievedStandardCount: number;
  totalNettSales: number;
  totalStoreNettSales: number;
  totalMonthlyTarget: number;
  totalWeeklyTarget: number;
  overallAchievementPct: number;
  overallDiffRp: number;
  overallDiffPct: number;
  totalCoreDepts: number;
  totalKamusCount: number;
  totalKamusSessions: number;
  storeBasketSize?: number;
  totalStoreReceipts?: number;
  smts: WeeklySmtRow[];
  top5ZeroDepts: WeeklyZeroDeptRow[];
  allZeroDepts: WeeklyZeroDeptRow[];
  kamusPairs: WeeklyKamusPairRow[];
  basketClusters?: WeeklyBasketClusterGroup[];
}

export interface WeeklyStoreDayPoint {
  day: number;
  label: string;
  dow2025: string;
  dow2026: string;
  isWeekend2025: boolean;
  isWeekend2026: boolean;
  sales2025: number;
  sales2026: number;
  diffRp: number;
  growthPct: number;
}

export interface WeeklyStoreDayTypeSummary {
  days2025: number;
  days2026: number;
  total2025: number;
  total2026: number;
  avgPerDay2025: number;
  avgPerDay2026: number;
  share2025Pct: number;
  share2026Pct: number;
  totalGrowthPct: number;
  avgGrowthPct: number;
  fullDes2025Days: number;
  fullDes2025Total: number;
  fullDes2025AvgPerDay: number;
  fullDes2025SharePct: number;
}

export interface WeeklyStoreDeptRow {
  rank: number;
  deptCode: string;
  deptName: string;
  oldCodeLabel: string;
  category: string;
  sales2025: number;
  sales2026: number;
  diffRp: number;
  growthPct: number;
  share2025Pct: number;
  share2026Pct: number;
  shareDeltaPp: number;
  isGrowing: boolean;
}

export interface WeeklyStoreHighlightItem {
  id: string;
  category: 'positif' | 'pergeseran' | 'produk' | 'perhatian';
  title: string;
  metric: string;
  detail: string;
}

export interface WeeklyStoreTopArticle {
  rank: number;
  articleCode: string;
  articleName: string;
  deptCode: string;
  deptName: string;
  qty2026: number;
  sales2026: number;
  sales2025: number;
  diffRp: number;
}

export interface WeeklyStoreReportPayload {
  hasData: boolean;
  monthLabel: string;
  year2026: number;
  year2025: number;
  minDay: number;
  maxDay: number;
  dateRangeLabel: string;
  standardPct: number;
  storeSales2025: number;
  storeSales2026: number;
  storeDiffRp: number;
  storeGrowthPct: number;
  storeTargetDes2026: number;
  storeAchvDes2026Pct: number;
  storeFullDes2025: number;
  furniture2025: number;
  furniture2026: number;
  furnitureGrowthPct: number;
  furnitureShare2025Pct: number;
  furnitureShare2026Pct: number;
  aksesoris2025: number;
  aksesoris2026: number;
  aksesorisGrowthPct: number;
  aksesorisShare2025Pct: number;
  aksesorisShare2026Pct: number;
  weekdays: WeeklyStoreDayTypeSummary;
  weekend: WeeklyStoreDayTypeSummary;
  dailyPoints: WeeklyStoreDayPoint[];
  totalDepts: number;
  growingCount: number;
  decliningCount: number;
  departments: WeeklyStoreDeptRow[];
  growingDepts: WeeklyStoreDeptRow[];
  decliningDepts: WeeklyStoreDeptRow[];
  topArticles2026: WeeklyStoreTopArticle[];
  highlights: WeeklyStoreHighlightItem[];
  insights: string[];
  reviews: string[];
}

export interface DownloadReportSmtDeptMiniItem {
  rank: number;
  nik: string;
  name: string;
  salesNet: number;
  target: number;
  achievementPct: number;
}

export interface DownloadReportSmtByDeptRow {
  deptCode: string;
  deptName: string;
  deptTarget: number;
  deptNetSales: number;
  deptAchievementPct: number;
  bottom5: DownloadReportSmtDeptMiniItem[];
  top5: DownloadReportSmtDeptMiniItem[];
}

export interface DownloadReportFrequentSmt {
  rank: number;
  nik: string;
  name: string;
  fullName: string;
  count: number;
  totalDepts: number;
  sharePct: number;
  avgAchievementPct: number;
  totalSalesNet: number;
  deptCodes: string[];
}

export interface SmtDeptBreakdownSmtRow {
  rank: number;
  nik: string;
  name: string;
  fullName: string;
  smtTarget: number;
  weightPct: number;
  deptBreakdownTarget: number;
  salesNet: number;
  achievementPct: number;
  gap: number;
  qty: number;
  receipts: number;
}

export interface SmtDeptBreakdownDepartment {
  deptCode: string;
  deptName: string;
  category: string;
  deptTarget: number;
  deptShareOfStorePct: number;
  deptNetSales: number;
  deptAchievementPct: number;
  smtTotalNetSales: number;
  smtTotalAchievementPct: number;
  achievedSmtCount: number;
  smts: SmtDeptBreakdownSmtRow[];
}

export interface SmtDeptBreakdownSmtSummary {
  rank: number;
  nik: string;
  name: string;
  fullName: string;
  target: number;
  weightPct: number;
  totalNetSales: number;
  achievementPct: number;
  gap: number;
  achievedDeptCount: number;
  deptCountWithTarget: number;
}

export interface SmtDeptBreakdownPayload {
  periodLabel: string;
  isYtd: boolean;
  hasDetailData: boolean;
  storeTarget: number;
  storeNetSales: number;
  storeAchievementPct: number;
  totalSmtTarget: number;
  totalSmtNetSales: number;
  overallSmtAchievementPct: number;
  smtCount: number;
  deptCountWithTarget: number;
  achievedDeptBySmtCount: number;
  smts: SmtDeptBreakdownSmtSummary[];
  departments: SmtDeptBreakdownDepartment[];
}

export interface TrenDesemberWeekSales {
  week: number;
  label: string;
  rangeLabel: string;
  daysCount: number;
  salesAmount: number;
  dailyAvgSales: number;
  sharePct: number;
  transactions: number;
  wowGrowthPct: number | null;
  trafficAmount: number;
  trafficTransactions: number;
  weekdaysTransactions: number;
  weekendTransactions: number;
  weekdaysSales?: number;
  weekendSales?: number;
  weekdaysDays?: number;
  weekendDays?: number;
}

export interface TrenDesemberDailySales {
  day: number;
  dateLabel: string;
  dayName: string;
  week: number;
  isWeekend: boolean;
  salesAmount: number;
  transactions: number;
  targetPct?: number;
}

export interface TrenDesemberHourlyRow {
  hour: number;
  label: string;
  totalTransactions: number;
  totalAmount: number;
  weekdaysTransactions: number;
  weekendTransactions: number;
  weekdaysAvgPerDay: number;
  weekendAvgPerDay: number;
  byWeek: Record<number, { transactions: number; amount: number }>;
}

export interface TrenDesemberWeekContribution {
  week: number;
  label: string;
  rangeLabel: string;
  daysCount: number;
  totalSales: number;
  furnitureSales: number;
  aksesorisSales: number;
  otherSales: number;
  furniturePct: number;
  aksesorisPct: number;
  otherPct: number;
  furnitureShareFaPct: number;
  aksesorisShareFaPct: number;
  furnitureWowPct: number | null;
  aksesorisWowPct: number | null;
  furnitureDailyAvg: number;
  aksesorisDailyAvg: number;
}

export interface TrenDesemberWeekFinancing {
  week: number;
  label: string;
  rangeLabel: string;
  daysCount: number;
  danaKiniTransactions: number;
  danaKiniAmount: number;
  danaKiniWowTrxPct: number | null;
  ruparupaTransactions: number;
  ruparupaAmount: number;
  ruparupaWowTrxPct: number | null;
  totalTransactions: number;
  totalAmount: number;
}

export interface TrenDesemberCardSummary {
  id: 'pergerakan_sales' | 'per_hour' | 'kontribusi' | 'departemen' | 'financing';
  title: string;
  headline: string;
  summary: string;
}

export interface TrenDesemberYoyWeekRow {
  week: number;
  label: string;
  rangeLabel: string;
  sales2024: number;
  sales2025: number;
  diffAmount: number;
  yoyPct: number;
  transactions2024: number;
  transactions2025: number;
  furniture2024: number;
  furniture2025: number;
  furnitureYoyPct: number;
  aksesoris2024: number;
  aksesoris2025: number;
  aksesorisYoyPct: number;
}

export interface TrenDesemberYoyCategoryStat {
  sales2024: number;
  sales2025: number;
  diffAmount: number;
  yoyPct: number;
  share2024Pct: number;
  share2025Pct: number;
  growthContributionPct: number;
}

export interface TrenDesemberYoyDeptRow {
  deptCode: string;
  deptName: string;
  category: 'FURNITURE' | 'AKSESORIS' | 'OTHER';
  sales2024: number;
  sales2025: number;
  diffAmount: number;
  yoyPct: number | null;
}

export interface TrenDesemberYoyComparison {
  hasData: boolean;
  total2024: number;
  total2025: number;
  diffAmount: number;
  yoyPct: number;
  transactions2024: number;
  transactions2025: number;
  transactionsYoyPct: number;
  avgBasket2024: number;
  avgBasket2025: number;
  avgBasketYoyPct: number;
  weekdaysSales2024: number;
  weekendSales2024: number;
  weekdaysDays2024: number;
  weekendDays2024: number;
  furniture: TrenDesemberYoyCategoryStat;
  aksesoris: TrenDesemberYoyCategoryStat;
  other: TrenDesemberYoyCategoryStat;
  weekly: TrenDesemberYoyWeekRow[];
  topGrowingDepts: TrenDesemberYoyDeptRow[];
  decliningDepts: TrenDesemberYoyDeptRow[];
  conclusions: string[];
  insights: string[];
}

export interface TrenDesemberPayload {
  periodLabel: string;
  hasData: boolean;
  totalSales: number;
  targetSales?: number;
  dailyTargetSales?: number;
  targetSales2024?: number;
  totalTransactions: number;
  totalTrafficTransactions: number;
  totalTrafficAmount: number;
  weekdaysDays: number;
  weekendDays: number;
  weekdaysSales: number;
  weekendSales: number;
  weekdaysTransactions: number;
  weekendTransactions: number;
  weekdaysAvgDailySales: number;
  weekendAvgDailySales: number;
  weekdaysAvgDailyTrx: number;
  weekendAvgDailyTrx: number;
  peakWeek: {
    week: number;
    label: string;
    rangeLabel: string;
    salesAmount: number;
    sharePct: number;
  };
  peakHourOverall: {
    hour: number;
    label: string;
    transactions: number;
    amount: number;
  };
  peakHourWeekdays: {
    hour: number;
    label: string;
    transactions: number;
    avgPerDay: number;
  };
  peakHourWeekend: {
    hour: number;
    label: string;
    transactions: number;
    avgPerDay: number;
  };
  goldenWindowSharePct: number;
  weeklySales: TrenDesemberWeekSales[];
  dailySales?: TrenDesemberDailySales[];
  hourly: TrenDesemberHourlyRow[];
  weeklyContribution: TrenDesemberWeekContribution[];
  decemberContribution: {
    totalSales: number;
    furnitureSales: number;
    aksesorisSales: number;
    otherSales: number;
    furniturePct: number;
    aksesorisPct: number;
    otherPct: number;
    furnitureShareFaPct: number;
    aksesorisShareFaPct: number;
  };
  weeklyFinancing: TrenDesemberWeekFinancing[];
  financingTotals: {
    danaKiniTransactions: number;
    danaKiniAmount: number;
    ruparupaTransactions: number;
    ruparupaAmount: number;
    peakDanaKiniWeek: string;
    peakRuparupaWeek: string;
  };
  yoyComparison?: TrenDesemberYoyComparison;
  cardSummaries: TrenDesemberCardSummary[];
  december2026Insights: string[];
  december2026Actions: string[];
}

export type Cluster2025vs2026Code = 'HIJAU' | 'BIRU' | 'KUNING' | 'MERAH';

export interface Cluster2025vs2026DeptRow {
  groupKey: string;
  oldCodes: string[];
  oldNames: string[];
  newCodes: string[];
  deptName: string;
  migrationLabel: string;
  category: string;
  sqm2025: number;
  sqm2026: number;
  sqmDiff: number;
  sqmChangePct: number;
  sales2025: number;
  target2025: number;
  ach2025Pct: number;
  sales2026: number;
  target2026: number;
  ach2026Pct: number;
  status2025: 'GOOD' | 'POOR';
  status2026: 'GOOD' | 'POOR';
  cluster: Cluster2025vs2026Code;
  clusterLabel: string;
}

export interface Cluster2025vs2026Summary {
  code: Cluster2025vs2026Code;
  order: number;
  label: string;
  criteria: string;
  count: number;
  deptCodes: string[];
  totalSales2025: number;
  totalSales2026: number;
}

export interface Cluster2025vs2026PeriodDeptRow {
  groupKey: string;
  deptName: string;
  migrationLabel: string;
  category: string;
  sqm2025: number;
  sqm2026: number;
  sqmDiff: number;
  sqmChangePct: number;
  sales2025: number;
  target2025: number;
  ach2025Pct: number;
  prodSqm2025: number;
  sales2026: number;
  target2026: number;
  ach2026Pct: number;
  prodSqm2026: number;
  prodSqmChangePct: number;
  cluster: Cluster2025vs2026Code;
  clusterLabel: string;
}

export interface Cluster2025vs2026PeriodSnapshot {
  key: string; // 'YTD' | '1'..'11'
  label: string; // 'YTD (Jan–Nov)' | 'Januari'..'November'
  shortLabel: string; // 'YTD' | 'Jan'..'Nov'
  monthsDivisor: number;
  storeSqm2025?: number;
  storeSqm2026?: number;
  storeSqmDiff?: number;
  storeSqmChangePct?: number;
  storeSales2025: number;
  storeTarget2025: number;
  storeAch2025Pct: number;
  storeProdSqm2025: number;
  storeSales2026: number;
  storeTarget2026: number;
  storeAch2026Pct: number;
  storeProdSqm2026: number;
  storeProdSqmChangePct: number;
  storeCluster: Cluster2025vs2026Code;
  storeClusterLabel: string;
  departments: Cluster2025vs2026PeriodDeptRow[];
}

export interface Cluster2025vs2026Payload {
  hasData: boolean;
  periodLabel: string;
  monthsCount: number;
  storeSqm2025: number;
  storeSqm2026: number;
  storeSqmDiff: number;
  storeSqmChangePct: number;
  storeSales2025: number;
  storeTarget2025: number;
  storeAch2025Pct: number;
  storeSales2026: number;
  storeTarget2026: number;
  storeAch2026Pct: number;
  storeCluster: Cluster2025vs2026Code;
  storeClusterLabel: string;
  clusters: Cluster2025vs2026Summary[];
  departments: Cluster2025vs2026DeptRow[];
  periods?: Cluster2025vs2026PeriodSnapshot[];
  insights: string[];
  reviews: string[];
}

export type ParetoGroup = 'PARETO_70' | 'NON_PARETO_30';
export type ParetoStatus = 'NAIK' | 'TURUN' | 'STABIL' | 'ZERO_2026';

export interface Pareto2025Vs2026Row {
  rank2025: number;
  articleCode: string;
  articleName: string;
  deptCode: string;
  deptName: string;
  group: ParetoGroup;
  qty2025: number;
  net2025: number;
  share2025Pct: number;
  cumShare2025Pct: number;
  qty2026: number;
  net2026: number;
  share2026Pct: number;
  diffNet: number;
  growthPct: number | null;
  status: ParetoStatus;
  isPareto2026: boolean;
}

export interface ParetoNewStar2026Row {
  rank2026: number;
  articleCode: string;
  articleName: string;
  deptCode: string;
  deptName: string;
  qty2025: number;
  net2025: number;
  qty2026: number;
  net2026: number;
  share2026Pct: number;
  cumShare2026Pct: number;
  diffNet: number;
  prevGroup: 'NON_PARETO_30' | 'BARU_2026';
}

export interface Pareto2025Vs2026DeptRow {
  deptCode: string;
  deptName: string;
  paretoSkuCount: number;
  nonParetoSkuCount: number;
  paretoNet2025: number;
  paretoNet2026: number;
  paretoGrowthPct: number;
  zero2026Count: number;
  naikCount: number;
  turunCount: number;
  totalNet2025: number;
  totalNet2026: number;
  totalGrowthPct: number;
}

export interface Final2026ParetoPayload {
  hasData: boolean;
  period2025Label: string;
  period2026Label: string;
  totalNet2025: number;
  totalNet2026: number;
  totalGrowthPct: number;
  totalSkus2025: number;
  totalSkus2026: number;
  paretoSkuCount: number;
  paretoSkuSharePct: number;
  paretoNet2025: number;
  paretoShare2025Pct: number;
  paretoNet2026: number;
  paretoShareOf2026Pct: number;
  paretoGrowthPct: number;
  nonParetoSkuCount: number;
  nonParetoNet2025: number;
  nonParetoShare2025Pct: number;
  nonParetoNet2026: number;
  nonParetoShareOf2026Pct: number;
  nonParetoGrowthPct: number;
  pareto2026SkuCount: number;
  statusCounts: {
    naik: number;
    turun: number;
    stabil: number;
    zero2026: number;
  };
  newStars2026Count: number;
  newStars2026Net: number;
  byDepartment: Pareto2025Vs2026DeptRow[];
  rows: Pareto2025Vs2026Row[];
  newStars2026: ParetoNewStar2026Row[];
  lastSyncedAt: string;
  sourceSheet?: string;
  rawRows2025?: number;
  rawRows2026?: number;
  mergedDuplicates2026?: number;
  normalizedRows2025?: number;
  xSkus2025Count?: number;
  xSkus2026Count?: number;
  xSkus2025Net?: number;
  xSkus2026Net?: number;
  sheetTotal2025Implied?: number;
  sheetTotal2026Implied?: number;
}





