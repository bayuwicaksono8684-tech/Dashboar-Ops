import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'motion/react';
import {
  Home,
  Users,
  LayoutGrid,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Check,
  Calendar,
  CalendarCheck,
  Download,
  Target,
  Building2,
  Sofa,
  Archive,
  Crown,
  UtensilsCrossed,
  CookingPot,
  BedDouble,
  BedSingle,
  Bath,
  ToyBrick,
  Feather,
  Flower2,
  SwatchBook,
  Boxes,
  Coffee,
  Lamp,
  Monitor,
  Armchair,
  Briefcase,
  Refrigerator,
  Microwave,
  HeartPulse,
  Sparkles,
  ShoppingBag,
  Glasses,
  Wrench,
  Shapes,
  Store,
  TrendingUp,
  ArrowLeftRight,
  MessageCircleQuestion,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import type { DepartmentOption, PeriodOption } from '../types/dashboard';

const DEPT_ICON_MAP: Record<string, LucideIcon> = {
  ALL: Store,
  STORE: Store,
  BA: Sofa, // Sofa & Chair
  BB: Archive, // Table & Cabinet
  BC: Crown, // Home Classic
  BD: UtensilsCrossed, // Dining
  BE: CookingPot, // Kitchen
  BF: BedDouble, // Bedroom
  BG: BedSingle, // Mattress
  BH: Bath, // Bathroom
  BI: ToyBrick, // Kids Space
  BJ: Feather, // Textile Bedding
  BK: Flower2, // Home Decor
  BL: SwatchBook, // Home Textile
  BM: Boxes, // Home Organizer
  BN: Coffee, // Homeware
  BO: Lamp, // Decorative Lighting
  BP: Monitor, // Office
  BQ: Armchair, // Office Seating
  BR: Briefcase, // Commercial & Business
  DA: Refrigerator, // KELS Major Domestic
  DB: Microwave, // KELS Small Domestic
  DC: HeartPulse, // KELS Health Care
  DD: Sparkles, // KELS Beauty Care
  FA: ShoppingBag, // Bags
  FB: Glasses, // Eyewear
  AJ: Wrench, // Service & Installation
  AL: Shapes, // Lainnya
};

function getDepartmentIcon(code: string, name?: string): LucideIcon {
  const upperCode = (code || '').trim().toUpperCase();
  if (DEPT_ICON_MAP[upperCode]) return DEPT_ICON_MAP[upperCode];

  const lower = (name || '').toLowerCase();
  if (lower.includes('sofa')) return Sofa;
  if (lower.includes('table') || lower.includes('cabinet')) return Archive;
  if (lower.includes('classic')) return Crown;
  if (lower.includes('dining')) return UtensilsCrossed;
  if (lower.includes('kitchen')) return CookingPot;
  if (lower.includes('bedroom')) return BedDouble;
  if (lower.includes('mattress')) return BedSingle;
  if (lower.includes('bath')) return Bath;
  if (lower.includes('kid')) return ToyBrick;
  if (lower.includes('bedding')) return Feather;
  if (lower.includes('decor')) return Flower2;
  if (lower.includes('textile')) return SwatchBook;
  if (lower.includes('organizer')) return Boxes;
  if (lower.includes('homeware')) return Coffee;
  if (lower.includes('light') || lower.includes('lamp')) return Lamp;
  if (lower.includes('seating') || lower.includes('chair')) return Armchair;
  if (lower.includes('office')) return Monitor;
  if (lower.includes('commercial') || lower.includes('business')) return Briefcase;
  if (lower.includes('major')) return Refrigerator;
  if (lower.includes('small')) return Microwave;
  if (lower.includes('health')) return HeartPulse;
  if (lower.includes('beauty')) return Sparkles;
  if (lower.includes('bag')) return ShoppingBag;
  if (lower.includes('eyewear') || lower.includes('glass')) return Glasses;
  if (lower.includes('service') || lower.includes('install')) return Wrench;
  if (lower.includes('store') || lower.includes('semua')) return Building2;
  return Shapes;
}

type GlassyMenuKey = 'dept' | 'compare_2526' | 'people' | 'smt_dept' | 'weekly' | 'tren' | 'periode' | 'download' | 'final_2026' | 'qna';
type GlassyDropdownKey = 'dept' | 'periode';

interface GlassyFilterNavbarProps {
  dept: string;
  periode: string;
  activeSection: 'store' | 'compare_2526' | 'people' | 'smt_dept' | 'weekly' | 'tren' | 'download' | 'final_2026' | 'qna';
  departments: DepartmentOption[];
  periods: PeriodOption[];
  onChangeDept: (dept: string) => void;
  onChangePeriode: (periode: string) => void;
  onSelectCompare2526: () => void;
  onSelectPeople: () => void;
  onSelectSmtDept: () => void;
  onSelectWeekly: () => void;
  onSelectTren: () => void;
  onSelectDownload: () => void;
  onSelectFinal2026: () => void;
  onSelectQna: () => void;
}

export function GlassyFilterNavbar({
  dept,
  periode,
  activeSection,
  departments,
  periods,
  onChangeDept,
  onChangePeriode,
  onSelectCompare2526,
  onSelectPeople,
  onSelectSmtDept,
  onSelectWeekly,
  onSelectTren,
  onSelectDownload,
  onSelectFinal2026,
  onSelectQna,
}: GlassyFilterNavbarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [hoveredKey, setHoveredKey] = useState<GlassyMenuKey | null>(null);
  const [openMenu, setOpenMenu] = useState<GlassyDropdownKey | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  const updateNavScrollState = () => {
    const el = navRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  };

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    updateNavScrollState();
    const ro = new ResizeObserver(() => updateNavScrollState());
    ro.observe(el);
    window.addEventListener('resize', updateNavScrollState);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateNavScrollState);
    };
  }, [openMenu, activeSection]);

  const scrollNavBy = (dir: 'left' | 'right') => {
    const el = navRef.current;
    if (!el) return;
    const step = Math.max(180, Math.round(el.clientWidth * 0.55));
    el.scrollBy({
      left: dir === 'left' ? -step : step,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setHoveredKey(null);
      }
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setHoveredKey(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  const orderedDepartments = (() => {
    const storeOpt = departments.find((d) => d.code === 'ALL');
    const bottomCodes = ['AJ', 'AL'];
    const regularOpts = departments.filter(
      (d) => d.code !== 'ALL' && !bottomCodes.includes(d.code)
    );
    const bottomOpts = bottomCodes
      .map((code) => departments.find((d) => d.code === code))
      .filter((d): d is DepartmentOption => Boolean(d));
    return [...(storeOpt ? [storeOpt] : []), ...regularOpts, ...bottomOpts];
  })();

  const currentDeptObj = orderedDepartments.find((d) => d.code === dept);
  const shortDeptLabel =
    dept === 'ALL'
      ? 'Store'
      : currentDeptObj?.code || dept;

  const currentPeriodObj = periods.find((p) => p.value === periode);
  const shortPeriodLabel = periode === 'YTD' ? 'YTD' : currentPeriodObj?.label || periode;

  const isExpanded = openMenu !== null;
  const activeIndicatorKey: GlassyMenuKey | null =
    hoveredKey ??
    openMenu ??
    (activeSection === 'compare_2526'
      ? 'compare_2526'
      : activeSection === 'people'
        ? 'people'
        : activeSection === 'smt_dept'
          ? 'smt_dept'
          : activeSection === 'weekly'
            ? 'weekly'
            : activeSection === 'tren'
              ? 'tren'
              : activeSection === 'download'
                ? 'download'
                : activeSection === 'final_2026'
                  ? 'final_2026'
                  : activeSection === 'qna'
                    ? 'qna'
                    : null);

  const handleItemPointerEnter = (key: GlassyMenuKey, pointerType: string) => {
    if (pointerType === 'mouse') {
      setHoveredKey(key);
    }
  };

  const handleDropdownClick = (key: GlassyDropdownKey) => {
    setHoveredKey(null);
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const handleCompare2526Click = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectCompare2526();
  };

  const handlePeopleClick = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectPeople();
  };

  const handleSmtDeptClick = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectSmtDept();
  };

  const handleWeeklyClick = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectWeekly();
  };

  const handleTrenClick = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectTren();
  };

  const handleDownloadClick = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectDownload();
  };

  const handleFinal2026Click = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectFinal2026();
  };

  const handleQnaClick = () => {
    setHoveredKey(null);
    setOpenMenu(null);
    onSelectQna();
  };

  return (
    <div className="sticky top-3 z-30 flex justify-center pointer-events-none">
      <div
        ref={containerRef}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') {
            setHoveredKey(null);
          }
        }}
        className={`pointer-events-none w-full flex justify-center transition-all duration-200 ${
          isExpanded ? 'max-w-[1080px]' : 'max-w-[min(calc(100vw-2rem),860px)]'
        }`}
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: -12, scale: 0.97 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            width: '100%',
            borderRadius: isExpanded ? 24 : 28,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : {
                  opacity: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                  y: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                  width: { type: 'spring', stiffness: 300, damping: 30, mass: 0.85 },
                  borderRadius: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
                }
          }
          className="pointer-events-auto relative overflow-hidden backdrop-blur-xl backdrop-saturate-150 bg-white/30 border border-white/40 border-t-white/70 border-l-white/60 shadow-2xl liquid-glass-pill"
        >
          {/* Specular Top Reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-12 liquid-glass-sheen"
          />

          {/* Main Floating Pill Row with < and > Horizontal Scroll Controls */}
          <LayoutGroup id="glassy-dashboard-nav">
            <div className="relative z-10 flex items-center gap-1 px-1.5 sm:px-2 py-1.5 w-full">
              <button
                type="button"
                onClick={() => scrollNavBy('left')}
                disabled={!canScrollLeft}
                aria-label="Geser menu ke kiri"
                className={`h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full inline-flex items-center justify-center border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  canScrollLeft
                    ? 'bg-white/60 hover:bg-white/85 border-white/75 text-stone-900 shadow-xs cursor-pointer'
                    : 'bg-white/20 border-white/30 text-stone-500/50 cursor-default'
                }`}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.3} />
              </button>

              <nav
                ref={navRef}
                onScroll={updateNavScrollState}
                aria-label="Navigasi filter dashboard"
                className="flex-1 min-w-0 flex items-center justify-start gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar scroll-smooth"
              >
              {/* 1. Departemen (ikon rumah) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('dept', e.pointerType)}
                onClick={() => handleDropdownClick('dept')}
                aria-expanded={openMenu === 'dept'}
                aria-haspopup="listbox"
                className={`relative px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  openMenu === 'dept' || hoveredKey === 'dept'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'dept' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <Home
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    openMenu === 'dept' ? 'text-amber-700' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">Departemen</span>
                <span
                  aria-hidden="true"
                  className="relative z-10 hidden md:inline text-stone-500 font-normal"
                >
                  ·
                </span>
                <span className="relative z-10 hidden md:inline text-xs font-medium text-stone-700">
                  {shortDeptLabel}
                </span>
              </button>

              {/* 2. 2025 vs 2026 (setelah Departemen) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('compare_2526', e.pointerType)}
                onClick={handleCompare2526Click}
                aria-pressed={activeSection === 'compare_2526'}
                className={`relative px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'compare_2526' || hoveredKey === 'compare_2526'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'compare_2526' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <ArrowLeftRight
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'compare_2526' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">2025 vs 2026</span>
              </button>

              {/* 3. People */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('people', e.pointerType)}
                onClick={handlePeopleClick}
                aria-pressed={activeSection === 'people'}
                className={`relative px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'people' || hoveredKey === 'people'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'people' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <Users
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'people' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">People</span>
              </button>

              {/* 3. Pencapaian SMT (Breakdown Target Dept -> SMT) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('smt_dept', e.pointerType)}
                onClick={handleSmtDeptClick}
                aria-pressed={activeSection === 'smt_dept'}
                className={`relative px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'smt_dept' || hoveredKey === 'smt_dept'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'smt_dept' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <Target
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'smt_dept' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">Pencapaian SMT</span>
              </button>

              {/* 4. Weekly (Data Mingguan 08A + Kamus SMT + Cluster Basket Size) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('weekly', e.pointerType)}
                onClick={handleWeeklyClick}
                aria-pressed={activeSection === 'weekly'}
                className={`relative px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'weekly' || hoveredKey === 'weekly'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'weekly' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <CalendarCheck
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'weekly' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">Weekly</span>
              </button>

              {/* 5. Tren (Tren Desember 2025) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('tren', e.pointerType)}
                onClick={handleTrenClick}
                aria-pressed={activeSection === 'tren'}
                className={`relative px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'tren' || hoveredKey === 'tren'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'tren' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <TrendingUp
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'tren' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">Tren</span>
              </button>

              {/* 5. Periode (ikon grid/kotak + ikon panah bawah chevron-down) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('periode', e.pointerType)}
                onClick={() => handleDropdownClick('periode')}
                aria-expanded={openMenu === 'periode'}
                aria-haspopup="listbox"
                className={`relative px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  openMenu === 'periode' || hoveredKey === 'periode'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'periode' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <LayoutGrid
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    openMenu === 'periode' ? 'text-amber-700' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">Periode</span>
                <span
                  aria-hidden="true"
                  className="relative z-10 hidden sm:inline text-stone-500 font-normal"
                >
                  ·
                </span>
                <span className="relative z-10 hidden sm:inline text-xs font-medium text-stone-700">
                  {shortPeriodLabel}
                </span>
                <motion.span
                  aria-hidden="true"
                  animate={{ rotate: openMenu === 'periode' ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                  className="relative z-10 inline-flex items-center justify-center"
                >
                  <ChevronDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-stone-700" strokeWidth={2.2} />
                </motion.span>
              </button>

              {/* 4. Download (setelah Periode) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('download', e.pointerType)}
                onClick={handleDownloadClick}
                aria-pressed={activeSection === 'download'}
                className={`relative px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'download' || hoveredKey === 'download'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'download' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <Download
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'download' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">Download</span>
              </button>

              {/* Final 2026 (Pareto 70/30: 2025 vs 2026) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('final_2026', e.pointerType)}
                onClick={handleFinal2026Click}
                aria-pressed={activeSection === 'final_2026'}
                className={`relative px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'final_2026' || hoveredKey === 'final_2026'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'final_2026' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <Trophy
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'final_2026' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">Final 2026</span>
              </button>

              {/* QNA (Tanya Data Dashboard) */}
              <button
                type="button"
                onPointerEnter={(e) => handleItemPointerEnter('qna', e.pointerType)}
                onClick={handleQnaClick}
                aria-pressed={activeSection === 'qna'}
                className={`relative px-2.5 sm:px-5 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 sm:gap-2 text-[12px] sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  activeSection === 'qna' || hoveredKey === 'qna'
                    ? 'text-stone-950'
                    : 'text-stone-900/90 hover:text-stone-950'
                }`}
              >
                {activeIndicatorKey === 'qna' && (
                  <motion.span
                    layoutId="glassy-nav-pill-indicator"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: 'spring', stiffness: 430, damping: 32, mass: 0.72 }
                    }
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-white/50 border border-white/65 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.92),0_4px_14px_rgba(28,20,12,0.1)]"
                  />
                )}
                <MessageCircleQuestion
                  className={`relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-colors ${
                    activeSection === 'qna' ? 'text-[#1E4B6B]' : 'text-stone-800'
                  }`}
                  strokeWidth={2}
                />
                <span className="relative z-10">QNA</span>
              </button>
              </nav>

              <button
                type="button"
                onClick={() => scrollNavBy('right')}
                disabled={!canScrollRight}
                aria-label="Geser menu ke kanan"
                className={`h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-full inline-flex items-center justify-center border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${
                  canScrollRight
                    ? 'bg-white/60 hover:bg-white/85 border-white/75 text-stone-900 shadow-xs cursor-pointer'
                    : 'bg-white/20 border-white/30 text-stone-500/50 cursor-default'
                }`}
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.3} />
              </button>
            </div>
          </LayoutGroup>

          {/* Expandable Glassmorphic Menu Panel */}
          <AnimatePresence initial={false}>
            {openMenu && (
              <motion.div
                key={`panel-${openMenu}`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0.01 }
                    : {
                        height: { type: 'spring', stiffness: 320, damping: 32, mass: 0.85 },
                        opacity: { duration: 0.18, ease: 'easeOut' },
                      }
                }
                className="relative z-10 overflow-hidden"
              >
                <div className="mx-5 h-px bg-gradient-to-r from-transparent via-white/55 to-transparent" />

                {/* Panel: Departemen */}
                {openMenu === 'dept' && (
                  <div className="p-4 sm:p-5">
                    <div
                      role="listbox"
                      aria-label="Daftar Departemen"
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[290px] overflow-y-auto custom-scrollbar pr-0.5"
                    >
                      {orderedDepartments.map((d) => {
                        const isSelected = d.code === dept;
                        const isStore = d.code === 'ALL';
                        const DeptIcon = getDepartmentIcon(d.code, d.name);
                        const displayLabel = isStore ? 'Store' : d.label;
                        return (
                          <button
                            key={d.code}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onChangeDept(d.code);
                              setOpenMenu(null);
                            }}
                            className={`group flex items-center gap-3 p-2.5 rounded-2xl text-left border transition-all duration-200 cursor-pointer ${
                              isSelected
                                ? 'bg-white/55 border-amber-400/70 shadow-[0_6px_16px_-6px_rgba(245,158,11,0.35)]'
                                : 'bg-white/15 border-transparent hover:bg-white/40 hover:border-white/55'
                            }`}
                          >
                            <span
                              className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center border transition-all duration-200 ${
                                isStore
                                  ? isSelected
                                    ? 'bg-white/85 border-amber-400/75 shadow-[0_6px_16px_-4px_rgba(245,158,11,0.45)]'
                                    : 'bg-white/75 border-white/75 group-hover:bg-white/90 group-hover:border-amber-400/75'
                                  : isSelected
                                    ? 'bg-amber-400/35 border-amber-400/75 text-amber-900 shadow-[0_6px_16px_-4px_rgba(245,158,11,0.45)]'
                                    : 'bg-white/45 border-white/60 text-stone-800 group-hover:bg-amber-400/35 group-hover:border-amber-400/75 group-hover:text-amber-900'
                              }`}
                            >
                              {isStore ? (
                                <img
                                  src="/assets/aistudio/image_8ced2d4a.png"
                                  alt="Store"
                                  className="h-5 w-5 object-contain"
                                />
                              ) : (
                                <DeptIcon className="h-4 w-4" strokeWidth={1.9} />
                              )}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[13px] font-semibold text-stone-950 truncate">
                                {displayLabel}
                              </span>
                              <span className="block text-[11px] text-stone-700/90 tabular-nums truncate">
                                {d.areaSqm > 0
                                  ? `Luas ${d.areaSqm.toLocaleString('id-ID', { maximumFractionDigits: 2 })} m²`
                                  : d.category || 'Departemen'}
                              </span>
                            </span>
                            {isSelected && (
                              <Check className="h-4 w-4 text-amber-800 shrink-0" strokeWidth={2.4} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Panel: Periode */}
                {openMenu === 'periode' && (
                  <div className="p-4 sm:p-5">
                    <div
                      role="listbox"
                      aria-label="Daftar Periode"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                    >
                      {periods.map((p) => {
                        const isSelected = p.value === periode;
                        const isYtd = p.value === 'YTD';
                        const PeriodIcon = isYtd ? LayoutGrid : Calendar;
                        const displayLabel = isYtd ? 'YTD' : p.label;
                        return (
                          <button
                            key={p.value}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              onChangePeriode(p.value);
                              setOpenMenu(null);
                            }}
                            className={`group flex items-center gap-2.5 p-2.5 rounded-2xl text-left border transition-all duration-200 cursor-pointer ${
                              isSelected
                                ? 'bg-white/55 border-amber-400/70 shadow-[0_6px_16px_-6px_rgba(245,158,11,0.35)]'
                                : 'bg-white/15 border-transparent hover:bg-white/40 hover:border-white/55'
                            }`}
                          >
                            <span
                              className={`h-8 w-8 shrink-0 rounded-xl flex items-center justify-center border transition-all duration-200 ${
                                isSelected
                                  ? 'bg-amber-400/35 border-amber-400/75 text-amber-900'
                                  : 'bg-white/45 border-white/60 text-stone-800 group-hover:bg-amber-400/35 group-hover:border-amber-400/75 group-hover:text-amber-900'
                              }`}
                            >
                              <PeriodIcon className="h-3.5 w-3.5" strokeWidth={2} />
                            </span>
                            <span className="min-w-0 flex-1 text-[13px] font-semibold text-stone-950 truncate">
                              {displayLabel}
                            </span>
                            {isSelected && (
                              <Check className="h-3.5 w-3.5 text-amber-800 shrink-0" strokeWidth={2.5} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
