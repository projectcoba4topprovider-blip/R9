import { useMemo, useState } from 'react';
import {
  Activity,
  Download,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { INITIAL_PDPA_AUDIT_LOGS } from '../data/crossLabData';
import type { AuditAccessBadge } from '../types/portal';
import { exportToCsv } from '../utils/exportCsv';

const ACCESS_FILTER_OPTIONS: ('ทั้งหมด' | AuditAccessBadge)[] = [
  'ทั้งหมด',
  'Active Visit',
  'e-Referral',
  'Break-Glass',
  'Sensitive Unlock',
];

export function CrossLabAuditLogPage() {
  const { role, auditLogs, showToast } = usePortal();

  const [query, setQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState<'ทั้งหมด' | AuditAccessBadge>('ทั้งหมด');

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
                  className={
                    log.accessType === 'Break-Glass'
                      ? 'bg-red-50/40 hover:bg-red-50/70'
                      : 'hover:bg-slate-50/70'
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
    </div>
  );
}
