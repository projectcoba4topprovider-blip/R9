export type UserRole =
  | 'executive'
  | 'opd_staff'
  | 'physician'
  | 'nurse_pharmacist'
  | 'it_admin';

export interface Hospital {
  id: string;
  code: string;
  name: string;
  province: string;
  level: string;
  totalAppointments: number;
  appointmentDelta: string;
  checkInRate: number;
  appCheckInPct: number;
  kioskCheckInPct: number;
  avgWaitMinutes: number;
  coordinates: {
    lat: string;
    lng: string;
  };
}

export interface OpdMetrics {
  totalVisits: number;
  slaPassRate: number; // %
  avgWaitMinutes: number;
  slaTargetMinutes: number; // 90 min
  appointmentCount: number;
  walkInCount: number;
}

export interface IpdMetrics {
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  icuTotalBeds: number;
  icuAvailableBeds: number;
  borRate: number; // %
  nearFullAlert: boolean;
  admitsToday: number;
  dischargesToday: number;
  alosDays: number; // avg length of stay
}

export interface ErMetrics {
  totalVisits: number;
  criticalDoctorWaitMin: number; // 6 min
  resuscitationRed: number;
  emergentPink: number;
  urgentYellow: number;
  lessNonUrgentGreenWhite: number;
  avgErStayHours: number;
  over4HoursRate: number; // %
  doorToDoctorCompliance: number; // %
}

export interface LabMetrics {
  statTatMinutes: number;
  statComplianceRate: number; // %
  routineTatMinutes: number;
  crossLabViewsToday: number;
  estimatedSavingsBaht: number;
  gatewayOnline: boolean;
  breakGlassCount: number;
}

export interface SatisfactionMetrics {
  averageRating: number; // e.g. 4.68 out of 5.0
  totalResponses: number;
  responseRatePct: number; // % of app check-ins that submitted feedback
  npsScore: number; // e.g. +64
  starDistribution: { stars: 5 | 4 | 3 | 2 | 1; count: number; pct: number }[];
  categoryScores: {
    webAppUsability: number; // ความสะดวก Web App & เช็กอิน GPS
    waitingTime: number; // ความรวดเร็วในการรอคิว
    medicalCare: number; // การดูแลรักษาของแพทย์และพยาบาล
    pharmacyAndPayment: number; // ขั้นตอนรับยาและชำระเงิน
  };
}

export interface PatientFeedbackEntry {
  id: string;
  hospitalId: string;
  hospitalName: string;
  province: string;
  department: string;
  rating: number;
  sentiment: 'positive' | 'suggestion';
  comment: string;
  submittedAt: string;
  channel: 'LINE Mini App' | 'Web App';
}

export interface JourneyStepWait {
  key: 'registration' | 'screening' | 'doctor' | 'finance' | 'pharmacy';
  stepNumber: number;
  label: string;
  timestampRange: string;
  avgMinutes: number;
  slaTargetMinutes: number;
  departmentKey: string;
}

export interface HospitalDomainMetrics {
  hospitalId: string;
  province: string;
  level: string;
  opd: OpdMetrics;
  ipd: IpdMetrics;
  er: ErMetrics;
  lab: LabMetrics;
  satisfaction: SatisfactionMetrics;
  journeySteps: JourneyStepWait[];
}

export interface UserProfile {
  id: string;
  name: string;
  position: string;
  department: string;
  role: UserRole;
  avatarInitials: string;
  avatarUrl?: string;
  licenseNumber?: string;
  email?: string;
  phone?: string;
}

export interface ServicePointSLA {
  id: string;
  servicePoint: string;
  hospitalName?: string;
  departmentKey: string;
  normalMaxMinutes: number; // Green <= X min
  warningMaxMinutes: number; // Amber <= X min
  criticalOverMinutes: number; // Red > X min
  maxWaitingQueueAlert: number;
  autoAlertEnabled: boolean;
  // Live current metrics for monitoring
  currentWaitingQueues: number;
  currentAvgWaitMinutes: number;
}

export interface PeakHourPoint {
  hour: string;
  appointments: number;
  checkIns: number;
  isPeak?: boolean;
}

export type QueueStatus = 'completed' | 'missed' | 'rescheduled';

export interface ServiceTimelineStep {
  step: string;
  time: string;
  detail: string;
  status: 'done' | 'skipped' | 'warning';
}

export interface QueueHistoryRecord {
  id: string;
  hospitalId: string;
  dateTime: string;
  dateOnly: string;
  queueNumber: string;
  hn: string;
  patientName: string;
  cidMasked: string;
  department: string;
  departmentKey: string;
  channel: 'LINE Mini App' | 'นัดต่อเนื่องแพทย์' | 'ตู้ Kiosk รพ.' | 'Walk-in เวชระเบียน';
  totalWaitMinutes: number;
  status: QueueStatus;
  doctorName: string;
  timeline: ServiceTimelineStep[];
  auditNote: string;
  patientFeedback?: {
    rating: number;
    comment: string;
    submittedAt: string;
  };
}

