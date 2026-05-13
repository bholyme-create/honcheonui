import type { ChartResult } from "./engines/types";
import type { SajuResult } from "./engines/saju";
import type { ZiweiResult } from "./engines/ziwei";
import type { AstroResult } from "./engines/astro";

import ilganData from "../../content/interpretations/saju/ilgan.json";
import sipsinData from "../../content/interpretations/saju/sipsin.json";
import starsData from "../../content/interpretations/ziwei/stars.json";
import palacesData from "../../content/interpretations/ziwei/palaces.json";
import planetsSignsData from "../../content/interpretations/astro/planets-signs.json";
import ascendantData from "../../content/interpretations/astro/ascendant.json";
import housesData from "../../content/interpretations/astro/houses.json";

const ilgan = ilganData as Record<string, { name: string; element: string; yinYang: string; teaser: string; full: string; keywords: string[] }>;
const sipsin = sipsinData as Record<string, { id: string; name: string; teaser: string; full: string; keywords: string[] }>;
const stars = starsData as Record<string, { id: string; name: string; teaser: string; full: string; keywords: string[] }>;
const palaces = palacesData as Record<string, { id: string; name: string; teaser: string; full: string; keywords: string[] }>;
const planetsSigns = planetsSignsData as Record<string, Record<string, { teaser: string; full: string }>>;
const ascendants = ascendantData as Record<string, { name: string; teaser: string; full: string }>;
const houses = housesData as Record<string, { name: string; teaser: string; full: string; keywords: string[] }>;

const SIPSIN_TO_TRAD: Record<string, string> = {
  "比肩": "比肩", "劫财": "劫財", "食神": "食神", "伤官": "傷官",
  "偏财": "偏財", "正财": "正財", "七杀": "偏官", "正官": "正官",
  "偏印": "偏印", "正印": "正印",
};

const SIPSIN_KO: Record<string, string> = {
  "比肩": "비견", "劫财": "겁재", "食神": "식신", "伤官": "상관",
  "偏财": "편재", "正财": "정재", "七杀": "칠살", "正官": "정관",
  "偏印": "편인", "正印": "정인", "日主": "일주",
};

const OHENG_NAME: Record<string, string> = {
  "木": "목(木)", "火": "화(火)", "土": "토(土)", "金": "금(金)", "水": "수(水)",
};

const ELEMENT_ORGAN: Record<string, string> = {
  "木": "간·담·눈·근육·신경계",
  "火": "심장·소장·혀·혈관·정신",
  "土": "비장·위장·입·살·소화기",
  "金": "폐·대장·코·피부·호흡기",
  "水": "신장·방광·귀·뼈·생식기",
};

const ELEMENT_COLOR: Record<string, string> = {
  "木": "녹색·청색", "火": "적색·보라", "土": "황색·갈색",
  "金": "백색·은색", "水": "흑색·남색",
};

const ELEMENT_DIRECTION: Record<string, string> = {
  "木": "동쪽", "火": "남쪽", "土": "중앙", "金": "서쪽", "水": "북쪽",
};

const SIGN_ELEMENT: Record<string, string> = {
  aries: "불", taurus: "흙", gemini: "공기", cancer: "물",
  leo: "불", virgo: "흙", libra: "공기", scorpio: "물",
  sagittarius: "불", capricorn: "흙", aquarius: "공기", pisces: "물",
};

const SIGN_KO: Record<string, string> = {
  aries: "양자리", taurus: "황소자리", gemini: "쌍둥이자리", cancer: "게자리",
  leo: "사자자리", virgo: "처녀자리", libra: "천칭자리", scorpio: "전갈자리",
  sagittarius: "궁수자리", capricorn: "염소자리", aquarius: "물병자리", pisces: "물고기자리",
};

export interface UnifiedSection {
  icon: string;
  title: string;
  paragraphs: string[];
}

function findPalaceByKey(ziwei: ZiweiResult, palaceId: string) {
  return ziwei.palaces.find(p => p.key === palaceId || p.name === palaceId);
}

function findPlanet(astro: AstroResult, id: string) {
  return astro.planets.find(p => p.id === id);
}

function getPalaceStarNames(ziwei: ZiweiResult, palaceName: string): string {
  const p = ziwei.palaces.find(pal => pal.name === palaceName);
  if (!p) return "정보 없음";
  const majors = p.majorStars.map(s => s.name).join(", ");
  return majors || "주성 없음";
}

function getSipsinInterp(key: string): string {
  const trad = SIPSIN_TO_TRAD[key] || key;
  const data = (sipsin as Record<string, { teaser: string }>)[trad] || (sipsin as Record<string, { teaser: string }>)[key];
  return data?.teaser || "";
}

