import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Droplets,
  Eye,
  Filter,
  LineChart as LineChartIcon,
  Lock,
  Printer,
  ShieldCheck,
  Table2,
  Unlock,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LabDetailModal } from '../components/LabDetailModal';
import { SpecificConsentModal } from '../components/SpecificConsentModal';
import { usePortal } from '../context/PortalContext';
import {
  CROSS_LAB_RESULTS,
  LAB_TREND_SERIES,
  SENSITIVE_LAB_ROWS,
} from '../data/crossLabData';
import type { LabResultRow, LabTrendPoint } from '../types/portal';

const SOURCE_OPTIONS = ['ทุกแหล่งข้อมูล', 'รพ.มหาราชนครราชสีมา', 'รพ.พิมาย', 'MOPH PHR'] as const;
const GROUP_OPTIONS = ['ทั้งหมด', 'เคมีคลินิก', 'โลหิตวิทยา CBC', 'การทำงานของไต'] as const;

export function CrossLabViewerPage() {
  const {
    user,
    role,
    selectedHospital,
    activeLabPatient,
    activeLabGrant,
    sensitiveUnlocked,
    unlockSensitiveLabs,
    showToast,
  } = usePortal();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table');
  const [sourceFilter, setSourceFilter] = useState<string>('ทุกแหล่งข้อมูล');
  const [groupFilter, setGroupFilter] = useState<string>('ทั้งหมด');
  const [abnormalOnly, setAbnormalOnly] = useState<boolean>(false);
  const [selectedTrendKey, setSelectedTrendKey] = useState<
    'eGFR' | 'HbA1c' | 'Creatinine' | 'Hemoglobin'
  >('eGFR');
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [selectedLab, setSelectedLab] = useState<LabResultRow | null>(null);
  const [patientDetailsExpanded, setPatientDetailsExpanded] = useState(false);

  const isPhysician = role === 'physician';

  const formattedNow = useMemo(() => {
    const now = new Date();
    return now.toLocaleString('th-TH', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, []);

  const watermarkText = `${user.name} (${user.licenseNumber ?? 'ว.48291'}) • ${
    selectedHospital.id === 'hosp-all' ? 'รพ.มหาราชนครราชสีมา' : selectedHospital.name
  } • ${formattedNow}`;

  const filteredLabs = useMemo(() => {
    return CROSS_LAB_RESULTS.filter((row) => {
      if (row.patientId !== activeLabPatient.id) return false;
      if (sourceFilter !== 'ทุกแหล่งข้อมูล' && row.sourceHospital !== sourceFilter) return false;
      if (groupFilter !== 'ทั้งหมด' && row.labGroup !== groupFilter) return false;
      if (abnormalOnly && row.status === 'normal') return false;
      return true;
    });
  }, [activeLabPatient.id, sourceFilter, groupFilter, abnormalOnly]);

  const activeTrendSeries = useMemo(
    () => LAB_TREND_SERIES.find((s) => s.testKey === selectedTrendKey) ?? LAB_TREND_SERIES[0],
    [selectedTrendKey],
  );

  const handlePrint = () => {
    showToast('เตรียมพิมพ์รายงานผล Lab (ติดลายน้ำ PDPA)', watermarkText);
    window.print();
  };

  return (
    <div className="relative space-y-6">
      {/* Dynamic Diagonal Repeating Security Watermark Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none opacity-[0.055]"
      >
        <div className="-rotate-24 grid h-[150vh] w-[150vw] -translate-x-24 -translate-y-24 grid-cols-2 gap-10 sm:grid-cols-3 sm:gap-16">
          {Array.from({ length: 18 }).map((_, idx) => (
            <div
              key={idx}
              className="flex items-center justify-center whitespace-nowrap text-[10px] font-bold tracking-wide text-[#003B73] sm:text-xs"
            >
              {watermarkText}
            </div>
          ))}
        </div>
      </div>

      {/* Sticky Patient & Session Header */}
      <div className="sticky top-[124px] z-20 rounded-xl border border-[#E2E8F0] bg-white/95 p-3 shadow-xs backdrop-blur-xs md:top-16 md:p-4 sm:px-6">
        <div className="md:hidden">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-slate-900">{activeLabPatient.name}</h1>
              <p className="tabular-nums truncate text-[11px] text-slate-600">
                CID: {activeLabPatient.cidMasked}
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-[#EF4444]">
              แพ้ยา
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPatientDetailsExpanded((expanded) => !expanded)}
            aria-expanded={patientDetailsExpanded}
            className="mt-1 inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#003B73]"
          >
            ดูรายละเอียด
            {patientDetailsExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
          {patientDetailsExpanded && (
            <div className="mt-2 space-y-2 border-t border-[#E2E8F0] pt-2">
              <p className="text-xs text-slate-600">
                {activeLabPatient.ageSex} • {activeLabPatient.bloodType} • HN: {activeLabPatient.hn}
              </p>
              <p className="text-xs font-medium text-[#EF4444]">{activeLabPatient.allergy}</p>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#00856A]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {activeLabPatient.expiryLabel}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs font-semibold text-slate-700"
                >
                  <Printer className="h-3.5 w-3.5" />
                  พิมพ์ผล Lab
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/cross-lab/search')}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#003B73] px-3 text-xs font-semibold text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  เปลี่ยนผู้ป่วย
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="hidden md:block">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900">{activeLabPatient.name}</h1>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {activeLabPatient.ageSex}
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-2 py-0.5 text-xs font-semibold text-[#003B73]">
                <Droplets className="h-3 w-3" />
                {activeLabPatient.bloodType}
              </span>
              <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-[#EF4444]">
                {activeLabPatient.allergy}
              </span>
            </div>
            <p className="tabular-nums text-xs text-slate-600">
              CID (PDPA): {activeLabPatient.cidMasked} • HN: {activeLabPatient.hn}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                activeLabGrant === 'Break-Glass'
                  ? 'border-red-200 bg-red-50 text-[#EF4444]'
                  : activeLabGrant === 'e-Referral'
                    ? 'border-sky-200 bg-sky-50 text-[#003B73]'
                    : 'border-emerald-200 bg-emerald-50 text-[#00856A]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {activeLabGrant === 'Break-Glass'
                ? 'สิทธิ์ฉุกเฉิน Break-Glass • หมดอายุใน 02:00 ชม.'
                : activeLabPatient.expiryLabel}
            </span>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Printer className="h-3.5 w-3.5" />
              พิมพ์ผล Lab (ติดลายน้ำ)
            </button>

            <button
              type="button"
              onClick={() => navigate('/cross-lab/search')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#003B73] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#002850]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              เปลี่ยนผู้ป่วย
            </button>
          </div>
        </div>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0]">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
              viewMode === 'table'
                ? 'border-[#00856A] text-[#00856A]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Table2 className="h-4 w-4" />
            ตารางผล Lab ข้าม รพ. (Table View)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
              viewMode === 'chart'
                ? 'border-[#00856A] text-[#00856A]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <LineChartIcon className="h-4 w-4" />
            กราฟเปรียบเทียบแนวโน้ม (Lab Trend Chart)
          </button>
        </div>

        <span className="pb-2 text-xs text-slate-500">
          สิทธิ์ผู้ใช้งานปัจจุบัน:{' '}
          <strong className="text-[#003B73]">
            {isPhysician ? 'แพทย์ (เข้าถึงข้อมูลเต็มรูปแบบ)' : 'พยาบาล / เภสัชกร (ผล Lab ทั่วไป)'}
          </strong>
        </span>
      </div>

      {/* TAB 1: Table View */}
      {viewMode === 'table' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4">
            <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-2 lg:flex">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-slate-400" />
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A] sm:w-auto"
                >
                  {SOURCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value)}
                className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A] sm:w-auto"
              >
                {GROUP_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    กลุ่มตรวจ: {opt}
                  </option>
                ))}
              </select>
            </div>

            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#E2E8F0] bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={abnormalOnly}
                onChange={(e) => setAbnormalOnly(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#EF4444]"
              />
              แสดงเฉพาะค่าผิดปกติ
            </label>
          </div>

          {/* Clinical Lab Table */}
          <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">วันที่-เวลาตรวจ</th>
                    <th className="px-4 py-3">โรงพยาบาลต้นทาง</th>
                    <th className="px-4 py-3">รายการตรวจ (รหัส LOINC)</th>
                    <th className="px-4 py-3 text-right">ผลตรวจ</th>
                    <th className="px-4 py-3">หน่วย</th>
                    <th className="px-4 py-3">ค่าอ้างอิงปกติ</th>
                    <th className="px-4 py-3">สถานะ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                  {filteredLabs.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedLab(row)}
                      className="cursor-pointer transition hover:bg-sky-50/60"
                      title="คลิกเพื่อดูรายละเอียดและกราฟแนวโน้มผลตรวจ"
                    >
                      <td className="tabular-nums px-4 py-3 text-slate-600">{row.dateTime}</td>
                      <td className="px-4 py-3 font-medium text-[#003B73]">
                        {row.sourceHospital}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-semibold text-slate-900">{row.testName}</p>
                          {row.isCritical && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444] px-2 py-0.5 text-[10px] font-bold text-white">
                              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                              ค่าวิกฤต (Critical)
                            </span>
                          )}
                        </div>
                        <p className="tabular-nums text-[11px] text-slate-500">
                          {row.loincCode} • {row.labGroup}
                        </p>
                      </td>
                      <td
                        className={`tabular-nums px-4 py-3 text-right font-bold ${
                          row.status === 'high'
                            ? 'text-[#EF4444]'
                            : row.status === 'low'
                              ? 'text-[#F59E0B]'
                              : 'text-slate-900'
                        }`}
                      >
                        {row.value}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{row.unit}</td>
                      <td className="tabular-nums px-4 py-3 text-slate-600">{row.refRange}</td>
                      <td className="px-4 py-3">
                        {row.status === 'normal' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                            <CheckCircle2 className="h-3 w-3" />
                            ปกติ
                          </span>
                        ) : row.status === 'high' ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#EF4444]">
                            <AlertCircle className="h-3 w-3" />
                            สูง (H)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#F59E0B]">
                            <AlertCircle className="h-3 w-3" />
                            ต่ำ (L)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-[#E2E8F0] md:hidden">
              {filteredLabs.map((row) => (
                <article
                  key={row.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedLab(row)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedLab(row);
                    }
                  }}
                  className="cursor-pointer space-y-2 p-4 transition hover:bg-sky-50/60 active:bg-sky-50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-semibold text-slate-900">{row.testName}</p>
                        {row.isCritical && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444] px-2 py-0.5 text-[10px] font-bold text-white">
                            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-white" />
                            ค่าวิกฤต (Critical)
                          </span>
                        )}
                      </div>
                      <p className="tabular-nums text-[11px] text-slate-500">
                        {row.loincCode} • {row.labGroup}
                      </p>
                    </div>
                    <p
                      className={`tabular-nums shrink-0 text-right text-lg font-bold ${
                        row.status === 'high'
                          ? 'text-[#EF4444]'
                          : row.status === 'low'
                            ? 'text-[#F59E0B]'
                            : 'text-slate-900'
                      }`}
                    >
                      {row.value} <span className="text-xs font-medium">{row.unit}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-600">
                    <span className="tabular-nums">{row.dateTime}</span>
                    <span className="font-medium text-[#003B73]">{row.sourceHospital}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="tabular-nums text-xs text-slate-600">
                      ค่าอ้างอิง: {row.refRange}
                    </span>
                    <div className="flex items-center gap-2">
                      {row.status === 'normal' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-[#10B981]">
                          <CheckCircle2 className="h-3 w-3" />
                          ปกติ
                        </span>
                      ) : row.status === 'high' ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-semibold text-[#EF4444]">
                          <AlertCircle className="h-3 w-3" />
                          สูง (H)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-[#F59E0B]">
                          <AlertCircle className="h-3 w-3" />
                          ต่ำ (L)
                        </span>
                      )}
                      <span className="text-[11px] font-semibold text-[#003B73]">
                        ดูกราฟแนวโน้ม →
                      </span>
                    </div>
                  </div>
                </article>
              ))}
              {filteredLabs.length === 0 && (
                <p className="p-6 text-center text-sm text-slate-500">ไม่พบผลตรวจตามเงื่อนไข</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Lab Trend Chart */}
      {viewMode === 'chart' && (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                กราฟเปรียบเทียบแนวโน้มผลตรวจข้ามโรงพยาบาล ({activeTrendSeries.label})
              </h2>
              <p className="text-xs text-slate-500">
                เชื่อมโยงผลตรวจย้อนหลังระหว่าง รพ.พิมาย, MOPH PHR และ รพ.มหาราชนครราชสีมา •{' '}
                <span className="font-semibold text-[#00856A]">{activeTrendSeries.refLabel}</span>
              </p>
            </div>

            {/* Test Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {LAB_TREND_SERIES.map((series) => (
                <button
                  key={series.testKey}
                  type="button"
                  onClick={() => setSelectedTrendKey(series.testKey)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    selectedTrendKey === series.testKey
                      ? 'bg-[#003B73] text-white shadow-xs'
                      : 'border border-[#E2E8F0] bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {series.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[280px] w-full lg:h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={activeTrendSeries.points}
                margin={{ top: 16, right: 24, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#334155', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  angle={-30}
                  textAnchor="end"
                  height={48}
                />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={['auto', 'auto']}
                />
                {activeTrendSeries.refMin !== undefined && (
                  <ReferenceLine
                    y={activeTrendSeries.refMin}
                    stroke="#10B981"
                    strokeDasharray="5 4"
                    label={{
                      value: activeTrendSeries.refLabel,
                      position: 'insideTopRight',
                      fill: '#10B981',
                      fontSize: 11,
                    }}
                  />
                )}
                {activeTrendSeries.refMax !== undefined && (
                  <ReferenceLine
                    y={activeTrendSeries.refMax}
                    stroke="#EF4444"
                    strokeDasharray="5 4"
                    label={{
                      value: activeTrendSeries.refLabel,
                      position: 'insideTopRight',
                      fill: '#EF4444',
                      fontSize: 11,
                    }}
                  />
                )}
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const pt = payload[0].payload as LabTrendPoint;
                    return (
                      <div className="rounded-lg border border-[#E2E8F0] bg-white p-3 text-xs shadow-md">
                        <p className="font-bold text-slate-900">{pt.date}</p>
                        <p className="mt-1 font-semibold text-[#003B73]">
                          ผลตรวจ: {pt.value} {pt.unit}
                        </p>
                        <p className="mt-0.5 text-slate-600">รพ.ต้นทาง: {pt.sourceHospital}</p>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  name={activeTrendSeries.label}
                  stroke="#003B73"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#00856A', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 7, fill: '#003B73' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Sensitive Lab Masking Card (Bottom Section) */}
      <div className="rounded-xl border border-amber-200 bg-white p-5">
        <div className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-[#F59E0B]">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  รายการตรวจกลุ่มข้อมูลอ่อนไหว (Sensitive Lab)
                </h2>
                {isPhysician && sensitiveUnlocked && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                    <Unlock className="h-3 w-3" />
                    อัปเดตสิทธิ์แล้ว
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                ได้รับการคุ้มครองระดับสูงสุดตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)
              </p>
            </div>
          </div>

          {isPhysician ? (
            !sensitiveUnlocked && (
              <button
                type="button"
                onClick={() => setShowConsentModal(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#003B73] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#002850]"
              >
                <Eye className="h-4 w-4" />
                ขอปลดล็อกเฉพาะราย (Specific Consent)
              </button>
            )
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              <Lock className="h-3.5 w-3.5" />
              ซ่อนถาวรตามสิทธิ์ผู้ใช้งาน (เฉพาะแพทย์เท่านั้น)
            </span>
          )}
        </div>

        <div className="mt-4 divide-y divide-[#E2E8F0]">
          {SENSITIVE_LAB_ROWS.map((row) => {
            const canSeeActual = isPhysician && sensitiveUnlocked;
            return (
              <div
                key={row.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{row.testName}</p>
                  <p className="tabular-nums text-xs text-slate-500">
                    {row.loincCode} • {row.sourceHospital} • {row.dateTime}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {canSeeActual ? (
                    <>
                      <span className="text-sm font-bold text-slate-900">{row.actualValue}</span>
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                        {row.statusLabel}
                      </span>
                    </>
                  ) : (
                    <span
                      className="select-none rounded-md border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-sm tracking-widest text-slate-400 blur-[2px]"
                      aria-label="ข้อมูลถูกปิดบัง"
                    >
                      ••••••••
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lab Result Detail Modal */}
      {selectedLab && (
        <LabDetailModal
          lab={selectedLab}
          patientId={activeLabPatient.id}
          patientName={activeLabPatient.name}
          patientCidMasked={activeLabPatient.cidMasked}
          onClose={() => setSelectedLab(null)}
        />
      )}

      {/* Specific Consent Modal */}
      {showConsentModal && (
        <SpecificConsentModal
          patient={activeLabPatient}
          onClose={() => setShowConsentModal(false)}
          onUnlock={(methodLabel) => {
            unlockSensitiveLabs(methodLabel);
            setShowConsentModal(false);
          }}
        />
      )}
    </div>
  );
}
