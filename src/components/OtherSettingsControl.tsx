import { useEffect, useState } from 'react';
import { Check, Save, Settings, X } from 'lucide-react';
import { usePortal, type FontSizeOption } from '../context/PortalContext';

const FONT_SIZE_OPTIONS: FontSizeOption[] = [12, 14, 15, 16, 18];

const THEME_PALETTES = [
  {
    group: 'ทางการ',
    colors: [
      '#003B73',
      '#6E1E2B',
      '#1A3D2F',
      '#783F1D',
      '#2B4E63',
      '#5B2648',
      '#3B3863',
      '#3C2F46',
    ],
  },
  {
    group: 'Luxury',
    colors: [
      '#092242',
      '#7A0C22',
      '#0A3628',
      '#A14612',
      '#0F4959',
      '#610B38',
      '#42155C',
      '#F37021',
    ],
  },
  {
    group: 'สดใส',
    colors: [
      '#1668FF',
      '#F23C2C',
      '#27B855',
      '#FA9600',
      '#00B8FA',
      '#FA2474',
      '#6C2BD9',
      '#433D58',
    ],
  },
  {
    group: 'เรียบง่าย',
    colors: [
      '#6C8BA6',
      '#B87B79',
      '#84A387',
      '#C89E74',
      '#9BB8C7',
      '#C69BA8',
      '#B3A8CE',
      '#89A8D6',
    ],
  },
] as const;