function getOhengBalance(saju: SajuResult): { dominant: string; weak: string; balanced: boolean } {
  const entries = Object.entries(saju.oheng) as [string, number][];
  const sorted = [...entries].sort((a, b) => b[1] - a[1]);
  const dominant = sorted[0][0];
  const weak = sorted[sorted.length - 1][0];
  const total = entries.reduce((a, b) => a + b[1], 0);
  const balanced = sorted[0][1] <= 3 && sorted[sorted.length - 1][1] >= 1;
  return { dominant, weak, balanced };
}

function getNeededElement(saju: SajuResult): string {
  const { weak } = getOhengBalance(saju);
  return weak;
}

export function generateUnifiedAnalysis(result: ChartResult): UnifiedSection[] {
  const { saju, ziwei, astro, input } = result;
  const sections: UnifiedSection[] = [];

  const ilganInfo = ilgan[saju.ilgan];
  const { dominant, weak, balanced } = getOhengBalance(saju);
  const sun = findPlanet(astro, "sun")!;
  const moon = findPlanet(astro, "moon")!;
  const venus = findPlanet(astro, "venus")!;
  const mars = findPlanet(astro, "mars")!;
  const jupiter = findPlanet(astro, "jupiter")!;
  const saturn = findPlanet(astro, "saturn")!;
  const mercury = findPlanet(astro, "mercury")!;
  const ascSign = astro.ascendant.sign;
  const ascInfo = ascendants[ascSign];
  const soulStarInfo = stars[ziwei.soulStar];
  const needed = getNeededElement(saju);

  // 1. 명반 기초
  const pillars = saju.pillars;
  sections.push({
    icon: "🔮",
    title: "명반 기초 — 세 체계 교차 확인",
    paragraphs: [
      `【사주팔자】 ${pillars.year.gan}${pillars.year.zhi} ${pillars.month.gan}${pillars.month.zhi} ${pillars.day.gan}${pillars.day.zhi} ${pillars.hour.gan}${pillars.hour.zhi} · 일간 ${saju.ilgan}(${saju.ilganOheng}) · 오행 木${saju.oheng["木"]} 火${saju.oheng["火"]} 土${saju.oheng["土"]} 金${saju.oheng["金"]} 水${saju.oheng["水"]}`,
      `【자미두수】 명궁 ${ziwei.soulPalace} · 명주성 ${ziwei.soulStar} · 신궁 ${ziwei.bodyPalace || "없음"} · 오행국 ${ziwei.fiveElementClass}`,
      `【점성술】 태양 ${sun.signKo}(${sun.house}H) · 달 ${moon.signKo}(${moon.house}H) · ASC ${astro.ascendant.signKo} · MC ${astro.midheaven.signKo}`,
      ilganInfo
        ? `사주에서 일간 ${saju.ilgan}은 "${ilganInfo.teaser}". ${soulStarInfo ? `자미두수의 명주성 ${ziwei.soulStar}은 "${soulStarInfo.teaser}".` : ""} ${ascInfo ? `점성술의 어센던트 ${astro.ascendant.signKo}는 "${ascInfo.teaser}".` : ""}`
        : "",
      `세 체계가 공통으로 가리키는 본질: ${ilganInfo?.keywords?.slice(0, 3).join(" · ") || saju.ilgan} 기질의 소유자로, ${soulStarInfo ? soulStarInfo.keywords?.slice(0, 2).join("과 ") + "의 에너지" : "독자적 기운"}를 지니고 있습니다.`,
    ].filter(Boolean),
  });

  // 2. 애정·연애
  const spousePalace = findPalaceByKey(ziwei, "spousePalace");
  const spousePalaceInfo = palaces["부처궁"];
  const venusInterp = planetsSigns.venus?.[venus.sign];
  const marsInterp = planetsSigns.mars?.[mars.sign];
  const house7 = houses["7"];
  const dayZhi = pillars.day.zhi;

  sections.push({
    icon: "💕",
    title: "애정 · 연애 성향",
    paragraphs: [
      `【사주 관점】 일지(배우자궁)는 ${dayZhi}로, ${input.gender === "M" ? "재성(偏財·正財)" : "관성(正官·七殺)"}이 배우자를 나타냅니다. ${SIPSIN_KO[pillars.day.shiShenGan] || pillars.day.shiShenGan} 기운이 일주에 자리하고 있어, ${input.gender === "M" ? "재성의 강약에 따라 배우자와의 인연이 결정" : "관성의 위치가 배우자 복을 좌우"}합니다.`,
      spousePalace
        ? `【자미두수 관점】 부처궁에 ${getPalaceStarNames(ziwei, "부처궁")}이(가) 자리합니다. ${spousePalaceInfo ? spousePalaceInfo.teaser + "." : ""}`
        : `【자미두수 관점】 ${spousePalaceInfo?.teaser || "부처궁의 별 배치가 연애운을 결정합니다."}`,
      `【점성술 관점】 금성이 ${venus.signKo}(${venus.house}하우스)에 위치합니다. ${venusInterp ? `"${venusInterp.teaser}"` : ""} 화성은 ${mars.signKo}(${mars.house}하우스)에 있어 열정의 방향을 나타냅니다.${house7 ? ` 7하우스(파트너십)는 "${house7.teaser}".` : ""}`,
      `【교차 검증】 사주의 일지 ${dayZhi}와 자미두수 부처궁, 점성술 금성-화성 배치를 종합하면, ${venus.house === 7 || venus.house === 5 ? "연애에 적극적이고 매력적인 파트너를 만날 가능성이 높습니다." : venus.house === 12 || venus.house === 8 ? "깊고 비밀스러운 감정을 품는 타입으로, 인연이 특별한 형태로 찾아올 수 있습니다." : "안정적이고 진심 어린 관계를 추구하는 성향입니다."}`,
    ],
  });

  // 3. 재물·자산
  const wealthPalace = palaces["재백궁"];
  const estatePalace = palaces["전택궁"];
  const jupiterInterp = planetsSigns.jupiter?.[jupiter.sign];
  const house2 = houses["2"];
  const house8 = houses["8"];

  sections.push({
    icon: "💰",
    title: "재물 · 자산 운세",
    paragraphs: [
      `【사주 관점】 오행에서 ${OHENG_NAME[dominant]}이(가) ${saju.oheng[dominant as keyof typeof saju.oheng]}로 가장 강하고, ${input.gender === "M" ? "편재·정재" : "편재·정재"}(재성)의 역할이 중요합니다. ${saju.oheng["土"] >= 2 ? "토(土)가 충실하여 재물을 담는 그릇이 넉넉합니다." : saju.oheng["金"] >= 2 ? "금(金)의 기운으로 실물 자산에 인연이 있습니다." : "재성의 강약에 따라 재물운의 기복이 있을 수 있습니다."}`,
      `【자미두수 관점】 재백궁에 ${getPalaceStarNames(ziwei, "재백궁")}이(가) 배치됩니다. ${wealthPalace ? `${wealthPalace.teaser}.` : ""} 전택궁(부동산)에는 ${getPalaceStarNames(ziwei, "전택궁")}이(가) 있어 ${estatePalace ? estatePalace.teaser.slice(0, 20) + "..." : "부동산 운을 좌우합니다."}`,
      `【점성술 관점】 목성(행운)이 ${jupiter.signKo}(${jupiter.house}하우스)에 위치합니다. ${jupiterInterp ? `"${jupiterInterp.teaser}"` : ""} ${house2 ? `2하우스(자산)는 "${house2.teaser}".` : ""}`,
      `【교차 검증】 ${saju.oheng["土"] + saju.oheng["金"] >= 4 ? "사주의 토·금 기운과 자미두수 재백궁이 모두 안정적 재물운을 가리켜 확신도가 높습니다. 저축과 실물자산에 강점이 있습니다." : "재물운에 기복이 있을 수 있으나, 적절한 시기에 투자하면 성과를 낼 수 있습니다."} ${jupiter.house === 2 || jupiter.house === 10 ? "목성의 위치가 재물 확장을 돕습니다." : ""}`,
    ],
  });

  // 4. 직업·성취
  const careerPalace = palaces["관록궁"];
  const saturnInterp = planetsSigns.saturn?.[saturn.sign];
  const house10 = houses["10"];
  const monthSipsin = SIPSIN_KO[pillars.month.shiShenGan] || pillars.month.shiShenGan;

  sections.push({
    icon: "🏆",
    title: "직업 · 사회적 성취",
    paragraphs: [
      `【사주 관점】 월주 천간의 십신은 ${monthSipsin}으로, ${pillars.month.shiShenGan === "正官" || pillars.month.shiShenGan === "七杀" ? "조직 내 승진과 권력 지향적 성향이 강합니다." : pillars.month.shiShenGan === "食神" || pillars.month.shiShenGan === "伤官" ? "창의적·전문적 직업에 적합하며 자유로운 환경에서 빛납니다." : pillars.month.shiShenGan === "偏财" || pillars.month.shiShenGan === "正财" ? "사업 수완이 있고 재물 관리에 뛰어납니다." : "자기 분야에서 독보적 전문성을 쌓아가는 타입입니다."}`,
      `【자미두수 관점】 관록궁에 ${getPalaceStarNames(ziwei, "관록궁")}이(가) 배치됩니다. ${careerPalace ? `${careerPalace.teaser}.` : ""}`,
      `【점성술 관점】 MC(미드헤븐)가 ${astro.midheaven.signKo}에 위치하여 사회적 페르소나를 결정합니다. 토성이 ${saturn.signKo}(${saturn.house}하우스)에 있어 ${saturnInterp ? `"${saturnInterp.teaser}"` : "경력의 시련과 성장의 방향을 나타냅니다."}`,
      `【교차 검증】 사주의 ${monthSipsin}과 MC ${astro.midheaven.signKo}, 자미두수 관록궁을 종합하면, ${saturn.house === 10 || saturn.house === 6 ? "조직 내에서 꾸준히 올라가는 대기만성형입니다." : sun.house === 10 || sun.house === 1 ? "리더십이 강하고 주목받는 위치에 서게 됩니다." : "전문성을 바탕으로 독자적 영역을 구축하는 것이 유리합니다."}`,
    ],
  });

  // 5. 학업·명예
  const parentPalace = palaces["부모궁"];
  const mercuryInterp = planetsSigns.mercury?.[mercury.sign];
  const house3 = houses["3"];
  const house9 = houses["9"];

  sections.push({
    icon: "📚",
    title: "학업 · 두뇌 · 명예운",
    paragraphs: [
      `【사주 관점】 인성(편인·정인)은 학문과 지식의 별입니다. ${pillars.year.shiShenGan === "正印" || pillars.year.shiShenGan === "偏印" || pillars.month.shiShenGan === "正印" || pillars.month.shiShenGan === "偏印" ? "사주에 인성이 자리하여 학문적 재능이 타고났습니다." : pillars.hour.shiShenGan === "食神" || pillars.hour.shiShenGan === "伤官" ? "식상의 기운이 강해 창의적 사고와 표현력이 뛰어납니다." : "학업은 꾸준한 노력으로 성과를 내는 타입입니다."}`,
      `【자미두수 관점】 부모궁에 ${getPalaceStarNames(ziwei, "부모궁")}이(가) 있습니다. ${parentPalace ? `${parentPalace.teaser}.` : ""} 문창·문곡성의 위치가 학업운에 영향을 줍니다.`,
      `【점성술 관점】 수성이 ${mercury.signKo}(${mercury.house}하우스)에 위치합니다. ${mercuryInterp ? `"${mercuryInterp.teaser}"` : ""} ${house9 ? `9하우스(고등학문)는 "${house9.teaser}".` : ""}`,
      `【교차 검증】 ${mercury.house === 3 || mercury.house === 9 || mercury.house === 10 ? "학문적 성취가 높을 가능성이 세 체계 모두에서 확인됩니다." : "지적 호기심은 강하나, 실질적 성과는 집중 분야에 따라 달라집니다."} ${sun.sign === mercury.sign ? "태양과 수성이 같은 사인에 있어 사고와 자아가 일치하는 명확한 지성입니다." : ""}`,
    ],
  });

  // 6. 건강
  const healthPalace = palaces["질액궁"];
  const house6 = houses["6"];

  sections.push({
    icon: "🏥",
    title: "건강 · 신체",
    paragraphs: [
      `【사주 관점】 오행 분포에서 ${OHENG_NAME[weak]}이(가) ${saju.oheng[weak as keyof typeof saju.oheng]}로 가장 약합니다. ${weak}이 약하면 관련 장기인 ${ELEMENT_ORGAN[weak]}에 주의가 필요합니다. ${!balanced ? `${OHENG_NAME[dominant]}이 과다하여 ${ELEMENT_ORGAN[dominant]} 쪽에도 과부하가 올 수 있습니다.` : "전반적으로 오행이 균형 잡혀 있어 큰 건강 문제는 적습니다."}`,
      `【자미두수 관점】 질액궁에 ${getPalaceStarNames(ziwei, "질액궁")}이(가) 배치됩니다. ${healthPalace ? `${healthPalace.teaser}.` : ""}`,
      `【점성술 관점】 ${house6 ? `6하우스(건강)는 "${house6.teaser}".` : ""} ${saturn.house === 6 || saturn.house === 12 ? "토성이 건강 관련 하우스에 있어 만성적 관리가 필요한 부위가 있을 수 있습니다." : mars.house === 6 ? "화성이 6하우스에 있어 급성 질환이나 외상에 주의하세요." : "전반적 건강 기운은 양호합니다."}`,
      `【교차 검증 · 관리 포인트】 세 체계가 공통으로 가리키는 취약 부위는 ${ELEMENT_ORGAN[weak]}입니다. ${ELEMENT_COLOR[weak]} 계열의 음식이나 환경으로 보완하고, ${ELEMENT_DIRECTION[weak]} 방향의 기운을 활용하면 도움이 됩니다.`,
    ],
  });

  // 7. 대인관계·귀인
  const friendPalace = palaces["교우궁"];
  const travelPalace = palaces["천이궁"];
  const house11 = houses["11"];

  sections.push({
    icon: "🤝",
    title: "대인관계 · 귀인운",
    paragraphs: [
      `【사주 관점】 ${pillars.year.shiShenGan === "比肩" || pillars.year.shiShenGan === "劫财" ? "비겁(비견·겁재)이 년주에 있어 동료·친구 관계가 활발하나 경쟁도 있습니다." : pillars.year.shiShenGan === "正印" || pillars.year.shiShenGan === "偏印" ? "인성이 년주에 있어 어른이나 선배의 도움을 받기 쉽습니다." : "대인관계는 선택적이며, 깊은 관계를 선호하는 경향이 있습니다."}`,
      `【자미두수 관점】 교우궁(노복궁)에 ${getPalaceStarNames(ziwei, "교우궁")}이(가) 있습니다. ${friendPalace ? `${friendPalace.teaser}.` : ""} 천이궁에 ${getPalaceStarNames(ziwei, "천이궁")}이(가) 있어 ${travelPalace ? travelPalace.teaser.slice(0, 30) + "." : "외부 활동과 이동의 운을 나타냅니다."}`,
      `【점성술 관점】 ${house11 ? `11하우스(친구·네트워크)는 "${house11.teaser}".` : ""} 목성이 ${jupiter.signKo}(${jupiter.house}하우스)에 있어 ${jupiter.house === 11 || jupiter.house === 7 ? "사람을 통한 행운이 큽니다." : "자기 노력과 실력으로 기회를 만들어가는 타입입니다."}`,
      `【교차 검증】 ${jupiter.house === 11 || jupiter.house === 7 || jupiter.house === 1 ? "귀인운이 강하여 중요한 시기마다 도움을 주는 사람이 나타날 확률이 높습니다. 세 체계 모두 인복을 가리킵니다." : "귀인은 특정 시기에 집중적으로 나타나며, 평소에는 자력으로 길을 개척하는 운명입니다."}`,
    ],
  });

  // 8. 운의 흐름
  const currentAge = new Date().getFullYear() - input.year;
  const currentDaeun = saju.daeun.find(d => currentAge >= d.startAge && currentAge <= d.endAge);

  sections.push({
    icon: "🔄",
    title: "운의 흐름 — 현재 대운과 2026년",
    paragraphs: [
      `【현재 대운 (사주)】 ${currentDaeun ? `현재 ${currentDaeun.ganZhi} 대운(${currentDaeun.startAge}~${currentDaeun.endAge}세)이 진행 중입니다. 이 대운의 기운이 원국과 어떻게 상호작용하느냐에 따라 현재 시기의 주요 테마가 결정됩니다.` : `현재 나이 약 ${currentAge}세로, 대운의 전환기에 있을 수 있습니다.`}`,
      `【2026년 병오년(丙午年) 전망】 2026년은 병오(丙午)년으로, 화(火)의 기운이 매우 강한 해입니다. ${saju.ilganOheng === "金" ? "일간 금(金)에게 화(火)는 관성·칠살로, 직업과 사회적 압력이 커지지만 성취도 가능한 해입니다." : saju.ilganOheng === "木" ? "일간 목(木)에게 화(火)는 식상으로, 창의력과 표현력이 폭발하는 해입니다." : saju.ilganOheng === "水" ? "일간 수(水)에게 화(火)는 재성으로, 재물 기회가 찾아오는 해입니다." : saju.ilganOheng === "火" ? "일간 화(火)에게 같은 화(火)는 비겁으로, 경쟁이 치열하지만 동료의 힘을 빌릴 수 있습니다." : "일간 토(土)에게 화(火)는 인성으로, 학업·자격·어른의 도움이 강해지는 해입니다."}`,
      `【점성술 트랜짓】 ${saturn.signKo}에 위치한 토성은 ${saturn.house}하우스 영역에서 시련과 성장의 과제를 부여합니다. 목성은 ${jupiter.signKo}(${jupiter.house}하우스)에서 확장의 기회를 제공합니다.`,
      `【교차 검증 · 2026년 핵심】 세 체계가 공통으로 가리키는 2026년의 포인트: ${saju.ilganOheng === "金" || saju.ilganOheng === "木" ? "도전적이지만 성장의 계기가 되는 해입니다. 상반기보다 하반기에 결실이 예상됩니다." : "기회를 적극 활용해야 하는 해입니다. 특히 새로운 시작에 유리합니다."}`,
    ],
  });

  // 9. 개운 전략
  sections.push({
    icon: "✨",
    title: "마스터의 종합 조언 — 개운 전략",
    paragraphs: [
      `【가장 취약한 지점】 사주에서 ${OHENG_NAME[weak]}이 부족하고, 이는 ${ELEMENT_ORGAN[weak]} 건강과 관련 운에 영향을 줍니다. 이 부분이 세 체계 공통의 보완 포인트입니다.`,
      `【보완 색상·방위】 행운의 색상은 ${ELEMENT_COLOR[needed]}이며, 유리한 방위는 ${ELEMENT_DIRECTION[needed]}입니다. 인테리어, 패션, 액세서리 등에 이 색상을 활용하면 기운 보완에 도움이 됩니다.`,
      `【단기 개운법 (2026년)】 2026년 병오년은 화(火)의 해이므로, ${needed === "火" ? "자연스럽게 부족한 화 기운이 채워지는 좋은 해입니다. 적극적으로 활동하세요." : needed === "水" ? "화의 과잉에 주의하세요. 수(水) 기운을 보충하기 위해 검정·남색 계열을 활용하고, 충분한 수분 섭취와 휴식을 취하세요." : "화 기운과 조화를 이루며 본인의 부족한 " + OHENG_NAME[needed] + " 기운도 함께 보완하는 것이 핵심입니다."}`,
      `【중장기 개운법】 ${currentDaeun ? `현재 ${currentDaeun.ganZhi} 대운 기간(${currentDaeun.startAge}~${currentDaeun.endAge}세) 동안은` : "현재 대운 기간에는"} ${balanced ? "균형 잡힌 오행을 유지하면서 자신의 강점을 살리는 것이 중요합니다." : `${OHENG_NAME[needed]} 기운을 꾸준히 보충하세요. ${ELEMENT_COLOR[needed]} 계열의 환경, ${ELEMENT_DIRECTION[needed]} 방향의 활동이 유리합니다.`} 자미두수의 명주성 ${ziwei.soulStar}의 기운과 점성술 ASC ${astro.ascendant.signKo}의 에너지를 일상에서 의식적으로 살리세요.`,
      `【관계 전략】 ${jupiter.house === 7 || jupiter.house === 11 ? "사람을 통한 행운이 크므로, 인맥 관리에 투자하세요. 특히 나이 많은 조언자를 곁에 두면 좋습니다." : "핵심 인맥 소수를 깊이 있게 관리하는 것이 넓은 네트워크보다 효과적입니다."} ${ascInfo ? `어센던트 ${astro.ascendant.signKo}의 특성을 첫인상에 살리면 대인관계에서 유리합니다.` : ""}`,
    ],
  });

  return sections;
}

