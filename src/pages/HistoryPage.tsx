import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Download,
  FileSearch,
  Lock,
  Search,
  SkipForward,
  Star,
  User,
  X,
  AlertCircle,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { QUEUE_HISTORY_DATA } from '../data/mockData';
import type { QueueHistoryRecord, QueueStatus } from '../types/portal';
import { exportToCsv } from '../utils/exportCsv';

const STATUS_PILLS: { value: 'all' | QueueStatus; label: string }[] = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'completed', label: 'รับบริการเสร็จสิ้น' },
  { value: 'missed', label: 'ข้ามคิว (Missed)' },
  { value: 'rescheduled', label: 'เลื่อน/ยกเลิกนัด' },
];

const CLINICS = [
  { value: 'all', label: 'ทุกคลินิก / แผนก' },
  { value: 'med', label: 'คลินิกอายุรกรรมทั่วไป' },
  { value: 'ortho', label: 'คลินิกศัลยกรรมกระดูกและข้อ' },
  { value: 'lab', label: 'ห้องเจาะเลือด (Lab)' },
  { value: 'pharmacy', label: 'ห้องจ่ายยา (Pharmacy)' },
];

export function HistoryPage() {
  const { selectedHospital, showToast } = usePortal();
  const [searchParams] = useSearchParams();
  const initialDept = searchParams.get('dept') || 'all';

  const [query, setQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState(initialDept);
  const [startDate, setStartDate] = useState('2026-12-09');
  const [endDate, setEndDate] = useState('2026-12-10');
  const [statusFilter, setStatusFilter] = useState<'all' | QueueStatus>('all');
  const [selectedRecord, setSelectedRecord] = useState<QueueHistoryRecord | null>(null);

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUEUE_HISTORY_DATA.filter((rec) => {
      if (selectedHospital.id !== 'hosp-all' && rec.hospitalId !== selectedHospital.id) {
        return false;
      }
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (deptFilter !== 'all' && rec.departmentKey !== deptFilter) return false;
      if (startDate && rec.dateOnly < startDate) return false;
      if (endDate && rec.dateOnly > endDate) return false;
      if (q) {
        return (
          rec.hn.toLowerCase().includes(q) ||
          rec.patientName.toLowerCase().includes(q) ||
          rec.cidMasked.toLowerCase().includes(q) ||
          rec.queueNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedHospital.id, query, deptFilter, startDate, endDate, statusFilter]);

  const getStatusBadge = (status: QueueStatus) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
            <CheckCircle2 className="h-3 w-3" />
            รับบริการเสร็จสิ้น
          </span>
        );
      case 'missed':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#EF4444]">
            <AlertCircle className="h-3 w-3" />
            ข้ามคิว (Missed)
          </span>
        );
      case 'rescheduled':
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">
            <SkipForward className="h-3 w-3" />
            เลื่อน/ยกเลิกนัด
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              ประวัติคิวและผู้รับบริการ (Patient &amp; Department Queue History)
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              ตรวจสอบเส้นทางการรับบริการย้อนหลัง (End-to-End Journey) ภายใต้การคุ้มครองข้อมูลส่วนบุคคล PDPA •{' '}
              {selectedHospital.name}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
              <Lock className="h-3.5 w-3.5 text-[#003B73]" />
              PDPA Masked Mode Active
            </span>
            <button
              type="button"
              onClick={() => {
                exportToCsv(
                  'r9-queue-history.csv',
                  [
                    'วัน-เวลา',
                    'เลขคิว',
                    'HN',
                    'ชื่อผู้ป่วย (Masked CID)',
                    'แผนก',
                    'ช่องทาง',
                    'เวลารอรวม (นาที)',
                    'สถานะ',
                  ],
                  filteredRecords.map((rec) => [
                    rec.dateTime,
                    rec.queueNumber,
                    rec.hn,
                    `${rec.patientName} (${rec.cidMasked})`,
                    rec.department,
                    rec.channel,
                    rec.totalWaitMinutes,
                    rec.status === 'completed'
                      ? 'รับบริการเสร็จสิ้น'
                      : rec.status === 'missed'
                        ? 'ข้ามคิว (Missed)'
                        : 'เลื่อน/ยกเลิกนัด',
                  ]),
                );
                showToast(
                  'ส่งออก CSV สำเร็จ',
                  `ดาวน์โหลดประวัติคิว ${filteredRecords.length} รายการเรียบร้อยแล้ว`,
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#003B73]" />
              ส่งออก CSV
            </button>
          </div>
        </div>

        {/* Unified Filter Bar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#E2E8F0] pt-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[240px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาด้วย HN, เลขคิว (OPD-0010), ชื่อ-สกุล หรือเลขบัตร..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50/70 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[#00856A] focus:bg-white focus:ring-2 focus:ring-[#00856A]/20"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="กรองตามคลินิกหรือแผนก"
              className="rounded-lg border border-[#E2E8F0] bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A] focus:bg-white"
            >
              {CLINICS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span>ตั้งแต่</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="วันที่เริ่มต้น"
                className="tabular-nums rounded-lg border border-[#E2E8F0] bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-[#00856A] focus:bg-white"
              />
              <span>ถึง</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="วันที่สิ้นสุด"
                className="tabular-nums rounded-lg border border-[#E2E8F0] bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-[#00856A] focus:bg-white"
              />
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_PILLS.map((pill) => (
              <button
                key={pill.value}
                type="button"
                onClick={() => setStatusFilter(pill.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  statusFilter === pill.value
                    ? 'bg-[#00856A] text-white'
                    : 'border border-[#E2E8F0] bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* History Data Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">วันที่-เวลา</th>
                <th className="px-4 py-3">เลขคิว</th>
                <th className="px-4 py-3">HN / ชื่อผู้ป่วย (PDPA)</th>
                <th className="px-4 py-3">แผนก / คลินิก</th>
                <th className="px-4 py-3">ช่องทาง</th>
                <th className="px-4 py-3 text-right">เวลารอคอยรวม</th>
                <th className="px-4 py-3">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    <FileSearch className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    ไม่พบประวัติคิวที่ตรงกับเงื่อนไขการค้นหา
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    onClick={() => setSelectedRecord(rec)}
                    className="cursor-pointer transition hover:bg-sky-50/50"
                  >
                    <td className="tabular-nums px-4 py-3.5 text-xs text-slate-600">
                      {rec.dateTime}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 font-bold text-[#003B73]">
                      {rec.queueNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{rec.patientName}</p>
                      <p className="tabular-nums text-xs text-slate-500">
                        HN: {rec.hn} • CID: {rec.cidMasked}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{rec.department}</td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        {rec.channel}
                      </span>
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-right font-semibold text-slate-800">
                      {rec.totalWaitMinutes > 0 ? `${rec.totalWaitMinutes} นาที` : '—'}
                    </td>
                    <td className="px-4 py-3.5">{getStatusBadge(rec.status)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-[#E2E8F0] bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
          คลิกที่แถวรายการเพื่อดู Timeline การรับบริการทีละขั้นตอน (Step-by-Step Service Journey)
        </div>
      </div>

      {/* Interactive Right-Side Slide-Over Drawer */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSelectedRecord(null)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E2E8F0] bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E2E8F0] px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="tabular-nums rounded bg-[#003B73] px-2 py-0.5 text-xs font-bold text-white">
                    {selectedRecord.queueNumber}
                  </span>
                  {getStatusBadge(selectedRecord.status)}
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900">
                  {selectedRecord.patientName}
                </h3>
                <p className="tabular-nums text-xs text-slate-500">
                  HN: {selectedRecord.hn} • เลขบัตร (PDPA): {selectedRecord.cidMasked}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="ปิดรายละเอียด"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {/* Summary Box */}
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E2E8F0] bg-slate-50 p-3.5 text-xs">
                <div>
                  <p className="text-slate-500">แผนก / คลินิก</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{selectedRecord.department}</p>
                </div>
                <div>
                  <p className="text-slate-500">แพทย์ผู้ตรวจ</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{selectedRecord.doctorName}</p>
                </div>
                <div>
                  <p className="text-slate-500">ช่องทางนัดหมาย</p>
                  <p className="mt-0.5 font-semibold text-slate-900">{selectedRecord.channel}</p>
                </div>
                <div>
                  <p className="text-slate-500">เวลารอคอยรวม</p>
                  <p className="tabular-nums mt-0.5 font-semibold text-slate-900">
                    {selectedRecord.totalWaitMinutes > 0
                      ? `${selectedRecord.totalWaitMinutes} นาที`
                      : 'ไม่มีการรอคิว'}
                  </p>
                </div>
              </div>

              {/* Step-by-step Service Timeline */}
              <div className="mt-6">
                <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Clock className="h-4 w-4 text-[#00856A]" />
                  ไทม์ไลน์การรับบริการ (Service Journey)
                </h4>

                <ol className="relative ml-2.5 space-y-5 border-l-2 border-slate-200 pl-5">
                  {selectedRecord.timeline.map((step, idx) => {
                    const dotColor =
                      step.status === 'done'
                        ? 'bg-[#10B981] ring-emerald-100'
                        : step.status === 'warning'
                          ? 'bg-[#F59E0B] ring-amber-100'
                          : 'bg-[#EF4444] ring-red-100';

                    return (
                      <li key={idx} className="relative">
                        <span
                          className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ${dotColor}`}
                        />
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">{step.step}</p>
                          <span className="tabular-nums shrink-0 text-xs font-medium text-[#003B73]">
                            {step.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{step.detail}</p>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Patient Satisfaction Feedback Card (Web App) */}
              {selectedRecord.patientFeedback && (
                <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50/60 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      ผลประเมินความพึงพอใจผ่าน Web App
                    </p>
                    <span className="tabular-nums inline-flex items-center gap-1 rounded-full border border-amber-200 bg-white px-2 py-0.5 text-[11px] font-bold text-amber-700">
                      {selectedRecord.patientFeedback.rating.toFixed(1)} / 5.0
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= selectedRecord.patientFeedback!.rating
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                    <span className="tabular-nums ml-2 text-[10px] text-slate-500">
                      {selectedRecord.patientFeedback.submittedAt}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    &ldquo;{selectedRecord.patientFeedback.comment}&rdquo;
                  </p>
                </div>
              )}

              {/* Access Audit Log Note */}
              <div className="mt-6 rounded-lg border border-sky-200 bg-sky-50/70 p-3.5">
                <div className="flex items-start gap-2.5">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
                  <div>
                    <p className="text-xs font-semibold text-[#003B73]">
                      Access Audit Log (PDPA Compliance)
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">{selectedRecord.auditNote}</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
