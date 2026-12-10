import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  ChevronDown,
  Clock,
  FlaskConical,
  History,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { ROLE_META } from '../data/mockData';
import type { UserRole } from '../types/portal';

interface NavItem {
  path: string;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    path: '/dashboard',
    label: 'ติดตามคิวเรียลไทม์',
    sublabel: 'Service & Queue Monitor',
    icon: Activity,
  },
  {
    path: '/history',
    label: 'ประวัติรับบริการ',
    sublabel: 'Patient & Queue History',
    icon: History,
  },
  {
    path: '/cross-lab/search',
    label: 'ผล Lab ข้าม รพ.',
    sublabel: 'Cross-Hospital Lab',
    icon: FlaskConical,
  },
  {
    path: '/cross-lab/audit-log',
    label: 'ประวัติการเข้าถึงข้อมูล',
    sublabel: 'PDPA Audit Log',
    icon: ShieldCheck,
  },
  {
    path: '/settings/quota',
    label: 'ตั้งค่าสล็อตและโควตา',
    sublabel: 'Slots & Doctor Quota',
    icon: SlidersHorizontal,
  },
  {
    path: '/settings/sla',
    label: 'ตั้งค่าเกณฑ์ SLA',
    sublabel: 'SLA Threshold Config',
    icon: Clock,
  },
];