export interface HospitalBaseConfig {
  lat: string;
  lng: string;
  autoCheckInRadiusMeters: number;
  advanceBookingMinDays: number;
  advanceBookingMaxDays: number;
  rescheduleCutoffHours: number;
  enableOnlinePayment: boolean;
  enableAiClinicAdvisor: boolean;
}

export interface DoctorHourlySlot {
  id: string;
  timeRange: string;
  isOpen: boolean;
  maxQuota: number;
  bookedCount: number;
}

export interface ClinicConfirmRule {
  id: string;
  clinicName: string;
  code: string;
  mode: 'auto' | 'manual';
  dailyCap: number;
}

export type CrossLabAccessType = 'active_visit' | 'e_referral' | 'no_visit';

export type CrossLabAccessGrant = 'Active Visit' | 'e-Referral' | 'Break-Glass';

export interface CrossLabPatient {
  id: string;
  name: string;
  ageSex: string;
  cid: string;
  cidMasked: string;
  hn: string;
  bloodType: string;
  allergy: string;
  accessType: CrossLabAccessType;
  verificationTitle: string;
  verificationDetail: string;
  expiryLabel: string;
}

export interface LabResultRow {
  id: string;
  patientId: string;
  dateTime: string;
  sourceHospital: 'รพ.มหาราชนครราชสีมา' | 'รพ.พิมาย' | 'MOPH PHR';
  testName: string;
  loincCode: string;
  labGroup: 'เคมีคลินิก' | 'โลหิตวิทยา CBC' | 'การทำงานของไต';
  value: string;
  unit: string;
  refRange: string;
  status: 'normal' | 'high' | 'low';
  isCritical?: boolean;
  sopRuleId?: string;
}

export interface LabTrendPoint {
  date: string;
  sourceHospital: string;
  value: number;
  unit: string;
}

export interface LabTrendSeries {
  testKey: 'eGFR' | 'HbA1c' | 'Creatinine' | 'Hemoglobin';
  label: string;
  unit: string;
  refMin?: number;
  refMax?: number;
  refLabel: string;
  points: LabTrendPoint[];
}

export interface SensitiveLabRow {
  id: string;
  testName: string;
  loincCode: string;
  dateTime: string;
  sourceHospital: string;
  actualValue: string;
  statusLabel: string;
}

export type AuditAccessBadge =
  | 'Active Visit'
  | 'e-Referral'
  | 'Break-Glass'
  | 'Sensitive Unlock'
  | 'Role & Access Update'
  | 'Critical Value Read-Back';

export type AccountStatus = 'active' | 'pending' | 'suspended';

export interface ManagedStaffUser {
  id: string;
  name: string;
  cid: string;
  cidMasked: string;
  position: string;
  department: string;
  hospitalId: string;
  hospitalName: string;
  province: string;
  role: UserRole;
  licenseNumber?: string;
  ssoProvider: 'MOPH Provider ID' | 'ThaID' | 'Hospital AD';
  status: AccountStatus;
  crossLabEnabled: boolean;
  requestedOrUpdatedAt: string;
}

export type CriticalLabCategory =
  | 'เคมีคลินิก'
  | 'ก๊าซในเลือด'
  | 'โลหิตวิทยา'
  | 'การแข็งตัวของเลือด'
  | 'จุลชีววิทยา & จุลทรรศนศาสตร์'
  | 'ธนาคารเลือด'
  | 'ระดับยาและสารพิษ';

export type CriticalAlertStatus =
  | 'pending_verify'
  | 'notifying'
  | 'readback_confirmed'
  | 'escalated';

export interface CriticalLabSopRule {
  id: string;
  category: CriticalLabCategory;
  testName: string;
  loincCodes?: string[];
  criticalCriteria: string;
  immediateActions: string[];
  departments: string[];
  professions: string[];
  treatmentDrugs: string[];
  causativeDrugs: string[];
  pharmacyPrecautions: {
    drugDrug: string;
    drugClass: string;
    drugLab: string;
    drugDisease: string;
    drugPatient: string;
  };
}

export interface CriticalCommunicationLog {
  id: string;
  date: string;
  detectedTime: string;
  patientName: string;
  hn: string;
  cidMasked: string;
  hospitalName: string;
  wardOrDept: string;
  testName: string;
  criticalValueText: string;
  sopRuleId: string;
  notifiedTime?: string;
  tatMinutes?: number;
  notifierName: string;
  receiverName?: string;
  readBackVerified: boolean;
  readBackChecklist: {
    patientName: boolean;
    hn: boolean;
    labName: boolean;
    valueAndUnit: boolean;
  };
  specimenVerified: boolean;
  pharmacyConsulted: boolean;
  pharmacyNote?: string;
  status: CriticalAlertStatus;
}

export interface PdpaAuditLogEntry {
  id: string;
  dateTime: string;
  accessorName: string;
  accessorRole: string;
  licenseNumber: string;
  patientCidMasked: string;
  sourceHospital: string;
  accessType: AuditAccessBadge;
  reason: string;
  isOwnPhysicianLog?: boolean;
}
