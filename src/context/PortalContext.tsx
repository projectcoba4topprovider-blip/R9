import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  DEMO_USERS,
  HOSPITALS,
  INITIAL_CLINIC_RULES,
  INITIAL_DOCTOR_SLOTS,
  INITIAL_HOSPITAL_CONFIG,
  INITIAL_SLA_CONFIGS,
  ROLE_META,
} from '../data/mockData';
import {
  CROSS_LAB_PATIENTS,
  INITIAL_PDPA_AUDIT_LOGS,
} from '../data/crossLabData';
import type {
  ClinicConfirmRule,
  CrossLabAccessGrant,
  CrossLabPatient,
  DoctorHourlySlot,
  Hospital,
  HospitalBaseConfig,
  PdpaAuditLogEntry,
  ServicePointSLA,
  UserProfile,
  UserRole,
} from '../types/portal';

export type SlaSeverity = 'normal' | 'warning' | 'critical';

interface ToastMessage {
  id: number;
  title: string;
  description?: string;
}

interface PortalContextValue {
  isAuthenticated: boolean;
  user: UserProfile;
  role: UserRole;
  setRole: (role: UserRole) => void;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  selectedHospitalId: string;
  setSelectedHospitalId: (id: string) => void;
  selectedHospital: Hospital;
  hospitals: Hospital[];
  provinceFilter: string;
  setProvinceFilter: (prov: string) => void;
  levelFilter: string;
  setLevelFilter: (lvl: string) => void;
  timeframeFilter: string;
  setTimeframeFilter: (tf: string) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  slaConfigs: ServicePointSLA[];
  setSlaConfigs: React.Dispatch<React.SetStateAction<ServicePointSLA[]>>;
  evaluateSlaSeverity: (item: ServicePointSLA) => SlaSeverity;
  hospitalConfig: HospitalBaseConfig;
  setHospitalConfig: React.Dispatch<React.SetStateAction<HospitalBaseConfig>>;
  doctorSlots: DoctorHourlySlot[];
  setDoctorSlots: React.Dispatch<React.SetStateAction<DoctorHourlySlot[]>>;
  clinicRules: ClinicConfirmRule[];
  setClinicRules: React.Dispatch<React.SetStateAction<ClinicConfirmRule[]>>;
  canAccessRoute: (path: string) => boolean;
  activeLabPatient: CrossLabPatient;
  activeLabGrant: CrossLabAccessGrant;
  sensitiveUnlocked: boolean;
  auditLogs: PdpaAuditLogEntry[];
  openCrossLabSession: (
    patient: CrossLabPatient,
    grantType: CrossLabAccessGrant,
    reason?: string,
  ) => void;
  unlockSensitiveLabs: (methodLabel: string) => void;
  toast: ToastMessage | null;
  showToast: (title: string, description?: string) => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRoleState] = useState<UserRole>('executive');
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('hosp-all');
  const [provinceFilter, setProvinceFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [timeframeFilter, setTimeframeFilter] = useState<string>('today');
  const [selectedDate, setSelectedDate] = useState<string>('2026-12-12');
  const [slaConfigs, setSlaConfigs] = useState<ServicePointSLA[]>(INITIAL_SLA_CONFIGS);
  const [hospitalConfig, setHospitalConfig] = useState<HospitalBaseConfig>(INITIAL_HOSPITAL_CONFIG);
  const [doctorSlots, setDoctorSlots] = useState<DoctorHourlySlot[]>(INITIAL_DOCTOR_SLOTS);
  const [clinicRules, setClinicRules] = useState<ClinicConfirmRule[]>(INITIAL_CLINIC_RULES);
  const [activeLabPatient, setActiveLabPatient] = useState<CrossLabPatient>(CROSS_LAB_PATIENTS[0]);
  const [activeLabGrant, setActiveLabGrant] = useState<CrossLabAccessGrant>('Active Visit');
  const [sensitiveUnlocked, setSensitiveUnlocked] = useState(false);
  const [auditLogs, setAuditLogs] = useState<PdpaAuditLogEntry[]>(INITIAL_PDPA_AUDIT_LOGS);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const selectedHospital = useMemo(
    () => HOSPITALS.find((h) => h.id === selectedHospitalId) ?? HOSPITALS[0],
    [selectedHospitalId],
  );

  const user = useMemo(() => DEMO_USERS[role], [role]);

  const showToast = (title: string, description?: string) => {
    const id = Date.now();
    setToast({ id, title, description });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  };

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    setSensitiveUnlocked(false);
    showToast(`สลับบทบาทเป็น ${ROLE_META[newRole].label}`, 'สิทธิ์การใช้งานและเมนูถูกอัปเดตแล้ว');
  };

  const loginAsRole = (targetRole: UserRole) => {
    setRoleState(targetRole);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const handleSelectHospital = (id: string) => {
    setSelectedHospitalId(id);
    const h = HOSPITALS.find((item) => item.id === id);
    if (h) {
      setHospitalConfig((prev) => ({
        ...prev,
        lat: h.coordinates.lat,
        lng: h.coordinates.lng,
      }));
    }
  };

  const evaluateSlaSeverity = (item: ServicePointSLA): SlaSeverity => {
    if (item.currentAvgWaitMinutes > item.criticalOverMinutes) {
      return 'critical';
    }
    if (
      item.currentAvgWaitMinutes > item.normalMaxMinutes ||
      item.currentWaitingQueues >= item.maxWaitingQueueAlert
    ) {
      return 'warning';
    }
    return 'normal';
  };

  const canAccessRoute = (path: string) => {
    return ROLE_META[role].allowedRoutes.includes(path);
  };

  const openCrossLabSession = (
    patient: CrossLabPatient,
    grantType: CrossLabAccessGrant,
    reason?: string,
  ) => {
    setActiveLabPatient(patient);
    setActiveLabGrant(grantType);
    setSensitiveUnlocked(false);

    const newLog: PdpaAuditLogEntry = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      dateTime: '10 ธ.ค. 2569 • ตอนนี้',
      accessorName: user.name,
      accessorRole: user.position,
      licenseNumber: user.licenseNumber ?? '—',
      patientCidMasked: patient.cidMasked,
      sourceHospital: `${patient.accessType === 'e_referral' ? 'รพ.พิมาย → ' : ''}${selectedHospital.name}`,
      accessType: grantType,
      reason:
        reason ??
        (grantType === 'Active Visit'
          ? 'เปิดดูผล Lab ข้าม รพ. ตาม Active Visit วันนี้'
          : 'เปิดดูผล Lab ข้าม รพ. ตามใบส่งตัว e-Referral'),
      isOwnPhysicianLog: role === 'physician',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const unlockSensitiveLabs = (methodLabel: string) => {
    setSensitiveUnlocked(true);
    const newLog: PdpaAuditLogEntry = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      dateTime: '10 ธ.ค. 2569 • ตอนนี้',
      accessorName: user.name,
      accessorRole: user.position,
      licenseNumber: user.licenseNumber ?? '—',
      patientCidMasked: activeLabPatient.cidMasked,
      sourceHospital: selectedHospital.name,
      accessType: 'Sensitive Unlock',
      reason: `ปลดล็อกข้อมูลอ่อนไหว (${methodLabel})`,
      isOwnPhysicianLog: role === 'physician',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    showToast('ปลดล็อกข้อมูล Sensitive Lab สำเร็จ', 'บันทึกประวัติการปลดล็อกลงใน PDPA Audit Log แล้ว');
  };

  return (
    <PortalContext.Provider
      value={{
        isAuthenticated,
        user,
        role,
        setRole,
        loginAsRole,
        logout,
        selectedHospitalId,
        setSelectedHospitalId: handleSelectHospital,
        selectedHospital,
        hospitals: HOSPITALS,
        provinceFilter,
        setProvinceFilter,
        levelFilter,
        setLevelFilter,
        timeframeFilter,
        setTimeframeFilter,
        selectedDate,
        setSelectedDate,
        slaConfigs,
        setSlaConfigs,
        evaluateSlaSeverity,
        hospitalConfig,
        setHospitalConfig,
        doctorSlots,
        setDoctorSlots,
        clinicRules,
        setClinicRules,
        canAccessRoute,
        activeLabPatient,
        activeLabGrant,
        sensitiveUnlocked,
        auditLogs,
        openCrossLabSession,
        unlockSensitiveLabs,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-lg border border-emerald-200 bg-white px-4 py-3 shadow-lg"
        >
          <div className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#10B981]" />
          <div>
            <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
            {toast.description && <p className="mt-0.5 text-xs text-slate-600">{toast.description}</p>}
          </div>
        </div>
      )}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) {
    throw new Error('usePortal must be used within PortalProvider');
  }
  return ctx;
}