export function LayoutShell() {
  const {
    user,
    role,
    setRole,
    logout,
    hospitals,
    selectedHospitalId,
    setSelectedHospitalId,
    selectedHospital,
    canAccessRoute,
  } = usePortal();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const visibleNavItems = NAV_ITEMS.filter((item) => canAccessRoute(item.path));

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
        className={`flex items-center border-b border-white/15 py-4 ${
          collapsed ? 'flex-col gap-2.5 px-2' : 'justify-between px-5'
        }`}
      >
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3 min-w-0'}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#00856A] font-bold tracking-tight text-white shadow-sm">
            R9
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight tracking-tight text-white">
                R9 Health Connect
              </p>
              <p className="mt-0.5 truncate text-[11px] text-sky-200/90">
                เขตสุขภาพที่ 9 • 89 รพ.รัฐ
              </p>
            </div>
          )}
        </div>

        {/* Desktop Collapse/Expand Button */}
        <button
          type="button"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          className="hidden rounded-md p-1.5 text-sky-200 transition hover:bg-white/10 hover:text-white lg:inline-flex"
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

      {/* Hospital Selector */}
      {collapsed ? (
        <div className="border-b border-white/15 px-2 py-3">
          <button
            type="button"
            onClick={() => setSidebarCollapsed(false)}
            title={`หน่วยบริการ: ${selectedHospital.name} (คลิกเพื่อขยายและเปลี่ยนโรงพยาบาล)`}
            className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-[#002850] text-sky-100 transition hover:border-[#00856A] hover:text-white"
          >
            <Building2 className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="border-b border-white/15 px-4 py-4">
          <label
            htmlFor="hospital-selector"
            className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-sky-200/80"
          >
            <Building2 className="h-3.5 w-3.5" />
            หน่วยบริการที่เลือก
          </label>
          <div className="relative">
            <select
              id="hospital-selector"
              value={selectedHospitalId}
              onChange={(e) => setSelectedHospitalId(e.target.value)}
              className="w-full appearance-none rounded-lg border border-white/20 bg-[#002850] py-2 pl-3 pr-8 text-sm font-medium text-white outline-none transition focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/40"
            >
              {hospitals
                .filter((h) => h.id === 'hosp-all')
                .map((h) => (
                  <option key={h.id} value={h.id} className="bg-[#002850] text-white">
                    {h.name}
                  </option>
                ))}
              {(['นครราชสีมา', 'ชัยภูมิ', 'บุรีรัมย์', 'สุรินทร์'] as const).map((province) => {
                const list = hospitals.filter((h) => h.id !== 'hosp-all' && h.province === province);
                return (
                  <optgroup
                    key={province}
                    label={`จ.${province} (${list.length} แห่ง)`}
                    className="bg-[#001E3C] text-sky-200"
                  >
                    {list.map((h) => (
                      <option key={h.id} value={h.id} className="bg-[#002850] text-white">
                        {h.name}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-200" />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-sky-200/80">
            <span>รหัสหน่วยบริการ: {selectedHospital.code}</span>
            <span>
              {selectedHospital.id === 'hosp-all'
                ? selectedHospital.province
                : `จ.${selectedHospital.province}`}
            </span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className={`flex-1 space-y-1 py-4 ${collapsed ? 'px-2' : 'px-3'}`}>
        {!collapsed && (
          <p className="mb-2 px-2 text-[11px] font-medium uppercase tracking-wider text-sky-200/70">
            เมนูบริหารจัดการ
          </p>
        )}
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center rounded-lg text-sm transition ${
                  collapsed ? 'justify-center px-2 py-2.5' : 'items-start gap-3 px-3 py-2.5'
                } ${
                  isActive
                    ? 'bg-[#00856A] text-white shadow-sm'
                    : 'text-sky-100 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className={`shrink-0 ${collapsed ? 'h-5 w-5' : 'mt-0.5 h-4 w-4'}`} />
              {!collapsed && (
                <div className="min-w-0">
                  <p className="truncate font-medium leading-snug">{item.label}</p>
                  <p className="truncate text-[11px] opacity-75">{item.sublabel}</p>
                </div>
              )}
            </NavLink>
          );
        })}

        {!collapsed && !canAccessRoute('/settings/sla') && (
          <div className="mt-4 rounded-lg border border-white/10 bg-[#002850]/60 px-3 py-2.5 text-xs text-sky-200/80">
            <p className="font-medium text-sky-100">จำกัดสิทธิ์ตามบทบาท</p>
            <p className="mt-0.5 leading-relaxed">
              เมนูตั้งค่าเกณฑ์ SLA สงวนสิทธิ์เฉพาะผู้บริหารและผู้ดูแลระบบ
            </p>
          </div>
        )}
      </nav>

      {/* Footer Logout */}
      <div className={`border-t border-white/15 ${collapsed ? 'p-2' : 'p-4'}`}>
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'ออกจากระบบ (Logout)' : undefined}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-sky-100 transition hover:bg-white/15 hover:text-white"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>ออกจากระบบ (Logout)</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#F8FAFC] text-slate-900">
      {/* Desktop Sidebar (Collapsible) */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[232px]'
        }`}
      >
        {renderSidebar(sidebarCollapsed)}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw]">{renderSidebar(false)}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E2E8F0] bg-white px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="shrink-0 rounded-lg border border-[#E2E8F0] p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="เปิดเมนูนำทาง"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-xs font-semibold uppercase tracking-wider text-[#003B73]">
                  {selectedHospital.name}
                </span>
                {selectedHospital.id !== 'hosp-all' && (
                  <span className="hidden shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 md:inline-block">
                    {selectedHospital.level}
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-slate-500 sm:text-xs">
                ระบบบริหารจัดการคิวและนัดหมายกลาง เขตสุขภาพที่ 9 (MOPH R9)
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-3">
            {/* Demo Role Switcher */}
            <div className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-slate-50 px-2 py-1.5 sm:gap-2 sm:px-2.5">
              <Shield className="h-3.5 w-3.5 shrink-0 text-[#003B73]" />
              <label
                htmlFor="demo-role-switcher"
                className="hidden text-xs font-medium text-slate-600 sm:inline"
              >
                Demo Role:
              </label>
              <select
                id="demo-role-switcher"
                value={role}
                onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                className="max-w-[140px] truncate bg-transparent text-xs font-semibold text-[#003B73] outline-none sm:max-w-none"
              >
                <option value="executive">ผู้บริหาร (Executive)</option>
                <option value="opd_staff">หัวหน้าแผนก (OPD Staff)</option>
                <option value="physician">แพทย์ (Physician)</option>
                <option value="nurse_pharmacist">พยาบาล / เภสัชกร</option>
                <option value="it_admin">ผู้ดูแลระบบ / DPO</option>
              </select>
            </div>

            {/* Logged-in User Info */}
            <div className="flex items-center gap-2.5 border-l border-[#E2E8F0] pl-2.5 sm:pl-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#003B73] text-xs font-semibold text-white sm:h-9 sm:w-9">
                {user.avatarInitials}
              </div>
              <div className="hidden text-left sm:block">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${ROLE_META[role].badgeClass}`}
                  >
                    {ROLE_META[role].shortLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">{user.position}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="min-w-0 flex-1 p-3 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
