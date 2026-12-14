import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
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

  const [searchInput, setSearchInput] = useState('');
  const [verifiedPatient, setVerifiedPatient] = useState<CrossLabPatient | null>(
    CROSS_LAB_PATIENTS[0],
  );
  const [notFound, setNotFound] = useState(false);
  const [showBreakGlassModal, setShowBreakGlassModal] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim().toLowerCase();
    if (!q) {
      setVerifiedPatient(CROSS_LAB_PATIENTS[0]);
      setNotFound(false);
      return;
    }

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
    <div className="space-y-4">
      {/* Full-Width Search Card */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6">
        <div>
          <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
            ค้นหาประวัติผลตรวจทางห้องปฏิบัติการข้ามโรงพยาบาล
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-[13px]">
            ตรวจสอบสิทธิ์การเข้าถึงข้อมูลสุขภาพตามนโยบาย PDPA (Active Visit / e-Referral)
            ก่อนเรียกดูผล Lab จากเครือข่ายโรงพยาบาลเขตสุขภาพที่ 9 และ MOPH PHR
          </p>
        </div>

        {/* Search Input Row */}
        <form
          onSubmit={handleSearch}
          className="mt-4 flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:items-center"
        >
          <div className="relative w-full max-w-3xl flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="ค้นหาด้วย เลขบัตรประชาชน 13 หลัก หรือ HN..."
              className="tabular-nums w-full rounded-lg border border-[#E2E8F0] bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-[#00856A] focus:bg-white focus:ring-2 focus:ring-[#00856A]/20"
            />
          </div>
          <button
            type="submit"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#003B73] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002850]"
          >
            <UserCheck className="h-4 w-4" />
            ตรวจสอบสิทธิ์
          </button>
        </form>
      </div>

      {/* Not Found State */}
      {notFound && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600 shadow-xs">
          ไม่พบข้อมูลผู้ป่วยที่ตรงกับคำค้นหา กรุณาตรวจสอบเลขบัตรประชาชนหรือ HN อีกครั้ง
        </div>
      )}

      {/* Full-Width Verification Result Card */}
      {verifiedPatient && (
        <div
          className={`rounded-xl border bg-white p-5 shadow-xs sm:px-6 ${
            verifiedPatient.accessType === 'active_visit'
              ? 'border-emerald-300'
              : verifiedPatient.accessType === 'e_referral'
                ? 'border-sky-300'
                : 'border-red-300'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 space-y-2">
              {verifiedPatient.accessType === 'active_visit' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#00856A]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {verifiedPatient.verificationTitle}
                </span>
              )}
              {verifiedPatient.accessType === 'e_referral' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-[#003B73]">
                  <FileCheck2 className="h-3.5 w-3.5" />
                  {verifiedPatient.verificationTitle}
                </span>
              )}
              {verifiedPatient.accessType === 'no_visit' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-[#EF4444]">
                  <AlertTriangle className="h-3.5 w-3.5" />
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
                <p className="tabular-nums mt-0.5 text-xs text-slate-600">
                  HN: {verifiedPatient.hn} • เลขบัตร (PDPA): {verifiedPatient.cidMasked} • หมู่เลือด:{' '}
                  {verifiedPatient.bloodType} •{' '}
                  <span className="text-slate-500">{verifiedPatient.verificationDetail}</span>
                </p>
              </div>
            </div>

            {/* Right Action Button */}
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
