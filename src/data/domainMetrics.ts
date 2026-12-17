import type { HospitalDomainMetrics, JourneyStepWait, SatisfactionMetrics } from '../types/portal';
import { R9_HOSPITALS } from './hospitalsR9';

const INDIVIDUAL = R9_HOSPITALS.filter((h) => h.id !== 'hosp-all');

// Assign proportional weights by hospital tier (รพศ. > รพท. > รพช.)
const weights = INDIVIDUAL.map((h) =>
  h.level.includes('รพศ.') ? 14 : h.level.includes('รพท.') ? 5.2 : 1.0,
);
const totalWeight = weights.reduce((a, b) => a + b, 0);

function distributeExact(total: number, w: number[]): number[] {
  const raw = w.map((x) => (x / totalWeight) * total);
  const floored = raw.map(Math.floor);
  let remainder = total - floored.reduce((a, b) => a + b, 0);
  const order = raw
    .map((val, idx) => ({ idx, frac: val - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);
  for (let i = 0; i < remainder; i++) {
    floored[order[i % order.length].idx] += 1;
  }
  return floored;
}

const opdAppts = distributeExact(27515, weights);
const opdWalkIns = distributeExact(38120, weights);
const ipdAvailable = distributeExact(1840, weights);
const ipdAdmits = distributeExact(1120, weights);
const ipdDischarges = distributeExact(1085, weights);
const icuAvailable = distributeExact(48, weights);
const erTotal = distributeExact(4120, weights);
const erRedPink = distributeExact(618, weights);
const crossLabViews = distributeExact(1420, weights);
const labSavings = distributeExact(147000, weights);
const csatResponses = distributeExact(8420, weights);

export const HOSPITAL_DOMAIN_METRICS: HospitalDomainMetrics[] = INDIVIDUAL.map((h, i) => {
  const isRps = h.level.includes('รพศ.');
  const isRpt = h.level.includes('รพท.');
  const totalVisits = opdAppts[i] + opdWalkIns[i];

  const borRate = isRps ? 93.2 : isRpt ? 86.4 : 78.1;
  const avail = Math.max(1, ipdAvailable[i]);
  const totalBeds = Math.max(avail + 1, Math.round(avail / (1 - borRate / 100)));
  const occupiedBeds = totalBeds - avail;

  const icuAvail = icuAvailable[i];
  const icuTotal = Math.max(icuAvail, isRps ? 60 : isRpt ? 18 : 2);

  const red = Math.round(erRedPink[i] * 0.28);
  const pink = erRedPink[i] - red;
  const yellow = Math.round((erTotal[i] - erRedPink[i]) * 0.42);
  const greenWhite = Math.max(0, erTotal[i] - erRedPink[i] - yellow);

  const nearFullAlert = isRps || (isRpt && i % 2 === 1); // ~6 hospitals flagged near full

  return {
    hospitalId: h.id,
    province: h.province,
    level: h.level,
    opd: {
      totalVisits,
      slaPassRate: isRps ? 79.4 : isRpt ? 83.2 : 85.4,
      avgWaitMinutes: isRps ? 82 : isRpt ? 71 : 64,
      slaTargetMinutes: 90,
      appointmentCount: opdAppts[i],
      walkInCount: opdWalkIns[i],
    },
    ipd: {
      totalBeds,
      occupiedBeds,
      availableBeds: avail,
      icuTotalBeds: icuTotal,
      icuAvailableBeds: icuAvail,
      borRate,
      nearFullAlert,
      admitsToday: ipdAdmits[i],
      dischargesToday: ipdDischarges[i],
      alosDays: isRps ? 5.1 : isRpt ? 4.3 : 3.6,
    },
    er: {
      totalVisits: erTotal[i],
      criticalDoctorWaitMin: isRps ? 5 : isRpt ? 6 : 7,
      resuscitationRed: red,
      emergentPink: pink,
      urgentYellow: yellow,
      lessNonUrgentGreenWhite: greenWhite,
      avgErStayHours: isRps ? 2.9 : isRpt ? 2.5 : 2.1,
      over4HoursRate: isRps ? 5.2 : isRpt ? 4.1 : 3.1,
      doorToDoctorCompliance: isRps ? 96.2 : isRpt ? 94.8 : 93.5,
    },
    lab: {
      statTatMinutes: isRps ? 41 : isRpt ? 38 : 35,
      statComplianceRate: isRps ? 89.5 : isRpt ? 91.0 : 92.1,
      routineTatMinutes: isRps ? 82 : isRpt ? 74 : 68,
      crossLabViewsToday: crossLabViews[i],
      estimatedSavingsBaht: labSavings[i],
      gatewayOnline: true,
      breakGlassCount: isRps ? 1 : i === 42 ? 1 : 0,
    },
    satisfaction: (() => {
      const totalResponses = Math.max(1, csatResponses[i]);
      const ratingBase = isRps
        ? 4.52
        : isRpt
          ? 4.6 + ((i % 4) * 0.03)
          : 4.74 + ((i % 5) * 0.02);
      const averageRating = Number(Math.min(4.92, ratingBase).toFixed(2));
      const p5 = isRps ? 0.65 : isRpt ? 0.71 : 0.79;
      const p4 = isRps ? 0.23 : isRpt ? 0.2 : 0.16;
      const p3 = isRps ? 0.08 : isRpt ? 0.06 : 0.035;
      const p2 = isRps ? 0.025 : isRpt ? 0.02 : 0.01;
      const c5 = Math.round(totalResponses * p5);
      const c4 = Math.round(totalResponses * p4);
      const c3 = Math.round(totalResponses * p3);
      const c2 = Math.round(totalResponses * p2);
      const c1 = Math.max(0, totalResponses - c5 - c4 - c3 - c2);
      return {
        averageRating,
        totalResponses,
        responseRatePct: Number((isRps ? 28.4 : isRpt ? 30.2 : 31.8 + (i % 4) * 0.5).toFixed(1)),
        npsScore: isRps ? 54 : isRpt ? 61 + (i % 5) : 68 + (i % 6),
        starDistribution: [
          { stars: 5, count: c5, pct: Math.round((c5 / totalResponses) * 100) },
          { stars: 4, count: c4, pct: Math.round((c4 / totalResponses) * 100) },
          { stars: 3, count: c3, pct: Math.round((c3 / totalResponses) * 100) },
          { stars: 2, count: c2, pct: Math.round((c2 / totalResponses) * 100) },
          { stars: 1, count: c1, pct: Math.round((c1 / totalResponses) * 100) },
        ],
        categoryScores: {
          webAppUsability: Number((isRps ? 4.78 : isRpt ? 4.8 : 4.84).toFixed(2)),
          waitingTime: Number((isRps ? 4.02 : isRpt ? 4.22 : 4.46).toFixed(2)),
          medicalCare: Number((isRps ? 4.74 : isRpt ? 4.78 : 4.82).toFixed(2)),
          pharmacyAndPayment: Number((isRps ? 4.38 : isRpt ? 4.52 : 4.66).toFixed(2)),
        },
      };
    })(),
    journeySteps: [
      {
        key: 'registration',
        stepNumber: 1,
        label: 'ทำบัตร / เวชระเบียน',
        timestampRange: 'เช็กอิน → ออกบัตรคิว',
        avgMinutes: isRps ? 5 : isRpt ? 4 : 3,
        slaTargetMinutes: 5,
        departmentKey: 'screening',
      },
      {
        key: 'screening',
        stepNumber: 2,
        label: 'ซักประวัติ / คัดกรอง',
        timestampRange: 'ทำบัตร → วัดสัญญาณชีพ',
        avgMinutes: isRps ? 9 : isRpt ? 7 : 5,
        slaTargetMinutes: 10,
        departmentKey: 'screening',
      },
      {
        key: 'doctor',
        stepNumber: 3,
        label: 'รอตรวจ / พบแพทย์',
        timestampRange: 'คัดกรอง → เรียกเข้าห้องตรวจ',
        avgMinutes: isRps ? 32 : isRpt ? 22 : 15,
        slaTargetMinutes: 20,
        departmentKey: 'med',
      },
      {
        key: 'finance',
        stepNumber: 4,
        label: 'การเงิน / ตรวจสอบสิทธิ์',
        timestampRange: 'พบแพทย์ → ชำระเงิน/ยืนยันสิทธิ์',
        avgMinutes: isRps ? 7 : isRpt ? 5 : 3,
        slaTargetMinutes: 10,
        departmentKey: 'finance',
      },
      {
        key: 'pharmacy',
        stepNumber: 5,
        label: 'ห้องจ่ายยา',
        timestampRange: 'การเงิน → เรียกจ่ายยา',
        avgMinutes: isRps ? 16 : isRpt ? 12 : 8,
        slaTargetMinutes: 15,
        departmentKey: 'pharmacy',
      },
    ],
  };
});

export interface AggregatedDomainSummary {
  hospitalCount: number;
  opd: {
    totalVisits: number;
    appointmentCount: number;
    walkInCount: number;
    appointmentPct: number;
    walkInPct: number;
    avgWaitMinutes: number;
    slaPassRate: number;
  };
  ipd: {
    totalBeds: number;
    occupiedBeds: number;
    availableBeds: number;
    icuAvailableBeds: number;
    borRate: number;
    nearFullCount: number;
    admitsToday: number;
    dischargesToday: number;
    alosDays: number;
    byLevel: {
      label: string;
      borRate: number;
      icuAvailable: number;
      color: string;
    }[];
  };
  er: {
    totalVisits: number;
    criticalCount: number;
    red: number;
    pink: number;
    yellow: number;
    greenWhite: number;
    criticalDoctorWaitMin: number;
    avgErStayHours: number;
    over4HoursRate: number;
    doorToDoctorCompliance: number;
  };
  lab: {
    statTatMinutes: number;
    routineTatMinutes: number;
    statComplianceRate: number;
    crossLabViewsToday: number;
    estimatedSavingsBaht: number;
    onlineCount: number;
    breakGlassCount: number;
  };
  satisfaction: SatisfactionMetrics;
  journeySteps: JourneyStepWait[];
}

export function aggregateDomainMetrics(
  subset: HospitalDomainMetrics[],
): AggregatedDomainSummary {
  const isAll89 = subset.length === HOSPITAL_DOMAIN_METRICS.length;
  const count = Math.max(1, subset.length);

  const opdAppt = subset.reduce((s, m) => s + m.opd.appointmentCount, 0);
  const opdWalk = subset.reduce((s, m) => s + m.opd.walkInCount, 0);
  const opdTotal = opdAppt + opdWalk;

  const ipdTotalBeds = subset.reduce((s, m) => s + m.ipd.totalBeds, 0);
  const ipdOccupiedBeds = subset.reduce((s, m) => s + m.ipd.occupiedBeds, 0);
  const ipdAvailableBeds = subset.reduce((s, m) => s + m.ipd.availableBeds, 0);
  const ipdIcuAvailable = subset.reduce((s, m) => s + m.ipd.icuAvailableBeds, 0);

  const erVisits = subset.reduce((s, m) => s + m.er.totalVisits, 0);
  const erRed = subset.reduce((s, m) => s + m.er.resuscitationRed, 0);
  const erPink = subset.reduce((s, m) => s + m.er.emergentPink, 0);
  const erYellow = subset.reduce((s, m) => s + m.er.urgentYellow, 0);
  const erGreenWhite = subset.reduce((s, m) => s + m.er.lessNonUrgentGreenWhite, 0);

  const rps = subset.filter((m) => m.level.includes('รพศ.'));
  const rpt = subset.filter((m) => m.level.includes('รพท.'));
  const rpc = subset.filter((m) => m.level.includes('รพช.'));

  const avgBor = (arr: HospitalDomainMetrics[], fallback: number) =>
    arr.length
      ? Number((arr.reduce((s, m) => s + m.ipd.borRate, 0) / arr.length).toFixed(1))
      : fallback;

  return {
    hospitalCount: subset.length,
    opd: {
      totalVisits: opdTotal,
      appointmentCount: opdAppt,
      walkInCount: opdWalk,
      appointmentPct: opdTotal ? Math.round((opdAppt / opdTotal) * 100) : 0,
      walkInPct: opdTotal ? Math.round((opdWalk / opdTotal) * 100) : 0,
      avgWaitMinutes: isAll89
        ? 68
        : Math.round(subset.reduce((s, m) => s + m.opd.avgWaitMinutes, 0) / count),
      slaPassRate: isAll89
        ? 84.6
        : Number((subset.reduce((s, m) => s + m.opd.slaPassRate, 0) / count).toFixed(1)),
    },
    ipd: {
      totalBeds: ipdTotalBeds,
      occupiedBeds: ipdOccupiedBeds,
      availableBeds: ipdAvailableBeds,
      icuAvailableBeds: ipdIcuAvailable,
      borRate: isAll89
        ? 84.6
        : Number((subset.reduce((s, m) => s + m.ipd.borRate, 0) / count).toFixed(1)),
      nearFullCount: subset.filter((m) => m.ipd.nearFullAlert).length,
      admitsToday: subset.reduce((s, m) => s + m.ipd.admitsToday, 0),
      dischargesToday: subset.reduce((s, m) => s + m.ipd.dischargesToday, 0),
      alosDays: isAll89
        ? 4.2
        : Number((subset.reduce((s, m) => s + m.ipd.alosDays, 0) / count).toFixed(1)),
      byLevel: [
        {
          label: 'รพศ.',
          borRate: avgBor(rps, 0),
          icuAvailable: rps.reduce((s, m) => s + m.ipd.icuAvailableBeds, 0),
          color: '#003B73',
        },
        {
          label: 'รพท.',
          borRate: avgBor(rpt, 0),
          icuAvailable: rpt.reduce((s, m) => s + m.ipd.icuAvailableBeds, 0),
          color: '#1D6FA5',
        },
        {
          label: 'รพช.',
          borRate: avgBor(rpc, 0),
          icuAvailable: rpc.reduce((s, m) => s + m.ipd.icuAvailableBeds, 0),
          color: '#00856A',
        },
      ],
    },
    er: {
      totalVisits: erVisits,
      criticalCount: erRed + erPink,
      red: erRed,
      pink: erPink,
      yellow: erYellow,
      greenWhite: erGreenWhite,
      criticalDoctorWaitMin: isAll89
        ? 6
        : Math.round(subset.reduce((s, m) => s + m.er.criticalDoctorWaitMin, 0) / count),
      avgErStayHours: isAll89
        ? 2.4
        : Number((subset.reduce((s, m) => s + m.er.avgErStayHours, 0) / count).toFixed(1)),
      over4HoursRate: isAll89
        ? 3.8
        : Number((subset.reduce((s, m) => s + m.er.over4HoursRate, 0) / count).toFixed(1)),
      doorToDoctorCompliance: Number(
        (subset.reduce((s, m) => s + m.er.doorToDoctorCompliance, 0) / count).toFixed(1),
      ),
    },
    lab: {
      statTatMinutes: isAll89
        ? 38
        : Math.round(subset.reduce((s, m) => s + m.lab.statTatMinutes, 0) / count),
      routineTatMinutes: isAll89
        ? 74
        : Math.round(subset.reduce((s, m) => s + m.lab.routineTatMinutes, 0) / count),
      statComplianceRate: isAll89
        ? 91.2
        : Number((subset.reduce((s, m) => s + m.lab.statComplianceRate, 0) / count).toFixed(1)),
      crossLabViewsToday: subset.reduce((s, m) => s + m.lab.crossLabViewsToday, 0),
      estimatedSavingsBaht: subset.reduce((s, m) => s + m.lab.estimatedSavingsBaht, 0),
      onlineCount: subset.filter((m) => m.lab.gatewayOnline).length,
      breakGlassCount: subset.reduce((s, m) => s + m.lab.breakGlassCount, 0),
    },
    satisfaction: (() => {
      const totalResp = Math.max(
        1,
        subset.reduce((s, m) => s + m.satisfaction.totalResponses, 0),
      );
      const weightedAvg = (getter: (m: HospitalDomainMetrics) => number) =>
        Number(
          (
            subset.reduce((s, m) => s + getter(m) * m.satisfaction.totalResponses, 0) /
            totalResp
          ).toFixed(2),
        );
      const starsList: (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];
      const starDistribution = starsList.map((star) => {
        const starCount = subset.reduce((s, m) => {
          const found = m.satisfaction.starDistribution.find((d) => d.stars === star);
          return s + (found?.count ?? 0);
        }, 0);
        return {
          stars: star,
          count: starCount,
          pct: Number(((starCount / totalResp) * 100).toFixed(1)),
        };
      });
      return {
        averageRating: isAll89 ? 4.68 : weightedAvg((m) => m.satisfaction.averageRating),
        totalResponses: totalResp,
        responseRatePct: isAll89
          ? 30.6
          : Number(
              (
                subset.reduce((s, m) => s + m.satisfaction.responseRatePct, 0) / count
              ).toFixed(1),
            ),
        npsScore: isAll89
          ? 64
          : Math.round(
              subset.reduce(
                (s, m) => s + m.satisfaction.npsScore * m.satisfaction.totalResponses,
                0,
              ) / totalResp,
            ),
        starDistribution,
        categoryScores: {
          webAppUsability: weightedAvg((m) => m.satisfaction.categoryScores.webAppUsability),
          waitingTime: weightedAvg((m) => m.satisfaction.categoryScores.waitingTime),
          medicalCare: weightedAvg((m) => m.satisfaction.categoryScores.medicalCare),
          pharmacyAndPayment: weightedAvg((m) => m.satisfaction.categoryScores.pharmacyAndPayment),
        },
      };
    })(),
    journeySteps: (() => {
      const template = subset[0]?.journeySteps ?? HOSPITAL_DOMAIN_METRICS[0].journeySteps;
      return template.map((step, idx) => ({
        ...step,
        avgMinutes: Math.round(
          subset.reduce((s, m) => s + (m.journeySteps[idx]?.avgMinutes ?? step.avgMinutes), 0) /
            count,
        ),
      }));
    })(),
  };
}
