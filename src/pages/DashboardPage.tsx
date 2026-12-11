import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortal } from '../context/PortalContext';
import { PEAK_HOURS_DATA } from '../data/mockData';

const DEPARTMENT_OPTIONS = [
  { value: 'all', label: 'ทุกแผนก' },
  { value: 'med', label: 'อายุรกรรมทั่วไป' },
  { value: 'ortho', label: 'ศัลยกรรมกระดูกฯ' },
  { value: 'lab', label: 'ห้องเจาะเลือด Lab' },
  { value: 'pharmacy', label: 'ห้องจ่ายยา' },
];

export function DashboardPage() {
  const {
    hospitals,
    selectedHospital,
    selectedHospitalId,
    setSelectedHospitalId,
    slaConfigs,
    evaluateSlaSeverity,
  } = usePortal();
  const navigate = useNavigate();

  const isAllHospitals = selectedHospital.id === 'hosp-all';
  const individualHospitals = useMemo(
    () => hospitals.filter((h) => h.id !== 'hosp-all'),
    [hospitals],
  );

  const [selectedDate, setSelectedDate] = useState('2026-12-10');
  const [selectedDept, setSelectedDept] = useState('all');
  const [chartView, setChartView] = useState<'combined' | 'bar' | 'line'>('combined');
  const [provinceFilter, setProvinceFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [hospitalSearch, setHospitalSearch] = useState<string>('');
  const [slaStatusFilter, setSlaStatusFilter] = useState<'all' | 'critical' | 'warning' | 'normal'>('all');

  const provinceSummaryData = useMemo(() => {
    const provinces = ['นครราชสีมา', 'บุรีรัมย์', 'สุรินทร์', 'ชัยภูมิ'] as const;
    return provinces.map((prov) => {
      const list = individualHospitals.filter((h) => h.province === prov);
      const totalAppointments = list.reduce((acc, h) => acc + h.totalAppointments, 0);
      const totalCheckIns = list.reduce(
        (acc, h) => acc + Math.round(h.totalAppointments * (h.checkInRate / 100)),
        0,
      );
      return {
        province: `${prov} (${list.length})`,
        totalAppointments,
        totalCheckIns,
      };
    });
  }, [individualHospitals]);

  const filteredHospitals = useMemo(() => {
    const q = hospitalSearch.trim().toLowerCase();
    return individualHospitals
      .filter((h) => {
        if (provinceFilter !== 'all' && h.province !== provinceFilter) return false;
        if (levelFilter !== 'all' && !h.level.includes(levelFilter)) return false;
        if (q && !h.name.toLowerCase().includes(q) && !h.code.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.avgWaitMinutes - a.avgWaitMinutes);
  }, [individualHospitals, provinceFilter, levelFilter, hospitalSearch]);

  const evaluatedSla = useMemo(() => {
    return slaConfigs
      .filter((item) => selectedDept === 'all' || item.departmentKey === selectedDept)
      .map((item) => ({
        ...item,
        severity: evaluateSlaSeverity(item),
      }));
  }, [slaConfigs, selectedDept, evaluateSlaSeverity]);

  const criticalCount = useMemo(
    () => slaConfigs.filter((item) => evaluateSlaSeverity(item) === 'critical').length,
    [slaConfigs, evaluateSlaSeverity],
  );

  const sortedBottlenecks = useMemo(() => {
    const rank = { critical: 0, warning: 1, normal: 2 };
    return [...evaluatedSla].sort((a, b) => rank[a.severity] - rank[b.severity]);
  }, [evaluatedSla]);

  const slaDonutData = useMemo(() => {
    const critical = evaluatedSla.filter((i) => i.severity === 'critical');
    const warning = evaluatedSla.filter((i) => i.severity === 'warning');
    const normal = evaluatedSla.filter((i) => i.severity === 'normal');
    return [
      {
        key: 'critical' as const,
        name: 'เกินเกณฑ์ SLA',
        value: critical.length,
        queues: critical.reduce((sum, i) => sum + i.currentWaitingQueues, 0),
        color: '#EF4444',
      },
      {
        key: 'warning' as const,
        name: 'เฝ้าระวัง',
        value: warning.length,
        queues: warning.reduce((sum, i) => sum + i.currentWaitingQueues, 0),
        color: '#F59E0B',
      },
      {
        key: 'normal' as const,
        name: 'ปกติ',
        value: normal.length,
        queues: normal.reduce((sum, i) => sum + i.currentWaitingQueues, 0),
        color: '#10B981',
      },
    ];
  }, [evaluatedSla]);

  const displayedBottlenecks = useMemo(() => {
    if (slaStatusFilter === 'all') return sortedBottlenecks;
    return sortedBottlenecks.filter((item) => item.severity === slaStatusFilter);
  }, [sortedBottlenecks, slaStatusFilter]);

  const toggleSlaFilter = (key: 'critical' | 'warning' | 'normal') => {
    setSlaStatusFilter((prev) => (prev === key ? 'all' : key));
  };

  // Scale peak hours slightly by selected hospital & department for realistic interactivity
  const chartData = useMemo(() => {
    const hospitalScale = selectedHospital.totalAppointments / 1420;
    const deptScale = selectedDept === 'all' ? 1 : 0.34;
    const scaled = PEAK_HOURS_DATA.map((pt) => ({
      ...pt,
      appointments: Math.round(pt.appointments * hospitalScale * deptScale),
      checkIns: Math.round(pt.checkIns * hospitalScale * deptScale),
    }));
    // Compute 3-point moving average trend line for smooth visual trend
    return scaled.map((pt, idx) => {
      const prev = scaled[Math.max(0, idx - 1)].appointments;
      const next = scaled[Math.min(scaled.length - 1, idx + 1)].appointments;
      return {
        ...pt,
        trend: Math.round((prev + pt.appointments + next) / 3),
      };
    });
  }, [selectedHospital.totalAppointments, selectedDept]);

  return (
    <div className="space-y-4">
      {/* Page Title & Top Control Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 lg:flex-row lg:items-center lg:px-5">
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-slate-900">
            ติดตามบริการและคิวเรียลไทม์
          </h1>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            ภาพรวมปริมาณผู้รับบริการและจุดคอขวดตามเกณฑ์ SLA ของ {selectedHospital.name}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 lg:flex-nowrap">
          {/* Date Picker */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-slate-50 px-2.5 py-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="tabular-nums bg-transparent text-xs font-medium text-slate-700 outline-none"
              aria-label="เลือกวันที่"
            />
          </div>

          {/* Hospital Selector (Moved from Sidebar) */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-slate-50 px-2.5 py-1.5">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-[#003B73]" />
            <select
              value={selectedHospitalId}
              onChange={(e) => setSelectedHospitalId(e.target.value)}
              className="max-w-[180px] truncate bg-transparent text-xs font-semibold text-slate-800 outline-none xl:max-w-[215px]"
              aria-label="หน่วยบริการที่เลือก"
            >
              {hospitals
                .filter((h) => h.id === 'hosp-all')
                .map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              {(['นครราชสีมา', 'ชัยภูมิ', 'บุรีรัมย์', 'สุรินทร์'] as const).map((province) => {
                const list = hospitals.filter((h) => h.id !== 'hosp-all' && h.province === province);
                return (
                  <optgroup key={province} label={`จ.${province} (${list.length} แห่ง)`}>
                    {list.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          {/* Department Filter */}
          <div className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-slate-50 px-2.5 py-1.5">
            <Filter className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-transparent text-xs font-medium text-slate-700 outline-none"
              aria-label="กรองตามแผนก"
            >
              {DEPARTMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1 */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">ยอดนัดหมายวันนี้</p>
            <div className="rounded-lg bg-sky-50 p-2 text-[#003B73]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-slate-900">
            {selectedHospital.totalAppointments.toLocaleString()} ราย
          </p>
          <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-[#10B981]">
            <TrendingUp className="h-3.5 w-3.5" />
            {selectedHospital.appointmentDelta}
          </p>
        </div>

        {/* KPI 2 */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">อัตราการเช็กอินสำเร็จ</p>
            <div className="rounded-lg bg-emerald-50 p-2 text-[#00856A]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-slate-900">
            {selectedHospital.checkInRate}%
          </p>
          <p className="tabular-nums mt-1.5 text-xs text-slate-500">
            เช็กอินผ่านแอป {selectedHospital.appCheckInPct}% • ตู้ Kiosk{' '}
            {selectedHospital.kioskCheckInPct}%
          </p>
        </div>

        {/* KPI 3 */}
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-600">
              {isAllHospitals ? 'เวลารอเฉลี่ยทั้งเขต (89 รพ.)' : 'เวลารอคอยเฉลี่ยทั้ง รพ.'}
            </p>
            <div className="rounded-lg bg-slate-100 p-2 text-slate-700">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="tabular-nums mt-3 text-2xl font-bold text-slate-900">
            {selectedHospital.avgWaitMinutes} นาที
          </p>
          <p className="mt-1.5 text-xs font-medium text-[#10B981]">อยู่ในเกณฑ์มาตรฐาน</p>
        </div>

        {/* KPI 4 - SLA Bottleneck Alert */}
        <div
          className={`rounded-xl border bg-white p-5 transition ${
            criticalCount > 0 ? 'border-[#EF4444] ring-1 ring-[#EF4444]/20' : 'border-[#E2E8F0]'
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500">จุดบริการเกินเกณฑ์ SLA</p>
            <div
              className={`rounded-lg p-2 ${
                criticalCount > 0 ? 'bg-red-50 text-[#EF4444]' : 'bg-emerald-50 text-[#10B981]'
              }`}
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
          </div>
          <p
            className={`tabular-nums mt-3 text-2xl font-bold ${
              criticalCount > 0 ? 'text-[#EF4444]' : 'text-slate-900'
            }`}
          >
            {criticalCount} จุดบริการ
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {criticalCount > 0
              ? 'ต้องเร่งระบายคิวหรือเปิดห้องตรวจเสริม'
              : 'ทุกจุดบริการอยู่ในเกณฑ์ SLA ปกติ'}
          </p>
        </div>
      </div>

      {/* Regional Hospital Performance Overview (Only when ทุกโรงพยาบาล is selected) */}
      {isAllHospitals && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* Performance Comparison Chart */}
          <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-5">
            <div className="mb-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Building2 className="h-4 w-4 text-[#003B73]" />
                เปรียบเทียบปริมาณนัดหมายรายจังหวัด (89 รพ.)
              </h2>
              <p className="mt-0.5 text-[13px] text-slate-600">
                เปรียบเทียบยอดนัดหมายและยอดเช็กอินสำเร็จ แยกตาม 4 จังหวัดในเขตสุขภาพที่ 9
              </p>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={provinceSummaryData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="province"
                    tick={{ fill: '#334155', fontSize: 12 }}
                    axisLine={{ stroke: '#E2E8F0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '13px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar
                    dataKey="totalAppointments"
                    name="ยอดนัดหมาย (ราย)"
                    fill="#003B73"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="totalCheckIns"
                    name="ยอดเช็กอินสำเร็จ (ราย)"
                    fill="#00856A"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Performance Comparison Table */}
          <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5 xl:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  ประสิทธิภาพการให้บริการรายโรงพยาบาล ({filteredHospitals.length} / {individualHospitals.length} แห่ง)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  คลิก &ldquo;ดูรายละเอียด&rdquo; เพื่อเจาะลึกข้อมูลคิวและ SLA ของแต่ละโรงพยาบาล
                </p>
              </div>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-[#003B73]">
                เครือข่ายเขตสุขภาพที่ 9
              </span>
            </div>

            {/* Filter Bar for 89 Hospitals */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="relative min-w-[180px] flex-1">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={hospitalSearch}
                  onChange={(e) => setHospitalSearch(e.target.value)}
                  placeholder="ค้นหาชื่อโรงพยาบาล..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#00856A] focus:bg-white"
                />
              </div>
              <select
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A]"
              >
                <option value="all">ทุกจังหวัด (89)</option>
                <option value="นครราชสีมา">นครราชสีมา (33)</option>
                <option value="บุรีรัมย์">บุรีรัมย์ (23)</option>
                <option value="สุรินทร์">สุรินทร์ (17)</option>
                <option value="ชัยภูมิ">ชัยภูมิ (16)</option>
              </select>
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="rounded-lg border border-[#E2E8F0] bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#00856A]"
              >
                <option value="all">ทุกระดับ</option>
                <option value="รพศ.">รพศ. (1)</option>
                <option value="รพท.">รพท. (10)</option>
                <option value="รพช.">รพช. (78)</option>
              </select>
            </div>

            <div className="max-h-[340px] overflow-auto rounded-lg border border-[#E2E8F0]">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50">
                  <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-slate-500">
                    <th className="px-3 py-2.5">โรงพยาบาล</th>
                    <th className="px-2 py-2.5 text-right">นัดหมายวันนี้</th>
                    <th className="px-3 py-2.5">อัตราเช็กอิน</th>
                    <th className="px-2 py-2.5 text-right">รอเฉลี่ย</th>
                    <th className="px-2 py-2.5">เกณฑ์ SLA</th>
                    <th className="px-3 py-2.5 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {filteredHospitals.map((h) => {
                    const slaBadge =
                      h.avgWaitMinutes >= 34
                        ? { text: 'เกินเกณฑ์ SLA', cls: 'bg-red-50 text-[#EF4444] border-red-200' }
                        : h.avgWaitMinutes >= 30
                          ? { text: 'เฝ้าระวัง', cls: 'bg-amber-50 text-[#F59E0B] border-amber-200' }
                          : { text: 'ปกติ', cls: 'bg-emerald-50 text-[#10B981] border-emerald-200' };

                    return (
                      <tr key={h.id} className="hover:bg-slate-50/70 text-[13px]">
                        <td className="px-3 py-3">
                          <p className="font-semibold text-slate-900">{h.name}</p>
                          <p className="text-[13px] text-slate-600">
                            จ.{h.province} • {h.level}
                          </p>
                        </td>
                        <td className="tabular-nums py-3 px-2 text-right">
                          <p className="font-semibold text-slate-900">
                            {h.totalAppointments.toLocaleString()} ราย
                          </p>
                          <p className="text-xs font-medium text-[#00856A]">{h.appointmentDelta}</p>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-[#00856A]"
                                style={{ width: `${h.checkInRate}%` }}
                              />
                            </div>
                            <span className="tabular-nums text-xs font-semibold text-slate-800">
                              {h.checkInRate}%
                            </span>
                          </div>
                        </td>
                        <td className="tabular-nums py-3 px-2 text-right font-semibold text-slate-800">
                          {h.avgWaitMinutes} นาที
                        </td>
                        <td className="py-3 px-2">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${slaBadge.cls}`}
                          >
                            {slaBadge.text}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedHospitalId(h.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#003B73] transition hover:border-[#003B73] hover:bg-sky-50"
                          >
                            ดูรายละเอียด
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
      )}

      {/* Analytics & Bottleneck Section */}
      <div className="grid grid-cols-1 gap-6">
        {/* Peak Hours Chart */}
        <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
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
                className="inline-flex rounded-lg border border-[#E2E8F0] bg-slate-50 p-0.5 text-[11px] font-semibold"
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

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: '#334155', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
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
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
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

        {/* Bottleneck Alert Panel */}
        <div className="min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-5">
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
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                แสดงทั้งหมด ({sortedBottlenecks.length})
              </button>
            )}
          </div>

          {/* Left: Donut Chart + Legend | Right: Service Point Table */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* SLA Summary Donut Chart (Left) */}
            <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-slate-50/70 p-4 lg:col-span-4">
              <div className="relative h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={slaDonutData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={76}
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
                  <span className="tabular-nums text-2xl font-bold text-slate-900">
                    {displayedBottlenecks.length}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    {slaStatusFilter === 'all' ? 'จุดบริการ' : 'ที่เลือก'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                {slaDonutData.map((item) => {
                  const isSelected = slaStatusFilter === item.key;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => toggleSlaFilter(item.key)}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs transition ${
                        isSelected
                          ? 'border-[#003B73] bg-sky-50/70 ring-1 ring-[#003B73]/30'
                          : 'border-[#E2E8F0] bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-semibold text-slate-800">{item.name}</span>
                      </div>
                      <div className="tabular-nums text-right">
                        <span className="font-bold text-slate-900">{item.value} จุด</span>
                        <span className="ml-1.5 text-slate-500">({item.queues} คิวรอ)</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Service Point Table (Right) */}
            <div className="min-w-0 overflow-x-auto rounded-xl border border-[#E2E8F0] lg:col-span-8">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="bg-slate-50">
                  <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">จุดบริการ / แผนก</th>
                    <th className="px-3 py-3 text-right">คิวรอ</th>
                    <th className="px-3 py-3 text-right">รอเฉลี่ย / เกณฑ์ SLA</th>
                    <th className="px-3 py-3">สถานะ</th>
                    <th className="px-4 py-3 text-right">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {displayedBottlenecks.map((item) => {
                    const badge =
                      item.severity === 'critical'
                        ? {
                            text: 'เกินเกณฑ์ SLA',
                            cls: 'bg-red-50 text-[#EF4444] border-red-200',
                          }
                        : item.severity === 'warning'
                          ? {
                              text: 'เฝ้าระวัง',
                              cls: 'bg-amber-50 text-[#F59E0B] border-amber-200',
                            }
                          : {
                              text: 'ปกติ',
                              cls: 'bg-emerald-50 text-[#10B981] border-emerald-200',
                            };

                    return (
                      <tr key={item.id} className="text-[13px] hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          <span>{item.servicePoint}</span>
                          {isAllHospitals && item.hospitalName && (
                            <span className="block text-[13px] font-normal text-slate-600">
                              • {item.hospitalName}
                            </span>
                          )}
                        </td>
                        <td className="tabular-nums px-3 py-3 text-right font-semibold text-slate-800">
                          {item.currentWaitingQueues} คิว
                        </td>
                        <td className="tabular-nums px-3 py-3 text-right text-[13px]">
                          <span
                            className={`font-bold ${
                              item.severity === 'critical'
                                ? 'text-[#EF4444]'
                                : item.severity === 'warning'
                                  ? 'text-[#F59E0B]'
                                  : 'text-slate-800'
                            }`}
                          >
                            รอ {item.currentAvgWaitMinutes} นาที
                          </span>
                          <span className="text-slate-600">
                            {' '}
                            / เกณฑ์ {item.criticalOverMinutes} นาที
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                          >
                            {badge.text}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => navigate(`/history?dept=${item.departmentKey}`)}
                            className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#003B73] transition hover:border-[#003B73] hover:bg-sky-50"
                          >
                            ดูคิวในแผนก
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
      </div>
    </div>
  );
}
