import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertOctagon,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  FlaskConical,
  Pill,
  ShieldCheck,
  X,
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
import { CRITICAL_LAB_SOP_RULES } from '../data/criticalLabSopData';
import { LAB_TREND_SERIES } from '../data/crossLabData';
import type { LabResultRow, LabTrendPoint } from '../types/portal';

interface LabDetailModalProps {
  lab: LabResultRow;
  patientId: string;
  patientName: string;
  patientCidMasked: string;
  onClose: () => void;
}

function buildFallbackHistory(lab: LabResultRow): {
  points: LabTrendPoint[];
  refMax?: number;
  refMin?: number;
  refLabel: string;
} {
  const numeric = parseFloat(lab.value.replaceAll(',', ''));
  const safeVal = Number.isFinite(numeric) ? numeric : 1;
  const factors = lab.status === 'high' ? [0.84, 0.89, 0.93, 0.96, 1] : lab.status === 'low' ? [1.14, 1.1, 1.06, 1.03, 1] : [0.97, 1.01, 0.99, 1.02, 1];
  const dates = ['12 มิ.ย. 69', '18 ส.ค. 69', '02 ต.ค. 69', '14 พ.ย. 69', '10 ธ.ค. 69'];
  const hospitals = ['รพ.พิมาย', 'รพ.พิมาย', 'MOPH PHR', 'รพ.พิมาย', lab.sourceHospital];

  const decimals = lab.value.includes('.') ? Math.min(2, lab.value.split('.')[1]?.length ?? 1) : 0;
  const points: LabTrendPoint[] = dates.map((date, idx) => ({
    date,
    sourceHospital: hospitals[idx],
    value: Number((safeVal * factors[idx]).toFixed(decimals)),
    unit: lab.unit,
  }));

  const rangeMatch = lab.refRange.match(/([\d.]+)\s*-\s*([\d.]+)/);
  const ltMatch = lab.refRange.match(/<\s*([\d.]+)/);
  const gteMatch = lab.refRange.match(/≥\s*([\d.]+)/);

  return {
    points,
    refMin: rangeMatch ? parseFloat(rangeMatch[1]) : gteMatch ? parseFloat(gteMatch[1]) : undefined,
    refMax: rangeMatch ? parseFloat(rangeMatch[2]) : ltMatch ? parseFloat(ltMatch[1]) : undefined,
    refLabel: `ค่าอ้างอิง: ${lab.refRange}`,
  };
}