export interface PersonalitySummary {
  type: string;
  emoji: string;
  headline: string;
  traits: string[];
  loveStyle: string;
  moneyStyle: string;
  luckyColor: string;
  luckyDirection: string;
  year2026: string;
}

const ILGAN_TYPE: Record<string, { type: string; emoji: string }> = {
  "甲": { type: "고목의 수호령", emoji: "🪵" },
  "乙": { type: "독초의 마녀", emoji: "🥀" },
  "丙": { type: "태양의 심판자", emoji: "🌑" },
  "丁": { type: "혼불의 강신무", emoji: "🕯️" },
  "戊": { type: "묘지의 석상", emoji: "🪦" },
  "己": { type: "저주받은 대지모", emoji: "☠️" },
  "庚": { type: "백골의 도검사", emoji: "⚔️" },
  "辛": { type: "피의 연금술사", emoji: "🩸" },
  "壬": { type: "심연의 항해자", emoji: "🌊" },
  "癸": { type: "안개 속 예언자", emoji: "🌫️" },
};

const STAR_FLAVOR: Record<string, string> = {
  "자미": "왕좌에 저주를 걸고 군림하는",
  "천기": "귀신의 속삭임을 읽는",
  "태양": "어둠 속에서도 눈이 빛나는",
  "무곡": "피와 금으로 제국을 세우는",
  "천동": "운명의 사슬을 끊어내는",
  "염정": "지옥불을 삼키고 살아남은",
  "천부": "저승의 금고를 열 수 있는",
  "태음": "달이 뜨면 본성이 깨어나는",
  "탐랑": "인간의 욕망을 꿰뚫어 보는",
  "거문": "한마디로 영혼을 지배하는",
  "천상": "사후 세계의 질서를 관장하는",
  "천량": "천 년의 기억을 품고 있는",
  "칠살": "전장의 귀신을 거느리는",
  "파군": "멸망 위에 새 세계를 쌓는",
};

