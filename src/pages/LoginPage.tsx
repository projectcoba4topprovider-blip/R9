import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Fingerprint,
  Lock,
  ShieldCheck,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { UserRole } from '../types/portal';
import { R9_LOGO_DATA_URI } from '../assets/r9Logo';

export function LoginPage() {
  const { loginAsRole } = usePortal();
  const navigate = useNavigate();

  const [showAdForm, setShowAdForm] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (role: UserRole) => {
    loginAsRole(role);
    navigate('/dashboard');
  };

  const handleAdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setErrorMsg('กรุณากรอกชื่อผู้ใช้งานและรหัสผ่านบัญชีโรงพยาบาล (Hospital AD)');
      return;
    }
    setErrorMsg('');
    loginAsRole('it_admin');
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Left Brand / Clinical Overview Panel */}
      <div className="relative flex flex-col justify-between bg-[#003B73] px-8 py-10 text-white lg:w-[46%] lg:px-14 lg:py-14">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-md">
              <img src={R9_LOGO_DATA_URI} alt="R9 Health Connect Logo" className="h-full w-full object-contain" />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">R9 Health Connect</p>
              <p className="text-xs text-sky-200">
                กระทรวงสาธารณสุข • เขตสุขภาพที่ 9 (นครชัยบุรินทร์)
              </p>
            </div>
          </div>

          <div className="mt-12 max-w-md">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-sky-100">
              <Stethoscope className="h-3.5 w-3.5 text-[#10B981]" />
              Enterprise Healthcare Queue &amp; SLA Portal
            </span>
            <h1 className="mt-4 text-3xl font-bold leading-snug tracking-tight text-white">
              ระบบบริหารจัดการคิวและนัดหมายกลาง
              <span className="block text-sky-200">สำหรับโรงพยาบาลรัฐ 89 แห่ง</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-sky-100/90">
              ติดตามความหนาแน่นจุดบริการแบบเรียลไทม์ ตรวจจับจุดคอขวดตามเกณฑ์ SLA
              และบริหารโควตานัดหมายออนไลน์เชื่อมโยง HIS ของแต่ละโรงพยาบาลอย่างปลอดภัยตามมาตรฐาน PDPA
            </p>
          </div>
        </div>

        {/* Regional Coverage Stats */}
        <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
          <div>
            <p className="tabular-nums text-2xl font-bold text-white">89</p>
            <p className="text-xs text-sky-200">โรงพยาบาลรัฐในเครือข่าย</p>
          </div>
          <div>
            <p className="tabular-nums text-2xl font-bold text-[#10B981]">4 จังหวัด</p>
            <p className="text-xs text-sky-200">นครราชสีมา บุรีรัมย์ สุรินทร์ ชัยภูมิ</p>
          </div>
          <div>
            <p className="tabular-nums text-2xl font-bold text-white">ISO 27001</p>
            <p className="text-xs text-sky-200">PDPA &amp; MOPH Security</p>
          </div>
        </div>
      </div>

      {/* Right Authentication Card */}
      <div className="flex flex-1 items-center justify-center bg-[#F8FAFC] px-6 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-8 shadow-sm">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#00856A]">
              Staff &amp; Executive Portal
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              R9 Health Connect — ระบบบริหารจัดการหลังบ้าน
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              กรุณายืนยันตัวตนผ่านระบบพิสูจน์สิทธิ์บุคลากรทางการแพทย์
            </p>
          </div>

          {/* Primary SSO Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleLogin('executive')}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#00856A] px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#006E57]"
            >
              <ShieldCheck className="h-5 w-5" />
              เข้าสู่ระบบด้วย MOPH Provider ID
            </button>

            <button
              type="button"
              onClick={() => handleLogin('opd_staff')}
              className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-[#003B73] bg-white px-4 py-3 text-sm font-semibold text-[#003B73] transition hover:bg-sky-50"
            >
              <Fingerprint className="h-5 w-5" />
              เข้าสู่ระบบด้วย ThaID
            </button>
          </div>

          {/* Collapsible Hospital AD Fallback */}
          <div className="mt-6 border-t border-[#E2E8F0] pt-5">
            <button
              type="button"
              onClick={() => setShowAdForm((prev) => !prev)}
              className="flex w-full items-center justify-between text-left text-xs font-semibold text-slate-600 hover:text-[#003B73]"
            >
              <span className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-slate-400" />
                เข้าสู่ระบบด้วยบัญชีโรงพยาบาล (Hospital AD)
              </span>
              {showAdForm ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showAdForm && (
              <form onSubmit={handleAdSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    ชื่อผู้ใช้งาน (Username / รหัสพนักงาน)
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="เช่น it.admin@maharat.moph.go.th"
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/20"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    รหัสผ่าน (Password)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/20"
                  />
                </div>
                {errorMsg && <p className="text-xs font-medium text-[#EF4444]">{errorMsg}</p>}
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#003B73] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#002850]"
                >
                  <Lock className="h-4 w-4" />
                  เข้าสู่ระบบ (Hospital AD)
                </button>
              </form>
            )}
          </div>

          {/* Quick Demo Login Buttons */}
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <UserCheck className="h-3.5 w-3.5 text-[#00856A]" />
              Demo Login สำหรับผู้ทดสอบระบบ
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleLogin('executive')}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#003B73] transition hover:border-[#003B73] hover:bg-sky-50"
              >
                เข้าสู่ระบบในฐานะผู้บริหาร
              </button>
              <button
                type="button"
                onClick={() => handleLogin('opd_staff')}
                className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#00856A] transition hover:border-[#00856A] hover:bg-emerald-50"
              >
                เข้าสู่ระบบในฐานะเจ้าหน้าที่ OPD
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
