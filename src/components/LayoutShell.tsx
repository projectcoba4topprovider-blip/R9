import React, { useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarClock,
  ChevronRight,
  Clock,
  FlaskConical,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import { R9_LOGO_DATA_URI } from '../assets/r9Logo';
import { usePortal } from '../context/PortalContext';
import { ROLE_META } from '../data/mockData';
import type { UserRole } from '../types/portal';

interface NavItem {
  id: string;
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  routeCheck: string;
}

interface NavGroup {
  id: string;
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'group-overview',
    title: 'ภาพรวมและบริการ',
    items: [
      {
        id: 'nav-dashboard',
        path: '/dashboard',
        label: 'แดชบอร์ดผู้บริหาร',
        icon: LayoutDashboard,
        routeCheck: '/dashboard',
      },
      {
        id: 'nav-history',
        path: '/history',
        label: 'ประวัติคิวและบริการ',
        icon: History,
        routeCheck: '/history',
      },
    ],
  },
  {
    id: 'group-interop',
    title: 'เชื่อมโยงข้อมูลและ PDPA',
    items: [
      {
        id: 'nav-cross-lab',
        path: '/cross-lab/search',
        label: 'ผล Lab ข้ามโรงพยาบาล',
        icon: FlaskConical,
        routeCheck: '/cross-lab/search',
      },
      {
        id: 'nav-audit',
        path: '/cross-lab/audit-log',
        label: 'ประวัติการเข้าถึงข้อมูล',
        icon: ShieldCheck,
        routeCheck: '/cross-lab/audit-log',
      },
    ],
  },
  {
    id: 'group-settings',
    title: 'ตั้งค่าระบบ',
    items: [
      {
        id: 'nav-quota',
        path: '/settings/quota',
        label: 'ตารางแพทย์และโควตา',
        icon: CalendarClock,
        routeCheck: '/settings/quota',
      },
      {
        id: 'nav-sla',
        path: '/settings/sla',
        label: 'ตั้งค่าเกณฑ์ SLA',
        icon: Clock,
        routeCheck: '/settings/sla',
      },
    ],
  },
];

const TIMEFRAME_LABELS: Record<string, string> = {
  today: 'วันนี้ (เรียลไทม์)',
  yesterday: 'เมื่อวาน',
  '7d': 'ย้อนหลัง 7 วัน',
  '30d': 'ย้อนหลัง 30 วัน',
  month: 'เดือนนี้',
  custom: 'กำหนดวันที่เอง',
};

const PAGE_HEADER_META: Record<string, { group: string; title: string }> = {
  '/dashboard': {
    group: 'ภาพรวมและบริการ',
    title: 'แดชบอร์ดผู้บริหาร — ติดตามบริการและคิวเรียลไทม์ (89 รพ. เขตสุขภาพที่ 9)',
  },
  '/history': {
    group: 'ภาพรวมและบริการ',
    title: 'ประวัติคิวและบริการ',
  },
  '/cross-lab/search': {
    group: 'เชื่อมโยงข้อมูลและ PDPA',
    title: 'ผล Lab ข้ามโรงพยาบาล',
  },
  '/cross-lab/viewer': {
    group: 'เชื่อมโยงข้อมูลและ PDPA',
    title: 'ผล Lab ข้ามโรงพยาบาล • รายละเอียดผลตรวจ',
  },
  '/cross-lab/audit-log': {
    group: 'เชื่อมโยงข้อมูลและ PDPA',
    title: 'ประวัติการเข้าถึงข้อมูล (PDPA Audit Log)',
  },
  '/settings/quota': {
    group: 'ตั้งค่าระบบ',
    title: 'ตารางแพทย์และโควตา',
  },
  '/settings/sla': {
    group: 'ตั้งค่าระบบ',
    title: 'ตั้งค่าเกณฑ์ SLA',
  },
};

