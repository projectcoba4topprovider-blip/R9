import React, { useMemo, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { ROLE_META } from '../data/mockData';
import type { AccountStatus, UserRole } from '../types/portal';
import { exportToCsv } from '../utils/exportCsv';

const STATUS_PILLS: { value: 'all' | AccountStatus; label: string }[] = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'pending', label: 'รออนุมัติ (Pending)' },
  { value: 'active', label: 'ใช้งานปกติ (Active)' },
  { value: 'suspended', label: 'ระงับสิทธิ์ (Suspended)' },
];

export function UserManagementPage() {
  const {
    hospitals,
    managedUsers,
    addManagedUser,
    approveManagedUser,
    updateManagedUserRole,
    toggleCrossLabAccess,
    toggleUserSuspended,
    showToast,
  } = usePortal();

  const individualHospitals = useMemo(
    () => hospitals.filter((h) => h.id !== 'hosp-all'),
    [hospitals],
  );

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | AccountStatus>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Add-user modal form state
  const [newName, setNewName] = useState('');
  const [newCid, setNewCid] = useState('');
  const [newPosition, setNewPosition] = useState('');
  const [newDepartment, setNewDepartment] = useState('');
  const [newHospitalId, setNewHospitalId] = useState('hosp-maharat');
  const [newRole, setNewRole] = useState<UserRole>('physician');
  const [newLicense, setNewLicense] = useState('');
  const [newProvider, setNewProvider] = useState<'MOPH Provider ID' | 'ThaID' | 'Hospital AD'>(
    'MOPH Provider ID',
  );
  const [newCrossLab, setNewCrossLab] = useState(true);
  const [formError, setFormError] = useState('');

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return managedUsers.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.cid.toLowerCase().includes(q) ||
        u.cidMasked.toLowerCase().includes(q) ||
        (u.licenseNumber ?? '').toLowerCase().includes(q) ||
        u.hospitalName.toLowerCase().includes(q) ||
        u.province.toLowerCase().includes(q)
      );
    });
  }, [managedUsers, statusFilter, query]);

  const counts = useMemo(
    () => ({
      total: managedUsers.length,
      active: managedUsers.filter((u) => u.status === 'active').length,
      pending: managedUsers.filter((u) => u.status === 'pending').length,
      suspended: managedUsers.filter((u) => u.status === 'suspended').length,
    }),
    [managedUsers],
  );

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCid.trim()) {
      setFormError('กรุณากรอกชื่อ-สกุล และเลขบัตรประชาชน 13 หลัก');
      return;
    }
    const hosp = individualHospitals.find((h) => h.id === newHospitalId) ?? individualHospitals[0];
    addManagedUser({
      name: newName.trim(),
      cid: newCid.trim(),
      position: newPosition.trim() || ROLE_META[newRole].label,
      department: newDepartment.trim() || 'กลุ่มงานบริการทางการแพทย์',
      hospitalId: hosp.id,
      hospitalName: hosp.name,
      province: hosp.province,
      role: newRole,
      licenseNumber: newLicense.trim() || undefined,
      ssoProvider: newProvider,
      status: 'active',
      crossLabEnabled: newCrossLab,
    });
    setShowAddModal(false);
    setNewName('');
    setNewCid('');
    setNewPosition('');
    setNewDepartment('');
    setNewLicense('');
    setFormError('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-[#003B73]" />
            จัดการผู้ใช้งานและสิทธิ์การเข้าถึง (User &amp; Role Management)
          </h1>
          <p className="mt-0.5 text-xs text-slate-600">
            อนุมัติคำขอเข้าใช้งานครั้งแรก (MOPH Provider ID / ThaID) ปรับบทบาท และควบคุมสิทธิ์ Cross-Hospital Lab — ทุกการแก้ไขจะถูกบันทึกลง PDPA Audit Log
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportToCsv(
                'r9-managed-users.csv',
                [
                  'ชื่อ-สกุล',
                  'เลขบัตร (Masked)',
                  'เลขใบประกอบฯ',
                  'หน่วยบริการ',
                  'จังหวัด',
                  'บทบาท',
                  'SSO',
                  'Cross-Lab',
                  'สถานะ',
                  'อัปเดตล่าสุด',
                ],
                filteredUsers.map((u) => [
                  u.name,
                  u.cidMasked,
                  u.licenseNumber ?? '-',
                  u.hospitalName,
                  u.province,
                  ROLE_META[u.role].label,
                  u.ssoProvider,
                  u.crossLabEnabled ? 'เปิดสิทธิ์' : 'ปิดสิทธิ์',
                  u.status,
                  u.requestedOrUpdatedAt,
                ]),
              );
              showToast('ส่งออก CSV สำเร็จ', `ดาวน์โหลดรายชื่อผู้ใช้งาน ${filteredUsers.length} บัญชีแล้ว`);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-[#003B73]" />
            ส่งออก CSV
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#00856A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006E57]"
          >
            <Plus className="h-4 w-4" />
            เพิ่มผู้ใช้งาน
          </button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">ผู้ใช้งานทั้งหมด</p>
            <div className="rounded-lg bg-sky-50 p-1.5 text-[#003B73]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
            {counts.total} บัญชี
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">ใช้งานปกติ (Active)</p>
            <div className="rounded-lg bg-emerald-50 p-1.5 text-[#00856A]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-emerald-700">
            {counts.active} บัญชี
          </p>
        </div>

        <div
          className={`rounded-xl border bg-white p-4 shadow-xs ${
            counts.pending > 0 ? 'border-amber-300 ring-1 ring-amber-100' : 'border-[#E2E8F0]'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">รออนุมัติ (Pending)</p>
            <div className="rounded-lg bg-amber-50 p-1.5 text-amber-700">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-amber-700">
            {counts.pending} บัญชี
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">ระงับสิทธิ์ (Suspended)</p>
            <div className="rounded-lg bg-red-50 p-1.5 text-[#EF4444]">
              <Ban className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2 text-2xl font-bold text-red-600">
            {counts.suspended} บัญชี
          </p>
        </div>
      </div>

      {/* Filter Bar & Table */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาชื่อ-สกุล, เลขบัตร, เลข ว., หรือโรงพยาบาล..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#00856A] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {STATUS_PILLS.map((pill) => (
              <button
                key={pill.value}
                type="button"
                onClick={() => setStatusFilter(pill.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === pill.value
                    ? 'bg-[#003B73] text-white'
                    : 'border border-[#E2E8F0] bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E2E8F0]">
          <table className="w-full min-w-[980px] text-left text-[13px]">
            <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">ผู้ใช้งาน / เลขใบประกอบฯ</th>
                <th className="px-3 py-3">หน่วยบริการ</th>
                <th className="px-3 py-3">บทบาท (Role)</th>
                <th className="px-3 py-3 text-center">Cross-Lab</th>
                <th className="px-3 py-3">สถานะ</th>
                <th className="px-4 py-3 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredUsers.map((u) => (
                <tr
                  key={u.id}
                  className={
                    u.status === 'pending'
                      ? 'bg-amber-50/40 hover:bg-amber-50/70'
                      : u.status === 'suspended'
                        ? 'bg-slate-50/60 opacity-80'
                        : 'hover:bg-slate-50/70'
                  }
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="tabular-nums text-[11px] text-slate-600">
                      CID: {u.cidMasked}
                      {u.licenseNumber ? ` • ${u.licenseNumber}` : ''}
                    </p>
                    <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {u.ssoProvider} • {u.requestedOrUpdatedAt}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-medium text-slate-900">{u.hospitalName}</p>
                    <p className="text-xs text-slate-600">
                      จ.{u.province} • {u.department}
                    </p>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => updateManagedUserRole(u.id, e.target.value as UserRole)}
                      aria-label={`บทบาทของ ${u.name}`}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#003B73] outline-none focus:border-[#00856A]"
                    >
                      <option value="executive">ผู้บริหาร (Executive)</option>
                      <option value="physician">แพทย์ (Physician)</option>
                      <option value="nurse_pharmacist">พยาบาล / เภสัชกร</option>
                      <option value="opd_staff">หัวหน้าแผนก (OPD Staff)</option>
                      <option value="it_admin">ผู้ดูแลระบบ / DPO</option>
                    </select>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={u.crossLabEnabled}
                      disabled={u.status === 'suspended'}
                      onClick={() => toggleCrossLabAccess(u.id)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors disabled:opacity-50 ${
                        u.crossLabEnabled ? 'bg-[#00856A]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                          u.crossLabEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    {u.status === 'active' && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Active
                      </span>
                    )}
                    {u.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        <Clock className="h-3 w-3" />
                        Pending
                      </span>
                    )}
                    {u.status === 'suspended' && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
                        <Ban className="h-3 w-3" />
                        Suspended
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.status === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => approveManagedUser(u.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#00856A] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#006E57]"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        อนุมัติสิทธิ์
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleUserSuspended(u.id)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          u.status === 'suspended'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'border-red-200 bg-white text-red-600 hover:bg-red-50'
                        }`}
                      >
                        {u.status === 'suspended' ? 'เปิดใช้งาน' : 'ระงับสิทธิ์'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setShowAddModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#003B73] px-6 py-4 text-white">
              <h3 className="text-base font-bold">เพิ่มผู้ใช้งานใหม่</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-sky-200 hover:bg-white/15 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3.5 p-6 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-slate-700">ชื่อ-สกุล *</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="เช่น นพ.สมชาย ใจดี"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">เลขบัตรประชาชน *</label>
                  <input
                    type="text"
                    value={newCid}
                    onChange={(e) => setNewCid(e.target.value)}
                    placeholder="1-3099-00123-45-6"
                    className="tabular-nums w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">เลขใบประกอบวิชาชีพ</label>
                  <input
                    type="text"
                    value={newLicense}
                    onChange={(e) => setNewLicense(e.target.value)}
                    placeholder="เช่น ว.55123"
                    className="tabular-nums w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">ตำแหน่ง</label>
                  <input
                    type="text"
                    value={newPosition}
                    onChange={(e) => setNewPosition(e.target.value)}
                    placeholder="นายแพทย์ชำนาญการ"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">กลุ่มงาน / แผนก</label>
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value)}
                    placeholder="กลุ่มงานอายุรกรรม"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-semibold text-slate-700">หน่วยบริการต้นสังกัด</label>
                  <select
                    value={newHospitalId}
                    onChange={(e) => setNewHospitalId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  >
                    {individualHospitals.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name} (จ.{h.province})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">บทบาท</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  >
                    <option value="physician">แพทย์ (Physician)</option>
                    <option value="nurse_pharmacist">พยาบาล / เภสัชกร</option>
                    <option value="opd_staff">หัวหน้าแผนก (OPD Staff)</option>
                    <option value="executive">ผู้บริหาร (Executive)</option>
                    <option value="it_admin">ผู้ดูแลระบบ / DPO</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">SSO Provider</label>
                  <select
                    value={newProvider}
                    onChange={(e) =>
                      setNewProvider(
                        e.target.value as 'MOPH Provider ID' | 'ThaID' | 'Hospital AD',
                      )
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#00856A]"
                  >
                    <option value="MOPH Provider ID">MOPH Provider ID</option>
                    <option value="ThaID">ThaID</option>
                    <option value="Hospital AD">Hospital AD</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 pt-1 font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={newCrossLab}
                  onChange={(e) => setNewCrossLab(e.target.checked)}
                  className="h-4 w-4 accent-[#00856A]"
                />
                อนุญาตสิทธิ์เปิดดูผล Lab ข้ามโรงพยาบาล (Cross-Hospital Lab)
              </label>
              {formError && <p className="font-semibold text-[#EF4444]">{formError}</p>}
              <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#00856A] px-4 py-2 font-semibold text-white hover:bg-[#006E57]"
                >
                  บันทึกผู้ใช้งาน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
