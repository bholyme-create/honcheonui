import { Solar } from "lunar-javascript";

export interface SajuPillar {
  ganZhi: string;
  gan: string;
  zhi: string;
  wuXing: string;
  shiShenGan: string;
  shiShenZhi: string[];
  hideGan: string[];
  diShi: string;
  naYin: string;
}

export interface OhengBalance {
  木: number;
  火: number;
  土: number;
  金: number;
  水: number;
}

export interface DaeunPeriod {
  ganZhi: string;
  startAge: number;
  endAge: number;
}

export interface SajuResult {
  pillars: {
    year: SajuPillar;
    month: SajuPillar;
    day: SajuPillar;
    hour: SajuPillar;
  };
  ilgan: string;
  ilganOheng: string;
  mingGong: string;
  oheng: OhengBalance;
  daeun: DaeunPeriod[];
  daeunStartYear: number;
}

const OHENG_MAP: Record<string, keyof OhengBalance> = {
  "甲": "木", "乙": "木",
  "丙": "火", "丁": "火",
  "戊": "土", "己": "土",
  "庚": "金", "辛": "金",
  "壬": "水", "癸": "水",
  "子": "水", "丑": "土",
  "寅": "木", "卯": "木",
  "辰": "土", "巳": "火",
  "午": "火", "未": "土",
  "申": "金", "酉": "金",
  "戌": "土", "亥": "水",
};

function countOheng(pillars: SajuPillar[]): OhengBalance {
  const balance: OhengBalance = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (const p of pillars) {
    const ganElement = OHENG_MAP[p.gan];
    if (ganElement) balance[ganElement]++;
    const zhiElement = OHENG_MAP[p.zhi];
    if (zhiElement) balance[zhiElement]++;
  }
  return balance;
}

function buildPillar(
  bazi: any,
  position: "Year" | "Month" | "Day" | "Time"
): SajuPillar {
  const ganZhi = bazi[`get${position}`]() as string;
  const gan = bazi[`get${position}Gan`]() as string;
  const zhi = bazi[`get${position}Zhi`]() as string;
  const wuXing = bazi[`get${position}WuXing`]() as string;
  const shiShenGan = bazi[`get${position}ShiShenGan`]() as string;
  const shiShenZhi = bazi[`get${position}ShiShenZhi`]() as string[];
  const hideGan = bazi[`get${position}HideGan`]() as string[];
  const diShi = bazi[`get${position}DiShi`]() as string;
  const naYin = bazi[`get${position}NaYin`]() as string;

  return { ganZhi, gan, zhi, wuXing, shiShenGan, shiShenZhi, hideGan, diShi, naYin };
}

export function calculateSaju(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  gender: "M" | "F"
): SajuResult {
  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  const bazi = lunar.getEightChar();

  const yearPillar = buildPillar(bazi, "Year");
  const monthPillar = buildPillar(bazi, "Month");
  const dayPillar = buildPillar(bazi, "Day");
  const hourPillar = buildPillar(bazi, "Time");

  const allPillars = [yearPillar, monthPillar, dayPillar, hourPillar];

  const yun = bazi.getYun(gender === "M" ? 1 : 0);
  const daYunList = yun.getDaYun();
  const daeun: DaeunPeriod[] = daYunList
    .filter((_: any, i: number) => i > 0)
    .map((d: any, i: number, arr: any[]) => ({
      ganZhi: d.getGanZhi() as string,
      startAge: d.getStartAge() as number,
      endAge: i < arr.length - 1 ? (arr[i + 1].getStartAge() as number) - 1 : (d.getStartAge() as number) + 9,
    }));

  return {
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    ilgan: dayPillar.gan,
    ilganOheng: OHENG_MAP[dayPillar.gan],
    mingGong: bazi.getMingGong() as string,
    oheng: countOheng(allPillars),
    daeun,
    daeunStartYear: yun.getStartYear() as number,
  };
}
