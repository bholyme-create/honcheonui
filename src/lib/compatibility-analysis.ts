import type { ChartResult } from "./engines/types";

export interface CompatibilitySection {
  icon: string;
  title: string;
  score: number;
  paragraphs: string[];
}

export interface CompatibilitySummary {
  overallScore: number;
  title: string;
  headline: string;
  tags: string[];
  sections: CompatibilitySection[];
}

const OHENG_RELATION: Record<string, Record<string, string>> = {
  "木": { "木": "비화", "火": "생", "土": "극", "金": "피극", "水": "피생" },
  "火": { "木": "피생", "火": "비화", "土": "생", "金": "극", "水": "피극" },
  "土": { "木": "피극", "火": "피생", "土": "비화", "金": "생", "水": "극" },
  "金": { "木": "극", "火": "피극", "土": "피생", "金": "비화", "水": "생" },
  "水": { "木": "생", "火": "극", "土": "피극", "金": "피생", "水": "비화" },
};

const ILGAN_HAPCHUNG: Record<string, string> = {
  "甲己": "합", "己甲": "합",
  "乙庚": "합", "庚乙": "합",
  "丙辛": "합", "辛丙": "합",
  "丁壬": "합", "壬丁": "합",
  "戊癸": "합", "癸戊": "합",
};

const ZHI_YUKAP: Record<string, string> = {
  "子丑": "합", "丑子": "합",
  "寅亥": "합", "亥寅": "합",
  "卯戌": "합", "戌卯": "합",
  "辰酉": "합", "酉辰": "합",
  "巳申": "합", "申巳": "합",
  "午未": "합", "未午": "합",
};

const ZHI_CHUNG: Record<string, string> = {
  "子午": "충", "午子": "충",
  "丑未": "충", "未丑": "충",
  "寅申": "충", "申寅": "충",
  "卯酉": "충", "酉卯": "충",
  "辰戌": "충", "戌辰": "충",
  "巳亥": "충", "亥巳": "충",
};

const SIGN_KO: Record<string, string> = {
  aries: "양자리", taurus: "황소자리", gemini: "쌍둥이자리", cancer: "게자리",
  leo: "사자자리", virgo: "처녀자리", libra: "천칭자리", scorpio: "전갈자리",
  sagittarius: "궁수자리", capricorn: "염소자리", aquarius: "물병자리", pisces: "물고기자리",
};

const SIGN_ELEMENT: Record<string, string> = {
  aries: "불", taurus: "흙", gemini: "공기", cancer: "물",
  leo: "불", virgo: "흙", libra: "공기", scorpio: "물",
  sagittarius: "불", capricorn: "흙", aquarius: "공기", pisces: "물",
};

const ELEMENT_COMPAT: Record<string, Record<string, number>> = {
  "불": { "불": 70, "흙": 60, "공기": 90, "물": 40 },
  "흙": { "불": 60, "흙": 75, "공기": 45, "물": 85 },
  "공기": { "불": 90, "흙": 45, "공기": 70, "물": 55 },
  "물": { "불": 40, "흙": 85, "공기": 55, "물": 75 },
};

