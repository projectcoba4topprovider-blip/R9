import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, Lock, ShieldAlert } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { UserRole } from '../types/portal';
import { R9_LOGO_DATA_URI } from '../assets/r9Logo';
import { HEALTH_ID_LOGO, THAID_LOGO } from '../assets/ssoLogos';
import { LOGIN_BG_DATA_URI } from '../assets/loginBg';

export function LoginPage() {
  const { loginAsRole, pendingApplicant, clearPendingApplicant } = usePortal();
  const navigate = useNavigate();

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
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#EEF6F8] bg-cover bg-center bg-no-repeat px-4 py-8 sm:px-6 lg:px-10"
      style={{ backgroundImage: `url(${LOGIN_BG_DATA_URI})` }}
    >
      {/* Subtle soft tint for balanced contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-br from-[#F4FAFA]/35 via-transparent to-[#E3F3F7]/40"
      />

      {/* Main Split Card */}
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)] lg:min-h-[540px] lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="flex flex-col bg-[#F1F9F8] p-8 sm:p-10 lg:col-span-6 lg:p-12">
          {/* Logo & Title */}
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/70">
              <img
                src={R9_LOGO_DATA_URI}
                alt="R9 Health Connect Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight text-[#003B73]">R9 HEALTH CONNECT</p>
              <p className="text-[11px] text-slate-500">
                กระทรวงสาธารณสุข • เขตสุขภาพที่ 9 (นครชัยบุรินทร์)
              </p>
            </div>
          </div>

          {/* Main Statement */}
          <div className="mt-10 lg:mt-16">
            <h1 className="text-2xl font-bold leading-snug tracking-tight text-[#003B73] sm:text-[30px]">
              ระบบบริหารคิวและเชื่อมโยงข้อมูล
            </h1>
            <p className="mt-3.5 max-w-md text-sm leading-relaxed text-slate-500">
              ติดตามสถานะคิวเรียลไทม์ แจ้งเตือนจุดรอคอยเกินเกณฑ์ และดูผล Lab
              ข้ามโรงพยาบาลอย่างปลอดภัยตามมาตรฐาน PDPA
            </p>
          </div>
        </div>

        {/* Right Authentication Form Panel */}
        <div className="flex flex-col justify-center bg-white p-8 sm:p-10 lg:col-span-6 lg:p-12">
          {pendingApplicant ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                    รอการอนุมัติสิทธิ์จากผู้ดูแลระบบ
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-slate-900">
                    บัญชีของคุณอยู่ระหว่างรอตรวจสอบสิทธิ์
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    ระบบยืนยันตัวตนผ่าน {pendingApplicant.ssoProvider} สำเร็จแล้ว
                    แต่เนื่องจากเป็นการเข้าใช้งานครั้งแรก
                    บัญชีนี้จึงยังไม่สามารถเข้าถึงข้อมูลผู้ป่วยได้จนกว่าจะได้รับการอนุมัติจากผู้ดูแลระบบ
                    / DPO
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <p className="mb-3 font-bold text-[#003B73]">ข้อมูลคำขอเปิดสิทธิ์เข้าใช้งาน</p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <p className="text-slate-500">ชื่อ-สกุล</p>
                    <p className="font-semibold text-slate-900">{pendingApplicant.name}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">เลขใบประกอบวิชาชีพ</p>
                    <p className="font-semibold text-slate-900 tabular-nums">
                      {pendingApplicant.licenseNumber ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">เลขบัตรประชาชน (PDPA)</p>
                    <p className="font-semibold text-slate-900 tabular-nums">
                      {pendingApplicant.cidMasked}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">ช่องทางยืนยันตัวตน</p>
                    <p className="font-semibold text-[#00856A]">{pendingApplicant.ssoProvider}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-slate-500">หน่วยบริการต้นสังกัด</p>
                    <p className="font-semibold text-slate-900">
                      {pendingApplicant.hospitalName} (จ.{pendingApplicant.province}) •{' '}
                      {pendingApplicant.position}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-slate-500">เวลาที่ส่งคำขอ</p>
                    <p className="font-medium text-slate-700 tabular-nums">
                      {pendingApplicant.requestedOrUpdatedAt}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-slate-700">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
                <p>
                  สามารถเข้าสู่ระบบในฐานะ <strong>ผู้บริหาร</strong> หรือ{' '}
                  <strong>ผู้ดูแลระบบ / DPO</strong> เพื่อทดลองกดอนุมัติคำขอนี้ได้ที่เมนู{' '}
                  <strong>จัดการผู้ใช้งานและสิทธิ์ (/settings/users)</strong>
                </p>
              </div>

              <button
                type="button"
                onClick={clearPendingApplicant}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#003B73] transition hover:bg-sky-50"
              >
                <ArrowLeft className="h-4 w-4" />
                กลับสู่หน้าเข้าสู่ระบบ
              </button>
            </div>
          ) : (
            <div>
              <h2 className="mb-8 text-xl font-bold tracking-tight text-slate-900 sm:text-[22px]">
                เข้าสู่ระบบบริหารคิวและเชื่อมโยงข้อมูล
              </h2>

              {/* Primary SSO Buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handleLogin('executive')}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#00856A] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#006f58]"
                >
                  <img
                    src={HEALTH_ID_LOGO}
                    alt="Health ID"
                    className="h-6 w-6 shrink-0 rounded-md object-cover ring-1 ring-white/25"
                  />
                  <span>เข้าสู่ระบบด้วย MOPH Provider ID</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleLogin('opd_staff')}
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#003B73] shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <img
                    src={THAID_LOGO}
                    alt="ThaID"
                    className="h-6 w-6 shrink-0 rounded-md object-cover ring-1 ring-slate-200"
                  />
                  <span>เข้าสู่ระบบด้วย ThaID</span>
                </button>
              </div>

              {/* Divider */}
              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-[11px] font-medium text-slate-400">หรือ</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* Direct Hospital AD Login Form */}
              <form onSubmit={handleAdSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="login-username"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    ชื่อผู้ใช้งาน (Username / รหัสพนักงาน)
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="เช่น it.admin@maharat.moph.go.th"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#00856A] focus:bg-white focus:ring-2 focus:ring-[#00856A]/15"
                  />
                </div>
                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    รหัสผ่าน (Password)
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#00856A] focus:bg-white focus:ring-2 focus:ring-[#00856A]/15"
                  />
                </div>
                {errorMsg && <p className="text-xs font-medium text-[#EF4444]">{errorMsg}</p>}
                <button
                  type="submit"
                  className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#003B73] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#002850]"
                >
                  <Lock className="h-4 w-4" />
                  เข้าสู่ระบบ (Hospital AD)
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
