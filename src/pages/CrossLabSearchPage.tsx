import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FlaskConical,
  Lock,
  Search,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { BreakGlassModal } from '../components/BreakGlassModal';
import { usePortal } from '../context/PortalContext';
import { CROSS_LAB_PATIENTS } from '../data/crossLabData';
import type { CrossLabPatient } from '../types/portal';

export function CrossLabSearchPage() {
  const { role, openCrossLabSession, showToast } = usePortal();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState(CROSS_LAB_PATIENTS[0].cid);
  const [verifiedPatient, setVerifiedPatient] = useState<CrossLabPatient | null>(
    CROSS_LAB_PATIENTS[0],
  );
  const [notFound, setNotFound] = useState(false);
  const [showBreakGlassModal, setShowBreakGlassModal] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim().toLowerCase();
    if (!q) return;

    const match = CROSS_LAB_PATIENTS.find(
      (p) =>
        p.cid.toLowerCase().includes(q) ||
        p.cid.replaceAll('-', '').includes(q.replaceAll('-', '')) ||
        p.hn.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q),
    );

    if (match) {
      setVerifiedPatient(match);
      setNotFound(false);
    } else {
      setVerifiedPatient(null);
      setNotFound(true);
    }
  };

  const selectPreset = (patient: CrossLabPatient) => {
    setSearchInput(patient.cid);
    setVerifiedPatient(patient);
    setNotFound(false);
  };

  const handleOpenViewer = () => {
    if (!verifiedPatient) return;
    const grantType =
      verifiedPatient.accessType === 'active_visit' ? 'Active Visit' : 'e-Referral';
    openCrossLabSession(verifiedPatient, grantType);
    navigate('/cross-lab/viewer');
  };

  const handleBreakGlassConfirm = (reason: string) => {
    if (!verifiedPatient) return;
    openCrossLabSession(verifiedPatient, 'Break-Glass', reason);
    setShowBreakGlassModal(false);
    showToast(
      'เปิดสิทธิ์ฉุกเฉิน Break-Glass สำเร็จ',
      'บันทึกการเข้าถึงฉุกเฉินและแจ้งเตือน DPO แล้ว (หมดอายุใน 2 ชม.)',
    );
    navigate('/cross-lab/viewer');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4">
      {/* Main Centered Search Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#003B73] text-white shadow-xs">
            <FlaskConical className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900 sm:text-2xl">
            ค้นหาประวัติผลตรวจทางห้องปฏิบัติการข้ามโรงพยาบาล
          </h1>
          <p className="mt-1 max-w-xl text-xs text-slate-600 sm:text-sm">
            ตรวจสอบสิทธิ์การเข้าถึงข้อมูลสุขภาพตามนโยบาย PDPA (Active Visit / e-Referral)
            ก่อนเรียกดูผล Lab จากเครือข่ายโรงพยาบาลเขตสุขภาพที่ 9 และ MOPH PHR
          </p>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="กรอกเลขบัตรประชาชน 13 หลัก หรือ HN ผู้ป่วย..."
              className="tabular-nums min-h-11 w-full rounded-lg border border-[#E2E8F0] bg-slate-50 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-[#00856A] focus:bg-white focus:ring-2 focus:ring-[#00856A]/20"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#003B73] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002850]"
          >
            <UserCheck className="h-4 w-4" />
            ตรวจสอบสิทธิ์
          </button>
        </form>

        {/* 3 One-Click Demo Patient Presets */}
        <div className="mt-6 border-t border-[#E2E8F0] pt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            ตัวอย่างผู้ป่วยสำหรับทดสอบสิทธิ์ (One-Click Demo Presets)
          </p>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {CROSS_LAB_PATIENTS.map((preset, index) => {
              const isSelected = verifiedPatient?.id === preset.id;
              const badgeColor =
                preset.accessType === 'active_visit'
                  ? 'bg-emerald-50 text-[#00856A] border-emerald-200'
                  : preset.accessType === 'e_referral'
                    ? 'bg-sky-50 text-[#003B73] border-sky-200'
                    : 'bg-red-50 text-[#EF4444] border-red-200';
              const caseLabel =
                index === 0
                  ? 'เคสที่ 1: มี Active Visit วันนี้'
                  : index === 1
                    ? 'เคสที่ 2: มีใบส่งตัว (e-Referral)'
                    : 'เคสที่ 3: ไม่มี Visit / ไม่มีใบส่งตัว';

              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => selectPreset(preset)}
                  className={`flex min-h-11 flex-col items-start rounded-xl border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-[#003B73] bg-sky-50/50 ring-1 ring-[#003B73]/30'
                      : 'border-[#E2E8F0] bg-white hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeColor}`}
                  >
                    {caseLabel}
                  </span>
                  <p className="mt-2 text-sm font-bold text-slate-900">{preset.name}</p>
                  <p className="tabular-nums mt-0.5 text-xs text-slate-600">{preset.cid}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Verification Status Result */}
      {notFound && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
          ไม่พบข้อมูลผู้ป่วยที่ตรงกับคำค้นหา กรุณาเลือกจากเคสตัวอย่างด้านบน
        </div>
      )}

      {verifiedPatient && (
        <div
          className={`rounded-xl border bg-white p-6 shadow-xs ${
            verifiedPatient.accessType === 'active_visit'
              ? 'border-emerald-300'
              : verifiedPatient.accessType === 'e_referral'
                ? 'border-sky-300'
                : 'border-red-300'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-2">
              {verifiedPatient.accessType === 'active_visit' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#10B981]">
                  <CheckCircle2 className="h-4 w-4" />
                  {verifiedPatient.verificationTitle}
                </span>
              )}
              {verifiedPatient.accessType === 'e_referral' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-[#003B73]">
                  <FileCheck2 className="h-4 w-4" />
                  {verifiedPatient.verificationTitle}
                </span>
              )}
              {verifiedPatient.accessType === 'no_visit' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-[#EF4444]">
                  <AlertTriangle className="h-4 w-4" />
                  {verifiedPatient.verificationTitle}
                </span>
              )}

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {verifiedPatient.name}{' '}
                  <span className="text-sm font-normal text-slate-500">
                    ({verifiedPatient.ageSex})
                  </span>
                </h2>
                <p className="tabular-nums text-xs text-slate-600">
                  HN: {verifiedPatient.hn} • เลขบัตร (PDPA): {verifiedPatient.cidMasked} • หมู่เลือด:{' '}
                  {verifiedPatient.bloodType}
                </p>
                <p className="mt-1 text-xs text-slate-500">{verifiedPatient.verificationDetail}</p>
              </div>
            </div>

            {/* Action Button */}
            <div className="shrink-0">
              {verifiedPatient.accessType !== 'no_visit' ? (
                <button
                  type="button"
                  onClick={handleOpenViewer}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#00856A] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#006E57]"
                >
                  เปิดดูผล Lab ข้าม รพ.
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : role === 'physician' ? (
                <button
                  type="button"
                  onClick={() => setShowBreakGlassModal(true)}
                  className="inline-flex items-center gap-2 rounded-lg border-2 border-[#EF4444] bg-white px-4 py-2.5 text-sm font-semibold text-[#EF4444] transition hover:bg-red-50"
                >
                  <ShieldAlert className="h-4 w-4" />
                  เข้าถึงฉุกเฉิน (Break-Glass Access)
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600">
                  <Lock className="h-4 w-4 text-slate-400" />
                  สิทธิ์ Break-Glass สงวนเฉพาะแพทย์เท่านั้น
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Break-Glass Emergency Modal */}
      {showBreakGlassModal && verifiedPatient && (
        <BreakGlassModal
          patient={verifiedPatient}
          onClose={() => setShowBreakGlassModal(false)}
          onConfirm={handleBreakGlassConfirm}
        />
      )}
    </div>
  );
}
