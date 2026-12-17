import { useMemo, useState } from 'react';
import {
  Activity,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  User,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { INITIAL_PDPA_AUDIT_LOGS } from '../data/crossLabData';
import type { AuditAccessBadge, PdpaAuditLogEntry } from '../types/portal';
import { exportToCsv } from '../utils/exportCsv';

const ACCESS_FILTER_OPTIONS: ('ทั้งหมด' | AuditAccessBadge)[] = [
  'ทั้งหมด',
  'Active Visit',
  'e-Referral',
  'Break-Glass',
  'Sensitive Unlock',
  'Critical Value Read-Back',
  'Role & Access Update',
];

export function CrossLabAuditLogPage() {
  const { role, auditLogs, showToast } = usePortal();

  const [query, setQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState<'ทั้งหมด' | AuditAccessBadge>('ทั้งหมด');
  const [selectedLog, setSelectedLog] = useState<PdpaAuditLogEntry | null>(null);

  const isPhysicianPersonalView = role === 'physician';

  // Base logs: DPO sees all logs; Physician sees personal access history (read-only)
  const scopedLogs = useMemo(() => {
    if (isPhysicianPersonalView) {
      return auditLogs.filter((log) => log.isOwnPhysicianLog);
    }
    return auditLogs;
  }, [auditLogs, isPhysicianPersonalView]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return scopedLogs.filter((log) => {
      if (accessFilter !== 'ทั้งหมด' && log.accessType !== accessFilter) return false;
      if (!q) return true;
      return (
        log.accessorName.toLowerCase().includes(q) ||
        log.licenseNumber.toLowerCase().includes(q) ||
        log.patientCidMasked.toLowerCase().includes(q) ||
        log.sourceHospital.toLowerCase().includes(q) ||
        log.reason.toLowerCase().includes(q)
      );
    });
  }, [scopedLogs, accessFilter, query]);

  const extraLogsCount = Math.max(0, auditLogs.length - INITIAL_PDPA_AUDIT_LOGS.length);
  const extraSensitiveCount = auditLogs
    .slice(0, extraLogsCount)
    .filter((l) => l.accessType === 'Sensitive Unlock').length;
  const extraBreakGlassCount = auditLogs
    .slice(0, extraLogsCount)
    .filter((l) => l.accessType === 'Break-Glass').length;

  const getAccessBadge = (type: AuditAccessBadge) => {
    switch (type) {
      case 'Active Visit':
        return (
          <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
            Active Visit
          </span>
        );
      case 'e-Referral':
        return (
          <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#003B73]">
            e-Referral
          </span>
        );
      case 'Break-Glass':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#EF4444]">
            <ShieldAlert className="h-3 w-3" />
            Break-Glass
          </span>
        );
      case 'Sensitive Unlock':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">
            <Unlock className="h-3 w-3" />
            Sensitive Unlock
          </span>
        );
      case 'Role & Access Update':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#003B73]">
            <ShieldCheck className="h-3 w-3" />
            Role &amp; Access Update
          </span>
        );
      case 'Critical Value Read-Back':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#EF4444]">
            <CheckCircle2 className="h-3 w-3" />
            Critical Value Read-Back
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top PDPA Privacy Notice Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50/80 p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#003B73] text-white">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#003B73]">
              ระบบตรวจสอบประวัติการเข้าถึงข้อมูลสุขภาพ (PDPA Access Audit Log)
            </p>
            <p className="mt-0.5 text-xs text-slate-700">
              เพื่อคุ้มครองข้อมูลส่วนบุคคล (PDPA) หน้าจอนี้แสดงเฉพาะประวัติการเข้าถึงข้อมูล (Metadata)
              โดยไม่แสดงผลตรวจทางห้องปฏิบัติการ
            </p>
          </div>
        </div>
        {isPhysicianPersonalView && (
          <span className="shrink-0 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-semibold text-[#003B73]">
            โหมดดูประวัติส่วนตัว (Read-Only)
          </span>
        )}
      </div>

      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">การเข้าดูผล Lab ข้าม รพ. วันนี้</p>
            <div className="rounded-lg bg-sky-50 p-2 text-[#003B73]">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-slate-900">
            {148 + extraLogsCount} ครั้ง
          </p>
          <p className="mt-1 text-xs text-slate-500">ตรวจสอบสิทธิ์อัตโนมัติ 100% ตาม Visit / Refer</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">การปลดล็อก Sensitive Lab</p>
            <div className="rounded-lg bg-amber-50 p-2 text-[#F59E0B]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-slate-900">
            {6 + extraSensitiveCount} ครั้ง
          </p>
          <p className="mt-1 text-xs text-slate-500">ยืนยัน Specific Consent ผ่าน OTP / ThaiD</p>
        </div>

        <div className="rounded-xl border border-[#EF4444] bg-white p-5 ring-1 ring-[#EF4444]/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">การเข้าถึงฉุกเฉิน Break-Glass</p>
            <div className="rounded-lg bg-red-50 p-2 text-[#EF4444]">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-[#EF4444]">
            {2 + extraBreakGlassCount} ครั้ง
          </p>
          <p className="mt-1 text-xs font-medium text-[#EF4444]">
            แจ้งเตือน DPO และผู้ป่วยอัตโนมัติทุกรายการ
          </p>
        </div>
      </div>

      {/* Filter Bar + Audit Table */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อแพทย์, เลข ว., Masked CID หรือเหตุผล..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#00856A] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ACCESS_FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setAccessFilter(opt)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  accessFilter === opt
                    ? 'bg-[#003B73] text-white'
                    : 'border border-[#E2E8F0] bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {opt}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                exportToCsv(
                  'r9-pdpa-audit-log.csv',
                  [
                    'วัน-เวลา',
                    'ผู้เข้าถึง',
                    'ตำแหน่ง',
                    'เลขใบประกอบวิชาชีพ',
                    'Masked CID',
                    'รพ.ต้นทาง',
                    'ประเภทสิทธิ์',
                    'เหตุผลประกอบ',
                  ],
                  filteredLogs.map((log) => [
                    log.dateTime,
                    log.accessorName,
                    log.accessorRole,
                    log.licenseNumber,
                    log.patientCidMasked,
                    log.sourceHospital,
                    log.accessType,
                    log.reason,
                  ]),
                );
                showToast(
                  'ส่งออก CSV สำเร็จ',
                  `ดาวน์โหลดรายงาน Audit Log ${filteredLogs.length} รายการเรียบร้อยแล้ว`,
                );
              }}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#003B73]" />
              ส่งออก CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">วัน-เวลา</th>
                <th className="px-4 py-3">ผู้เข้าถึง (ชื่อ / ตำแหน่ง / เลขใบประกอบฯ)</th>
                <th className="px-4 py-3">ผู้ป่วย (Masked CID)</th>
                <th className="px-4 py-3">รพ. ต้นทางข้อมูล</th>
                <th className="px-4 py-3">ประเภทสิทธิ์</th>
                <th className="px-4 py-3">เหตุผลประกอบ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {filteredLogs.map((log) => (
                <tr
                  key={log.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedLog(log)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedLog(log);
                    }
                  }}
                  title="คลิกเพื่อดูรายละเอียด Audit Log ทั้งหมด"
                  className={
                    log.accessType === 'Break-Glass'
                      ? 'cursor-pointer bg-red-50/40 transition hover:bg-red-50/80'
                      : 'cursor-pointer transition hover:bg-sky-50/60'
                  }
                >
                  <td className="tabular-nums whitespace-nowrap px-4 py-3 text-slate-600">
                    {log.dateTime}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{log.accessorName}</p>
                    <p className="text-xs text-slate-600">
                      {log.accessorRole} • เลขใบประกอบฯ {log.licenseNumber}
                    </p>
                  </td>
                  <td className="tabular-nums px-4 py-3 font-medium text-slate-800">
                    {log.patientCidMasked}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{log.sourceHospital}</td>
                  <td className="px-4 py-3">{getAccessBadge(log.accessType)}</td>
                  <td className="max-w-xs px-4 py-3 text-slate-700">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log Detail Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedLog(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`รายละเอียด Audit Log ${selectedLog.id}`}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Modal Header */}
            <div
              className={`flex items-start justify-between gap-3 px-6 py-4 text-white ${
                selectedLog.accessType === 'Break-Glass' ? 'bg-[#EF4444]' : 'bg-[#003B73]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  {selectedLog.accessType === 'Break-Glass' ? (
                    <ShieldAlert className="h-5 w-5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold">
                      รายละเอียดประวัติการเข้าถึงข้อมูล (PDPA Audit Log)
                    </h3>
                    <span className="tabular-nums rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {selectedLog.id}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-white/85">
                    แสดงเฉพาะข้อมูล Metadata ตามมาตรฐาน PDPA (ไม่แสดงผลตรวจทางห้องปฏิบัติการ)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
                aria-label="ปิดหน้าต่าง"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-6 text-xs">
              {/* Top Metadata Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">วัน-เวลาที่เกิดเหตุการณ์</p>
                    <p className="tabular-nums mt-0.5 text-sm font-bold text-slate-900">
                      {selectedLog.dateTime}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#00856A]" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">ประเภทสิทธิ์การเข้าถึง</p>
                    <div className="mt-1">{getAccessBadge(selectedLog.accessType)}</div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:col-span-2">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">ผู้เข้าถึงข้อมูล</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900">
                      {selectedLog.accessorName}
                    </p>
                    <p className="tabular-nums mt-0.5 text-xs text-slate-600">
                      ตำแหน่ง: {selectedLog.accessorRole} • เลขใบประกอบวิชาชีพ:{' '}
                      {selectedLog.licenseNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">ผู้ป่วย (PDPA Masked CID)</p>
                    <p className="tabular-nums mt-0.5 text-sm font-bold text-slate-900">
                      {selectedLog.patientCidMasked}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00856A]" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">
                      โรงพยาบาลต้นทาง → ปลายทาง
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {selectedLog.sourceHospital}
                    </p>
                  </div>
                </div>
              </div>

              {/* Reason / Justification */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                <p className="flex items-center gap-1.5 font-bold text-[#003B73]">
                  <FileText className="h-4 w-4" />
                  เหตุผลประกอบการเข้าถึง / การดำเนินการ
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                  {selectedLog.reason}
                </p>
              </div>

              {/* Security & Notification Status */}
              <div
                className={`rounded-xl border p-4 ${
                  selectedLog.accessType === 'Break-Glass'
                    ? 'border-red-200 bg-red-50/70'
                    : 'border-emerald-200 bg-emerald-50/60'
                }`}
              >
                <p
                  className={`flex items-center gap-1.5 font-bold ${
                    selectedLog.accessType === 'Break-Glass'
                      ? 'text-red-700'
                      : 'text-emerald-800'
                  }`}
                >
                  {selectedLog.accessType === 'Break-Glass' ? (
                    <ShieldAlert className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  สถานะการตรวจสอบและแจ้งเตือน PDPA
                </p>
                <p className="mt-1 leading-relaxed text-slate-700">
                  {selectedLog.accessType === 'Break-Glass'
                    ? 'ระบบได้ส่งแจ้งเตือนฉุกเฉินไปยังเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO) และผู้ป่วยทาง LINE / SMS เรียบร้อยแล้ว (สิทธิ์ชั่วคราวหมดอายุอัตโนมัติภายใน 2 ชั่วโมง)'
                    : selectedLog.accessType === 'Sensitive Unlock'
                      ? 'ยืนยันการยินยอมเฉพาะราย (Specific Consent) สำเร็จและบันทึกหลักฐานลงระบบตรวจสอบแล้ว'
                      : selectedLog.accessType === 'Role & Access Update'
                        ? 'บันทึกการเปลี่ยนแปลงสิทธิ์ผู้ใช้งานลงใน Immutable Governance Log เรียบร้อยแล้ว'
                        : 'ยืนยันสิทธิ์อัตโนมัติสำเร็จตาม Visit / ใบส่งตัว และแสดงผลภายใต้ลายน้ำความปลอดภัย'}
                </p>
                <p className="tabular-nums mt-2 border-t border-black/10 pt-2 text-[11px] text-slate-600">
                  Event Ref: {selectedLog.id} • Gateway: R9-MOPH-SSO • Protocol: TLS 1.3 (Encrypted)
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="rounded-lg bg-[#003B73] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#002850]"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
