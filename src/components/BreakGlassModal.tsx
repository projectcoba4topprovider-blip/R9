import React, { useState } from 'react';
import { AlertTriangle, KeyRound, ShieldAlert, X } from 'lucide-react';
import type { CrossLabPatient } from '../types/portal';

interface BreakGlassModalProps {
  patient: CrossLabPatient;
  onClose: () => void;
  onConfirm: (reason: string) => void;
}

const EMERGENCY_REASONS = [
  'ผู้ป่วยหมดสติในห้องฉุกเฉิน (ER)',
  'ภาวะวิกฤตหัวใจและหลอดเลือด (STEMI / Stroke Fast Track)',
  'อุบัติเหตุฉุกเฉินต้องผ่าตัดด่วน',
  'อาการแพ้ยาหรือภาวะแทรกซ้อนรุนแรงเฉียบพลัน',
];

export function BreakGlassModal({ patient, onClose, onConfirm }: BreakGlassModalProps) {
  const [selectedPreset, setSelectedPreset] = useState(EMERGENCY_REASONS[0]);
  const [customNote, setCustomNote] = useState('');
  const [pin, setPin] = useState('482910');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = customNote.trim()
      ? `${selectedPreset} — ${customNote.trim()}`
      : selectedPreset;
    if (!finalReason) {
      setError('กรุณาระบุเหตุผลความจำเป็นเร่งด่วนในการเข้าถึงข้อมูล');
      return;
    }
    if (pin.trim().length < 6) {
      setError('กรุณากรอกรหัส 2FA PIN 6 หลักให้ครบถ้วน');
      return;
    }
    setError('');
    onConfirm(finalReason);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg overflow-hidden rounded-xl border border-red-200 bg-white shadow-2xl"
      >
        {/* Red Warning Header */}
        <div className="flex items-start justify-between border-b border-red-200 bg-[#EF4444] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/15">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                ยืนยันการเข้าถึงข้อมูลฉุกเฉิน (Break-Glass)
              </h3>
              <p className="text-xs text-red-100">
                ผู้ป่วย: {patient.name} • CID: {patient.cidMasked}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-red-100 hover:bg-white/15 hover:text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* PDPA Immediate Alert Notice */}
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#EF4444]" />
            <div>
              <p className="font-semibold">คำเตือนนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)</p>
              <p className="mt-0.5 leading-relaxed text-red-800">
                การเข้าถึงแบบฉุกเฉินจะถูกบันทึกเลขใบประกอบวิชาชีพ เวลา และเหตุผล
                พร้อมส่งแจ้งเตือนทันทีไปยังเจ้าหน้าที่ DPO ของโรงพยาบาล และผู้ป่วยทาง LINE / SMS
                (สิทธิ์ชั่วคราว 2 ชั่วโมง)
              </p>
            </div>
          </div>

          {/* Emergency Reason */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              เหตุผลความจำเป็นทางการแพทย์เร่งด่วน <span className="text-[#EF4444]">*</span>
            </label>
            <select
              value={selectedPreset}
              onChange={(e) => setSelectedPreset(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none focus:border-[#EF4444]"
            >
              {EMERGENCY_REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              รายละเอียดเพิ่มเติม (ถ้ามี)
            </label>
            <textarea
              rows={2}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="เช่น ห้องฉุกเฉินเตียง 3 ต้องการดูค่า Creatinine / K+ ก่อนให้สารน้ำ..."
              className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#EF4444]"
            />
          </div>

          {/* 2FA PIN */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              รหัสยืนยันตัวตนแพทย์ 2FA PIN (6 หลัก)
            </label>
            <input
              type="password"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="tabular-nums w-44 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-bold tracking-widest outline-none focus:border-[#EF4444]"
            />
          </div>

          {error && <p className="text-xs font-semibold text-[#EF4444]">{error}</p>}

          <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#EF4444] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-red-600"
            >
              <ShieldAlert className="h-4 w-4" />
              ยืนยันเข้าถึงฉุกเฉิน
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