const ASC_VIBE: Record<string, string> = {
  aries: "핏빛 화염을 두르고 나타나는",
  taurus: "대지의 저주를 먹고 자란",
  gemini: "두 얼굴을 가진 그림자",
  cancer: "달빛에 홀린 듯 사람을 끌어들이는",
  leo: "방에 들어서면 공기가 얼어붙는",
  virgo: "해부하듯 영혼을 읽어내는",
  libra: "천칭 위에서 삶과 죽음을 재는",
  scorpio: "눈빛만으로 영혼을 꿰뚫는",
  sagittarius: "저승 끝까지 화살을 쏘는",
  capricorn: "시간조차 지배하려는 야망의",
  aquarius: "차원을 넘나드는 이계의 존재",
  pisces: "꿈과 현실의 경계를 무너뜨리는",
};

const LOVE_BY_VENUS_SIGN: Record<string, string> = {
  aries: "심장을 불태우며 돌진하는 광기의 구애",
  taurus: "한번 사로잡으면 놓지 않는 집착의 애정",
  gemini: "영혼의 대화가 없으면 흥미를 잃는 냉혹한 지성",
  cancer: "상대를 통째로 삼키려는 모성의 어둠",
  leo: "왕좌 위의 사랑, 복종 아니면 이별",
  virgo: "영혼의 미세한 균열까지 읽어내는 해부학적 사랑",
  libra: "아름다움에 홀린 듯 빠져드는 치명적 심미안",
  scorpio: "삶과 죽음을 건 올인, 배신하면 파멸",
  sagittarius: "속박하면 사라지는 유령 같은 자유혼",
  capricorn: "무덤까지 함께할 자만 선택하는 냉정한 심판",
  aquarius: "이 세상 것이 아닌 사랑만 원하는 이계인",
  pisces: "꿈속에서만 완성되는 저주받은 로맨스",
};

