import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: NextRequest) {
  try {
    const { chartResult } = await request.json();

    if (!chartResult) {
      return NextResponse.json(
        { error: "chartResult가 필요합니다" },
        { status: 400 }
      );
    }

    const { input, saju, ziwei, astro } = chartResult;

    const systemPrompt = `당신은 사주명리학, 자미두수, 서양 점성술 세 분야에 모두 능통한 마스터 해석가입니다.
세 체계를 교차 검증·종합 통찰하여 깊이 있는 해석을 제공합니다.
반드시 한국어로 답변하세요. 마크다운 형식으로 구조화하되, 각 섹션은 ## 헤딩을 사용하세요.
단순히 세 체계를 나열하지 말고, 반드시 교차 검증과 통합 통찰에 중점을 두세요.
세 관점이 일치하면 '확신도가 높은 운명'이고, 충돌하면 '인생의 양면성·선택의 여지'가 있다는 식으로 풀어주세요.`;

    const userPrompt = `## 출생 정보
- 양력: ${input.year}년 ${input.month}월 ${input.day}일
- 시각: ${input.hour}시 ${input.minute}분
- 성별: ${input.gender === "M" ? "남성" : "여성"}
- 출생지: ${input.birthPlace || "서울"}
${input.name ? `- 이름: ${input.name}` : ""}

## 사주팔자 계산 결과
- 사주: ${saju.pillars.year.gan}${saju.pillars.year.zhi} ${saju.pillars.month.gan}${saju.pillars.month.zhi} ${saju.pillars.day.gan}${saju.pillars.day.zhi} ${saju.pillars.hour.gan}${saju.pillars.hour.zhi}
- 일간: ${saju.ilgan} (${saju.ilganOheng})
- 오행분포: 木${saju.oheng["木"]} 火${saju.oheng["火"]} 土${saju.oheng["土"]} 金${saju.oheng["金"]} 水${saju.oheng["水"]}
- 명궁: ${saju.mingGong}
- 십신: 년주(${saju.pillars.year.shiShenGan}) 월주(${saju.pillars.month.shiShenGan}) 일주(${saju.pillars.day.shiShenGan}) 시주(${saju.pillars.hour.shiShenGan})
- 납음: ${saju.pillars.year.naYin}, ${saju.pillars.month.naYin}, ${saju.pillars.day.naYin}, ${saju.pillars.hour.naYin}
- 대운: ${saju.daeun.map((d: { ganZhi: string; startAge: number; endAge: number }) => `${d.ganZhi}(${d.startAge}~${d.endAge}세)`).join(", ")}

## 자미두수 계산 결과
- 명궁: ${ziwei.soulPalace}
- 신궁: ${ziwei.bodyPalace || "없음"}
- 명주성: ${ziwei.soulStar}
- 신주성: ${ziwei.bodyStar || "없음"}
- 오행국: ${ziwei.fiveElementClass}
- 12궁 배치:
${ziwei.palaces.map((p: { name: string; majorStars: { name: string; brightness?: string; mutagen?: string }[]; minorStars: { name: string; mutagen?: string }[] }) => `  ${p.name}: 주성[${p.majorStars.map((s: { name: string; brightness?: string; mutagen?: string }) => `${s.name}${s.brightness ? `(${s.brightness})` : ""}${s.mutagen ? `[${s.mutagen}]` : ""}`).join(",")}] 부성[${p.minorStars.map((s: { name: string; mutagen?: string }) => s.name).join(",")}]`).join("\n")}

## 서양 점성술 계산 결과
- 태양: ${astro.planets.find((p: { id: string }) => p.id === "sun")?.signKo} ${astro.planets.find((p: { id: string }) => p.id === "sun")?.degree}° (${astro.planets.find((p: { id: string }) => p.id === "sun")?.house}하우스)
- 달: ${astro.planets.find((p: { id: string }) => p.id === "moon")?.signKo} ${astro.planets.find((p: { id: string }) => p.id === "moon")?.degree}° (${astro.planets.find((p: { id: string }) => p.id === "moon")?.house}하우스)
- 상승(ASC): ${astro.ascendant.signKo} ${astro.ascendant.degree}°
- MC: ${astro.midheaven.signKo} ${astro.midheaven.degree}°
- 행성 배치:
${astro.planets.map((p: { nameKo: string; signKo: string; degree: number; house: number }) => `  ${p.nameKo}: ${p.signKo} ${p.degree}° (${p.house}하우스)`).join("\n")}
- 주요 어스펙트:
${astro.aspects.map((a: { from: string; to: string; type: string; orb: number }) => `  ${a.from} ${a.type} ${a.to} (오브 ${a.orb}°)`).join("\n")}

---

위 세 체계의 데이터를 바탕으로 아래 구조로 통합 심층 분석을 작성해주세요:

## 🔮 명반 기초 — 세 체계 교차 확인
사주·자미두수·점성술의 핵심 좌표를 요약하고, 세 체계가 공통적으로 가리키는 본질적 기질을 정리.

## 💕 애정·연애 성향
사주(일지·재성/관성·도화살), 자미두수(부처궁), 점성술(7하우스·금성·화성) 교차 분석.
끌리는 이성 유형, 연애 패턴, 배우자 복.

## 💰 재물·자산 운세
사주(재성·식상생재), 자미두수(재백궁·전택궁), 점성술(2·8하우스·목성) 교차 분석.
타고난 재물 그릇, 저축형 vs 투자형.

## 🏆 직업·사회적 성취
사주(관성·식상·격국), 자미두수(관록궁), 점성술(MC·10하우스·토성) 교차 분석.
조직형/전문직/창업형 적합성.

## 📚 학업·두뇌·명예운
사주(인성·식신), 자미두수(부모궁·문창문곡), 점성술(3·9하우스·수성) 교차 분석.

## 🏥 건강·신체
사주(오행 편중), 자미두수(질액궁), 점성술(6·12하우스) 교차 분석.
주의할 신체 부위.

## 🤝 대인관계·귀인운
사주(비겁·인성·귀인), 자미두수(노복궁·천이궁), 점성술(11하우스·목성) 교차 분석.

## 🔄 운의 흐름 — 현재 대운과 2026년
세 체계가 공통적으로 가리키는 2026년의 길흉 포인트.

## ✨ 마스터의 종합 조언 — 개운 전략
가장 취약한 지점, 권하는 방향·색깔·방위·생활습관, 단기·중기·장기 개운법.

각 섹션은 3~5문단으로 충실하게 작성하되, 교차 검증 포인트를 반드시 포함하세요.`;

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 8000,
      messages: [
        { role: "user", content: userPrompt },
      ],
      system: systemPrompt,
    });

    const content = message.content[0];
    const analysisText = content.type === "text" ? content.text : "";

    return NextResponse.json({ analysis: analysisText });
  } catch (error) {
    console.error("Unified analysis error:", error);
    return NextResponse.json(
      { error: "통합 분석 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
