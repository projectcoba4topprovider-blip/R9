import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bed,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FlaskConical,
  MessageSquareHeart,
  Search,
  Siren,
  Star,
  Stethoscope,
  TrendingUp,
  Users,
  Wifi,
} from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortal } from '../context/PortalContext';
import {
  HOSPITAL_DOMAIN_METRICS,
  PATIENT_FEEDBACK_LIST,
  PEAK_HOURS_DATA,
  aggregateDomainMetrics,
} from '../data/mockData';
import { exportToCsv } from '../utils/exportCsv';

export function DashboardPage() {
  const {
    hospitals,
    selectedHospital,
    selectedHospitalIds,
    setSelectedHospitalId,
    provinceFilter,
    levelFilter,
    timeframeFilter,
    slaConfigs,
    evaluateSlaSeverity,
    showToast,
  } = usePortal();
  const navigate = useNavigate();

  const isAllHospitals = selectedHospital.id === 'hosp-all';
  const individualHospitals = useMemo(
    () => hospitals.filter((h) => h.id !== 'hosp-all'),
    [hospitals],
  );

  const [chartView, setChartView] = useState<'combined' | 'bar' | 'line'>('combined');
  const [hospitalSearch, setHospitalSearch] = useState<string>('');
  const [slaStatusFilter, setSlaStatusFilter] = useState<
    'all' | 'critical' | 'warning' | 'normal'
  >('all');
  const [feedbackFilter, setFeedbackFilter] = useState<'all' | 'positive' | 'suggestion'>('all');

  const hospitalRatingMap = useMemo(() => {
    const map = new Map<string, number>();
    HOSPITAL_DOMAIN_METRICS.forEach((m) => map.set(m.hospitalId, m.satisfaction.averageRating));
    return map;
  }, []);

  const filteredFeedback = useMemo(() => {
    return PATIENT_FEEDBACK_LIST.filter((fb) => {
      if (selectedHospitalIds.length > 0 && !selectedHospitalIds.includes(fb.hospitalId)) {
        return false;
      }
      if (
        selectedHospitalIds.length === 0 &&
        provinceFilter.length > 0 &&
        !provinceFilter.includes(fb.province)
      ) {
        return false;
      }
      if (feedbackFilter !== 'all' && fb.sentiment !== feedbackFilter) return false;
      return true;
    });
  }, [selectedHospitalIds, provinceFilter, feedbackFilter]);

  const timeframeMultiplier =
    timeframeFilter === 'yesterday'
      ? 0.95
      : timeframeFilter === '7d'
        ? 6.8
        : timeframeFilter === '30d'
          ? 28.5
          : timeframeFilter === 'month'
            ? 12
            : 1;

  // Subset of domain metrics respecting global header filters (province, level, or selected hospital(s))
  const domainSummary = useMemo(() => {
    const subset =
      selectedHospitalIds.length > 0
        ? HOSPITAL_DOMAIN_METRICS.filter((m) => selectedHospitalIds.includes(m.hospitalId))
        : HOSPITAL_DOMAIN_METRICS.filter((m) => {
            if (provinceFilter.length > 0 && !provinceFilter.includes(m.province)) return false;
            if (levelFilter.length > 0 && !levelFilter.some((lvl) => m.level.includes(lvl)))
              return false;
            return true;
          });

    return aggregateDomainMetrics(subset.length > 0 ? subset : HOSPITAL_DOMAIN_METRICS);
  }, [selectedHospitalIds, provinceFilter, levelFilter]);

  // Top 4 Queue & SLA KPI metrics scaled dynamically
  const isUnfilteredRegional =
    selectedHospitalIds.length === 0 &&
    provinceFilter.length === 0 &&
    levelFilter.length === 0 &&
    timeframeFilter === 'today';

  const scopedHospitalsForKpi = useMemo(() => {
    if (selectedHospitalIds.length > 0) {
      return individualHospitals.filter((h) => selectedHospitalIds.includes(h.id));
    }
    return individualHospitals.filter((h) => {
      if (provinceFilter.length > 0 && !provinceFilter.includes(h.province)) return false;
      if (levelFilter.length > 0 && !levelFilter.some((lvl) => h.level.includes(lvl)))
        return false;
      return true;
    });
  }, [selectedHospitalIds, individualHospitals, provinceFilter, levelFilter]);

  const kpiAppointments = isUnfilteredRegional
    ? 27515
    : Math.round(domainSummary.opd.appointmentCount * timeframeMultiplier);

  const hasMultiScopeFilter =
    selectedHospitalIds.length > 1 || provinceFilter.length > 0 || levelFilter.length > 0;

  const kpiCheckInRate = isUnfilteredRegional
    ? 85.9
    : hasMultiScopeFilter && scopedHospitalsForKpi.length > 0
      ? Number(
          (
            scopedHospitalsForKpi.reduce((sum, h) => sum + h.checkInRate, 0) /
            scopedHospitalsForKpi.length
          ).toFixed(1),
        )
      : selectedHospital.checkInRate;

  const kpiAvgWait = isUnfilteredRegional
    ? 23
    : hasMultiScopeFilter && scopedHospitalsForKpi.length > 0
      ? Math.round(
          scopedHospitalsForKpi.reduce((sum, h) => sum + h.avgWaitMinutes, 0) /
            scopedHospitalsForKpi.length,
        )
      : selectedHospital.avgWaitMinutes;

  const successTrendData = useMemo(() => {
    const baseCheckIn = kpiCheckInRate;
    const baseSla = domainSummary.opd.slaPassRate;
    const labels =
      timeframeFilter === '30d' || timeframeFilter === 'month'
        ? ['สัปดาห์ 1', 'สัปดาห์ 2', 'สัปดาห์ 3', 'สัปดาห์ 4']
        : ['6 ธ.ค.', '7 ธ.ค.', '8 ธ.ค.', '9 ธ.ค.', '10 ธ.ค.', '11 ธ.ค.', '12 ธ.ค.'];
    const checkInOffsets =
      labels.length === 4 ? [-2.8, -1.5, -0.6, 0] : [-3.1, -2.2, -1.4, -0.9, -0.4, -0.2, 0];
    const slaOffsets =
      labels.length === 4 ? [-3.4, -2.1, -0.8, 0] : [-3.8, -2.6, -1.8, -1.1, -0.7, -0.3, 0];

    return labels.map((label, idx) => ({
      date: label,
      checkInRate: Number(Math.min(99.5, Math.max(60, baseCheckIn + checkInOffsets[idx])).toFixed(1)),
      slaPassRate: Number(Math.min(99.5, Math.max(60, baseSla + slaOffsets[idx])).toFixed(1)),
    }));
  }, [kpiCheckInRate, domainSummary.opd.slaPassRate, timeframeFilter]);

  const evaluatedSla = useMemo(() => {
    return slaConfigs.map((item) => ({
      ...item,
      severity: evaluateSlaSeverity(item),
    }));
  }, [slaConfigs, evaluateSlaSeverity]);

  const criticalItems = useMemo(
    () => evaluatedSla.filter((item) => item.severity === 'critical'),
    [evaluatedSla],
  );
  const warningItems = useMemo(
    () => evaluatedSla.filter((item) => item.severity === 'warning'),
    [evaluatedSla],
  );
  const normalItems = useMemo(
    () => evaluatedSla.filter((item) => item.severity === 'normal'),
    [evaluatedSla],
  );

  const sortedBottlenecks = useMemo(() => {
    const rank = { critical: 0, warning: 1, normal: 2 };
    return [...evaluatedSla].sort((a, b) => rank[a.severity] - rank[b.severity]);
  }, [evaluatedSla]);

  const displayedBottlenecks = useMemo(() => {
    if (slaStatusFilter === 'all') return sortedBottlenecks;
    return sortedBottlenecks.filter((item) => item.severity === slaStatusFilter);
  }, [sortedBottlenecks, slaStatusFilter]);

  const slaDonutData = useMemo(
    () => [
      {
        key: 'critical' as const,
        name: 'เกินเกณฑ์ SLA',
        value: criticalItems.length,
        queues: criticalItems.reduce((sum, i) => sum + i.currentWaitingQueues, 0),
        color: '#EF4444',
      },
      {
        key: 'warning' as const,
        name: 'เฝ้าระวัง',
        value: warningItems.length,
        queues: warningItems.reduce((sum, i) => sum + i.currentWaitingQueues, 0),
        color: '#F59E0B',
      },
      {
        key: 'normal' as const,
        name: 'ปกติ',
        value: normalItems.length,
        queues: normalItems.reduce((sum, i) => sum + i.currentWaitingQueues, 0),
        color: '#10B981',
      },
    ],
    [criticalItems, warningItems, normalItems],
  );

  const toggleSlaFilter = (key: 'critical' | 'warning' | 'normal') => {
    setSlaStatusFilter((prev) => (prev === key ? 'all' : key));
  };

  // Soft clinical palette for province comparison donuts
  const PROVINCE_SOFT_COLORS: Record<string, string> = {
    นครราชสีมา: '#5B87B2', // Soft Steel Blue
    บุรีรัมย์: '#4CA88B',   // Soft Sage Emerald
    สุรินทร์: '#8B82BE',   // Soft Slate Lavender
    ชัยภูมิ: '#C99063',     // Soft Warm Sand/Terracotta
  };

  // Province Comparison Chart Data
  const provinceSummaryData = useMemo(() => {
    const provinces = ['นครราชสีมา', 'บุรีรัมย์', 'สุรินทร์', 'ชัยภูมิ'] as const;
    return provinces
      .filter((p) => provinceFilter.length === 0 || provinceFilter.includes(p))
      .map((prov) => {
        const list = individualHospitals.filter(
          (h) =>
            h.province === prov &&
            (levelFilter.length === 0 || levelFilter.some((lvl) => h.level.includes(lvl))) &&
            (selectedHospitalIds.length === 0 || selectedHospitalIds.includes(h.id)),
        );
        const totalAppointments = list.reduce((acc, h) => acc + h.totalAppointments, 0);
        const totalCheckIns = list.reduce(
          (acc, h) => acc + Math.round(h.totalAppointments * (h.checkInRate / 100)),
          0,
        );
        return {
          name: prov,
          province: `${prov} (${list.length})`,
          totalAppointments,
          totalCheckIns,
          color: PROVINCE_SOFT_COLORS[prov] ?? '#64748B',
        };
      })
      .filter((row) => row.totalAppointments > 0 || selectedHospitalIds.length === 0);
  }, [individualHospitals, provinceFilter, levelFilter, selectedHospitalIds]);

  const provinceTotals = useMemo(
    () => ({
      appointments: provinceSummaryData.reduce((sum, item) => sum + item.totalAppointments, 0),
      checkIns: provinceSummaryData.reduce((sum, item) => sum + item.totalCheckIns, 0),
    }),
    [provinceSummaryData],
  );

  const renderProvinceSliceLabel = (props: {
    cx?: number;
    cy?: number;
    midAngle?: number;
    innerRadius?: number;
    outerRadius?: number;
    percent?: number;
  }) => {
    const { cx = 0, cy = 0, midAngle = 0, innerRadius = 0, outerRadius = 0, percent = 0 } = props;
    if (percent < 0.05) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.52;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return (
      <text
        x={x}
        y={y}
        fill="#FFFFFF"
        textAnchor="middle"
        dominantBaseline="central"
        className="text-[11px] font-bold tabular-nums"
      >
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    );
  };

  // Hospital Performance Table sorted by highest wait time first (Red/Amber at top)
  const filteredHospitals = useMemo(() => {
    const q = hospitalSearch.trim().toLowerCase();
    return individualHospitals
      .filter((h) => {
        if (provinceFilter.length > 0 && !provinceFilter.includes(h.province)) return false;
        if (levelFilter.length > 0 && !levelFilter.some((lvl) => h.level.includes(lvl)))
          return false;
        if (selectedHospitalIds.length > 0 && !selectedHospitalIds.includes(h.id)) return false;
        if (q && !h.name.toLowerCase().includes(q) && !h.code.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.avgWaitMinutes - a.avgWaitMinutes);
  }, [individualHospitals, provinceFilter, levelFilter, selectedHospitalIds, hospitalSearch]);

  // Peak Hours Chart Data (06:00 - 17:00)
  const chartData = useMemo(() => {
    const scale = (domainSummary.hospitalCount / 89) * (isUnfilteredRegional ? 1 : 0.85);
    const scaled = PEAK_HOURS_DATA.map((pt) => ({
      ...pt,
      appointments: Math.max(1, Math.round(pt.appointments * scale)),
      checkIns: Math.max(1, Math.round(pt.checkIns * scale)),
    }));
    return scaled.map((pt, idx) => {
      const prev = scaled[Math.max(0, idx - 1)].appointments;
      const next = scaled[Math.min(scaled.length - 1, idx + 1)].appointments;
      return {
        ...pt,
        trend: Math.round((prev + pt.appointments + next) / 3),
      };
    });
  }, [domainSummary.hospitalCount, isUnfilteredRegional]);

  return (
    <div className="space-y-5">
      {/* Top Row — 4 Queue & SLA KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: ยอดนัดหมายวันนี้ */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">ยอดนัดหมายวันนี้</p>
            <div className="rounded-lg bg-sky-50 p-1.5 text-[#003B73]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            {kpiAppointments.toLocaleString()} ราย
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <TrendingUp className="h-3.5 w-3.5" />
            +5.8% จากเมื่อวาน
          </p>
          <p className="tabular-nums mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
            เช็กอินผ่านแอป 64% • ตู้ Kiosk 36%
          </p>
        </div>

        {/* Card 2: อัตราเช็กอินสำเร็จ */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">อัตราเช็กอินสำเร็จ</p>
            <div className="rounded-lg bg-emerald-50 p-1.5 text-[#00856A]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            {kpiCheckInRate}%
          </p>
          <p className="tabular-nums mt-1 text-xs font-medium text-slate-600">
            ตรงเวลานัด 82% • ล่าช้า 18%
          </p>
          <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] font-medium text-emerald-700">
            เช็กอินสำเร็จตามเกณฑ์มาตรฐาน
          </p>
        </div>

        {/* Card 3: เวลารอเฉลี่ยทั้งหมด */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-600">
              {isAllHospitals ? `เวลารอเฉลี่ยทั้งหมด (${domainSummary.hospitalCount} รพ.)` : `เวลารอเฉลี่ย (${selectedHospital.name})`}
            </p>
            <div className="rounded-lg bg-slate-100 p-1.5 text-slate-700">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
            {kpiAvgWait} นาที
          </p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">อยู่ในเกณฑ์มาตรฐาน</p>
          <p className="tabular-nums mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
            {(() => {
              const s = domainSummary.journeySteps;
              const reg = s.find((x) => x.key === 'registration')?.avgMinutes ?? 0;
              const scr = s.find((x) => x.key === 'screening')?.avgMinutes ?? 0;
              const doc = s.find((x) => x.key === 'doctor')?.avgMinutes ?? 0;
              const fin = s.find((x) => x.key === 'finance')?.avgMinutes ?? 0;
              const phm = s.find((x) => x.key === 'pharmacy')?.avgMinutes ?? 0;
              return `ทำบัตร ${reg} น. • คัดกรอง ${scr} น. • พบแพทย์ ${doc} น. • การเงิน ${fin} น. • ยา ${phm} น.`;
            })()}
          </p>
        </div>

        {/* Card 4: จุดบริการเกินเกณฑ์ SLA */}
        <div className="rounded-xl border border-red-300 bg-white p-4 shadow-sm ring-1 ring-red-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-600">จุดบริการเกินเกณฑ์ SLA</p>
              <p className="tabular-nums mt-1.5 text-2xl font-bold text-red-600 sm:text-3xl">
                {criticalItems.length} จุดบริการ
              </p>
            </div>
            <div className="space-y-1 text-right text-[11px] font-semibold">
              <p className="tabular-nums text-amber-600">เฝ้าระวัง {warningItems.length} จุด</p>
              <p className="tabular-nums text-emerald-600">ปกติ {normalItems.length} จุด</p>
            </div>
          </div>
          <div className="mt-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600">
              <AlertTriangle className="h-3 w-3" />
              ต้องเร่งรัดแก้ปัญหาโดยเร่งด่วน
            </span>
          </div>
          <p className="mt-2 truncate border-t border-slate-100 pt-2 text-[11px] text-slate-600">
            {criticalItems.length > 0
              ? `เกิน SLA: ${criticalItems.map((i) => i.servicePoint).join(', ')}`
              : 'ไม่มีจุดบริการเกินเกณฑ์ SLA'}
          </p>
        </div>
      </div>

      {/* Bottleneck Alert Panel (PieChart Left | List Right) */}
      <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              จุดบริการที่รอคิวนานเกินเกณฑ์ SLA
            </h2>
            <p className="text-xs text-slate-500">
              คลิกที่ส่วนของกราฟ Donut เพื่อกรองดูรายชื่อแผนกตามสถานะ
            </p>
          </div>
          {slaStatusFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setSlaStatusFilter('all')}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
            >
              แสดงทั้งหมด ({sortedBottlenecks.length})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          {/* Donut Chart Left */}
          <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 lg:col-span-4">
            <div className="relative h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={slaDonutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={64}
                    paddingAngle={3}
                    className="cursor-pointer outline-none"
                    onClick={(_, index) => {
                      const clicked = slaDonutData[index];
                      if (clicked) toggleSlaFilter(clicked.key);
                    }}
                  >
                    {slaDonutData.map((entry) => {
                      const isSelected = slaStatusFilter === entry.key;
                      const isDimmed = slaStatusFilter !== 'all' && !isSelected;
                      return (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                          fillOpacity={isDimmed ? 0.35 : 1}
                          stroke={isSelected ? '#0F172A' : '#FFFFFF'}
                          strokeWidth={isSelected ? 2 : 1}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} จุดบริการ`, 'จำนวน']}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="tabular-nums text-xl font-bold text-slate-900">
                  {displayedBottlenecks.length}
                </span>
                <span className="text-[10px] font-medium text-slate-500">จุดบริการ</span>
              </div>
            </div>
            <div className="space-y-1.5">
              {slaDonutData.map((item) => {
                const isSelected = slaStatusFilter === item.key;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => toggleSlaFilter(item.key)}
                    className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'border-[#003B73] bg-sky-50/70 ring-1 ring-[#003B73]/30'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-semibold text-slate-800">{item.name}</span>
                    </div>
                    <span className="tabular-nums font-bold text-slate-900">
                      {item.value} จุด
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SLA Table Right */}
          <div className="min-w-0 overflow-x-auto rounded-xl border border-slate-200 lg:col-span-8">
            <table className="w-full min-w-[480px] text-left text-[13px]">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="px-3 py-2.5">จุดบริการ / แผนก</th>
                  <th className="px-2 py-2.5 text-right">คิวรอ</th>
                  <th className="px-2 py-2.5 text-right">รอเฉลี่ย / เกณฑ์</th>
                  <th className="px-2 py-2.5">สถานะ</th>
                  <th className="px-3 py-2.5 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {displayedBottlenecks.map((item) => {
                  const badge =
                    item.severity === 'critical'
                      ? { text: 'เกินเกณฑ์ SLA', cls: 'bg-red-50 text-red-700 border-red-200' }
                      : item.severity === 'warning'
                        ? { text: 'เฝ้าระวัง', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
                        : { text: 'ปกติ', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-2.5 font-medium text-slate-900">
                        <span>{item.servicePoint}</span>
                        {isAllHospitals && item.hospitalName && (
                          <span className="block text-[12px] font-normal text-slate-600">
                            • {item.hospitalName}
                          </span>
                        )}
                      </td>
                      <td className="tabular-nums px-2 py-2.5 text-right font-semibold text-slate-800">
                        {item.currentWaitingQueues}
                      </td>
                      <td className="tabular-nums px-2 py-2.5 text-right text-xs">
                        <span
                          className={`font-bold ${
                            item.severity === 'critical'
                              ? 'text-[#EF4444]'
                              : item.severity === 'warning'
                                ? 'text-[#F59E0B]'
                                : 'text-slate-800'
                          }`}
                        >
                          {item.currentAvgWaitMinutes} น.
                        </span>
                        <span className="text-slate-500"> / {item.criticalOverMinutes} น.</span>
                      </td>
                      <td className="px-2 py-2.5">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                        >
                          {badge.text}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/history?dept=${item.departmentKey}`)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-[#003B73] hover:bg-sky-50"
                        >
                          ดูคิว
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 5-Step Patient Journey Wait-Time Breakdown Card (HIS Timestamp Flow) */}
      {(() => {
        const steps = domainSummary.journeySteps;
        const totalJourneyMinutes = steps.reduce((sum, s) => sum + s.avgMinutes, 0);
        const bottleneckKey = steps.reduce(
          (best, cur) => {
            const curOverrun = cur.avgMinutes - cur.slaTargetMinutes;
            const bestOverrun = best.avgMinutes - best.slaTargetMinutes;
            if (curOverrun > bestOverrun) return cur;
            if (curOverrun === bestOverrun && cur.avgMinutes > best.avgMinutes) return cur;
            return best;
          },
          steps[0],
        )?.key;

        return (
          <section
            aria-label="ระยะเวลารอคอยเฉลี่ยแยกตามจุดบริการ"
            className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm"
          >
            {/* Card Header */}
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Clock className="h-4 w-4 text-[#003B73]" />
                  ระยะเวลารอคอยเฉลี่ยแยกตามจุดบริการ (HIS Timestamp Flow)
                </h2>
                <p className="mt-0.5 text-[13px] text-slate-600">
                  คำนวณส่วนต่างเวลาจริงจากระบบ HIS ผ่าน R9 Gateway: ทำบัตร → ซักประวัติ → ตรวจ → การเงิน → ยา
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-[#003B73] tabular-nums">
                  เวลารอรวมทุกจุด {totalJourneyMinutes} นาที
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/settings/sla')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#003B73] transition hover:border-[#003B73]/30 hover:bg-sky-50"
                >
                  ตั้งค่าเกณฑ์ SLA
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* 5-Step Connected Flow Grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
              {steps.map((step, index) => {
                const isOver = step.avgMinutes > step.slaTargetMinutes;
                const isWarning = !isOver && step.avgMinutes >= step.slaTargetMinutes * 0.85;
                const diff = step.avgMinutes - step.slaTargetMinutes;
                const sharePct =
                  totalJourneyMinutes > 0
                    ? Math.round((step.avgMinutes / totalJourneyMinutes) * 100)
                    : 0;
                const isBottleneck = step.key === bottleneckKey && isOver;

                return (
                  <div key={step.key} className="relative flex min-w-0 flex-col">
                    <div
                      className={`flex h-full flex-col justify-between rounded-xl border p-3.5 transition ${
                        isOver
                          ? 'border-red-300 bg-red-50/20 shadow-xs'
                          : isWarning
                            ? 'border-amber-200 bg-amber-50/20'
                            : 'border-slate-200/80 bg-slate-50/40'
                      }`}
                    >
                      {/* Step Pill & Status Badge */}
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isBottleneck
                                ? 'bg-red-600 text-white'
                                : 'bg-[#003B73]/10 text-[#003B73]'
                            }`}
                          >
                            จุดที่ {step.stepNumber}
                          </span>
                          {isOver ? (
                            <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 tabular-nums">
                              เกินเกณฑ์ (+{diff} น.)
                            </span>
                          ) : isWarning ? (
                            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                              เฝ้าระวัง
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              ปกติ
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 text-[13px] font-bold leading-snug text-slate-900">
                          {step.label}
                        </h3>

                        {/* Primary Wait Metric */}
                        <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
                          <span
                            className={`text-2xl font-bold leading-none tabular-nums ${
                              isOver ? 'text-red-600' : 'text-slate-900'
                            }`}
                          >
                            {step.avgMinutes}
                          </span>
                          <span className="text-xs font-semibold text-slate-700">นาที</span>
                          <span className="text-[11px] text-slate-500 tabular-nums">
                            / เกณฑ์ ≤ {step.slaTargetMinutes} น.
                          </span>
                        </div>

                        {/* Share Progress Bar */}
                        <div className="mt-2.5">
                          <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                            <span>สัดส่วนเวลารอ</span>
                            <span className="font-semibold text-slate-700 tabular-nums">
                              {sharePct}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                isOver ? 'bg-[#EF4444]' : 'bg-[#00856A]'
                              }`}
                              style={{ width: `${Math.min(100, sharePct)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Timestamp Formula Footer */}
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-[11px]">
                        <span className="truncate text-slate-500" title={step.timestampRange}>
                          {step.timestampRange}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(`/history?dept=${step.departmentKey}`)}
                          className="shrink-0 font-semibold text-[#003B73] transition hover:text-[#00856A] hover:underline"
                        >
                          ดูคิว →
                        </button>
                      </div>
                    </div>

                    {/* Desktop Arrow Connector */}
                    {index < steps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-xs md:flex"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Main Asymmetric Split Grid: 8 cols Left | 4 cols Right */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        {/* LEFT 8 COLUMNS — Charts & SLA Tables */}
        <div className="flex min-w-0 flex-col gap-5 xl:col-span-8">
          {/* Province Comparison Chart */}
          <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <Building2 className="h-4 w-4 text-[#003B73]" />
                  เปรียบเทียบปริมาณนัดหมายรายจังหวัด ({domainSummary.hospitalCount} รพ.)
                </h2>
                <p className="text-[13px] text-slate-600">
                  เปรียบเทียบยอดนัดหมายและยอดเช็กอินสำเร็จ แยกตามจังหวัดในเขตสุขภาพที่ 9
                </p>
              </div>
              {!isAllHospitals && (
                <button
                  type="button"
                  onClick={() => setSelectedHospitalId('hosp-all')}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[#003B73] hover:bg-sky-50"
                >
                  กลับมุมมองทั้งเขต (89 รพ.)
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 items-center gap-6 pt-2 md:grid-cols-12">
              {/* Dual Donuts: ยอดนัดหมาย & ยอดเช็กอินสำเร็จ */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-7">
                {/* Donut 1: Appointments */}
                <div className="flex flex-col items-center">
                  <p className="mb-1 text-sm font-bold text-slate-900">ยอดนัดหมาย (ราย)</p>
                  <div className="relative h-[220px] w-full max-w-[230px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={provinceSummaryData}
                          dataKey="totalAppointments"
                          nameKey="province"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={98}
                          startAngle={90}
                          endAngle={-270}
                          paddingAngle={1.5}
                          stroke="#FFFFFF"
                          strokeWidth={2}
                          label={renderProvinceSliceLabel}
                          labelLine={false}
                        >
                          {provinceSummaryData.map((entry) => (
                            <Cell key={`appt-${entry.name}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [
                            `${Number(value ?? 0).toLocaleString()} ราย`,
                            'ยอดนัดหมาย',
                          ]}
                          contentStyle={{
                            borderRadius: '8px',
                            border: '1px solid #E2E8F0',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold leading-none text-slate-900 tabular-nums">
                        {provinceTotals.appointments.toLocaleString()}
                      </span>
                      <span className="mt-1 text-[11px] font-medium text-slate-500">รวม (ราย)</span>
                    </div>
                  </div>
                </div>

                {/* Donut 2: Check-ins */}
                <div className="flex flex-col items-center">
                  <p className="mb-1 text-sm font-bold text-slate-900">ยอดเช็กอินสำเร็จ (ราย)</p>
                  <div className="relative h-[220px] w-full max-w-[230px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={provinceSummaryData}
                          dataKey="totalCheckIns"
                          nameKey="province"
                          cx="50%"
                          cy="50%"
                          innerRadius={56}
                          outerRadius={98}
                          startAngle={90}
                          endAngle={-270}
                          paddingAngle={1.5}
                          stroke="#FFFFFF"
                          strokeWidth={2}
                          label={renderProvinceSliceLabel}
                          labelLine={false}
                        >
                          {provinceSummaryData.map((entry) => (
                            <Cell key={`chk-${entry.name}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [
                            `${Number(value ?? 0).toLocaleString()} ราย`,
                            'เช็กอินสำเร็จ',
                          ]}
                          contentStyle={{
                            borderRadius: '8px',
                            border: '1px solid #E2E8F0',
                            fontSize: '12px',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-2xl font-bold leading-none text-slate-900 tabular-nums">
                        {provinceTotals.checkIns.toLocaleString()}
                      </span>
                      <span className="mt-1 text-[11px] font-medium text-slate-500">รวม (ราย)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Province Detail Table */}
              <div className="md:col-span-5 md:border-l md:border-slate-200/80 md:pl-6">
                <h3 className="mb-3 text-sm font-bold text-slate-900">รายละเอียดรายจังหวัด</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-slate-200/80 text-[12px] font-medium text-slate-500">
                        <th className="pb-2 font-medium">จังหวัด (จำนวน รพ.)</th>
                        <th className="pb-2 text-right font-medium">นัดหมาย</th>
                        <th className="pb-2 text-right font-medium">เช็กอินสำเร็จ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {provinceSummaryData.map((row) => (
                        <tr key={row.name} className="transition hover:bg-slate-50/70">
                          <td className="py-2.5 pr-2">
                            <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                              <span
                                className="h-3 w-3 shrink-0 rounded-[4px]"
                                style={{ backgroundColor: row.color }}
                              />
                              <span className="whitespace-nowrap">{row.province}</span>
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-bold text-slate-900 tabular-nums">
                            {row.totalAppointments.toLocaleString()}
                          </td>
                          <td className="py-2.5 text-right font-bold text-slate-900 tabular-nums">
                            {row.totalCheckIns.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Peak Hours Chart (06:00 - 17:00) */}
          <div className="flex min-w-0 flex-1 flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  ปริมาณผู้รับบริการรายชั่วโมง (Peak Hours)
                </h2>
                <p className="text-[13px] text-slate-600">
                  เปรียบเทียบยอดนัดหมายและเช็กอินจริง ช่วงเวลา 06:00 – 17:00 น.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold"
                  role="group"
                  aria-label="สลับมุมมองกราฟ"
                >
                  <button
                    type="button"
                    onClick={() => setChartView('combined')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      chartView === 'combined'
                        ? 'bg-[#003B73] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    แท่ง + แนวโน้ม
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartView('bar')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      chartView === 'bar'
                        ? 'bg-[#003B73] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    กราฟแท่ง
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartView('line')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      chartView === 'line'
                        ? 'bg-[#003B73] text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    กราฟเส้น
                  </button>
                </div>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                  Peak: 08:30 - 11:30 น.
                </span>
              </div>
            </div>

            <div className="min-h-[340px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="hour"
                    tick={{ fill: '#334155', fontSize: 11 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                    interval="preserveStartEnd"
                    minTickGap={18}
                  />
                  <YAxis
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceArea
                    x1="09:00"
                    x2="11:00"
                    fill="#FEF3C7"
                    fillOpacity={0.55}
                    strokeOpacity={0}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                  {chartView !== 'line' && (
                    <>
                      <Bar
                        dataKey="appointments"
                        name="ยอดนัดหมาย (ราย)"
                        radius={[4, 4, 0, 0]}
                        fill="#003B73"
                      >
                        {chartData.map((entry) => (
                          <Cell
                            key={entry.hour}
                            fill={entry.isPeak ? '#003B73' : '#64748B'}
                            fillOpacity={entry.isPeak ? 1 : 0.75}
                          />
                        ))}
                      </Bar>
                      <Bar
                        dataKey="checkIns"
                        name="เช็กอินสำเร็จ (ราย)"
                        radius={[4, 4, 0, 0]}
                        fill="#00856A"
                      />
                    </>
                  )}
                  {chartView === 'line' && (
                    <>
                      <Line
                        type="monotone"
                        dataKey="appointments"
                        name="ยอดนัดหมาย (ราย)"
                        stroke="#003B73"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#003B73', strokeWidth: 1.5, stroke: '#FFFFFF' }}
                        activeDot={{ r: 5 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="checkIns"
                        name="เช็กอินสำเร็จ (ราย)"
                        stroke="#00856A"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#00856A', strokeWidth: 1.5, stroke: '#FFFFFF' }}
                        activeDot={{ r: 5 }}
                      />
                    </>
                  )}
                  {chartView !== 'bar' && (
                    <Line
                      type="monotone"
                      dataKey="trend"
                      name="เส้นแนวโน้ม (Trend)"
                      stroke="#F59E0B"
                      strokeWidth={2.5}
                      strokeDasharray={chartView === 'line' ? '5 4' : undefined}
                      dot={{ r: 3.5, fill: '#F59E0B', strokeWidth: 1.5, stroke: '#FFFFFF' }}
                      activeDot={{ r: 5 }}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* RIGHT 4 COLUMNS — 4-Domain Command Stack (OPD, IPD, ER, Lab/Gateway) */}
        <div className="min-w-0 space-y-4 xl:col-span-4">
          {/* OPD Domain Card */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-sky-50 p-1.5 text-[#003B73]">
                  <Stethoscope className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">ผู้ป่วยนอก (OPD)</h3>
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                ผ่าน SLA {domainSummary.opd.slaPassRate}%
              </span>
            </div>
            <p className="tabular-nums mt-2.5 text-2xl font-bold text-slate-900">
              {domainSummary.opd.totalVisits.toLocaleString()} ราย
            </p>
            <p className="tabular-nums mt-0.5 text-xs text-slate-600">
              รอเฉลี่ย {domainSummary.opd.avgWaitMinutes} นาที (เกณฑ์ ≤ 90 น.)
            </p>
            <p className="tabular-nums mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
              นัดหมาย {domainSummary.opd.appointmentPct}% (
              {domainSummary.opd.appointmentCount.toLocaleString()}) • Walk-in{' '}
              {domainSummary.opd.walkInPct}% ({domainSummary.opd.walkInCount.toLocaleString()})
            </p>
          </div>

          {/* IPD Bed Capacity Card */}
          <div
            id="ipd-section"
            className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-amber-50 p-1.5 text-amber-700">
                  <Bed className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">ผู้ป่วยใน (IPD &amp; เตียงว่าง)</h3>
              </div>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                เฝ้าระวัง {domainSummary.ipd.nearFullCount} รพ.
              </span>
            </div>
            <p className="tabular-nums mt-2.5 text-2xl font-bold text-slate-900">
              ครองเตียง {domainSummary.ipd.borRate}%
            </p>
            <p className="tabular-nums mt-0.5 text-xs text-slate-600">
              ว่าง {domainSummary.ipd.availableBeds.toLocaleString()} เตียง (ICU ว่าง{' '}
              {domainSummary.ipd.icuAvailableBeds} เตียง)
            </p>

            <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
              {domainSummary.ipd.byLevel.map((lvl) => (
                <div key={lvl.label}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700">{lvl.label}</span>
                    <span className="tabular-nums text-slate-600">
                      <strong className="text-slate-900">{lvl.borRate}%</strong> • ICU ว่าง{' '}
                      {lvl.icuAvailable}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, lvl.borRate)}%`,
                        backgroundColor: lvl.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ER Triage Acuity Card */}
          <div
            id="er-section"
            className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-red-50 p-1.5 text-[#EF4444]">
                  <Siren className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">ห้องฉุกเฉิน (ER)</h3>
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                พบแพทย์วิกฤต {domainSummary.er.criticalDoctorWaitMin} น.
              </span>
            </div>
            <p className="tabular-nums mt-2.5 text-2xl font-bold text-slate-900">
              {domainSummary.er.totalVisits.toLocaleString()} ราย
            </p>
            <p className="tabular-nums mt-0.5 text-xs text-slate-600">
              ค้าง ER เฉลี่ย {domainSummary.er.avgErStayHours} ชม. • เกิน 4 ชม.{' '}
              {domainSummary.er.over4HoursRate}%
            </p>

            {(() => {
              const total = Math.max(1, domainSummary.er.totalVisits);
              return (
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="bg-[#EF4444]"
                      style={{ width: `${(domainSummary.er.red / total) * 100}%` }}
                    />
                    <div
                      className="bg-pink-500"
                      style={{ width: `${(domainSummary.er.pink / total) * 100}%` }}
                    />
                    <div
                      className="bg-[#F59E0B]"
                      style={{ width: `${(domainSummary.er.yellow / total) * 100}%` }}
                    />
                    <div
                      className="bg-[#10B981]"
                      style={{ width: `${(domainSummary.er.greenWhite / total) * 100}%` }}
                    />
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="flex items-center justify-between rounded bg-red-50/70 px-2 py-1">
                      <span className="text-slate-700">แดง (Resus)</span>
                      <span className="tabular-nums font-bold text-[#EF4444]">
                        {domainSummary.er.red.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded bg-pink-50/70 px-2 py-1">
                      <span className="text-slate-700">ชมพู (Emerg)</span>
                      <span className="tabular-nums font-bold text-pink-600">
                        {domainSummary.er.pink.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded bg-amber-50/70 px-2 py-1">
                      <span className="text-slate-700">เหลือง (Urg)</span>
                      <span className="tabular-nums font-bold text-[#F59E0B]">
                        {domainSummary.er.yellow.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded bg-emerald-50/70 px-2 py-1">
                      <span className="text-slate-700">เขียว-ขาว</span>
                      <span className="tabular-nums font-bold text-[#10B981]">
                        {domainSummary.er.greenWhite.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Lab, Cross-Lab & R9 Gateway Health Card */}
          <div
            id="gateway-section"
            className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="rounded-lg bg-emerald-50 p-1.5 text-[#00856A]">
                  <FlaskConical className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Lab &amp; R9 Gateway</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/cross-lab/search')}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#00856A] hover:bg-emerald-100"
              >
                Cross-Lab →
              </button>
            </div>
            <p className="tabular-nums mt-2.5 text-2xl font-bold text-slate-900">
              TAT ด่วน {domainSummary.lab.statTatMinutes} นาที
            </p>
            <p className="tabular-nums mt-0.5 text-xs text-slate-600">
              Routine {domainSummary.lab.routineTatMinutes} นาที (ผ่านเกณฑ์{' '}
              {domainSummary.lab.statComplianceRate}%)
            </p>

            <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Wifi className="h-3.5 w-3.5 text-[#00856A]" />
                  R9 Gateway Status
                </span>
                <span className="tabular-nums font-bold text-emerald-700">
                  {domainSummary.lab.onlineCount}/{domainSummary.hospitalCount} Online
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <Activity className="h-3.5 w-3.5 text-[#003B73]" />
                  ประหยัดงบเจาะซ้ำ
                </span>
                <span className="tabular-nums font-bold text-[#003B73]">
                  ~{domainSummary.lab.estimatedSavingsBaht.toLocaleString()} บ.
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50/70 px-3 py-1.5">
                <span className="flex items-center gap-1.5 font-medium text-red-900">
                  <AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />
                  Break-Glass วันนี้
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/cross-lab/audit-log')}
                  className="tabular-nums font-bold text-[#EF4444] hover:underline"
                >
                  {domainSummary.lab.breakGlassCount} ครั้ง →
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Rate Trend Line Chart */}
      <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <TrendingUp className="h-4 w-4 text-[#00856A]" />
              แนวโน้มอัตราความสำเร็จการให้บริการ (Success Rate Trend)
            </h2>
            <p className="text-[13px] text-slate-600">
              ติดตามอัตราเช็กอินสำเร็จและอัตราผ่านเกณฑ์ SLA เทียบเป้าหมายมาตรฐาน 85%
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="tabular-nums rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-emerald-700">
              เช็กอินสำเร็จล่าสุด {kpiCheckInRate}%
            </span>
            <span className="tabular-nums rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[#003B73]">
              ผ่าน SLA ล่าสุด {domainSummary.opd.slaPassRate}%
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={successTrendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: '#334155', fontSize: 12 }}
                axisLine={{ stroke: '#E2E8F0' }}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={16}
              />
              <YAxis
                domain={[70, 100]}
                tickFormatter={(val) => `${val}%`}
                tick={{ fill: '#475569', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine
                y={85}
                stroke="#F59E0B"
                strokeDasharray="5 4"
                label={{
                  value: 'เป้าหมาย 85%',
                  position: 'insideTopRight',
                  fill: '#B45309',
                  fontSize: 11,
                }}
              />
              <Tooltip
                formatter={(value) => [`${value}%`, '']}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Line
                type="monotone"
                dataKey="checkInRate"
                name="อัตราเช็กอินสำเร็จ (%)"
                stroke="#00856A"
                strokeWidth={3}
                dot={{ r: 4, fill: '#00856A', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="slaPassRate"
                name="อัตราผ่านเกณฑ์ SLA (%)"
                stroke="#003B73"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#003B73', strokeWidth: 2, stroke: '#FFFFFF' }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hospital Performance Table (89 hospitals sorted by highest wait time) */}
      <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              ประสิทธิภาพการให้บริการรายโรงพยาบาล ({filteredHospitals.length} /{' '}
              {individualHospitals.length} แห่ง)
            </h2>
            <p className="text-xs text-slate-500">
              เรียงลำดับจากโรงพยาบาลที่มีเวลารอคอยสูงสุดและติดสถานะ SLA ขึ้นก่อน
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={hospitalSearch}
                onChange={(e) => setHospitalSearch(e.target.value)}
                placeholder="ค้นหาชื่อโรงพยาบาล..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#00856A] focus:bg-white"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                exportToCsv(
                  'r9-hospital-performance.csv',
                  [
                    'รหัส รพ.',
                    'ชื่อโรงพยาบาล',
                    'จังหวัด',
                    'ระดับ',
                    'ยอดนัดหมาย',
                    'อัตราเช็กอิน (%)',
                    'เวลารอเฉลี่ย (นาที)',
                    'คะแนนประเมิน (เต็ม 5)',
                    'สถานะ SLA',
                  ],
                  filteredHospitals.map((h) => [
                    h.code,
                    h.name,
                    h.province,
                    h.level,
                    h.totalAppointments,
                    h.checkInRate,
                    h.avgWaitMinutes,
                    (hospitalRatingMap.get(h.id) ?? 4.68).toFixed(1),
                    h.avgWaitMinutes >= 34
                      ? 'เกินเกณฑ์ SLA'
                      : h.avgWaitMinutes >= 30
                        ? 'เฝ้าระวัง'
                        : 'ปกติ',
                  ]),
                );
                showToast(
                  'ส่งออก CSV สำเร็จ',
                  `ดาวน์โหลดข้อมูล ${filteredHospitals.length} โรงพยาบาลเรียบร้อยแล้ว`,
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#003B73]" />
              ส่งออก CSV
            </button>
          </div>
        </div>
        <div className="max-h-[300px] overflow-auto rounded-lg border border-slate-200">
          <table className="w-full min-w-[580px] text-left text-[13px]">
            <thead className="sticky top-0 z-10 bg-slate-50">
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="px-3 py-2.5">โรงพยาบาล</th>
                <th className="px-2 py-2.5 text-right">นัดหมาย</th>
                <th className="px-3 py-2.5">เช็กอิน</th>
                <th className="px-2 py-2.5 text-right">รอเฉลี่ย</th>
                <th className="px-2 py-2.5 text-right">คะแนน Web App</th>
                <th className="px-2 py-2.5">สถานะ SLA</th>
                <th className="px-3 py-2.5 text-right">เจาะลึก</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredHospitals.map((h) => {
                const slaBadge =
                  h.avgWaitMinutes >= 34
                    ? { text: 'เกินเกณฑ์ SLA', cls: 'bg-red-50 text-red-700 border-red-200' }
                    : h.avgWaitMinutes >= 30
                      ? { text: 'เฝ้าระวัง', cls: 'bg-amber-50 text-amber-800 border-amber-200' }
                      : { text: 'ปกติ', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
                return (
                  <tr key={h.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <p className="font-semibold text-slate-900">{h.name}</p>
                      <p className="text-xs text-slate-600">
                        จ.{h.province} • {h.level}
                      </p>
                    </td>
                    <td className="tabular-nums px-2 py-2.5 text-right font-semibold text-slate-800">
                      {h.totalAppointments.toLocaleString()}
                    </td>
                    <td className="tabular-nums px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#00856A]"
                            style={{ width: `${h.checkInRate}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {h.checkInRate}%
                        </span>
                      </div>
                    </td>
                    <td className="tabular-nums px-2 py-2.5 text-right font-semibold text-slate-800">
                      {h.avgWaitMinutes} น.
                    </td>
                    <td className="tabular-nums px-2 py-2.5 text-right">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                        {(hospitalRatingMap.get(h.id) ?? 4.68).toFixed(1)}
                      </span>
                    </td>
                    <td className="px-2 py-2.5">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${slaBadge.cls}`}
                      >
                        {slaBadge.text}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedHospitalId(h.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          showToast(`แสดงข้อมูล: ${h.name}`, `จ.${h.province} • ${h.level}`);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-[#003B73] hover:bg-sky-50"
                      >
                        ดูข้อมูล
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Satisfaction & Web App Evaluation (CSAT) */}
      <div className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <MessageSquareHeart className="h-4 w-4 text-[#00856A]" />
              ผลประเมินความพึงพอใจจาก Web App ผู้รับบริการ (Patient Experience &amp; CSAT)
            </h2>
            <p className="text-[13px] text-slate-600">
              ข้อมูลแบบประเมินหลังรับบริการผ่าน LINE Mini App และ Web Portal (ปกปิดตัวตนตามมาตรฐาน PDPA)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="tabular-nums rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-slate-700">
              ผู้ตอบแบบประเมิน {domainSummary.satisfaction.totalResponses.toLocaleString()} ราย
            </span>
            <span className="tabular-nums rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[#003B73]">
              อัตราตอบกลับ {domainSummary.satisfaction.responseRatePct}%
            </span>
            <span className="tabular-nums rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[#00856A]">
              NPS +{domainSummary.satisfaction.npsScore}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Column: Overall Rating, Star Breakdown & 4 Dimensions */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4 lg:col-span-5">
            {/* Hero Rating Box */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="tabular-nums text-4xl font-bold text-slate-900">
                    {domainSummary.satisfaction.averageRating.toFixed(2)}
                  </span>
                  <span className="tabular-nums text-sm font-medium text-slate-500">/ 5.00</span>
                </div>
                <div className="mt-1.5 flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]"
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                ระดับดีมาก ({((domainSummary.satisfaction.averageRating / 5) * 100).toFixed(1)}% พึงพอใจ)
              </span>
            </div>

            {/* 5-Star Distribution Bars */}
            <div className="space-y-1.5">
              {domainSummary.satisfaction.starDistribution.map((row) => (
                <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                  <span className="tabular-nums w-11 shrink-0 font-semibold text-slate-700">
                    {row.stars} ดาว
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className="h-full rounded-full bg-[#F59E0B]"
                      style={{ width: `${Math.min(100, row.pct)}%` }}
                    />
                  </div>
                  <span className="tabular-nums w-12 shrink-0 text-right font-medium text-slate-600">
                    {row.pct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>

            {/* 4 Experience Category Bars */}
            <div className="space-y-2.5 border-t border-slate-200 pt-3">
              {[
                {
                  label: 'ความสะดวกใช้งาน Web App / เช็กอิน GPS',
                  score: domainSummary.satisfaction.categoryScores.webAppUsability,
                },
                {
                  label: 'การดูแลรักษาของแพทย์และพยาบาล',
                  score: domainSummary.satisfaction.categoryScores.medicalCare,
                },
                {
                  label: 'ขั้นตอนรับยาและการชำระเงิน',
                  score: domainSummary.satisfaction.categoryScores.pharmacyAndPayment,
                },
                {
                  label: 'ระยะเวลารอคอยรับบริการ',
                  score: domainSummary.satisfaction.categoryScores.waitingTime,
                },
              ].map((cat) => (
                <div key={cat.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{cat.label}</span>
                    <span className="tabular-nums font-bold text-slate-900">
                      {cat.score.toFixed(2)} / 5.0
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div
                      className={`h-full rounded-full ${
                        cat.score >= 4.5 ? 'bg-[#00856A]' : 'bg-amber-500'
                      }`}
                      style={{ width: `${(cat.score / 5) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Recent Patient Feedback Feed */}
          <div className="flex min-w-0 flex-col lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-slate-900">
                ความคิดเห็นล่าสุดจากผู้รับบริการ ({filteredFeedback.length} รายการ)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'all' as const, label: 'ทั้งหมด' },
                  { key: 'positive' as const, label: 'คำชื่นชม' },
                  { key: 'suggestion' as const, label: 'ข้อเสนอแนะ' },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setFeedbackFilter(pill.key)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      feedbackFilter === pill.key
                        ? 'bg-[#003B73] text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
              {filteredFeedback.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/50 p-8 text-center text-xs text-slate-500">
                  ไม่พบความคิดเห็นที่ตรงกับตัวกรองที่เลือก
                </div>
              ) : (
                filteredFeedback.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5 transition hover:bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#003B73]">
                          {fb.hospitalName}
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                          {fb.department}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                          {fb.rating.toFixed(1)}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            fb.sentiment === 'positive'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {fb.sentiment === 'positive' ? 'คำชื่นชม' : 'ข้อเสนอแนะ'}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700">{fb.comment}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span className="font-medium text-slate-600">{fb.channel}</span>
                      <span className="tabular-nums">{fb.submittedAt}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
