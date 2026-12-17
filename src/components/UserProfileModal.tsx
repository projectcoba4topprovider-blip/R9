import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  Mail,
  Phone,
  Shield,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { ROLE_META } from '../data/mockData';
import type { UserRole } from '../types/portal';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

function computeInitials(fullName: string, fallback: string): string {
  const cleaned = fullName
    .replace(/^(นพ\.|พญ\.|พว\.|ภก\.|ภญ\.|นาย|นาง|นางสาว|ดร\.)\s*/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return fallback;
}

export function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  const { user, role, setRole, updateCurrentUserProfile } = usePortal();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(user.name);
  const [position, setPosition] = useState(user.position);
  const [department, setDepartment] = useState(user.department);
  const [licenseNumber, setLicenseNumber] = useState(user.licenseNumber ?? '');
  const [email, setEmail] = useState(user.email ?? '');
  const [phone, setPhone] = useState(user.phone ?? '');
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(user.avatarUrl);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setName(user.name);
    setPosition(user.position);
    setDepartment(user.department);
    setLicenseNumber(user.licenseNumber ?? '');
    setEmail(user.email ?? '');
    setPhone(user.phone ?? '');
    setAvatarUrl(user.avatarUrl);
    setError(null);
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('กรุณาเลือกไฟล์รูปภาพเท่านั้น (PNG, JPG, WebP)');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setError('ขนาดไฟล์รูปภาพต้องไม่เกิน 2 MB');
      e.target.value = '';
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('กรุณากรอกชื่อ-นามสกุล');
      return;
    }

    updateCurrentUserProfile({
      name: trimmedName,
      position: position.trim() || user.position,
      department: department.trim() || user.department,
      licenseNumber: licenseNumber.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      avatarUrl,
      avatarInitials: computeInitials(trimmedName, user.avatarInitials),
    });
    onClose();
  };

  const previewInitials = computeInitials(name, user.avatarInitials);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-profile-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 bg-[#003B73] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
              <UserRound className="h-5 w-5" />
            </div>
            <div>
              <h2 id="user-profile-modal-title" className="text-base font-bold leading-tight">
                ข้อมูลบัญชีผู้ใช้งาน
              </h2>
              <p className="mt-0.5 text-xs text-sky-100">
                ตรวจสอบรายละเอียด แก้ไขข้อมูลส่วนตัว และเปลี่ยนรูปโปรไฟล์
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="rounded-lg p-1.5 text-sky-200 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="max-h-[78vh] overflow-y-auto p-5">
          {/* Avatar Upload & Meta */}
          <div className="flex flex-col items-center gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row">
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || user.name}
                  className="h-20 w-20 rounded-full border-2 border-white object-cover shadow-md ring-2 ring-[#00856A]/30"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white bg-[#00856A] text-xl font-bold text-white shadow-md ring-2 ring-[#00856A]/30">
                  {previewInitials}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="อัปโหลดรูปโปรไฟล์ใหม่"
                aria-label="อัปโหลดรูปโปรไฟล์ใหม่"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#003B73] text-white shadow-sm transition hover:bg-[#002a52]"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#00856A]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {ROLE_META[role].shortLabel}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 tabular-nums">
                  {user.id}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                รองรับไฟล์ PNG, JPG หรือ WebP ขนาดไม่เกิน 2 MB
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#003B73] shadow-xs transition hover:border-[#003B73]/30 hover:bg-sky-50"
                >
                  <Camera className="h-3.5 w-3.5" />
                  เปลี่ยนรูปโปรไฟล์
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl(undefined)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    ลบรูป
                  </button>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Profile Fields */}
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                ชื่อ-นามสกุล <span className="text-rose-500">*</span>
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
                placeholder="เช่น นพ. สมเกียรติ พรหมศิริ"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-position"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                ตำแหน่ง
              </label>
              <input
                id="profile-position"
                type="text"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
                placeholder="เช่น ผู้ตรวจราชการเขตสุขภาพที่ 9"
              />
            </div>

            <div>
              <label
                htmlFor="profile-department"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                หน่วยงาน / แผนก
              </label>
              <input
                id="profile-department"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
              />
            </div>

            <div>
              <label
                htmlFor="profile-license"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                เลขใบประกอบวิชาชีพ
              </label>
              <input
                id="profile-license"
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                placeholder="เช่น ว.48291"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-slate-900 tabular-nums outline-none transition focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                อีเมลราชการ
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@moph.go.th"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-phone"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                เบอร์โทรศัพท์ติดต่อ
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="044-000-000"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-slate-900 tabular-nums outline-none transition focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
                />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5">
            <label
              htmlFor="modal-role-switcher"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#003B73]"
            >
              <Shield className="h-3.5 w-3.5" />
              สลับบทบาทผู้ใช้งาน (Role Switcher)
            </label>
            <select
              id="modal-role-switcher"
              value={role}
              onChange={(e) => {
                const nextRole = e.target.value as UserRole;
                setRole(nextRole);
                const allowed = ROLE_META[nextRole].allowedRoutes;
                if (!allowed.includes(location.pathname)) {
                  navigate(allowed[0]);
                }
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#003B73] outline-none focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15"
            >
              <option value="executive">ผู้บริหาร (Executive)</option>
              <option value="opd_staff">หัวหน้าแผนก (OPD Staff)</option>
              <option value="physician">แพทย์ (Physician)</option>
              <option value="nurse_pharmacist">พยาบาล / เภสัชกร</option>
              <option value="it_admin">ผู้ดูแลระบบ / DPO</option>
            </select>
          </div>

          {/* Actions */}
          <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00856A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006f58]"
            >
              <Check className="h-4 w-4" />
              บันทึกการเปลี่ยนแปลง
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