export function OtherSettingsControl() {
  const {
    fontSize,
    setFontSize,
    themeColor,
    setThemeColor,
    sessionTimeoutMin,
    setSessionTimeoutMin,
    sessionTimeoutEnabled,
    setSessionTimeoutEnabled,
    autoClearMessages,
    setAutoClearMessages,
    showToast,
  } = usePortal();

  const [open, setOpen] = useState(false);
  const [draftSessionMin, setDraftSessionMin] = useState(String(sessionTimeoutMin));
  const [draftMin, setDraftMin] = useState(String(autoClearMessages.min));
  const [draftSec, setDraftSec] = useState(String(autoClearMessages.sec));

  useEffect(() => {
    if (!open) return;
    setDraftSessionMin(String(sessionTimeoutMin));
    setDraftMin(String(autoClearMessages.min));
    setDraftSec(String(autoClearMessages.sec));
  }, [open, sessionTimeoutMin, autoClearMessages]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleSaveAutoClear = () => {
    const min = Number(draftMin);
    const sec = Number(draftSec);
    setAutoClearMessages({ min, sec });
    showToast(
      'บันทึก Auto Clear Messages สำเร็จ',
      `แจ้งเตือนจะปิดอัตโนมัติใน ${Math.max(0, Math.round(min) || 0)} นาที ${Math.max(0, Math.round(sec) || 0)} วินาที`,
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="ตั้งค่าระบบและการแสดงผล (Other Settings)"
        title="ตั้งค่าระบบและการแสดงผล (Other Settings)"
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
          open
            ? 'border-[#00856A] bg-emerald-50 text-[#00856A]'
            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-white'
        }`}
      >
        <Settings className="h-4 w-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="OTHER SETTINGS"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-sm flex-col bg-[#F8FAFC] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
              <h2 className="text-sm font-bold tracking-wide text-[#00856A]">
                OTHER SETTINGS
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="ปิดหน้าต่างตั้งค่า"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Settings Cards */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {/* 1. SESSION TIME (MINUTE) */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                <div className="mb-3 border-l-4 border-[#00856A] pl-2.5 text-xs font-bold tracking-wide text-[#00856A]">
                  SESSION TIME (MINUTE)
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={sessionTimeoutEnabled}
                    aria-label="เปิด/ปิด การตั้งเวลา Session Time"
                    onClick={() => {
                      const next = !sessionTimeoutEnabled;
                      setSessionTimeoutEnabled(next);
                      showToast(
                        next ? 'เปิดใช้งาน Session Time แล้ว' : 'ปิดใช้งาน Session Time แล้ว',
                        next ? `หมดเวลาเชื่อมต่ออัตโนมัติใน ${sessionTimeoutMin} นาที` : undefined,
                      );
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      sessionTimeoutEnabled ? 'bg-[#00856A]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                        sessionTimeoutEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={240}
                    disabled={!sessionTimeoutEnabled}
                    value={draftSessionMin}
                    onChange={(e) => {
                      setDraftSessionMin(e.target.value);
                      const parsed = Number(e.target.value);
                      if (Number.isFinite(parsed) && parsed >= 1) {
                        setSessionTimeoutMin(parsed);
                      }
                    }}
                    onBlur={() => {
                      const parsed = Number(draftSessionMin);
                      const safe = Math.max(1, Math.min(240, Math.round(parsed) || 20));
                      setDraftSessionMin(String(safe));
                      setSessionTimeoutMin(safe);
                    }}
                    aria-label="Session time in minutes"
                    className="tabular-nums w-24 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#00856A] focus:ring-2 focus:ring-[#00856A]/15 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                  />
                  <span className="text-xs font-medium text-slate-500">นาที</span>
                </div>
              </div>

              {/* 2. สี THEME */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                <div className="mb-3 flex items-center justify-between">
                  <div className="border-l-4 border-[#00856A] pl-2.5 text-xs font-bold tracking-wide text-[#00856A]">
                    สี THEME
                  </div>
                  {themeColor !== '#003B73' && (
                    <button
                      type="button"
                      onClick={() => {
                        setThemeColor('#003B73');
                        showToast('รีเซ็ตเป็นสี CI มาตรฐาน', 'Deep Medical Navy (#003B73)');
                      }}
                      className="text-[11px] font-semibold text-[#003B73] hover:underline"
                    >
                      รีเซ็ตสี CI
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {THEME_PALETTES.map((group) => (
                    <div key={group.group}>
                      <p className="mb-1.5 text-xs font-medium text-slate-600">{group.group}</p>
                      <div className="grid grid-cols-8 gap-1.5">
                        {group.colors.map((hex) => {
                          const isSelected = themeColor.toLowerCase() === hex.toLowerCase();
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => {
                                setThemeColor(hex);
                                showToast('เปลี่ยนสีธีมสำเร็จ', `สีหลักถูกอัปเดตเป็น ${hex}`);
                              }}
                              title={`เลือกสี ${hex}`}
                              aria-label={`เลือกสีธีม ${hex}`}
                              className={`flex h-8 w-8 items-center justify-center rounded-full transition hover:scale-105 ${
                                isSelected ? 'ring-2 ring-slate-900 ring-offset-2' : ''
                              }`}
                              style={{ backgroundColor: hex }}
                            >
                              {isSelected && <Check className="h-3.5 w-3.5 text-white" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. ขนาด FONT */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                <div className="mb-3 border-l-4 border-[#00856A] pl-2.5 text-xs font-bold tracking-wide text-[#00856A]">
                  ขนาด FONT
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {FONT_SIZE_OPTIONS.map((size) => {
                    const active = fontSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setFontSize(size);
                          showToast(`ปรับขนาดตัวอักษรเป็น ${size} px`);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-semibold tabular-nums transition ${
                          active
                            ? 'border-[#00856A] bg-[#00856A] text-white shadow-xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#00856A]/40 hover:bg-emerald-50/40'
                        }`}
                        style={{ fontSize: `${Math.max(11, Math.min(16, size - 1))}px` }}
                      >
                        <span className="font-serif tracking-tight">T</span>
                        <span className="-ml-1 text-[0.78em] font-serif">T</span>
                        <span className="ml-0.5">{size}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. AUTO CLEAR E-MESSAGES */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
                <div className="mb-3 border-l-4 border-[#00856A] pl-2.5 text-xs font-bold tracking-wide text-[#00856A]">
                  AUTO CLEAR E-MESSAGES
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={draftMin}
                      onChange={(e) => setDraftMin(e.target.value)}
                      aria-label="Auto clear minutes"
                      className="tabular-nums w-12 px-2 py-2 text-center text-xs text-slate-900 outline-none"
                    />
                    <span className="border-l border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-600">
                      Min
                    </span>
                  </div>
                  <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={draftSec}
                      onChange={(e) => setDraftSec(e.target.value)}
                      aria-label="Auto clear seconds"
                      className="tabular-nums w-12 px-2 py-2 text-center text-xs text-slate-900 outline-none"
                    />
                    <span className="border-l border-slate-200 bg-slate-50 px-2 py-2 text-xs text-slate-600">
                      Sec
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSaveAutoClear}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00856A] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006f58]"
                  >
                    <Save className="h-3.5 w-3.5" />
                    บันทึก
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