function getOhengElement(gan: string): string {
  const map: Record<string, string> = {
    "甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土",
    "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水",
  };
  return map[gan] || "土";
}

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function hashNames(a: string, b: string): number {
  let h = 0;
  for (const c of a + b) h = ((h << 5) - h + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

const ILGAN_HAP_TEXTS = [
  (n1: string, n2: string, g1: string, g2: string) =>
    `【천간합 — 피의 서약】${n1}의 일간 ${g1}과 ${n2}의 일간 ${g2}은 천간합을 이룹니다. 전생에서 핏빛 맹세를 나눈 영혼들. 만나는 순간 심장이 멎을 듯한 전율이 척추를 관통합니다.`,
  (n1: string, n2: string, g1: string, g2: string) =>
    `【천간합 — 영혼의 쇄사】${n1}(${g1})과 ${n2}(${g2})의 일간이 하나로 엮입니다. 저승의 사자도 끊지 못하는 붉은 쇠사슬. 도망치려 할수록 더 깊이 파고드는 숙명의 족쇄입니다.`,
  (n1: string, n2: string, g1: string, g2: string) =>
    `【천간합 — 전생의 낙인】${n1}(${g1})과 ${n2}(${g2})의 영혼에 같은 문양이 새겨져 있습니다. 시간과 공간을 초월해 서로를 찾아내는 저주. 이 인연은 자의로 시작된 것이 아닙니다.`,
];

const SANG_SAENG_TEXTS = [
  (n1: string, n2: string, e1: string, e2: string) =>
    `【상생 — 기생의 사슬】${n1}(${e1})이 ${n2}(${e2})의 생명력을 먹여 살립니다. 한쪽의 영혼이 다른 쪽에게 흘러들어가는 공생. 떨어지면 한쪽이 시들어갑니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【상생 — 흡혈의 공생】${n1}(${e1})이 ${n2}(${e2})에게 생기를 쏟아붓습니다. 달콤한 독처럼 스며드는 의존. 주는 자도 받는 자도 이 관계 없이는 살 수 없게 됩니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【상생 — 제물의 순환】${n1}(${e1})이 ${n2}(${e2})의 제단 위에 자신을 올립니다. 한쪽이 타오르면 다른 쪽이 빛나는 잔혹한 공식. 불꽃은 아름답지만, 재만 남습니다.`,
];

const PI_SAENG_TEXTS = [
  (n1: string, n2: string, e1: string, e2: string) =>
    `【피생 — 영혼 수혈】${n2}(${e2})이 ${n1}(${e1})에게 생기를 불어넣습니다. 받는 자는 점점 중독되고, 주는 자는 서서히 자신을 소진합니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【피생 — 생명의 약탈】${n2}(${e2})의 기운이 ${n1}(${e1})을 향해 흘러듭니다. 마치 저주받은 샘물처럼, 마르지 않지만 마시면 돌아갈 수 없습니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【피생 — 그림자의 헌신】${n2}(${e2})는 ${n1}(${e1})의 그림자가 되어 모든 것을 바칩니다. 아름다운 희생인가, 영혼을 잠식하는 올가미인가. 답은 결말에 있습니다.`,
];

const SANG_GEUK_TEXTS = [
  (n1: string, n2: string, e1: string, e2: string) =>
    `【상극 — 독과 약】${n1}(${e1})이 ${n2}(${e2})을 극합니다. 서로의 피 속에 독이 되는 인연. 가까이하면 상처받고, 멀어지면 미쳐버릴 운명입니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【상극 — 상호 파괴의 쾌락】${n1}(${e1})과 ${n2}(${e2})이 서로를 깎아냅니다. 날카로운 고통이 오히려 중독이 되는 위험한 관계. 파멸의 끝에서 쾌감을 느낍니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【상극 — 피의 궤도】${n1}(${e1})이 ${n2}(${e2})의 숨통을 조입니다. 서로의 존재가 칼날인 관계. 떨어질 수 없는 이유는, 고통조차 사랑으로 착각하기 때문입니다.`,
];

const PI_GEUK_TEXTS = [
  (n1: string, n2: string, e1: string, e2: string) =>
    `【피극 — 저주받은 종속】${n2}(${e2})이 ${n1}(${e1})을 억누릅니다. 보이지 않는 사슬에 묶인 관계. 한쪽의 숨통이 서서히 조여오는 불길한 기운입니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【피극 — 먹이와 포식자】${n2}(${e2})이 ${n1}(${e1})의 기운을 집어삼킵니다. 의식하지 못하는 사이 벌어지는 영혼의 포식. 깨달았을 때는 이미 반쯤 먹힌 뒤입니다.`,
  (n1: string, n2: string, e1: string, e2: string) =>
    `【피극 — 뼈에 스미는 지배】${n2}(${e2})의 기운이 ${n1}(${e1})의 의지를 무너뜨립니다. 부드러운 미소 뒤에 숨은 강철 손아귀. 도망치고 싶지만 다리가 움직이지 않습니다.`,
];

const BIHWA_TEXTS = [
  (n1: string, _n2: string, e1: string) =>
    `【비화 — 거울의 저주】두 사람 모두 ${e1} 기운으로, 서로를 비추는 거울 같은 존재. 편안하지만 자신의 어두운 면까지 마주해야 하는 잔혹한 운명입니다.`,
  (n1: string, _n2: string, e1: string) =>
    `【비화 — 도플갱어의 함정】같은 ${e1} 기운의 두 영혼. 닮았기에 편안하지만, 닮았기에 도망칠 곳이 없습니다. 상대 안에서 자기 자신의 악몽을 봅니다.`,
  (n1: string, _n2: string, e1: string) =>
    `【비화 — 메아리의 굴레】${e1}과 ${e1}이 만나 공명합니다. 서로의 감정이 증폭되어 기쁨은 두 배, 고통도 두 배. 감정의 폭풍에 함께 휩쓸리는 운명.`,
];

const ZHI_HAP_TEXTS = [
  (d1: string, d2: string) =>
    `【지지 육합 — 뼈에 새긴 언약】일지 ${d1}과 ${d2}이 육합을 이룹니다. 일상의 모든 순간이 보이지 않는 실로 엮여 있습니다. 도망치려 해도 다시 끌려오는 숙명의 올가미.`,
  (d1: string, d2: string) =>
    `【지지 육합 — 살에 박힌 가시】일지 ${d1}과 ${d2}이 합을 이루어, 일상이 서로에게 녹아듭니다. 빼면 피가 나고, 놓으면 살이 찢어지는. 이미 한 몸이 된 저주.`,
  (d1: string, d2: string) =>
    `【지지 육합 — 공명하는 맥박】일지 ${d1}과 ${d2}이 하나의 박동으로 뛰기 시작합니다. 상대의 고통이 내 고통이 되고, 상대의 희열이 내 희열이 되는 공명의 사슬.`,
];

const ZHI_CHUNG_TEXTS = [
  (d1: string, d2: string) =>
    `【지지 충 — 파멸의 공명】일지 ${d1}과 ${d2}이 충을 이룹니다. 만나면 세계가 흔들리고, 헤어지면 영혼이 찢어집니다. 파괴와 집착을 반복하는 저주받은 인연.`,
  (d1: string, d2: string) =>
    `【지지 충 — 균열의 춤】일지 ${d1}과 ${d2}이 정면으로 부딪칩니다. 만날 때마다 현실에 금이 가고, 헤어질 때마다 영혼에 상처가 남습니다. 그래도 다시 만납니다.`,
  (d1: string, d2: string) =>
    `【지지 충 — 폭풍의 핵】일지 ${d1}과 ${d2}이 충돌하며 거대한 에너지가 방출됩니다. 주변의 모든 것을 쓸어버리는 관계. 폐허 위에 서야만 진짜 모습이 보입니다.`,
];

const ZHI_NEUTRAL_TEXTS = [
  (d1: string, d2: string) =>
    `【지지 — 잠든 인연】일지 ${d1}과 ${d2}은 아직 깨어나지 않은 관계. 고요한 수면 아래 무엇이 잠들어 있는지, 아무도 모릅니다.`,
  (d1: string, d2: string) =>
    `【지지 — 유예된 폭풍】일지 ${d1}과 ${d2} 사이에 특별한 기류가 없습니다. 그러나 고요함이 가장 무섭습니다. 폭풍 전의 정적일 수도 있으니까.`,
  (d1: string, d2: string) =>
    `【지지 — 미완의 주문】일지 ${d1}과 ${d2}은 아직 주문이 완성되지 않은 상태. 어떤 계기가 촉매가 되면 관계의 본질이 드러날 것입니다.`,
];

const SCORE_TIERS: { min: number; titles: string[]; headlines: ((n1: string, n2: string) => string)[]; tagSets: string[][] }[] = [
  {
    min: 85,
    titles: [
      "핏빛 언약 — 끊을 수 없는 사슬",
      "불멸의 각인 — 영혼에 새긴 이름",
      "저주의 완성 — 운명이 봉인한 인연",
    ],
    headlines: [
      (n1, n2) => `${n1}과 ${n2}, 세 체계의 별이 동시에 비명을 질렀습니다. 전생에서 피로 맺은 서약. 이 인연은 죽어서도 끝나지 않습니다.`,
      (n1, n2) => `${n1}과 ${n2}의 영혼에 같은 낙인이 찍혀 있습니다. 몇 번을 환생해도 서로를 찾아내는 저주. 별들이 경고가 아닌 확인을 합니다.`,
      (n1, n2) => `세 개의 별이 하나의 답을 내렸습니다 — ${n1}과 ${n2}은 이미 전생에서 완성된 인연. 이번 생은 그 대가를 치르는 시간입니다.`,
    ],
    tagSets: [
      ["불멸의 속박 ⛓️", "전생의 피맹세 🩸", "숙명의 올가미 💀"],
      ["영혼의 각인 🔥", "저주의 완성 ⛓️", "불멸의 인연 🩸"],
      ["피의 언약 💀", "운명의 봉인 🕯️", "전생의 사슬 ⛓️"],
    ],
  },
  {
    min: 70,
    titles: [
      "저승에서 이어진 실",
      "어둠이 매듭지은 인연",
      "밤하늘이 허락한 저주",
    ],
    headlines: [
      (n1, n2) => `강렬한 인력이 두 영혼을 끌어당깁니다. ${n1}과 ${n2}은 가까이 갈수록 깊은 심연에 빠져드는 관계.`,
      (n1, n2) => `${n1}과 ${n2} 사이에 검은 실이 팽팽하게 당겨져 있습니다. 끊으려 하면 손에서 피가 나고, 놓으면 영혼이 울부짖습니다.`,
      (n1, n2) => `별들이 ${n1}과 ${n2}의 만남을 예정했습니다. 축복이 아닌 시험으로. 이 인연을 통과하면 불멸, 실패하면 재.`,
    ],
    tagSets: [
      ["위험한 공명 🌑", "영혼 잠식 🕯️", "벗어날 수 없는 끌림 🔥"],
      ["검은 실의 인연 ⛓️", "심연의 끌림 🌊", "저주 아닌 축복 🩸"],
      ["어둠의 매듭 💀", "운명의 시험 ⚔️", "별의 허락 🌑"],
    ],
  },
  {
    min: 55,
    titles: [
      "시련의 용광로",
      "업화의 도가니",
      "고통이 빚어내는 인연",
    ],
    headlines: [
      (n1, n2) => `서로의 살을 깎고 뼈를 태우는 인연. 살아남으면 불멸의 유대, 쓰러지면 영혼의 잿더미.`,
      (n1, n2) => `${n1}과 ${n2}은 서로를 갈고 닦는 숫돌. 과정은 고통이지만, 끝에는 어떤 칼보다 날카로운 유대가 남습니다.`,
      (n1, n2) => `이 관계는 시련 그 자체입니다. 그러나 ${n1}과 ${n2}이 포기하지 않는다면, 불 속에서 불사조가 태어날 것입니다.`,
    ],
    tagSets: [
      ["피의 시련 ⚔️", "파멸과 각성 사이 🎭", "고통의 연금술 🩸"],
      ["업화의 단련 🔥", "쓰러지면 재 💀", "살아남으면 불멸 ⛓️"],
      ["숫돌의 인연 ⚔️", "고통 속 성장 🌑", "불사조의 탄생 🔥"],
    ],
  },
  {
    min: 0,
    titles: [
      "파멸의 인력",
      "잿빛 운명의 끈",
      "상처로 엮인 사슬",
    ],
    headlines: [
      (n1, n2) => `가까이하면 서로를 집어삼키고, 멀어지면 미쳐버리는 저주받은 인연. 이 관계는 둘 다 상처투성이가 됩니다.`,
      (n1, n2) => `${n1}과 ${n2}의 별은 서로를 향해 추락하고 있습니다. 충돌의 순간, 찬란한 빛이 나겠지만 그 후엔 어둠뿐.`,
      (n1, n2) => `세 체계 모두 경고등을 켰습니다. ${n1}과 ${n2}의 관계는 날것의 감정이 난무하는 전장. 사랑한다면, 각오가 필요합니다.`,
    ],
    tagSets: [
      ["치명적 집착 🔥", "파멸의 공명 ⚡", "저주받은 인연 💀"],
      ["추락하는 별 🌑", "찬란한 파멸 🔥", "어둠의 끌림 ⛓️"],
      ["날것의 전장 ⚔️", "각오의 사랑 🩸", "경고의 인연 💀"],
    ],
  },
];

export function generateCompatibility(r1: ChartResult, r2: ChartResult): CompatibilitySummary {
  const s1 = r1.saju;
  const s2 = r2.saju;
  const a1 = r1.astro;
  const a2 = r2.astro;
  const z1 = r1.ziwei;
  const z2 = r2.ziwei;
  const name1 = r1.input.name || "첫 번째";
  const name2 = r2.input.name || "두 번째";

  const sections: CompatibilitySection[] = [];

  // 1. 일간 궁합 (천간합)
  const ilgan1 = s1.ilgan;
  const ilgan2 = s2.ilgan;
  const el1 = getOhengElement(ilgan1);
  const el2 = getOhengElement(ilgan2);
  const ganHap = ILGAN_HAPCHUNG[ilgan1 + ilgan2];
  const ohengRel = OHENG_RELATION[el1]?.[el2] || "비화";

  const seed = hashNames(name1, name2);
  let ilganScore = 50;
  const ilganParas: string[] = [];

  if (ganHap) {
    ilganScore = 92;
    ilganParas.push(pick(ILGAN_HAP_TEXTS, seed)(name1, name2, ilgan1, ilgan2));
  } else if (ohengRel === "생") {
    ilganScore = 78;
    ilganParas.push(pick(SANG_SAENG_TEXTS, seed)(name1, name2, el1, el2));
  } else if (ohengRel === "피생") {
    ilganScore = 75;
    ilganParas.push(pick(PI_SAENG_TEXTS, seed)(name1, name2, el1, el2));
  } else if (ohengRel === "극") {
    ilganScore = 38;
    ilganParas.push(pick(SANG_GEUK_TEXTS, seed)(name1, name2, el1, el2));
  } else if (ohengRel === "피극") {
    ilganScore = 42;
    ilganParas.push(pick(PI_GEUK_TEXTS, seed)(name1, name2, el1, el2));
  } else {
    ilganScore = 60;
    ilganParas.push(pick(BIHWA_TEXTS, seed)(name1, name2, el1));
  }

  sections.push({
    icon: "💀",
    title: "일간 궁합 — 영혼의 결박",
    score: ilganScore,
    paragraphs: ilganParas,
  });

  // 2. 지지 궁합 (육합/충)
  const dayZhi1 = s1.pillars.day.zhi;
  const dayZhi2 = s2.pillars.day.zhi;
  const zhiHap = ZHI_YUKAP[dayZhi1 + dayZhi2];
  const zhiChung = ZHI_CHUNG[dayZhi1 + dayZhi2];

  let zhiScore = 55;
  const zhiParas: string[] = [];

  if (zhiHap) {
    zhiScore = 88;
    zhiParas.push(pick(ZHI_HAP_TEXTS, seed + 1)(dayZhi1, dayZhi2));
  } else if (zhiChung) {
    zhiScore = 35;
    zhiParas.push(pick(ZHI_CHUNG_TEXTS, seed + 1)(dayZhi1, dayZhi2));
  } else {
    zhiScore = 60;
    zhiParas.push(pick(ZHI_NEUTRAL_TEXTS, seed + 1)(dayZhi1, dayZhi2));
  }

  const yearZhi1 = s1.pillars.year.zhi;
  const yearZhi2 = s2.pillars.year.zhi;
  const yearHap = ZHI_YUKAP[yearZhi1 + yearZhi2];
  const yearChung = ZHI_CHUNG[yearZhi1 + yearZhi2];
  if (yearHap) {
    zhiScore = Math.min(95, zhiScore + 15);
    zhiParas.push(`【년지 육합 — 혈맥의 공명】년지 ${yearZhi1}과 ${yearZhi2}도 합을 이루어, 가문의 피가 서로를 기억합니다. 전생부터 얽힌 혈연의 인력.`);
  } else if (yearChung) {
    zhiScore = Math.max(20, zhiScore - 10);
    zhiParas.push(`【년지 충 — 가문의 저주】년지에서 충이 발생합니다. 두 집안의 업보가 충돌하여 보이지 않는 벽이 둘 사이를 가로막습니다.`);
  }

  sections.push({
    icon: "🩸",
    title: "지지 궁합 — 일상의 저주",
    score: zhiScore,
    paragraphs: zhiParas,
  });

  // 3. 오행 밸런스 궁합
  const oheng1 = s1.oheng;
  const oheng2 = s2.oheng;
  const elements = ["木", "火", "土", "金", "水"] as const;
  let complementCount = 0;
  const ohengParas: string[] = [];

  for (const el of elements) {
    if (oheng1[el] <= 1 && oheng2[el] >= 3) complementCount++;
    if (oheng2[el] <= 1 && oheng1[el] >= 3) complementCount++;
  }

  let ohengScore: number;
  if (complementCount >= 3) {
    ohengScore = 90;
    ohengParas.push(`【완벽한 흡수】두 사람의 오행이 서로의 빈 곳을 파고듭니다. ${name1}의 결핍을 ${name2}이 채우고, 그 반대도 마찬가지. 완전체가 되기 위해 서로를 삼키는 공생 관계.`);
  } else if (complementCount >= 1) {
    ohengScore = 72;
    ohengParas.push(`【불완전한 봉합】오행의 일부가 맞물립니다. 상처의 일부만 치유되고 나머지는 곪아가는, 달콤하면서도 위태로운 균형.`);
  } else {
    ohengScore = 55;
    ohengParas.push(`【동질의 감옥】오행 구성이 닮아 같은 어둠을 공유합니다. 서로의 약점이 증폭되어 함께 깊은 나락으로 빠질 수 있는 위험한 공명.`);
  }

  sections.push({
    icon: "⚰️",
    title: "오행 밸런스 — 영혼의 균열",
    score: ohengScore,
    paragraphs: ohengParas,
  });

  // 4. 자미두수 궁합
  const ziweiParas: string[] = [];
  let ziweiScore = 60;

  const soul1 = z1.soulStar;
  const soul2 = z2.soulStar;
  ziweiParas.push(`【명주성 — 두 별의 대면】${name1}의 명주성은 ${soul1}, ${name2}의 명주성은 ${soul2}. 두 별이 밤하늘에서 서로를 응시합니다.`);

  const harmonyStars = ["천부", "태음", "천동", "천량"];
  const conflictStars = ["칠살", "파군", "염정"];

  if (harmonyStars.includes(soul1) && harmonyStars.includes(soul2)) {
    ziweiScore = 82;
    ziweiParas.push("두 별 모두 온화한 빛을 품고 있어, 서로의 어둠을 잠재웁니다. 그러나 고요한 물 아래 깊은 심연이 숨어 있음을 잊지 마십시오.");
  } else if (conflictStars.includes(soul1) && conflictStars.includes(soul2)) {
    ziweiScore = 45;
    ziweiParas.push("두 개의 흉성이 마주합니다. 왕좌를 두고 벌이는 피의 쟁탈전. 한쪽이 무릎 꿇기 전까지 전쟁은 끝나지 않습니다.");
  } else if ((harmonyStars.includes(soul1) && conflictStars.includes(soul2)) ||
             (conflictStars.includes(soul1) && harmonyStars.includes(soul2))) {
    ziweiScore = 68;
    ziweiParas.push("빛과 어둠이 손을 잡았습니다. 한쪽은 지배하고 한쪽은 복종하는 위계. 균형이 깨지는 순간, 관계는 산산이 부서집니다.");
  }

  const spouse1 = z1.palaces.find(p => p.key === "spouse" || p.name === "부처궁");
  const spouse2 = z2.palaces.find(p => p.key === "spouse" || p.name === "부처궁");
  if (spouse1 && spouse2) {
    const s1Stars = spouse1.majorStars.map(s => s.name).join(", ");
    const s2Stars = spouse2.majorStars.map(s => s.name).join(", ");
    if (s1Stars || s2Stars) {
      ziweiParas.push(`【부처궁 — 혼인의 제단】${name1}의 부처궁에는 ${s1Stars || "주성 없음"}, ${name2}의 부처궁에는 ${s2Stars || "주성 없음"}이 자리합니다. 제단 위에 놓인 별들이 이 인연의 결말을 속삭입니다.`);
    }
  }

  sections.push({
    icon: "🕯️",
    title: "자미두수 궁합 — 별의 주술",
    score: ziweiScore,
    paragraphs: ziweiParas,
  });

  // 5. 점성술 궁합
  const sun1 = a1.planets.find(p => p.id === "sun");
  const sun2 = a2.planets.find(p => p.id === "sun");
  const moon1 = a1.planets.find(p => p.id === "moon");
  const moon2 = a2.planets.find(p => p.id === "moon");
  const venus1 = a1.planets.find(p => p.id === "venus");
  const venus2 = a2.planets.find(p => p.id === "venus");
  const mars1 = a1.planets.find(p => p.id === "mars");
  const mars2 = a2.planets.find(p => p.id === "mars");

  const astroParas: string[] = [];
  let astroScore = 55;

  if (sun1 && sun2) {
    const sunEl1 = SIGN_ELEMENT[sun1.sign] || "불";
    const sunEl2 = SIGN_ELEMENT[sun2.sign] || "불";
    const sunCompat = ELEMENT_COMPAT[sunEl1]?.[sunEl2] || 60;
    astroScore = sunCompat;
    astroParas.push(`【태양의 심판】${name1}의 태양은 ${SIGN_KO[sun1.sign] || sun1.sign}(${sunEl1}), ${name2}의 태양은 ${SIGN_KO[sun2.sign] || sun2.sign}(${sunEl2}). 두 자아가 서로를 향해 이글거립니다. 영혼의 화상 위험도 ${sunCompat}%.`);
  }

  if (moon1 && sun2) {
    const moonSign1 = SIGN_KO[moon1.sign] || moon1.sign;
    const sunSign2 = SIGN_KO[sun2.sign] || sun2.sign;
    if (moon1.sign === sun2.sign) {
      astroScore = Math.min(95, astroScore + 15);
      astroParas.push(`【달-태양 합일 — 일식의 예언】${name1}의 달(${moonSign1})과 ${name2}의 태양(${sunSign2})이 겹칩니다. 점성술 최흉의 결합. 서로를 완전히 삼키거나, 완전히 파멸시킵니다.`);
    }
  }

  if (venus1 && mars2) {
    const v1 = SIGN_KO[venus1.sign] || venus1.sign;
    const m2 = SIGN_KO[mars2.sign] || mars2.sign;
    astroParas.push(`【금성-화성 — 욕망의 제물】${name1}의 금성(${v1})과 ${name2}의 화성(${m2}). 사랑이라는 이름의 집착과, 욕망이라는 이름의 지배가 교차합니다.`);
    if (venus1.sign === mars2.sign) {
      astroScore = Math.min(95, astroScore + 10);
      astroParas.push("금성과 화성이 같은 별자리에서 충돌. 살과 뼈를 태우는 끌림. 이성을 잃게 만드는 치명적 인력.");
    }
  }

  if (venus2 && mars1) {
    if (venus2.sign === mars1.sign) {
      astroScore = Math.min(95, astroScore + 10);
      astroParas.push(`${name2}의 금성과 ${name1}의 화성도 동일 궤도. 양방향 집착이 발동합니다. 서로를 놓지 못하는 지옥의 왈츠.`);
    }
  }

  sections.push({
    icon: "🌑",
    title: "점성술 궁합 — 행성의 제의",
    score: astroScore,
    paragraphs: astroParas,
  });

  // 6. 종합 교차 검증
  const crossParas: string[] = [];
  let crossScore = Math.round((ilganScore + zhiScore + ohengScore + ziweiScore + astroScore) / 5);

  if (ganHap && zhiHap) {
    crossScore = Math.min(98, crossScore + 10);
    crossParas.push("【삼중 결박】천간합과 지지합이 동시에 발동. 세 체계 모두 같은 결론을 내렸습니다 — 이 인연은 끊을 수 없다. 도망쳐도, 잊어도, 다음 생에서 다시 만납니다.");
  }

  if (ilganScore >= 80 && astroScore >= 80) {
    crossParas.push("동양의 천간과 서양의 행성이 동시에 울부짖습니다. 시공간을 초월한 저주 같은 인연. 두 사람은 이미 전생에서 맹세를 했습니다.");
  } else if (ilganScore <= 45 && astroScore >= 75) {
    crossParas.push("사주의 별은 경고하지만, 서양의 행성은 끌어당깁니다. 이성은 거부하나 몸과 마음은 이미 상대에게 잠식당한 상태.");
  } else if (ilganScore >= 75 && astroScore <= 45) {
    crossParas.push("동양의 운명은 허락하나, 행성은 불길한 각도로 응시합니다. 현실의 궁합은 좋으나, 감정의 심연에서 어둠이 꿈틀거립니다.");
  }

  if (crossParas.length === 0) {
    crossParas.push(`세 체계의 별들이 각기 다른 예언을 내립니다. 빛과 어둠이 뒤섞인 이 관계의 결말은, 오직 두 사람의 선택에 달려 있습니다. 그러나 선택조차 운명이라면?`);
  }

  sections.push({
    icon: "⛓️",
    title: "교차 검증 — 세 별의 심판",
    score: crossScore,
    paragraphs: crossParas,
  });

  // 종합 점수 & 타이틀
  const overallScore = crossScore;
  let title: string;
  let headline: string;
  const tags: string[] = [];

  const tier = SCORE_TIERS.find(t => overallScore >= t.min)!;
  const tierSeed = seed + overallScore;
  title = pick(tier.titles, tierSeed);
  headline = pick(tier.headlines, tierSeed)(name1, name2);
  tags.push(...pick(tier.tagSets, tierSeed));

  return { overallScore, title, headline, tags, sections };
}
