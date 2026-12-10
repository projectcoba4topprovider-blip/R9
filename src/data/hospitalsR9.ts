import type { Hospital } from '../types/portal';

interface RawHospitalSeed {
  name: string;
  province: 'นครราชสีมา' | 'ชัยภูมิ' | 'บุรีรัมย์' | 'สุรินทร์';
  level: 'โรงพยาบาลศูนย์ (รพศ.)' | 'โรงพยาบาลทั่วไป (รพท.)' | 'โรงพยาบาลชุมชน (รพช.)';
  override?: Partial<Hospital>;
}

const RAW_R9_HOSPITALS: RawHospitalSeed[] = [
  // 1. จังหวัดนครราชสีมา (33 แห่ง)
  {
    name: 'โรงพยาบาลมหาราชนครราชสีมา',
    province: 'นครราชสีมา',
    level: 'โรงพยาบาลศูนย์ (รพศ.)',
    override: {
      id: 'hosp-maharat',
      code: '10665',
      totalAppointments: 1420,
      appointmentDelta: '+8.2% จากเมื่อวาน',
      checkInRate: 84.5,
      appCheckInPct: 62,
      kioskCheckInPct: 38,
      avgWaitMinutes: 34,
      coordinates: { lat: '14.985420', lng: '102.099850' },
    },
  },
  { name: 'โรงพยาบาลเทพรัตน์นครราชสีมา', province: 'นครราชสีมา', level: 'โรงพยาบาลทั่วไป (รพท.)' },
  { name: 'โรงพยาบาลปากช่องนานา', province: 'นครราชสีมา', level: 'โรงพยาบาลทั่วไป (รพท.)' },
  { name: 'โรงพยาบาลบัวใหญ่', province: 'นครราชสีมา', level: 'โรงพยาบาลทั่วไป (รพท.)' },
  { name: 'โรงพยาบาลครบุรี', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเสิงสาง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลคง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบ้านเหลื่อม', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลจักราช', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลโชคชัย', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลด่านขุนทด (เครือข่าย รพ.หลวงพ่อคูณฯ)', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลโนนไทย', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลโนนสูง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลขามสะแกแสง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลพิมาย', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลห้วยแถลง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลชุมพวง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลสูงเนิน', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลขามทะเลสอ', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลสีคิ้ว', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลปักธงชัย', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลประทาย', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลโนนแดง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลแก้งสนามนาง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลวังน้ำเขียว', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเทพารักษ์', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเมืองยาง', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลพระทองคำเฉลิมพระเกียรติ ๘๐ พรรษา', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลลำทะเมนชัย', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบัวลาย', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลสีดา', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเฉลิมพระเกียรติ (นครราชสีมา)', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลหนองบุญมาก', province: 'นครราชสีมา', level: 'โรงพยาบาลชุมชน (รพช.)' },

  // 2. จังหวัดชัยภูมิ (16 แห่ง)
  {
    name: 'โรงพยาบาลชัยภูมิ',
    province: 'ชัยภูมิ',
    level: 'โรงพยาบาลทั่วไป (รพท.)',
    override: {
      id: 'hosp-chaiyaphum',
      code: '10668',
      totalAppointments: 740,
      appointmentDelta: '+6.0% จากเมื่อวาน',
      checkInRate: 88.1,
      appCheckInPct: 69,
      kioskCheckInPct: 31,
      avgWaitMinutes: 26,
      coordinates: { lat: '15.806530', lng: '102.028910' },
    },
  },
  { name: 'โรงพยาบาลภูเขียวเฉลิมพระเกียรติ', province: 'ชัยภูมิ', level: 'โรงพยาบาลทั่วไป (รพท.)' },
  { name: 'โรงพยาบาลบ้านเขว้า', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลคอนสวรรค์', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเกษตรสมบูรณ์', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลหนองบัวแดง', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลจัตุรัส', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบำเหน็จณรงค์', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลหนองบัวระเหว', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเทพสถิต', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบ้านแท่น', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลแก้งคร้อ', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลคอนสาร', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลภักดีชุมพล', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเนินสง่า', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลซับใหญ่', province: 'ชัยภูมิ', level: 'โรงพยาบาลชุมชน (รพช.)' },

  // 3. จังหวัดบุรีรัมย์ (23 แห่ง)
  {
    name: 'โรงพยาบาลบุรีรัมย์',
    province: 'บุรีรัมย์',
    level: 'โรงพยาบาลทั่วไป (รพท.)',
    override: {
      id: 'hosp-buriram',
      code: '10666',
      totalAppointments: 985,
      appointmentDelta: '+5.4% จากเมื่อวาน',
      checkInRate: 86.2,
      appCheckInPct: 65,
      kioskCheckInPct: 35,
      avgWaitMinutes: 29,
      coordinates: { lat: '14.996120', lng: '103.103240' },
    },
  },
  { name: 'โรงพยาบาลนางรอง', province: 'บุรีรัมย์', level: 'โรงพยาบาลทั่วไป (รพท.)' },
  { name: 'โรงพยาบาลประโคนชัย', province: 'บุรีรัมย์', level: 'โรงพยาบาลทั่วไป (รพท.)' },
  { name: 'โรงพยาบาลคูเมือง', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลกระสัง', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลหนองกี่', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลละหานทราย', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบ้านกรวด', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลพุทไธสง', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลลำปลายมาศ', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลสตึก', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลปะคำ', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลนาโพธิ์', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลหนองหงส์', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลพลับพลาชัย', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลห้วยราช', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลโนนสุวรรณ', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลชำนิ', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบ้านใหม่ไชยพจน์', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลโนนดินแดง', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบ้านด่าน', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลแคนดง', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเฉลิมพระเกียรติ (บุรีรัมย์)', province: 'บุรีรัมย์', level: 'โรงพยาบาลชุมชน (รพช.)' },

  // 4. จังหวัดสุรินทร์ (17 แห่ง)
  {
    name: 'โรงพยาบาลสุรินทร์',
    province: 'สุรินทร์',
    level: 'โรงพยาบาลทั่วไป (รพท.)',
    override: {
      id: 'hosp-surin',
      code: '10667',
      totalAppointments: 910,
      appointmentDelta: '+4.1% จากเมื่อวาน',
      checkInRate: 82.8,
      appCheckInPct: 58,
      kioskCheckInPct: 42,
      avgWaitMinutes: 32,
      coordinates: { lat: '14.882910', lng: '103.493620' },
    },
  },
  { name: 'โรงพยาบาลปราสาท', province: 'สุรินทร์', level: 'โรงพยาบาลทั่วไป (รพท.)' },
  { name: 'โรงพยาบาลชุมพลบุรี', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลท่าตูม', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลจอมพระ', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลกาบเชิง', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลรัตนบุรี', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลสนม', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลศีขรภูมิ', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลสังขะ', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลลำดวน', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลสำโรงทาบ', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลบัวเชด', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลพนมดงรักเฉลิมพระเกียรติ ๘๐ พรรษา', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลศรีณรงค์', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลเขวาสินรินทร์', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
  { name: 'โรงพยาบาลโนนนารายณ์', province: 'สุรินทร์', level: 'โรงพยาบาลชุมชน (รพช.)' },
];

const PROVINCE_BASE_COORDS: Record<RawHospitalSeed['province'], { lat: number; lng: number }> = {
  นครราชสีมา: { lat: 14.9799, lng: 102.0978 },
  ชัยภูมิ: { lat: 15.8065, lng: 102.0289 },
  บุรีรัมย์: { lat: 14.993, lng: 103.1029 },
  สุรินทร์: { lat: 14.8829, lng: 103.4936 },
};

const INDIVIDUAL_HOSPITALS: Hospital[] = RAW_R9_HOSPITALS.map((seed, idx) => {
  const baseAppointments =
    seed.level === 'โรงพยาบาลศูนย์ (รพศ.)'
      ? 1420
      : seed.level === 'โรงพยาบาลทั่วไป (รพท.)'
        ? 560 + ((idx * 37) % 240)
        : 145 + ((idx * 29) % 190);

  const checkInRate = Number((81.5 + ((idx * 7) % 90) / 10).toFixed(1));
  const appCheckInPct = 56 + ((idx * 5) % 18);
  const avgWaitMinutes =
    seed.level === 'โรงพยาบาลศูนย์ (รพศ.)'
      ? 34
      : seed.level === 'โรงพยาบาลทั่วไป (รพท.)'
        ? 25 + ((idx * 3) % 11)
        : 16 + ((idx * 4) % 16);

  const baseCoord = PROVINCE_BASE_COORDS[seed.province];
  const lat = (baseCoord.lat + ((idx % 7) - 3) * 0.045).toFixed(6);
  const lng = (baseCoord.lng + ((idx % 5) - 2) * 0.052).toFixed(6);

  return {
    id: seed.override?.id ?? `hosp-r9-${String(idx + 1).padStart(2, '0')}`,
    code: seed.override?.code ?? `${10700 + idx}`,
    name: seed.name,
    province: seed.province,
    level: seed.level,
    totalAppointments: seed.override?.totalAppointments ?? baseAppointments,
    appointmentDelta:
      seed.override?.appointmentDelta ?? `+${(2.1 + ((idx * 3) % 60) / 10).toFixed(1)}% จากเมื่อวาน`,
    checkInRate: seed.override?.checkInRate ?? checkInRate,
    appCheckInPct: seed.override?.appCheckInPct ?? appCheckInPct,
    kioskCheckInPct: seed.override?.kioskCheckInPct ?? 100 - appCheckInPct,
    avgWaitMinutes: seed.override?.avgWaitMinutes ?? avgWaitMinutes,
    coordinates: seed.override?.coordinates ?? { lat, lng },
  };
});

const totalRegionalAppointments = INDIVIDUAL_HOSPITALS.reduce(
  (sum, h) => sum + h.totalAppointments,
  0,
);
const avgRegionalCheckIn = Number(
  (
    INDIVIDUAL_HOSPITALS.reduce((sum, h) => sum + h.checkInRate, 0) / INDIVIDUAL_HOSPITALS.length
  ).toFixed(1),
);
const avgRegionalWait = Math.round(
  INDIVIDUAL_HOSPITALS.reduce((sum, h) => sum + h.avgWaitMinutes, 0) / INDIVIDUAL_HOSPITALS.length,
);

export const R9_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-all',
    code: 'R9-89',
    name: 'ทุกโรงพยาบาล (เขตสุขภาพที่ 9 — 89 แห่ง)',
    province: 'ทั้ง 4 จังหวัด',
    level: 'เครือข่าย 89 โรงพยาบาล',
    totalAppointments: totalRegionalAppointments,
    appointmentDelta: '+5.8% จากเมื่อวาน',
    checkInRate: avgRegionalCheckIn,
    appCheckInPct: 64,
    kioskCheckInPct: 36,
    avgWaitMinutes: avgRegionalWait,
    coordinates: { lat: '14.985420', lng: '102.099850' },
  },
  ...INDIVIDUAL_HOSPITALS,
];
