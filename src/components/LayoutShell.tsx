import React, { useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarClock,
  ChevronRight,
  Clock,
  FlaskConical,
  GitCompareArrows,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  ShieldCheck,
  Siren,
  UserCog,
  X,
} from 'lucide-react';
import { R9_LOGO_DATA_URI } from '../assets/r9Logo';
import { MultiLevelSelect } from './MultiLevelSelect';
import { MultiProvinceSelect } from './MultiProvinceSelect';
import { OtherSettingsControl } from './OtherSettingsControl';
import { SearchableHospitalSelect } from './SearchableHospitalSelect';
import { UserProfileModal } from './UserProfileModal';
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
        id: 'nav-benchmark',
        path: '/benchmark',
        label: 'เปรียบเทียบโรงพยาบาล',
        icon: GitCompareArrows,
        routeCheck: '/benchmark',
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
        id: 'nav-critical-lab',
        path: '/cross-lab/critical-values',
        label: 'รายงานค่าวิกฤต & เภสัชกรรม',
        icon: Siren,
        routeCheck: '/cross-lab/critical-values',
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
      {
        id: 'nav-users',
        path: '/settings/users',
        label: 'จัดการผู้ใช้งานและสิทธิ์',
        icon: UserCog,
        routeCheck: '/settings/users',
      },
    ],
  },
];