export function LayoutShell() {
  const {
    user,
    role,
    setRole,
    logout,
    canAccessRoute,
    hospitals,
    selectedHospitalId,
    setSelectedHospitalId,
    provinceFilter,
    setProvinceFilter,
    levelFilter,
    setLevelFilter,
    timeframeFilter,
    setTimeframeFilter,
    selectedDate,
    setSelectedDate,
  } = usePortal();

  const individualHospitals = hospitals.filter((h) => h.id !== 'hosp-all');
  const hospitalsInSelectedProvince =
    provinceFilter === 'all'
      ? individualHospitals
      : individualHospitals.filter((h) => h.province === provinceFilter);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const visibleNavGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccessRoute(item.routeCheck)),
  })).filter((group) => group.items.length > 0);

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole);
    const allowed = ROLE_META[newRole].allowedRoutes;
    if (!allowed.includes(location.pathname)) {
      navigate(allowed[0]);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderSidebar = (collapsed: boolean) => (
    <div className="flex h-full flex-col bg-[#003B73] text-white">
      {/* Brand Header */}
      <div
        className={`flex border-b border-white/15 py-4 ${
          collapsed
            ? 'flex-col items-center gap-2.5 px-2'
            : 'items-start justify-between gap-2 px-4'
        }`}
      >
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2.5'}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 shadow-sm">
            <img
              src={R9_LOGO_DATA_URI}
              alt="R9 Health Connect Logo"
              className="h-full w-full object-contain"
            />
          </div>
          {!collapsed && (
            <div>
              <p className="text-sm font-bold tracking-tight text-white">R9 HEALTH CONNECT</p>
              <p className="mt-0.5 text-[11px] leading-tight text-slate-300">
                ระบบเชื่อมโยงข้อมูล เขตสุขภาพที่ 9 • 89 รพ.
              </p>
            </div>
          )}
        </div>

        {/* Desktop Collapse/Expand Button */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          className="hidden shrink-0 rounded-md p-1.5 text-sky-200 transition-colors duration-150 hover:bg-white/10 hover:text-white lg:inline-flex"
          title={collapsed ? 'ขยายแถบเมนู (Expand)' : 'ย่อแถบเมนู (Collapse)'}
          aria-label={collapsed ? 'ขยายแถบเมนู' : 'ย่อแถบเมนู'}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-md p-1 text-sky-200 hover:bg-white/10 lg:hidden"
          aria-label="ปิดเมนู"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav
        aria-label="เมนูหลัก"
        className={`flex-1 overflow-y-auto py-4 ${collapsed ? 'space-y-2 px-2' : 'space-y-5 px-3'}`}
      >
        {visibleNavGroups.map((group, groupIndex) => (
          <div key={group.id}>
            {!collapsed ? (
              <p className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-sky-200/75">
                {group.title}
              </p>
            ) : (
              groupIndex > 0 && <div className="mx-auto my-2 h-px w-8 bg-white/15" />
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.id}
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex min-h-[38px] items-center rounded-lg py-2 text-[13px] font-medium transition-colors duration-150 ${
                        collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
                      } ${
                        isActive
                          ? 'bg-[#00856A] text-white shadow-sm ring-1 ring-white/15'
                          : 'text-sky-100 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon className={`shrink-0 ${collapsed ? 'h-5 w-5' : 'h-4 w-4'}`} />
                    {!collapsed && <span className="truncate leading-snug">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom User Profile Card */}
      <div className={`border-t border-white/15 ${collapsed ? 'p-2' : 'p-3.5'}`}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <div
              title={`${user.name} • ${user.position}`}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#00856A] text-xs font-bold text-white"
            >
              {user.avatarInitials}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="ออกจากระบบ (Logout)"
              aria-label="ออกจากระบบ"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#002850]/80 text-sky-200 transition hover:bg-white/10 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-white/15 bg-[#002850]/80 p-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00856A] text-xs font-bold text-white">
                {user.avatarInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{user.name}</p>
                <p className="truncate text-[11px] text-slate-300">{user.position}</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="rounded-full border border-emerald-400/40 bg-[#00856A]/25 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200">
                {ROLE_META[role].shortLabel}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-sky-200 transition hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                ออก
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F8FAFC] text-slate-900">
      {/* Skip to Main Content (Keyboard Accessibility) */}
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-[#00856A] px-4 py-2 text-xs font-semibold text-white shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>

      {/* Fixed Left Sidebar (Collapsible w-64 <-> w-[76px] on lg+) */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:block ${
          sidebarCollapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {renderSidebar(sidebarCollapsed)}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw]">{renderSidebar(false)}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex min-w-0 flex-1 flex-col transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        {/* Top Header & Global Filter Controls */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition-colors duration-150 hover:bg-slate-50 lg:hidden"
                aria-label="เปิดเมนูนำทาง"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                {(() => {
                  const meta = PAGE_HEADER_META[location.pathname] ?? PAGE_HEADER_META['/dashboard'];
                  return (
                    <>
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-[#00856A]">
                        <span>{meta.group}</span>
                        <ChevronRight className="h-3 w-3" />
                      </div>
                      <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                        {meta.title}
                      </h1>
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Right Filter Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={provinceFilter}
                onChange={(e) => {
                  setProvinceFilter(e.target.value);
                  setSelectedHospitalId('hosp-all');
                }}
                aria-label="เลือกจังหวัด"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A]"
              >
                <option value="all">จังหวัด: ทั้งหมด (4 จังหวัด)</option>
                <option value="นครราชสีมา">นครราชสีมา (33 รพ.)</option>
                <option value="บุรีรัมย์">บุรีรัมย์ (23 รพ.)</option>
                <option value="สุรินทร์">สุรินทร์ (17 รพ.)</option>
                <option value="ชัยภูมิ">ชัยภูมิ (16 รพ.)</option>
              </select>

              {/* Hospital Level Filter */}
              <select
                value={levelFilter}
                onChange={(e) => {
                  setLevelFilter(e.target.value);
                  setSelectedHospitalId('hosp-all');
                }}
                aria-label="เลือกระดับโรงพยาบาล"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A]"
              >
                <option value="all">ระดับ รพ.: ทุกระดับ</option>
                <option value="รพศ.">โรงพยาบาลศูนย์ (รพศ.)</option>
                <option value="รพท.">โรงพยาบาลทั่วไป (รพท.)</option>
                <option value="รพช.">โรงพยาบาลชุมชน (รพช.)</option>
              </select>

              {/* Filter #2: Hospital Selector (filtered by selected Province) */}
              <select
                value={selectedHospitalId}
                onChange={(e) => setSelectedHospitalId(e.target.value)}
                aria-label="เลือกโรงพยาบาลในเขตหรือจังหวัดที่เลือก"
                className="max-w-[230px] truncate rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A] sm:max-w-[260px]"
              >
                <option value="hosp-all">
                  {provinceFilter === 'all'
                    ? `โรงพยาบาล: ทั้งหมด (${individualHospitals.length} แห่ง)`
                    : `ทุก รพ. ใน จ.${provinceFilter} (${hospitalsInSelectedProvince.length} แห่ง)`}
                </option>
                {provinceFilter === 'all'
                  ? (['นครราชสีมา', 'บุรีรัมย์', 'สุรินทร์', 'ชัยภูมิ'] as const).map((prov) => {
                      const list = individualHospitals.filter((h) => h.province === prov);
                      return (
                        <optgroup key={prov} label={`จ.${prov} (${list.length} แห่ง)`}>
                          {list.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.name}
                            </option>
                          ))}
                        </optgroup>
                      );
                    })
                  : hospitalsInSelectedProvince.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
              </select>

              {/* Filter #3: Timeframe & Custom Date Picker */}
              <div className="flex flex-wrap items-center gap-1.5">
                <select
                  value={timeframeFilter}
                  onChange={(e) => {
                    const value = e.target.value;
                    setTimeframeFilter(value);
                    if (value === 'custom') {
                      window.requestAnimationFrame(() => {
                        const el = dateInputRef.current;
                        if (!el) return;
                        el.focus();
                        try {
                          el.showPicker?.();
                        } catch {
                          // Fallback for browsers that restrict programmatic showPicker
                        }
                      });
                    }
                  }}
                  aria-label="เลือกช่วงเวลาหรือวันที่"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A]"
                >
                  <option value="today">วันนี้ (เรียลไทม์)</option>
                  <option value="yesterday">เมื่อวาน</option>
                  <option value="7d">ย้อนหลัง 7 วัน</option>
                  <option value="30d">ย้อนหลัง 30 วัน</option>
                  <option value="month">เดือนนี้</option>
                  <option value="custom">เลือกวันที่เอง...</option>
                </select>

                {timeframeFilter === 'custom' && (
                  <input
                    ref={dateInputRef}
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    onClick={(e) => {
                      try {
                        e.currentTarget.showPicker?.();
                      } catch {
                        // Ignore if already open or unsupported
                      }
                    }}
                    aria-label="เลือกวันที่ที่ต้องการดูข้อมูล"
                    className="tabular-nums rounded-lg border border-[#00856A] bg-emerald-50/40 px-2.5 py-1 text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-[#00856A]/20"
                  />
                )}
              </div>

              {/* Demo Role Switcher */}
              <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-sky-50/70 px-2.5 py-1.5">
                <Shield className="h-3.5 w-3.5 shrink-0 text-[#003B73]" />
                <select
                  id="demo-role-switcher"
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                  aria-label="Demo Role Switcher"
                  className="bg-transparent text-xs font-semibold text-[#003B73] outline-none"
                >
                  <option value="executive">ผู้บริหาร (Executive)</option>
                  <option value="opd_staff">หัวหน้าแผนก (OPD Staff)</option>
                  <option value="physician">แพทย์ (Physician)</option>
                  <option value="nurse_pharmacist">พยาบาล / เภสัชกร</option>
                  <option value="it_admin">ผู้ดูแลระบบ / DPO</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sub-header Live Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-4 py-1.5 text-[11px] sm:px-6">
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Activity className="h-3.5 w-3.5 text-[#003B73]" />
              เขตสุขภาพที่ 9 (นครชัยบุรินทร์) • ข้อมูลบูรณาการ HIS &amp; MOPH PHR
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 font-medium text-slate-700">
                ช่วงเวลา:{' '}
                {timeframeFilter === 'custom'
                  ? `วันที่ ${selectedDate}`
                  : (TIMEFRAME_LABELS[timeframeFilter] ?? 'วันนี้ (เรียลไทม์)')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                </span>
                89/89 รพ. Online (100%)
              </span>
              <span className="tabular-nums font-medium text-slate-500">
                อัปเดตล่าสุด: 17:30 น.
              </span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
