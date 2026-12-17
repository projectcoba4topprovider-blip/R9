import { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Building2,
  Check,
  Clock,
  Download,
  FlaskConical,
  GitCompareArrows,
  Search,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { usePortal } from '../context/PortalContext';
import { HOSPITAL_DOMAIN_METRICS } from '../data/domainMetrics';
import { exportToCsv } from '../utils/exportCsv';

const DEFAULT_COMPARE_IDS = [
  'hosp-maharat',
  'hosp-buriram',
  'hosp-surin',
  'hosp-chaiyaphum',
];

const CI_SERIES_COLORS = ['#003B73', '#00856A', '#3B74A8', '#4CA88B', '#1D6FA5', '#0F766E'];

export function HospitalBenchmarkPage() {
  const { hospitals, selectedHospitalIds, showToast } = usePortal();

  const individualHospitals = useMemo(
    () => hospitals.filter((h) => h.id !== 'hosp-all'),
    [hospitals],
  );

  const metricsMap = useMemo(
    () => new Map(HOSPITAL_DOMAIN_METRICS.map((m) => [m.hospitalId, m])),
    [],
  );

  const [compareIds, setCompareIds] = useState<string[]>(() =>
    selectedHospitalIds.length >= 2 ? selectedHospitalIds.slice(0, 6) : DEFAULT_COMPARE_IDS,
  );
  const [peerFilter, setPeerFilter] = useState<'all' | 'รพศ.' | 'รพท.' | 'รพช.'>('all');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  const comparedList = useMemo(() => {
    return compareIds
      .map((id, idx) => {
        const h = individualHospitals.find((item) => item.id === id);
        const m = metricsMap.get(id);
        if (!h || !m) return null;
        return {
          hospital: h,
          metrics: m,
          shortName: h.name.replace('โรงพยาบาล', 'รพ.'),
          color: CI_SERIES_COLORS[idx % CI_SERIES_COLORS.length],
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [compareIds, individualHospitals, metricsMap]);

  // Regional / Peer Group Average for reference
  const peerAverage = useMemo(() => {
    const pool = HOSPITAL_DOMAIN_METRICS.filter(
      (m) => peerFilter === 'all' || m.level.includes(peerFilter),
    );
    const n = Math.max(1, pool.length);
    const avg = (fn: (m: (typeof pool)[number]) => number) =>
      Number((pool.reduce((s, m) => s + fn(m), 0) / n).toFixed(1));
    return {
      count: pool.length,
      opdWait: Math.round(avg((m) => m.opd.avgWaitMinutes)),
      opdSla: avg((m) => m.opd.slaPassRate),
      ipdBor: avg((m) => m.ipd.borRate),
      erOver4: avg((m) => m.er.over4HoursRate),
      statTat: Math.round(avg((m) => m.lab.statTatMinutes)),
      csat: Number((pool.reduce((s, m) => s + m.satisfaction.averageRating, 0) / n).toFixed(2)),
    };
  }, [peerFilter]);

  // Best performers among selected hospitals
  const leaders = useMemo(() => {
    if (comparedList.length === 0) return null;
    const bestWait = [...comparedList].sort(
      (a, b) => a.hospital.avgWaitMinutes - b.hospital.avgWaitMinutes,
    )[0];
    const bestCheckIn = [...comparedList].sort(
      (a, b) => b.hospital.checkInRate - a.hospital.checkInRate,
    )[0];
    const fastestLab = [...comparedList].sort(
      (a, b) => a.metrics.lab.statTatMinutes - b.metrics.lab.statTatMinutes,
    )[0];
    const highestCsat = [...comparedList].sort(
      (a, b) => b.metrics.satisfaction.averageRating - a.metrics.satisfaction.averageRating,
    )[0];
    return { bestWait, bestCheckIn, fastestLab, highestCsat };
  }, [comparedList]);

  // Composite Score & Tier List Ranking for Selected Hospitals
  const tierRanking = useMemo(() => {
    const scored = comparedList.map((item) => {
      const checkInScore = Math.min(100, item.hospital.checkInRate);
      const waitScore = Math.max(40, Math.min(100, 120 - item.hospital.avgWaitMinutes * 1.5));
      const ipdScore = Math.max(40, Math.min(100, 140 - item.metrics.ipd.borRate * 0.8));
      const labScore = Math.max(40, Math.min(100, 130 - item.metrics.lab.statTatMinutes * 1.2));
      const csatScore = Math.min(100, (item.metrics.satisfaction.averageRating / 5) * 100);

      const totalScore = Number(
        (
          checkInScore * 0.2 +
          waitScore * 0.25 +
          ipdScore * 0.15 +
          labScore * 0.2 +
          csatScore * 0.2
        ).toFixed(1),
      );

      const tier =
        totalScore >= 88
          ? { code: 'S' as const, label: 'ดีเยี่ยม', cls: 'bg-[#00856A] text-white border-[#00856A]' }
          : totalScore >= 80
            ? { code: 'A' as const, label: 'ดีมาก', cls: 'bg-[#003B73] text-white border-[#003B73]' }
            : totalScore >= 72
              ? { code: 'B' as const, label: 'มาตรฐาน', cls: 'bg-sky-50 text-[#003B73] border-sky-200' }
              : { code: 'C' as const, label: 'ต้องเร่งพัฒนา', cls: 'bg-amber-50 text-amber-800 border-amber-200' };

      return {
        ...item,
        totalScore,
        tier,
      };
    });

    return scored.sort((a, b) => b.totalScore - a.totalScore);
  }, [comparedList]);

  // Radar Chart Data (0-100 normalized score per dimension, up to 4 hospitals for readability)
  const radarHospitals = comparedList.slice(0, 4);
  const radarData = useMemo(() => {
    const dimensions = [
      {
        subject: 'เช็กอินสำเร็จ',
        getScore: (item: (typeof radarHospitals)[number]) => Math.min(100, Math.round(item.hospital.checkInRate)),
      },
      {
        subject: 'ความเร็วคิว OPD',
        getScore: (item: (typeof radarHospitals)[number]) =>
          Math.max(40, Math.min(100, Math.round(120 - item.hospital.avgWaitMinutes * 1.5))),
      },
      {
        subject: 'ความพร้อมเตียง IPD',
        getScore: (item: (typeof radarHospitals)[number]) =>
          Math.max(40, Math.min(100, Math.round(140 - item.metrics.ipd.borRate * 0.8))),
      },
      {
        subject: 'ความเร็ว Lab ด่วน',
        getScore: (item: (typeof radarHospitals)[number]) =>
          Math.max(40, Math.min(100, Math.round(130 - item.metrics.lab.statTatMinutes * 1.2))),
      },
      {
        subject: 'ความพึงพอใจ CSAT',
        getScore: (item: (typeof radarHospitals)[number]) =>
          Math.min(100, Math.round((item.metrics.satisfaction.averageRating / 5) * 100)),
      },
    ];

    return dimensions.map((d) => {
      const row: Record<string, string | number> = { subject: d.subject };
      radarHospitals.forEach((h) => {
        row[h.hospital.id] = d.getScore(h);
      });
      return row;
    });
  }, [radarHospitals]);

  // 5-Step Journey Grouped Bar Chart Data
  const journeyBarData = useMemo(() => {
    const stepLabels = [
      { key: 'registration', label: 'ทำบัตร' },
      { key: 'screening', label: 'คัดกรอง' },
      { key: 'doctor', label: 'พบแพทย์' },
      { key: 'finance', label: 'การเงิน' },
      { key: 'pharmacy', label: 'จ่ายยา' },
    ];
    return stepLabels.map((s) => {
      const row: Record<string, string | number> = { step: s.label };
      comparedList.forEach((item) => {
        const found = item.metrics.journeySteps.find((j) => j.key === s.key);
        row[item.hospital.id] = found?.avgMinutes ?? 0;
      });
      return row;
    });
  }, [comparedList]);

  const pickerHospitals = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return individualHospitals.filter((h) => {
      if (peerFilter !== 'all' && !h.level.includes(peerFilter)) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.province.toLowerCase().includes(q) ||
        h.code.toLowerCase().includes(q)
      );
    });
  }, [individualHospitals, peerFilter, pickerQuery]);

  const toggleCompareHospital = (id: string) => {
    if (compareIds.includes(id)) {
      if (compareIds.length <= 2) {
        showToast('ต้องเลือกอย่างน้อย 2 โรงพยาบาล', 'สำหรับการเปรียบเทียบแบบเคียงข้าง');
        return;
      }
      setCompareIds(compareIds.filter((x) => x !== id));
    } else {
      if (compareIds.length >= 6) {
        showToast('เลือกได้สูงสุด 6 โรงพยาบาล', 'เพื่อความชัดเจนในการอ่านตารางเปรียบเทียบ');
        return;
      }
      setCompareIds([...compareIds, id]);
    }
  };

  const applyPreset = (type: 'provincial' | 'rps_rpt' | 'community') => {
    if (type === 'provincial') {
      setCompareIds(DEFAULT_COMPARE_IDS);
    } else if (type === 'rps_rpt') {
      const list = individualHospitals
        .filter((h) => h.level.includes('รพศ.') || h.level.includes('รพท.'))
        .slice(0, 5)
        .map((h) => h.id);
      setCompareIds(list);
    } else {
      const list = individualHospitals
        .filter((h) => h.level.includes('รพช.'))
        .slice(0, 4)
        .map((h) => h.id);
      setCompareIds(list);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ตัวชี้วัด',
      ...comparedList.map((c) => c.hospital.name),
      `ค่าเฉลี่ยกลุ่ม (${peerFilter === 'all' ? 'ทั้งเขต 89 รพ.' : peerFilter})`,
    ];
    const rows: (string | number)[][] = [
      ['จังหวัด', ...comparedList.map((c) => c.hospital.province), 'เขตสุขภาพที่ 9'],
      ['ระดับโรงพยาบาล', ...comparedList.map((c) => c.hospital.level), peerFilter === 'all' ? 'ทุกระดับ' : peerFilter],
      ['ยอดนัดหมาย OPD (ราย)', ...comparedList.map((c) => c.hospital.totalAppointments), '-'],
      ['อัตราเช็กอินสำเร็จ (%)', ...comparedList.map((c) => c.hospital.checkInRate), '-'],
      ['เวลารอเฉลี่ยคิวรวม (นาที)', ...comparedList.map((c) => c.hospital.avgWaitMinutes), peerAverage.opdWait],
      ['ผ่านเกณฑ์ SLA OPD (%)', ...comparedList.map((c) => c.metrics.opd.slaPassRate), peerAverage.opdSla],
      ['อัตราครองเตียง IPD (%)', ...comparedList.map((c) => c.metrics.ipd.borRate), peerAverage.ipdBor],
      ['เตียง ICU ว่าง (เตียง)', ...comparedList.map((c) => c.metrics.ipd.icuAvailableBeds), '-'],
      ['ER ค้างเกิน 4 ชม. (%)', ...comparedList.map((c) => c.metrics.er.over4HoursRate), peerAverage.erOver4],
      ['Lab TAT ด่วน STAT (นาที)', ...comparedList.map((c) => c.metrics.lab.statTatMinutes), peerAverage.statTat],
      ['คะแนน Web App CSAT (เต็ม 5)', ...comparedList.map((c) => c.metrics.satisfaction.averageRating), peerAverage.csat],
    ];
    exportToCsv('r9-hospital-benchmark.csv', headers, rows);
    showToast('ส่งออกตารางเปรียบเทียบสำเร็จ', 'บันทึกไฟล์ r9-hospital-benchmark.csv เรียบร้อยแล้ว');
  };

  return (
    <div className="space-y-5">
      {/* Control & Hospital Selection Bar */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <GitCompareArrows className="h-4 w-4 text-[#003B73]" />
              เปรียบเทียบประสิทธิภาพโรงพยาบาลเชิงลึก (Hospital Benchmarking)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              เลือกโรงพยาบาลได้ 2–6 แห่ง เพื่อเปรียบเทียบมิติ OPD, IPD, ER, Lab TAT และคะแนนความพึงพอใจเทียบกับค่าเฉลี่ยกลุ่ม
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={peerFilter}
              onChange={(e) => setPeerFilter(e.target.value as 'all' | 'รพศ.' | 'รพท.' | 'รพช.')}
              aria-label="กลุ่มอ้างอิง Peer Group"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-[#00856A]"
            >
              <option value="all">กลุ่มอ้างอิง: ทั้งเขต (89 รพ.)</option>
              <option value="รพศ.">กลุ่มอ้างอิง: รพศ.</option>
              <option value="รพท.">กลุ่มอ้างอิง: รพท.</option>
              <option value="รพช.">กลุ่มอ้างอิง: รพช.</option>
            </select>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#003B73]" />
              ส่งออก CSV
            </button>
          </div>
        </div>

        {/* Presets & Selected Hospital Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-semibold text-slate-500">ชุดเปรียบเทียบด่วน:</span>
          <button
            type="button"
            onClick={() => applyPreset('provincial')}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-[#003B73] transition hover:bg-sky-50"
          >
            4 รพ. ประจำจังหวัด
          </button>
          <button
            type="button"
            onClick={() => applyPreset('rps_rpt')}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-[#003B73] transition hover:bg-sky-50"
          >
            รพศ. / รพท. (5 แห่ง)
          </button>
          <button
            type="button"
            onClick={() => applyPreset('community')}
            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-[#003B73] transition hover:bg-sky-50"
          >
            รพช. ตัวอย่าง (4 แห่ง)
          </button>
          <button
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#00856A] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#006f58]"
          >
            <Building2 className="h-3.5 w-3.5" />
            เลือกโรงพยาบาล ({compareIds.length}/6)
          </button>
        </div>

        {/* Selected Chips */}
        <div className="mt-3 flex flex-wrap gap-2">
          {comparedList.map((item) => (
            <span
              key={item.hospital.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.hospital.name}</span>
              <span className="text-[10px] font-normal text-slate-500">
                ({item.hospital.level})
              </span>
              {compareIds.length > 2 && (
                <button
                  type="button"
                  onClick={() => toggleCompareHospital(item.hospital.id)}
                  aria-label={`นำ ${item.hospital.name} ออก`}
                  className="ml-0.5 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ))}
        </div>

        {/* Expandable Hospital Picker */}
        {pickerOpen && (
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="relative min-w-[240px] flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="พิมพ์ชื่อโรงพยาบาล จังหวัด หรือรหัส..."
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#00856A]"
                />
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="text-xs font-semibold text-[#003B73] hover:underline"
              >
                เสร็จสิ้น
              </button>
            </div>
            <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {pickerHospitals.map((h) => {
                const checked = compareIds.includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleCompareHospital(h.id)}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                      checked
                        ? 'border-[#00856A] bg-emerald-50/70 font-semibold text-[#00856A]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#00856A] bg-[#00856A] text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{h.name}</span>
                    <span className="shrink-0 text-[10px] text-slate-400">จ.{h.province}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Top 4 Benchmark Leader Cards */}
      {leaders && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600">เวลารอเฉลี่ยเร็วที่สุด</p>
              <Clock className="h-4 w-4 text-[#00856A]" />
            </div>
            <p className="mt-2 truncate text-sm font-bold text-[#003B73]">
              {leaders.bestWait.hospital.name}
            </p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#00856A]">
              {leaders.bestWait.hospital.avgWaitMinutes} นาที
            </p>
            <p className="tabular-nums mt-1 text-[11px] text-slate-500">
              ค่าเฉลี่ยกลุ่ม {peerAverage.opdWait} นาที
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600">อัตราเช็กอินสูงสุด</p>
              <Award className="h-4 w-4 text-[#003B73]" />
            </div>
            <p className="mt-2 truncate text-sm font-bold text-[#003B73]">
              {leaders.bestCheckIn.hospital.name}
            </p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-slate-900">
              {leaders.bestCheckIn.hospital.checkInRate}%
            </p>
            <p className="mt-1 text-[11px] text-slate-500">เช็กอินผ่านแอปและตู้ Kiosk</p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600">Lab ด่วน (STAT) เร็วที่สุด</p>
              <FlaskConical className="h-4 w-4 text-[#00856A]" />
            </div>
            <p className="mt-2 truncate text-sm font-bold text-[#003B73]">
              {leaders.fastestLab.hospital.name}
            </p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#00856A]">
              {leaders.fastestLab.metrics.lab.statTatMinutes} นาที
            </p>
            <p className="tabular-nums mt-1 text-[11px] text-slate-500">
              ค่าเฉลี่ยกลุ่ม {peerAverage.statTat} นาที
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-600">คะแนน Web App สูงสุด</p>
              <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
            </div>
            <p className="mt-2 truncate text-sm font-bold text-[#003B73]">
              {leaders.highestCsat.hospital.name}
            </p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-slate-900">
              ★ {leaders.highestCsat.metrics.satisfaction.averageRating.toFixed(2)}
            </p>
            <p className="tabular-nums mt-1 text-[11px] text-slate-500">
              ค่าเฉลี่ยกลุ่ม {peerAverage.csat.toFixed(2)} / 5.00
            </p>
          </div>
        </div>
      )}

      {/* Tier List & Composite Score Ranking */}
      {tierRanking.length > 0 && (
        <section
          aria-label="Tier List จัดอันดับโรงพยาบาลที่เลือก"
          className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Trophy className="h-4 w-4 text-[#00856A]" />
                Tier List จัดอันดับโรงพยาบาลที่เลือก (Composite Benchmark Score)
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                คำนวณคะแนนรวม 0–100 จาก 5 มิติหลัก (เช็กอิน 20% • ความเร็วคิว 25% • เตียง IPD 15% • Lab ด่วน 20% • CSAT 20%)
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
              <span className="rounded-full bg-[#00856A] px-2 py-0.5 text-white">Tier S ≥ 88</span>
              <span className="rounded-full bg-[#003B73] px-2 py-0.5 text-white">Tier A 80–87</span>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[#003B73]">
                Tier B 72–79
              </span>
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
                Tier C &lt; 72
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {tierRanking.map((item, idx) => {
              const isTop = idx === 0;
              return (
                <div
                  key={item.hospital.id}
                  className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition sm:flex-row sm:items-center ${
                    isTop
                      ? 'border-[#00856A]/50 bg-emerald-50/35 shadow-xs'
                      : 'border-slate-200/80 bg-slate-50/40'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* Rank Number */}
                    <span
                      className={`tabular-nums flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        isTop ? 'bg-[#00856A] text-white' : 'bg-[#003B73]/10 text-[#003B73]'
                      }`}
                    >
                      #{idx + 1}
                    </span>

                    {/* Tier Pill */}
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold ${item.tier.cls}`}
                    >
                      Tier {item.tier.code}
                      <span className="hidden text-[10px] font-medium opacity-90 sm:inline">
                        • {item.tier.label}
                      </span>
                    </span>

                    {/* Hospital Info */}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {item.hospital.name}
                        </p>
                        {isTop && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#00856A]/15 px-2 py-0.5 text-[10px] font-bold text-[#00856A]">
                            <Trophy className="h-3 w-3" />
                            ดีที่สุดในกลุ่มที่เลือก
                          </span>
                        )}
                      </div>
                      <p className="tabular-nums mt-0.5 text-[11px] text-slate-600">
                        จ.{item.hospital.province} • {item.hospital.level} • เช็กอิน{' '}
                        {item.hospital.checkInRate}% • รอ {item.hospital.avgWaitMinutes} น. • Lab{' '}
                        {item.metrics.lab.statTatMinutes} น. • CSAT ★
                        {item.metrics.satisfaction.averageRating.toFixed(1)}
                      </p>
                    </div>
                  </div>

                  {/* Composite Score Bar */}
                  <div className="flex shrink-0 items-center gap-3 sm:w-56">
                    <div className="flex-1">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isTop ? 'bg-[#00856A]' : 'bg-[#003B73]'
                          }`}
                          style={{ width: `${Math.min(100, item.totalScore)}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`tabular-nums text-lg font-bold ${
                          isTop ? 'text-[#00856A]' : 'text-[#003B73]'
                        }`}
                      >
                        {item.totalScore}
                      </span>
                      <span className="ml-0.5 text-[11px] text-slate-500">/ 100</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Visual Comparison Row: Radar (6 cols) + 5-Step Journey Grouped Bar (6 cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-6">
          <div className="mb-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BarChart3 className="h-4 w-4 text-[#003B73]" />
              เปรียบเทียบศักยภาพ 5 มิติ (Normalized Score 0–100)
            </h3>
            <p className="text-xs text-slate-500">
              แสดงข้อมูล 4 โรงพยาบาลแรกที่เลือก เพื่อเปรียบเทียบจุดแข็ง–จุดพัฒนาอย่างชัดเจน
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke="#E2E8F0" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                {radarHospitals.map((item) => (
                  <Radar
                    key={item.hospital.id}
                    name={item.shortName}
                    dataKey={item.hospital.id}
                    stroke={item.color}
                    fill={item.color}
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                ))}
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm xl:col-span-6">
          <div className="mb-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Clock className="h-4 w-4 text-[#00856A]" />
              เปรียบเทียบเวลารอคอยแยกตาม 5 จุดบริการ (นาที)
            </h3>
            <p className="text-xs text-slate-500">
              วิเคราะห์จุดคอขวดรายขั้นตอนระหว่างโรงพยาบาล: ทำบัตร → คัดกรอง → พบแพทย์ → การเงิน → ยา
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={journeyBarData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="step" tick={{ fill: '#334155', fontSize: 11 }} axisLine={{ stroke: '#E2E8F0' }} tickLine={false} />
                <YAxis tick={{ fill: '#475569', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(value) => [`${value} นาที`, '']}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {comparedList.map((item) => (
                  <Bar
                    key={item.hospital.id}
                    dataKey={item.hospital.id}
                    name={item.shortName}
                    fill={item.color}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full Side-by-Side Metric Comparison Matrix */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              ตารางเปรียบเทียบตัวชี้วัดละเอียดรายโรงพยาบาล (Side-by-Side Matrix)
            </h3>
            <p className="text-xs text-slate-500">
              ตัวเลขสีเขียว (#00856A) แสดงโรงพยาบาลที่มีผลงานดีที่สุดในตัวชี้วัดนั้นๆ
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-700">
              <tr>
                <th className="sticky left-0 z-10 bg-slate-50 px-4 py-3">ตัวชี้วัด (KPI / Domain)</th>
                {comparedList.map((item) => (
                  <th key={item.hospital.id} className="px-3 py-3 text-right">
                    <span className="inline-flex items-center gap-1.5 text-[#003B73]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      {item.shortName}
                    </span>
                    <span className="block text-[10px] font-normal text-slate-500">
                      จ.{item.hospital.province} • {item.hospital.level}
                    </span>
                  </th>
                ))}
                <th className="bg-sky-50/60 px-3 py-3 text-right text-[#003B73]">
                  ค่าเฉลี่ยกลุ่ม
                  <span className="block text-[10px] font-normal text-slate-500">
                    ({peerAverage.count} รพ.)
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(
                [
                  {
                    label: 'ยอดนัดหมาย OPD (ราย)',
                    peer: '—',
                    best: 'max',
                    getVal: (c: (typeof comparedList)[number]) => c.hospital.totalAppointments,
                    fmt: (v: number) => v.toLocaleString(),
                  },
                  {
                    label: 'อัตราเช็กอินสำเร็จ (%)',
                    peer: '—',
                    best: 'max',
                    getVal: (c: (typeof comparedList)[number]) => c.hospital.checkInRate,
                    fmt: (v: number) => `${v}%`,
                  },
                  {
                    label: 'เวลารอเฉลี่ยคิวรวม (นาที)',
                    peer: `${peerAverage.opdWait} น.`,
                    best: 'min',
                    getVal: (c: (typeof comparedList)[number]) => c.hospital.avgWaitMinutes,
                    fmt: (v: number) => `${v} น.`,
                  },
                  {
                    label: 'ผ่านเกณฑ์ SLA OPD (%)',
                    peer: `${peerAverage.opdSla}%`,
                    best: 'max',
                    getVal: (c: (typeof comparedList)[number]) => c.metrics.opd.slaPassRate,
                    fmt: (v: number) => `${v}%`,
                  },
                  {
                    label: 'อัตราครองเตียง IPD (%)',
                    peer: `${peerAverage.ipdBor}%`,
                    best: 'min',
                    getVal: (c: (typeof comparedList)[number]) => c.metrics.ipd.borRate,
                    fmt: (v: number) => `${v}%`,
                  },
                  {
                    label: 'เตียง ICU ว่าง (เตียง)',
                    peer: '—',
                    best: 'max',
                    getVal: (c: (typeof comparedList)[number]) => c.metrics.ipd.icuAvailableBeds,
                    fmt: (v: number) => `${v}`,
                  },
                  {
                    label: 'ER ค้างเกิน 4 ชม. (%)',
                    peer: `${peerAverage.erOver4}%`,
                    best: 'min',
                    getVal: (c: (typeof comparedList)[number]) => c.metrics.er.over4HoursRate,
                    fmt: (v: number) => `${v}%`,
                  },
                  {
                    label: 'Lab TAT ด่วน STAT (นาที)',
                    peer: `${peerAverage.statTat} น.`,
                    best: 'min',
                    getVal: (c: (typeof comparedList)[number]) => c.metrics.lab.statTatMinutes,
                    fmt: (v: number) => `${v} น.`,
                  },
                  {
                    label: 'ประหยัดงบเจาะซ้ำ Cross-Lab (บาท)',
                    peer: '—',
                    best: 'max',
                    getVal: (c: (typeof comparedList)[number]) => c.metrics.lab.estimatedSavingsBaht,
                    fmt: (v: number) => `${v.toLocaleString()} บ.`,
                  },
                  {
                    label: 'คะแนน Web App CSAT (เต็ม 5.0)',
                    peer: `${peerAverage.csat.toFixed(2)}`,
                    best: 'max',
                    getVal: (c: (typeof comparedList)[number]) =>
                      c.metrics.satisfaction.averageRating,
                    fmt: (v: number) => `★ ${v.toFixed(2)}`,
                  },
                ] as const
              ).map((row) => {
                const vals = comparedList.map((c) => row.getVal(c));
                const bestVal = row.best === 'max' ? Math.max(...vals) : Math.min(...vals);
                return (
                  <tr key={row.label} className="hover:bg-slate-50/60">
                    <td className="sticky left-0 bg-white px-4 py-2.5 font-semibold text-slate-800">
                      {row.label}
                    </td>
                    {comparedList.map((c) => {
                      const val = row.getVal(c);
                      const isBest = val === bestVal;
                      return (
                        <td
                          key={c.hospital.id}
                          className={`tabular-nums px-3 py-2.5 text-right ${
                            isBest ? 'font-bold text-[#00856A]' : 'font-medium text-slate-700'
                          }`}
                        >
                          {row.fmt(val)}
                        </td>
                      );
                    })}
                    <td className="tabular-nums bg-sky-50/40 px-3 py-2.5 text-right font-semibold text-[#003B73]">
                      {row.peer}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