const PAGE_HEADER_META: Record<string, { group: string; title: string }> = {
  '/dashboard': {
    group: 'ภาพรวมและบริการ',
    title: 'แดชบอร์ดผู้บริหาร — ติดตามบริการและคิวเรียลไทม์ (89 รพ. เขตสุขภาพที่ 9)',
  },
  '/benchmark': {
    group: 'ภาพรวมและบริการ',
    title: 'เปรียบเทียบประสิทธิภาพโรงพยาบาล (Benchmarking • 89 แห่ง)',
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
  '/cross-lab/critical-values': {
    group: 'เชื่อมโยงข้อมูลและ PDPA',
    title: 'รายงานค่าวิกฤตและเภสัชกรรม (SOP-LAB-PHARM-001)',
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
  '/settings/users': {
    group: 'ตั้งค่าระบบ',
    title: 'จัดการผู้ใช้งานและสิทธิ์การเข้าถึง',
  },
};

const HEADER_FILTER_CONFIG: Record<
  string,
  { province: boolean; level: boolean; hospital: boolean; timeframe: boolean }
> = {
  '/dashboard': { province: true, level: true, hospital: true, timeframe: true },
  '/benchmark': { province: false, level: false, hospital: false, timeframe: false },
  '/history': { province: false, level: false, hospital: true, timeframe: false },
  '/cross-lab/search': { province: false, level: false, hospital: false, timeframe: false },
  '/cross-lab/viewer': { province: false, level: false, hospital: false, timeframe: false },
  '/cross-lab/critical-values': { province: false, level: false, hospital: false, timeframe: false },
  '/cross-lab/audit-log': { province: false, level: false, hospital: false, timeframe: false },
  '/settings/quota': { province: false, level: false, hospital: true, timeframe: false },
  '/settings/sla': { province: false, level: false, hospital: true, timeframe: false },
  '/settings/users': { province: false, level: false, hospital: false, timeframe: false },
};

export function LayoutShell() {
  const {
    user,
    role,
    setRole,
    logout,
    canAccessRoute,
    hospitals,
    selectedHospitalIds,
    setSelectedHospitalIds,
    setSelectedHospitalId,
    provinceFilter,
    setProvinceFilter,
    levelFilter,
    setLevelFilter,
    timeframeFilter,
    setTimeframeFilter,
    selectedDate,
    setSelectedDate,
    criticalLogs,
    themeColor,
  } = usePortal();

  const pendingCriticalCount = criticalLogs.filter((c) => c.status !== 'readback_confirmed').length;

  const individualHospitals = hospitals.filter((h) => h.id !== 'hosp-all');

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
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
    <div
      className="flex h-full flex-col bg-[#003B73] text-white transition-colors duration-200"
      style={{ backgroundColor: themeColor }}
    >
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
                      `relative flex min-h-[38px] items-center rounded-lg py-2 text-[13px] font-medium transition-colors duration-150 ${
                        collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
                      } ${
                        isActive
                          ? 'bg-[#00856A] text-white shadow-sm ring-1 ring-white/15'
                          : 'text-sky-100 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon className={`shrink-0 ${collapsed ? 'h-5 w-5' : 'h-4 w-4'}`} />
                    {!collapsed && <span className="flex-1 truncate leading-snug">{item.label}</span>}
                    {item.id === 'nav-critical-lab' && pendingCriticalCount > 0 && (
                      <span
                        className={`tabular-nums inline-flex items-center justify-center rounded-full bg-[#EF4444] font-bold text-white ${
                          collapsed
                            ? 'absolute right-1.5 top-1 h-4 min-w-[16px] px-1 text-[9px]'
                            : 'px-1.5 py-0.5 text-[10px]'
                        }`}
                      >
                        {pendingCriticalCount}
                      </span>
                    )}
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
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              title={`${user.name} • ${user.position} (คลิกเพื่อดู/แก้ไขโปรไฟล์)`}
              aria-label="เปิดข้อมูลบัญชีผู้ใช้งาน"
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#00856A] text-xs font-bold text-white ring-2 ring-transparent transition hover:ring-emerald-300/70"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                user.avatarInitials
              )}
            </button>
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
          <div
            role="button"
            tabIndex={0}
            onClick={() => setProfileModalOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setProfileModalOpen(true);
              }
            }}
            title="คลิกเพื่อดูและแก้ไขข้อมูลบัญชีผู้ใช้งาน"
            className="group cursor-pointer rounded-xl border border-white/15 bg-[#002850]/80 p-3 transition hover:border-emerald-400/50 hover:bg-[#002f5e]"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#00856A] text-xs font-bold text-white ring-2 ring-transparent transition group-hover:ring-emerald-300/60">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  user.avatarInitials
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">{user.name}</p>
                <p className="truncate text-[11px] text-slate-300">{user.position}</p>
              </div>
              <Pencil className="h-3.5 w-3.5 shrink-0 text-sky-300/70 opacity-0 transition group-hover:opacity-100" />
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-2">
              <select
                id="account-role-switcher"
                value={role}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  e.stopPropagation();
                  handleRoleChange(e.target.value as UserRole);
                }}
                aria-label="สลับบทบาทผู้ใช้งาน (Role Switcher)"
                title="สลับบทบาทผู้ใช้งาน"
                className="max-w-[148px] cursor-pointer truncate rounded-full border border-emerald-400/40 bg-[#00856A]/25 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-100 outline-none transition hover:bg-[#00856A]/40 [&>option]:bg-[#002850] [&>option]:text-white"
              >
                <option value="executive">ผู้บริหาร (Executive)</option>
                <option value="opd_staff">หัวหน้าแผนก (OPD Staff)</option>
                <option value="physician">แพทย์ (Physician)</option>
                <option value="nurse_pharmacist">พยาบาล / เภสัชกร</option>
                <option value="it_admin">ผู้ดูแลระบบ / DPO</option>
              </select>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLogout();
                }}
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

            {/* Right Filter Controls (contextual per active menu) */}
            {(() => {
              const fc = HEADER_FILTER_CONFIG[location.pathname] ?? HEADER_FILTER_CONFIG['/dashboard'];
              return (
                <div className="flex flex-wrap items-center gap-2">
                  {fc.province && (
                    <MultiProvinceSelect
                      selected={provinceFilter}
                      onChange={(next) => {
                        setProvinceFilter(next);
                        setSelectedHospitalId('hosp-all');
                      }}
                    />
                  )}

                  {fc.level && (
                    <MultiLevelSelect
                      selected={levelFilter}
                      onChange={(next) => {
                        setLevelFilter(next);
                        setSelectedHospitalId('hosp-all');
                      }}
                    />
                  )}

                  {fc.hospital && (
                    <SearchableHospitalSelect
                      hospitals={
                        levelFilter.length === 0
                          ? individualHospitals
                          : individualHospitals.filter((h) =>
                              levelFilter.some((lvl) => h.level.includes(lvl)),
                            )
                      }
                      provinceFilter={provinceFilter}
                      selectedIds={selectedHospitalIds}
                      onChange={setSelectedHospitalIds}
                    />
                  )}

                  {fc.timeframe && (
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
                  )}

                  {/* Other Settings Drawer Button */}
                  <OtherSettingsControl />
                </div>
              );
            })()}
          </div>
        </header>

        {/* Page Body */}
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-5">
          <Outlet />
        </main>
      </div>

      <UserProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}
