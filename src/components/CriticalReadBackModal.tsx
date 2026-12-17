import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Pill,
  PhoneCall,
  ShieldAlert,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { CRITICAL_LAB_SOP_RULES } from '../data/criticalLabSopData';
import type { CriticalCommunicationLog } from '../types/portal';

interface CriticalReadBackModalProps {
  log: CriticalCommunicationLog | null;
  onClose: () => void;
}

type PrecautionTab = 'drugDrug' | 'drugClass' | 'drugLab' | 'drugDisease' | 'drugPatient';

const PRECAUTION_TABS: { key: PrecautionTab; label: string }[] = [
  { key: 'drugDrug', label: 'ยากับยา' },
  { key: 'drugClass', label: 'ยากับกลุ่มยา' },
  { key: 'drugLab', label: 'ยากับแล็บ' },
  { key: 'drugDisease', label: 'ยากับโรค' },
  { key: 'drugPatient', label: 'ยากับผู้ป่วย' },
];

export function CriticalReadBackModal({ log, onClose }: CriticalReadBackModalProps) {
  const { user, confirmCriticalReadBack } = usePortal();

  const [specimenVerified, setSpecimenVerified] = useState(false);
  const [receiverName, setReceiverName] = useState('');
  const [patientNameChecked, setPatientNameChecked] = useState(false);
  const [hnChecked, setHnChecked] = useState(false);
  const [labNameChecked, setLabNameChecked] = useState(false);
  const [valueChecked, setValueChecked] = useState(false);
  const [pharmacyConsulted, setPharmacyConsulted] = useState(false);
  const [pharmacyNote, setPharmacyNote] = useState('');
  const [activePrecautionTab, setActivePrecautionTab] = useState<PrecautionTab>('drugDrug');

  useEffect(() => {
    if (!log) return;
    setSpecimenVerified(log.specimenVerified);
    setReceiverName(log.receiverName ?? `${user.name} (${log.wardOrDept})`);
    setPatientNameChecked(log.readBackChecklist.patientName);
    setHnChecked(log.readBackChecklist.hn);
    setLabNameChecked(log.readBackChecklist.labName);
    setValueChecked(log.readBackChecklist.valueAndUnit);
    setPharmacyConsulted(log.pharmacyConsulted);
    setPharmacyNote(log.pharmacyNote ?? '');
    setActivePrecautionTab('drugDrug');
  }, [log, user.name]);

  useEffect(() => {
    if (!log) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [log, onClose]);

  if (!log) return null;

  const rule =
    CRITICAL_LAB_SOP_RULES.find((r) => r.id === log.sopRuleId) ?? CRITICAL_LAB_SOP_RULES[0];

  const allReadBackChecked =
    patientNameChecked && hnChecked && labNameChecked && valueChecked;

  const canSubmit = allReadBackChecked && receiverName.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    confirmCriticalReadBack(log.id, {
      receiverName: receiverName.trim(),
      specimenVerified,
      readBackChecklist: {
        patientName: patientNameChecked,
        hn: hnChecked,
        labName: labNameChecked,
        valueAndUnit: valueChecked,
      },
      pharmacyConsulted,
      pharmacyNote,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="critical-readback-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-red-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Critical Alert Header */}
        <div className="flex items-start justify-between gap-3 bg-[#EF4444] px-5 py-4 text-white">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
              <AlertOctagon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  SOP-LAB-PHARM-001
                </span>
                <span className="tabular-nums text-xs font-medium text-red-100">
                  {log.id} • พบผลเวลา {log.detectedTime} น.
                </span>
              </div>
              <h2 id="critical-readback-title" className="mt-1 text-base font-bold sm:text-lg">
                แจ้งเตือนค่าวิกฤต &amp; ยืนยัน Read-Back: {log.testName}
              </h2>
              <p className="mt-0.5 text-xs text-red-50">
                {log.patientName} (HN: {log.hn} • {log.cidMasked}) • {log.hospitalName} ({log.wardOrDept})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="rounded-lg p-1.5 text-red-100 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Top TAT Banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-red-200 bg-red-50/80 px-5 py-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-red-800">
            <Clock className="h-4 w-4 text-[#EF4444]" />
            เป้าหมาย HA / ISO 15189: โทรแจ้งและยืนยัน Read-back ภายใน 15 นาที
          </span>
          <span className="tabular-nums rounded-full border border-red-300 bg-white px-2.5 py-0.5 font-bold text-[#EF4444]">
            ค่าวิกฤต: {log.criticalValueText}
          </span>
        </div>

        {/* Scrollable SOP 4-Step Form */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* STEP 1: Verify & Repeat */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#003B73] text-xs font-bold text-white">
                1
              </span>
              <h3 className="text-sm font-bold text-[#003B73]">
                Verify &amp; Repeat (0–5 นาที) — ตรวจสอบคุณภาพสิ่งส่งตรวจและยืนยันผล
              </h3>
            </div>

            <ul className="mt-3 space-y-1.5 pl-8 text-xs text-slate-700">
              {rule.immediateActions.map((act, idx) => (
                <li key={idx} className="list-disc">
                  {act}
                </li>
              ))}
            </ul>

            <label className="mt-3 ml-8 flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={specimenVerified}
                onChange={(e) => setSpecimenVerified(e.target.checked)}
                className="h-4 w-4 accent-[#00856A]"
              />
              <FlaskConical className="h-4 w-4 shrink-0 text-[#003B73]" />
              <span>
                ตรวจเช็กสิ่งส่งตรวจไม่พบ Hemolysis / Clot / สารน้ำปนเปื้อน และตรวจซ้ำยืนยันผลแล้ว
              </span>
            </label>
          </section>

          {/* STEP 2: Notify & Read-back (4 Mandatory Checkboxes) */}
          <section className="rounded-xl border border-red-200 bg-white p-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EF4444] text-xs font-bold text-white">
                  2
                </span>
                <h3 className="text-sm font-bold text-slate-900">
                  Notify &amp; Read-back (ภายใน 15 นาที) — ทวนสอบครบ 4 รายการ
                </h3>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  allReadBackChecked
                    ? 'bg-emerald-50 text-[#00856A]'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {allReadBackChecked ? 'ทวนสอบครบ 4/4 รายการแล้ว' : 'บังคับติ๊กครบ 4 รายการ'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  ผู้แจ้ง (ห้องปฏิบัติการ Lab)
                </label>
                <input
                  type="text"
                  value={log.notifierName}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600"
                />
              </div>
              <div>
                <label
                  htmlFor="critical-receiver-name"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  ผู้รับแจ้ง (Ward / หน่วยงาน) <span className="text-[#EF4444]">*</span>
                </label>
                <div className="relative">
                  <PhoneCall className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="critical-receiver-name"
                    type="text"
                    required
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    placeholder="เช่น พว.สมหญิง (ER)"
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
                  />
                </div>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 text-xs transition hover:border-[#00856A]/50">
                <input
                  type="checkbox"
                  checked={patientNameChecked}
                  onChange={(e) => setPatientNameChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#00856A]"
                />
                <span>
                  <strong className="block text-slate-900">1. ทวนสอบชื่อ-สกุลผู้ป่วย</strong>
                  <span className="text-slate-600">{log.patientName}</span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 text-xs transition hover:border-[#00856A]/50">
                <input
                  type="checkbox"
                  checked={hnChecked}
                  onChange={(e) => setHnChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#00856A]"
                />
                <span>
                  <strong className="block text-slate-900">2. ทวนสอบเลข HN</strong>
                  <span className="tabular-nums text-slate-600">{log.hn}</span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 text-xs transition hover:border-[#00856A]/50">
                <input
                  type="checkbox"
                  checked={labNameChecked}
                  onChange={(e) => setLabNameChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#00856A]"
                />
                <span>
                  <strong className="block text-slate-900">3. ทวนสอบชื่อรายการตรวจ Lab</strong>
                  <span className="text-slate-600">{log.testName}</span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 text-xs transition hover:border-[#00856A]/50">
                <input
                  type="checkbox"
                  checked={valueChecked}
                  onChange={(e) => setValueChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#00856A]"
                />
                <span>
                  <strong className="block text-slate-900">4. ทวนสอบค่าผลตรวจและหน่วย</strong>
                  <span className="tabular-nums font-semibold text-[#EF4444]">
                    {log.criticalValueText}
                  </span>
                </span>
              </label>
            </div>
          </section>

          {/* STEP 3: Clinical & Pharmacy Action */}
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00856A] text-xs font-bold text-white">
                3
              </span>
              <h3 className="text-sm font-bold text-slate-900">
                Clinical &amp; Pharmacy Decision Support — ข้อควรระวังด้านยา
              </h3>
            </div>

            {/* Drug Chips */}
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#00856A]">
                  <Pill className="h-3.5 w-3.5" />
                  ยารักษา / ยาต้านพิษ (Treatment / Antidotes)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rule.treatmentDrugs.map((drug) => (
                    <span
                      key={drug}
                      className="rounded-md border border-emerald-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                    >
                      {drug}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-red-200 bg-red-50/50 p-3">
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#EF4444]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  ยาสาเหตุที่ต้องเฝ้าระวัง / หยุดใช้ (Causative Drugs)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rule.causativeDrugs.map((drug) => (
                    <span
                      key={drug}
                      className="rounded-md border border-red-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-red-700"
                    >
                      {drug}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 5-Dimension Precaution Tabs */}
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-2">
                {PRECAUTION_TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActivePrecautionTab(t.key)}
                    className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                      activePrecautionTab === t.key
                        ? 'bg-[#003B73] text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                {rule.pharmacyPrecautions[activePrecautionTab]}
              </p>
            </div>

            <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-800">
              <input
                type="checkbox"
                checked={pharmacyConsulted}
                onChange={(e) => setPharmacyConsulted(e.target.checked)}
                className="h-4 w-4 accent-[#00856A]"
              />
              <span>ประสานเภสัชกรคลินิกตรวจสอบปฏิกิริยาของยา / ปรับขนาดยาตามค่าไต-ตับแล้ว</span>
            </label>

            <textarea
              rows={2}
              value={pharmacyNote}
              onChange={(e) => setPharmacyNote(e.target.value)}
              placeholder="บันทึกเพิ่มเติมด้านเภสัชกรรมคลินิกหรือคำสั่งแพทย์ (ถ้ามี)..."
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
            />
          </section>

          {/* Footer Submit (Step 4: Record) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <ClipboardCheck className="h-4 w-4 text-[#003B73]" />
              Step 4: บันทึกลงระบบ LIS/HIS และ PDPA Audit Log อัตโนมัติ
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={!canSubmit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00856A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006f58] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                ยืนยัน Read-back และบันทึกลงระบบ
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
