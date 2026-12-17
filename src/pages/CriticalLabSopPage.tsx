import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  FileSpreadsheet,
  Pill,
  Search,
  ShieldAlert,
  Siren,
} from 'lucide-react';
import { CriticalReadBackModal } from '../components/CriticalReadBackModal';
import { usePortal } from '../context/PortalContext';
import {
  CRITICAL_LAB_CATEGORIES,
  CRITICAL_LAB_SOP_RULES,
  SOP_STANDARD_STEPS,
} from '../data/criticalLabSopData';
import type { CriticalCommunicationLog, CriticalLabCategory } from '../types/portal';
import { exportToCsv } from '../utils/exportCsv';

type PageTab = 'active' | 'log' | 'manual';

export function CriticalLabSopPage() {
  const { criticalLogs, showToast } = usePortal();

  const [activeTab, setActiveTab] = useState<PageTab>('active');
  const [selectedAlert, setSelectedAlert] = useState<CriticalCommunicationLog | null>(null);

  // Tab 2: Log search & status filter
  const [logQuery, setLogQuery] = useState('');
  const [logStatusFilter, setLogStatusFilter] = useState<'all' | 'pending' | 'confirmed'>('all');

  // Tab 3: SOP Manual search & category filter
  const [sopQuery, setSopQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ทั้งหมด' | CriticalLabCategory>('ทั้งหมด');
  const [expandedRuleId, setExpandedRuleId] = useState<string>('sop-k');

  const pendingLogs = useMemo(
    () => criticalLogs.filter((c) => c.status !== 'readback_confirmed'),
    [criticalLogs],
  );

  const confirmedLogs = useMemo(
    () => criticalLogs.filter((c) => c.status === 'readback_confirmed'),
    [criticalLogs],
  );

  const tat15PassRate = useMemo(() => {
    if (confirmedLogs.length === 0) return 100;
    const within15 = confirmedLogs.filter((c) => (c.tatMinutes ?? 0) <= 15).length;
    return Number(((within15 / confirmedLogs.length) * 100).toFixed(1));
  }, [confirmedLogs]);

  const pharmacyConsultedCount = useMemo(
    () => criticalLogs.filter((c) => c.pharmacyConsulted).length,
    [criticalLogs],
  );

  const filteredLogs = useMemo(() => {
    const q = logQuery.trim().toLowerCase();
    return criticalLogs.filter((item) => {
      if (logStatusFilter === 'pending' && item.status === 'readback_confirmed') return false;
      if (logStatusFilter === 'confirmed' && item.status !== 'readback_confirmed') return false;
      if (!q) return true;
      return (
        item.patientName.toLowerCase().includes(q) ||
        item.hn.toLowerCase().includes(q) ||
        item.testName.toLowerCase().includes(q) ||
        item.wardOrDept.toLowerCase().includes(q) ||
        item.hospitalName.toLowerCase().includes(q)
      );
    });
  }, [criticalLogs, logQuery, logStatusFilter]);

  const filteredRules = useMemo(() => {
    const q = sopQuery.trim().toLowerCase();
    return CRITICAL_LAB_SOP_RULES.filter((rule) => {
      if (selectedCategory !== 'ทั้งหมด' && rule.category !== selectedCategory) return false;
      if (!q) return true;
      const haystack = [
        rule.testName,
        rule.category,
        rule.criticalCriteria,
        ...rule.treatmentDrugs,
        ...rule.causativeDrugs,
        rule.pharmacyPrecautions.drugDrug,
        rule.pharmacyPrecautions.drugClass,
        rule.pharmacyPrecautions.drugLab,
        rule.pharmacyPrecautions.drugDisease,
        rule.pharmacyPrecautions.drugPatient,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [sopQuery, selectedCategory]);

  const handleExportCsv = () => {
    const headers = [
      'รหัส',
      'วันที่',
      'เวลาพบผล',
      'ชื่อ-สกุลผู้ป่วย',
      'HN',
      'หอผู้ป่วย/แผนก',
      'โรงพยาบาล',
      'รายการตรวจและค่าที่พบ',
      'เวลาที่โทรแจ้ง',
      'TAT (นาที)',
      'ผู้แจ้ง (Lab)',
      'ผู้รับแจ้ง (Ward)',
      'Read-back',
      'บันทึกเภสัชกรรม',
    ];
    const rows = filteredLogs.map((r) => [
      r.id,
      r.date,
      r.detectedTime,
      r.patientName,
      r.hn,
      r.wardOrDept,
      r.hospitalName,
      `${r.testName}: ${r.criticalValueText}`,
      r.notifiedTime ?? 'รอแจ้ง',
      r.tatMinutes ?? '-',
      r.notifierName,
      r.receiverName ?? 'รอรับแจ้ง',
      r.readBackVerified ? 'ยืนยันครบ 4 รายการ' : 'รอดำเนินการ',
      r.pharmacyNote ?? '-',
    ]);
    exportToCsv('r9-critical-lab-log.csv', headers, rows);
    showToast('ส่งออกสมุดบันทึกค่าวิกฤตสำเร็จ', `บันทึกไฟล์ r9-critical-lab-log.csv (${rows.length} รายการ)`);
  };

  // Simulated elapsed minutes for pending items relative to 11:12 reference
  const getSimulatedElapsed = (detectedTime: string) => {
    const [h, m] = detectedTime.split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return 6;
    const diff = 11 * 60 + 12 - (h * 60 + m);
    return diff > 0 && diff < 60 ? diff : 6;
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-[#EF4444]">
              SOP-LAB-PHARM-001
            </span>
            <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#003B73]">
              HA Patient Safety Goals • ISO 15189
            </span>
          </div>
          <h2 className="mt-2 text-lg font-bold text-slate-900">
            ระบบรายงานค่าวิกฤตทางห้องปฏิบัติการและสนับสนุนการตัดสินใจด้านเภสัชกรรม
          </h2>
          <p className="mt-0.5 text-xs text-slate-600">
            เป้าหมายรายงานและทวนสอบ (Read-back) ภายใน 15 นาที พร้อมคู่มือปฏิกิริยาระหว่างยาและ Antidotes 7 หมวด 17 รายการ
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs font-semibold text-[#00856A]">
          <Clock className="h-4 w-4" />
          <span>SLA Target: Notify &amp; Read-back ≤ 15 นาที</span>
        </div>
      </div>

      {/* Top 3 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div
          className={`rounded-xl border p-4 shadow-sm ${
            pendingLogs.length > 0
              ? 'border-red-300 bg-white ring-1 ring-red-100'
              : 'border-slate-200/80 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">เคสค่าวิกฤตรอดำเนินการ</p>
            <div className="rounded-lg bg-red-50 p-1.5 text-[#EF4444]">
              <Siren className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2 text-3xl font-bold text-[#EF4444]">
            {pendingLogs.length} เคส
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {pendingLogs.length > 0
              ? 'ต้องยืนยัน Read-back ครบ 4 รายการภายใน 15 นาที'
              : 'ไม่มีเคสค่าวิกฤตค้างดำเนินการ'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">
              อัตราการรายงานภายใน TAT 15 นาที
            </p>
            <div className="rounded-lg bg-emerald-50 p-1.5 text-[#00856A]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2 text-3xl font-bold text-[#00856A]">
            {tat15PassRate}%
          </p>
          <p className="tabular-nums mt-1 text-xs text-slate-600">
            ยืนยันแล้ว {confirmedLogs.length} เคส • เป้าหมาย HA / ISO 15189 ≥ 95%
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">เคสประสานเภสัชกรคลินิกแล้ว</p>
            <div className="rounded-lg bg-sky-50 p-1.5 text-[#003B73]">
              <Pill className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2 text-3xl font-bold text-[#003B73]">
            {pharmacyConsultedCount} เคส
          </p>
          <p className="mt-1 text-xs text-slate-600">
            ตรวจสอบ Drug Interaction, Renal Dosing &amp; Antidote แล้ว
          </p>
        </div>
      </div>

      {/* 3 Clean Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('active')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'active'
              ? 'border-[#EF4444] text-[#EF4444]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertOctagon className="h-4 w-4" />
          แจ้งเตือนค่าวิกฤต (Active Queue &amp; Read-Back)
          {pendingLogs.length > 0 && (
            <span className="tabular-nums rounded-full bg-[#EF4444] px-2 py-0.5 text-[10px] font-bold text-white">
              {pendingLogs.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('log')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'log'
              ? 'border-[#003B73] text-[#003B73]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          สมุดบันทึกการรายงานค่าวิกฤต (Communication Log)
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('manual')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
            activeTab === 'manual'
              ? 'border-[#00856A] text-[#00856A]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpenCheck className="h-4 w-4" />
          คู่มือเกณฑ์ค่าวิกฤตและเภสัชกรรม (SOP-LAB-PHARM-001)
        </button>
      </div>

      {/* TAB 1: Active Queue & Read-Back */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          {pendingLogs.length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-10 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#00856A]" />
              <h3 className="mt-3 text-base font-bold text-slate-900">
                ยืนยัน Read-back ค่าวิกฤตครบทุกรายการแล้ว
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                สามารถตรวจสอบประวัติย้อนหลังได้ที่แท็บ &ldquo;สมุดบันทึกการรายงานค่าวิกฤต&rdquo;
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {pendingLogs.map((item) => {
                const rule =
                  CRITICAL_LAB_SOP_RULES.find((r) => r.id === item.sopRuleId) ??
                  CRITICAL_LAB_SOP_RULES[0];
                const elapsed = getSimulatedElapsed(item.detectedTime);
                const pct = Math.min(100, Math.round((elapsed / 15) * 100));
                const isNearDeadline = elapsed >= 10;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-xl border border-red-200 bg-white p-5 shadow-sm ring-1 ring-red-100/70"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                              ค่าวิกฤต (Critical)
                            </span>
                            <span className="tabular-nums text-xs font-medium text-slate-500">
                              {item.id} • พบผล {item.detectedTime} น.
                            </span>
                          </div>
                          <h3 className="mt-2 text-base font-bold text-slate-900">
                            {item.patientName}{' '}
                            <span className="tabular-nums text-xs font-normal text-slate-500">
                              (HN: {item.hn})
                            </span>
                          </h3>
                          <p className="tabular-nums text-xs text-slate-600">
                            {item.cidMasked} • {item.hospitalName} •{' '}
                            <strong className="text-[#003B73]">{item.wardOrDept}</strong>
                          </p>
                        </div>

                        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-right">
                          <p className="text-[11px] font-semibold text-red-700">{item.testName}</p>
                          <p className="tabular-nums text-sm font-bold text-[#EF4444]">
                            {item.criticalValueText}
                          </p>
                        </div>
                      </div>

                      {/* 15-min SLA Elapsed Bar */}
                      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700">
                            ระยะเวลาตั้งแต่พบผลเทียบเกณฑ์ 15 นาที
                          </span>
                          <span
                            className={`tabular-nums font-bold ${
                              isNearDeadline ? 'text-[#EF4444]' : 'text-[#F59E0B]'
                            }`}
                          >
                            ผ่านไป {elapsed} / 15 นาที
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isNearDeadline ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* Quick Drug Summary */}
                      <div className="mt-3 grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
                        <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/40 p-2.5">
                          <p className="font-bold text-[#00856A]">ยารักษา / Antidotes:</p>
                          <p className="mt-0.5 text-slate-700">
                            {rule.treatmentDrugs.slice(0, 3).join(', ')}
                          </p>
                        </div>
                        <div className="rounded-lg border border-red-200/80 bg-red-50/40 p-2.5">
                          <p className="font-bold text-[#EF4444]">ยาสาเหตุที่ต้องระวัง:</p>
                          <p className="mt-0.5 text-slate-700">
                            {rule.causativeDrugs.slice(0, 3).join(', ')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <span className="text-[11px] text-slate-500">
                        ผู้แจ้ง (Lab): <strong className="text-slate-700">{item.notifierName}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedAlert(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#00856A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006f58]"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        ดำเนินการตาม SOP &amp; ยืนยัน Read-back
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: 10-Column SOP Communication Log */}
      {activeTab === 'log' && (
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-1 flex-wrap items-center gap-2">
              <div className="relative min-w-[240px] flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={logQuery}
                  onChange={(e) => setLogQuery(e.target.value)}
                  placeholder="ค้นหาชื่อผู้ป่วย, HN, รายการตรวจ หรือหอผู้ป่วย..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#00856A] focus:bg-white"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: 'all', label: 'ทั้งหมด' },
                    { key: 'pending', label: 'รอดำเนินการ' },
                    { key: 'confirmed', label: 'Read-back สำเร็จ' },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setLogStatusFilter(pill.key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      logStatusFilter === pill.key
                        ? 'bg-[#003B73] text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#003B73]" />
              ส่งออก CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">วันที่</th>
                  <th className="px-3 py-2.5">เวลาพบผล</th>
                  <th className="px-3 py-2.5">ชื่อ-สกุลผู้ป่วย</th>
                  <th className="px-3 py-2.5">HN</th>
                  <th className="px-3 py-2.5">หอผู้ป่วย/แผนก</th>
                  <th className="px-3 py-2.5">รายการตรวจและค่าที่พบ</th>
                  <th className="px-3 py-2.5">เวลาที่โทรแจ้ง</th>
                  <th className="px-3 py-2.5">ผู้แจ้ง (Lab)</th>
                  <th className="px-3 py-2.5">ผู้รับแจ้ง (Ward)</th>
                  <th className="px-3 py-2.5">Read-back</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLogs.map((row) => {
                  const isConfirmed = row.status === 'readback_confirmed';
                  const tatOk = (row.tatMinutes ?? 0) <= 15;
                  return (
                    <tr key={row.id} className="transition hover:bg-slate-50/70">
                      <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-slate-700">
                        {row.date}
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-3 py-2.5 font-semibold text-slate-800">
                        {row.detectedTime} น.
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-900">{row.patientName}</p>
                        <p className="tabular-nums text-[10px] text-slate-500">{row.cidMasked}</p>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-3 py-2.5 text-slate-700">
                        {row.hn}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-[#003B73]">{row.wardOrDept}</p>
                        <p className="text-[10px] text-slate-500">{row.hospitalName}</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-slate-900">{row.testName}</p>
                        <p className="tabular-nums font-semibold text-[#EF4444]">
                          {row.criticalValueText}
                        </p>
                      </td>
                      <td className="tabular-nums whitespace-nowrap px-3 py-2.5">
                        {row.notifiedTime ? (
                          <div className="space-y-0.5">
                            <span className="font-semibold text-slate-800">
                              {row.notifiedTime} น.
                            </span>
                            {row.tatMinutes !== undefined && (
                              <span
                                className={`block w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  tatOk
                                    ? 'bg-emerald-50 text-[#00856A]'
                                    : 'bg-red-50 text-[#EF4444]'
                                }`}
                              >
                                TAT {row.tatMinutes} น.
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-amber-700 font-semibold">รอโทรแจ้ง</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">{row.notifierName}</td>
                      <td className="px-3 py-2.5 text-slate-700">
                        {row.receiverName ?? (
                          <span className="text-slate-400">— รอผู้รับแจ้ง —</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5">
                        {isConfirmed ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#00856A]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            ครบ 4 รายการ
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setSelectedAlert(row)}
                            className="rounded-lg bg-[#EF4444] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-red-600"
                          >
                            ทวนสอบ
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: SOP-LAB-PHARM-001 Clinical & Pharmacy Reference */}
      {activeTab === 'manual' && (
        <div className="space-y-4">
          {/* 4 Core Steps Banner */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {SOP_STANDARD_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#003B73] text-xs font-bold text-white">
                    {s.step}
                  </span>
                  <h3 className="text-xs font-bold text-[#003B73]">{s.title}</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{s.description}</p>
              </div>
            ))}
          </div>

          {/* Search & Category Filter */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[260px] flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={sopQuery}
                  onChange={(e) => setSopQuery(e.target.value)}
                  placeholder="ค้นหาชื่อ Lab, ชื่อยา (เช่น Warfarin, Metformin, KCl, NAC)..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-[#00856A] focus:bg-white"
                />
              </div>
              <span className="tabular-nums text-xs font-semibold text-slate-600">
                พบ {filteredRules.length} / {CRITICAL_LAB_SOP_RULES.length} รายการ
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(['ทั้งหมด', ...CRITICAL_LAB_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? 'bg-[#00856A] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Expandable SOP Rules List */}
          <div className="space-y-3">
            {filteredRules.map((rule) => {
              const isExpanded = expandedRuleId === rule.id;
              return (
                <div
                  key={rule.id}
                  className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xs"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedRuleId(isExpanded ? '' : rule.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition hover:bg-slate-50/70"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[10px] font-bold text-[#003B73]">
                          {rule.category}
                        </span>
                        <h3 className="text-sm font-bold text-slate-900">{rule.testName}</h3>
                      </div>
                      <p className="tabular-nums mt-1 text-xs font-semibold text-[#EF4444]">
                        เกณฑ์ค่าวิกฤต: {rule.criticalCriteria}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="hidden flex-wrap gap-1 sm:flex">
                        {rule.departments.slice(0, 4).map((d) => (
                          <span
                            key={d}
                            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="space-y-4 border-t border-slate-100 bg-[#F8FAFC] p-5 text-xs">
                      {/* Immediate Actions */}
                      <div>
                        <p className="font-bold text-[#003B73]">แนวทางปฏิบัติเร่งด่วน (Immediate Actions)</p>
                        <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-slate-700">
                          {rule.immediateActions.map((act, idx) => (
                            <li key={idx}>{act}</li>
                          ))}
                        </ol>
                      </div>

                      {/* Drugs */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-emerald-200 bg-white p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 font-bold text-[#00856A]">
                            <Pill className="h-3.5 w-3.5" />
                            ยารักษา / ยาต้านพิษ (Treatment / Antidotes)
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {rule.treatmentDrugs.map((d) => (
                              <span
                                key={d}
                                className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                              >
                                {d}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-lg border border-red-200 bg-white p-3">
                          <p className="mb-1.5 flex items-center gap-1.5 font-bold text-[#EF4444]">
                            <ShieldAlert className="h-3.5 w-3.5" />
                            ยาสาเหตุที่ต้องเฝ้าระวัง / หยุดใช้
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {rule.causativeDrugs.map((d) => (
                              <span
                                key={d}
                                className="rounded bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700"
                              >
                                {d}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* 5-Dimension Pharmacy Precautions */}
                      <div className="rounded-lg border border-slate-200 bg-white p-3.5">
                        <p className="mb-2 font-bold text-slate-900">
                          ข้อควรระวังด้านเภสัชกรรม 5 มิติ (Clinical Pharmacy Precautions)
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <div>
                            <span className="font-bold text-[#003B73]">1. ยากับยา: </span>
                            <span className="text-slate-700">{rule.pharmacyPrecautions.drugDrug}</span>
                          </div>
                          <div>
                            <span className="font-bold text-[#003B73]">2. ยากับกลุ่มยา: </span>
                            <span className="text-slate-700">{rule.pharmacyPrecautions.drugClass}</span>
                          </div>
                          <div>
                            <span className="font-bold text-[#003B73]">3. ยากับแล็บ: </span>
                            <span className="text-slate-700">{rule.pharmacyPrecautions.drugLab}</span>
                          </div>
                          <div>
                            <span className="font-bold text-[#003B73]">4. ยากับโรค: </span>
                            <span className="text-slate-700">{rule.pharmacyPrecautions.drugDisease}</span>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="font-bold text-[#003B73]">5. ยากับผู้ป่วย: </span>
                            <span className="text-slate-700">{rule.pharmacyPrecautions.drugPatient}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Critical Action & Read-Back Modal */}
      <CriticalReadBackModal
        log={selectedAlert}
        onClose={() => setSelectedAlert(null)}
      />
    </div>
  );
}