const MONEY_BY_ELEMENT: Record<string, string> = {
  "木": "생명을 먹고 자라는 재물. 성장 산업에서 피어나는 금맥",
  "火": "불꽃처럼 타오르다 사라지는 돈. 명성이 곧 재물",
  "土": "무덤 아래 잠든 보물. 부동산·토지에 깊은 인연",
  "金": "피와 쇠로 벼린 재물. 금융·기술에서 냉혹한 수확",
  "水": "어둠 속을 흐르는 돈. 변화무쌍하나 마르지 않는 재물",
};

export function generatePersonalitySummary(result: ChartResult): PersonalitySummary {
  const { saju, ziwei, astro, input } = result;
  const { dominant, weak } = getOhengBalance(saju);
  const needed = getNeededElement(saju);
  const venus = astro.planets.find(p => p.id === "venus")!;
  const ascSign = astro.ascendant.sign;

  const ilganType = ILGAN_TYPE[saju.ilgan] || { type: "이름 없는 망령", emoji: "👁️" };
  const starFlavor = STAR_FLAVOR[ziwei.soulStar] || "별의 저주를 품은";
  const ascVibe = ASC_VIBE[ascSign] || "정체를 숨긴";

  const headline = `${ascVibe} ${ilganType.type}, ${starFlavor} 존재`;

  const traits: string[] = [];
  if (saju.oheng["火"] >= 3) traits.push("불멸의 업화 🔥");
  else if (saju.oheng["火"] === 0) traits.push("냉혈의 심장 🧊");
  if (saju.oheng["金"] >= 3) traits.push("피의 결단 ⚔️");
  else if (saju.oheng["金"] === 0) traits.push("무른 칼날의 저주 🗡️");
  if (saju.oheng["水"] >= 3) traits.push("심연의 적응력 🌊");
  else if (saju.oheng["水"] === 0) traits.push("메마른 영혼 🏜️");
  if (saju.oheng["木"] >= 3) traits.push("뿌리 없는 성장 🌿");
  else if (saju.oheng["木"] === 0) traits.push("꺾인 가지의 운명 🥀");
  if (saju.oheng["土"] >= 3) traits.push("무덤 위의 안식 🪦");
  else if (saju.oheng["土"] === 0) traits.push("떠도는 유령의 기질 👻");
  if (dominant === "火" && weak === "水") traits.push("태울 것만 남은 폭주형 💀");
  if (dominant === "金" && weak === "木") traits.push("감정을 해부하는 냉혈한 🧠");
  if (dominant === "水" && weak === "火") traits.push("얼어붙은 심연의 지배자 🥶");
  if (dominant === "木" && weak === "金") traits.push("제어 불능의 야생 본능 🐺");
  if (dominant === "土" && weak === "水") traits.push("고착된 집념의 화신 🗿");

  const ascTraits: Record<string, string> = {
    aries: "분노가 곧 전투력 ⚡", taurus: "소유욕의 화신 🖤",
    gemini: "이중인격의 속삭임 🎭", cancer: "감정이라는 무기 🌙",
    leo: "왕좌 아니면 죽음 👑", virgo: "완벽주의라는 저주 🔬",
    libra: "균형 위의 외줄타기 ⚖️", scorpio: "한번 물면 놓지 않는 독 🦂",
    sagittarius: "자유가 아니면 파멸 🏹", capricorn: "정상 아니면 나락 🏔️",
    aquarius: "이 세계의 이방인 👽", pisces: "꿈이 곧 현실인 자 🫧",
  };
  if (ascTraits[ascSign] && traits.length < 4) traits.push(ascTraits[ascSign]);

  if (traits.length === 0) {
    traits.push("빛과 어둠의 경계인 ⚖️");
    traits.push("천 개의 얼굴을 가진 존재 🎭");
  }

  const loveStyle = LOVE_BY_VENUS_SIGN[venus.sign] || "운명이 정한 자만 다가올 수 있다";
  const moneyStyle = MONEY_BY_ELEMENT[dominant] || "어둠 속에서 재물의 눈이 뜬다";
  const luckyColor = ELEMENT_COLOR[needed];
  const luckyDirection = ELEMENT_DIRECTION[needed];

  const currentAge = new Date().getFullYear() - input.year;
  const yearTexts: Record<string, string[]> = {
    "金": [
      "피의 시련이 다가온다. 살아남으면 각성 ⚔️",
      "벼림의 해. 화(火)의 칼날이 너를 깎아낸다. 단단해지거나 부서지거나 🗡️",
      "용광로에 던져지는 한 해. 녹지 않으면 명검이 된다 🔥",
    ],
    "木": [
      "봉인된 재능이 깨어난다. 표현하면 폭발 🌑",
      "화(火)가 너의 씨앗을 태운다. 잿더미에서 새싹이 돋는 해 🌱",
      "창작의 저주가 풀린다. 쏟아내지 않으면 내면이 불탄다 🕯️",
    ],
    "水": [
      "심연에서 재물의 눈이 뜬다. 기회를 낚아라 🎣",
      "증발의 위기. 화(火)의 열기가 너를 마르게 한다. 깊이 잠수해야 산다 🌊",
      "어둠 속 금맥을 발견한다. 그러나 욕심부리면 물에 빠진다 💎",
    ],
    "火": [
      "그림자 동료가 나타난다. 함께하면 무적 🔥",
      "불꽃이 불꽃을 만나는 해. 동지인가 적인가, 눈을 크게 떠라 👁️",
      "화력이 극대화되는 시기. 모든 것을 태울 수도, 모든 것을 밝힐 수도 🔥",
    ],
    "土": [
      "금서가 열린다. 배움이 곧 힘이 되는 해 📜",
      "화(火)의 인성이 내린다. 스승이 나타나거나, 네가 스승이 되거나 🧙",
      "대지가 뜨거워지는 해. 그 열기를 양분으로 바꾸면 풍년 🌾",
    ],
  };
  const y2026Pool = yearTexts[saju.ilganOheng] || yearTexts["土"];
  const yearSeed = input.year * 31 + input.month * 7 + input.day;
  let year2026 = y2026Pool[Math.abs(yearSeed) % y2026Pool.length];

  return {
    type: `${ilganType.emoji} ${ilganType.type}`,
    emoji: ilganType.emoji,
    headline,
    traits,
    loveStyle,
    moneyStyle,
    luckyColor,
    luckyDirection,
    year2026,
  };
}
