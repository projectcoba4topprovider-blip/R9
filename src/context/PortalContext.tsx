import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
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
import { INITIAL_CRITICAL_LOGS } from '../data/criticalLabSopData';
import type {
  ClinicConfirmRule,
  CriticalCommunicationLog,
  CrossLabAccessGrant,
  CrossLabPatient,
  DoctorHourlySlot,
  Hospital,
  HospitalBaseConfig,
  LabResultRow,
  ManagedStaffUser,
  PdpaAuditLogEntry,
  ServicePointSLA,
  UserProfile,
  UserRole,
} from '../types/portal';

export type SlaSeverity = 'normal' | 'warning' | 'critical';
export type FontSizeOption = 12 | 14 | 15 | 16 | 18;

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
  criticalLogs: CriticalCommunicationLog[];
  confirmCriticalReadBack: (
    logId: string,
    payload: {
      receiverName: string;
      specimenVerified: boolean;
      readBackChecklist: {
        patientName: boolean;
        hn: boolean;
        labName: boolean;
        valueAndUnit: boolean;
      };
      pharmacyConsulted: boolean;
      pharmacyNote?: string;
    },
  ) => void;
  createCriticalAlertFromLab: (
    lab: LabResultRow,
    patient: CrossLabPatient,
    wardOrDept: string,
  ) => CriticalCommunicationLog;
  toast: ToastMessage | null;
  showToast: (title: string, description?: string) => void;
  fontSize: FontSizeOption;
  setFontSize: (size: FontSizeOption) => void;
  themeColor: string;
  setThemeColor: (color: string) => void;
  sessionTimeoutMin: number;
  setSessionTimeoutMin: (min: number) => void;
  sessionTimeoutEnabled: boolean;
  setSessionTimeoutEnabled: (enabled: boolean) => void;
  autoClearMessages: { min: number; sec: number };
  setAutoClearMessages: (val: { min: number; sec: number }) => void;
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
  const [criticalLogs, setCriticalLogs] = useState<CriticalCommunicationLog[]>(INITIAL_CRITICAL_LOGS);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fontSize, setFontSizeState] = useState<FontSizeOption>(() => {
    try {
      const saved = Number(window.localStorage.getItem('r9_font_size'));
      if (saved === 12 || saved === 14 || saved === 15 || saved === 16 || saved === 18) {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 14;
  });

  const [themeColor, setThemeColorState] = useState<string>(() => {
    try {
      return window.localStorage.getItem('r9_theme_color') || '#003B73';
    } catch {
      return '#003B73';
    }
  });

  const [sessionTimeoutMin, setSessionTimeoutMinState] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('r9_session_min'));
      return Number.isFinite(saved) && saved > 0 ? saved : 20;
    } catch {
      return 20;
    }
  });

  const [sessionTimeoutEnabled, setSessionTimeoutEnabledState] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem('r9_session_enabled');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const [autoClearMessages, setAutoClearMessagesState] = useState<{ min: number; sec: number }>(
    () => {
      try {
        const raw = window.localStorage.getItem('r9_auto_clear');
        if (raw) {
          const parsed = JSON.parse(raw) as { min?: number; sec?: number };
          return {
            min: Math.max(0, Number(parsed.min) || 0),
            sec: Math.max(0, Number(parsed.sec) || 5),
          };
        }
      } catch {
        // Ignore storage access errors
      }
      return { min: 0, sec: 5 };
    },
  );

  useEffect(() => {
    const rootPx = ((fontSize / 14) * 16).toFixed(2);
    document.documentElement.style.fontSize = `${rootPx}px`;
    try {
      window.localStorage.setItem('r9_font_size', String(fontSize));
    } catch {
      // Ignore storage access errors
    }
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.style.setProperty('--r9-theme', themeColor);
    try {
      window.localStorage.setItem('r9_theme_color', themeColor);
    } catch {
      // Ignore storage access errors
    }
  }, [themeColor]);

  const setFontSize = (size: FontSizeOption) => {
    setFontSizeState(size);
  };

  const setThemeColor = (color: string) => {
    setThemeColorState(color);
  };

  const setSessionTimeoutMin = (min: number) => {
    const safeMin = Math.max(1, Math.min(240, Math.round(min) || 20));
    setSessionTimeoutMinState(safeMin);
    try {
      window.localStorage.setItem('r9_session_min', String(safeMin));
    } catch {
      // Ignore
    }
  };

  const setSessionTimeoutEnabled = (enabled: boolean) => {
    setSessionTimeoutEnabledState(enabled);
    try {
      window.localStorage.setItem('r9_session_enabled', String(enabled));
    } catch {
      // Ignore
    }
  };

  const setAutoClearMessages = (val: { min: number; sec: number }) => {
    const safe = {
      min: Math.max(0, Math.min(60, Math.round(val.min) || 0)),
      sec: Math.max(0, Math.min(59, Math.round(val.sec) || 0)),
    };
    setAutoClearMessagesState(safe);
    try {
      window.localStorage.setItem('r9_auto_clear', JSON.stringify(safe));
    } catch {
      // Ignore
    }
  };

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
    const durationMs = Math.max(
      1500,
      (autoClearMessages.min * 60 + autoClearMessages.sec) * 1000,
    );
    setToast({ id, title, description });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, durationMs);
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

  const confirmCriticalReadBack = (
    logId: string,
    payload: {
      receiverName: string;
      specimenVerified: boolean;
      readBackChecklist: {
        patientName: boolean;
        hn: boolean;
        labName: boolean;
        valueAndUnit: boolean;
      };
      pharmacyConsulted: boolean;
      pharmacyNote?: string;
    },
  ) => {
    const allChecked =
      payload.readBackChecklist.patientName &&
      payload.readBackChecklist.hn &&
      payload.readBackChecklist.labName &&
      payload.readBackChecklist.valueAndUnit;
    if (!allChecked || !payload.receiverName.trim()) return;

    const target = criticalLogs.find((c) => c.id === logId);
    if (!target) return;

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const notifiedTime = `${hh}:${mm}`;

    const [dH, dM] = target.detectedTime.split(':').map(Number);
    const detectedTotal = (Number.isFinite(dH) ? dH : now.getHours()) * 60 + (Number.isFinite(dM) ? dM : now.getMinutes());
    const nowTotal = now.getHours() * 60 + now.getMinutes();
    const rawDiff = nowTotal >= detectedTotal ? nowTotal - detectedTotal : 8;
    const tatMinutes = Math.max(1, Math.min(rawDiff, 24));

    setCriticalLogs((prev) =>
      prev.map((c) =>
        c.id === logId
          ? {
              ...c,
              receiverName: payload.receiverName.trim(),
              specimenVerified: payload.specimenVerified,
              readBackChecklist: payload.readBackChecklist,
              readBackVerified: true,
              pharmacyConsulted: payload.pharmacyConsulted,
              pharmacyNote: payload.pharmacyNote?.trim() || c.pharmacyNote,
              notifiedTime,
              tatMinutes,
              status: 'readback_confirmed',
            }
          : c,
      ),
    );

    const newAudit: PdpaAuditLogEntry = {
      id: `AUD-${Date.now().toString().slice(-4)}`,
      dateTime: `17 ธ.ค. 2569 • ${notifiedTime}`,
      accessorName: user.name,
      accessorRole: user.position,
      licenseNumber: user.licenseNumber ?? '—',
      patientCidMasked: target.cidMasked,
      sourceHospital: `${target.hospitalName} (${target.wardOrDept})`,
      accessType: 'Critical Value Read-Back',
      reason: `ยืนยัน Read-back ค่าวิกฤต ${target.testName}: ${target.criticalValueText} (TAT ${tatMinutes} นาที • ผู้รับแจ้ง: ${payload.receiverName.trim()})`,
      isOwnPhysicianLog: role === 'physician',
    };
    setAuditLogs((prev) => [newAudit, ...prev]);

    showToast(
      'บันทึกการทวนสอบ (Read-back) สำเร็จ',
      `${target.testName} • TAT ${tatMinutes} นาที (บันทึกใน PDPA Audit Log แล้ว)`,
    );
  };

  const createCriticalAlertFromLab = (
    lab: LabResultRow,
    patient: CrossLabPatient,
    wardOrDept: string,
  ): CriticalCommunicationLog => {
    const existing = criticalLogs.find(
      (c) => c.hn === patient.hn && c.testName === lab.testName && c.status !== 'readback_confirmed',
    );
    if (existing) {
      showToast('มีรายการแจ้งเตือนค่าวิกฤตนี้รออยู่แล้ว', `${patient.name} • ${lab.testName}`);
      return existing;
    }

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const created: CriticalCommunicationLog = {
      id: `CRIT-2569-${Date.now().toString().slice(-4)}`,
      date: '17 ธ.ค. 2569',
      detectedTime: `${hh}:${mm}`,
      patientName: patient.name,
      hn: patient.hn,
      cidMasked: patient.cidMasked,
      hospitalName: lab.sourceHospital,
      wardOrDept,
      testName: lab.testName,
      criticalValueText: `${lab.value} ${lab.unit} (Critical)`,
      sopRuleId: lab.sopRuleId ?? 'sop-troponin',
      notifierName: user.name,
      readBackVerified: false,
      readBackChecklist: {
        patientName: false,
        hn: false,
        labName: false,
        valueAndUnit: false,
      },
      specimenVerified: false,
      pharmacyConsulted: false,
      status: 'pending_verify',
    };
    setCriticalLogs((prev) => [created, ...prev]);
    showToast('เปิดแจ้งเตือนค่าวิกฤต (SOP-LAB-PHARM-001)', `${patient.name} • ${lab.testName}`);
    return created;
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
        criticalLogs,
        confirmCriticalReadBack,
        createCriticalAlertFromLab,
        toast,
        showToast,
        fontSize,
        setFontSize,
        themeColor,
        setThemeColor,
        sessionTimeoutMin,
        setSessionTimeoutMin,
        sessionTimeoutEnabled,
        setSessionTimeoutEnabled,
        autoClearMessages,
        setAutoClearMessages,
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
