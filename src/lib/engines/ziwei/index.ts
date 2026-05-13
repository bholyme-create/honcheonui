import { astro } from "iztro";

export interface ZiweiStar {
  key: string;
  name: string;
  type: string;
  brightness?: string;
  mutagen?: string;
}

export interface ZiweiPalace {
  key: string;
  name: string;
  heavenlyStem: string;
  earthlyBranch: string;
  isBodyPalace: boolean;
  majorStars: ZiweiStar[];
  minorStars: ZiweiStar[];
  sihwa: string[];
}

export interface ZiweiResult {
  soulPalace: string;
  bodyPalace: string;
  soulStar: string;
  bodyStar: string;
  fiveElementClass: string;
  palaces: ZiweiPalace[];
}

const PALACE_NAMES: Record<string, string> = {
  soulPalace: "명궁",
  siblingsPalace: "형제궁",
  spousePalace: "부처궁",
  childrenPalace: "자녀궁",
  wealthPalace: "재백궁",
  healthPalace: "질액궁",
  surfacePalace: "천이궁",
  friendsPalace: "교우궁",
  careerPalace: "관록궁",
  propertyPalace: "전택궁",
  spiritPalace: "복덕궁",
  parentsPalace: "부모궁",
};

const STAR_NAMES: Record<string, string> = {
  ziweiMaj: "자미", tianjiMaj: "천기", taiyangMaj: "태양",
  wuquMaj: "무곡", tiantongMaj: "천동", lianzhenMaj: "염정",
  tianfuMaj: "천부", taiyinMaj: "태음", tanlangMaj: "탐랑",
  jumenMaj: "거문", tianxiangMaj: "천상", tianliangMaj: "천량",
  qishaMaj: "칠살", pojunMaj: "파군",
  wenchangMin: "문창", wenquMin: "문곡",
  zuofuMin: "좌보", youbiMin: "우필",
  tiankuiMin: "천괴", tianyueMin: "천월",
  lucunMin: "녹존", tianmaMin: "천마",
  qingyangMin: "경양", tuoluoMin: "타라",
  huoxingMin: "화성", lingxingMin: "영성",
  dikongMin: "지공", dijieMin: "지겁",
};

const MUTAGEN_NAMES: Record<string, string> = {
  sihuaLu: "록",
  sihuaQuan: "권",
  sihuaKe: "과",
  sihuaJi: "기",
};

const FIVE_ELEMENT_CLASS: Record<string, string> = {
  water2nd: "수이국", wood3rd: "목삼국", metal4th: "금사국",
  earth5th: "토오국", fire6th: "화육국",
};

const EARTHLY_BRANCH: Record<string, string> = {
  ziEarthly: "子", chouEarthly: "丑", yinEarthly: "寅",
  maoEarthly: "卯", chenEarthly: "辰", siEarthly: "巳",
  wuEarthly: "午", weiEarthly: "未", shenEarthly: "申",
  youEarthly: "酉", xuEarthly: "戌", haiEarthly: "亥",
};

const HEAVENLY_STEM: Record<string, string> = {
  jiaHeavenly: "甲", yiHeavenly: "乙", bingHeavenly: "丙",
  dingHeavenly: "丁", wuHeavenly: "戊", jiHeavenly: "己",
  gengHeavenly: "庚", xinHeavenly: "辛", renHeavenly: "壬",
  guiHeavenly: "癸",
};

function translateStar(s: any): ZiweiStar {
  const key = s.name || "";
  return {
    key,
    name: STAR_NAMES[key] || key,
    type: s.type || "",
    brightness: s.brightness || undefined,
    mutagen: s.mutagen ? (MUTAGEN_NAMES[s.mutagen] || s.mutagen) : undefined,
  };
}

function extractSihwa(palace: any): string[] {
  const result: string[] = [];
  const allStars = [...(palace.majorStars || []), ...(palace.minorStars || [])];
  for (const star of allStars) {
    if (star.mutagen) {
      const starName = STAR_NAMES[star.name] || star.name;
      const mutagenName = MUTAGEN_NAMES[star.mutagen] || star.mutagen;
      result.push(`${starName} ${mutagenName}`);
    }
  }
  return result;
}

export function calculateZiwei(
  year: number,
  month: number,
  day: number,
  hour: number,
  gender: "M" | "F",
  isLunar: boolean = false
): ZiweiResult {
  const timeIndex = Math.floor((hour + 1) / 2) % 12;

  const genderStr = gender === "F" ? "female" : "male";
  const dateStr = `${year}-${month}-${day}`;
  const bySolar = astro.bySolar as (...args: any[]) => any;
  const byLunar = astro.byLunar as (...args: any[]) => any;
  const chart = isLunar
    ? byLunar(dateStr, timeIndex, genderStr, false, "ko")
    : bySolar(dateStr, timeIndex, genderStr, true, "ko");

  const palaces: ZiweiPalace[] = (chart.palaces || []).map((p: any) => ({
    key: p.name || "",
    name: PALACE_NAMES[p.name] || p.name || "",
    heavenlyStem: HEAVENLY_STEM[p.heavenlyStem] || p.heavenlyStem || "",
    earthlyBranch: EARTHLY_BRANCH[p.earthlyBranch] || p.earthlyBranch || "",
    isBodyPalace: p.isBodyPalace || false,
    majorStars: (p.majorStars || []).map(translateStar),
    minorStars: (p.minorStars || []).map(translateStar),
    sihwa: extractSihwa(p),
  }));

  const soulEB = chart.earthlyBranchOfSoulPalace;
  const soulPalace = palaces.find((p) => p.key === "soulPalace")
    || palaces.find((p) => p.earthlyBranch === (EARTHLY_BRANCH[soulEB] || soulEB))
    || palaces[0];

  const bodyPalace = palaces.find((p) => p.isBodyPalace);

  return {
    soulPalace: soulPalace.name,
    bodyPalace: bodyPalace?.name || "",
    soulStar: STAR_NAMES[chart.soul as string] || (chart.soul as string) || "",
    bodyStar: STAR_NAMES[chart.body as string] || (chart.body as string) || "",
    fiveElementClass: FIVE_ELEMENT_CLASS[chart.fiveElementsClass as string] || (chart.fiveElementsClass as string) || "",
    palaces,
  };
}