export function LabDetailModal({
  lab,
  patientId,
  patientName,
  patientCidMasked,
  onClose,
}: LabDetailModalProps) {
  const navigate = useNavigate();
  const [sopExpanded, setSopExpanded] = useState(true);

  const matchedSopRule = useMemo(
    () =>
      lab.sopRuleId
        ? CRITICAL_LAB_SOP_RULES.find((r) => r.id === lab.sopRuleId) ?? null
        : null,
    [lab.sopRuleId],
  );

  const matchedSeries = useMemo(() => {
    if (patientId !== 'pat-1') return undefined;
    const lower = lab.testName.toLowerCase();
    if (lower.includes('egfr')) return LAB_TREND_SERIES.find((s) => s.testKey === 'eGFR');
    if (lower.includes('hba1c')) return LAB_TREND_SERIES.find((s) => s.testKey === 'HbA1c');
    if (lower.includes('creatinine')) return LAB_TREND_SERIES.find((s) => s.testKey === 'Creatinine');
    if (lower.includes('hemoglobin')) return LAB_TREND_SERIES.find((s) => s.testKey === 'Hemoglobin');
    return undefined;
  }, [patientId, lab.testName]);

  const trendData = useMemo(() => {
    if (matchedSeries) {
      return {
        points: matchedSeries.points,
        refMin: matchedSeries.refMin,
        refMax: matchedSeries.refMax,
        refLabel: matchedSeries.refLabel,
      };
    }
    return buildFallbackHistory(lab);
  }, [matchedSeries, lab]);

  const deltaText = useMemo(() => {
    const pts = trendData.points;
    if (pts.length < 2) return '—';
    const diff = pts[pts.length - 1].value - pts[pts.length - 2].value;
    const sign = diff > 0 ? '+' : '';
    return `${sign}${Number(diff.toFixed(2))} ${lab.unit}`;
  }, [trendData.points, lab.unit]);

  const clinicalNote =
    lab.status === 'high'
      ? `ค่าผลตรวจสูงกว่าเกณฑ์ปกติ (${lab.refRange} ${lab.unit}) ควรประเมินร่วมกับอาการทางคลินิก ประวัติการใช้ยา และพิจารณาตรวจติดตามซ้ำตามดุลยพินิจแพทย์`
      : lab.status === 'low'
        ? `ค่าผลตรวจต่ำกว่าเกณฑ์ปกติ (${lab.refRange} ${lab.unit}) ควรติดตามแนวโน้มเทียบกับผลย้อนหลังข้ามโรงพยาบาล และพิจารณาปรับแผนการรักษา`
        : `ค่าผลตรวจอยู่ในเกณฑ์อ้างอิงปกติ (${lab.refRange} ${lab.unit}) แนะนำติดตามผลตามรอบการนัดหมายปกติ`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`รายละเอียดผลตรวจ ${lab.testName}`}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-[#003B73] px-6 py-4 text-white">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold">{lab.testName}</h3>
                {lab.status === 'normal' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
                    <CheckCircle2 className="h-3 w-3" />
                    ปกติ
                  </span>
                ) : lab.status === 'high' ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-500/25 px-2.5 py-0.5 text-[11px] font-semibold text-red-100 ring-1 ring-red-300/40">
                    <AlertCircle className="h-3 w-3" />
                    สูง (H)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-amber-100 ring-1 ring-amber-300/40">
                    <AlertCircle className="h-3 w-3" />
                    ต่ำ (L)
                  </span>
                )}
              </div>
              <p className="tabular-nums mt-0.5 text-xs text-sky-200">
                {lab.loincCode} • {lab.labGroup} • ผู้ป่วย: {patientName} ({patientCidMasked})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-sky-200 transition hover:bg-white/15 hover:text-white"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* 3 Key Metric Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">ผลตรวจล่าสุด</p>
              <p
                className={`tabular-nums mt-1 text-2xl font-bold ${
                  lab.status === 'high'
                    ? 'text-red-600'
                    : lab.status === 'low'
                      ? 'text-amber-600'
                      : 'text-emerald-700'
                }`}
              >
                {lab.value}{' '}
                <span className="text-xs font-semibold text-slate-600">{lab.unit}</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">ค่าอ้างอิงปกติ</p>
              <p className="tabular-nums mt-1 text-lg font-bold text-slate-900">
                {lab.refRange}{' '}
                <span className="text-xs font-normal text-slate-500">{lab.unit}</span>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">เทียบครั้งก่อนหน้า</p>
              <p className="tabular-nums mt-1 text-lg font-bold text-[#003B73]">{deltaText}</p>
            </div>
          </div>

          {/* Historical Trend Chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900">
                แนวโน้มผลตรวจย้อนหลังข้ามโรงพยาบาล
              </p>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                {trendData.refLabel}
              </span>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trendData.points}
                  margin={{ top: 12, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: '#334155', fontSize: 11 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={16}
                  />
                  <YAxis
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    domain={['auto', 'auto']}
                  />
                  {trendData.refMax !== undefined && (
                    <ReferenceLine
                      y={trendData.refMax}
                      stroke="#EF4444"
                      strokeDasharray="4 4"
                    />
                  )}
                  {trendData.refMin !== undefined && (
                    <ReferenceLine
                      y={trendData.refMin}
                      stroke="#10B981"
                      strokeDasharray="4 4"
                    />
                  )}
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const pt = payload[0].payload as LabTrendPoint;
                      return (
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md">
                          <p className="font-bold text-slate-900">{pt.date}</p>
                          <p className="tabular-nums mt-0.5 font-semibold text-[#003B73]">
                            {pt.value} {pt.unit}
                          </p>
                          <p className="text-slate-600">รพ.ต้นทาง: {pt.sourceHospital}</p>
                        </div>
                      );
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#003B73"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#00856A', stroke: '#FFFFFF', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#003B73' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Essential Clinical Metadata */}
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
              <div>
                <p className="font-semibold text-slate-700">โรงพยาบาลต้นทาง</p>
                <p className="mt-0.5 text-slate-900">{lab.sourceHospital}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#00856A]" />
              <div>
                <p className="font-semibold text-slate-700">วันที่-เวลาตรวจวิเคราะห์</p>
                <p className="tabular-nums mt-0.5 text-slate-900">{lab.dateTime}</p>
              </div>
            </div>
          </div>

          {/* Clinical Note */}
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5 text-xs">
            <p className="flex items-center gap-1.5 font-bold text-[#003B73]">
              <FileText className="h-3.5 w-3.5" />
              ข้อมูลประกอบการแปลผลเบื้องต้น
            </p>
            <p className="mt-1 leading-relaxed text-slate-700">{clinicalNote}</p>
          </div>

          {/* Collapsible SOP-LAB-PHARM-001 Decision Support Card */}
          {(lab.isCritical || matchedSopRule) && matchedSopRule && (
            <div className="overflow-hidden rounded-xl border border-red-200 bg-red-50/40 text-xs">
              <button
                type="button"
                onClick={() => setSopExpanded((prev) => !prev)}
                className="flex w-full items-center justify-between gap-2 bg-red-50 px-4 py-2.5 text-left font-bold text-[#EF4444] transition hover:bg-red-100/70"
              >
                <span className="flex items-center gap-2">
                  <AlertOctagon className="h-4 w-4 shrink-0" />
                  แนวทาง SOP &amp; ข้อควรระวังด้านเภสัชกรรม (SOP-LAB-PHARM-001)
                </span>
                {sopExpanded ? (
                  <ChevronUp className="h-4 w-4 shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" />
                )}
              </button>

              {sopExpanded && (
                <div className="space-y-3 p-4">
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-lg border border-emerald-200 bg-white p-2.5">
                      <p className="mb-1 flex items-center gap-1 font-bold text-[#00856A]">
                        <Pill className="h-3.5 w-3.5" />
                        ยารักษา / Antidotes
                      </p>
                      <p className="text-slate-700">{matchedSopRule.treatmentDrugs.join(', ')}</p>
                    </div>
                    <div className="rounded-lg border border-red-200 bg-white p-2.5">
                      <p className="mb-1 font-bold text-[#EF4444]">ยาสาเหตุที่ต้องเฝ้าระวัง / หยุดใช้</p>
                      <p className="text-slate-700">{matchedSopRule.causativeDrugs.join(', ')}</p>
                    </div>
                  </div>

                  <div className="space-y-1 rounded-lg border border-slate-200 bg-white p-3 text-[11px] text-slate-700">
                    <p>
                      <strong className="text-[#003B73]">ยากับยา:</strong>{' '}
                      {matchedSopRule.pharmacyPrecautions.drugDrug}
                    </p>
                    <p>
                      <strong className="text-[#003B73]">ยากับกลุ่มยา:</strong>{' '}
                      {matchedSopRule.pharmacyPrecautions.drugClass}
                    </p>
                    <p>
                      <strong className="text-[#003B73]">ยากับแล็บ:</strong>{' '}
                      {matchedSopRule.pharmacyPrecautions.drugLab}
                    </p>
                    <p>
                      <strong className="text-[#003B73]">ยากับโรค:</strong>{' '}
                      {matchedSopRule.pharmacyPrecautions.drugDisease}
                    </p>
                    <p>
                      <strong className="text-[#003B73]">ยากับผู้ป่วย:</strong>{' '}
                      {matchedSopRule.pharmacyPrecautions.drugPatient}
                    </p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate('/cross-lab/critical-values');
                      }}
                      className="rounded-lg bg-[#EF4444] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-red-600"
                    >
                      เปิดระบบแจ้งเตือน &amp; Read-Back (SOP-LAB-PHARM-001) →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#00856A]" />
            <span>การเปิดดูรายละเอียดผลตรวจนี้ถูกบันทึกประวัติตามมาตรฐาน PDPA</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#003B73] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#002850]"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
