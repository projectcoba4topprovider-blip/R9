import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  DEMO_USERS,
  HOSPITALS,
  INITIAL_CLINIC_RULES,
  INITIAL_DOCTOR_SLOTS,
  INITIAL_HOSPITAL_CONFIG,
  INITIAL_MANAGED_USERS,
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
  ManagedStaffUser,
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
  updateCurrentUserProfile: (
    patch: Partial<
      Pick<
        UserProfile,
        'name' | 'position' | 'department' | 'licenseNumber' | 'email' | 'phone' | 'avatarUrl' | 'avatarInitials'
      >
    >,
  ) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  loginAsRole: (role: UserRole) => void;
  logout: () => void;
  selectedHospitalId: string;
  setSelectedHospitalId: (id: string) => void;
  selectedHospitalIds: string[];
  setSelectedHospitalIds: (ids: string[]) => void;
  selectedHospital: Hospital;
  hospitals: Hospital[];
  provinceFilter: string[];
  setProvinceFilter: (prov: string[]) => void;
  levelFilter: string[];
  setLevelFilter: (lvl: string[]) => void;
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
  pendingApplicant: ManagedStaffUser | null;
  managedUsers: ManagedStaffUser[];
  loginAsPendingApplicant: () => void;
  clearPendingApplicant: () => void;
  addManagedUser: (
    newUser: Omit<ManagedStaffUser, 'id' | 'cidMasked' | 'requestedOrUpdatedAt'>,
  ) => void;
  approveManagedUser: (userId: string) => void;
  updateManagedUserRole: (userId: string, newRole: UserRole) => void;
  toggleCrossLabAccess: (userId: string) => void;
  toggleUserSuspended: (userId: string) => void;
  toast: ToastMessage | null;
  showToast: (title: string, description?: string) => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRoleState] = useState<UserRole>('executive');
  const [userProfiles, setUserProfiles] = useState<Record<UserRole, UserProfile>>(DEMO_USERS);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('hosp-all');
  const [selectedHospitalIds, setSelectedHospitalIdsState] = useState<string[]>([]);
  const [provinceFilter, setProvinceFilter] = useState<string[]>([]);
  const [levelFilter, setLevelFilter] = useState<string[]>([]);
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
  const [pendingApplicant, setPendingApplicant] = useState<ManagedStaffUser | null>(null);
  const [managedUsers, setManagedUsers] = useState<ManagedStaffUser[]>(INITIAL_MANAGED_USERS);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const selectedHospital = useMemo(
    () => HOSPITALS.find((h) => h.id === selectedHospitalId) ?? HOSPITALS[0],
    [selectedHospitalId],
  );

  const user = useMemo(() => userProfiles[role], [userProfiles, role]);

  const updateCurrentUserProfile = (
    patch: Partial<
      Pick<
        UserProfile,
        'name' | 'position' | 'department' | 'licenseNumber' | 'email' | 'phone' | 'avatarUrl' | 'avatarInitials'
      >
    >,
  ) => {
    setUserProfiles((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        ...patch,
      },
    }));
    showToast('บันทึกข้อมูลบัญชีสำเร็จ', 'อัปเดตข้อมูลโปรไฟล์และรูปภาพเรียบร้อยแล้ว');
  };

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
    setSelectedHospitalIdsState(id === 'hosp-all' ? [] : [id]);
    const h = HOSPITALS.find((item) => item.id === id);
    if (h) {
      setHospitalConfig((prev) => ({
        ...prev,
        lat: h.coordinates.lat,
        lng: h.coordinates.lng,
      }));
    }
  };

  const handleSelectHospitals = (ids: string[]) => {
    setSelectedHospitalIdsState(ids);
    const nextSingleId = ids.length === 1 ? ids[0] : 'hosp-all';
    setSelectedHospitalId(nextSingleId);
    const h = HOSPITALS.find((item) => item.id === nextSingleId);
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
      dateTime: '13 ธ.ค. 2569 • ตอนนี้',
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

  const maskCid = (cid: string) => {
    const parts = cid.replace(/\s+/g, '').split('-');
    if (parts.length === 5) return `${parts[0]}-${parts[1]}-xxxxx-${parts[3]}-${parts[4]}`;
    const digits = cid.replace(/\D/g, '');
    if (digits.length === 13) {
      return `${digits[0]}-${digits.slice(1, 5)}-xxxxx-${digits.slice(10, 12)}-${digits[12]}`;
    }
    return cid;
  };

  const recordGovernanceAudit = (target: ManagedStaffUser, reason: string) => {
    const entry: PdpaAuditLogEntry = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      dateTime: '13 ธ.ค. 2569 • ตอนนี้',
      accessorName: user.name,
      accessorRole: user.position,
      licenseNumber: user.licenseNumber ?? '—',
      patientCidMasked: target.cidMasked,
      sourceHospital: target.hospitalName,
      accessType: 'Role & Access Update',
      reason,
      isOwnPhysicianLog: role === 'physician',
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const loginAsPendingApplicant = () => {
    const existingPending = managedUsers.find((u) => u.status === 'pending');
    const fallbackApplicant: ManagedStaffUser = {
      id: `STF-PEND-${Date.now().toString().slice(-3)}`,
      name: 'นพ.ปรเมศวร์ ใจเที่ยง',
      cid: '1-3102-00481-12-6',
      cidMasked: '1-3102-xxxxx-12-6',
      position: 'นายแพทย์ปฏิบัติการ',
      department: 'กลุ่มงานอายุรกรรม',
      hospitalId: 'hosp-r9-51',
      hospitalName: 'โรงพยาบาลนางรอง',
      province: 'บุรีรัมย์',
      role: 'physician',
      licenseNumber: 'ว.54812',
      ssoProvider: 'MOPH Provider ID',
      status: 'pending',
      crossLabEnabled: true,
      requestedOrUpdatedAt: '13 ธ.ค. 2569 • ตอนนี้',
    };
    setIsAuthenticated(false);
    setPendingApplicant(existingPending ?? fallbackApplicant);
  };

  const clearPendingApplicant = () => {
    setPendingApplicant(null);
  };

  const addManagedUser = (
    newUser: Omit<ManagedStaffUser, 'id' | 'cidMasked' | 'requestedOrUpdatedAt'>,
  ) => {
    const created: ManagedStaffUser = {
      ...newUser,
      id: `STF-${Date.now().toString().slice(-4)}`,
      cidMasked: maskCid(newUser.cid),
      requestedOrUpdatedAt: '13 ธ.ค. 2569 • ตอนนี้',
    };
    setManagedUsers((prev) => [created, ...prev]);
    recordGovernanceAudit(
      created,
      `เพิ่มบัญชีผู้ใช้งานใหม่: ${created.name} (${ROLE_META[created.role].shortLabel})`,
    );
    showToast('เพิ่มบัญชีผู้ใช้งานสำเร็จ', `${created.name} • ${created.hospitalName}`);
  };

  const approveManagedUser = (userId: string) => {
    const target = managedUsers.find((u) => u.id === userId);
    if (!target) return;
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: 'active', requestedOrUpdatedAt: '13 ธ.ค. 2569 • ตอนนี้' }
          : u,
      ),
    );
    recordGovernanceAudit(
      target,
      `อนุมัติสิทธิ์เข้าใช้งานครั้งแรก: ${target.name} (${ROLE_META[target.role].shortLabel})`,
    );
    showToast('อนุมัติสิทธิ์สำเร็จ', `${target.name} สามารถเข้าสู่ระบบได้แล้ว`);
  };

  const updateManagedUserRole = (userId: string, newRole: UserRole) => {
    const target = managedUsers.find((u) => u.id === userId);
    if (!target) return;
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, role: newRole, requestedOrUpdatedAt: '13 ธ.ค. 2569 • ตอนนี้' }
          : u,
      ),
    );
    recordGovernanceAudit(
      target,
      `ปรับบทบาท ${target.name}: ${ROLE_META[target.role].shortLabel} → ${ROLE_META[newRole].shortLabel}`,
    );
    showToast('อัปเดตบทบาทสำเร็จ', `${target.name} → ${ROLE_META[newRole].label}`);
  };

  const toggleCrossLabAccess = (userId: string) => {
    const target = managedUsers.find((u) => u.id === userId);
    if (!target) return;
    const nextVal = !target.crossLabEnabled;
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, crossLabEnabled: nextVal, requestedOrUpdatedAt: '13 ธ.ค. 2569 • ตอนนี้' }
          : u,
      ),
    );
    recordGovernanceAudit(
      target,
      `${nextVal ? 'เปิดสิทธิ์' : 'ปิดสิทธิ์'} Cross-Hospital Lab สำหรับ ${target.name}`,
    );
  };

  const toggleUserSuspended = (userId: string) => {
    const target = managedUsers.find((u) => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === 'suspended' ? 'active' : 'suspended';
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === userId
          ? {
              ...u,
              status: nextStatus,
              crossLabEnabled: nextStatus === 'suspended' ? false : u.crossLabEnabled,
              requestedOrUpdatedAt: '13 ธ.ค. 2569 • ตอนนี้',
            }
          : u,
      ),
    );
    recordGovernanceAudit(
      target,
      nextStatus === 'suspended'
        ? `ระงับสิทธิ์บัญชีผู้ใช้งาน: ${target.name}`
        : `เปิดใช้งานบัญชีผู้ใช้งานอีกครั้ง: ${target.name}`,
    );
    showToast(
      nextStatus === 'suspended' ? 'ระงับสิทธิ์บัญชีแล้ว' : 'เปิดใช้งานบัญชีแล้ว',
      target.name,
    );
  };

  return (
    <PortalContext.Provider
      value={{
        isAuthenticated,
        user,
        updateCurrentUserProfile,
        role,
        setRole,
        loginAsRole,
        logout,
        selectedHospitalId,
        setSelectedHospitalId: handleSelectHospital,
        selectedHospitalIds,
        setSelectedHospitalIds: handleSelectHospitals,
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
        pendingApplicant,
        managedUsers,
        loginAsPendingApplicant,
        clearPendingApplicant,
        addManagedUser,
        approveManagedUser,
        updateManagedUserRole,
        toggleCrossLabAccess,
        toggleUserSuspended,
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
