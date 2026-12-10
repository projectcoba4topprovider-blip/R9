import React, { useState } from 'react';
import { CheckCircle2, Fingerprint, KeyRound, Lock, Smartphone, X } from 'lucide-react';
import type { CrossLabPatient } from '../types/portal';

interface SpecificConsentModalProps {
  patient: CrossLabPatient;
  onClose: () => void;
  onUnlock: (methodLabel: string) => void;
}

export function SpecificConsentModal({
  patient,
  onClose,
  onUnlock,
}: SpecificConsentModalProps) {
  const [method, setMethod] = useState<'otp' | 'thaid'>('otp');
  const [otp, setOtp] = useState('123456');
  const [otpSent, setOtpSent] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (method === 'otp' && otp.trim().length < 6) {
      setError('กรุณากรอกรหัส OTP 6 หลักให้ครบถ้วน');
      return;
    }
    setError('');
    const label =
      method === 'otp'
        ? 'ยืนยัน OTP ผ่าน LINE / เบอร์โทรผู้ป่วย'
        : 'ยืนยันผ่านบัตรประชาชน / ThaID หน้าห้องตรวจ';
    onUnlock(label);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[#E2E8F0] bg-[#003B73] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#00856A]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold">
                ขอปลดล็อกข้อมูลอ่อนไหวเฉพาะราย (Specific Consent)
              </h3>
              <p className="text-xs text-sky-200">
                ผู้ป่วย: {patient.name} • CID: {patient.cidMasked}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-sky-200 hover:bg-white/15 hover:text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <p className="text-xs leading-relaxed text-slate-600">
            ข้อมูลผลตรวจกลุ่ม Sensitive Lab (Anti-HIV, Urine Amphetamine)
            ต้องได้รับการยินยอมเฉพาะรายจากผู้ป่วยก่อนเปิดดู ตามมาตรฐาน PDPA ด้านสาธารณสุข
          </p>

          {/* Method Selector */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMethod('otp')}
              className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition ${
                method === 'otp'
                  ? 'border-[#00856A] bg-emerald-50/60 ring-1 ring-[#00856A]/30'
                  : 'border-[#E2E8F0] bg-white hover:bg-slate-50'
              }`}
            >
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#00856A]" />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  ส่ง OTP ยืนยันไปที่ LINE / เบอร์โทรผู้ป่วย
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">08x-xxx-4821</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMethod('thaid')}
              className={`flex items-start gap-2.5 rounded-lg border p-3 text-left transition ${
                method === 'thaid'
                  ? 'border-[#003B73] bg-sky-50/70 ring-1 ring-[#003B73]/30'
                  : 'border-[#E2E8F0] bg-white hover:bg-slate-50'
              }`}
            >
              <Fingerprint className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  ยืนยันผ่านบัตรประชาชน / ThaiD หน้าห้องตรวจ
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Smart Card / ThaiD App</p>
              </div>
            </button>
          </div>

          {method === 'otp' ? (
            <div className="rounded-lg border border-[#E2E8F0] bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <KeyRound className="h-3.5 w-3.5 text-[#00856A]" />
                  รหัส OTP 6 หลัก (Demo: 123456)
                </label>
                <button
                  type="button"
                  onClick={() => setOtpSent(true)}
                  className="text-xs font-semibold text-[#003B73] hover:underline"
                >
                  ส่ง OTP อีกครั้ง
                </button>
              </div>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="tabular-nums mt-2 w-44 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-center text-base font-bold tracking-[0.25em] text-slate-900 outline-none focus:border-[#00856A]"
              />
              {otpSent && (
                <p className="mt-2 flex items-center gap-1 text-[11px] text-[#00856A]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ส่งคำขอยืนยันไปยัง LINE Official Account ผู้ป่วยแล้ว (Ref: R9-OTP-8821)
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-4 text-xs text-slate-700">
              <p className="font-semibold text-[#003B73]">
                พร้อมรับการยืนยันตัวตนจากเครื่องอ่านบัตร / ThaiD QR
              </p>
              <p className="mt-1 text-slate-600">
                ระบบตรวจพบการสแกนยืนยันตัวตนของผู้ป่วยหน้าห้องตรวจเรียบร้อยแล้ว สามารถกดยืนยันปลดล็อกได้ทันที
              </p>
            </div>
          )}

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
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00856A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006E57]"
            >
              <CheckCircle2 className="h-4 w-4" />
              ยืนยันปลดล็อก
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
