import { useState } from 'react';
import { AlertTriangle, BellRing, CheckCircle2, Save } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import type { ServicePointSLA } from '../types/portal';

export function SlaSettingsPage() {
  const { selectedHospital, slaConfigs, setSlaConfigs, showToast } = usePortal();
  const [draftSla, setDraftSla] = useState<ServicePointSLA[]>(() => slaConfigs);

  const updateField = (
    id: string,
    field:
      | 'normalMaxMinutes'
      | 'warningMaxMinutes'
      | 'criticalOverMinutes'
      | 'maxWaitingQueueAlert',
    value: number,
  ) => {
    const safeVal = Number.isNaN(value) ? 0 : Math.max(1, value);
    setDraftSla((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: safeVal } : item)),
    );
  };

  const toggleAutoAlert = (id: string) => {
    setDraftSla((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, autoAlertEnabled: !item.autoAlertEnabled } : item,
      ),
    );
  };

  const handleSave = () => {
    setSlaConfigs(draftSla);
    showToast(
      'บันทึกการตั้งค่า SLA เรียบร้อยแล้ว',
      `อัปเดตเกณฑ์แจ้งเตือนจุดคอขวดของ ${selectedHospital.name} และซิงก์กับหน้า Dashboard แล้ว`,
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ตั้งค่าเกณฑ์ SLA รายจุดบริการ (Department SLA Threshold Configuration)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            กำหนดเกณฑ์ระยะเวลารอคอยมาตรฐานและจำนวนคิวสูงสุดเพื่อแจ้งเตือนจุดคอขวดอัตโนมัติสำหรับ{' '}
            {selectedHospital.name}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00856A] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#006E57]"
        >
          <Save className="h-4 w-4" />
          บันทึกการตั้งค่า SLA
        </button>
      </div>

      {/* Legend Strip */}
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E2E8F0] bg-white px-5 py-3 text-xs">
        <span className="font-semibold text-slate-700">ความหมายตัวชี้วัด SLA:</span>
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
          ปกติ (สีเขียว)
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
          เฝ้าระวัง (สีเหลือง)
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
          วิกฤต / คอขวด (สีแดง)
        </span>
      </div>

      {/* SLA Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3.5">จุดบริการ / แผนก</th>
                <th className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[#10B981]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    เกณฑ์ปกติ - สีเขียว (ไม่เกิน X นาที)
                  </span>
                </th>
                <th className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[#F59E0B]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    เกณฑ์เฝ้าระวัง - สีเหลือง (นาที)
                  </span>
                </th>
                <th className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 text-[#EF4444]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    เกณฑ์วิกฤต/คอขวด - สีแดง (เกิน X นาที)
                  </span>
                </th>
                <th className="px-4 py-3.5">จำนวนคิวรอสูงสุดที่แจ้งเตือน (คิว)</th>
                <th className="px-5 py-3.5 text-right">แจ้งเตือนจุดคอขวดอัตโนมัติ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {draftSla.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{row.servicePoint}</p>
                    <p className="tabular-nums text-[11px] text-slate-500">
                      สถานะปัจจุบัน: รอ {row.currentAvgWaitMinutes} นาที ({row.currentWaitingQueues}{' '}
                      คิว)
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={240}
                        value={row.normalMaxMinutes}
                        onChange={(e) =>
                          updateField(row.id, 'normalMaxMinutes', Number(e.target.value))
                        }
                        className="tabular-nums w-20 rounded-lg border border-emerald-200 bg-emerald-50/40 px-2.5 py-1.5 text-right text-sm font-semibold text-slate-900 outline-none focus:border-[#10B981]"
                      />
                      <span className="text-xs text-slate-500">นาที</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={240}
                        value={row.warningMaxMinutes}
                        onChange={(e) =>
                          updateField(row.id, 'warningMaxMinutes', Number(e.target.value))
                        }
                        className="tabular-nums w-20 rounded-lg border border-amber-200 bg-amber-50/40 px-2.5 py-1.5 text-right text-sm font-semibold text-slate-900 outline-none focus:border-[#F59E0B]"
                      />
                      <span className="text-xs text-slate-500">นาที</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={300}
                        value={row.criticalOverMinutes}
                        onChange={(e) =>
                          updateField(row.id, 'criticalOverMinutes', Number(e.target.value))
                        }
                        className="tabular-nums w-20 rounded-lg border border-red-200 bg-red-50/40 px-2.5 py-1.5 text-right text-sm font-semibold text-slate-900 outline-none focus:border-[#EF4444]"
                      />
                      <span className="text-xs text-slate-500">นาที</span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={row.maxWaitingQueueAlert}
                        onChange={(e) =>
                          updateField(row.id, 'maxWaitingQueueAlert', Number(e.target.value))
                        }
                        className="tabular-nums w-20 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-right text-sm font-semibold text-slate-900 outline-none focus:border-[#003B73]"
                      />
                      <span className="text-xs text-slate-500">คิว</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <BellRing
                        className={`h-4 w-4 ${
                          row.autoAlertEnabled ? 'text-[#00856A]' : 'text-slate-300'
                        }`}
                      />
                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.autoAlertEnabled}
                        onClick={() => toggleAutoAlert(row.id)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                          row.autoAlertEnabled ? 'bg-[#00856A]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                            row.autoAlertEnabled ? 'translate-x-5.5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
