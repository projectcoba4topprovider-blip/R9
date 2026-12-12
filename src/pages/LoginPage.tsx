import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Lock,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { UserRole } from '../types/portal';
import { R9_LOGO_DATA_URI } from '../assets/r9Logo';
import { HEALTH_ID_LOGO, THAID_LOGO } from '../assets/ssoLogos';

export function LoginPage() {
  const { loginAsRole } = usePortal();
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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#001B38] via-[#003B73] to-[#005B5A] px-4 py-8 sm:px-6 lg:px-10">
      {/* Animated Background Mesh & Floating Aurora Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Subtle drifting medical grid */}
        <div className="animate-r9-grid absolute inset-0 opacity-60" />

        {/* Floating Orbs */}
        <div className="animate-r9-float-a absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#00856A]/40 blur-3xl" />
        <div className="animate-r9-float-b absolute -bottom-32 -right-20 h-[28rem] w-[28rem] rounded-full bg-sky-400/25 blur-3xl" />
        <div className="animate-r9-float-c absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-300/20 blur-3xl" />

        {/* Radial vignette for crisp card contrast */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_25%,rgba(0,18,38,0.45)_100%)]" />
      </div>

      {/* Main Split Glassmorphic Card */}
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:grid-cols-12">
        {/* Left Brand Showcase Panel */}
        <div className="flex flex-col justify-between bg-[#002850]/55 p-8 text-white sm:p-10 lg:col-span-6 lg:p-12">
          <div>
            {/* Brand Logo Header */}
            <div className="flex items-center gap-3.5">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1.5 shadow-lg ring-2 ring-white/25">
                <img
                  src={R9_LOGO_DATA_URI}
                  alt="R9 Health Connect Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xl font-bold tracking-tight text-white">R9 HEALTH CONNECT</p>
                <p className="text-xs text-sky-200/90">
                  กระทรวงสาธารณสุข • เขตสุขภาพที่ 9 (นครชัยบุรินทร์)
                </p>
              </div>
            </div>

            <div className="mt-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-3 py-1 text-xs font-medium text-emerald-200">
                <Stethoscope className="h-3.5 w-3.5" />
                Enterprise Healthcare Queue &amp; Interoperability
              </span>

              <h1 className="mt-5 text-3xl font-bold leading-snug tracking-tight text-white sm:text-[32px]">
                ระบบบริหารจัดการคิว
                <span className="block bg-gradient-to-r from-emerald-300 to-sky-300 bg-clip-text text-transparent">
                  และเชื่อมโยงข้อมูลกลาง{' '}
                  <span className="whitespace-nowrap">89 รพ.</span>
                </span>
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-sky-100/85">
                ติดตามความหนาแน่นจุดบริการแบบเรียลไทม์ ตรวจจับจุดคอขวดตามเกณฑ์ SLA
                และเข้าถึงผลตรวจทางห้องปฏิบัติการข้ามโรงพยาบาลอย่างปลอดภัยตามมาตรฐาน PDPA
              </p>
            </div>
          </div>

          {/* Regional Stats Glass Tiles */}
          <div className="mt-10 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <p className="tabular-nums text-2xl font-bold text-white">89</p>
              <p className="mt-0.5 text-[11px] text-sky-200">โรงพยาบาลรัฐ</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <p className="tabular-nums text-2xl font-bold text-emerald-300">4 จว.</p>
              <p className="mt-0.5 text-[11px] text-sky-200">นครชัยบุรินทร์</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md">
              <p className="flex items-center gap-1 text-lg font-bold text-white">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                PDPA
              </p>
              <p className="mt-0.5 text-[11px] text-sky-200">ISO 27001</p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-[11px] text-sky-200/80">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <Activity className="h-3.5 w-3.5 text-emerald-300" />
            R9 Gateway Status: 89/89 โรงพยาบาลพร้อมให้บริการ
          </div>
        </div>

        {/* Right Authentication Form Panel */}
        <div className="flex flex-col justify-center bg-white/95 p-8 backdrop-blur-xl sm:p-10 lg:col-span-6 lg:p-12">
          <div className="mb-6">
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#00856A]">
              Staff &amp; Executive Portal
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              เข้าสู่ระบบบริหารจัดการหลังบ้าน
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              ยืนยันตัวตนผ่านระบบพิสูจน์สิทธิ์บุคลากรทางการแพทย์
            </p>
          </div>

          {/* Primary SSO Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleLogin('executive')}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#00856A] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-900/15 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#006E57] hover:shadow-lg"
            >
              <img
                src={HEALTH_ID_LOGO}
                alt="Health ID"
                className="h-7 w-7 shrink-0 rounded-md object-cover shadow-xs ring-1 ring-white/30"
              />
              <span>เข้าสู่ระบบด้วย MOPH Provider ID</span>
            </button>

            <button
              type="button"
              onClick={() => handleLogin('opd_staff')}
              className="group flex w-full items-center justify-center gap-3 rounded-xl border border-[#003B73]/25 bg-white px-4 py-3 text-sm font-semibold text-[#003B73] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#003B73] hover:bg-sky-50 hover:shadow-md"
            >
              <img
                src={THAID_LOGO}
                alt="ThaID"
                className="h-7 w-7 shrink-0 rounded-md object-cover shadow-xs ring-1 ring-slate-200"
              />
              <span>เข้าสู่ระบบด้วย ThaID</span>
            </button>

            <button
              type="button"
              onClick={() => handleLogin('physician')}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-[#00856A] transition hover:bg-emerald-100"
            >
              <Stethoscope className="h-4 w-4 shrink-0" />
              <span>เข้าสู่ระบบสำหรับแพทย์ (Physician / Cross-Lab Demo)</span>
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
              <label className="mb-1 block text-xs font-medium text-slate-700">
                ชื่อผู้ใช้งาน (Username / รหัสพนักงาน)
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="เช่น it.admin@maharat.moph.go.th"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#00856A] focus:bg-white focus:ring-2 focus:ring-[#00856A]/20"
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
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#00856A] focus:bg-white focus:ring-2 focus:ring-[#00856A]/20"
              />
            </div>
            {errorMsg && <p className="text-xs font-medium text-[#EF4444]">{errorMsg}</p>}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#003B73] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#002850] hover:shadow-md"
            >
              <Lock className="h-4 w-4" />
              เข้าสู่ระบบ (Hospital AD)
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
