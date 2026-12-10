import { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  MapPin,
  Save,
  Settings2,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { DOCTORS_BY_DEPARTMENT } from '../data/mockData';

type QuotaTab = 'base' | 'slots' | 'rules';

export function QuotaSettingsPage() {
  const {
    selectedHospital,
    hospitalConfig,
    setHospitalConfig,
    doctorSlots,
    setDoctorSlots,
    clinicRules,
    setClinicRules,
    showToast,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<QuotaTab>('base');
  const departments = Object.keys(DOCTORS_BY_DEPARTMENT);
  const [selectedDept, setSelectedDept] = useState(departments[0]);
  const [selectedDoctor, setSelectedDoctor] = useState(DOCTORS_BY_DEPARTMENT[departments[0]][0]);

  const handleDeptChange = (dept: string) => {
    setSelectedDept(dept);
    setSelectedDoctor(DOCTORS_BY_DEPARTMENT[dept][0]);
  };

  const toggleSlotOpen = (slotId: string) => {
    setDoctorSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, isOpen: !s.isOpen } : s)),
    );
  };

  const updateSlotQuota = (slotId: string, quota: number) => {
    const safeQuota = Number.isNaN(quota) ? 0 : Math.max(0, Math.min(30, quota));
    setDoctorSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, maxQuota: safeQuota } : s)),
    );
  };

  const toggleClinicRuleMode = (clinicId: string) => {
    setClinicRules((prev) =>
      prev.map((c) =>
        c.id === clinicId ? { ...c, mode: c.mode === 'auto' ? 'manual' : 'auto' } : c,
      ),
    );
  };

  const handleSaveAll = () => {
    showToast(
      'บันทึกการตั้งค่าโรงพยาบาลและโควตาสำเร็จ',
      `อัปเดตข้อมูลของ ${selectedHospital.name} เรียบร้อยแล้ว`,
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ตั้งค่าโรงพยาบาล สล็อตเวลา และโควตาแพทย์รายชั่วโมง
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            กำหนดเงื่อนไข Auto-Visit GPS, โควตาการจองออนไลน์ และเงื่อนไขการยืนยันนัดของ{' '}
            {selectedHospital.name}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00856A] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006E57]"
        >
          <Save className="h-4 w-4" />
          บันทึกการตั้งค่า
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0]">
        <button
          type="button"
          onClick={() => setActiveTab('base')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === 'base'
              ? 'border-[#00856A] text-[#00856A]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings2 className="h-4 w-4" />
          1. ตั้งค่าพื้นฐานโรงพยาบาล
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('slots')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === 'slots'
              ? 'border-[#00856A] text-[#00856A]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CalendarClock className="h-4 w-4" />
          2. จัดการสล็อตเวลาและโควตาแพทย์รายชั่วโมง
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('rules')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === 'rules'
              ? 'border-[#00856A] text-[#00856A]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          3. เงื่อนไขการยืนยันนัดรายคลินิก
        </button>
      </div>

      {/* TAB 1: Hospital Base Config */}
      {activeTab === 'base' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* GPS & Auto-Visit */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <MapPin className="h-4 w-4 text-[#003B73]" />
              พิกัด GPS และเงื่อนไข Auto-Visit Check-in
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              ใช้ตรวจสอบตำแหน่งผู้ป่วยเมื่อกดเช็กอินผ่าน LINE Mini App หรือแอปพลิเคชัน
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  ละติจูด (Latitude)
                </label>
                <input
                  type="text"
                  value={hospitalConfig.lat}
                  onChange={(e) =>
                    setHospitalConfig((prev) => ({ ...prev, lat: e.target.value }))
                  }
                  className="tabular-nums w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  ลองจิจูด (Longitude)
                </label>
                <input
                  type="text"
                  value={hospitalConfig.lng}
                  onChange={(e) =>
                    setHospitalConfig((prev) => ({ ...prev, lng: e.target.value }))
                  }
                  className="tabular-nums w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  รัศมีอนุญาตเช็กอินอัตโนมัติ (เมตร)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={50}
                    max={5000}
                    step={50}
                    value={hospitalConfig.autoCheckInRadiusMeters}
                    onChange={(e) =>
                      setHospitalConfig((prev) => ({
                        ...prev,
                        autoCheckInRadiusMeters: Number(e.target.value) || 0,
                      }))
                    }
                    className="tabular-nums w-36 rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm font-semibold outline-none focus:border-[#00856A]"
                  />
                  <span className="text-xs text-slate-500">เมตร จากจุดศูนย์กลางโรงพยาบาล</span>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Window & Feature Toggles */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">
              กรอบระยะเวลานัดหมายและฟีเจอร์อัจฉริยะ
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  จองล่วงหน้าขั้นต่ำ (วัน)
                </label>
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={hospitalConfig.advanceBookingMinDays}
                  onChange={(e) =>
                    setHospitalConfig((prev) => ({
                      ...prev,
                      advanceBookingMinDays: Number(e.target.value) || 1,
                    }))
                  }
                  className="tabular-nums w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  จองล่วงหน้าสูงสุด (วัน)
                </label>
                <input
                  type="number"
                  min={7}
                  max={180}
                  value={hospitalConfig.advanceBookingMaxDays}
                  onChange={(e) =>
                    setHospitalConfig((prev) => ({
                      ...prev,
                      advanceBookingMaxDays: Number(e.target.value) || 30,
                    }))
                  }
                  className="tabular-nums w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  เลื่อน/ยกเลิกก่อนนัด (ชม.)
                </label>
                <input
                  type="number"
                  min={1}
                  max={72}
                  value={hospitalConfig.rescheduleCutoffHours}
                  onChange={(e) =>
                    setHospitalConfig((prev) => ({
                      ...prev,
                      rescheduleCutoffHours: Number(e.target.value) || 24,
                    }))
                  }
                  className="tabular-nums w-full rounded-lg border border-[#E2E8F0] px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                />
              </div>
            </div>

            {/* Toggle Switches */}
            <div className="mt-5 space-y-3 border-t border-[#E2E8F0] pt-4">
              <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">เปิดรับชำระเงินออนไลน์</p>
                  <p className="text-xs text-slate-500">
                    รองรับ QR PromptPay และตรวจสอบสิทธิ์ UCEP / บัตรทองอัตโนมัติ
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hospitalConfig.enableOnlinePayment}
                  onClick={() =>
                    setHospitalConfig((prev) => ({
                      ...prev,
                      enableOnlinePayment: !prev.enableOnlinePayment,
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                    hospitalConfig.enableOnlinePayment ? 'bg-[#00856A]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                      hospitalConfig.enableOnlinePayment ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">เปิดใช้ AI ช่วยแนะนำคลินิก</p>
                  <p className="text-xs text-slate-500">
                    คัดกรองอาการเบื้องต้นเพื่อแนะนำคลินิกที่เหมาะสมก่อนจองคิว
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hospitalConfig.enableAiClinicAdvisor}
                  onClick={() =>
                    setHospitalConfig((prev) => ({
                      ...prev,
                      enableAiClinicAdvisor: !prev.enableAiClinicAdvisor,
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                    hospitalConfig.enableAiClinicAdvisor ? 'bg-[#00856A]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
                      hospitalConfig.enableAiClinicAdvisor ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Doctor Hourly Quota Slots */}
      {activeTab === 'slots' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-[#003B73]" />
              <label className="text-xs font-semibold text-slate-600">แผนก / คลินิก:</label>
              <select
                value={selectedDept}
                onChange={(e) => handleDeptChange(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#00856A]"
              >
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-600">แพทย์ผู้ตรวจ:</label>
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#003B73] outline-none focus:border-[#00856A]"
              >
                {DOCTORS_BY_DEPARTMENT[selectedDept].map((doc) => (
                  <option key={doc} value={doc}>
                    {doc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Hourly Slot Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {doctorSlots.map((slot) => {
              const pct =
                slot.maxQuota > 0 ? Math.min(100, Math.round((slot.bookedCount / slot.maxQuota) * 100)) : 0;

              return (
                <div
                  key={slot.id}
                  className={`rounded-xl border p-5 transition ${
                    slot.isOpen
                      ? 'border-[#E2E8F0] bg-white'
                      : 'border-slate-200 bg-slate-100/80 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="tabular-nums text-base font-bold text-[#003B73]">
                      {slot.timeRange} น.
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleSlotOpen(slot.id)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                        slot.isOpen
                          ? 'bg-emerald-50 text-[#00856A] border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      {slot.isOpen ? 'เปิดรับจอง' : 'ปิดสล็อต'}
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-slate-600">โควตาออนไลน์สูงสุด (คิว/ชม.)</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      disabled={!slot.isOpen}
                      value={slot.maxQuota}
                      onChange={(e) => updateSlotQuota(slot.id, Number(e.target.value))}
                      className="tabular-nums w-20 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-right font-bold text-slate-900 outline-none focus:border-[#00856A] disabled:bg-slate-100"
                    />
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="text-slate-500">ยอดจองปัจจุบัน</span>
                      <span className="tabular-nums font-semibold text-slate-800">
                        จองแล้ว {slot.bookedCount}/{slot.maxQuota}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          pct >= 100 ? 'bg-[#F59E0B]' : 'bg-[#00856A]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Clinic Confirmation Rules */}
      {activeTab === 'rules' && (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3">รหัสคลินิก</th>
                  <th className="px-5 py-3">ชื่อคลินิก / แผนก</th>
                  <th className="px-5 py-3 text-right">โควตาสูงสุดต่อวัน</th>
                  <th className="px-5 py-3">รูปแบบการยืนยันนัด</th>
                  <th className="px-5 py-3 text-right">สลับเงื่อนไข</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {clinicRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50/60">
                    <td className="tabular-nums px-5 py-3.5 text-xs font-semibold text-slate-500">
                      {rule.code}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">{rule.clinicName}</td>
                    <td className="tabular-nums px-5 py-3.5 text-right text-slate-700">
                      {rule.dailyCap} คิว/วัน
                    </td>
                    <td className="px-5 py-3.5">
                      {rule.mode === 'auto' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#00856A]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          ยืนยันอัตโนมัติ (Auto-Confirm)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-[#F59E0B]">
                          รอเจ้าหน้าที่อนุมัติ (Manual Approve)
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleClinicRuleMode(rule.id)}
                        className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-[#003B73] transition hover:border-[#003B73] hover:bg-sky-50"
                      >
                        สลับเป็น {rule.mode === 'auto' ? 'Manual Approve' : 'Auto-Confirm'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
